# People and vehicles on the streets

Status: built, 2026-12-25. Phase 2, slice A (`PLAN.md` §10). It draws what [traffic](traffic-and-logistics.md) §8 has already worked out, in the 3D view only.

## 1. Rules

- **No effect.** The figures read `state.traffic` and nothing reads them. They are not saved, and no random number comes from the sim's generator.
- **Real journeys.** They show last month's rush hour. A city with no traffic result yet (the opening, an old save, the modern test city) keeps the few parked carts and cars it had.
- **One figure is one traveller or vehicle,** until there are more in view than may be drawn.
- **At most 600 are drawn.** Above that, people on foot and bicycles thin out by the same share on every road in view, so the fullest road still looks fullest. Vans, lorries and buses are few and are never thinned.
- **The camera never reshuffles them.** The whole city's figures are worked out once per state; the view only picks those near it.

## 2. How many, and how fast

On each stretch, one way:

`figures = passing per hour × length ÷ speed`

A jammed road slows its motors by the traffic result's own slowdown, so it is both fuller and slower. That is how the worst road shows by eye. Bicycles slow with it, down to walking pace.

| Figure | From |
|---|---|
| Bicycle, van | The road's work, school and leisure load, split by how commuters travel |
| Lorry | The goods load, at `pcu.truck` each |
| Bus | The bus load, at `bus.pcu` each |
| On foot | Each area's commuters who walk, spread evenly over the roads in that area |

People on foot are not counted road by road in the sim, so **where** they walk inside an area is a guess. How many there are is not.

The colour is the trip: work, school, goods, clinics and leisure, bus. `street-colours.ts` holds it and the map key repeats it.

## 3. Where they are

They follow the drawn centreline (`road-geometry.ts`) and keep to the right: motors by the middle, bicycles outside them, people along the edge. Through the old town they follow the traced street that stands in for the opening road (`old-town.ts`). A figure goes round its own stretch and shrinks at both ends, so none pops in or out. They do not turn at junctions, queue or meet.

## 4. Cost

- One instanced mesh per kind: five draw calls, no shadows, at most 60 triangles a figure. Zoomed out, a figure is two boxes (24 triangles), and is drawn three times as large.
- They move at most 20 times a second. A step moves matrices only: the city, its shadows and the small map are not rebuilt.
- They stand still when the person's system asks for less motion, when the 3D view is closed or its tab is hidden, and when the computer keeps taking longer than 150 ms a frame. Opening the 3D view again gives it another try.

## 5. Not built

- Bus stops and queues, turning at junctions, off-peak and night.
- People inside villages and compounds, away from the roads.
- The modern test city's traffic: it has no traffic result to draw.
