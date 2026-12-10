# Pyro TDM rework — design (user 2026-12-08, built 2026-12-08, waiting for review)

> **Current kit = two forms (2026-12-09 round 2, section "Two forms" at the bottom).** Everything above it (fan kit, mid-range kit with the fire fan, breath, meteor, Burning stacks, Ignition Snap) is history.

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
- Meteor look (user, anime cel-fire reference; the molten-rock model was rejected): flat-colour fireball + flame bands, charge-in effect = fire lines / flecks / bands pulled in (like an electric charge-up, but fire). Files `fire/meteor_charge`, `fire/meteor_fly`, textures `tex/fire_toon_*` (`tools/fire-toon-tex.py`).

## Built (2026-12-08)
- Numbers as proposed: spark 8 dmg / 2 hits = +1 Burning; breath 7 m cone, 3 dmg / 0.25 s, 1 s inside = +1 Burning, walk 70 %; meteor charge 1 s, 30 dmg + 2 Burning, r 4 m, cd 6 s; Dragonfall +2 Burning; Fire Dash trail 2 s (+1 Burning, once per s per enemy); Snap 12 / stack, heal 4 / stack. Heat off (`PHEAT_ON=false`), Blazeform retired.
- Code: `js/06-pyro.js` (PBR, PMET, pyroBreathTick, pyroMeteor, pyroMetTick), `js/09-glide.js` (FDTR, fdTrail), view `js/33-pyro-view.js` (breath), `js/42-fire-vfx.js` (pyroMeteorFX/Hit). Capture `tools/capture-pyro-tdm.js`.
- Not built: stack icons over enemies, bot use of breath/meteor, HUD meteor cooldown.

## Asked before building (answered)
- The *(proposal)* numbers above (normal shot, breath, Dragonfall +2, Fire Dash trail, Snap numbers).
- Ragdoll for breath / normal shot / Snap: assumed none (same as now) — confirm.
- After building: GIFs from the game for every changed piece + a `wait` entry in review/reviews.json.

## Fan kit (user 2026-12-08, replaces spark + meteor)
User: "make Pyro play like Anran, normal shot + secondary shot" — our own names and look, no copied character.
- **Left click = fan shot**: 3 fire sparks in a small fan (centre + 2 turned out ±0.1 rad), 4 dmg each (12 if all hit), every 0.45 s (hold = auto fire), range ~15 m (spark life 0.3 s), 3 spark hits on one target = +1 Burning. Aim help kept (each spark picks its own target, so the side sparks bend in too).
- **Right click = fire wave**: close fan in front, radius ~6 m (120 u), half-angle 0.62 rad, 10 dmg +1 Burning to every foe inside and in sight (not through walls); hit foes get **amplified burning** for 3 s (Burning ticks ×2); cooldown 5 s (held = goes again when ready). Backhand sweep pose.
- **Meteor removed** entirely. **No ragdoll / knockback** (user).
- Look (user): "beautiful effects" + reference = a spinning fire tornado (brush-stroke flame ribbons twisting in a spiral, bright core, spark lines, swirl on the ground), **but red**.
- Numbers in `PYV` (tune / F8): `sparkDmg 4, sparkCd 0.45, sparkN 3, fanA 0.1, waveR 120, waveA 0.62, waveDmg 10, waveCd 5, ampT 3, ampX 2`.
- Code: `js/06-pyro.js` (`pyroSpark`, `pyroWave`, `pyroBasic`), `js/03-spells-core.js` (burn ×`ampX` while `t.brnX > G.time`), snapshot `pf` = wave cooldown (js/15-modes), HUD right-click slot "คลื่นไฟ" (js/38-hud), bot uses the wave at ~5 m (js/15-bot), efx `pfan` / `pfamp` (js/25-efx → js/42-fire-vfx `pyroWaveFX` / `pyroAmpFX`), pose `o.pfSw` (js/33-pyro-view). VFX files `fire/fan_wave`, `fire/fan_amp`, `fire/fan_fly`, `fire/fan_hit`, textures from `tools/fire-red-tex.py`. Protocol v163.
- Measured (headless `tools/probes/pyro-fan.js`): wave hits 3 dummies 4 m ahead for ~10 + 1 Burning + 3 s amp each, nothing behind, 3 waves in 11 s of holding; fan shot 4 taps = ~48 dmg + 4 Burning at 5 / 10 / 15 m, 0 at 20 m; hold 2 s at 8 m = 48 dmg.

