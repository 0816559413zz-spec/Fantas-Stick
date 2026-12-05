# Smooth movement round (design talk 2026-12-06; round 1 BUILT on branch `smooth-movement`, see HANDOFF)

Direction (user 2026-12-06): game = TDM only, focus on **smoothness as much as possible**: animation and camera. Talk first, then build everything in one overnight run.

## 1. Ledge grab (not full climbing)
- Jump toward a high-ground edge and come up a little short: the hands catch the edge and the player hangs.
- **Hold W** = automatic pull-up, a bit slow and smooth (hands, then knee, then stand).
- **Jump while hanging** = strong pull-up: the arms yank, the body shoots up over the edge with a little air, then lands on top.
- **Any other action lets go** (S, attack, skill, etc.). There is no dedicated "drop" key (user: S-only was too tricky).
- Open: whether A/D lets go or shimmies along the edge; how far below the edge still catches.

## 2. Dash 1 = roll (ground)
- Smooth roll instead of the burst. It ends straight into a run, with no stop.
- The old ground roll read as "floating" because of the long robe. This time the roll must be low and tight, with the cloth held to the body.
- Air dash 1 stays a dash.

## 3. Dash 2 flip = redirectable
- The flip starts toward the aim / move direction. At the halfway point the player can press a new direction key (e.g. W then D) and the flip turns toward it for the second half. This adds movement skill.
- Jump higher than now, without looking ugly. The air time is longer.
- Spin speed stays the same (not slowed), but the flip is longer.

## 4. Animation + camera pass
- Every transition is eased: take-off, landing soak, turn, hang, pull-up, roll exit.
- The camera reacts more (list to agree with the user before building).

## Claude notes
- These are protocol changes: bump PREFIX, the host owns state, the client predicts the same.
- Work on a branch, send a GIF of every piece, and merge only after the user OKs.

## User answers (2026-12-06, round 2)
- Flip length: the user asked how 1.5 turns would look (it lands upside down, so no). **Claude design:** 1 full turn over the longer air time. Fast spin at take-off, slowing as the body opens, so it lands upright with the knee soak. The spin timing is fitted to the landing.
- Redirect: **once**, only after the flip is past halfway.
- Hanging + A/D = **shimmy along the edge**, with its own animation.
- Camera:
  - **a**: FOV kick on dash/roll.
  - **c**: camera dips on a high landing.
  - **d**: on a W-hold pull-up, a short zoom-in or the camera drops a little.
  - **e**: try a soft camera lag while running, and show it to the user.
  - b (flip tilt) not picked.

## Locomotion answers (2026-12-06, round 3)
- Dash 1 in the air: if the feet are higher than ~0.6 of the body height above the ground (~1 m), Dash 1 is the old straight dash. Lower than that (or on the ground) = roll.
- Current problems seen in code (js/35 walk branch): legs swing forward/back only (strafe/back = sliding feet), no start/stop lean, stiff straight legs in the air, no take-off/landing poses, the body snaps to aim with no foot shuffle.
- Plan (user said yes):
  1. Legs step in the real move direction while the upper body aims (strafe = side steps, back = back steps, diagonals blended).
  2. Lean with acceleration: start, brake, and bank into turns.
  3. Jump in phases: crouch (visual only, the jump starts at once), push off, tuck, legs reach for the ground, landing soak (deeper after a higher fall).
  4. Turn in place: a foot shuffle when the aim turns more than ~60°.
  5. Cloak/arms swing from acceleration too.
- Hard landing: **slows the player briefly** (yes), not only a pose.
- Running: the upper body leans toward the run direction, and the camera tilts with it a little (not much). No crouch slide.
