# Optimization backlog

Notes + status. Items marked [x] were done on 2026-10-18 (overnight session).
Measured 2026-10-17 on the user's PC in a hidden Claude Browser pane, so absolute numbers are rough; compare before/after with the same harness (bottom of this file).
Scope of this track: logic, performance, algorithms, loading. Not balance/gameplay.

Priority: **P1** = real bug or big win, **P2** = clear win, **P3** = nice to have / needs more measuring.

## 2026-12-08 clipping planes cannot be pre-warmed

- Hall Arena TDM profile (10 players): ~12.8 ms GPU submit, players 5.1, effects 1.5, host tick 1.4, 2D HUD 1.1, cloth 0.7 per frame; the felt lag was mid-fight shader-compile hitches, worst Nature Timber Lance (0.5–0.7 s per cast).
- three r160 `renderer.compile()` ignores `material.clippingPlanes`, so warm-up and the SHR gate compile a different program than the draw. Timber Lance now uses a world-space shader discard (`nkPlaneCut`, js/68) and its warm compiles into `composer.renderTarget1` (screen target = sRGB key). First cast 493 → 22–28 ms. **Rule: no `clippingPlanes` on effects; use a shader discard (`nkPlaneCut`, js/48 `deathClipMat`). Any manual `gl.compile` warm must target `composer.renderTarget1`.**

## 2026-11-23 Preload standard

Shader compiles (not downloads) cause the fight/match-start freezes. Rules for every system and the graphics/perf plan (registry, entry loader, mid-match compile detector, fixed light rig, painterly in assets): `guides/PRELOAD-STANDARD.md`. Gate: `node tools/shader-gate.js` (mid-match shaders must be 0; baseline 45–76 per run).

## 2026-11-28 class looks and map prop draws

- In the scripted 12-player High workload at 960 × 540, median submissions fell from 695 to 596 on Meadow and from 684 to 639 on Castle Strike (`fcs-file`). Main-pass Storm class-look submissions averaged about 39 → 6 on Meadow. Castle Strike submitted about 25 intact crate draws before the change and 6 combined crate/barrel batch draws afterward. Whole-frame timing varied between runs, so these draw counts do not establish a live FPS gain.
- Storm writes its core and glow ribbons into two meshes per player. Pyro samples its left-arm joints once per frame and uses fewer decorative flame meshes on remote players beyond 8 m. Class looks skip off-camera updates, reuse the same group through temporary visibility changes, and release owned geometry when the look changes. The test checked Storm's live ribbon range, camera turn-away and return, and group reuse through an invulnerability blink.
- Crates and barrels use tiled instances of the existing model, with intact and broken states in separate batches. A snapshot transition moved one crate from the intact batch to the broken batch and restored it to the correct slot when the original state returned. The entry queue prewarms the new arc and prop variants. HUD feed text widths are recomputed only for new lines or when font loading completes.
- Wind Sonic Boom uses one instanced batch of five tip glints per wing with a single-pass material. The headless charge probe measured 20 → 2 main-pass glint submissions. During dissolve the two tip groups submit zero draws and detach when the wings finish recovering. Entry preload includes the charge variant.

## 2026-11-28 shader queue and cloth

- A focused Meadow browser probe added a detached subtree with 300 children. The old shader queue retained 302 entries each frame; the new queue retained zero. Both delayed `add` to the main scene and delayed `attach` to the effects scene still prepared their materials.
- Cloth caches each body capsule's segment and bounds per simulation tick. A seeded comparison of 8,192 points across 24 capsules (including zero-length segments and extended wrists) had 1,656 corrected coordinate values and zero output differences. The isolated kernel was faster in three of four alternating pairs, with noisy timings.
- A 10-player Meadow bot fight at 720p High still put render submission first. The live baseline and local retest had nearly identical median frame intervals (~85 ms in this setup), with slow spikes in both. The retest had different draw and shader counts as the real-time fight evolved, so this does not establish an overall FPS improvement. Mid-fight shader variants remain an open issue.

## 2026-11-28 shadow rendering

High refreshes the directional shadow map every other frame in regular matches and honors explicit invalidations. Its previously 4096² maps now use 3072² (43.75% fewer target texels). Ultra and Cinematic keep their shadow target and refresh rate. All soft-shadow levels use iterative rotation for the same PCSS sampling spiral and tap counts.

In a warmed High test-room A/B with the old cadence and target restored inside the same session, the two comparisons averaged 286 → 265 and 289 → 266 draw calls. Timing varied. The live Meadow 10-player profile from an earlier build put render submission first, then player updates and VFX, with grass and particle simulation each below 0.5 ms on the CPU in that run. These measurements are from headless Chrome and do not establish the player's live FPS.

## 2026-11-22 map and combat rendering

- High grass fell from 148,120 to 68,800 submitted blades (740,600 to 344,000 triangles per frame). Seeded positions, uneven patches and four blade profiles replace the more uniform pattern. Meadow also replaces its 420 baked tufts with fewer clumps in three shapes, each using four to six triangles.
- Castle Strike uses fewer ground decorations and simpler coast pines in frustum-culled tiles. Each coast surface went from 132,160 to 69,984 triangles. Opaque geometry occludes the coast sky shader, and High updates its shadows every other frame or when the scene explicitly requests an update.
- The shared continuous combat particle multiplier dropped from 0.50 to 0.40 and the soft budget from 3,000 to 2,400. Decorative bursts and scripted particle emitters also use lower counts. Hit sparks and warning geometry retain their existing rules.
- In the 1280 × 720 High headless runs, Castle Strike fell from 1.84M submitted triangles to 0.97M on average after alternating shadow updates (1.09M on shadow frames). The warmed Meadow capture fell from 1.04M to 0.62M. These are renderer counters, and frame timing from the harness varied. A separate mixed fight cast 30 skills across all 11 paths without browser errors.

## A. Bugs found while measuring
- [x] **P1 Texture leak.** (fixed: `disposeTree`/`disposeMaterial`; textures stay ~30 across matches) Each `hostToLobby` → `hostStart` leaves 7–10 GPU textures behind (61 → 110 after 6 matches). `buildWorld()` (line ~3462) and `disposeObj()` (~4208) only call `geometry.dispose()`; materials and their `map` CanvasTextures are never disposed. Fix: dispose `material` (+ `material.map`) too, skipping shared ones (`glowTex`, `projGeo`/`tailGeo`-style shared assets).
- [x] **P1 Cloak NaN** (found 2026-10-18 in the heavy bench): enemy wizard cloaks (height 1.7) had NaN in their top row of vertices every frame — the rest positions are Float32, so `0.85f` is a hair above `hh=0.85` and `Math.pow(negative,1.5)` = NaN (console `computeBoundingSphere(): Computed radius is NaN`). Fixed with `Math.max(0,…)` in `updateCloth`; also `updateCloth`/`localVel` now reset on non-finite state. Side finding: in the old build, a NaN mesh plus bloom could turn the whole screen black in a test (bloom off = picture back); the new build did not black out under the same test.
- [x] **P2 Doc/code mismatch.** (done 2026-10-18: loading at page open is the better behaviour now that the SW caches the files, so the comment was fixed, not the trigger.) Comment at line ~2616 says audio loads on first click; it actually loads at page open (`ac()` runs on load). Decide which is wanted and fix the comment or the trigger.

## B. Hitches (frame spikes)
Normal in-game frame here ≈ 9–17 ms.

| Moment | Spike | Measured cause |
|---|---|---|
| First menu frame | 162 ms | 20 shader compiles |
| Match start, map not seen yet | 107–176 ms | `buildWorld` 24–42 ms JS + 11 new shaders + ~150 geometry uploads |
| Match start, same map again | ≈ 52 ms | world rebuilt from scratch every time |
| First pyro spell of session | 89 ms | +381 geometries in one go — **cause not found yet** |
| First frost ult (ศูนย์สัมบูรณ์) | 213 ms (later casts 31–40 ms) | not pinned down |
| Boss spawn (wave 5) | 45 ms | +90 geometries, +1 shader |
| 3 bots join lobby | 45 ms | ≈ 43 un-shared geometries per `makeStudent` |

- [x] **P1 Pre-compile shaders.** (2026-10-21: the old prewarm compiled for the screen (srgb+ACES) instead of the composer RT and skipped hidden objects, and disposing warm materials deleted the programs → replaced by the countdown warm-up `js/51-warmup.js`; first-use spikes now ≈ normal frames; harness `tools/bench-firstcast.js`) (done: `prewarmShaders()` after `buildWorld`, `gl.compileAsync` + hidden VFX group; first spell casts no longer compile — Permafrost still adds 1 program) Call `renderer.compileAsync(scene, cam)` right after `buildWorld` / during the 3-2-1 countdown, and once for the menu stage. Also pre-warm VFX materials (shield, colossus, boss) by adding them invisible once.
- [x] **P2 Find the pyro +381 geometries / frost-ult spike** — obsolete: those placeholder spells were replaced by the user's Pyro/Frost designs; the new ones were measured after prewarm (≤ 20 ms).
- [x] **P2 Share geometry/material between characters.** (done 2026-10-18: `sGeo/sMat/sStripe` caches, marked `userData.keep`; only the animated cloak geometry, the shield ShaderMaterial and the foot ring material stay per character. Ghost mode now swaps to transparent clones via `setGhost` instead of editing materials. Result in the heavy bench: 5 bots joining the lobby 66 → 26 ms and +195 → +35 geometries; heavy scene 892 → 512 geometries, 39 → 25 textures; match start 294 → 124 geometries. Draw calls unchanged — see C.)
- [x] **P3 Cache built maps** (done 2026-10-18: `WCACHE`, LRU of 3 built worlds incl. their globals; props are rebuilt per match). `tools/bench-start.js` (solo co-op, maps castle→meadow→castle→meadow→castle→hogsmeade→castle): **returning to a cached map: `hostStart` 10–12 → 0.4 ms, worst frame 75–97 → 36–41 ms (= a normal frame in that run)**. First visit of a map is unchanged (meadow ≈134–206 ms, hogsmeade ≈100–120 ms, the very first match after the menu ≈600 ms) — this happens during the 3-2-1 countdown. Cost: up to 2 extra worlds kept on the GPU (≈ +50–80 geometries). Random maps never repeat back-to-back, so the cache hits about 1 match in 3 with 7 random maps.
- [ ] **P3 First-visit map hitch** (≈100–200 ms, during the countdown). Tried `gl.compileAsync(world,cam,scene)` before adding the world → no measurable gain (so it is not only shader compile; likely geometry/texture upload + first shadow pass); reverted. Next idea if needed: build/upload maps in the background while in the lobby (`WCACHE` warm-up) or time-slice `buildWorld`.
- [x] **P3 Pool enemies and projectiles** — measured, not worth it (2026-10-18): in the heavy bench `syncProj`+walls+minions+mode objects cost 0.02 ms/frame (`WD.PROF` `projMode`), particles/FX 1.7 ms, GPU submit 6.9 ms. Revisit only if a bullet-heavy mode appears.
- [ ] **P3 Time-slice heavy builds** (spread `buildWorld` over a few frames) — only if A/B fixes are not enough.

- [x] **P1 Multi-target / AoE hitch** (reported by the user 2026-10-18). Measured: the damage math and per-hit FX are cheap (6 dummies hit at once: frame 2.6 → 4.7 ms; flashing a skinned file model compiles 1 extra program once). The visible stutter was the **local hit-stop** (`hitStop`, added with the "hit feel" pass): every own hit ≥15 dmg stopped *rendering* for 55–80 ms with no cooldown, so AoE/multi-hit attacks froze the screen almost half the time while the host sim kept running (then everything jumped). Fix: `hit` events carry `a:1` for `aoe`/`zone` damage → no hit-stop; after a hit-stop there is a `HSTOP.gap` (0.3 s) before the next one. Single strong hits keep the same feel. Event field is optional/backward compatible (no PREFIX bump). Verified by the user in the Test Place (2026-10-18): no more stutter.

