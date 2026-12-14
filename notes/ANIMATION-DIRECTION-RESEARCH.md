# Animation direction research (2026-12-14)

User request: "more whole-body movement everywhere, not just the upper body; and the upper body is not just arms and torso. Research it at Animation Director level."
User diagnosis (agreed): every character's animation is the same type and feels weak.

Status: **research / direction only**. Nothing here is applied in the game yet. Pick a pilot (section 6) before changing code.

---

## 1. Why our animation feels weak and samey (diagnosis of the current system)

What one cast key in `CANIM` (`js/35-sync.js`) can say today:
`[u, armR.x, armR.z, twist, lean, armL.x, armL.z, roll, body y, ease]` + optional `j` = knees, left elbow, thighs, leg spread.

Rig bones (from `js/48-ragdoll.js`): hips, spine, chest, neck, head, upper_arm / forearm / hand (L/R), thigh / shin / foot (L/R).
**No** clavicle (shoulder), finger or toe bones.

| Problem | Cause in our system |
|---|---|
| Every class moves the same | One recipe for all (anticipation → strike → hold → overshoot → settle) with the same tempo. Earth and Nature have the same mass and rhythm. |
| Moves start "from the arm" | `twist` / `lean` / `roll` turn the whole torso as one block. Hips and chest never separate, so there is no wind-up coil and no hip-first chain. |
| Body stays on the spot | There is no root travel (step, lunge, hop back) in the pose data. `body y` only sinks. The feet stay planted while the arms do everything. |
| Upper body = arms + torso only | The head only follows the aim. The neck, shoulders (no clavicle), wrists and hands have no keys. Chest compress / expand (breath) is not used. |
| Everything arrives together | All joints hit their key on the same `u`. Real motion breaks joint by joint (hips, then chest, then shoulder, then elbow, then wrist, then weapon). |
| Hard to read in a fight | Black cloak + round head: from the game camera, arms close to the body merge into one dark blob. Small angles do not read. |

---

## 2. Principles (what an animation director checks)

### 2.1 Power comes from the ground: the kinetic chain
- Order: **feet push → hips rotate → chest follows → shoulder → elbow → wrist → hand / weapon**.
- Each link starts **1–3 frames (~0.03–0.08 s) after** the one before it and peaks after it. This "successive breaking of joints" is what turns a stiff pose into a whip.
- Settle runs the same way down the chain: hips settle first, the hand and weapon last.
- At the snap point (release, impact) the chain is **straight for at least one frame**, like a whip crack.

### 2.2 Separate the hips from the chest (coil)
- Wind-up: hips turn **less** than the chest (or even the other way). The torso twists like a spring.
- Strike: **hips fire first**, the chest catches up, then passes the hips on the follow-through.
- This hip-chest gap is the main thing missing from our poses.

### 2.3 Weight and balance
- Before a move, the weight shifts **onto the back foot** (load), then transfers **onto the front foot** (release). The centre of mass travels; it does not just sink.
- Big moves **step or lunge** (0.3–1.5 m root travel), then plant. The front knee absorbs, and the back heel lifts.
- **Separation and compensation**: when one part is thrown out (an arm or a weapon), another part goes the opposite way (the other arm pulls back, the hips counter, the head stays steady). This makes the strike look powerful and keeps the body balanced.
- Recoil after a heavy release: a small step back or a hop.

### 2.4 Line of action
- Every key pose should have one clear curve (C or S) from the head through the spine to the supporting foot. A straight vertical body = no energy.
- Anticipation curves one way, and the strike flips the curve the other way. That **reversal** is what reads as force.

### 2.5 The upper body is more than arms and torso
| Part | What it adds | Rule |
|---|---|---|
| Eyes / head | Intent | The head **looks at the target first** (leads by ~0.1 s), then the body follows. On impact the head stays steady or recoils slightly. |
| Neck | Attitude | Neck forward = aggressive / heavy. Neck up = proud / light. Different per class. |
| Shoulders | Power and tension | The shoulder **rises and pulls back** in the wind-up and **drives forward and down** on the strike. We have no clavicle, so fake it with chest roll + upper arm angle, or add the bone. |
| Chest | Breath and effort | **Breathe in / expand** on the anticipation, **compress** on the strike, and puff out again on the hold. |
| Spine | Curve | Spine and chest bend separately (C curve), not one stiff block. |
| Wrist | Snap | **Cock the wrist back** in the wind-up and **flick it** on the release. The wrist peaks last, after the elbow. |
| Hand | Personality | Open palm (push / magic), claw (grab / dark), fist (earth / fire), two fingers (light / precise). This needs hand shapes: no finger bones today. |
| Free arm | Balance | Never dead. It counter-balances (separation and compensation) and points or reaches in the anticipation. |

### 2.6 Lower body (not just "stand there")
- Feet: heel lift and toe pivot on twists. Toe bones are missing; fake it with foot pitch.
- Knees: load (bend) before the move, drive (extend) on the strike, absorb on landing.
- Stance width and stagger change with the move: wide = power / stable, narrow = fast / light.
- Every skill gets a **footwork plan**: plant, step, lunge, pivot, hop, slide or kneel.

