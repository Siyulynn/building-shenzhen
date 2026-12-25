# Plan: smooth roads, circles and overpasses

Status: direction agreed 2026-12-23 (pieces on the grid). Step 1's smooth drawing, the shared joins function and crossing limits are built; junction pieces are not. The project owner shelved them on 2026-12-25 until a crossing holds traffic up ([traffic §8](systems/traffic-and-logistics.md)). It says what to add, in what order, and what the 2D redesign should leave room for.

## The short version

1. **With the 2D redesign:** draw staircases as smooth slants. The rules and saves don't change.
2. **When traffic becomes a real limit:** add circles and overpasses as pieces placed on a crossing, on the same 100 m grid.
3. **Only if the game needs it:** free-angle roads, using the vector road pilot that already exists.

Don't start the pieces before a crossing is a real bottleneck. Crossings have limits now, but before 1984 only the old-town one passes its limit, and a wider road fixes it.

## Where the game stands

- A road is a list of 100 m cells. Two road cells join when they share a side, so every crossing is a full junction. Nothing can pass over anything else.
- Freight looks for the widest route, and the weakest **cell** on it sets the limit (`freight.ts`). Journeys also queue at crossings, and a full one holds up goods (`traffic.ts`).
- The road-to-power pilot (`packages/sim-core/src/pilot/`) already has roads at any angle, joined only at explicit nodes. It rejects a crossing that isn't a junction, and it has no levels.

## Step 1: smooth drawing

An even staircase becomes one straight slant: join the midpoints of the cell sides the road passes through. The line stays inside the road's own cells, so it can't cut a neighbouring building. Uneven staircases get gentle bends.

- The 2D map and the live 3D view both need it, from one shared function.
- A 45° road still costs about 40% more cells than a true diagonal.
- **Leave room for step 2:** that function should return drawn pieces that carry a level (ground or raised) and a junction kind. If each view keeps guessing joins from the four neighbours, overpasses mean rewriting both views.

## Step 2: junction pieces

### Give junctions a limit first

A crossing where three or four roads meet gets its own capacity, below that of the roads feeding it. Then a busy crossing can be the weakest point on a route, and the player has a reason to improve it. This moves the balance of every scripted run, so it needs its own calibration.

### The pieces

| Piece | Size | What it does | How it changes the road links |
|---|---|---|---|
| Plain crossing | 1 cell | Lowest capacity. Free | None |
| Circle (环岛) | 1 cell | Higher capacity. Costs money and crews | None |
| Overpass, no ramps | 1 cell, plus an approach cell on each side of the raised road | The two roads pass without meeting, each at full capacity. Also carries a road over the railway | North–south and east–west become separate in that cell |
| Interchange (立交) | 3 × 3 cells | Every direction joins, at high capacity. Expensive, and takes land | The two levels join through the ramps |

A circle is the easy one: it changes a number, not the network. An overpass is the hard one, because one cell then holds two roads that don't meet.

### Data

- Keep `roads` as it is. Add a small list of junctions: cell, kind, direction of the raised road.
- Build one shared "road links" function that reads both. Freight, frontage, reach, works orders and the scripted plans each work out side-joins on their own now; all of them should call it.
- Buildings can't use the raised road or its approaches as frontage.
- Saves need a new version. Old saves load with no junction list, which means plain crossings everywhere.

### Tools

Click an existing crossing and choose the piece. The preview shows cost, land, time and the capacity before and after. Refuse with a reason: not a crossing, no room for approaches, old town in the way.

### Order of work

1. The shared road-links function. Every golden run must stay the same. **Done 2026-12-24:** `roadJoins` in `packages/sim-core/src/network.ts`, with the pairs kept apart ([§13.5](systems/buildings-and-construction.md)).
2. Junction capacity and its calibration. **Built with traffic**; its numbers are placeholders.
3. Circles.
4. Overpasses, then interchanges.

## Step 3: free-angle roads

The pilot already covers angles, nodes and building from a connected end. It still needs levels, curves, upgrades, demolition, and a way to replace the cell roads in freight and zoning. That is a large rewrite, and it changes how zones, frontage and saves work. Curved ramps alone are not a good enough reason, because step 2 can draw them without it.

## History

- A 1984 traffic map marks a grade separation at Caiwuwei as not yet built (立体交叉（未建成）; claim `phase1.map.1984.caiwuwei_grade_separation_unbuilt`, sourced). So a finished one doesn't belong in the current slice, which ends in January 1984. Caiwuwei is a good first site for the next period.
- **To research before writing any content:** when that crossing opened, and where and when Shenzhen's first circles and interchanges were built. A quick web search on 2026-12-23 found no usable dates.

## Decision

2026-12-23, by the project owner: step 2, pieces on the grid, for now. It gives the player circles and overpasses for much less work, keeps old saves loading, and leaves step 3 open.
