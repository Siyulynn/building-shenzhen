# Initial campaign baseline · 2026-12-26

Game revision `3a950a2`, Chrome 159.0.8154.113, ANGLE SwiftShader, 1280 × 720, DPR 1. See the [runner instructions](README.md) for the capture procedure. Times are blocking milliseconds on this host. They include a GPU readback. Do not convert them to hardware frame rates.

Two independent launches matched exactly across all 14 PNGs. The opening overview, hillside and crossing also matched after jumping away, crossing both zoom thresholds and returning. All three retained the original centre pick. Hiding the terrain in the overview produced the expected difference image and nonzero exit status. The idle check found no extra renders.

| View | First calls / triangles | First ms | Warm calls / triangles | Warm median ms |
|---|---:|---:|---:|---:|
| Opening overview | 19 / 493,672 | 4,827 | 11 / 270,562 | 466 |
| Village | 16 / 195,044 | 3,444 | 9 / 112,322 | 238 |
| Road works | 13 / 65,004 | 2,526 | 9 / 47,844 | 179 |
| Station, January 1984 | 29 / 96,878 | 2,424 | 17 / 79,828 | 198 |
| Opening at 0.50 px/m | 19 / 640,200 | 4,149 | 11 / 344,356 | 548 |
| Opening at 0.48 px/m | 19 / 641,424 | 4,139 | 11 / 344,968 | 522 |
| Dongmen 1979 | 27 / 241,344 | 3,303 | 15 / 138,576 | 274 |
| Luohu 1984 | 33 / 372,506 | 4,063 | 21 / 224,528 | 399 |
| Luohu 1988 | 31 / 387,616 | 5,201 | 20 / 233,558 | 469 |
| Shangbu 1984 | 18 / 135,526 | 2,890 | 13 / 99,014 | 200 |
| Shangbu 1987 | 21 / 169,766 | 3,762 | 15 / 119,180 | 281 |
| Wide 1988 | 32 / 761,392 | 5,276 | 21 / 425,514 | 670 |
| Hills | 6 / 232,852 | 1,592 | 4 / 131,226 | 220 |
| Crossing | 16 / 111,144 | 3,732 | 9 / 70,372 | 148 |

The overview missed first-paint time, warm time and warm triangles. The station missed warm time, with a different surrounding city from the original R19 run. Both opening wide views missed the 250,000 warm triangle target. The later saves are diagnostic. The full performance gate remains open.

## Temporary geometry experiments

At 0.48 px/m, skipping the old-town opening instances and all window quads in `silhouette()` reduced warm triangles from 344,968 to 267,272. The corresponding overview fell to 212,358. This tests the maximum saving from removing both groups, including doors large enough to matter. No shadow setting changed.

Keeping the trunks and replacing the two far crown shapes with one octahedron reduced each ordinary tree from 34 to 14 triangles. Across 933 trees that saved another 18,660. Together the trials reached 248,612 at minimum zoom, 248,360 at 0.50 and 202,598 at overview. The tests ran alongside other checks, so use these comparisons for geometry only.

Neither change ships. With just 1,388 triangles left at minimum zoom, first test simplified distant box faces and retain readable doorways. The largest box batch alone submitted 131,244 triangles. Recheck silhouettes, shadows and timings before spending the savings on distant scenery.

## Scenery beyond the board · 2026-12-26

Step 4 against `main` at `0aaf650`, on one Linux host with Chromium and SwiftShader, City presentation. The host differs from the one above, so compare only within this table. No view missed a limit. Scenery itself is held to 15,000 triangles and two calls.

| View | Warm triangles before / after | Warm calls | Warm ms | First ms |
|---|---:|---:|---:|---:|
| Opening overview | 135,390 / 130,796 | 17 / 18 | 256 / 264 | 1,848 / 2,354 |
| Opening at 0.50 px/m | 164,870 / 170,270 | 18 / 19 | 325 / 342 | 1,764 / 2,408 |
| Opening at 0.48 px/m | 165,222 / 170,614 | 18 / 19 | 306 / 341 | 1,586 / 2,451 |
| Wide 1988 | 208,652 / 214,049 | 29 / 30 | 351 / 423 | 1,784 / 2,220 |
| Hills | 71,446 / 69,067 | 4 / 5 | 190 / 191 | 840 / 1,232 |
| Village | 100,768 / 100,768 | 11 / 11 | 168 / 189 | 1,038 / 1,055 |

The return trip matched the direct view exactly at 0.48 px/m in 1979 and 1988, and a second trip left no more geometries or textures than the first.
