# TDM arena map — design talk (2026-12-06, concept only, no approved layout yet)

Ref the user pointed at: Flowbound (elemental arena fighter, alpha on Steam). Use it for mood only, never copy a layout. Its arena maps are player-made; cover there is mostly player-built.

## User answers
- Theme: **proving arena**, closed all around (walls, no way out).
- Size: about **60 × 40 m** (5v5; ~6 s walk from base to centre at 5.5 m/s).
- **No lanes**: one wide open field with pieces placed around it.
- High ground: yes. Some pieces are **really high and need stairs**. Lower edges can be ledge-grabbed (see designs/movement-smooth.md §1).
- Destruction: **no** (user unsure: "idk").
- **All open air**: no roofed rooms.

## Claude choices (user did not answer, ask again if needed)
- Symmetric (mirrored) halves, for fairness.
- Half cover 1.3–1.4 m (spells fly at ~1.35 m, so a 1 m wall would block nothing). No crouch system.
- Ledge heights: up to 1.8 m = jump up; 2–2.6 m = ledge grab; 3 m+ = stairs only.

## Next
Rough sketch / graybox test map to agree on. It is an explanation, not a locked layout. Build in Map Builder (`maps/build/<id>.json`), never as code (guides/MAP-STANDARD.md).