## C. Draw calls / render cost
- [x] **P2 Measure the heaviest scene** (done 2026-10-18, `tools/bench-heavy.js`: castle, solo + 5 bots — coop allows max 6 — wave 5 dragon + 7 adds, everyone casting every slot, ~7,900 particles). Baseline: **~1,280 draw calls (max ~1,400)**, 118 k triangles, 48 shader programs, frame median ≈ 30 ms in the hidden pane (vsync-quantised, use calls/geometries to compare, not ms). Each player is ~110 meshes (≈35 in the body + spell props), mostly drawn twice (shadow + main).
- [x] **P2 Merge the static body parts of each character** (done 2026-10-18, `mergeBody`): inside every group of a student (body, legs, arms, wand, scarf ends) all plain-colour parts become one mesh with the shared `BODYM` material (front/double side); colour/roughness/metalness are per-vertex attributes (`color`/`aRough`/`aMetal`, shader patch `bodyPatch`). Parts with a texture (striped tie/scarf), emissive (gold wand), transparency or `userData.anim` (cloak) stay separate. Body meshes per player ~35 → ~15. Heavy bench: **draw calls median 1,285 → 1,045 (−19 %), max 1,405 → 1,151**; +4 shader programs; 5-bot lobby join 26 → 42 ms (merge cost, still below the original 66 ms). Visual A/B at the lobby (same looks) shows no difference.
- [x] **P3 Same merge for enemies** (done 2026-10-18): `makeEnemy` uses `sGeo/sMat/bMat` + `mergeBody` (a second pass also merges same shared-material siblings such as glowing eyes; flat-shaded spider hair and the troll club `userData.anim` stay separate). Heavy bench: **draw calls median 1,045 → 1,006, max 1,151 → 1,081; geometries 537 → 483**. Total for the whole track: **1,285 → 1,006 median (−22 %), 1,405 → 1,081 max (−23 %), 892 → 483 geometries**. Cost: building a character now merges meshes, so 5 bots joining the lobby takes ≈30–60 ms (noisy; 26 ms with sharing only, 66 ms originally). Visual A/B on the pitch: goblin, small/big spider, pixie, dummy, dragon identical; wizard/troll checked in the new build only.
- [ ] **P3 `InstancedMesh` for many enemies of the same type** (spiders, pixies) — the merge part of this item is done (see above).
- Good already: particles = 2 point systems, 1 draw call each, max 5,000; forests/grass/candles use `InstancedMesh` (15 places); `batchStatic` merges map statics.

## D. Loading
Page open today: `index.html` 538 KB (≈ 82 KB inline icon SVGs — moved to `icons/*.svg` 2026-10-18) + `three.module.js` 1.24 MB unminified + 9 addon modules + PeerJS 91 KB + fonts + 73 SFX (752 KB, 74 parallel requests) + menu music 1.7 MB (streamed). Match start: `amb/<map>.ogg` + `music/<map>.ogg` (~2 MB, streamed).
- [x] **P2 Use a minified / trimmed Three.js** (done 2026-10-18: `three.module.min.js`, 257→166 KB gzip, 1.27→0.67 MB to parse. Addons are still unminified `examples/jsm/` files — small; a custom tree-shaken build would need a build step.)
- [x] **P2 Service Worker cache** (done 2026-10-18: `sw.js`, cache `wd-<PREFIX>`, network-first page / cache-first CDN / stale-while-revalidate same-origin; `?nosw` disables; details in HANDOFF §3. Not cached: streamed music (Range requests) — see new item below.) for `index.html`, Three.js, PeerJS, audio, future models: fast repeat visits, works if unpkg is down, offline solo. Needs versioning so players never get stuck on an old build (tie to `PREFIX`).
- [ ] **P3 Audio priority / sprite.** Load common SFX (bolt, hit, step, UI) first, rest when idle — or pack all SFX into one audio sprite (1 request instead of 74).
- [ ] **P3 Prefetch the chosen map's music/ambience in the lobby.**
- [ ] **P3 Offline music.** The SW skips Range requests, so `<audio>` music is not cached (offline = synth music). Option: SW answers Range requests by slicing a full cached copy, filled when the track first plays.

## E. Direction: streamed asset files (agreed with user 2026-10-17)
Goal: models, VFX and sounds become files that are easy to edit/replace with better-looking made assets; code stays in `js/`; the current code-built versions stay as fallback.
- [x] Asset loader: `GLTFLoader` (+ Draco or Meshopt) loading `.glb` on demand, with a promise cache. (done 2026-10-18: `loadModel`, lazy import)
- [x] Fallback rule: show the code-built model until the file arrives (or forever if it fails). (done: `modelOr`)
- [ ] LOD: low-detail first, swap to high-detail when loaded / when close.
- [ ] Prefetch next map/boss assets in lobby and buff screen. (props of the current map are prefetched when the map is built; lobby prefetch not yet)
- [x] Service Worker (D) stores everything after first download. (done: `assets/` cached with their `?v=`, manifest network-first)
- [x] Asset manifest (one JSON listing files + versions) so the loader and Service Worker share one list. (done: `assets/manifest.json`; Blender conventions in `guides/ASSETS.md`)
- [ ] Licences: repo is public — only CC0 / CC-BY / self-made assets, credits in guide.

## F. Future tech plan: big maps + lots of destruction + many skill lights (talked with user 2026-10-22 — record only, do later)
User's future goals: bigger maps, more and finer breakable things, light from skill effects. Map + mode design comes first; do not start this until asked.
- **Now:** stay on WebGL (three.js 0.160) + JS. Measured: sim/particles < 2 ms per frame, the heavy part is drawing (GPU submit ≈ 7 ms in the heavy bench).
- **Skill lights:** only 6 pooled point lights today (`LPOOL`, js/27). In WebGL forward rendering every lit pixel loops over every light, and a change in light count recompiles every shader (see the 2026-10-21 warm-up entry) → more real lights does not scale. Options: (a) fake light (emissive + glow sprites + light decals on the ground) — works now; (b) **WebGPU + tiled/clustered lighting** (three.js WebGPU renderer, TSL) → 100+ dynamic lights. Shadows from skill lights stay expensive either way (keep to 1–2).
- **Backdrop (done for all outdoor maps 2026-10-28, `js/67-backdrop.js`):** cheap fake scenery rings outside the play area make maps look bigger; add other maps to `BACKDROP`.
- **Bigger maps:** split into zones, LOD (low-detail far away, also §E), bake static map lighting (lightmaps / light probes), keep `batchStatic` for unbreakable parts. Breakable parts can't be merged → more draw calls → instancing per chunk type; WebGPU lowers draw cost and allows GPU culling / indirect draws.
- **More/finer destruction:** debris physics with **Rapier (WebAssembly)**, debris simulated on each client only (visual), network sends only "which piece broke" (bandwidth is the real online limit, not CPU).
- **WebGPU cost/risk:** every custom GLSL shader (fireVol, ice, particles, grass, trails, soft particles, AO/grade passes…) must be rewritten in TSL; some friends' browsers/devices may lack WebGPU → need a WebGL fallback.
- **First step when the user asks:** a separate test scene (not the game): WebGPU + 100–200 moving lights + one house breaking into a few hundred Rapier chunks; open on the user's and friends' PCs, compare FPS and which devices can't run it; decide from those numbers.

## G. Round 2026-10-25 (user: "แล็คมาก") — CPU-bound on the user's AMD iGPU PC
- [x] Auto quality shadow toggle = full shader recompile (~2 s freeze) → auto keeps shadows on, updates every 4th frame at lvl 2.
- [x] Cloth `Math.hypot` → `Math.sqrt` (V8 hypot is slow), typed edge array.
- [x] Particle removal O(n) compaction instead of per-item `splice`.
- [x] Additive DoubleSide transparent materials single pass (`forceSinglePass`, js/01).
- [x] `burnNum` cached canvases (no per-frame shadowBlur).
- [x] Auto quality CPU-aware (2026-11-01): `QUAL.cpu` vs frame time; CPU-bound → `lvl` up, resolution kept.
- [x] Particle uploads only `0..n` (`addUpdateRange`), empty systems skipped (2026-11-01).
- [ ] Full GPU particle sim (spawn once into fixed slots, shader computes position/colour/size from age): saves the remaining ~3–4% CPU of `updateParticles`, but ~180 `PARTS.push` sites with free-form fields, curl drift and terrain height would change how every approved effect looks → only with the user's OK + VFX re-review.
- [ ] `drawLabels` (name tags / HP bars, 2D canvas) is now the biggest game-side CPU cost (~6%) → next candidate.
- [ ] Remaining CPU: three.js render traversal/matrix updates, `getParameters` for 54 normal-blend DoubleSide materials (two-pass), cloth still ~8%, labels/HUD 2D.

> In-game numbers: Settings → ภาพ → ข้อมูลประสิทธิภาพ (F3) + กราฟ FPS (`js/71-perfhud.js`); the 📋 button copies them as text.

## H. Round 2026-11-05 — user's perf report (TDM, valley, 12 players) — record only, nothing fixed yet
User's F3 report (1920×911, graphics high): **34 FPS, 1% low 11 FPS, worst 101 ms, CPU 23.6 ms/frame (host sim only 1.2)**, 662 draw calls, 1,025k triangles, **243 shaders / 2,433 geometries / 1,209 textures**, JS 218 MB, 1,142 particles, 12 people, net 22 snapshots/s · 88 KB/s per client.
Reproduced in the hidden pane (`?nosw`, `lobbyBotFill()` → 11 bots, `G.mode='tdm'; G.mapPick='valley'`, frames driven with `WD.hostStep` + `WD.render` + `readPixels`): render-side CPU 19–20 ms/frame, host 0.7 ms, 1.0–1.7 M triangles, 260–1,300 draw calls depending on the fight. `WD.PROF`: **gpuSubmit 10.6 ms** (three.js traversal + draw submit), **fx 6.4 ms** (particles/shapes/lights/vfx/debris), **players 4.9 ms** (syncPlayers + grass + cloth), hud2d 1.1 ms, hostTick 0.6 ms.

**The big one — the game gets slower the longer a session runs (leaks between matches):**
- [x] **P1 Skeleton bone-texture leak.** (done: `disposeTree` calls `skeleton.dispose()` for skinned meshes. **Fixed 2026-11-05:** textures stay ≈180 and geometries ≈1,000 over 4 matches in a row (were +84 textures/match); warm-up chars freed in game, rebuilt in the next lobby; no console errors, characters render normally.) Every skinned character part gets a `Skeleton` with its own bone `DataTexture` (`computeBoneTexture`), but `disposeTree` (js/29 ~427) never calls `skeleton.dispose()` (no `skeleton.dispose` anywhere in `js/`). Measured **+84 textures per match** with 12 players (12 chars × 7 skinned parts of `char_student`): 99 → 182 → 270 → 362 → 447 → 531 → 615 over 6 matches, never going down. This is how the user reached 1,209. Fix: in `disposeTree`, `if(o.isSkinnedMesh&&o.skeleton&&!keep)o.skeleton.dispose()` (careful with skeletons shared by outline copies in js/47 ~491 and js/68 ~61, which `bind(m.skeleton)` to the original).
- [x] **P1 Warm-up characters never freed.** (done: `gameWarmFree` js/51, called from `renderGame` js/37 — disposes `GWARM.chars` 2 s into the match; programs stay because `pinPrograms` pins them, file geometry/materials are `keep`.) `GWARM.chars` (js/51 ~122/131) keeps one hidden `makeStudent` + file model per distinct look forever and adds to it every lobby (bot looks are random per fill, friends add more). Seen: 12 hidden rigs = 604 meshes left in the scene in the lobby. Hidden objects are not drawn, but three.js still updates their matrices every frame and they hold GPU memory. Fix: clear/dispose `GWARM.chars` when the match starts (or cap it, LRU of ~12).
- [x] **P2 Hidden code-built body under the file model.** (done 2026-11-06: `useFileModel` js/22 removes layer-31 leaf meshes + unused `hair_/tie_/wand_` variants; code cloak no longer simulated once the file model is in (js/35). 12-player scene 2,844 → ~2,050 objects.) Each player has ~28 visible meshes (7 skinned `char_student` parts + wand/tie/props) and **~23 hidden** code-built fallback parts that are still traversed every frame. Once the file model is ready, remove (or detach) the fallback parts instead of hiding them.
- [ ] **P2 Check geometry growth too:** geometries went 264 → ~1,250–1,580 over the session (part of it is the `WCACHE` map cache + warm-up chars); re-measure after the two P1 fixes.
- Draw calls looked higher in later matches (first match 260–420, later 560–1,070) but fight intensity differs between runs — **not proven** to be a leak; re-measure after the fixes with a fixed scripted fight.

**Per-frame cost (not leaks):**
- [ ] **P2 Players = most draw calls.** 12 players × ~28 visible meshes ≈ 395 draws + ~311 shadow casters. Ideas: merge the 7 skinned `char_student` parts into 1–2 skinned meshes (one material + atlas/vertex colours) in Blender/export; merge the static code-built extras (wand, tie, belt) per player like `mergeBody`; drop `castShadow` on small parts (tie, buttons, wand).
- [ ] **P2 FX mesh particles are very high-poly.** The 3 biggest single meshes in the scene are FX mesh-particle `InstancedMesh`es (js/46 ~202, ice colours): **198k, 91k, 79k triangles** (≈ 4k triangles per shard × 20–50 instances). Need a triangle budget for `.mesh.json` used as particles (e.g. ≤ 300 tris) — VFX Studio could show tris per instance and warn. Also `water_ringwave_low` ×3 = 38k tris each.
- [ ] **P2 `fx` 6.4 ms/frame** — split it (`updateParticles` / `updateShapes` / `updateLights` / `updateVfx` / `updateDebris`) with `WD.PROF` sub-timers to find which one.
- Shadows are not the problem: `shadowMap.autoUpdate` is already off (updated every N frames); turning shadow updates off completely changed render CPU by only ~0–1.6 ms.
- [ ] **P3 Network for 12 players:** 88 KB/s per client × 11 clients ≈ 1 MB/s upload for the host at 22 snapshots/s. Fine on LAN/fibre, may be too much for a home upload with 12 real players → delta/quantised snapshots, interest management, or a lower snapshot rate for far players.