### 2.7 Timing and spacing
- **Contrast** is what makes speed: a slow, held anticipation makes a fast strike feel faster. Same speed everywhere = weak.
- The player's own moves need short anticipation (responsiveness): put the "feel" into the **follow-through and recoil** instead of a long wind-up. A 1–2 frame anticipation already helps.
- **Hit-stop** on contact: light 2–4 frames, medium 5–8, heavy / charged 8–12 (at 60 fps).
- **Smears** on very fast swings: a motion trail or stretched mesh on the 1–2 fastest frames (VFX ribbon along the hand or weapon path).
- **Moving hold**: never freeze completely. Keep a small tremble or drift (we already use `tm`).

### 2.8 Secondary motion
- The cloak, hair and accessories lag and overshoot (springs). The cloak shows the body's speed: it should flare on spins and lunges.
- The head and hands get a small spring settle after big stops.
- Idle: breathing + weight shift between feet every few seconds, different per class.

### 2.9 Readability from the game camera
- Check every key pose **as a silhouette from the gameplay camera**. If the arms are inside the body outline, the pose does not read.
- Exaggerate 20–40 % beyond realistic. Overwatch's animators push "a little further than normal" for personality.
- Telegraph = a clear anticipation silhouette + a hold, so enemies can read big skills.

### 2.10 Personality per class
Overwatch: each hero **walks** differently, and even reloads show personality. Every class needs its own **movement language**: tempo, weight, stance and signature curve.

| Class | Tempo | Weight | Stance / curve | Signature |
|---|---|---|---|---|
| Earth | slow wind-up, huge release | very heavy, sinks into the ground | wide, low, neck forward, C curve down | stomps, slams, knees absorb, ground shake on plants |
| Storm | snappy, staccato | light, springy | up on the toes, narrow, sharp angles | quick twitches, hops, wrist flicks, hard stops |
| Frost | controlled, precise, then sudden | medium | upright, elegant, long lines | slides, clean extensions, small exact holds |
| Pyro | explosive, continuous | medium-heavy, aggressive | forward lean, shoulders up | punches from the hips, chest pumps, flame flares on every breath |
| Nature | flowing, smooth, rhythmic | light, grounded | S curve, soft knees, wrists lead | dance-like follow-through, spirals, the free hand always alive, no hard stops |
| Light | calm, then instant | weightless | tall, chest open, chin up | float and drift, symmetrical poses, palms open |
| Darkness | creeping, then lunges | low, slippery | hunched, head forward, claw hands | slow builds, sudden lunges, lingering settles |

*(Draft table for the user to adjust.)*

---

## 3. What our tools need (system changes, for a later code round)

1. **Split twist**: separate `hipTwist` and `chestTwist` (+ `spine` bend) keys, with auto lag.
2. **Chain delay**: one setting per pose (e.g. `lag: 0.05`) that offsets each link down the chain (hips, chest, shoulder, elbow, wrist) automatically, so every pose gets overlap for free.
3. **Head / neck keys**: `look` lead (looks first) + neck pitch per key; still blended with aim.
4. **Wrist keys** (L/R pitch / yaw) + **hand shape** presets (needs finger bones or swappable hand meshes).
5. **Shoulder raise** (fake with chest roll + upper arm offset, or add clavicle bones to the model).
6. **Root travel curve**: step / lunge / hop distance over the move (visual only, or synced with the host when it moves the hitbox), with foot locking so the feet do not skate.
7. **Foot roll**: heel lift / toe pivot keys.
8. **Breath / chest scale** key (expand / compress).
9. **Class motion profile**: tempo multiplier, stance width, neck / spine base, spring stiffness for secondary motion, applied to idle, run and every cast of that class.
10. **Smear / trail** hook on the fastest frames (VFX ribbon along the hand or weapon path).

---

## 4. Review checklist (every new or changed pose)
1. Where does the power start? (It must be the feet / hips, not the arm.)
2. Do hips and chest separate in the wind-up?
3. Does the weight move from the back foot to the front foot? Is there a step or lunge?
4. Is there a clear C / S line of action, and does it reverse on the strike?
5. Does the head look first? Do the shoulder, wrist and hand have their own timing?
6. Does the free arm counter-balance?
7. Is there contrast (slow, then fast) and a hit-stop / hold on the impact?
8. Does the settle run down the chain (hand last)? Do the cloak and hair overshoot?
9. Does the silhouette read from the game camera?
10. Does it match the class's motion language (section 2.10)?

---

## 5. Notes on our art direction
- The black cloak hides the legs and arms. Consider a shorter or more fitted cloak, a lighter inner colour, or a coloured trim / sleeve per class, so the limbs read in motion.
- The round head with no face direction makes "look first" hard to read. A visible face direction (hood edge, eye glow, nose shape) would help.
- Watercolor style: motion trails and smears can be painted brush strokes, matching the art style.

