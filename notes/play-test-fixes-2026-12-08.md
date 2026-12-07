# Play-test fixes 2026-12-08 (after the smooth-movement / Storm orb / Hall Arena build)

The user played `main` (Hall Arena, TDM, Storm orb kit) and reported 7 problems. All fixed in one commit; this note is the summary.

## 1. Dash broke after a restart (cooldown ~400 s, stuck flip)
- **Cause:** every Dash timer (`p.d2cd` cooldown end, `p.d2w` chain window, `p.d2t` flip start, `p.d2buf`) is an absolute `G.time` stamp, but `hostStart` resets `G.time` to 0 for each match and keeps the same player objects. After an 8-minute match the old cooldown end (~480) sat far in the future: the Dash showed a ~400 s cooldown and the snapshot kept sending a flip state (`d2`) = flip pose / heavier jump gravity until the clock caught up.
- **Fix:** `dash2Reset(p)` (js/09-dash2.js) clears all Dash state; called from `resetBody` (respawn) and from the new `matchReset(p)` (js/11-host.js) at match start. `matchReset` also runs `pathReset` (every class state) and deletes the other per-player time stamps (`PSTAMP` list: ledge, landing, jump pads, Earth, Nature, Light, Darkness, cards, …) so nothing from the last match leaks.
- Also: a dash step never moves past the dash's own remaining time (`dashDt=Math.min(dt,p.dash)` for every class, was Darkness / Featherwing only).
- Check: `dash-restart` probe (scratch) — match 2 dash distances = match 1 (178/194/193/178), cooldown 0 after restart (was 57 s after a 60 s match).

## 2. Camera inside walls (flat blue screen)
- **Cause:** the wall check `camObsK` (js/31-camera.js) only ran on the FCS castle maps.
- **Fix:** runs on every map: obstacles (walls, boxes, capsules; thin posts/trees under 0.7 m, rails/low cover under 1.2 m tall and FCS fences ignored), Map Builder ceilings, floor slabs (towers / platforms / bridges, `terrSolid`) and breakable panels. When a wall pulls the camera onto your back (closer than 1.05 m to the chest) your own body hides (`CAMSELF`, js/35 `g.visible`) instead of a screen full of robe; it shows again past 1.3 m.
- Check: Hall Arena N wall / E wall / corner / tower shots (before: flat blue, after: arena view).

## 3. Storm Overload: faster charge before the teleport
- `SOV.tpWind` 0.5 → 0.25 s (js/09-storm-orb.js), orb rise rate 9 → 14 so it still reaches the top. View timings follow the event's `T`. designs/storm-orb-kit.md updated. The with-orb dome wind-up (0.35 s) is unchanged.

## 4. Weird skill poses after a new game
- Main cause was the same stale time stamps as #1 (host sent "skill/flip still running" states with negative ages).
- Plus `matchViewReset()` (js/29-characters.js) at match start (host `hostStart`, client `'start'`): clears the 3D characters / effects and camera follow state even when a restart skips the lobby frames (dev menu restart), so half-played skill poses, orb views and pose-smoother targets don't carry over.
- Nature Timber Lance: the caster pose kept the last cast's wind / release times (`o.nkTLw` / `o.nkTLr`, js/68), so every cast after the first skipped the arm-raise pose (the first cast after a restart looked different from the rest). Cleared on each new cast (`nkTreeStart`).
- Check: pose probe (scratch `pose-restart.js`): every class casts Q/E/R/F + BA + Dash in match 1, then again after a restart made mid-skill (dev restart and lobby restart); bone-angle difference vs match 1 stays at the same noise level as two runs inside match 1 (Nature after the Timber Lance fix: base 0.50, dev restart 0.56, lobby restart 0.51 rad; before 0.66 / 2.26 / 2.34).

## 5. No broom in PvP
- `NOBROOM` (js/02-data.js) now also has `tdm`, `duel`, `br` (ffa / siege / imp already had it). The HUD B slot hides with it. Quidditch and race keep the broom; the dev "broom" switch still works.

## 6. Skill icons
- 15 new self-made icons + Radiant Sovereign's existing icon registered (`tools/icons-2026-12-gen.py`, white shapes on a 512 grid, listed in icons/CREDITS.md and `ICONS` js/03): Storm orbshot / overload / stormaura / lshield / aimmode, Nature verdantdraw / thornrush / leafveil / timberlance / dsh_nature (shared Dash slot), Earth stonemark / stonebarrage / rocksurf / rampart, Light prismlance (+ the existing radiantsovereign.svg, which was never in `ICONS`). They show in the loadout ring and on the HUD cards (cards used the empty icon before = only the card rays).

## 7. Performance
- **Profile first** (Hall Arena TDM, 10 players, real rAF bench): per frame ~12.8 ms GPU submit, players 5.1 (sync 4.3), effects 1.5, host tick 1.4, 2D HUD 1.1, cloth 0.7. The steady cost was already spread out; the real problem was **hitches**: mid-fight shader compiles, worst by far Nature's Timber Lance (0.5–0.7 s freeze on every cast).
- **Cause:** the growing tree used `material.clippingPlanes`. three r160's `renderer.compile()` ignores clipping, so neither the match-start warm nor the shader gate (js/51 SHR) could prepare those programs: the first draw compiled them synchronously, and the leaf material is new per cast.
- **Fix (js/68-nature-kit-view.js):** `nkPlaneCut` = the same reveal plane as a world-space `discard` in the shader (per-tree plane copied in `onBeforeRender`, own program cache key `|nkcut`), no clipping state at all. The match-start warm (`nkGlobalTick`) now compiles into `composer.renderTarget1` like SHR (compiling for the screen target gave an sRGB key and a second compile on the first cast).
- **Result:** first Timber Lance cast 493 ms → 22–28 ms (`tl-first` probe), new programs on cast 4 → 1 (leaves, handled by the gate). Same picture frame by frame (A/B film of the reveal identical). Hall Arena 10-player bench after the fix: 53.5 fps, median 15.8 ms, p95 31.6 ms, worst frame 241 ms (before: 538–703 ms, all from Timber Lance). The 241 ms left is a different effect's first-use compile (2 programs, one on `char_student` MeshBasicMaterial, at 8.8 s) — not fixed this round.
- Rule for new effects: **don't use `material.clippingPlanes`** (cannot be pre-warmed); use a shader discard like `nkPlaneCut` or js/48 `deathClipMat`.
