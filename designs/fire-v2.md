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
- r2 (user): the **left hand** throws **sidearm from the left side**, harder with more body twist (arm swings back out left with the torso wound, whips flat across the front, release ~0.16 s, follows through to the right). The ring shows **in the hand** during the wind-up. Legs stay free.
- r2: flies a **boomerang loop**: out along the aim to **8 m**, a wide swing round at the far end, back along the aim line; the way back moves with the thrower (follows you). Out and back ~0.7 s.
- **Pierces.** Every hit, on the way out and on the way back, = **10 damage** and counts 1 hit (2 foes in a line = 4 hits).
- **Hot Arm stacks are given only when the chakram reaches you**: +1 per hit (cap 3, 3 = the special stack). r2: the hand reaches out, the ring spins in the hand a moment, then its **fire runs up the left arm** (more with more stacks).
- **Cooldown 4 s, counted from the catch.** No ragdoll, no burn.
- Walls/ground on the way out turn it back early; the way back flies through everything. If it is lost (blocked by a dark shield, owner dies) no stacks, cooldown starts.
- Looks (r2): bigger (~1.5 m) ring of real shader fire with 7 sharp hooked blade teeth, fast spin, sparks behind; each slice through a foe leaves a **diagonal fire cut** across the body.
- Fist form still turns this slot into Fire Whirl.

## Next
- Fire Dash (Shift) details.

## Status

Open work for Hot Arm: see `notes/FIRE-V2-HOTARM-NEXT.md`.


- 2026-12-15 round 1 built on branch `fire-v2` (BA + Hot Arm). Review #284. Numbers still proposals where marked: BA range/speed unchanged, start every life with 3 stacks, gap 0.35 s, push ~2.6 m.
- 2026-12-15 round 3: charge 0.7 s (user), reach 3 m / 6 m, special lunges ~1.2 m, stacks on the HUD.
- 2026-12-15 round 4: charge 0.55 s (user), punches straight with a hold, charge VFX = gathering particles + circles.
