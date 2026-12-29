# C3C · Luohu commercial inventory

Run `node scripts/campaign-3d/luohu-inventory.mjs` from the repository root. This counts plots in the five scripted saves across zoned cells with a five-cell clearance halo. It does not count visible objects in one camera. Standing includes settled and extended plots. The control uses the same filters in Area 3.

| Save | Area 2 standing commercial | Single blocks | Eligible blocks / cells | Area 3 single blocks | Towers on podiums in either area |
| --- | ---: | ---: | ---: | ---: | ---: |
| Jan 1979 | 0 | 0 | 0 / 0 | 0 | 0 |
| Jan 1984 | 125 | 16 | 16 / 4 | 0 | 0 |
| Oct 1987 | 229 | 120 | 116 / 29 | 28 | 0 |
| Jan 1988 | 233 | 124 | 120 / 30 | 32 | 0 |
| Jan 1992 | 220 | 124 | 120 / 30 | 32 | 0 |

[Architecture](../../apps/slice-ui/src/campaign-architecture.ts) assigns the commercial_podium family to both forms. [Live city](../../apps/slice-ui/src/live-city.ts) supplies the physical form. A tower needs both a podium and a shaft. The remaining standing plots here are ordinary fabric. These results apply to the sampled saves only.

Exclude landmark, structure (including hosted), active or planned works and refit cells or plots as reported by the script. Four Area 2 blocks share hosted space in each of the last three saves. Every eligible Area 2 block has a door. In 1992 they range from 19.2 to 60.8 m and split into 50 maroon, 24 glass and 46 cream. All 32 control blocks are neutral and 30 have doors.

## Decision

Defer the shaft and podium trial until a save contains a real pair. Guomao is a separate landmark. The evidence for its atrium (`phase2.district.luohu.guomao_podium_atrium`) cannot establish a generic detail. Leave density, storeys, plot generation and the landmark kit alone.

After the [camera work](camera-review.md), test a reversible, muted inset finish along the existing upper edge of single blocks in `tall()`. Keep it inside the envelope, clear of window rows, doors and signs. Compare the same seed at 2.1 and 3.5 px/m around [392,378] in 1984 and [392,382] in 1992. Check context at [387,381] and the Area 3 control at [377,377]. Include Day, Evening, Rain and a far return. Reject if invisible at ordinary zoom, if protected or neutral plots change, or if picks, lighting, ground roles or geometry budgets regress. No block treatment is enabled by this inventory.
