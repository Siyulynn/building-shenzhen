# People and vehicles on the streets

Status: built, 2026-12-25. Phase 2, slice A (`PLAN.md` §10). It draws what [traffic](traffic-and-logistics.md) §8 has already worked out, in the 3D view only.

## 1. Rules

- **No effect.** The figures read `state.traffic` and nothing reads them. They are not saved, and no random number comes from the sim's generator.
- **Real journeys.** They show last month's rush hour. A city with no traffic result yet (the opening, an old save, the modern test city) keeps the few parked carts and cars it had.
- **One figure is one traveller or vehicle,** until there are more in view than may be drawn.
- **At most 900 are drawn.** Above that, people on foot and bicycles thin out by the same share on every road in view, sorted by priority and rank so the fullest road still looks fullest and no road is truncated by array order; up to 35% of the non-vehicle budget is reserved for neighborhood walkways so busy main roads never starve surrounding villages and compounds. Vans, lorries and buses are few and are never thinned.
- **The camera never reshuffles them.** The whole city's road figures are worked out once per state, and board-local neighborhood walkers are deterministically keyed by world-space path coordinates; the view only picks those near it.

## 2. How many, and how fast

On each stretch, one way:

`figures = passing per hour × length ÷ speed`

A jammed road slows its motors by the traffic result's own slowdown, so it is both fuller and slower. That is how the worst road shows by eye. Bicycles slow with it, down to walking pace.

| Figure | From |
|---|---|
| Bicycle, van | The road's work, school and leisure load, split by how commuters travel |
| Lorry | The goods load, at `pcu.truck` each |
| Bus | The bus load, at `bus.pcu` each |
| On foot | Each area's commuters who walk, weighted toward built-up frontage and old-town streets |

People on foot are not counted road by road in the sim, so **where** they walk inside an area is a guess weighted by adjacent settlement and zone frontage. How many there are is not.

Two visual styles are available in the 3D key (`street-colours.ts`), sharing the same multi-part silhouettes and semi-transparent sun-angled ground shadows:
- **Diorama (default):** period 1979–1980s Shenzhen clothing, straw hats, cream-and-red or blue buses, olive and slate lorries with khaki canvas beds, and muted vans, close to true scale at every zoom. The colours are a designer's guess, not a sourced record.
- **Trip Lens:** cartographic trip colours (work, school, goods, clinics and leisure, bus) repeated in the map key. The whole figure takes the colour, and figures grow up to 2.8 times as the view widens, so the fullest road can be picked out from far off.

## 3. Where they are

They follow the exact drawn centreline (`road-geometry.ts`, including eased slant curves, multi-segment cells, and per-segment drawn road widths from `campaign-streets.ts`) with smooth vertex-normal interpolation around bends, and keep to the right: motors in the inner driving lane(s), bicycles along the outer carriageway edge, and pedestrians on the 3 m shoulder/sidewalk (staying inside the bridge parapets on bridges). Through the old town they follow the sub-span of the traced street (`old-town.ts`) matching each road stretch, staying inside the narrow shopfront clearance. Away from the main roads (`neighborhood-life.ts`), pedestrians also walk along village alleys (`settlementLanes`, stitched across cell edges), traced old-town cross-lanes (each only where the ground still draws it, so village lanes empty cell by cell as work starts), apartment-row corridors, residential courtyards, factory loading lanes, village entrances, schoolyards, parks and spare-land gardens, clipped clear of every building wall, landmark solid, water body and road carriageway. Open stretches shrink over the first and last 2.5 m at ordinary endpoints so none pops in or out; closed loops (courtyards, schoolyards, gardens) wrap seamlessly. At a three- or four-way junction, walkers keep their normal size. Suppress the walker and its shadow only where the pose crosses the centre slab or a connecting arm, with a 0.4 m margin along the approach. Use the drawn pavement widths, leaving the unbroken side of a T open. Bicycles and motors continue through. They do not turn at junctions, queue or meet.

## 4. Cost

- One instanced mesh per kind plus two instanced semi-transparent ground shadow meshes (oval for people/bicycles, rounded box for vehicles, aligned with the scene sun): seven draw calls, no shadow-map rebuilds, intact multi-part silhouettes at every zoom with smooth per-kind zoom scaling.
- The walkers between buildings are worked out once per board, about a quarter of a second in all. After a drag this is spread over the frames that prepare the new board (`neighborhoodLifeSteps`), so letting go never waits for it. Opening the view or ending a quarter still does it in one go with the rest of the city.
- They move at most 20 times a second. A step moves matrices only: the city, its shadows and the small map are not rebuilt.
- They stand still when the person's system asks for less motion, when the 3D view is closed or its tab is hidden, and when the computer keeps taking longer than 150 ms a frame. Opening the 3D view again gives it another try.

## 5. Not built

- Bus stops and queues, turning at junctions, off-peak and night.
- The modern test city's traffic: it has no traffic result to draw.