## Mid-range kit (user 2026-12-09, review #248 wait)
User: Pyro is now mid range. Right click = big wide fire fan at mid range (not close), left click = one fireball like before, Dragonfall out → a mid-range skill.
- **Left click** (all as before the fan): `pyroSpark` one spark, 8 dmg (`PYV.sparkDmg`), every 0.3 s (`sparkCd`), hold = auto fire, 2 hits on the same foe = +1 Burning (`sparkN`), ~20 m, aim help round 2 (`SPKA`/`sparkPick`/`sparkHome`, foe velocity lead). PDEF spark life 0.4.
- **Right click = fire fan (พัดไฟ)** (`pyroWave`/`pyroWaveTick`, host list `G.pwaves`): **no charge** — fires on press; the quick inhale is pose only. Fan ±45° (`waveA` 0.785), 12 m (`waveR` 240), the front runs out to the end in 0.3 s (`waveT`, hit when the front reaches you), LOS from the mouth, 10 dmg +1 Burning + burn ×2 for 3 s (`ampX`/`ampT`, `brnX`), no knockback. Cooldown = Dash cooldown (`pyroWaveCd()` → `DASH2.cd` 2 s, else `waveCd` 2). Pose (user: "a fan, not breathing fire"): the burning left hand sweeps from across the chest out to the left, body unwinds (`o.pfSw` 0.45 s, js/33).
  - Look: code-built orange shader fire like the original Pyro (user 2026-12-09: "the style we had at first, before we went looking for a style"). js/42 `pyroWaveFX` = 7 `makeFireTail` blades that open one after another from the right edge to the left edge (0.1 s sweep, following the hand) out to 12 m, flames along the sweep and out each blade, then lift/dissolve + smoke + light.
- **Searing Lance** (`searinglance`, replaces Dragonfall in `PATHS[0].def`; Dragonfall retired): wind-up 0.4 s (`p.slW`, arm cocked back, `fire/lance_wind` in the hand) → throws a fire spear straight along the crosshair (`aimRay3`; bots aim through the nearest foe in front), ~18 m (`range` 360) at 75 m/s (`sp` 1500), pierces everyone on the line: 15 dmg +1 Burning each (+2 if already burning), stops at walls/ground (`aimClip`, env damage 30). Cooldown 8 s, no knockback. Host list `G.plances` (`pyroLance`/`pyroLanceTick`), efx `plancew`/`plance`/`plancex`/`plancee`. View (code fire, user: "it is a spear, not a fireball"): `makeFireSpear` (js/42) = glowing shaft + white-hot cone head + guard + fire wrapped round streaming back + tip glow. Wind-up: the spear forms point-forward above the left shoulder (js/33 `o.slSp`, grows over the wind-up), left arm cocked, then throws; flight `pyroLanceFX` = the spear point first + long fire tail; hit/end `pyroLanceHit` (`fireBlast` + flames, scorch at the end). Bots: lance at 6-17 m, breath under 11 m.
- Tested headless (2026-12-09): 4 taps = 32 dmg + 2 Burning, 1 projectile; breath hits at 3/8/11.5 m (at 0.07/0.23/0.28 s), nothing at 14 m, 2 breaths in 2.5 s held; lance 15/16/15 on a line, burning foe 1→3 stacks. Capture: `tools/capture-pyro-tdm.js` (one breath look per run).
- Visual style (user 2026-12-09): every Pyro effect = the original code fire (orange). Spark back to `fire/spark_fly`/`fire/spark_hit` (js/35 PJFX); amplified burning `pyroAmpFX` = thick orange `flame()` on the body for 3 s. The red fan files (`fire/fan_*`, `tex/fire_red_*`) are no longer used by the game.

