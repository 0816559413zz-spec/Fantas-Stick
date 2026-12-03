# Light ult (Radiant Sovereign): new basic attack

Status 2026-12-03: first version is in the game (pushed). Spec from the user, built in one session; more tuning planned on the user's own PC.

## What the user asked for

- The old BA (held palm laser) was hard to use, so it is replaced by **shooting many small light balls**.
- **11 balls per shot**, shotgun spread: "spread too much, shoot 8 hit like 5" — more hits with luck and good aim.
- **1 shot per second** (cd 1 s while holding left click). Balls fly fairly fast, slower than the first try.
- Each ball **pops into a small hex dome, radius 1 m** (splash, not a big area).
- **No ragdoll.**
- **Arm shakes on every shot** (reuse the existing god form arm pose, arms take turns).
- **Magic circle (วงเวท)** appears when shooting and the balls come out of it. VFX: light balls + hex dome, gold.
- **Finisher (ult key again) stays the same.**
- **Damage: not decided yet** (placeholder below).

## Open items (next steps)

0b. **2026-12-03 round 5 (local, waiting for OK):** cycle `baGap` 1.5 s: arm reaches (`baReach` .16, body leans to the reaching arm), 10 small balls stream over `baStream` .6 s (hand trembles), struggle `baStruggle` .22 s (stronger shake), BIG last ball (`big`, 2.6× size, dmg `baLastDmg` 30, dome `baLastR` 40 = 2 m) with a gun-like kick (pose slot `u.pose[7]` fx: 1..2 struggle, 3..3.6 kick → arm flips up, elbow bends back, body rocks back 0.55 m visual only, eases home). Small balls `baDmg` 3. Round 6: `baSpread` .07 (tighter), last ball has no spread, kick harder + twists the body away from the shooting arm. Every ball stops and pulses `baPop` .25 s before its dome pops; damage at the pop (`G.lgPops`, `lightPopTick`). Muzzle shock ring per ball (`lgBaMuzzle`).
0. **2026-12-03 round 2 (local, waiting for the user's OK):** circle moved to the shooting palm (`lightUltCircle(p,inp)` → `lightUltOrigin(p,u.arm,aim,1)`, balls start there), `LG_BA.circ` 1.45 m, `circHold` .75, every circle line drawn as a dark amber band under a gold line + white core (reads on bright skies). `baDmg` 6 (user). Checked: one ball = one damage per enemy (direct hit is inside the splash; `lightUltBeamHit` is the unused old laser).
1. **Magic circle position — the user meant ON THE HAND**, not above the head. The current build puts it above the head; the user said keep it for now. To move it: change `lightUltCircle(p)` (server origin of the balls) to the leading palm — `lightUltOrigin(p,u.arm,aim,1)` gives the palm point — and in the view place `lgBaCircle` at that point (it already faces the aim). Size `LG_BA.circ` (now 4.4 m, meant for the head) should go down to ~1.2–1.6 m for a hand.
2. **Damage per ball** (`baDmg`, now 3) — the user will decide.
3. Check the circle in the real game: in headless shots it looked faint against the bright sky/floor; it is a normal-blend canvas texture (`lgBaCircleTex`) with a soft gold disc.

## How it works (code)

Server — `js/09-light.js`
- Values in `LT_UL` (`defSpell(... 'radiantsovereign')`):
  - `baN:[11,11]` balls per shot (min,max — random between them)
  - `baGap:1` seconds between shots
  - `baSpd:850` ball speed (units/s, 20 units = 1 m)
  - `baSpread:0.16` cone half-angle (radians)
  - `baR:20` splash radius (units → 1 m)
  - `baDmg:3` damage per ball per enemy (placeholder)
  - `baBall:6` ball hit size
  - `baUp:3.4`, `baFwd:0.5` circle position above / in front of the head (metres)
  - `baWindup` arm raise time before the first shot
- `lightUltTick`: holding fire → windup → every `baGap` calls `lightUltVolley`, flips the arm (not on the first shot), resets `u.age` so the arm recoil (`lightFormRecoil`) plays again → that is the shake. `u.shot` stays null, so the old laser never draws.
- `lightUltCircle(p)` = where balls start. `lightUltVolley` picks the aim with `lightUltRay`, spreads each ball inside the cone, finds its wall/ground end with `aimRay3`, pushes it to `G.lgBalls`, emits efx `lgultba`.
- `lightBallTick` (called from `lightQueueTick`): moves balls, pops on the first enemy touched or at the end point, `aoeHit` to every enemy within `baR`, emits batched efx `lgultpop`.
- Protocol PREFIX was bumped to v131 for these events.

View — `js/68-light-view.js`
- `LG_BA` look values: ball size, halo, tail, `circ` (circle size), `circHold`, `popIn`/`popOut` dome timing, colour.
- `lgBaCircle` (one circle per caster, spins faster on each shot, fades after `circHold`), texture `lgBaCircleTex`.
- `lgUltVolleyFx` = balls (core + halo + tail) flying to the end points sent by the server.
- `lgUltPop` = small hemisphere with the Crystal Guard hex shader (`LG_GDOME_FS`) + flash + sparks.

## Test / GIF

```
python tools/serve.py 8765
node tools/headless.js --game --url "index.html?nosw" --js tools/capture-light-ult-ba.js --timeout 300 --quiet
python tools/pack-motion-gif.py ultba --fps 20
```
Delete old `shots/motion_ultba_*.jpg` first. In game: pick Light → Crystal Bond a friend → ult → hold left click.
Review Board item #233.
