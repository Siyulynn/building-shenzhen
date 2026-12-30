# The railway

**Status:** built 2026-12-26, on the user's choice of "repairs plus dated changes": the line reaches the edge of the land, blocks and roads respect the track, stations and trains appear, and the line rises onto its viaduct in October 1987. No price, tax, traffic or freight number changed, and the player pays for none of it.

- The rules' track: `content/slice/start_network.yaml` (`site.kcr_line`), `railwayCells` and `railwayAxis` in `packages/sim-core/src/sites.ts`.
- What it looks like and when: `apps/slice-ui/src/railway.json` and `railway.ts` (flat map, small map and 3D), `campaign-rail.ts` (3D).
- Claims: `data/evidence/claims/phase2_railway.yaml`. All are AI-found and wait for a person's check.

## 1. Where the line runs

- One fixed row of squares from the border to row 325, where the playable land ends. South of row 365 it fits the September 1980 satellite trace within about 55 m. North of there it follows today's line, on the assumption that the double-tracking of 1984 to 1987 stayed beside the old track.
- Beyond the land at both ends the line goes on as scenery and fades out. It follows today's line where the 2025 map has it. North of row 317 it is a guess.

## 2. What the rules refuse

- **Blocks:** no zone may take a square with track on it (`cell_is_railway`). A drag over the track leaves those squares out. The scripted players skip them too.
- **Buildings:** as before, none on the track.
- **Roads:** a road may go straight over a straight stretch of track, and nothing else: not along it, not turning or stopping on it, not where the track bends (`road_along_railway`). A crossing costs what the same road costs elsewhere. A road that stood on the track already may be widened.
- **Older saves** load unchanged. A block that already covers track keeps it. Nothing new is added there.

## 3. What changes with the years

| When | What is drawn | From a source | Guess |
|---|---|---|---|
| 1979 | One track; the old station; sidings; the Sungang goods yard; keepers' huts and booms at crossings | the station was a small two-storey house; seven tracks before 1977; Sungang became the goods station in 1977 | sizes, colours, which side the house stood on, the yard's layout |
| September 1985 | Viaduct works: piers beside the track, then the deck, while trains run below | the starting month; the roads it crosses | the order and pace of the work |
| October 1987 | Trains use the viaduct; two tracks | opened 1 October 1987; 860.52 m; double track; the second track finished in 1987 | the deck's height (6.5 m); the banks at each end; the second track's month; where exactly its ends are |
| November 1988 | The new station's ground works, with its east building rising from June 1990 | both starting dates | cranes and pace |
| October 1991 | The east building beside the track, a west building, and a hall over the tracks | opening, the east building's height and length, the general layout | the west building's and the hall's sizes |

- The new station still appears only once enough is built around it (`docs/design/landmarks.md` §1). Until then the old house stays.
- The border bridge carries one track throughout. In the campaign view the railway batch owns the Luohu rail kit, including its central truss, approach spans and rails. Keep the track straight between abutments and use the same vertical profile for the train and deck. Ordinary ballast and sleepers stop at the abutments. The adjacent footbridge stays a separate landmark. The southern approach in `railway.json` is an illustrative alignment.
- A road the player builds below the bank at either end of the viaduct gets its own bridge, if the trains can still come down before the next road on the level. Otherwise it stays a crossing with booms.
- **Trains:** a diesel and seven green coaches. One runs there and back on the single track, one each way on two. They stop at the station. They carry nobody the rules count and hold up nobody. Their type, colours, length and timing are guesses.
- News: `news.1987q4.rail_viaduct` reports the viaduct. It has no effect.

## 4. Left out on purpose

- A viaduct the player pays for, with a traffic effect. It needs new money rules.
- The third track (from December 1991) and the Pinghu to Nanshan line (trial running in 1993).
- The pond the land survey puts under the track near the station is drawn dry. The rules keep the survey as it is.
