# Glacier Wall — round 3 design (camera impact + clearer charge)

Status: **built 2026-12-13 (round 3), waiting for review #280.** Open points below decided by default: enemies keep the plain shake; the blade glow is a view effect, so everyone sees it (helps dodging).
Branch `cam-standard`, review #280. Round 2 is on disk but not committed:
- Charge 0.76 s (`FWALL.v.wind` 0.76, js/07).
- View `FWSL` {back .26, wind .74, T 1.16} (js/72).
- Camera pulls out and rises during the charge (`CAMKEYS.glacierwall`, js/31).

## What the user asked

1. When the slash sends the wall out, the **camera should feel the impact** more: sway with the swing a little, then slam. The user isn't sure of the details and asked me to design it.
2. **Make the charge pose clearer.**

## 1. Camera impact on the slash (t = 0.74 s → about 1.4 s)

Timeline. Times are from the press; the slash is at 0.74.

| t (s) | Beat | Camera | Why |
|---|---|---|---|
| 0.62–0.74 | Tension | Creep in a little (d −0.3 on top of the pulled-out view), FOV −2 | A small "breath in" before the hit makes the hit bigger |
| 0.74–0.84 | Swing (sway) | Whip-pan with the sword right → left: side s +0.15 → −0.2, roll r +3° → −2°, ease out | The camera follows the sword's direction; it feels like the swing pushes the camera |
| 0.84 | Wall erupts (slam) | One frame punch in d −0.5, then kick back to d +2.2 in 0.12 s; FOV +6; camera drops l −0.3 then bounces back up | "Ground jolt" = the camera bounces down/up, not a random shake |
| 0.84–0.99 | Vertical jolt | Up/down only shake (2–3 bumps, decaying, 0.15 s) instead of the random shake 1.4 | Up/down shake reads as "something heavy came out of the ground" |
| 0.84–1.3 | Follow the runner | The side offset slowly tracks the bright runner racing along the curve (start → end) | The eye follows the wall growing |
| about 1.25 | Aftershock | Small second vertical kick (a third of the first) when the runner bursts at the far end | Closes the move with a second beat |
| 1.45–2.3 | Settle | Ease back to the normal frame (as now) | |

Already there: `impactFrame` 0.09, `hitStop` 0.08, `screenRadial` and `shake(1.4)` on `fwall` (js/72 `fwallFx`). Plan: keep the impact frame and hit-stop; replace `shake(1.4)` for the caster with the vertical jolt; bystanders keep the plain shake.

### Build notes
- `CAMKEYS` already supports roll `r`. Add a key channel `v` (vertical jolt amplitude) that `camSeqTick` turns into a decaying sine on the camera y, or one small `camJolt(a,dur)` helper next to `shake`.
- Aftershock: call `camSeq`/`camJolt` from the runner's end burst in js/72 (`FWRUN`, when `end` flips), only if `mine`.
- The slam frame must line up with the `fwall` event, not with the timer guess. Start the slam part from `fwallFx(…, mine)` (like `slamgo`/`slam` do for the plunge), so lag cannot move it.
- Check with `tools/probes/cam-film.js?cls=frost&only=glacierwall`, plus cam-audit pops (no 1-frame jump above about 0.3 m except the planned punch).

## 2. Clearer charge pose (0.26–0.74 s)

Round 2 charge = twist +0.18, crouch +0.07, small tremble, small sparks. From the game camera it reads weak.

| Part | Now | Proposal |
|---|---|---|
| Sword | Back right, low | Lift higher and further back (tip up/back ~30° more). The blade is the thing the eye reads |
| Body | Twist 0.93 | Twist about 1.15, deeper crouch (+0.12), wide braced stance: back leg loaded, front knee bent (**no falling lean**: force = twist + crouch + braced leg; measure head vs feet) |
| Off hand | Follows | Points forward along the wall line (shows where the wall will go) |
| Sword glow | None during charge | Glow on the blade grows with the charge (reuse the `fwEnh` core/shell look at 0 → 0.6 opacity), flash at full |
| Sparks | Small, hard to see | Bigger (size 6–10), more of them, from a wider ring; plus frost mist gathering at the feet |
| Floor | Nothing | Thin frost ring under the feet that grows during the charge (crisp edge, soft fade, no flat band) |
| Tremble | 0.02 | Rises with the charge (0 → 0.04), stops dead the frame before the slash (contrast) |

Rules to keep (memory): character animation standard (wind-up, body twist, braced legs, hit-stop, settle), no falling lean, VFX glow must fade, no white-out, check from the game camera.

## Open points to ask when we come back
- Should the vertical jolt also hit nearby enemies' cameras (smaller)? Right now only the caster gets the full impact.
- Should the sword glow during the charge be visible to enemies as a warning? It helps them dodge.