## Two forms (user 2026-12-09 round 2, review #249 wait, protocol v170)
User: fire fights at 2 ranges. Normal form = mid range. Fist form = close range: risky, but trades for kills and position.
- **Normal form**: left click fireball 8 / 0.3 s, ~20 m, every hit burns. **Right click = nothing** (fire fan removed). Kindle unchanged, cooldown 8.
  Fire Dash unchanged, trail = look only (no damage, no burn: `fdTrail` no longer pushes `G.fpaths`). Searing Lance 15, pierces, 18 m, wind-up 0.4 s, cooldown 8, burns.
- **Burning** (`BRN` in js/03): no stacks. A hit = burn 3 s at 2/s (ticks of 1 every 0.5 s, `t.brnN` ticks left). A re-hit restarts the time, never stronger, and does not reset the tick clock. Only normal-form attacks burn.
- **Flame Fist** (`flamefist`, `FISTF` in js/06, slot 2, replaces Ignition Snap; Snap/Blazeform/Dragonfall retired): wand up, an orange fire spirit a bit bigger than the player rises behind and rushes into the body (`p.pfW` 0.5 s, can't be hurt, no blink). Then fist form 10 s (`p.pfist`): body glow + burning hands, takes 25% less damage at all times (js/12 `damage`). Press skill 2 again = back early (`toggle`). Cooldown 15 starts when the form ends; returning early takes the time left off it (`pyroFistEnd`).
- **Fist form**: left click (hold = combo) punch L 8 / punch R 8 (2.5 m cone) / ground punch 16 in a 3 m circle (`pfSl` wind-up 0.14 s). Kindle punch: still jumps + hovers, 2 punched mid fireballs 15 each (`kindlefist`, no burn). Skill 4 slot = dash punch: 7 m dash, 20 to the first foe, then a fire fan out of the fist (6 m, ±0.6 rad, wall check) 12 to everyone behind; a kill takes 5 s off the next Flame Fist cooldown (once per dash punch, `p.pfCut`). Cooldowns shared: Kindle ↔ Kindle punch, lance ↔ dash punch. No ragdoll, no knockdown, no burn in fist form.
- Numbers: `FISTF.v` (`time 10, wind 0.5, taken 0.75, killCut 5, p1 8, p3 16, reach 50, slamR 60, gap 0.3, reset 1, kDmg 15, kShots 2, dash 140, dashDmg 20, fanR 120, fanA 0.6, fanDmg 12`).
- Look (user: "ภาพตามที่เสนอ", orange code fire): js/42 `makeFireSpirit`/`pyroSpiritFX` (efx `pfon`), `pyroFistInFX` (`pfin`), `pyroFistOffFX` (`pfoff`), `pyroPunchFX` (`pfpunch`, fire jet off the fist), `pyroSlamFX` (`pfslam`, fire ring + cracks + scorch), `pyroFistHitFX` (`pfdhit`, blast + `pyroWaveFX` fan). Dash body tail = class dash look (`ds`). Fist form look in js/33 (`pfF` hand flames, `pfGw` glow sprite, outline via `blazeLinks`). Poses js/35 `pf_summon`, `pf_jab1`, `pf_jab2`, `pf_slam`, `pf_dash`. Snapshot `pff` (-1 summoning, >0 tenths left). HUD: fist form relabels slots (ต่อย / Kindle หมัด / กลับร่าง / พุ่งต่อย).
- Tested headless (2026-12-09): fireball 8 + burn 6 over 3 s; 4 shots = 32 + 8 burn; right click 0; summon 0.5 s invulnerable then 10 s form; punches 8/8/16 repeat; ground punch hits 2.5 m to the side, not 5 m; dash punch 20 / 12 at 3 m behind / 0 at 10 m, no burn; kill → cut 5; back with 4 s left → cooldown 11; natural end → 15; Kindle punch 2 × 15, no burn; lance 15 + burn. 0 page errors.
- Capture: `tools/capture-pyro-tdm.js` parts 1-7 (pspark, pfon, ppunch, plance, pdpunch, pkfist, pfdash).

### Fist form buff (user 2026-12-10 after play-testing: "fist form can't do anything, only the fireball works")
- Diagnosis: punches 8/8/16 ≈ fireball damage but at melee range, nothing kept foes close, Frost melee does 10/10/20 + waves 10/10/30 with a 150 guard.
- User picked: punches **12 / 12 / ground punch 25**; **ground punch slows** foes hit to 75% speed for 1 s (`addSlow`, `slowF`/`slowT`); fist form walks **20% faster** (`spd` 1.2 in js/03 `moveMul`); **dash punch cooldown 5 s** (`dashCd`, own cooldown via `LANCE.cdOf` + generic `S.cdOf(p)` in js/09 `castSlot`; normal lance stays 8). Lifesteal was offered and not picked.
- Tested headless: punches 12/12/25, slow 0.75 for ~1 s then gone, walk 186 → 224 in 1 s (×1.2), dash punch cooldown 5, lance 8, 0 errors.
- Fist-form Kindle → Zill-style skill: built 2026-12-10 as Fire Whirl (section below).

### Ring of Embers back + rhythm punches (user 2026-12-10, review #258 wait)
- **Skill 4 (normal form) = Ring of Embers again** (user: "เอาสกิลขังมาเหมือนเดิม"): un-retired, `PATHS[0].def` slot 4; Searing Lance retired. Same as before: meteor to the aim point (place with 2 presses, js/31 `PLACE_SP`), 0.3 s later a fire ring r 170 (8.5 m) for 4 s, 3.6 m tall wall; walking through it (in or out) = burning (now the one burn rule `addBurn`, 3 s at 2/s) + slow to 70% for 2 s, once per 1 s; cooldown 14. In fist form the same slot = dash punch (`RINGE.cast` → `pyroFistDash`, `cdOf` 5 s, `skOf` 'pf_dash'; js/31 skips placing while `pff`≠0). Bots: ring at 6-19 m, dash punch in fist form.
- **Punches step forward with a rhythm** (user: punches go forward, not in place; 1 uppercut, 2 punch down, 3 spin then ground punch): `pyroFistStep` = short host dash (`p.pfStp`, stops at the foe in front, no dash fire tail: js/15-modes `ds` skips `pfStp`). Punch 1-2: step `stepD` 24 (1.2 m) in `stepT` 0.14 s, hit after `hitT` 0.14 s; punch 3: step `slamStep` 30 during the spin, slam after `slamWind` 0.33 s, recover `slamRec` 0.4; `gap` 0.36. Combo ≈ 1.45 s (49 dmg).
- Look: poses js/35 `pf_up` (left uppercut), `pf_down` (right fist from overhead down), `pf_spin` (new generic CANIM `sp:[u0,u1,turns]` whole-body turn, undone each frame start by `caSpinRestore` in js/37); punch fire jet tilts with `u` (+1 up, -1 down, js/42 `pyroPunchFX`); `pyroSpinFX` (efx `pfspin`) = two fire streaks circling the body during the spin. Kindle punches keep `pf_jab1/2`.
- Tested headless: fist combo 12 @0.17 s, 12 @0.53 s, 25 @1.08 s, next 12 @1.63 s; foe 5.5 m away: moved 1.2 / 2.4 / 3.9 m and stopped touching the foe; foe 3 m away: steps stop at contact; slow 0.75 after punch 3. Ring: placed on the aim point, cooldown 14, walking out = burning + slow 0.7 2 s, 6 burn damage; fist slot 4 = dash punch 20, cooldown 5. 0 errors.

### Fire Whirl (fist form, Kindle slot; user 2026-12-10: "like the ultimate of Zill in RoV", built with the proposed numbers)
- Name for now: **Fire Whirl / พายุไฟ** (HUD label in fist form); the user asked for a name, options offered, may change.
- `pyroFistWhirl` (js/06, `KINDLE.cast` → it in fist form, `KINDLE.cdOf` 12 s / `skOf`): body becomes a whirl of fire, can't be hurt (`p.inv`), can't move/cast/punch (`moveMul`, `castSlot`, `pyroFistBasic`), blinks from foe to foe within `zR` 160 (8 m, line of sight): `zHits` 5 hits × `zDmg` 10, first at `zFirst` 0.1 s then every `zEvery` 0.28 s, ends `zEnd` 0.2 s after the last (≈1.5 s). Targets: fewest hits first, then nearest (3 foes = 2/2/1, one foe = all 5, circling it). No foe in reach = can't cast (0.5 s). Ends early if nobody is left. No ragdoll (fist form rule). Ends at the last foe.
- Look: efx `pfzon` (`pyroWhirlFX`: core + 7 flame tongues spinning + 2 circling streaks + glow/light; body hidden via `o.pfZT` in js/35 visibility), `pfzhit` (`pyroWhirlHitFX`: fire streak old→new spot + blast on the foe), `pfzoff`. Old fist Kindle punch code (`pyroKindlePunch`, `kindlefist`) is now unreachable.
- Tested headless: one foe 4 m = 5 hits, 50 dmg, invulnerable the whole time, ends touching the foe; 3 foes = 20/20/10; nobody in reach = no cast, 0.5 s; normal-form Kindle unchanged (jump + hover, cooldown 8). 0 errors. Capture part 6 `pwhirl`.

### Speed lines, big fire fists, lunging punches (user 2026-12-10: "speed lines like Zill", "big effects", "punches should lunge in, not punch in place, the punch shoots out")
- Fire Whirl look (js/42): no fire column any more. While whirling only a small hot spark + embers + light marks the player; every hop (`pfzhit`) draws 13 speed lines (`wzLine`: thin bright rods, white-gold, drawn in 0.05 s then thin out) from the old spot past the new one, an X slash of light on the foe, fire burst + sparks.
- Punch look (`pyroPunchFX`): a big fire fist (fireball + thick comet tail) flies from the fist to the end of the reach in 0.17 s and bursts there (bigger when it hits), plus a ring of fire round the punch line at release. Uppercut rises a little, punch 2 dips a little. Ground punch blast bigger (1.7).
- Punch poses (js/35 `pf_up`/`pf_down`/`pf_spin`): `st:1` (no walk cycle), lunge stance with legs (`SKFEET`), deeper lean + crouch. Steps longer: `stepD` 36 (1.8 m), `slamStep` 36, `stepT`/`hitT` 0.15.
- Punch marker follows the combo (user 2026-12-10: "on hit 3 the circle still stays in place, it should carry on from the 2 punches", then "the circle should come at 3, why before"): on punch 3 only (from the spin until it lands) the floor fan (js/33 `pyFistAim`) turns into the ground punch circle (`slamR`) drawn where it lands (player + remaining step `slamStep` (shortened when a foe is in front) + 24), brighter when a foe is inside; then the fan comes back. Fixed: the visibility line had been swallowed by a comment, so the circle stayed on screen all the time. Combo step comes from the own `sk` pose events (js/26 → `pyFistAimStep`), no protocol change.
- Fixed: the bigger ground punch blast edit had swallowed the crack/scorch/ring calls into a comment.
- Punch 3 lunges into the circle (user 2026-12-10 picked option "C: the body dashes after it" over "circle moves ahead, body stays"): `slamStep` 80 (4 m, during the spin, stops at a foe in front), circle centre = landing + `slamOff` 10 (was +24), so the player lands in the middle of the ground punch. Tested: no foe = 1.8 / 3.6 / 7.5 m total; foe at 7.5 m = stops touching it, 12+12+25 lands. Capture part 3 foes moved to 8-8.5 m.

### Combo look from a reference clip (user 2026-12-10: Pinterest clip of a stylized sword combo VFX; "pose like that, big effects like that, our colours, that animation"; confirmed proposal: hop 1.5 m, punch 3 0.5 s, X flash)
- No fire fist balls any more. `pyroPunchFX` (js/42): punch 1 = big rising fire crescent round the body (`fireCrescent`, vertical plane, front-low → over the top) + sparks; punch 2 = diagonal crescent across the front + fan of 9 fire spikes forward (`fireSpike`).
- `fireCrescent` = custom ring-sector geometry (`fcGeo`) + shader (`fcMat`): thick in the middle, draws on in ~0.07 s, hot thin outer edge, saturated orange → dark red-orange edges (normal blend so it reads on snow; HDR made it white), burns away tail → head with noise.
- Punch 3 (`pyroSpinFX` + `pyroSlamFX`): 3 fire streaks swirl round the body while hopping, an X flash of light at the top (camera-facing, `wzLine`), then a big crescent swinging down onto the landing, a flat fire sweep round the ground, a ring of dust (smoke PARTS) and debris; old blast/cracks/scorch/fire wall kept.
- Host: `slamWind` 0.33 → 0.5, new `hopH` 1.5: punch 3 sets `p.pfHg` (own gravity, js/11 `pull`) and `p.vz` so the hop peaks at 1.5 m and lands at 0.45 s, just before the slam (cleared on slam / reset / stun / downed). Step 4 m over the same 0.45 s. Pose `pf_spin` d 0.9: crouch, both arms up while rising + one full turn, both fists down at the slam. Tested: peak ~1.4 m (sampled), lands after 0.43 s, damage unchanged.
- Punch 3 front flip (user 2026-12-10: "spin like the double jump" → picked the front flip): `pf_spin` uses new generic CANIM `fl:[u0,u1,turns]` (js/35 skillPose → `djOrient` + `djTurn` from js/72, same turn round the waist as the double jump front flip; undone at frame start by `caSpinRestore` → `djUnspin`) instead of the yaw spin `sp`; arms overhead through the turn, legs split (`SKFEET.pf_spin`).
- Hop made readable (user 2026-12-10: "it still doesn't jump"; host peak was 1.4 m but with the camera following it read as standing): `hopH` 1.5 → 2.5, `slamWind` 0.5 → 0.6 (lands ~0.53 s), `pf_spin` d 1.0 (slam key at 0.6), drawn height follows tightly during `pf_spin` (js/35 zs rate 60 like the double jump), floor ring hidden while in the air, take-off puff of dust + fire (`pyroSpinFX`). Tested: host peak ~2.3 m, drawn ~2.2 m.
- No slash arcs (user 2026-12-10: "the punches look like sword slashes, make them fists" → picked B "the impact happens at the fist, nothing flies out", and remove the crescent on punch 3): `fireCrescent`/`fcGeo`/`fcMat`/`fireSpike` removed. `pyroPunchFX` = big fire burst on the fist, two `shockRing`s bursting forward along the punch (uppercut tilted up, punch 2 tilted down), `armTrail` (short fire tongue back along the arm), speed lines past the arm (`wzLine`), short fire spray, sparks. `pyroSlamFX` = two shock rings rolling out along the ground + one standing ring facing forward + fire leaping up (blast, cracks, scorch, low fire wall, dust ring, debris kept).
- Punch 3 fist meets the floor (user 2026-12-10: "shouldn't punch 3 hit the ground?"). Root cause found on the way: since the combo-look commit 4f849f17 a mid-line `//` comment in `pyroFistBasic` had swallowed `setCd('basic',slamWind+slamRec)` and `emit({k:'sk',...,s:'pf_spin'})`, so the punch 3 pose (yaw spin, later the front flip) and its cooldown never ran. Restored on their own line. Landing pose `pf_spin` keys u .6/.84 = `[-.8,-.15,-.3,.43,-.3,.55,0,-.26]` (AMP_S scales these: lean ×1.5, crouch ×1.4; the first try −.62 crouch sank the body 1 m into the floor). js/72-loco `busy` now includes `o.caN==='pf_spin'` so the landing soak (−0.34 m drop) doesn't stack on the slam pose. Measured headless (arm meshes' lowest point, sprites excluded): 0.03-0.05 m above the floor through the hold. `WD.CANIM` exposed (js/41) for pose tests. Capture part 9 = `pslam3` (side view, no foes, `sideCam`).

