# TDM arena map — design talk (2026-12-06, concept only, no approved layout yet)

Ref the user pointed at: Flowbound (elemental arena fighter, alpha on Steam). Use it for mood only, never copy a layout. Its arena maps are player-made; cover there is mostly player-built.

## User answers
- Theme: **proving arena**, closed all around (walls, no way out).
- Size: ~~60 × 40 m~~ → **much bigger** (user 2026-12-06: for 5v5 / 6v6 skill fights, maybe 3v3 — try it). Graybox v2 = 104 × 68 m (~9 s base → centre).
- User 2026-12-06: no high ground at the spawn (would not be used); cover in normal colours (not team colours); placement need not be perfectly even.
- **No lanes**: one wide open field with pieces placed around it.
- High ground: yes. Some pieces are **really high and need stairs**. Lower edges can be ledge-grabbed (see designs/movement-smooth.md §1).
- Destruction: ~~no~~ → **yes, some cover breaks** (user 2026-12-06: wooden barricades + crates break, stone stays).
- **All open air**: no roofed rooms.

## Claude choices (user did not answer, ask again if needed)
- Fair halves: v2 uses a 180° turn around the centre (not a mirror) so it does not look copied.
- Half cover 1.3–1.4 m (spells fly at ~1.35 m, so a 1 m wall would block nothing). No crouch system.
- Ledge heights: up to 1.8 m = jump up; 2–2.6 m = ledge grab; 3 m+ = stairs only.

## Next
Rough sketch / graybox test map to agree on. It is an explanation, not a locked layout. Build in Map Builder (`maps/build/<id>.json`), never as code (guides/MAP-STANDARD.md).