---

## 6. Suggested next step (needs the user's choice)
Pilot one move, before / after: rebuild **one skill** with the full chain (hips first, coil, step-in lunge, head leads, shoulder + wrist snap, free arm compensates, cloak flare, hit-stop + brush smear). Candidate: Nature Timber Lance throw (recently reworked many times) or a basic attack that the player sees all the time.
If the user likes it: build the system pieces in section 3, then the class motion profiles, then go class by class.

## Sources
- Mariel Cartwright, "Powerful and Effective Animation for 2D/3D Games" (GDC China): https://media.gdcvault.com/gdcchina14/presentations/833784_MarielCartwright_PowerfulAndEffective_EN.pdf
- Dan Fornace, silhouettes / weight shift: https://fornace.medium.com/fighting-game-design-with-dan-fornace-the-power-of-silhouettes-915fde48318f
- Cascadeur, separation and compensation in strikes: https://cascadeur.com/blog/general/separation-and-compensation-principle-in-strikes-animation
- Game Developer, 12 principles in games (Jonathan Cooper, Game Anim): https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games
- Overwatch, Mei animation (David Gibson): https://80.lv/articles/david-gibson-animating-mei-in-overwatch
- Overwatch, first-person animation personality (Matt Boehm): https://www.gamedeveloper.com/design/how-i-overwatch-i-communicates-character-from-a-first-person-perspective
- Follow-through and overlap (hips peak first, then chest and head): https://www.animationmentor.com/?p=4645
- Dark Souls 3 attack anatomy (silhouette, weight, telegraph): https://www.gamedeveloper.com/game-platforms/anatomy-of-an-enemy-attack-in-dark-souls-3
- Juicy attacks, smears and hit-stop: https://www.gdquest.com/library/juicy_attack/
- Line of action, C / S curves: https://posemy.art/blog/s-curve-drawing-guide/

---

## 7. Basic movement first (user 2026-12-14: "start from basic movement, all the way to rolling, flip, jump")

What the clips in `assets/chars/student.glb` actually move (measured, rotation range per bone):
- idle: spine 2°, chest 3° (breath), head 14° look-around. Hips, neck, hands, feet: 0.
- walk: hips 10°, spine 14° counter-turn, foot 28°, head 4–6°. Chest, neck, hands: 0.
- run: hips 18°, spine 22°, foot 40°. **Chest, neck, head, hands: 0.**
So chest, neck, head and wrists were dead in every basic move; rolls and flips only turned the whole body and bent limbs.

Locomotion rules from the research:
- Run: hips and shoulders counter-rotate (left hip forward = left shoulder back), but keep the twist small (no "washing machine" torso). The pelvis drops on the swing side and the chest counters it. The head stays mostly level and looks where it is going; keep head keys sparse (no jitter).
- The upper body keeps moving after the root stops (follow-through): it lags on a start and pitches on at a stop.
- Jump: crouch, then stretch on take-off, hang at the apex (look down toward the landing), then land with a compress whose size follows the fall; a short recovery so control stays responsive (anticipation 2–4 frames at most for the player).
- Rolls / flips: tuck the chin, curl the hands, point the toes, then open out into the landing. Ground the roll (no floating) and split it into move + settle.
- Overlap: the order hips, then chest, then head, with the hands last; residual motion damps down the chain.

Round 1 built (`js/72-body-life.js`, view only, every class): an additive layer on the bones above. Each part follows through a damped spring, stiff at the hips and soft at the hands, so overlap comes for free. Signals: breath + slow weight shift (idle); step phase measured from the real feet (hip drop, chest counter-turn + shoulder dip, head level, neck forward with speed); forward acceleration (chest / head lag on start, pitch on stop); vertical acceleration (take-off arch, landing compress); turn rate (head leads into turns); body tilt / robe wrap (tuck chin, hands, toes in rolls and flips); hand speed (wrists drag). Class motion profile `BLP` (amp, spring speed, landing size, neck attitude). `?bloff` turns it off for before/after captures.

Sources (locomotion):
- Run cycle counter-rotation, head upright: https://gamedeveloper.com/art/animating-the-run-cycle
- Run cycle layering (knees, hips, torso counter-rotation): https://www.animationmentor.com/blog/animating-dynamic-run-cycles/
- Subtle torso twist, no "washing machine": https://cursa.app/en/page/character-animation-starter-kit-run-cycles-and-faster-locomotion-basics
- Upper body keeps rotating after the root (follow-through): https://courses.cs.washington.edu/courses/cse459/03wi/Projects/Adam/run/run.html
- Jump phases, recovery vs responsiveness: https://mocaponline.com/blogs/mocap-news/platformer-animation-guide
- Squash on landing, stretch on take-off: https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games
- Dodge = move + settle; floating rolls look wrong: https://forums.funcom.com/t/why-is-the-new-dodge-animation-basically-just-dodging-with-heavy-armor/95873/3
