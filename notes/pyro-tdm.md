# Pyro TDM rework — design (user 2026-12-08, built 2026-12-08, waiting for review)

Goal: Pyro for 5v5 TDM, less aiming, the loop is "light enemies (Burning stacks) → Ignition Snap".
Status: answers below are the user's; lines marked *(proposal)* are Claude's suggestions not yet confirmed.

## Loop
- Burning on enemies, max 6 stacks (unchanged). Every attack and skill adds stacks; Ignition Snap cashes them in.
- **Heat system removed** (user): no damage/speed buff, no "full Heat" Snap bonus.
- Pyro sees stack counts / a flame icon over burning enemies; 4+ stacks = stronger flames = "snap now" cue *(proposal)*.

## Basic attack (user)
- **Tap left click = normal fire shot** (the spark). *(proposal: 8 dmg, every 2 hits = +1 Burning, 0.3 s between shots)*
- **Hold left click = breathe fire** (short range, from the mouth): cone ~7 m in front, lasts while held.
  - *(proposal)* tick 3 dmg every 0.25 s; standing in the flame for 1 s total = +1 Burning; walk 70 % while breathing; ~0.25 s after release before shooting again.
  - Pose / VFX *(proposal)*: head leans forward, one hand raised in front of the mouth, thick flame cone with heat shimmer, embers fly out; flame gets wider at the end.
  - Reference style only: a ninja fire breath. Do not copy any character's look or hand signs.
- **Hold right click = meteor** (replaces the old 1.6 s charged fireball), numbers "medium" (user):
  - charge 1 s (hand raised, a meteor forms above the hand), release = throw.
  - flies slowly (21 m/s, range 26 m) **straight along the crosshair at bodies, not at the ground** (user); explodes on the first enemy it touches or at the end; **a warning ring shows on the ground** under the end point until impact.
  - radius ~4 m, 30 damage + 2 Burning, cooldown 6 s.
  - **No ragdoll** (user).

## Skills (user picked: Kindle, Dragonfall, Fire Dash, Ignition Snap — Blazeform out)
1. **Kindle** — unchanged (3 fireballs, up to 3 Burning).
2. **Dragonfall** — dive 1 s (done 2026-12-08). *(proposal: impact +2 Burning instead of 1)*
3. **Fire Dash** — unchanged. *(proposal: leaves a fire trail ~2 s; enemies crossing it +1 Burning)*
4. **Ignition Snap** — back in the kit. *(proposal: 12 dmg per stack (was 15) and heal 4 per stack, since stacking is easier; no Heat bonus)*

## Changes after first review (2026-12-08, user)
- Flame breath removed; hold left = auto fire sparks.
- Meteor floats over the head while charging (cooler pose), no cooldown, flight much faster (950 u/s ≈ 47 m/s).
- Dragonfall dive time by distance: near = quick, far = slower (0.22–0.65 s).

- Spark aim help (user): bends slowly toward the spot a foe stood at the shot (walking away = miss, standing still = hit) only if the crosshair is close to it (~1.5 m at 10 m), in range and in sight; aim away = no help. Meteor: straight, faster (1400 u/s), +1 Burning (user).
- Spark aim help round 2 (user: less aiming, not hard, not easy): catch zone ~2.5 m (was ~1 m at 10 m); a rough lead on a walking foe now hits (the spark bends to where it walks into); aiming at the body of a walker still misses at 10 m+; hitbox a bit bigger.
- Meteor look (user, anime cel-fire reference; the molten-rock model was rejected): flat-colour fireball + flame bands, charge-in effect = fire lines / flecks / bands pulled in (like an electric charge-up, but fire). Files `fire/meteor_charge`, `fire/meteor_fly`, textures `tex/fire_toon_*` (`tools/fire-toon-tex.py`).

## Built (2026-12-08)
- Numbers as proposed: spark 8 dmg / 2 hits = +1 Burning; breath 7 m cone, 3 dmg / 0.25 s, 1 s inside = +1 Burning, walk 70 %; meteor charge 1 s, 30 dmg + 2 Burning, r 4 m, cd 6 s; Dragonfall +2 Burning; Fire Dash trail 2 s (+1 Burning, once per s per enemy); Snap 12 / stack, heal 4 / stack. Heat off (`PHEAT_ON=false`), Blazeform retired.
- Code: `js/06-pyro.js` (PBR, PMET, pyroBreathTick, pyroMeteor, pyroMetTick), `js/09-glide.js` (FDTR, fdTrail), view `js/33-pyro-view.js` (breath), `js/42-fire-vfx.js` (pyroMeteorFX/Hit). Capture `tools/capture-pyro-tdm.js`.
- Not built: stack icons over enemies, bot use of breath/meteor, HUD meteor cooldown.

## Asked before building (answered)
- The *(proposal)* numbers above (normal shot, breath, Dragonfall +2, Fire Dash trail, Snap numbers).
- Ragdoll for breath / normal shot / Snap: assumed none (same as now) — confirm.
- After building: GIFs from the game for every changed piece + a `wait` entry in review/reviews.json.
