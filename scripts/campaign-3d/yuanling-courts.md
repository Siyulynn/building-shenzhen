# C3B · Yuanling-inspired housing and courtyard inventory

[Design](../../docs/design/systems/campaign-c3-silhouettes.md) · [Implementation plan](../../docs/design/systems/campaign-c3-silhouettes-plan.md) · [Inventory script](court-inventory.mjs)

**Production decision.** Keep the original rooftop furniture and shade the vertical stair bays on eligible 4–7 storey fabric. Both long faces now follow the detailed window order and whole-bay spacing. The shader applies filtered contrast while the detailed and simple paths use non-shadow-casting strips behind existing glass. The painted walls retain their lighting seed. The fitted spacing and direction can change which individual windows appear lit compared with the old shader. The short faces retain their previous layout. No inter-court paths were added.

Across 18 Day views on AMD D3D11 the production change preserved ground role images, picks, draw and shader counts, horizon triangles and GPU object counts. The ordinary cream and sage examples added no triangles. At 4.2 they added 72 and 112 warm triangles respectively. The 2.75 boundary example added 184. Turning the treatment off reproduced all four retested original views exactly. Village, Luohu 1988 and the isolated loading lane remained pixel-identical.

## What the renderer has

Run `node scripts/campaign-3d/court-inventory.mjs` from the repository root. The JSON includes cell coordinates, building IDs, accepted doors, roof counts, protected cells and trial IDs. The script loads seed 1, visits all zones with a five-cell margin, resolves the architecture and asks C1 for actual clearances. No camera culling. The totals describe saved gameplay across Area 7, not a reconstruction of 园岭新村 Yuanling New Village.

The [two sourced claims](../../data/evidence/claims/phase2_1984_1992_3d_and_narrative.yaml) `phase2.district.yuanling.connected_walkways` and `phase2.district.yuanling.estate_scale` disagree on 112 versus 120 multi-storey blocks. The former describes 4–7 storeys and covered connections. Neither locates those connections between these game plots. Do not fit the simulation to either total or assign a historical name to an individual court. The proposed colours and dimensions are artistic choices.

| Save | Finished court buildings | Full / partial courts | Adjacent pairs | Outward paths | 4–7 floors | With heads in that range | Roof trial buildings |
|---|---:|---:|---:|---:|---:|---:|---:|
| Jan 1979 | 0 | 0 / 0 | 0 | 0 | 0 | 0 | 0 |
| Jan 1984 | 14 | 3 / 1 | 4 | 0 | 6 | 4 | 4 |
| Oct 1987 | 60 | 10 / 7 | 15 | 0 | 28 | 23 | 21 |
| Jan 1988 | 60 | 11 / 6 | 16 | 0 | 30 | 25 | 23 |
| Jan 1992 | 121 | 22 / 12 | 40 | 0 | 62 | 52 | 47 |

- All finished local courts use flat roofs on low-rise fabric. No dense blocks. Every completed building had an accepted inward door. A full group has four buildings. Partial groups have two or three. There were no lone or rejected multi-building cells. In October 1987 the separate construction count was 21 frames and eight yards.
- Every local variant uses a stair bay every three window bays. None of the 242 end faces in January 1992 met the shader's solid-end rule. This tells us how the game draws a wall. It does not demonstrate an entrance or a usable landing.
- The renderer classifies ordinary residential plots as `planned_row` too. In October 1987 only 88 of 205 such buildings actually used a linear row layout. In January 1992 it was 138 of 615. Leave this broader family alone.
- The path test counts C1 paving reaching within 0.1 m of the 100 m cell edge. Even this permissive screen found no outward openings across the five checkpoints. Adjacency alone cannot justify a walk over another building, a lawn or an unserved gap. An investigation of covered walks within the existing courtyard would need its own clearance, headroom, door and evidence review.

## Matched views

