# Storm — Orb kit (user design, 2026-12-05)

Status: **built 2026-12-05 on branch `storm-orb`** (js/09-storm-orb.js host, js/68-storm-orb-view.js view; sheets/GIFs in `designs/storm-orb/`), waiting for the user's review before it goes to main. Update 2 below overrides older lines; numbers marked *(default)* are Claude's starting values, tune in play. Replaces the whole old Storm kit (Tracer-style dashes, Lightning stacks).

## Core rules (user)
- One lightning orb. Every skill has **2 modes: orb with you / orb outside**.
- Mostly AoE damage, low finishing damage. **Only Overload staggers**; other shocks only slow.
- Mobility: shared Dash only. No ragdoll on any Storm skill. No ult (card loadout; keys not fixed).
- Orb look: **very bright neon cyan, small lightning arcs crackling over itself**. Clearly visible to enemies.
- Orb outside: comes back by itself after **8 s**.

## Basic attack
- **With orb — Orb Throw:** throw the orb toward the aim, range **400**, speed 900 *(default)*. It shocks everyone within 70 *(default)* of its path: 8 dmg + slow 20% for 1 s *(default)*, each enemy once per throw. At max range it **blinks back to you with a glitch VFX** (does not fly back). Next throw when it is back (~0.55 s cycle).
- **Orb outside — Lightning Line:** hitscan lightning line, 1 shot / **0.8 s**, 10 dmg, range 600, slow 15% 0.8 s *(default)*.

## Skills
1. **Orb Shot** — cd 10 s *(default)*.
   - With orb: shoot the orb to the aim point (range 600 *(default)*). On arrival it explodes once: r 140, 15 dmg, slow 30% 1.5 s *(default)*. Then it **stays there with no shock** (8 s).
   - Orb outside: **pull the orb back** to you (flies back fast).
2. **Overload** — cd 12 s *(default)*. The only stagger.
   - With orb: orb rises above the head, a bit in front and high (wind-up 0.35 s *(default)*), explodes as a dome r 220: lightning shocks inside, 25 dmg, **stagger 0.6 s** *(default)*, then gone (no lingering dome).
   - Orb outside: you **teleport to the orb** (charge 0.25 s, user 2026-12-08: was 0.5), same explosion there, auto-collect the orb, orb-throw cooldown resets instantly.
3. **Aura** — cd 14 s *(default)*, lasts **6 s**, radius **280** (user 260–300), pulse every 1 s: 5 dmg + slow 25% 0.8 s *(default)*. No stagger.
   - With orb: one aura around you.
   - Orb outside: aura around you **and** around the orb.
4. **Lightning Shield** — cd 12 s *(default)*, **40% damage reduction, 3 s**, self only (allies never).
   - With orb: buff on you.
   - Orb outside: zone r **200** around the orb; you get the reduction only while inside.
5. **Aim Mode** — cd 10 s *(default)*. Click once, **3 s** window. Zoom in, orb moves behind your right shoulder, walk 30% slower *(default)*. You get **one special long lightning laser** (range 1200 *(default)*); after that shot (or when 3 s run out) you are back to the normal lightning beam/BA.
   - With orb: the laser hits along the line (20 dmg *(default)*) and splashes shock around the hit point (r 120, 15 dmg, slow *(default)*).
   - Orb outside — **Relay Shot:** if the laser hits the orb, it waits a moment (0.3 s *(default)*) then explodes with a lightning shock around it: **35 dmg** (r 200 *(default)*). The orb **stays** where it is. Missing the orb = normal splash.

## Animation / VFX proposal (to agree with the user before building)
- Orb idle: floats beside the right shoulder, slow bob, cyan core + white-hot centre, thin arcs jumping over the surface, soft glow fading to the edges.
- Orb Throw: right arm flicks forward (0.12 s); cyan trail + small arcs hitting enemies near the path; at the end a glitch blink (orb splits into offset slices / flickers) and it reappears at the shoulder.
- Lightning Line: staff points, jagged cyan line, small spark at the hit.
- Orb Shot: bigger overhand throw; on arrival a ring burst + ground scorch; the parked orb hums (dimmer, still crackling), flickers in the last 1 s before it returns.
- Overload: both arms raise, orb rises above-front and pulls sparks in (wind-up), then dome flash with arcs inside, quick fade. Teleport version: cyan streak to the orb, character appears inside the burst.
- Aura: ground ring + crackling arcs pulsing every 1 s; a second ring around the parked orb.
- Shield: thin cyan lightning shell around the body (or a dome over the orb zone), flickers when hit.
- Aim Mode: camera zoom, orb behind the right shoulder charging; special laser = thick long cyan beam with a white core, splash ring at the end; Relay: orb swells, flashes, big burst.

## Update 2 (user, 2026-12-05) — overrides the lines above
- **Orb Shot: no slow** (confirmed). **Aura: no slow** (only damage pulses). Only Overload staggers.
- **Aim Mode:** during the 3 s you can still shoot normally, and also fire the special shot. Special laser: **25 dmg**, on hit it **splashes instantly in a radius around the hit point** (AoE within its range — NOT a chain to everything), in both modes. Hitting the orb (orb outside, Relay Shot): **40 dmg** explosion.
- **VFX direction:**
  - BA: the proposal above is OK, build it.
  - **Overload and Orb Shot explosion = like the reference `designs/storm-ref-dome.png`**: blue electric dome with bright branching cracks over the surface, brighter core at the top, white-blue jagged spikes/shards bursting out at the ground rim, dark debris, and a version with big lightning bolts inside the dome. Make it look alike.
  - Aura: lightning **spreading along the ground**, with a clear range ring.
  - Shield: like the Light Empower friend shield (2 panels spinning around the body, faceted, fade at the rim, `lgAllyShield` in js/68-light-view) but **lightning lines instead of hexagons**, cyan.
  - Aim laser: core **not too white**, mostly blue; edges must **fade out softly**, no hard faceted cut.
  - Relay Shot: the orb **shrinks then swells within a split second**, then a dome explosion like the reference but **clearly different from Overload** (e.g. other shape/timing/colour weight).

## Update 3 (user, 2026-12-09) — overrides the lines above
- **Lightning Shield removed.** Storm = 4 skills: Orb Shot, Overload, Storm Aura, Aim Mode. No ult.
- **Storm Aura with the orb held:** the orb spins fast around you half way out inside the aura ring (user round 3) and looks fiercer (more/thicker shocks); pulses deal **15** (was 10); you get a **35% damage reduction** shield (the old Lightning Shield panels) for the aura and **1.5 s after** it ends (6.5 s in all).
- **Storm Aura with the orb outside:** unchanged (around you and the orb, 10 per pulse, no shield).
- No ragdoll. Aim Mode may change later (user undecided).

## Build order (next sessions)
1. Orb object (view + host state: with you / outside / 8 s return) + BA both modes. Still → GIF → user approval per skill (memory: vfx-pic-gif-approve).
2. Orb Shot, Overload (ref dome), Aura, Shield, Aim Mode/Relay.
3. Old Storm code (js/08-storm.js, Storm views) is replaced; keep the shared Dash. Bump PREFIX when the snapshot changes.
