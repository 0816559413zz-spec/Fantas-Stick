# Earth — rework for 5v5 TDM

Context: the team is moving the old game to a 5v5 Team Deathmatch (later port to Roblox). Skills were made for the Castle Strike objective mode, so the "build / hold area" skills were reworked for a kill-focused mode. Decided with the user 2026-12-04; the user said "use the proposed values" for everything left open. Built 2026-12-04 (protocol v135).

Target time to kill (200 HP, no ult): keep ~5.6 s, same as before.

## Core concept (user 2026-12-10)
- Damage comes from BA: steady, non-stop, higher DPS than other classes, no burst. Other skills should not deal much damage (Stone Barrage already plays with BA).
- Strong when placed well, easy to punish when placed badly, not tanky.
- Kit v3 (user 2026-12-10): Stone Barrage (BA buff 6 s, cd 12: ring full at once, unlimited rocks, ring spins harder, each click/hold = 3 rocks one by one fast with a little spread every 1.2 s) • Terra Isle (old skill back unchanged) • Rock Ride • Boulder Shove (3 ring rocks fuse in the hand, one-hand push, 40 m, 20 dmg + push back 450 (~3.9 m), cd 10 (user OK), no ragdoll, needs 3 rocks, costs them during the buff too). BA: right click removed, reload 4.5 s. Stone Mark, Rock Spikes, Rock Surf removed.

## Unchanged
- BA (stone ring, 9 stones), right-click spread

## Dash — shared Dash for every class (user 2026-12-04)
- Earth's own Dash (pillar jump / air rock kick) is off; the air rock kick is removed for now (code kept dormant in `earthDash`).
- All classes now use one Dash (`js/09-dash2.js`): dash (leans toward the move, body keeps facing the aim), dash again within 0.9 s = normal-height jump, flip starts just after take-off (ground and air; a ground roll was tried and dropped) toward the dash direction (long body, arms wide, legs split), knee soak on landing like Rock Surf, then 2 s cooldown. One dash alone = no cooldown. In the air = no falling during the dash (2 air dashes max). Bump = small push, no damage, no ragdoll.
- Stone Mark (mark → 5 stone layers = petrify 1 s)
- Stone Barrage
- Ult Wrath

## Rampart — kept the wall, smaller and weaker
| Value | Before | TDM |
|---|---|---|
| Length | ~18 m (360) | ~10 m (200) |
| Thickness | r 30 | r 18 (thinner) |
| Height | ~5.5 m | same |
| HP | 250 | 150 |
| Lasts | 12 s | 6 s |
| Cooldown | 25 s | 15 s |

## Terra Isle → Rock Surf (`rocksurf`, same slot)
- A stone slab pops under the feet (0.25 s), then we ride it like a surfboard for 1 s at 300 (~15 m/s) → ~15 m.
- Steering: free, follows the crosshair in 3D (up/down, max 0.7 rad, at most 8 m above the ground). Turn rate 6.
- Hits the first enemy: 30 damage + Ragdoll (1 s, 1.5 m up, push 350), slab breaks, we hop off backward.
- Wall in the way or time out = slab breaks. Stun / freeze / being launched while riding = falls off.
- No BA, Dash or other skills while riding. Cooldown 12 s.
- **Press the skill again while riding** (round 5, numbers picked by Claude when the user asked to "make it good without my instruction"): the rock is kicked toward the crosshair point (speed 1100, range 650, 30 dmg + same Ragdoll as the ram), and we backflip off (up 10, back 380). Flip 0.75 s around the waist with the legs not together (right knee tucked high, left lower), arms swing up then hug in. Round 6: flip time follows the real jump (lands exactly when the flip ends), smootherstep spin, legs clearly staggered, then a 0.45 s landing crouch (knees bend, body dips, arms out) with a dust thud. Round 7: spin is fast at the start and slows down toward the landing (ease-out, gentle: not too slow at the end), not slow-fast-slow. Round 8: the spin the spin quickly speeds up first, then eases only a little (`spinEase`); jump back to up 10 (13 was too high), spin done in the first ~73% of the air time. Round 10-12: spin speeds up right at the start, light brake at the end, round 13: full spin speed at once then slows gently, jump up 8, and the feet land while the body is still a bit tilted (the turn finishes during the landing crouch).
- Pose (round 4): body turned sideways, front leg (toward the ride) deep bend, back leg braced, upper body bent down, arms out along the ride. The model's run clip is off while riding (that was the "still walking"). Grit/dust spray off the tail.
- Board (round 2): bigger lumpy rounded rock (~3 m × 1.8 m), flat top to stand on, plain colours (light warm top, darker cool bottom), no texture.

## Mud Swamp → Mud Cone (`mudswamp`, same id)
- Crouch and slap the ground with both hands (`CANIM.mudslap`, slap at 0.38 s), mud spreads forward as a cone.
- Shape (round 2): long triangle in front, apex at the hands, rounded wobbly edges, glossy wet mud. Length 280 (~14 m), half-angle 0.3 rad, already ~4 m wide at the hands (round 3: wider start, border bulges out and curls back in like water). Round 4: the mud rises up out of the ground. Round 5: slower (spreads in 0.9 s, rises in 1.3 s), a swell wave rolls from the hands to the tip, then small slow ripples stay on the surface. Round 6: mud stays on top of the floor (no sinking, it flickered) and fades in; the swell follows the spreading front.
- No damage. Enemies inside: 40% slower, no Dash / jump, feet sink. Lasts 5 s. Cooldown 12 s.

## Still open
- Final numbers after playtests (all in tune.html / F8 under Earth).
- Proper VFX files (currently code-made): surf trail + break, mud cone spread.

## Test
`python tools/serve.py 8765`, then `node tools/headless.js --game --url "index.html?nosw" --js tools/capture-earth-tdm.js --timeout 350 --quiet`, then `python tools/pack-motion-gif.py esurf --fps 20` (also `emud`, `eramp`).
