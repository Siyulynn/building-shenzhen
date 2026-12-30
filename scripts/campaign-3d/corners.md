# C3D · Street-corner inventory

**Decision: defer the fascia wrap.** None of the five seed-1 checkpoints provides a suitable visible shop with two clear street faces under the [C3 rules](../../docs/design/systems/campaign-c3-silhouettes.md). Keep the existing doors, commercial awnings, traced market frontages, streets and camera unchanged. Revisit when a real corner appears or the camera can show both sides of a traced shop. No production geometry is enabled.

## Ordinary commercial plots

The scan covers all zoned cells and the market trace with a five-cell halo. Counts are per checkpoint, not unique buildings across time. The [frontage code](../../apps/slice-ui/src/campaign-aprons.ts) allows a short paved pad to admit a door. A door by itself says little about the street beyond it.

| Checkpoint | Standing commercial | Accepted doors | After exclusions | Front touches street within 42 m | Clear junction at 70 m | Both walls face camera at 70 m |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Jan 1979 | 0 | 0 | 0 | 0 | 0 | 0 |
| Jan 1984 | 125 | 125 | 125 | 0 | 0 | 0 |
| Oct 1987 | 904 | 904 | 874 | 0 | 1 | 0 |
| Jan 1988 | 1,001 | 999 | 957 | 0 | 1 | 0 |
| Jan 1992 | 1,623 | 1,621 | 1,543 | 0 | 3 | 1 |

The 42 m screen uses the existing commercial drive's reach. It tests a 4 m wide strip from the actual door axis to the first drawn street shoulder. No screened strip even touched a shoulder at this distance. The result applies to this geometry and these saves. It does not measure simulation access or eligibility for a future player-built layout.

The 70 m run is a sensitivity check only. In 1992, 34 front strips reached a shoulder, 10 passed clearance and alignment, and three had a second approach. All three are blocks, with a narrow central door awning in [streetDoor](../../apps/slice-ui/src/campaign-model.ts). Extending that awning to the corner would first require spanning roughly 15–16 m of unadorned wall. The one block facing the camera on both sides is still over 50 m from either street.

| 1992 cell | Area | Front / side gap in metres | Junction | Camera-facing walls |
| --- | ---: | ---: | --- | --- |
| [374,379] | 3 | 58.38 / 41.12 | [373,380] | Side |
| [397,375] | 1 | 56.43 / 40.13 | [396,376] | Side |
| [398,375] | 1 | 53.90 / 50.21 | [399,376] | Both |

Exclude unfinished, mixed, refitted, court and shed hosts, landmark and structure cells including hosted signs, planned and active works and blocked cells. Use the shell's own axes and skip its annex side. Test the first 4 m of each side, a 2.5 m minimum approach, road tangents within 30° of each wall and at least 60° apart. Require a shared T or crossing in the drawn road graph, with the contacts at the junction or immediately adjacent. Reject bridge contacts, opposite arms and bends. Test the 1.8 m deep return to the corner against streets and production clearance. Keep the nearest clear side per host. These are inventory filters, not new rules for road or building generation.

## 东门 Dongmen

The [market](../../apps/slice-ui/src/campaign-market.ts) draws from a separate trace. Count accepted shop projections, including those facing away. Test the two active traced streets, 解放路 Jiefang Road and 人民北路 Renmin North Road. The small cross lanes reserve space and do not qualify as second streets. Use a 2 m front strip and up to 3 m of the side wall, then check neighbouring shells, places, landmark solids and a 0.2 m side trim. These are diagnostic probes. The inventory does not test mixed pairs of traced and municipal roads at the outer mouths.

| Checkpoint | Accepted shop projections | Front aligned within 42 m | Two street directions | No intervening building | Eligible |
| --- | ---: | ---: | ---: | ---: | ---: |
| Jan 1979 | 439 | 118 | 12 | 2 | 0 |
| Jan 1984 | 439 | 118 | 12 | 2 | 0 |
| Oct 1987 | 431 | 118 | 12 | 2 | 0 |
| Jan 1988 | 431 | 118 | 12 | 2 | 0 |
| Jan 1992 | 423 | 110 | 12 | 2 | 0 |

The same two shops survive the neighbouring-building check throughout. Both are in [387,375], shared with `watchtower-near`. Neither approach intersects a registered place outline or a watchtower solid. The cell-level exclusion is conservative here. Even with that exclusion lifted, [campaign-houses](../../apps/slice-ui/src/campaign-houses.ts) omits the shop projection on the rear-facing wall. Positive facing alone cannot establish visibility through other buildings.

- `market:101` has gaps of 2.17 and 6.52 m. Only the side faces the camera. It has a refit by October 1987.
- `market:102` has gaps of 2.17 and 18.83 m. Both faces point away. It has a refit by January 1992.

A different camera angle could justify checking these two by exact footprint and fascia placement. Preserve both watchtowers and any existing refit. Do not widen the reach, count a lane as a second street, add a door or change a protected cell just to obtain a pilot.

## Reproduction

Run from the worktree root. The [read-only inventory](corner-inventory.mjs) uses a test-only Vite transform to inspect the live clearance index. It emits JSON with IDs, measurements and exclusions. The cameras reproduce the existing city. They are controls for a future pilot.

```sh
node scripts/campaign-3d/corner-inventory.mjs
python scripts/campaign-3d/run.py corners --hardware --presentation city --visual-only --fresh-state --only corner-market corner-market-1992 corner-market-ordinary corner-setback corner-facing
```
