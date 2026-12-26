# Review: what stops the game showing a modern Shenzhen

2026-12-23. Checks [the preliminary gap report](1984-and-modern-gap-report.md) against its own data and code, and against the running game. Nothing here is built.

![The same district as real map data, in the 3D view and in the 2D map](modern-gap/real-vs-3d-vs-2d.png)

## The short version

1. The modern city loads, but both views show villages, fields and a street lattice. **Three rules of the game cause most of it:** a road takes a whole hectare, neighbouring road cells always join, and buildings never get taller with density.
2. Drawing a modern city can be cheap, as the report says, but only with its test scene's method. The game's own 3D view is already over its triangle limits on the modern save.
3. The report's direction is mostly sound, but several headline numbers are wrong. Don't quote them until they are corrected (table below).
4. **Pieces on the grid still work as the game's road system, with two additions:** cells that hold a road and buildings, and roads that can run side by side without joining. They will not reproduce Shenzhen's real roads one for one.
5. Four things are worth telling Codex now. The rest can wait.

## Gaps, in the order I would close them

"Seen" means I saw it in the running game or measured it. "Code" means it follows from reading the code.

| # | Gap | Evidence | What to do | When |
|---|---|---|---|---|
| 1 | **A road uses up its whole 100 m cell.** | Seen. 14% to 49% of the playable area's recorded floor space sits on cells that became road: 14% if only the biggest roads count, 49% if every through road does, as in the modern save. The roads really cover about 20% of those cells (assumed widths, ground level only). | Let one cell hold a road and buildings. The road takes its real share; the rest stays buildable. No diagonal roads needed. | First. It changes balance, so it needs its own calibration. |
| 2 | **Side-by-side road cells always join.** | Code: any two road cells that touch are joined. In the modern save, 57% of road cells sit in solid 2 × 2 blocks. Some of that comes from how the save was made, such as two-way avenues mapped as two lines. | Store which neighbours a road really joins. The "road links" function in [the junctions plan](road-junctions-plan.md) is the place for it. | With 1 |
| 3 | **Density doesn't change the buildings.** | Code. The 3D view takes height from a random number: at most 10 storeys. It never reads the zone's intensity. | Pick building type and height from each cell's own floor space and intensity: tower on podium, slab block, urban village. | **Done 2026-12-24** for density above 1.5, by zone rather than by cell (the game keeps no floor per cell). [Close](modern-gap/skyline-close.jpg), [wide](modern-gap/skyline-wide.jpg). Urban villages are not a separate type yet. |
| 4 | **The rules cap density too low.** | Code. The most floor allowed is 2.7 times the land (commercial or housing, high intensity). Averaged over 300 m blocks, 47% of the recorded floor sits in blocks denser than that. | Later-era intensity tiers, unlocked by events. | With the post-1984 rules |
| 5 | **1979 never goes away.** | Seen. Unzoned land always draws its 1979 fields and houses, village cells can't be formed, and handcarts still use the roads. (The save's 30,340 residents are only because it was built without running the simulation.) | Let land change from farm or village to built, and choose props by era. | **Drawing done 2026-12-24:** hemmed-in fields become town ground and cars replace handcarts on built-up streets ([picture](modern-gap/fields-gone-3d.jpg)). The user decided the same day that villages stay and rebuild themselves taller; paying to rebuild them waits for evidence. |
| 6 | **Missing city vocabulary.** | Code. There are no office or apartment building types, so the modern save calls homes "dormitories" and offices "shops". No metro. Only three road sizes. | Add types as each era needs them. | Era by era |
| 7 | **One level only.** | Measured. 18% of modern main-road cells carry roads on two or more levels. 12 elevated structures are over 500 m long. | A level on each road cell, so a raised road can run for many cells. A one-cell overpass is not enough. Metro as a separate underground layer. | When junctions limit traffic, as already planned |
| 8 | **3D shows 2.5 km at a time.** | Code. The view builds 25 × 25 cells around its centre. | Simple distant blocks beyond the window. | After 3 |
| 9 | **The 3D camera can't turn.** | Seen. Towers will hide the streets behind them. | Turn in 90° steps first. Hidden-ridge checks assume a fixed view, so this is not a small switch. | With 3 |
| 10 | **Hills are drawn up to 2.4 times too high.** | Measured. At true height, 164 playable-area buildings span more than 3 m of slope, and 71 more than 6 m. | Draw true heights once hillsides are built on. Charging for slopes would break the rule that heights are scenery only, so that needs Senpai's yes. I'd leave it out. | Later |

