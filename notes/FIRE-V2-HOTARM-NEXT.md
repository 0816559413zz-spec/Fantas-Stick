# Fire v2 Hot Arm: where it stands and what is left (2026-12-15, after round 7)

**2026-12-16: all poses approved by the user after round 10; fire arm attached. Nothing left here.** See HANDOFF Latest notes.

Branch `fire-v2` (not merged to main). Spec: `designs/fire-v2.md`. Review entry: review/reviews.json id 284.
Read `guides/ANIMATION.md` §2b (recurring pose mistakes) BEFORE touching any of this.

## User verdict on round 7
"almost ok, a bit more". Punch 1 OK. Special punch OK. Impact burst + hit-stop not complained about.

## Left to fix (round 8), user's words summarised

1. **Punch 2 still bad.** It looks like punch 1 but weaker: the wind-up is smaller, it does not get back to a full
   wind-up in time, so it punches early, looks light, and it is also slower.
   - Wanted: after punch 1, snap back to a wind-up at least as big as punch 1 (bigger is better), then a faster,
     harder punch than punch 1.
   - Likely cause: `ha_2` starts from the end of punch 1's hold, and the first key (u .12 of d .42 = 0.05 s) is too
     short to travel from the strike yaw (-1.3) all the way back to the wind-up (+1.1). The `'f'` ease is linear with
     a 90 Hz follow but the measured pose never reaches the wind-up.
   - Options: lengthen only the re-wind part of `ha_2` (e.g. d .5 with the wind-up key at u .22) and shift the hit
     time for punch 2 in js/06 (`hitT`) to match, or make the hit time per punch. Measure the yaw actually reached at
     the wind-up key in headless before showing it.
2. **Charge pose not good yet.**
   - Still **too high**: drop the hips more (now `HA_LEGS.ha_ch.drop` .22, hipY ≈ 0.40). Follow the Goku one-hand
     kamehameha reference: very low, front shin upright, knee over the foot, back leg long and straight.
   - **The charging arm goes through the face/head** (clips). The fist should sit at the side of the hip/waist, not
     cross in front of the head. Fix the ha_ch arm keys (Lx/Lz/elbow) in CANIM (js/35-sync.js) and check from the
     game camera and from the side.

## Where things are
- Punch poses: `CANIM.ha_1 / ha_2 / ha_ch / ha_3` in js/35-sync.js (keys `[u,Rx,Rz,yaw,lean,Lx,Lz,bodyZ,dip,ease]`,
  `j` = knees/elbow; ease `'f'` = fast linear).
- Legs / hips / head IK: `HA_LEGS`, `HA_HOLD`, `hotArmLegs` (late, via `hotArmLegsLate`) in js/72-loco.js.
- Gameplay numbers: `HOTARM.v` in js/06-pyro.js. Hit impact efx `hahit` → `hotArmImpactFX` (js/42).
- Capture + measurements: `node tools/headless.js --game --url "index.html?nosw&part=2" --js tools/capture-fire-v2.js --timeout 300`
  (retry if fewer than 70 `shots/motion_fv2ha_*`), then `python tools/pack-motion-gif.py fv2ha --fps 20`
  and copy to review-vids/2026-12-15/fire2_hotarm.gif. Log gives arm angle, feet, hipY, head angle per pose.

## Done so far (rounds 1-7)
Damage 25/25/40, 3 stacks, special used last with 0.55 s charge, push and 1.2 m lunge; HUD 3 bars; held punch
stance; knee hinge IK; head on target (charge looks at the fist first); hit burst + hit-stop; special stretches
forward with the arm 0° off target.
