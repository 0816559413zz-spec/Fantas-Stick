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

## 3. Q: Seeker Ember (user 2026-12-16)
- Spammable single-target throw that builds Hot Arm stacks. **10 damage, 1.2 s cooldown, 8 m range.** No ragdoll, no burn.
- Looks like a little **fire spirit (wisp)**, not a fireball: small round shader flame head with two dark eyes, 3 sparks circling the head, and a thin tadpole-like wiggling tail (orange); the hit pops into a burst of sparks and rising flame wisps; pops on hit.
- **Light homing:** locks the foe nearest the aim line when thrown and bends a little toward it; a clear miss stays a miss.
- Each hit = **+1 Hot Arm stack** (3 = the special stack). Hot Arm now **starts every life at 0** stacks.
- Animation (r3): the **left hand** coils low on the left, snaps hard out to the **right and up** (release at 0.1 s), then the forearm **curls back in toward the body**, holds briefly (~0.2 s) and eases back slowly (whole move 1.15 s). Any other left-arm move replaces it at once. Legs stay free (walking keeps its clip).
- Replaces Kindle on Q in the Fire kit (fist form still turns this slot into Fire Whirl).

## Next
- Fire Dash (Shift) details.

## Status

Open work for Hot Arm: see `notes/FIRE-V2-HOTARM-NEXT.md`.


- 2026-12-15 round 1 built on branch `fire-v2` (BA + Hot Arm). Review #284. Numbers still proposals where marked: BA range/speed unchanged, start every life with 3 stacks, gap 0.35 s, push ~2.6 m.
- 2026-12-15 round 3: charge 0.7 s (user), reach 3 m / 6 m, special lunges ~1.2 m, stacks on the HUD.
- 2026-12-15 round 4: charge 0.55 s (user), punches straight with a hold, charge VFX = gathering particles + circles.