## Does "pieces on the grid" hold up?

**For the game, yes, with gaps 1 and 2 fixed.** Most lost land comes from roads owning whole cells, not from their angle.

**For copying the real road map, no.** 53% of main-road length runs more than 10° off the grid. At least 37 groups of linked ramps are longer than the planned 3 × 3 interchange, and the longest linked system runs about 26 cells.

The report's top priority, moving the campaign to free-angle roads, would reverse the choice made on 2026-12-23. I don't recommend it. It means rewriting zoning, frontage, freight and saves, and closing gap 1 gives back most of the land without it.

## What Codex should know now

1. **Keep a list of joins in the shared road function.** It should take which cells join as an input, not work it out from the four neighbours. Then gap 2 won't mean redrawing both views. The roads built in the 1984 save have no solid 2 × 2 blocks, so nothing looks wrong today.
2. **Let the level go below ground,** and don't assume a crossing has only two levels. Don't assume only three road sizes either.
3. **Cap road width when zoomed in.** Built roads are now drawn about 44 m wide at any class, which hides the blocks between them.
4. **Test with the modern save, not only 1979 and 1984.** At basin zoom it shows a white lattice, and the five long park labels cover the place names.

Also leave room in a cell for a road and buildings together, even though the rules don't allow it yet.

## Corrections to the preliminary report

| It says | What I found |
|---|---|
| 70.8% of floor space is lost to the 100 m grid | It compares the whole map rectangle with the playable area. Inside the playable area, 12.7M of 30.2M m² survives: **a 58% loss**, 49% to road cells and 9% to other dropped cells. The save then pads small zones up to 14.9M m². |
| 8,296 of 8,312 buildings have real heights | **5,919 (71%) are exactly 5 m**, almost certainly the map source's stand-in for "unknown". True floor space is higher than any figure here. |
| 1,249 buildings on slopes over 3 m, at true height | That count used the 2.4 times stretched heights and jumps between 100 m samples. Smoothed and at true height it is **523**, or 164 in the playable area. |
| 489 cells have road and rail in conflict | 450 of them are metro tunnels under roads, which is normal. Surface rail accounts for 48. |
| Nigang Interchange is at cell 371,354 | That spot is an ordinary junction. The nearest large raised structure starts about 230 m to the north. The KK100 and Diwang labels are also about 390 m and 280 m off their towers. |
| 55–72 FPS proves modern scale is cheap | The conclusion holds. On this laptop a frame took 9–10 ms at 1280 × 720. But that scene has no shadows, clicks or editing. The game's own 3D view took 24–30 ms, but drew 318,000–347,000 triangles at overview and up to 488,000 zoomed out. Its limit is 250,000, and the opening view was already near its limit for software drawing. I did not time the modern save in software. |
| The old town looks wrong because it has no special building style | The earlier review found an earlier cause: most of the old town is recorded as farmland or upland. |

Also worth knowing: road and building figures count some pieces twice where map tiles overlap (about 3% of main-road length, 11% of building footprint), and many blocks have no buildings in the source at all.

## Housekeeping before this work is shared

- **None of it is committed or on GitHub.** That covers the report, the modern city, the 1984 save and the menu changes.
- *(2026-12-26: replaced by `npm run city:2025:game`, [city-2025](systems/city-2025.md) §6, which runs anywhere and keeps public buildings apart.)* `npm run stress:modern` can't be repeated elsewhere. Its 30 source map tiles are in the ignored `build/` folder and no script downloads them.
- The modern save has no civic zones. The script shortens both "civic" and "commercial" to `c`, so schools and hospitals become commercial.
- The 1984 save (1.3 MB) is packed into the game's main download for every player. Load it on demand, as the modern save already is.
- Loading any finished game now hides its verdict and jumps to Luohu, because the 1984 save's special case applies to all finished saves.
- The two stress-test buttons are on the main menu. Hide them before publishing, and credit OpenStreetMap wherever its data is shown or shared.

## How this was checked

Scratch scripts read the existing data files; no existing file was changed or regenerated. Buildings are assigned to the cell holding their centre, as in the report, so single-cell density is approximate. Frame times are medians on this laptop's AMD graphics, some taken while the browser pane was hidden, and not comparable with the 350 ms limit, which is for software drawing. The two test files for the saves and the modern city pass (10 tests); I did not run the full `npm run check`.