**Dev-environment note:** once in the pane, a Service Worker from an earlier load stayed in control even with `?nosw` and every same-origin fetch failed (`Failed to fetch`, page stuck without `WD`) while `curl` to the server worked. Unregistering the SW fixed it. Not reproduced; if a player ever reports "the game won't load", check this first.

## I. Round 2026-11-06 (user: "sometimes stuck at 20 fps all the time")
- Why exactly 20: on a 60 Hz screen the browser shows 60 / 30 / 20 fps; a 12-player brawl costs ~25–31 ms CPU per frame here (bench below), so bad moments drop to 20.
- Bench: `node tools/headless.js --game --js <script> --profile <name>` (new): wrap the part to measure in `console.profile()`/`console.profileEnd()`; prints the top self-time functions and saves `shots/<name>.cpuprofile`. 12-player TDM valley bench script = 11 bots via `lobbyBotFill`, huddled, 400 frames with `WD.hostStep` + `WD.render`. Timings on this laptop swing 30 → 65 ms between identical runs when other sessions render at the same time — compare A/B interleaved.
- New `WD.PROF` sub-timers: `p.sync` `p.grass` `p.cloth` (players), `fx.parts` (= updateZV effects + updateParticles) `fx.shapes` `fx.lights` `fx.vfx` `fx.debris`, `h.labels`.
- Profile (frame ≈ 100%): three render ≈ 50% (`renderBufferDirect`/setProgram/uniform upload ≈ 28% for ~800 draws — per-draw cost, many distinct materials), effects+particles ≈ 15%, `updateMatrixWorld` ≈ 10%, syncPlayers ≈ 7%, HUD ≈ 5%, cloth ≈ 4%.
- [x] `gl.debug.checkShaderErrors` off (js/27, `?debug` turns it back on): every new shader made the CPU wait for the compile (`getProgramInfoLog` ~3%).
- [x] Hidden code body + unused file-model variants removed, code cloak not simulated (see §H P2).
- [x] F3 panel shows the GPU name and warns when it is a built-in GPU (this laptop has Radeon built-in + RTX 3050: Chrome on the built-in one = very slow; fix = Windows Settings → Display → Graphics → Chrome → High performance).
- [ ] **Shaders still compile mid-fight:** 12 new programs in a 400-frame 12-player brawl (each 50–280 ms freeze): material flag combos (cacheKey index 49–52) not covered by warm-up, point-light count change 10→6 (index 36), earth/water outline materials (`_eOlMat` js/47, `_wtOlMat` js/68) first used mid-fight. Fix = warm these combos in js/51 / keep light count fixed.
  - 2026-12-13: the light-count part is fixed — the warm-up rehearsal (`warmGather` js/51) moved the shared `LPOOL` lights into `WARM.hold` (out of the scene), 14 → 12 point lights = all materials recompiled (one 9–16 s frame headless). Now lights are skipped and `updateLights` re-adds a stray pool light. Probe `tools/probes/freeze-hunt.js`. Still open: first-time `dclip` / `dark-body-tint` / `gd_blush` variants.
  - 2026-12-13 (2): with a full entry preload, 60 s TDM × 3 classes with ~25 deaths each = 0–1 mid-match compiles (Frost sword death dissolve, pose ribbons and 78 new skill events added to the warm-up). Measure with `tools/probes/freeze-hunt.js?cls=…&kill=120` (waits for the preload; lists each new program + its meshes).
- [x] `h4Portrait` (js/66): readback moved to the start of the next frame (`h4PfRead`, called in `frame()` js/37) — the GPU has finished by then, so no stall.
- Shader compiles mid-fight, detail (2026-11-06): the new programs are ShaderMaterial **fragment-source variants** not warmed (fireVol `uN.uS.uSim…`, heat haze `hazeMat` ring/plain, a `t.c` shader, an `uOp.uInt.uScale.uFlow…` shader) + a textured MeshStandardMaterial when far buildings stream in. One freeze per variant per session (programs are pinned after), not the cause of steady low FPS.
- [ ] Draw calls: players' 7 skinned parts + extras per player (see §H P2 players).

- [x] Cloth round 2 (2026-11-06): body-frame cloak + 60 Hz step → 2.4 → 0.65 ms in the 12-player brawl.
- [ ] Headless can't measure GPU: `gpuWait` ~32 ms unchanged with bloom off or half resolution. Needs a real play session (F3 panel).
- [~] Mid-fight shaders: 3-4 → 0-1 per 500 frames on 4 maps (shadow pass in `warmDraw`, `fireSeqVol`, crack variants). Left: occasional flipSided STANDARD; map lights counted 10 or 6 keep two program sets.

## G. 12-player room measurement (2026-11-06, user: "เสกบอทให้เต็มห้อง 12 ตัว เฟรมเรทไม่ถึง 60")
Setup: solo host, FFA, `lobbyBotFill` → 12 players (11 bots, mixed paths, lv 1), meadow, browser pane 1024×768 @ DPR 1.25, **Intel Iris Xe (integrated)**. Numbers = `WD.PROF` per frame over 5–6 s + perf panel (`js/71-perfhud.js`).
| Graphics | FPS | frame | CPU (JS) | host sim | draw calls | triangles | render size |
|---|---|---|---|---|---|---|---|
| auto (dropped itself to level 2, scale 0.45) | 57 | 17.5 ms | 12.5 ms | 0.5 ms | 207 | 173k | 461×346 (blurry) |
| high | 29 | 34.8 ms | 19.5 ms | 0.5 ms | 387 | 604k | 1280×960 |
CPU per frame on **high**: `gpuSubmit` (three.js walking the scene + issuing draws, incl. shadow pass) **8.9 ms** · particles + skill visuals (`fx.parts`: `updateParticles` 2.5 + `updateZV` 2.0) **4.6 ms** · `p.cloth` (own cloak only!) **2.5 ms** · 2D HUD `hud2d` **2.3 ms** + name labels `h.labels` **1.5 ms** · `p.sync` 1.7 ms · host game logic `hostTick` **0.6 ms** + snapshot 0.4 ms. The rest of the frame (~15 ms) = waiting for the GPU.
Scene: 1473 visible meshes, **744 shadow casters**, 100 skinned meshes (≈8 per character), ~2000 geometries (stable, not growing).
**Conclusion: WebAssembly would not help** — the game logic is 0.6 ms; the cost is drawing (CPU side of draw calls + GPU) and view-side JS. Wins in order:
- [~] **Shadow casters** — 2026-11-06: character accessories (tie, wand, hair base, tiny trim) no longer cast (`useFileModel`, js/22). Map props still cast; next: small props/debris. **Was: Shadow casters 744 → only characters + big props** (small props, flowers, tufts, fences, debris off) — cuts the shadow pass (draw calls + GPU).
- [ ] **Merge each character into 1–2 meshes** (8 skinned parts + hair/wand/tie separate today) → ~100 fewer draw calls with 12 players; far characters: update animation every 2nd frame.
- [x] **Cloth** — 2026-11-06: ≤2 solver steps per frame (was 4: slow frames did more work) + body capsules on alternate iterations (last one always) → 3.4 → 2.4 ms in the brawl bench. **Was: Cloth 2.5 ms** for one cloak — profile `clothTick` (world gather `clWorld` with 12 players nearby? solver iterations) — should be < 0.5 ms.
- [~] **2D HUD + labels** — 2026-11-06: name labels are pre-rendered images (`nameTag`, js/35) → 0.48 → 0.30 ms; rest of `hud2d` still open. **Was: 2D HUD + labels 3.8 ms** — cache text (name labels as pre-rendered sprites/canvases, redraw only on change).
- [~] **Particles on CPU** — 2026-11-06: colour object cached on the particle, curl noise every other frame (×2 step) → 10.1 → 7.7 ms at ~7k particles. **Was: Particles on CPU** (~900 alive, 2.5 ms) — cap per effect or move motion to the GPU (shader-driven, like the existing point systems).
- [x] Auto graphics (GPU-bound) order — 2026-11-06: bloom off first → resolution down to 0.7 → lvl 2 → only then 0.55/0.45. **Was:** GPU side at full res: auto mode drops to scale 0.45 (very soft image) before cutting effects — consider cutting bloom/SSAO/soft particles first, keep resolution ≥ 0.7.

Brawl bench after round 1 (`tools/bench-bots.js`, meadow, 11 bots paths [0,1,2,6,7,0,1,2,6,7,0], seeded, 600 frames, hidden pane): particles 10.1 → 7.7 ms, cloth 3.4 → 2.4, labels 0.48 → 0.30, gpuSubmit 30.8 → 27.4 (≈ −7 ms CPU per frame). Median frame unchanged (~81 ms) because the hidden pane's readPixels sync is a fixed ~20–30 ms wait that does not change with half resolution / no grass / no shadows → **GPU cost cannot be measured in the Claude pane**; check real FPS on the user's PC with F3.

