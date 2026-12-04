# Earth — rework for 5v5 TDM

Context: the team is moving the old game to a 5v5 Team Deathmatch (later port to Roblox). Skills were made for the Castle Strike objective mode, so the "build / hold area" skills were reworked for a kill-focused mode. Decided with the user 2026-12-04; the user said "use the proposed values" for everything left open. Built 2026-12-04 (protocol v135).

Target time to kill (200 HP, no ult): keep ~5.6 s, same as before.

## Unchanged
- BA (stone ring, 9 stones), right-click spread, Dash (pillar jump / air kick)
- Stone Mark (mark → 5 stone layers = petrify 1 s)
- Stone Barrage
- Ult Wrath

## Rampart — kept the wall, smaller and weaker
| Value | Before | TDM |
|---|---|---|
| Width | ~18 m (360) | ~8 m (160) |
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
- Pose: whole body turned sideways, knees bent, arms out for balance, head looks forward. Grit/dust spray off the tail.

## Mud Swamp → Mud Cone (`mudswamp`, same id)
- Crouch and slap the ground with both hands (`CANIM.mudslap`, slap at 0.38 s), mud spreads forward as a cone.
- Shape: soft, rounded, wobbly edges, glossy wet mud (not a sharp triangle). Length 120 (~6 m), half-angle 0.52 rad (~60° total).
- No damage. Enemies inside: 40% slower, no Dash / jump, feet sink. Lasts 5 s. Cooldown 12 s.

## Still open
- Final numbers after playtests (all in tune.html / F8 under Earth).
- Proper VFX files (currently code-made): surf trail + break, mud cone spread.

## Test
`python tools/serve.py 8765`, then `node tools/headless.js --game --url "index.html?nosw" --js tools/capture-earth-tdm.js --timeout 350 --quiet`, then `python tools/pack-motion-gif.py esurf --fps 20` (also `emud`, `eramp`).
