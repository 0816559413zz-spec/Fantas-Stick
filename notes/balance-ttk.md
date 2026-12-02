# Time-to-kill per class (2026-12-02)

Tool: `tools/bal-ttk.js` (see the header for commands; `&only=storm,pyro` limits classes). Target = 200 HP, stunned in place at 150 units, never fights back. Ult blocked. Average of 3 runs. Output `who` = damage per source function.
Script = aim + click basic + press every skill off cooldown. Bot = the normal bot brain. Use the better of the two (some classes need inputs the script does not do).
User target (2026-12-02): **about 4 s** with full skills; tune skill by skill (not a class multiplier).

Run 2 (after the Storm beam click-spam fix, ult blocked):

| Class | Script (s) | Bot (s) | Use (s) | Main damage |
|---|---|---|---|---|
| Darkness | 5.8 | 10.8 | **5.8** | `darkTick` actions (basic/skills) |
| Pyro | 5.9 | 15.0 | **5.9** | fire projectiles, Dragonfall, big boom |
| Water | 6.4 | — | **6.4** | projectiles + Tidecaller familiar |
| Frost | — | 7.2 | **7.2** | frost cut + slam 3 |
| Nature | 9.3 | 7.4 | **7.4** | whip basic + pea/projectiles |
| Wind | 8.6 | 9.2 | **8.6** | wind orb boom + projectiles |
| Storm | 9.3 | 15.3 | **9.3** | beam + Storm Dome/Thunder Line |
| Light | — | 11.5 | **11.5** | light basic |
| Earth | — | 13.9 | **13.9** | rock basic splash |

Run 1 had Storm at 2.0 s: bug — clicking fast restarted the beam tick so it hit every other frame. Fixed in js/08-storm.js (`stormBasic` keeps `bTk` across clicks).