- **Sage [356,374]** and **cream [366,366]** in October 1987 each have four buildings with two existing stair heads per building. Compare four and five floors respectively. IDs begin `zone:3:348550:court:` and `zone:25:341112:court:`.
- **[370,366]** gains a fourth building between January 1988 and January 1992. Both camera positions are identical. Compare each date against its own control. The entrance network and stage of neighbouring construction differ across dates.
- **[355,373]** centres on a two-storey group. The wider camera includes eligible neighbours. **[355,372]** has six floors and is protected by the clinic from October 1987. The early fixture precedes that exclusion. A whole-screen negative control needs a camera clear of all eligible neighbours.

## Initial trials before promotion

1. `--court-trial` changes stair heads from 3.2 × 3.6 × 2.4 m to 4.8 × 3.8 × 2.05 m using the existing trim colour. A deeper 4.2 m piece would break the 1 m edge clearance on a 10.98 m deep roof once the detailed cap's lip is included. Preserve empty roofs, tanks, centre lines, piece count, door decisions, original detail thresholds and the two-storey controls.
2. `--court-bays` isolates the existing vertical stair windows on the two long faces with stronger filtered shadow. The original capture server used a negative podium value only for this diagnostic on buildings with no podium. It leaves roofs, end walls and window openings alone. This is a middle-distance material study, restricted to four cameras. The production implementation above supersedes that diagnostic and removes its shader marker.

| Day image at 2.1 px/m | Roof trial pixels changed | Stair bay pixels changed |
|---|---:|---:|
| Sage | 1,831 | 2,915 |
| Cream | 3,201 | 5,433 |
| Partial | 2,668 | 5,504 |
| Complete | 6,402 | 10,166 |

Each capture has 921,600 pixels. Counts include shadows and neighbouring buildings. They indicate the extent of a change, not its quality. The original small difference in the sage court was especially hard to see without toggling. The repeated dark bands are clearer on cream, although they risk making the front too regular. Keep the existing muted palette.

Windows Chrome on AMD Radeon D3D11, 1280 × 720 DPR 1, reduced motion. The 18 paired Day views of the roof trial preserved every ground-role image, pick, triangle count, draw count, shader count, memory count and horizon count checked. Village, Luohu 1988 and the isolated loading lane were pixel-identical. The four Day bay comparisons had the same resource and ground results. Both studies were also captured in fixed Evening and Rain. The roof trial covered both sides of 1.50 and 2.75 px/m. The isolated shader study has no close-up path.

The roof trial's Rain tour passed picking and inspection at all 13 stops with zero changed return pixels. Luohu 1984 missed the 3,500 ms cold limit at 4,295 ms during concurrent testing. Its isolated repeat passed at 2,942 ms. Do not interpret the concurrent captures as performance benchmarks.

## Reproduction

Use fresh names on repeat. The [runner](README.md) exits 1 when a comparison detects changed images. Check the differences, picks and misses separately.

```sh
node scripts/campaign-3d/court-inventory.mjs
python scripts/campaign-3d/run.py courts-control --no-court-bays --hardware --presentation city --fresh-state --surfaces --only courts-ordinary shared-courts court-clinic court-sage court-sage-close court-cream court-cream-close court-partial court-complete court-149 court-150 court-151 court-274 court-275 court-276 luohu-1988 village loading-alone
python scripts/campaign-3d/run.py courts-roof --no-court-bays --hardware --presentation city --fresh-state --surfaces --court-trial --compare courts-control --only courts-ordinary shared-courts court-clinic court-sage court-sage-close court-cream court-cream-close court-partial court-complete court-149 court-150 court-151 court-274 court-275 court-276 luohu-1988 village loading-alone
python scripts/campaign-3d/run.py courts-bays --hardware --presentation city --fresh-state --surfaces --court-bays --compare courts-control --only court-sage court-cream court-partial court-complete court-cream-close court-sage-close court-274 court-275 court-276
python scripts/campaign-3d/run.py courts-tour --hardware --tour --strict --surfaces --daylight rain
```