Round 2 (2026-11-06, same bench): finer `WD.PROF` sections — `zv.*` inside `updateZV` (ice/slash/storm/fire/frost/kit/**fxfile**) and `h.*` inside the 2D HUD (bars/texts/hud/social/ffa/hud4). Findings: VFX Studio runtime `updateFx` was the biggest skill-visual cost (**3.1 ms**) — `fxCurve` rebuilt + sorted the curve key list on every value read → keys now sorted once per curve object (`fxCurveKeys`, WeakMap; off in `?studio` so edits still show) → **2.0 ms**. 2D HUD is now small (drawHUD 0.7–0.9, FFA board 0.3, labels 0.23 ms). Per-player sync 12 players ≈ 2.5 ms (anim 0.4, broom/cloak 0.4, path visuals 0.7). Map prop shadows: map is already merged/instanced, visible map casters ≈ 70 → low value, not changed. Biggest CPU left in a 12-player brawl: particles ~5 ms (~7k alive; next idea = pool particle objects to cut GC / move motion to GPU) and three.js render submit (≈ 2000 scene nodes, ~1200 of them the 12 characters incl. bones).

## J. Round 2026-11-05/06 — "big fights drop from 50 to 20–30 FPS" (user)
Bench: `tools/bench-fight.js` (TDM valley, 12 players, everyone casts every slot + ult every 1.5 s, seeded `Math.random`, fixed kits; `window.BENCH_KITS=[...]` to pick kits). Hidden pane, 1920×911. Runs still vary ±2–3 ms / ±100 draw calls between runs, so compare draw calls and repeat runs.
New `WD.PROF` sub-timers (render loop): `fx.zv/fx.parts/fx.shapes/fx.lights/fx.vfx/fx.debris`, `pm.proj/pm.walls/pm.earth/pm.wind/pm.water/pm.props/pm.mins`, `zv.frost1/zv.storm/zv.fire/zv.frost2/zv.kit/zv.fxrt`, `wt.dragon`.

Calm → big fight (render-side CPU per frame): **≈8 → 17–26 ms**, GPU wait 13 → 17–24 ms. Where the extra time goes (ms/frame in the fight):
| Part | ms | Note |
|---|---|---|
| `gpuSubmit` (three.js traverse + draw) | 7–10 (calm 3.5) | 480–900 draw calls; up to ~2,500 visible objects traversed |
| `fx.parts` (CPU particles) | 3–3.7 | 5,000–6,500 particles |
| `players` (sync + grass + cloth) | ≈3 | same as calm |
| `hud2d` (name tags, HP bars, HUD) | 2.2–3 (calm 1.2) | 2D canvas text every frame |
| `zv.fxrt` (fx.json runtime) | ≈2 | |
| `wt.dragon` (water dragon) | 0.7–3 | only when a water player is fighting |

- [x] **Code-built shapes batched** (done 2026-11-06, `js/30-particles.js`): ring/ringv/arc/dome/warn/warnr/rune/decal are now one `InstancedMesh` per kind (additive: opacity folded into the instance colour = same picture; decal: per-instance `iOp` alpha). Before, every ring/scorch mark was its own Mesh + new material; one random fight had **493 rings alive at once**. A/B screenshot (warn circles, rune, lava decal) identical. Earth+pyro fight: draw calls 644/722 → 584/702, CPU 17.5/17.8 → 16.8/16.5 ms (small, within noise on mixed kits). Ordering note: decals now draw before other transparent objects (renderOrder −1), glows after (3).
- [x] `curlAt` no longer allocates an array per particle per frame (less GC).
- [ ] **P2 Particles on the GPU** (§G item) — still the cleanest big CPU win for fights, but changes how approved effects move → needs the user's OK + VFX re-review.
- [ ] **P2 HUD text cache** — `drawLabels` redraws every name/HP text each frame; cache per player (re-render only when text/HP changes).
- [ ] **P2 Earth ult area rings** (`js/47-earth-view.js` ~617): spawns a ring + burst almost every frame for big radii → hundreds alive. Cheap now (batched) but still particles; could be rate-limited (visual change → ask).
- [ ] **P3 Water dragon tick** (`wdgTick`, js/70) 0.7–3 ms while active — profile inside.
- [ ] **P3 fx runtime** (`updateFx`) ≈2 ms in fights — profile per layer type.
- Tip for players: graphics **อัตโนมัติ** lowers effects (×0.7, cap 5,000) and resolution when frames get slow; **สูง** keeps everything on.

## K. Round 2026-11-06 (user: "mostly 20 fps in TDM with 5 bots", "what about weaker PCs?")
Real-time bench (real rAF, not `WD.hostStep`): TDM valley, 5 top-level bots huddled, `node tools/headless.js --url "index.html?nosw" --js <script> --w 1891 --h 942 --quiet --cpu N`. **`--cpu N` (new) = CDP CPU throttling, simulates a slower PC.** Always check machine load first: the same code measured 14 fps while something else ran on this PC, 50–59 fps when idle (other Claude sessions' headless renders, or the game open in Chrome). The main thread was 99% busy in those 14 fps runs and lowering resolution did nothing.
- "Fixed at 20" was partly the counter: FPS text used `dt`, clamped to 0.05 s, so it could never read below 20. Now real time (js/37). Real frames could be slower than 20.
- `warmCompile` used `gl.compileAsync`, which throws in r160 (`isReady` of undefined) → warm step waited its 4 s timeout. Now `gl.compile`. Assets created during a 1,500-frame brawl: programs 80 → 3, textures 80 → 5, geometries 465 → 83, network fetches 0.
- Same bench at CPU ×1: d01b2c3 26–29 fps → b5a683c 42–48 → latest 50.6 → with this round 59 (screen cap), 0 frames over 50 ms in auto.
- **CPU saving tiers** `qualCS()` (js/27, 0–2; low = 2, auto = `QUAL.cs`, high = 0): `cullTick` hides small world meshes far from the camera (layer 29, radius ≤ 12 only), shadows every 6th/12th frame, particles ×0.5/×0.35 cap 2,500/1,200 (`vfxQual` js/19), cloth every 2nd/3rd frame, HUD portrait every 2 s. Auto raises `cs` after `lvl` 2 when CPU-bound (>24 ms), lowers after 16 s under 18 ms. Picture nearly identical (`shots/low_cmp.jpg`).
- Label loop no longer sets `cx.font` per player.
- Result: CPU ×2 33 fps (auto), p95 42 ms. **CPU ×4 still only 12.5 fps** (was 8). Remaining cost at ×4: `renderBufferDirect` 31% (per-draw three.js work, ~600 draws, characters ≈ 135) — the next real gain = fewer draws per character / merged static map pieces, then particles on GPU (§G).
- [ ] Host sim in a Web Worker would free ~5% of the main thread (bigger refactor).
- [ ] Bloom-white roofs in valley (seen in `shots/low_cmp.jpg`) are a look issue, not perf.

## L. GPU particles 2026-11-06 (user chose this, played it, approved) — ON for everyone; `?cpup` = old CPU path
`js/30-particles.js`: `pgpuSpawn` writes start values into one interleaved buffer once; `PGPU_HEAD` (vertex shader) computes position, colour, size from age. All 177 `PARTS.push` sites and every fragment shader are unchanged; `PARTS` stays for count/cap and is compacted every 6 frames. Nobody keeps a reference to a pushed particle (checked), so this is safe.
Known differences: ground height read once at spawn (not per frame); curl = approximation at the current point, so smoke swirl differs slightly; `grow` = exp(grow*t). Do not call `clearUpdateRanges` per frame: frames that skip drawing (Studio seek) would lose new particles; three clears ranges after upload.
Measured: `updateParticles` 3–4 ms → 0.25 ms in a 12-player brawl; whole render-side CPU 21–28 → 17–23 ms; 5 bots CPU x2 30.5 → 33.8 fps (p95 45 → 38 ms), x4 11.8 → 13.8 fps. Contact sheets old/new: `shots/gpup_ab1.jpg`, `gpup_ab2.jpg`. Next cleanup: once no problem reports come in, delete the old CPU path and old vertex shaders.

## M. Remaining lag check 2026-11-06 (user: "a lot better, can it be better?")
12-player brawl, 1,500 frames, idle PC: median 20.8 ms, p99 70 ms, max 156 ms. Mid-fight creation: programs 4, textures 8, geometries 92, network 0. Spikes (40-80 ms) cluster in the first 2 s of a fight, then rare; the profile is flat, no single hot function.
Tried and dropped: skipping `updateMatrix` for unmoved objects. `scene.updateMatrixWorld()` costs only ~0.12 ms per frame here, so no gain. Do not retry.
Next real gains are structural: fewer draw calls per character (merge parts in Blender), shader variants still missed by warm-up (section I), host simulation in a Worker.

## N. Character merge 2026-11-06 (user chose)
`mergeStudent` (js/22): other players' file model becomes one SkinnedMesh with `bodyMat(DoubleSide)`: colours, roughness and metalness per vertex, palette texture sampled into vertices, hair/tie (children of bones) turned into 100% weights on that bone. 10 draws per character down to body + wand. Own player is not merged (cloth in js/49 needs the separate panels); `?unbatchedStudent` = off. 12-player brawl draw calls 514-570 down to 424-474 (timings stay in machine noise). Look compared side by side from the front: `shots/mf_cmp.jpg`.

## O. Round 2026-11-07 (user: "menu still lags", long optimize pass)
- Menu idle was fine on an idle PC, but drew a still room 165 times a second on the 165 Hz screen. Outside a match frames are now capped near 60 (js/37). Static untextured room props merge into one vertex-coloured mesh (`hubMergeStatic` js/61: 240 -> 160 draws), room shadows redraw every 3rd frame, hidden `#menuFx` no longer drawn, auto quality runs in menu/lobby. Scene time 5 -> 2.8 ms.
- Menu spikes of 100-280 ms are one-time: the first ~2 s after load (texture upload, `fxMeshBuild`, shader compile) and first entry to modes/room. Not solved, they are load work. Do not read `clientWidth` per frame: it forces layout.
- `warmCompile` now waits with `glReady()` (`program.isReady`, non-blocking) before drawing.
- All 6 paths brawl, 1,500 frames: new programs 3, textures 5, network 0, p99 66 ms, max 180 ms. Remaining spikes are GPU waits / busy frames, not mid-fight loading.
- Floating text cached as small canvases (`textTag` js/35): was the top game-side cost at 4.5%. In a test without pointer lock `drawCrosshair` shows ~5% from the "click to control" prompt: test artifact, not real play.
- Numbers (auto, real loop, PC load ~15%): 12 players huddled 39 fps (p95 43 ms); 5 bots CPU x2 27 fps; 5 bots CPU x4 12 fps; 12 players CPU x2 8 fps in an 8 s window where `cs` had only reached 1. Weak PCs in full lobbies are still not playable.
- Rest of a frame in a 12-player fight: three.js render ~43%, effects ~9%, players ~8%, host ~6%. Profile is flat. Next structural options: host simulation in a Worker, fewer effect meshes/trails.

## P. Round 2026-11-07 part 2 (user picked: effect draws, far players, worker)
- Measured a 12-player all-paths fight: 131 warp quads (one material + geometry each) and 68 wing feather meshes were the top two draw sources. `WB` (js/46): all warp planes in one InstancedMesh with per-instance values, same shader; wings merge per side, feather motion in the vertex shader (js/68), 34 -> 4 draws per player. Fight fx draws 185 -> 63. `?nofxbatch` = old path. Compared in the studio (`shots/fxbatch_ab.jpg`) and in game (`shots/wg.jpg`).
- Far players: nothing added. `animLod` (js/22) already steps animation by distance and shadows only cover the area around the camera (`shadowFollow`).
- Worker for the host simulation: not done, on purpose. `hostStep` costs about 0.7 ms per frame, snapshot clone 0.08 ms, so the gain is under 1 ms of ~24 ms, for the host only, with one frame of extra delay and online risk. Sim files have no DOM/THREE use, so it stays possible if the sim ever grows.

## Q. Hardware targets + 6v6 benchmark 2026-11-07 (user: "fix GPU first")
- **Targets (user):** RTX 2050 Laptop must hold a steady **60 fps in 6v6 on High**. Most-played machine = RTX 4050 Laptop; this PC = RTX 3500 Ada Laptop; sometimes an RTX 3070 Ti desktop. (Older notes about an "AMD iGPU PC" were another machine.) My estimate (not measured): 2050 ≈ 1/3–1/4 of the 3500 Ada → budget here **GPU ≤ ~4–5 ms, CPU ≤ ~14 ms per frame**.
- **Where to measure:** `node tools/headless.js` uses the real NVIDIA GPU and has GPU timer queries. The Claude desktop browser pane uses **Intel Iris Xe** — never judge fps there.
- **Tool:** `tools/bench-6v6.js` (12 players TDM, High, 1080p, everyone casting; GPU ms per composer pass via `EXT_disjoint_timer_query_webgl2`, CPU ms, draws, triangles, biggest visible triangle sources) run as `node tools/headless.js --game --js tools/bench-6v6.js --w 1920 --h 1080 --quiet --timeout 240` (needs `python tools/serve.py`); `tools/bench-6v6-ablate.js [base noshadow noao nofx nobloom res720 res1440]` repeats it with one feature off (results `shots/bench-6v6-ablate.json`). `WD.applyQuality` is now exported. `REP` (default 4) re-renders each frame back to back: on a CPU-bound frame the laptop GPU drops its clock, so GPU ms look constant whatever you switch off (16–17 ms at REP 1, 10–11 ms at REP 4).
- **Baseline (3500 Ada, meadow, 12 players, High 1080p):** GPU median **~10–11 ms** (p95 16): RenderPass 4.6 (scene + shadows), FXPass 3.0 (SSAO/haze + particles/effects), bloom 0.2, grade+output+FXAA 0.3 → on a 2050 that is ~35–45 ms = ~25 fps. **CPU median ~33 ms (p95 50–75)** = ~30 fps: 800–930 draw calls, 1.1–1.2 M triangles → CPU-bound as well.
- **Biggest visible triangle sources:** the 3D grass = **one instanced draw of 324,000 triangles (~40 %)** (`aOff` attribute, js/50-grass) • 12 characters 86 k (drawn again in the shadow pass) • effect ShaderMaterial meshes 63 draws / 75 k • ground 45 k • backdrop 40 k. Draw-call heavy: 161 MeshStandardMaterial + 90 MeshBasicMaterial + 63 ShaderMaterial draws.
- **Caveat:** the ablation runs were noisy (another process was using the PC; resolution 720p/1440p did not change GPU ms the way it should), so only the big picture above is trusted — repeat each variant 3× on an idle PC before using small differences.
- **⚠ Correction (same day, after more probing) — read this before trusting the GPU numbers above:** the per-pass GPU times from `bench-6v6.js` are mostly **CPU draw-submission time**, not GPU work: the frame is CPU-bound (~30 ms), so the timer queries include the waits. Proof: going from 1080p to 4K (4× pixels) moved total GPU ms only 10.9 → 11.7 and RenderPass did not grow at all; 720p/1080p/1440p gave the same ms. So on the 3500 Ada the GPU is **not** the bottleneck; real GPU cost is unknown but well under the numbers shown (the small full-screen passes scale with pixels as expected: grade 0.13 → 0.38 ms at 4K). A 2050 (1/3–1/4 of the speed, 64-bit bus) may still be GPU-limited — needs a measurement on that kind of machine, or a pixel-heavy probe.
- **Grass cost (`tools/bench-grass.js`, meadow, High, 1920×1080):** 64,800 blades × 5 triangles = 324 k triangles (453 k vertices) in **one instanced draw**. Whole-scene render (43 draws, 460 k triangles) with grass ≈ 0.56 ms vs 0.44 ms without; through the composer's HDR RenderPass no measurable difference (0.51 vs 0.50 ms); halving/quartering the blades changes nothing measurable. → GPU cost of the grass on the 3500 Ada is **≲ 0.1–0.15 ms (measurement floor ~0.5 ms)**, i.e. at most ~1.5 ms on a 2050 by my estimate (≈ 3–9 % of a 16.6 ms frame). CPU cost: 1 draw call, `grassTick` is not even in the top 40 of the CPU profile (< 0.4 %). **Grass is not the problem — do not cut it first.**
- **⚠️ CORRECTION 2026-11-07 — the "HUD ≈ 26 %" finding below was a benchmark artifact.** `tools/bench-6v6.js` gave every player (including the local one) `maxHp = 1e6`; the HUD builds one health segment per 50 HP → ~20 000 segments × `h4Set` per frame. Re-measured with the local player at normal HP (200): **`hud2d` 1.5 ms/frame (≈ 5 % of a 30 ms frame)**: `h.hud` 1.0 (of which `hud4Draw` 0.08), `h.labels` 0.2, `h.texts` 0.15. `h4Set`/`hud4Draw` no longer appear in the top 40 self-time functions. **HUD is not the bottleneck — leave it alone.** Bench fixed (local player keeps normal HP, refilled each frame).
- **CPU per frame, 6v6 meadow High, 1920×1080, 500 frames, headless on RTX 3500 Ada (median frame 30 ms, p95 53 ms):** `gpuSubmit` (three.js walking the scene + draw submit incl. shadow pass) **18.0 ms** · `projMode` **5.3 ms** (almost all `pm.water` → `wt.dragon` **5.0 ms** while the water dragon is active) · `fx` **4.0 ms** (`fx.zv` 3.6, `zv.fxfile` 2.9) · `players` 3.3 (`p.sync` 2.2, `p.cloth` 1.1) · HUD 1.5 · host tick 0.5. Self-time top: three.js internals (`fromBufferAttribute`, `updateMatrixWorld`, `getParameters`, `renderBufferDirect`), `currentsAt` 2.4 % + `shape` 2.1 % (water currents, js/68), `clStep` (cloth) 1.5 %.
- **Next (proposed, nothing done yet):** (1) ~~grass LOD~~ — measured: not worth it; ~~HUD~~ — not the cost (see correction); (2) **`wt.dragon` / water currents (`currentsAt`, `shape`) ≈ 5 ms** while active — biggest single CPU item outside three.js; (3) draw calls (800–930): merge static map pieces + props with vertex colours (800 → ~400), fewer per-character draws, fewer distinct materials (`getParameters` 3 %); (4) `fx.zv` / `zv.fxfile` 3–4 ms; (5) shadow pass: lower-poly casters / skip small props; (6) re-run this bench after each step and keep the table here.

## R. Round 2026-11-07 part 3 (user: "เวลาต่อสู้นัวๆ จะมีกระตุก/Low Framerate")
Bench `tools/bench-6v6.js` with `window.__o={rep:1}` (+`profile:1` for `--profile`), same session A/B, 2 runs each: CPU median 20.1 → 16.6 ms, p95 33.7 → 29.3, GPU 15.4 → 13.4, draws ~1046 → ~918.
- [x] Water dragon (`js/70`): `fastNormals` + allocation-free `currentPointTo`; warm one dragon per Water player.
- [x] `getParameters` per frame 24 → ~7. How to find the cause: wrap `THREE.Material.prototype.customProgramCacheKey` (called inside three's `getParameters`) and count per material. Causes found: two-pass transparent DoubleSide (three sets `material.needsUpdate` twice per draw) → `forceSinglePass` on flat sheets; one material used by skinned + rigid or instanced + plain meshes (program flips each draw) → `matTwin` (js/22); shared shadow depth material flipping between instanced/skinned/plain casters → `shadowDepthSplit` (js/27).
- [x] Partial buffer uploads for storm bolts (js/20) and trails (js/44). Fight upload is still ~1 MB/frame (dragon body 38 KB × pos+normal, particle ranges) — fine on desktop.
- [x] Earth walls/mounds merged per material (`eMergeKids` js/47).
- [x] HUD portrait (js/66) skips the second scene matrix update. It still renders the whole scene (~300 draws, ~3–4 ms every 0.5 s); a cheaper portrait needs a look decision (background is the real scene).
- [ ] **fx runtime material churn:** ~3.5 new ShaderMaterials + ~1.3 MeshBasic + ~0.5 Sprite materials per frame in a 12-player fight (`fxMeshMake` js/45 `mkMat`). Each new one = `getParameters` + cache key + GC. Pool by material type + params, reset uniforms on reuse.
- [ ] Separate debris meshes (`Group | Cone/Plane/Dodecahedron` ~180 visible in the bench, frost/earth bits) → instancing.
- [ ] Spikes left (see §S for the earth wall part) (`tools` probe in this round: per-frame `WD.PROF` + programs/geometries delta): earth wall cast creates ~320 geometries in one frame (2 walls); ult frames `gpuSubmit` 24–30 ms.
- Grass is 740 k triangles now (was 324 k in §Q) — GPU only, check on a weak GPU before touching.

## S. Round 2026-11-07 part 4 (user: "ทำต่อเลย" on the §R leftovers)
Probe: `tools/bench-churn.js` (same 12-player High fight as bench-6v6, counts per frame: CPU ms, `getParameters` calls by material, materials disposed, new geometries, draw calls + what is drawn at f200/f350, worst frames with `WD.PROF`; `?profult` / `?profwall` + `--profile <name>` = CPU profile of the ult window / the earth-wall frames). Each switch below has a URL flag that restores the old path.
- [x] **Flat transparent DoubleSide sheets draw in one pass** (`js/01-core.js` `flatMark`, `?twopass` = old). three r160 draws a transparent DoubleSide material twice (back, then front) and sets `needsUpdate` both times → `getParameters` twice per object per frame. A Plane/Circle/Ring/Shape geometry only ever shows one side, so one pass gives the same pixels. Detected per material in `Material.prototype.onBeforeRender` (three calls it with the geometry right before the 1-or-2-pass decision; no game material overrides it); a material ever seen on a non-flat geometry stays two-pass. `warmCompile` tags materials first so warm-up compiles the same variant. Found with a `customProgramCacheKey` wrap that logged material colour/side/version: the storm ult warning circles (`makeDfCircle`, normal blending) were ~400 `getParameters`/frame for ~2 s. Result: `getParameters` 88–91 → 9–10 per frame (average over the fight).
- [x] **Small repeated pieces → one InstancedMesh** (`instz(meshes,host)` + `instzTick()` before `composer.render`, `js/01-core.js`, `?noinstz` = old). The original meshes are swapped for `Object3D` stand-ins at the same place in the tree (same children, userData), so existing code keeps moving/hiding them; `instzTick` copies their matrices (relative to `host`) into the instanced mesh each frame it was drawn; hidden stand-in = zero matrix; an instanced mesh whose root is no longer a Scene is disposed after ≤120 frames. Only for standard three materials (custom `ShaderMaterial` vertex shaders do not apply `instanceMatrix` — e.g. the water dragon fins `js/70` 38 Extrude meshes ×2 dragons stay separate). Used for: storm/fire ult circle runes + cross bars (`js/20`, 24 → 2 draws per circle, 6 circles in the bench), Permafrost ring spikes (`js/19`, ~33 → 1).
- [x] **Earth wall/mound rocks from a pool** (`rockMesh`/`coneMesh` `js/47`, `?norockpool` = old): 8 pre-jittered unit rocks per (jitter, segments) + 1 unit cone, stretched with `mesh.scale` (jitter is a fraction of the size, so the shapes come out the same; `eMergeKids` bakes the scale). Was ~36 new `rockGeo` (string-key map + normals) + 12 cones per wall. Merged wall size and index counts identical old vs new (checked with a fixed `Math.random` seed); the hitch itself is below the noise of this PC.
- **Measured (2 alternating runs each, all three on vs `?twopass&noinstz&norockpool`):** draw calls in the storm-ult window (f350) **1,283 vs 1,631–1,955**; CPU ult window mean 40.7 / 34.5 ms vs 41.0 / 47.5 ms; whole fight median 29.0 / 26.1 vs 28.6 / 26.7 ms (no difference outside the ult). The PC is noisy (±5 ms run to run) — trust the counts more than the ms.
- [ ] Left: fx runtime meshes are ~150–240 separate draws in a big fight (`fxMeshMake`, one material per layer instance — would need per-instance uniforms to batch); dragon fins (custom shader); material churn is only ~3 materials/frame (MeshBasic 1.6 + Sprite 1.5, not the fx ShaderMaterials) — not worth pooling.

## T. Round 2026-11-09 (user: "find more things to optimize, whole game, menu too")
Measured with `node tools/headless.js --game --url "...index.html?nosw" --profile <name>` at 1891x942, this PC, same machine state before/after.
- [x] **Opening the page froze 2.3-2.7 s.** First hub frame linked every shader synchronously (`getProgramParameter`/`getUniforms`). `hubRender` (js/61) now runs `warmCompile([HUBS])` first and does not draw until `glReady` says the programs are linked. `#intro` is opaque, so nothing is lost. Longest main-thread stall 2292 ms -> about 600 ms; render time in the first 12 s 4693 -> 1151 ms; idle 1670 -> 4872 ms. `?nohubidle` = old path.
- [x] **Hub drawn at full rate behind the opaque title screen.** While `#intro` is up it is drawn 2 times a second, only so the room is ready when the player clicks.
- [x] **Click into the character hall froze 1.1-1.4 s.** The `stage` scene uses another light setup, so every program is new. `renderStage` (js/32) compiles `stage` the same non-blocking way on first use and keeps the previous picture on screen meanwhile. Longest stall 1127-1362 -> 126-190 ms; frames in the 3.5 s after the click 173 -> 269-349.
- [x] **Title sparkles** (`titleDraw`, js/39) built a radial gradient per particle per frame and read `clientWidth` (forces layout): about 25% of non-idle CPU on the title screen. Now one cached sprite per colour and `innerWidth/innerHeight`.
- [x] `surfBuild` (js/76) runs in idle callbacks, 4 ms slices, starting 2.5 s after load. `fxMeshLoad` (js/46) builds one model per macrotask through `fxMeshQueue` instead of dozens in one task.
- [x] **Earth Stand** (`makeStand`, js/47): static parts of each animated group are merged per material (`eMergePartial`). Meshes per Stand 49 -> 30, drawn again in the shadow pass. Side-by-side picture identical.
- [x] **Fire rock debris** (`rockChunks`, js/42) uses `instz`: one draw per burst. Rest-as-debris goes through `_rockRestProx`, because the stand-ins are not Meshes.
- Checked, nothing to fix: idle menu hall is 86% idle; 7 matches in a row, geometries/textures/programs stable (no leak); HUD portrait 2-4 ms twice a second.
- [ ] Left, biggest first: fx runtime meshes (about 100 separate ShaderMaterial draws in a fight, needs per-instance uniforms); map props (`prop_crate`, `prop_barrel`) are separate meshes per piece, could use instancing; `fireCrackWeb` scorch marks are 2 draws each; `updateMatrixWorld` 2.4 ms/frame in 12-player fights is mostly bones; grass is 740k triangles, check on a weak GPU; all 13 map JSON files (1.9 MB) download at page open; the first match when the lobby warm-up is skipped still takes about 0.8 s (`getProgramParameter`).

## U. Round 2026-11-22 (user: "TDM 6v4 with bots: 20–25 fps, sometimes 10")
**Bench:** `node tools/headless.js --game --js tools/bench-tdm.js --w 1891 --h 942 --quiet --timeout 240 [--cpu 2] [--profile <name>]` — real rAF (what a player sees), TDM meadow, you + 9 top-level bots (6v4, every class incl. Darkness + Light + Nature), 4 s in the lobby, 8 s into the match, then 30 s measured. Reports fps / median / p95 / p99 / worst, frames > 50 ms, real GL draw calls (all passes), `WD.PROF` sections, every shader program created while measuring (with the object that needed it and what differs from the closest existing key) and the warm-up log. Fakes pointer lock (no "click the screen" plate) and skips the title.
**A/B the old code:** `tools/headless.js` always loads from the server on :8765 (this checkout). Make a worktree of the old commit, run its own `python tools/serve.py 8799`, and pass `--url "http://localhost:8799/index.html?nosw"` with `--game`. Machine noise is ±3 fps run to run: alternate old/new, 3 runs each.
**Result (3 + 3 interleaved runs, this laptop, RTX 3050 Laptop / ANGLE D3D11):**

| | fps | median ms | p95 | p99 | frames > 50 ms / 30 s | draws |
|---|---|---|---|---|---|---|
| normal, before (87a6ca07) | 34.7 | 23.1 | 44.6 | 200 | 35.7 | 328 |
| normal, after | **40.8** | 21.3 | 38.0 | **57.5** | 21.7 | 272 |
| `--cpu 2`, before | 13.5 | 57.6 | 128 | 486 | 269 | 348 |
| `--cpu 2`, after | **14.5** | 57.0 | 106 | 349 | 295 | 296 |

Two more runs with everything (incl. the sliced warm compile): 41.8 fps, p99 59 ms, worst 426 ms (before: worst 600–1200 ms). Very first baseline (before any change, bench without the lock fake): 32.2 fps / 11.7 fps at `--cpu 2`.
- [x] **Mid-match shader freezes (biggest item: `getProgramParameter` 11–17 % of all CPU, 0.5–1.2 s freezes).** `shReadyPre`/`shReadyPost` (js/51, called around `composer.render` in js/37): every object added to the scene (`Object3D.add` hook, whole subtree incl. hidden pool pieces) whose material has no program is compiled right away (KHR_parallel_shader_compile links on a driver thread) and hidden only while its program is still linking (2–6 frames, max 1.5 s). A material that reuses an existing program is drawn at once. `isReady()` is a sync round trip to the GPU process: never asked for a program that already existed, at most once per frame, after 60 ms. Lights come from a cached stand-in of the scene (a full traverse per compile was 0.25 ms). Cost ~0.25–0.4 ms/frame. `?noshready` = old path. Left: variants of an already-compiled material (instanced/skinned twin, shadow depth, scorch key) still compile at first draw (`getProgramParameter` now ~4 %).
- [x] **Warm-up never covered Light / Darkness / Nature** (`WARM_FXDIR` had 6 classes). Added; their `code` layers are still skipped (they build preview stages) — the hook above covers those.
- [x] **Warm-up ran into the match** (3 s countdown too short for 10 players: the 1.2–2 s compile happened 0–3 s into the fight). `warmLobbyTick` (js/51, called from the hub loop next to `gameWarmTick`) runs the same queue while players wait in the lobby; `?nolobbywarm` = old. The compile step is now sliced (~5 ms per frame, `?nowarmslice` = one-shot): lobby worst frame 1187 → 266 ms.
- [x] **Breakable map pieces compiled their cracked look at the first hit** (`brk1/brk2` keys). New per-map warm step `brk`: crack materials of this map's own pieces with their real geometry.
- [x] **48 of ~55 GPU particle batches were empty** (`drawRange` 0) but three still bound program/uniforms/buffers for each every frame → hidden while empty (js/30). Draws −50 to −100 per frame.
- [x] **Fire Heat HUD** (pyro): the blurred (`shadowBlur`) trough/rim/collar and the orb/icon/title are drawn once per heat step (1/50 stack) into small offscreen canvases and pasted (`fhLayer`, js/38); full heat (animated) and the burst still draw live. Picture identical (`shots/heat_compare.png`, old left / new right). Was ~1.5 ms/frame of HUD canvas work.
- [x] **Nature Thorn Line / World Tree roots:** 48 bark tubes rebuilt every frame for 2.4 s even when fully grown → rebuilt only while they grow/retract; tube normals from the ring frame instead of `computeVertexNormals` (js/68-nature-fx `Tube`).
- [x] **Darkness idle scythe** of other players far from the camera updates every 2nd/3rd frame (`animLod`), own scythe and any swing every frame (js/68-darkness-view).
- [x] Minimap obstacles: one canvas path + fill per colour instead of one fill per obstacle (not used in FFA/TDM, which show the portrait).
- Measured, not changed: HUD portrait (js/66) creates no new programs (checked); full-screen 2D canvas ops are deferred, their cost shows at flush, so fewer ops is the lever.
- [x] **Round 2 (same day): empty instanced pools.** ~90 InstancedMeshes with `count` 0 (FX file pools `fxMP*` cap 256, ice/debris/marks pools) were still sent to `renderBufferDirect` every pass (three r160 has no early-out: program + uniforms + VAO each). `imzPre`/`imzPost` (js/51, inside `shReadyPre`/`shReadyPost`): every InstancedMesh seen by the `Object3D.add` hook (plus a scene scan every 120 frames) is hidden for the frame while `count===0`. Empty render calls per frame 87 → 17. Frozen-frame CPU (same frame rendered 40×, on/off alternated, 4 rounds) 28.9 → 27.9 ms. Fight bench too noisy this run to show it (±5 fps, machine slower than the morning). `?noimz` = old.
- [x] **Round 3: Nature Thorn Line = 48 spikes, each its own bark tube + its own thorn InstancedMesh, all casting shadow** (~190 render calls for 2.4 s per cast). `TubeSet` (js/68-nature-fx): K tubes in one mesh, same vertices as `Tube`; `part(i).show(false)` collapses one. Thorn Line uses 1 TubeSet + 1 shared Thorns (16 per spike). Same frame of the second cast: render calls 281 → 93, picture the same (`shots/thorn_compare.jpg`, old top / new bottom; small differences = random particles). Fight bench draws 280–364 → 209–246 (fps not usable this run: other work loaded the machine, old run 1 = 8.8 fps).
- [x] **Shader-ready gap:** an object whose material was already being compiled for another object (same frame or earlier) was drawn at once, so the driver could still block on the link. Now it waits with the first one (`SHR.sib`, js/51).
- Measured round 2 (frozen frame, headless): render() CPU 26 ms, GPU wait after it only 2.5 ms → CPU-bound. Main scene `gl.render` 9.6 ms (of it `updateMatrixWorld` ~2 ms for ~1,500 objects + 230 bones, rest ~400 render calls), fxScene 0.9, shadow 0.4, portrait/post ≈ 0. Rest spread: players 3.4, fx 2.7 (`zv.fxfile` 2.2), projMode 1.2, hud2d 0.9 — no single item > 1 ms left. Nature vines: each Thorn Line / World Tree vine has its own Thorns InstancedMesh + tube (~40 + 40 calls + shadow while active) — a shared pool would save ~80 calls during Nature skills.
- [ ] Left, biggest first: `gpuSubmit` ≈ 10 ms normal / 23 ms at `--cpu 2` (three scene walk + ~270 draws): ~100 map breakable groups are one InstancedMesh per (geometry, material), many with a single instance (`brkSetup` js/23) — merge non-broken ones; `syncPlayers` ~12 % (Darkness scythe `update` 2 %, ragdoll 2 %, cloth 2 %); host tick + snapshot every frame ~1.5 ms; drawHUD canvas flush ~1–2 ms; sporadic `computeBoundingSphere(): radius is NaN` console error in bot fights (was there before this round).

## V. Camera visibility and whole-game performance audit (2026-11-23)

### What happens when a player turns the camera

- **Drawing is local to each PC.** The main Three.js r160 pass tests supported renderable objects against that client's camera, using their bounds when `frustumCulled` is enabled. Another client looking the opposite way can still see the same objects. The scene still has to update matrices and visit objects. A mesh behind a wall can still pass the camera test because it is inside the view, and the shadow pass uses the light's view so off-screen objects can cast visible shadows. [Three.js r160 main renderer](https://github.com/mrdoob/three.js/blob/r160/src/renderers/WebGLRenderer.js) · [Three.js r160 shadow pass](https://github.com/mrdoob/three.js/blob/r160/src/renderers/webgl/WebGLShadowMap.js)
- **Extra culling already exists.** `cullTick` in `js/27-world.js` is a distance filter for small static world meshes, sampled every 0.25 s when the CPU-saving tier is active. It skips skinned and instanced meshes. `cityCull` in `js/28-city-build.js` hides city chunks by distance. `shadowFollow` limits normal shadow coverage around the view. `animLod` in `js/22-models.js` steps distant base animation every second or third update by horizontal distance.
- **Visual updates still run before drawing.** `renderGame` in `js/37-render-loop.js` calls `syncPlayers`, `syncEnemies`, projectile and class visuals, props, and VFX each frame. `syncPlayers` in `js/35-sync.js` still handles visual state, poses, attachments, and some cosmetic emissions for remote players outside the camera. In particular, a global particle pool or a map-wide merged mesh can still be submitted as one draw when only part of it is relevant. `batchStatic` in `js/28-maps-build.js` groups by material, vertex layout and shadow flags, with no spatial key. Bounds on instanced batches need to cover all active instances. [Three.js InstancedMesh bounds](https://threejs.org/docs/pages/InstancedMesh.html)
- **Combat and network state are shared.** `hostLoop` in `js/15-modes.js` advances the whole match, builds a snapshot, and normally sends on a 30 ms gate when its loop can keep up. `netSendSnap` in `js/10-net.js` broadcasts the same packed state to all open connections. It already delta-encodes selected map state and trims effects, then projectile entries if needed, when a message exceeds the 15,000-byte budget. Guests in `js/19-client.js` interpolate snapshots. Turning either camera leaves the snapshot population, collisions, damage, and objectives governed by the same host. A busy host can still delay its own updates and outgoing snapshots because its simulation runs on the main thread.

### Work in priority order

| Priority | Work | What should improve and how to verify |
|---|---|---|
| 0 | Capture comparable baselines | Use the same scripted action, maps, camera path, graphics preset, screen size and hardware across runs. Cover solo Training, 6v6 TDM and Cliff Side Castle Siege with mass destruction. Collect three interleaved runs per change. Record frame median/p95/p99, spikes over 50 ms, CPU sections, GPU pass times, real GL calls/triangles, and live geometries/textures. Repeat with a separate host and guest so their rendering and network timing can be compared. |
| 1 | Batch map rendering by spatial chunk | In `batchStatic` and `brkSetup` (`js/23-props-bld-view.js`), compare existing batches with cell/room-local batches. Start with Cliff Side Castle intact exterior props and static architecture, then intact breakables if their draw count supports it. Preserve break indices and colliders. Use conservative bounds and keep the shadow pass independent. Check halls, doorways, roof lines, flyovers and 180° turns. Smaller batches can raise draw calls, so compare draws and triangles in dense and empty views before choosing chunk size. [WebGL batching guidance](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices#batch_draw_calls) |
| 2 | Skip expensive **cosmetic** updates for remote off-screen objects | Start with secondary trails, idle attachments, far ragdoll presentation, debris and per-class secondary emitters. Use a padded camera volume and distance tiers. Keep the current pose/state clock, or derive presentation from age when it comes into view. Keep audio distance-based. Include the full bounds of a beam, ground warning or moving projectile, so an off-screen caster can still threaten a visible player. Verify instant camera reversals, spectator/death camera, flight and shield/mark visibility. |
| 3 | Budget simultaneous VFX, shadows and postprocessing | Use the existing quality tiers, particle batches and shader prewarm first. Measure high-overlap transparent layers, volumetric FX, dynamic lights and shadow casters separately. Use the 6v6 ablation harness for shadow, bloom, AO, resolution and FX comparisons. Keep projectiles, telegraphs, marks, hit timing and team outlines readable at every tier. Recheck the first cast and first break on a cold start as well as a warmed fight. |
| 4 | Reduce loading spikes and secondary CPU work | Check shader variants still compiling in combat, map/texture uploads, GL buffer allocation, HUD label/portrait redraws and long-match allocation churn. Prioritize the measured contributor. Budget cosmetic debris separately from persistent map state. Track geometry and texture counts after repeated fights, map switches and lobby returns. |
| 5 | Improve multiplayer traffic if real peers show a bottleneck | Record snapshot gaps, payload per peer, data-channel queue depth, snapshot trim counts and ping during Siege destruction. First measure whether event bursts or full snapshots dominate. If needed, prioritize reliable combat/objective state and use distance/zone for optional cosmetic traffic. A camera cone is a poor network filter because players turn quickly, attacks cross it, audio comes from behind, and spectators can switch targets. Keep shared deltas correct for reconnect and late join. Consider changing the simulation thread only if host measurements show meaningful savings. [WebRTC statistics](https://www.w3.org/TR/webrtc-stats/#dom-rtcdatachannelstats) |

### Measurement scope

- **Camera check on `ba4b78d5`.** In local Training (`test`, High, 1000×560, headless Chrome on Intel UHD Graphics), held camera position fixed, moved 12 dummies to one side, and alternated views by 180°. Over 60 sampled frames after warm-up, median dummy main-pass submissions fell from **36 to 0** when facing away. Median total GL draws went **287 to 784** because the two views contain different scenery and render workloads. Median `p.sync` stayed at **0.9 ms** in both directions. This isolates the visibility behavior, with total view cost dependent on where the camera points. No online FPS or bandwidth numbers were collected in this check.
- Section U's measured 6v4 TDM on an RTX 3050 Laptop went from **34.7 to 40.8 FPS** and **200 to 57.5 ms p99** across its before/after revision pair. Its separate frozen-frame capture measured about **10 ms for main scene rendering** and **3.4 ms for player updates**. These are older workload-specific samples and do not establish the current 6v6 Siege result.
- Keep **60 FPS at 1080p High in 6v6 on an RTX 2050 Laptop** as the existing test target from section Q, a 16.7 ms frame budget. Compare FPS and p99 alongside draw calls. A guest can have high FPS and still receive delayed snapshots, so report frame and network timings side by side.

### Implemented outside the castle pass (2026-11-23)

- `renderGame` builds a single local camera frustum each frame. `syncPlayers` and `syncEnemies` use a padded sphere to skip selected short-lived cosmetic emissions. The local player keeps full detail. Off-screen remote base animations use the existing three-frame mixer interval for idle/movement states. Snapshot updates, cast poses, sounds, shields, projectile views and warning effects still run. `?nodetailcull` restores the old behavior for comparison. Studio and `?fullvfx` retain the original detail.
- Nature's World Tree root burst now uses one tube batch and one thorn batch for six roots. The Nature shield uses one tube batch, one thorn batch and one instanced mote mesh for nine vines and 24 motes. Vine strikes, shield hit timing, and thorn shapes keep the same timings and transforms.
- F3 now samples live networking in one-second wall-clock windows. Hosts see the sent snapshot rate, encoded payload size per connection, peak browser data-channel queue and trim count. Guests see received snapshots, longest receive gap and ping. Size refers to the JSON payload after trimming. Relay and transport overhead are outside that measurement. Snapshot fields, send rate, and combat authority stay on the existing protocol.
- **Meadow 6v6 controlled turn test**, High, 1000×560, headless Intel UHD. Held ten Pyro shields and one Nature shield active. Against `?nodetailcull`, turning away reduced median active particles **339 → 0**, visible Pyro volume shells **10 → 0**, and total draws **86 → 74**. Turning back restored all ten shells. Kept the Nature root warning and checked the roots after the strike. The assembled Nature shield consists of **4 mesh objects**, down from **43** in the original layout. The root burst combines **12 meshes into 2**. The camera A/B does not establish a whole-match FPS gain.
- **Render-pass probe in the same fight.** With the camera facing the group, median draws were **237** at baseline, **196** with the main light's shadows disabled, and **232** with bloom disabled. Shadow and bloom toggles were probe-only. Shadows are the clearer target for a future scene-specific pass.
- **12-player WebRTC loopback on Meadow**, two game pages on one machine and ten bots. Both peers received the same 12-player match; sampled windows reported roughly **20 snapshots/s**, host payload **71 KiB/s**, peak send queue **3.8 KiB**, zero trims, and guest max receive gap **56 ms**. This verifies the transport and HUD counters on loopback. Remote Internet timing and the Siege map were outside this test. Synthetic oversized messages also verified trim accounting and encoded byte totals.
- **First-attack validation after warm-up.** The headless test used to freeze the same animation-frame scheduler that shader warm-up needed. Warm-up now retains the browser scheduler, while the test still drives match frames manually. In a fresh Water Training run after warm-up, 150 basic-attack frames produced **zero new shader programs**, **zero frames over 50 ms**, and **36.3 ms p99** for measured frame work.

## W. What skill VFX cost in a 6v6 fight (2026-11-24)

`node tools/bench-6v6-ablate.js base nofx novfx fcs fcsNofx fcsNovfx` (1080p High, headless NVIDIA, 12 players casting).
`nofx` = particles/transparent layer (`fxScene`) not drawn; `novfx` = no visuals from host events at all (`window.__novfx`,
js/19; also drops poses/objects that come with effects).

| run | live fx files (med/max) | particles (med/max) | GPU ms med / p95 | CPU ms med / p95 | draws |
|---|---|---|---|---|---|
| meadow base | 31 / 73 | 5682 / 8753 | 9.06 / 13.4 | 17.5 / 28.0 | 488 |
| meadow nofx | 31 / 72 | 5735 / 8813 | 9.56 / 12.9 | 19.5 / 29.5 | 469 |
| meadow novfx | 10 / 22 | 3113 / 5819 | 6.39 / 8.6 | 12.3 / 16.9 | 304 |
| fcs-file base | 28 / 70 | 5715 / 10371 | 14.7 / 18.2 | 19.1 / 38.9 | 610 |
| fcs-file nofx | 28 / 70 | 5722 / 10344 | 15.4 / 19.4 | 24.6 / 37.5 | 585 |
| fcs-file novfx | 10 / 18 | 3230 / 6118 | 12.1 / 15.0 | 13.2 / 36.9 | 399 |

Findings:
- Drawing particles is cheap: FXPass only −0.25–0.3 ms without `fxScene` → half-resolution particles would win little.
- Skill VFX as a whole = **CPU −5–6 ms median, −11 ms p95 (meadow)**, ~180–210 draws, GPU −2.6 ms mostly in RenderPass
  (effect meshes in the main scene: fire volumes, ice/rock meshes, rings, bolts), not in the particle layer.
- The frame is CPU-bound (CPU 17–19 ms vs GPU 9–15 ms) → next: VFX budget + distance LOD (fewer layers/objects when
  many effects run) and pooling/instancing of the effect meshes; find the heaviest effects with a CPU profile first.

**Round 1 fixes (2026-11-24):** per path (`only<path>` rows, 2 players casting, others idle, baseline none = 9.4 ms CPU):
water +4.8 ms, storm +2.9, fire +2.6, frost +1.9, earth +1.7, wind +1.3. CPU profiles (`--profile`, `incl.js`-style inclusive time):
- Water dragon (js/70): `shape()` without per-frame allocations (double-buffered ring state, reused temps) + body normals
  from the ring frame instead of triangle sums (`WDG.fastN` = old); `wdgTick` 2.35 → 1.52 ms/frame (2 dragons), one
  `frame()` 1.39 → 1.06 ms; water currents (0.44 ms per dragon) only at VLOD 0. Shots `shots/dragcmp.jpg` (same look).
- Storm bolts (js/20): `tbWrite4` = side vector + taper once per point for the 4 layers; `updateBolts` 1.23 → 0.58 ms/frame.
- VLOD (js/44 `vlod`): 0 full / 1 reduced (mid range, or crowd = more than `VLOD.budget` 24 live fx files, others' effects
  only) / 2 far (>55 m) / 3 off screen. fx files: particle amount `VLOD_N` 1/0.7/0.45/0.3, lights off at 2+, far/off-screen
  instances tick every other frame; dragon: currents off at 1+, shape every 2nd frame far, hidden + every 4th off screen;
  bolts: no cyan twin / fewer branches at 2+. Own effects count at half distance. Cinematic particles: only the off-screen
  step. `?novlod` / `WD.VLOD.on=false` = off. In the clustered bench (everyone within ~10 m, on screen) VLOD itself moves
  little; it helps real spread-out fights.
- Whole-bench totals are noisy on this PC while other sessions run (baseline moved 9.4 → 7.5 ms between runs): compare
  function times from profiles, not totals. Not VFX but big: cloth (capes) `clothTick` 10–18 % of CPU in the 6v6 bench.

**Cloth (2026-11-24, js/49):** was 10.3 % of CPU in the 6v6 bench (own cloth ~0.6 ms, 11 lite cloths ~1 ms).
- `clTargets`: skinned pin targets from `skeleton.boneMatrices` + cached bind-space positions instead of
  `applyBoneTransform` (4 matrix products per vertex) → 15× faster, same result (max diff 4e-6 m; `CLOTH.slowT` = old).
- Lite (others') draw: one normal pass over the outer sheet, inner = negated (`clOuterNormals`; was 2 full
  `computeVertexNormals`); own inner sheet = negated outer normals.
- Lite sim at 30 Hz (`CLOTH_LITE.FARH`, damping squared, velocity rescaled on switch) beyond `NEAR` 8 m or outside the
  nearest `NFULL` 4; body follow + draw stay every frame.
- Result: cloth 10.3 % → 6.6 % of CPU (machine was ~35 % slower during the 2nd profile, so about −35–40 %). Left: own
  cloth sim (`clStep` IT 6, 377 points) kept as is for the look.

## X. Night session 2026-11-24 (user picked groups A + B)

- **Shader gate** baseline 2/4 FAIL: Nature forearm/upper-arm thorn weave with the Darkness body tint (456 ms, fcs-file) and its
  see-through fade (576 ms, valley); later a burning player's fire volume inside the death dissolve (134 ms, lake). All three
  preloaded (js/68-nature-view `preloadReg('nature')`, js/51 `WARM.reg.pyro`), plus outline shells × slash-split clip (`c<name>`
  variants of `WARM.cvx`, the open greathall item of PRELOAD-STANDARD §6). After: PASS 4/4 (siege ×2, tdm pitch / greathall) and lake PASS.
- **Lobby audio prefetch:** `audioPrefetch` (js/18) creates the map's music `<audio>` (preload=auto) and decodes its ambience
  while players wait; key choice shared with `wantTrack`/`ambTick` (`mapTrack`, `ambKey`).
- **Particle triangle budget:** fx-check prints one line per studio model used as `look:"model"` particles above 300 tris
  (estimate from `fxLintMesh`; water_blob runs 960 / 224 tris in game through its LOD, the estimate says 4,096). Nothing changed.
- **6v6 meadow (headless NVIDIA, 1080p High, REP 4):** CPU 14.3 ms median / 20.5–20.9 p95, GPU 8.2–9 ms, ~525 draws. Profile: three
  render ~77 % (renderBufferDirect 48 %, updateMatrixWorld 11 %), game JS small: syncPlayers 4.4 %, updateZV 3.4 %, cloth 2.5 %,
  water dragon 1.9 %, drawHUD 1.3 %, **drawLabels < 0.8 %** (not worth changing). Biggest draw groups: 90 unnamed MeshStandard pieces
  = mostly the bone cloak (outer + inner) of other players (by design: far/off-screen fallback of `CLOTH_LITE`) + 5 mode pickups
  (5 meshes each); 53 instanced MeshStandard; 33 ShaderMaterial.
- Already in place (checked, nothing to do): OBS spatial grid (`sgGrid`/`sgObs` js/12), fx sub-timers (`fx.zv` / `fx.particles` / `fx.shapes`).
- **Countdown frame gap (2026-11-25, partly fixed):** the 0.7–1.1 s gap was mostly CPU in the first countdown frame, not GPU:
  `grassBake` (~0.4 s, top-down bake of the grass map) and the lazily-made TAA resolve shader (~115 ms `getProgramParameter`).
  Both now run in the lobby once the next map is built (`lobbyMapTick` js/51 → `grassPrebake` js/50, `taaWarm` js/27).
  bench-entry countdown: siege fcs-file programs 30 → 11, max gap 1031 → 493 ms; valley 658–697 → 384 ms; play still 0 programs.
  Left: ~0.3–0.45 s in frames 0 and 3, mostly time outside JS (GPU process) plus player model builds (`makeStudent`/`useFileModel`,
  already spread over frames); 11 programs from match-only objects (props `prop_crate`/`torch_batch`, frost weapon `ice_sword`,
  Darkness waltz trail, siege visuals).
- **Round 2 (2026-11-25):** entry preload now builds them (js/51 `preloadReg`: file ice sword, frost mist, wind wings, ambient
  dust/mist, base prop models under id `all`; js/68-darkness-view: live BA scythe trail) and the lobby builds the fcs torch batch
  (`fcsTorchSync` in `lobbyMapTick`). Countdown programs 11 → 3 (left: one MeshStandard warm-copy key, one vertex-alpha
  MeshBasic, one PointsMaterial — owners not found). Countdown max gap in the same session: before 610–612 ms, after 525–533 ms;
  entry preload +0.3–0.5 s (within noise). A second match in the same page has only a 132 ms gap with 0 programs, so the rest
  is first-use GPU work that is not program linking (likely first draws / uploads of match-only objects, e.g. ANGLE per-layout
  variants). Not pursued further.

## Y. Big team fights, 6v6 siege on Cliff Side Castle (2026-11-28, user: "FPS still drops a lot in big fights")

Setup: headless Chrome (NVIDIA), 1280×720, 6v6 bots, siege on `fcs-file`, `tools/bench-tdm.js`. The bench now waits for the entry
preload and the warm queue before timing (`preMs` / `settleMs` in its result); before that a 32 s CPU profile was 98.9 %
`getProgramParameter`, i.e. it timed shader compiles, not the fight. `tools/headless.js --novsync` runs rAF uncapped so A/B
differences above 60 fps show. A/B = interleaved 1 s windows in alternating order (fixed 3 s windows were biased: the fight grows).

- Steady 6v6 at vsync: 53.6 fps. From ~30 s the fight peaks: 35–45 fps uncapped, 560–790 draws. A frame over 16.7 ms waits for
  the next vblank (30 fps on a 60 Hz screen): that is the big drop players see.
- 30 s fight profile: `updateMatrixWorld` 5.8 % + `multiplyMatrices` 2 % + `updateWorldMatrix` 1.5 %, `drawHUD` 4.7 %, cloth
  `clStep` 1.8 %, `hudSight` 1.2 % (plus its `terrT` / `GY` calls); the rest is three's render.

Fixed:
- **Matrix update with a change check** (js/01-core `MXC`, `?nomxc` = three's own): three recomposes every object and rebuilds
  every world matrix each render; ~65 % of the 2,500 scene objects never move. A/B 0.66 → 0.37 ms a frame, matrices identical on
  all 2,361 live objects. Re-checked after the upstream batching below: 0.54 → 0.26 ms, and 20 live samples in the fight
  (2,812 objects, scene + fxScene) matched three's own update on every object.
- **hudSight** (js/35): obstacle height band once per ray, not per obstacle per step.
- **Minimap** (js/38 `drawMinimap`): obstacles from the spatial grid round the player (`sgNear(sgObs())`), not every OBS entry a
  frame; colour order per map unchanged.
- **Nature plant HUD** (js/68-nature-view `natPlantHud`): wrote `hidden` every frame, which dirtied the page style, so the HUD's
  next canvas `font` set paid a forced style recalc. Now writes on change only.
- **Paint blob pass** (js/77 `blobFire`): its second fxScene render skips the scene-wide matrix walk (just done by the FX pass).
- **Class look leak** (js/35 `stanceFX`): Storm / Water class looks were dropped and rebuilt each time the player went down,
  became a ghost or was hidden: new ribbons + materials each time, never freed (~15 geometries a second in this fight). The same
  fix (look hidden and reused, freed on a look change, shared pieces marked `userData.keep`) landed upstream the same day
  ("2026-11-28 class looks and map prop draws" below); kept from this round: `disposeTree` (js/29) no longer disposes three's one
  shared Sprite quad. Measured with an equivalent local fix, 90 s fight, same seed: GPU geometries 2,800 → 4,129 before,
  2,159 → 2,496 after (flat for the first 20 s); fps in the fight about the same (40.6 vs 43.2 mean from 30 s, within run noise:
  the fix is about memory over a long match). 40 s draw probe: +414 → +57 geometries, class looks gone from the "rendered, not in
  scene, not disposed" list. Left on it (not checked: pools or leaks): unnamed skill FX meshes, cones (MeshStandard) 37,
  tubes 36, ShaderMaterial meshes 26, tori 10.

Measured, not changed (changes how the HUD looks: user's choice):
- **HUD round 4 CSS animations** (embers `h4Rise` ×44, flipbooks `h4FbX/Y`, glows; 90 running). A/B in the fight, running vs
  paused: 17.94 → 15.29 ms a frame (−2.65 ± 0.63 ms). Main-thread style work every frame; `will-change` does not help
  (−0.27 ± 0.23 ms, 63 layers promoted). Options: draw particles / flipbooks on one canvas, cut them in heavy fights, or a switch.
  **User picked the switch:** Settings > หน้าจอ > แอนิเมชัน HUD (`SET.hudanim`, default on). Off = `html.hudStill`
  (css/hud4.css end): particles hidden, looping decoration `animation:none`, state cues keep their static look (low HP red,
  regen outline, ult ready edge + READY, selected card), one-shot feedback (card pop / draw / use) still plays. Running
  animations 94 → 0. A/B in the fight, on vs off: 16.48 → 12.95 ms a frame (−3.5 ± 1.0 ms; most pairs −2.3 to −3.4 ms).
- Draws in the fight (before the upstream batching below): players ≈ 240 of ~730 (class-look sprites and ribbons, cloth),
  30 `prop_crate`, 131 unnamed MeshStandard group pieces.

- **2026-12-03 auto-pause in heavy fights** (js/38 `hudAutoStill`): same `html.hudStill` look, switched on by itself (5+ other live
  players within 1100 px, or frame EMA > 24 ms for 1.5 s, held 12 s; back after 3 s calm). Ablation by animation group in the fight:
  pause all 30 → 18 ms, pause only transform/opacity animations (44 `h4Rise` embers, 9 `h4UXrise`, ...) 30 → 18 ms, box-shadow / background-position /
  filter groups alone ≈ no change. Not the cause (tried, reverted): `var()` in keyframes, the HUD canvas `font` forced style recalc
  (OffscreenCanvas moved 2.9 ms out of hud2d, frame time unchanged). Bench (bench-tdm siege fcs-file 12 players, 1891×942, busy PC):
  median 36.4 → 18.2 ms, fps 21.8 → 51.4.

## Z. Whole-game GPU pass (2026-12-04, user: "ออฟตี้ไมทั้งเกมนี้ให้หน่อย")

Setup: headless Chrome (NVIDIA), 1920×1080, High, `fcs-file`, GPU timer queries. Single runs of `tools/elf-gate-gpu.js` swing ±3 ms
between runs (clock/heat), so A/B is done with the new `tools/fx-ab.js`: shader / toggle variants interleaved in ONE run (4 rounds × 30 frames,
median), with a repeated `base2` at the end to show order bias (none: base 9.29 / base2 9.30).

- **FXPass 9.3 → 3.6 ms.** Ablation showed removing ANY one effect (AO, rim, haze, rays) saved ~4 ms, i.e. a register-pressure cliff in the
  copy shader, not one expensive effect. The culprit was the rain code (`WET_MAIN`: 36-step SSR march + bisection), compiled in on every map:
  noWet 3.85 ms vs base 9.16 ms. Fix (js/27): `AO_COPY_DRY` = copy shader without `WET_MAIN`; FXPass picks `cpWet` (built lazily by
  `wetCp()`) only while `WETU.uWet > 0`. `fxWetWarm()` links it in the map warm-up (js/51) when the map rolls rain → no compile hitch.
- AO blur in the copy: 16 taps → 4 bilinear taps over the same 4×4 half-res texels (~0.3 ms). AO sample count 12 → 8 / 6 saved < 0.2 ms: kept 12.
- Grass (js/50): blades behind the camera (beyond 4 m) and 50 % of blades past 20–45 % of the grass range collapse in the vertex shader
  (`uGrFw` = camera forward on xz, cache key `grass7`) → ~2 ms less RenderPass on fcs-file.
- After the fix (base 3.56 ms): noAO 3.05, noRay 2.99, noTAA 2.96, noRim 3.40, noHaze 3.53, noFxScene 3.44 → nothing big left in FXPass.
- Checked: dry + rain snapshots on fcs-file (High) look the same as before, wet shader switches on when it rains, no page errors.
- Not done yet: shadows (~5 ms at High on fcs-file) are the next biggest engine-wide cost.

## Benchmarks
- 2026-11-22, combat readability A/B in Team PvP at 1000×560. All 11 classes cast the same 31 skills in an 80-frame test. The default combat presentation reduced median active particles from 2,650 to 1,220 and peak particles from 3,740 to 1,776. Median frame draw calls were 472 versus 461. Shard Storm's landing warning and active edge and Night Waltz's boundary rendered in both runs. `?fullvfx` keeps the original effects for comparison. This fixture measures effect load, not live match FPS.

- 2026-11-22, local Team PvP before/after against `f9cb5d40`. Counting render submissions in the Darkness scythe subtree across the same BA sequence, the peak went from 87 to 72 on High and from 72 to 48 on Low. Trail embers and spin spray now draw in at most two batches per pass, with their spawn poses reused through the swing. Reduced detail halves decorative ink and drop counts, while the blade trail, tip flecks and scythe flame sheet still render. Radiance Shard Storm showed five orbiting shards on High and three on Low. Both ground meshes showed in both modes. These figures isolate the changed effects and do not estimate total match FPS.

- 2026-11-20, Radiance in Training. Five identical bursts of Empower bolts, Sanctum crystal transfers and Shard Storm explosions previously left six more GPU geometries after each burst. Reusing the unit beam cylinder and disposing the spent explosion column held the count at 218 across five bursts. Repeat with `tools/headless.js --game --js tools/bench-radiance-recast.js`.
- 2026-11-20, Darkness Studio. Sampled 22 presets on the test map at three timestamps each. The scythe skips fully transparent trail geometry and particles, reuses sampled blade sections, and draws its ink sheets in one pass. At the same sampled frames, BA went from 327 to 252 scene draw calls, Quick Dash from 272 to 198, and the team veil from 324 to 282. These are headless Studio counts.
Follow-up batching/LOD 2026-11-06: student Skeletons 7→1 per player; compatible skin/iris/scarf trim combines with vertex colour/PBR attributes (2 fewer draws per body per pass). Cloth panels/palette stay separate. Actual high-poly emitted model is `water_blob` (3,968 tris), not frost shards (32). Tiny water particles <=12 physical pixels use a 224-triangle mesh; near particles and hero geometry stay full detail. Visual/animation/lifecycle checks pass. This partially addresses §H player/particle items, not all FPS causes. See `tools/bench-render-audit.js` for actual active instance costs.

Follow-up 2026-11-06: countdown now registers code-created fire surfaces/heat haze, rigid+skinned Earth/Water outlines, and water tether (`js/51`, `js/70`). Actual Aqua Cage/Dust Burst regression shows one new outline program per skill with these registrations disabled, zero with them enabled. This does not close the general mid-fight shader item above. `fx.zv` / `fx.particles` now separate the old `fx.parts` measurement (which remains for older reports); these timers are nested, not additive. `tools/bench-bots.js` waits for async warm-up before timing; old reports that timed outstanding loading are not directly comparable.

`tools/bench-start.js` = match start / map switch hitch (see its header).

## Heavy-scene bench
`tools/bench-heavy.js` (header says how to run it). Open the page with `?nosw` so the Service Worker does not serve an old copy of the script. Uses `WD.hostStep(dt)` (one host loop iteration: hostTick + snapshot + FX) because the hidden pane throttles `setInterval`.

## Measuring harness (paste in console)
```js
window.requestAnimationFrame=()=>0;            // stop the game's own loop
const gl=WD.gl,ctx=gl.getContext(),px=new Uint8Array(4);
function frame(){const t=performance.now();WD.render(1/60,t);ctx.readPixels(0,0,1,1,ctx.RGBA,ctx.UNSIGNED_BYTE,px);return performance.now()-t;}
// around an event: diff gl.info.programs.length and gl.info.memory.{geometries,textures}
// events: WD.hostStart() · WD.castSlot(p,i) · p.ult=100;WD.castUlt(p) · boss: G.wave=4;G.queue=[];G.en=[] then G.buffT=0
```

Round 3 (2026-11-06): measured at frame 200 of the 12-player brawl (hogsmeade): 485 draw calls incl. shadow, 420k triangles, 160 shadow casters, light count steady (no program switches), shadows already every 2nd frame. Flat ground decals (`_decM`, cast discs) marked `forceSinglePass`: two-pass materials 21 → 4 draws, `getParameters` 2.3 → 0.8% of profile. `animTick` takes a `lod` (`animLod`, js/22): other characters and enemies ≥35 units from the camera update bones every 2nd frame, ≥70 every 3rd; own character always every frame. Spread-out bench: `players` ~2.3 → ~2.05 ms, `gpuSubmit` ~9.8 → ~8.1 ms (noisy, two runs vs two runs). Not measured on a real GPU.

Water triangles (2026-11-06): 9 Blender grid meshes in `assets/vfx/` reduced with `tools/mesh-simplify.py` (no external install; surviving vertices keep exact position/normal/UV, open edges and UV seams locked): ringwave + ringwave_low 38.4k → 10k, crown 36.5k → 17.6k, jet 23.8k → 6.2k, curl 42.6k → 11k, curl_body 22.4k → 5.8k, crescent 13.5k → 3.5k, wake 15.4k → 4k, serpent 19.1k → 5k. `water_blob` particles now use a 16-segment sphere (960 tris) close up instead of 32 (3,968); ≤12 px stays 224. Peak scene triangles in Training with one Water player: Dragon ult 1,229k → 647k, Riptide 900k → 428k, basic attack 428k → 315k. Re-running `assets/src/water_meshes_build.py` in Blender would bring the heavy meshes back: run the simplifier after. Same-seed in-game frames compared old vs new (Riptide, ult impact): no visible difference at game camera distance.

Water triangles round 2 (2026-11-06): simplifier now runs repeated passes, takes a bend limit, and ignores zero-area UVs (89% of crown triangles, which blocked it). Run from the original Blender meshes with limit 0.45: crown 6k, ringwave + ringwave_low 5k, jet 3.5k, curl 6k, curl_body 3.5k, crescent 2.5k, wake 2.5k, serpent 4.4k. `water_blob` particles: 12 segments (~500 tris) close up, 224 tris up to 20 px. `water_dome_foam` seg 12/10 → 8/7. Ult frame 370 in Training: 1,029k → 423k, of which ~270k is the map and character with no water on screen.

## V. Round 2026-12-07 (user: "keep finding what causes lag and fix it")
- [x] Storm: card animation restarts without forced layout (`h4Re`), card-use ghost by `cloneNode`, Thunderflash material warmed (`tfMat`).
- [x] HUD CSS loops on hidden elements paused (`css/hud4.css` end): ult aura + particles before full, ult card back face, hourglass off cooldown. How found: put `void getComputedStyle(cx.canvas).color` timed with `pf()` at the top of `drawHUD` (the first `cx.font` set pays the style recalc), then in `bench-tdm` pause `document.getAnimations()` by group.
- Checked: no first-cast shader compiles after the entry preload (bench scripts must wait for `WD.PRE.st===2`, else they measure the unfinished preload).
- [ ] Visible HUD loops still cost style work every frame in the bench (side embers `h4Rise` with `var(--dx)` keyframes ×26, ult bar flow/particles, hourglass tip on cooldown, low-HP `h4Low` filter). Cutting them changes the look → ask the user (Settings 'HUD animation off' already stops them).
- [ ] Card-use ghost: 14 animated bits ≈ half of the cast-frame restyle.

