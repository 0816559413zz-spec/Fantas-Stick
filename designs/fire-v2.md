# Fire (Pyro) v2: skill-by-skill redesign

Started 2026-12-15 (user). Design only: nothing is built yet.

## Class idea (user)
- Built around **Fire Dash**: get in and out fast.
- Two ranges. Ranged is possible but **weaker than melee**.
- No shield. Right click is a skill.
- Not designed for Castle Strike.

## 1. Basic attack (left click): Fireball
- A small fireball fired from the wand. Uses the 8 existing Mixamo shot poses.
- **7 damage**, one shot every **0.7 s** (was 8 dmg every 0.3 s). Holding the button keeps firing.
- No Burning. No ragdoll.
- Not decided yet (proposed: keep what the game has now): range ~20 m, projectile speed unchanged.

## 2. Right click: Hot Arm (punch)
- The **left arm** (free hand) punches straight out. A **big fire fist (~2.5 m)** shoots out in front, then breaks apart. Hit area = the fist's reach.
- Costs **1 stack** per punch. Holds up to **3 stacks**. Stacks come from a **mid-range skill** that is still to be designed. No stacks = no punch.
- The left arm burns while it holds stacks (bigger flame with more stacks).
- **Damage 25 / 25 / 40** (user 2026-12-15).
- **Special stack:** when the stacks reach **3 (full)**, the first stack turns **special** (looks different from the other two). It stays special until it is punched out, with no time limit. It is always used **last**, so a full chain goes 25 → 25 → 40. Starting from 2 stacks (no special stack) every punch is a normal 25.
- **Punches 1 and 2 (normal):** quick punches, each with its **own animation** (not the same move twice), with a smaller body twist. Fire fist ~2.5 m. No ragdoll.
- **Punch 3 (special stack):**
  - **0.55 s charge, standing still**: the body **pulls back** and stays **turned sideways** the whole charge, the left hand charges up with fire.
  - Then the arm punches **fully out**, with the body **twisted as far as it goes** toward the punch.
  - **40 damage**, fire fist **5 m long, 2× wider**, more impact.
  - **No ragdoll**: the enemy is **pushed back** (proposed 2–3 m, still standing).
- Still open: the minimum time between punches (proposed 0.35 s).

## 3. Q: Flame Chakram (user 2026-12-16, replaces Seeker Ember)
- Seeker Ember was dropped (user: too close to the basic fireball, wanted more mechanic).
- r3 (user 2026-12-17): still **left hand, sidearm from the left**, but readable: arm stretches out left (wind-up) -> **holds a beat** -> accelerates through (release ~0.33 s) -> **hand stays out** after the throw -> flows slowly back. Legs braced by the pose (right foot forward, knees bent). The ring shows in the hand during the wind-up.
- r3: flies **straight out 10 m and straight back** (slows at the tip, ~0.85 s out and back plus hit-stops); the way back moves with the thrower.
- r3: each hit **freezes the ring in the foe ~0.1 s** (hit-stop) before it flies on.
- **Pierces.** Every hit, on the way out and on the way back, = **10 damage** and counts 1 hit (2 foes in a line = 4 hits).
- **Hot Arm stacks are given only when the chakram reaches you**: +1 per hit (cap 3, 3 = the special stack). Catch: the hand snaps out, the ring hits the palm with a small recoil, then its **fire runs up the left arm**.
- **Cooldown 4 s, counted from the catch.** No ragdoll, no burn.
- Walls/ground on the way out turn it back early; the way back flies through everything. If it is lost (blocked by a dark shield, owner dies) no stacks, cooldown starts.
- Looks (r3): **pure spinning fire ring ~1 m** (no solid core or teeth): hot inner ring + wider outer flame ring, flame tongues trailing the spin. Each slice leaves a **big diagonal fire cut** (dark-orange + hot slash arcs, fire line, sparks).
- Old r2 (rejected 2026-12-17): boomerang loop, 1.5 m ring with hooked teeth, mocap legs.
- Fist form still turns this slot into Fire Whirl.

## Next
- Fire Dash (Shift) details.

## Status

Open work for Hot Arm: see `notes/FIRE-V2-HOTARM-NEXT.md`.


- 2026-12-15 round 1 built on branch `fire-v2` (BA + Hot Arm). Review #284. Numbers still proposals where marked: BA range/speed unchanged, start every life with 3 stacks, gap 0.35 s, push ~2.6 m.
- 2026-12-15 round 3: charge 0.7 s (user), reach 3 m / 6 m, special lunges ~1.2 m, stacks on the HUD.
- 2026-12-15 round 4: charge 0.55 s (user), punches straight with a hold, charge VFX = gathering particles + circles.
