// Read-only planning sheet. Cache geometry per game state, not per pointer event.
import { deadEnds } from './entrances.js';
import { currentJoins, roadPieces } from './road-geometry.js';
import { crossings, railLine, railPhase, rise } from './railway.js';
import { apartOf, gatewayOpen, openingProtectedCells, roadClasses, cellsOfRuns, parkCells, expandPath, landCoverAt, isFormable, zoneFrontage } from '@sz/sim-core';
import { parse } from 'yaml';
import { PLAN_USE_COLOR, isBuildable, constraintContext, areaAt, siteName, SHORT_AREA } from './views.js';
import { villageOrderScene } from './campaign-village-orders.js';
import { deriveLiveCity } from './live-city.js';
import { corners, landmarkSites } from './landmark-sites.js';
import { overlap } from './places.js';
import { reaches } from './campaign-river.js';
import { worldToPlan } from '@sz/spatial';
import { cityAround, fieldsIdle } from './town-ground.js';
import { clearedRoofs, developedCells, drawnJoins, heldRoads, inTraced, marketMouths, marketStreets, nearLanes, oldHouses, onMainStreet, settlementRings, villageClearance, yardOf } from './old-town.js';
import { readBundled } from './load.js';
import xu from './xu.json';
import geo from './terrain.json';
import { landNow } from './land-now.js';
// Futian, Shahe and the west (new-land.md): the area's id and its label's cell, clear of the shore and the villages.
const WEST_LABELS = [[10, 318, 372], [11, 240, 374], [12, 172, 418]];
const CARD_LABELS = [[8, 180, 436], [9, 186, 368]];   // the wide view already names Shekou and Nantou by their sites
const WEST_FROM = 8;   // Shekou and every area after it lie west of Shangbu
// Neighbouring traces reach well beyond the market, including Hubei in a close view.
const traceReach = 1 + Math.ceil(Math.max(...settlementRings.flat().map(([x, y]) => Math.max(Math.abs(x - 388), Math.abs(y - 375)))));
const tr = (en, cn) => document.documentElement.lang.startsWith('zh') ? cn : en;
export function prepareAtlas(scene, slice, modern) {
    const s = scene.state, W = s.grid.width, lc = landNow(s, slice);
    const routes = slice.startNetwork.routes;
    const cell = c => [c % W + .5, Math.floor(c / W) + .5];
    const oldCore = openingProtectedCells(slice.tick.landmarks);
    const actualClass = roadClasses(s, slice.startNetwork), road = new Set(actualClass.keys());
    const areas = s.areas.filter(a => a.access === 'playable'), owners = new Map(), all = [];
    for (const a of areas)
        for (const c of a.cells) {
            all.push(c);
            owners.set(c, a.id);
        }
    const projections = JSON.parse(readBundled('data/starts/slice_site_cells.json')).placements;
    const west = parse(readBundled('content/slice/sites_1979.yaml')).filter(a => a.in_start_state === 'card_only' && projections[a.id]).map(a => ({ ...a, ...projections[a.id] }));
    const protectedCell = c => oldCore.has(c);
    const cover = c => landCoverAt(lc, c), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const river = reaches.map(r => ({ width: r.half / 50, pts: r.line.map(p => worldToPlan(p, 100)) }));
    const ink = '#382c22', red = '#ac3021', blue = '#245592', paper = '#f8efd8', water = '#afc6b1', bank = '#648776';
    function path(pts, closed = true) {
        const p = new Path2D();
        p.moveTo(...pts[0]);
        for (let i = 1; i < pts.length; i++)
            p.lineTo(...pts[i]);
        if (closed)
            p.closePath();
        return p;
    }
    function joined(list, closed = true) { let p = new Path2D(); for (let a of list)
        p.addPath(path(a, closed)); return p; }
    function fill(g, p, c) { g.fillStyle = c; g.fill(p, 'evenodd'); }
    function line(g, pts, col, width, dash = []) { stroke(g, path(pts, false), col, width, dash); }
    function stroke(g, p, col, width, dash = []) { g.strokeStyle = col; g.lineWidth = width; g.setLineDash(dash); g.stroke(p); g.setLineDash([]); }
    const hills = [50, 125, 250, 400].map(k => joined(geo.hills.filter(a => a[0] === k).map(a => a[1])));
    const contours = [false, true].map(b => joined(geo.contours.filter(a => (a[0] % 200 === 0) === b).map(a => a[1]), false));
    const localWater = joined(geo.water.filter(r => !r.every(([x, y]) => x > 362 && x < 383 && y > 386 && y < 401))), outline = path(xu.ring), theatre = path(xu.theatre), passages = joined(xu.lanes), axes = joined(marketStreets, false), mouths = joined(marketMouths), cleared = clearedRoofs(slice);
    const beyond = new Path2D();
    beyond.rect(0, 0, W, s.grid.height);
    beyond.addPath(outline);
    beyond.addPath(theatre);
    // A dated building in the old town takes the roofs on its plot, as it does in 3D.
    const newcomers = landmarkSites(s, slice).filter(l => l.plot), taken = newcomers.map(l => l.plot.map(p => worldToPlan(p, 100)));
    const roofs = xu.roofs.flatMap(([x, y, a, w, d, role, floors], i) => {
        if (cleared.has(i) || taken.some(p => overlap(corners([-w / 2, -d / 2, w / 2, d / 2], -a, [x, y]), p))) return [];
        let c = Math.cos(a), s = Math.sin(a);
        const pt = (u, v) => [x + c * w * u - s * d * v, y + s * w * u + c * d * v];
        return { p: path([pt(-.5, -.5), pt(.5, -.5), pt(.5, .5), pt(-.5, .5)]), ridge: path([pt(-.5, 0), pt(.5, 0)], false), shade: path([pt(-.5, -.5), pt(.5, -.5), pt(.5, 0), pt(-.5, 0)]), role, arcade: path([pt(-.48, .4), pt(.48, .4)], false), color: ['#664f3f', '#604837', '#574236', '#745340', '#644537', '#664b3c', '#765c47'][i % 7] };
    });
    const newcomerWalls = joined(newcomers.map(l => corners([-l.size.width / 2, -l.size.depth / 2, l.size.width / 2, l.size.depth / 2], l.yaw, l.centre).map(p => worldToPlan(p, 100))));
    // The settlements beside the market, in the same print as its roofs. One path per tint keeps panning light.
    const nearGround = new Path2D(), nearRoofs = new Map(), nearShade = new Path2D(), nearEdge = new Path2D();
    // Keep the village underlay until work starts. Order overlays below still use the complete plan.
    const fabric = villageOrderScene(scene, slice);
    const villageGone = villageClearance(fabric);
    for (const h of oldHouses(fabric, slice, undefined, true, villageGone)) {
        if (h.market) continue;
        const c = Math.cos(h.yaw), n = Math.sin(h.yaw), w = h.width / 200, d = h.depth / 200;
        const pt = (u, v) => [h.plan[0] + c * w * u - n * d * v, h.plan[1] + n * w * u + c * d * v];
        const colour = ['#7a604c', '#735845', '#6a5141', '#86634e', '#775444', '#785b49', '#876b54'][h.palette];
        if (!nearRoofs.has(colour)) nearRoofs.set(colour, new Path2D());
        const roof = path([pt(-1, -1), pt(1, -1), pt(1, 1), pt(-1, 1)]);
        nearRoofs.get(colour).addPath(roof);
        nearEdge.addPath(roof);
        nearGround.addPath(path(yardOf(h)));
        nearShade.addPath(path([pt(-1, -1), pt(1, -1), pt(1, 0), pt(-1, 0)]));
    }
    const nearPaths = [.017, .011].map(half => joined(nearLanes.filter(l => l.half < .015 === half < .015).map(l => l.points), false));
    const roofTints = new Map();
    for (const r of roofs) {
        if (!roofTints.has(r.color)) roofTints.set(r.color, new Path2D());
        roofTints.get(r.color).addPath(r.p);
    }
    function edge(cells, same) {
        let p = new Path2D();
        for (let c of cells) {
            let [x, y] = cell(c);
            x -= .5;
            y -= .5;
            for (let [n, u, v, r, q] of [[-1, 0, 0, 0, 1], [1, 1, 0, 1, 1], [W, 0, 1, 1, 1], [-W, 0, 0, 1, 0]])
                if (!same(c, c + n)) {
                    p.moveTo(x + u, y + v);
                    p.lineTo(x + r, y + q);
                }
        }
        return p;
    }
    const adjacent = zoneFrontage(constraintContext(s, slice).spatial.roads, all, 1);
    const out = edge(all, (_, n) => owners.has(n)), inside = edge(all, (c, n) => !owners.has(n) || owners.get(c) <= owners.get(n));
    const formed = new Set(cellsOfRuns(s.servicedLand, s.grid));
    const developed = developedCells(s), parks = parkCells(s);
    const remaining = cleared => {
        const p = new Path2D();
        p.rect(0, 0, W, s.grid.height);
        for (const c of cleared) p.rect(c % W, Math.floor(c / W), 1, 1);
        return p;
    };
    const openingFabric = remaining(developed), villageFabric = remaining(villageGone);
    const working = new Set(s.cellWorks.filter(w => w.stage !== 'serviced').map(w => w.cell));
    const built = all.filter(c => {
        const kind = cover(c);
        if (road.has(c) || !['town', 'village', 'transport_yard'].includes(kind) || inTraced(cell(c))) return false;
        return kind === 'transport_yard' ? !working.has(c) && !developed.has(c) : !villageGone.has(c);
    });
    const rectPath = (cells) => { const p = new Path2D(); for (let c of cells)
        p.rect(c % W, Math.floor(c / W), 1, 1); return p; };
    const region = rectPath(all), districts = areas.map(a => rectPath(a.cells)), farms = rectPath(all.filter(c => cover(c) === 'lowland_farm' && !developed.has(c)));
    // Field strips stop where the city has closed in or the fields lie idle. The Land layer still marks the farmland.
    const around = cityAround(s), idle = fieldsIdle(s, slice), fields = rectPath(all.filter(c => cover(c) === 'lowland_farm' && !developed.has(c) && around(c) < .5 && idle(c) < .5));
    const notAllowed = rectPath(all.filter(c => !isBuildable(slice, c, s) || !isFormable(lc, c))), fixed = rectPath(new Set(oldCore));
    const wetNow = rectPath(all.filter(c => cover(c) === 'water')), dryNow = rectPath(all.filter(c => cover(c) !== 'water'));
    const backdrop = new Path2D();
    backdrop.rect(-W, -W, 3 * W, 3 * W);
    backdrop.addPath(region);
    const tones = ['#bcb481', '#baa46e', '#c0b580', '#ccd09f', '#aaa56c'];
    const shade = (a, b) => (((Math.imul(a + 37, 2654435761) ^ Math.imul(b, 1597334677)) >>> 0) % 97) / 97;
    const plots = new Map();
    function neighborhood(c) {
        const x = c % W, y = Math.floor(c / W), a = Math.floor(x / 25), b = Math.floor(y / 25), id = b * 100 + a;
        if (!plots.has(id)) {
            let map = new Map(), city = deriveLiveCity(fabric, slice, [25 * a + 12, 25 * b + 12]);
            map.entrances = city.entrances;
            // On the sheet a landmark is its footprint, turned to its road.
            const named = city.landmarks.filter(l => l.size).map(l => ({ cell: l.cell, id: `landmark:${l.id}`, centre: l.centre, yaw: -l.yaw,
                width: l.size.width, depth: l.size.depth, height: l.size.height, palette: 2, stage: 'settled', roof: 'terrace', form: 'block' }));
            for (let plot of [...city.plots, ...named]) {
                if (!map.has(plot.cell))
                    map.set(plot.cell, []);
                map.get(plot.cell).push(plot);
            }
            plots.set(id, map);
        }
        return plots.get(id).get(c) || [];
    }
    // Village entrances (city-building.md). Worked out only for the road ends in view, and only when the buildings are drawn.
    let deadCells;
    const doors = new Map();
    function entrancesIn(left, top, right, bot) {
        deadCells ||= [...deadEnds(scene, slice, all).keys()];
        const found = [];
        for (const c of deadCells) {
            const x = c % W, y = Math.floor(c / W);
            if (x < left - 3 || x > right + 3 || y < top - 3 || y > bot + 3) continue;
            if (!doors.has(c)) {
                neighborhood(c);
                // The shared block can't see far enough past its own edge.
                const inside = [x % 25, y % 25].every(v => v > 2 && v < 22);
                const list = inside ? plots.get(Math.floor(y / 25) * 100 + Math.floor(x / 25)).entrances : deriveLiveCity(fabric, slice, [x, y]).entrances;
                const e = list.find(e => e.cell === c), plan = p => worldToPlan(p, 100);
                doors.set(c, e && { street: path(e.path.map(plan), false), court: path(e.court.map(plan)), gate: e.gate && [plan(e.path[0]), e.along] });
            }
            if (doors.get(c)) found.push(doors.get(c));
        }
        return found;
    }
    function curve(pts) {
        let p = new Path2D(), points = pts.filter(([x, y], i) => !i || i === pts.length - 1 || (x - pts[i - 1][0]) * (pts[i + 1][1] - y) !== (y - pts[i - 1][1]) * (pts[i + 1][0] - x));
        p.moveTo(...points[0]);
        for (let i = 1; i < points.length - 1; i++) {
            let [x, y] = points[i], a = points[i - 1], b = points[i + 1];
            let f = (q) => { let dx = q[0] - x, dy = q[1] - y, t = Math.min(.42 / Math.hypot(dx, dy), .48); return [x + t * dx, y + t * dy]; };
            p.lineTo(...f(a));
            p.quadraticCurveTo(x, y, ...f(b));
        }
        p.lineTo(...points.at(-1));
        return p;
    }
    const rank = k => ['track', 'street', 'avenue'].indexOf(k);
    const openingStreets = new Set(routes.filter(r => r.kind === 'road').flatMap(r => r.cells));
    const roadStyle = c => actualClass.get(c) === 'street' && openingStreets.has(c) && !s.roadClass?.street?.includes(c) ? 'inherited' : actualClass.get(c) || 'street';
    // Strokes in 100 m map coordinates. Metres are visual width caps only.
    const roadWeight = {
        track: { metres: 7, min: 1.45, max: 4, single: true },
        inherited: { metres: 15, min: 3.3, max: 10 },
        street: { metres: 19, min: 3.9, max: 13 },
        avenue: { metres: 32, min: 6.6, max: 21, median: true }
    };
    function roadPaths(pieces) {
        const paths = new Map();
        for (const piece of pieces) {
            if (!paths.has(piece.kind))
                paths.set(piece.kind, new Path2D());
            const p = paths.get(piece.kind);
            for (const line of piece.lines) {
                p.moveTo(...line[0]);
                if (line.length === 4)
                    p.bezierCurveTo(...line[1], ...line[2], ...line[3]);
                else
                    p.lineTo(...line[1]);
            }
        }
        return paths;
    }
    const held = heldRoads(scene), streetLinks = drawnJoins(currentJoins(road, W, apartOf(s)), held);
    const roadPrint = roadPaths(roadPieces(streetLinks, W, roadStyle, 0, undefined, scene.bridges));
    /** A plan's ink, made once for each plan shown. A block outside the playable areas prints faint; the 1984 map leaves it out. */
    const planInks = new Map();
    function planInk(plan) {
        if (planInks.has(plan.zones)) return planInks.get(plan.zones);
        const target = plan.zones.some(a => a.basis), roads = new Map();
        const zones = plan.zones.map(a => {
            const cells = target ? a.cells : a.cells.filter(c => owners.has(c)), set = new Set(cells);
            return { ...a, path: rectPath(cells), outline: edge(cells, (_, n) => set.has(n)), faint: !cells.some(c => owners.has(c)) };
        });
        for (const r of plan.roads)
            for (const c of expandPath(s, r.points.map(([x, y]) => [x - .5, y - .5])))
                if (rank(r.class) > rank(roads.get(c)))
                    roads.set(c, r.class);
        const ink = { target, zones, roads: roadPaths(roadPieces(currentJoins(new Set(roads.keys()), W), W, c => roads.get(c))) };
        planInks.set(plan.zones, ink);
        return ink;
    }
    // The railway (railway.md): one track, then two; the raised stretch has a drawn edge; both ends fade out past the map.
    const rail = railLine(slice), railNow = railPhase(s), railRows = crossings(slice, road), [railFrom, railTo] = rail.known;
    const railPath = (from, to) => { const p = new Path2D(); for (let i = from; i <= to; i++) p.lineTo(...rail.points[i]); return p; };
    const railPrint = railPath(railFrom, railTo), railEnds = [];
    for (const [from, to, near] of [[0, railFrom, 1], [railTo, rail.points.length - 1, 0]])
        for (let i = from; i < to; i++)
            railEnds.push({ path: railPath(i, i + 1), fade: near ? (i + 1 - from) / (to - from) : 1 - (i - from) / (to - from) });
    const railRise = railNow.works ? rise(railRows) : null, viaduct = new Path2D(), gates = new Path2D();
    for (const [a, b] of railRise?.spans ?? [])
        rail.points.filter(p => p[1] >= a && p[1] <= b).forEach((p, i) => i ? viaduct.lineTo(...p) : viaduct.moveTo(...p));
    for (const r of railRows)
        if (!railNow.open || railRise.lift(r) < .5) {
            const [x] = rail.points.find(p => p[1] >= r);
            for (const q of [-1, 1]) { gates.moveTo(x - .22, r - .22 * q); gates.lineTo(x + .22, r + .22 * q); }
        }
    const bridgeBars = new Path2D();
    for (const c of scene.bridges) {
        const [x, y] = cell(c), vertical = streetLinks.get(c)?.some(n => Math.abs(n - c) === W);
        for (const side of [-1, 1]) {
            const d = side * .36;
            if (vertical) {
                bridgeBars.moveTo(x - .26, y + d);
                bridgeBars.lineTo(x + .26, y + d);
            }
            else {
                bridgeBars.moveTo(x + d, y - .26);
                bridgeBars.lineTo(x + d, y + .26);
            }
        }
    }
    // Preserve the traced lanes on untouched parcels. New works that take a
    // sliver of the old-town outline get their road strip drawn over that area.
    const reclaimed = [...developed].filter(c => { const [x, y] = cell(c); return x >= 384 && x < 393 && y >= 371 && y < 380; });
    // Opening roads that clip the outline are drawn whole. Only a street's own line stays hidden there.
    for (const c of road) { const [x, y] = cell(c); if (!held.has(c) && !onMainStreet(c) && !developed.has(c) && x >= 384 && x < 393 && y >= 371 && y < 380) reclaimed.push(c); }
    const reclaimedMask = rectPath(reclaimed);
    const tracedMask = new Path2D();
    tracedMask.addPath(outline);
    tracedMask.addPath(theatre);
    function printRoads(g, paths, scale, wide, pen, net = false) {
        const px = 1 / scale;
        const specs = [];
        for (const [kind, spec] of Object.entries(roadWeight)) {
            const path = paths.get(kind);
            if (!path)
                continue;
            // Use one size for the same class across all inks. Sparse sheets keep
            // a minimum print size. Dense sheets expose the narrow intervening lots.
            const min = spec.min * (modern ? .62 : 1) * (wide ? .59 : 1);
            const width = clamp(scale * spec.metres / 100, min, spec.max) * px;
            const color = pen || (spec.single ? '#82552a' : '#513f31');
            const inner = pen ? '#fff6dc' : kind === 'inherited' ? (net ? '#eed58b' : '#d2c4ad') : (modern ? '#e7d7b5' : '#fff8dc');
            specs.push({ path, width, color, inner, spec });
        }
        const edge = clamp(scale * .025, wide ? .46 : modern ? .65 : .9, 1.55) * px;
        for (const r of specs)
            stroke(g, r.path, r.color, r.width);
        for (const r of specs)
            if (!r.spec.single)
                stroke(g, r.path, r.inner, Math.max(r.width * .48, r.width - 2 * edge));
        for (const r of specs)
            if (r.spec.median)
                stroke(g, r.path, r.color, Math.min(r.width * .22, edge * 1.15));
    }
    function drawRoads(g, scale, wide, survey, net) {
        function paint() {
            printRoads(g, roadPrint, scale, wide, null, net);
            if (!wide && scene.bridges.size)
                stroke(g, bridgeBars, '#4a3629', 1.55 / scale);
        }
        if (survey)
            paint();
        else {
            g.save();
            g.clip(beyond, 'evenodd');
            paint();
            g.restore();
            if (reclaimed.length) {
                g.save();
                g.clip(tracedMask);
                g.clip(reclaimedMask);
                paint();
                g.restore();
            }
        }
        // Only the railway gets sleepers. At small scale use a plain hairline.
        g.save();
        g.lineCap = 'butt';
        const px = 1 / scale, two = railNow.open && !wide;
        if (railNow.works) {
            stroke(g, viaduct, ink, (wide ? 4.4 : 13) * px, railNow.open ? [] : [4 * px, 3 * px]);
            stroke(g, viaduct, '#f7f0db', (wide ? 3 : 10.4) * px);
        }
        const print = path => {
            stroke(g, path, '#f7f0db', (wide ? 2.5 : two ? 8 : 4.7) * px);
            stroke(g, path, ink, (wide ? railNow.open ? 1.6 : 1.1 : two ? 5.4 : 1.8) * px);
            if (two)
                stroke(g, path, '#f7f0db', 2.4 * px);
            if (!wide)
                stroke(g, path, ink, (two ? 8.4 : 6.6) * px, [1.35 * px, 5 * px]);
        };
        print(railPrint);
        for (const { path, fade } of railEnds) {
            g.globalAlpha = .7 * fade;
            print(path);
        }
        g.globalAlpha = 1;
        if (!wide) {
            stroke(g, gates, '#f7f0db', 4.2 * px);
            stroke(g, gates, '#a63424', 2 * px);
        }
        g.restore();
    }
    const wetCells = new Set(all.filter(c => ['water', 'pond'].includes(cover(c))));
    const fixedEdge = edge(oldCore, (_, d) => oldCore.has(d));
    const filled = new Set(s.filled), filledGround = rectPath(filled), filledShore = edge(filled, (_, d) => !wetCells.has(d));   // land-reclamation.md
    const waterMark = rectPath(wetCells), waterEdge = edge(wetCells, (_, d) => wetCells.has(d));
    const liveUse = { industrial: '#966341', commercial: '#856178', residential: '#c08c2f', reserve: '#96935d', park: '#657f3f' };
    const liveZones = s.zones.map(q => {
        const cells = cellsOfRuns(q.runs, s.grid), own = new Set(cells);
        return { colour: liveUse[q.use] || '#947343', all: rectPath(cells), served: rectPath(cells.filter(c => formed.has(c) || q.protected || (q.use === 'park' && parks.has(c)))), boundary: edge(cells, (_, d) => own.has(d)) };
    });
    const underway = new Set([...working, ...scene.building.map(a => a.cell), ...scene.structures.filter(a => !a.built).map(a => a.cell)]);
    const progressPath = rectPath(underway), progressEdge = edge(underway, (_, d) => underway.has(d));
    const formedPath = rectPath(formed);
    const channels = river.map((r, i) => {
        const [first, ...tail] = r.pts, p = new Path2D();
        p.moveTo(...first);
        for (let j = 0; j < tail.length - 1; j++) {
            const [x, y] = tail[j], [a, b] = tail[j + 1];
            p.quadraticCurveTo(x, y, (x + a) / 2, (y + b) / 2);
        }
        p.lineTo(...tail.at(-1));
        return { ...r, p };
    });
    const grain = document.createElement('canvas');
    grain.width = grain.height = 190;
    let grainCtx = grain.getContext('2d'), noise = grainCtx.createImageData(190, 190);
    for (let i = 0; i < noise.data.length; i += 4)
        noise.data.set([91, 61, 24, Math.floor(19 * shade(i >>> 2, (i / 760) | 0))], i);
    grainCtx.putImageData(noise, 0, 0);
    function hatch(g, p, col, pixel, spacing = 6) {
        g.save();
        g.clip(p);
        let a = g.getTransform(), width = g.canvas.width, height = g.canvas.height;
        g.resetTransform();
        let gap = spacing * a.a * pixel;
        g.beginPath();
        for (let i = -height; i < width; i += gap) {
            g.moveTo(i, 0);
            g.lineTo(i + height, height);
        }
        g.strokeStyle = col;
        g.lineWidth = .95 * pixel * a.a;
        g.stroke();
        g.restore();
    }
    return function drawMap(g, width, height, scale, u, v, layer, plan, grid, selected, overlay, beforeLabels) {
        const px = 1 / scale, subject = layer, compare = plan && planInk(plan), net = subject === 'net', land = subject === 'land', dist = subject === 'area', survey = grid || net || land, wide = scale < 4.4, close = scale > 33;
        const pos = ([x, y]) => [(x - u) * scale + width / 2, (y - v) * scale + height / 2];
        const left = u - width * px / 2, top = v - height * px / 2, right = u + width * px / 2, bot = v + height * px / 2;
        const visible = (x, y, margin = 1) => x >= left - margin && x <= right + margin && y >= top - margin && y <= bot + margin;
        g.save();
        g.fillStyle = '#f4edd6';
        g.fillRect(0, 0, width, height);
        g.fillStyle = g.createPattern(grain, 'repeat');
        g.fillRect(0, 0, width, height);
        g.translate(width / 2, height / 2);
        g.scale(scale, scale);
        g.translate(-u, -v);
        g.lineJoin = 'round';
        g.lineCap = 'round';
        if (wide && scale < 1.6) {
            g.save();
            g.beginPath();
            g.rect(0, 0, W, s.grid.height);
            g.clip();
        }
        g.globalAlpha = compare ? .45 : survey || dist ? .64 : 1;
        for (let i = 0; i < 4; i++)
            fill(g, hills[i], ['#9d9d6038', '#89905447', '#71804955', '#61734955'][i]);
        {
            stroke(g, contours[0], wide ? '#87744028' : '#92733e55', .65 * px);
            stroke(g, contours[1], '#886b3c83', .82 * px);
        }
        if (!wide) {
            g.save();
            g.clip(fields);
            // Group field parcels into broad, lightly tilted strips, independent of the cell grid.
            g.translate(380, 372);
            g.rotate(-.108);
            for (let j = -39; j <= 38; j++) {
                let x = -200 + shade(j, 37) * 4, y = j * 3.5;
                while (x < 200) {
                    const k = shade(Math.round(x * 7), j), a = 3 + k * 5.6;
                    g.fillStyle = tones[Math.floor(k * 5)] + '24';
                    g.fillRect(x, y, a, 3.5);
                    if (scale > 7) {
                        g.strokeStyle = '#99844529';
                        g.lineWidth = .68 * px;
                        g.strokeRect(x, y, a, 3.5);
                    }
                    if (scale > 23)
                        for (let r = 1; r < 4; r++)
                            line(g, [[x + .05, y + .875 * r], [x + a - .05, y + .875 * r]], '#756a3115', .64 * px);
                    x += a;
                }
            }
            g.restore();
        }
        if (!wide) {
            g.save();
            g.globalAlpha = clamp((13 - scale) / 7, .08, .51);
            fill(g, backdrop, '#746853');
            g.restore();
        }
        {
            if (dist && !overlay)
                districts.forEach((p, i) => fill(g, p, ['#c89868', '#ab9663', '#c7b069', '#bfa586', '#a3ad73', '#9b9f85', '#bc8967'][i] + '95'));
            if (land && !overlay) {
                fill(g, region, '#879a5978');
                fill(g, farms, '#edc060b8');
                fill(g, notAllowed, '#92827092');
                fill(g, formedPath, '#71644a');
            }
            if (net && !overlay)
                for (let c of adjacent.keys()) {
                    let [x, y] = cell(c);
                    if (!visible(x, y))
                        continue;
                    g.fillStyle = '#af92399c';
                    g.fillRect(x - .48, y - .48, .96, .96);
                }
            stroke(g, out, '#8a392eaa', 1.1 * px);
            if (dist)
                stroke(g, inside, '#6f5039', 1.25 * px);
        }
        if (overlay) {
            g.save();
            g.globalAlpha = compare ? .42 : .86;
            g.imageSmoothingEnabled = false;
            g.drawImage(overlay, 0, 0);
            g.restore();
        }
        // Use one shoreline at every scale. Where the river trace resolves the
        // lowland floodplain, omit the overlapping Landsat swath at every zoom.
        g.save();
        g.globalAlpha = compare ? .72 : grid || land ? .77 : 1;
        fill(g, localWater, water);
        stroke(g, localWater, bank, .82 * px);
        if (modern) {                            // the coast has moved: land over the old shallows, water where it is now
            g.save();
            g.clip(localWater);
            fill(g, dryNow, paper);
            g.restore();
            fill(g, wetNow, water);
        }
        for (let [color, extra] of [[bank, 1.35], [water, 0]])
            for (let [ri, r] of channels.entries()) {
                let grad = g.createLinearGradient(...r.pts[0], ...r.pts.at(-1));
                grad.addColorStop(0, color + (ri === 2 ? 'ff' : '00'));
                grad.addColorStop(.12, color);
                grad.addColorStop(.88, color);
                grad.addColorStop(1, color + (ri === 2 ? '00' : 'ff'));
                stroke(g, r.p, grad, Math.max(1.15 * px, r.width) + extra * px);
            }
        if (filled.size) {                       // new land covers the old water, with a bank where it meets the rest
            fill(g, filledGround, paper);
            stroke(g, filledShore, bank, .82 * px);
        }
        for (let c of wetCells) {
            if (cover(c) !== 'pond')
                continue;
            let x = c % W, y = Math.floor(c / W);
            if (!visible(x, y))
                continue;
            g.fillStyle = water;
            g.beginPath();
            g.roundRect(x + .05, y + .05, .9, .9, .19);
            g.fill();
        }
        g.restore();
        if (!land && !net && !dist) {
            for (let q of liveZones) {
                fill(g, q.all, q.colour + '36');
                fill(g, q.served, q.colour + '85');
                stroke(g, q.boundary, q.colour, wide ? .73 * px : 1.18 * px);
            }
            if (!close)
                for (let [c, amount] of scene.floor) {
                    const [x, y] = cell(c);
                    if (!visible(x, y) || road.has(c) || !amount)
                        continue;
                    g.fillStyle = '#4f3725bb';
                    const b = .22 + .44 * Math.sqrt(Math.min(1, amount));
                    g.fillRect(x - b * .5, y - b * .5, b, b);
                }
        }
        if (wide) {
            for (let a of s.areas.filter(a => a.access !== 'playable')) {
                let p = rectPath(a.cells);
                fill(g, p, '#b8996144');
                stroke(g, edge(a.cells, ((set) => (c, n) => set.has(n))(new Set(a.cells))), '#795736', px, [4 * px, 3 * px]);
            }
        }
        g.save();
        if (!modern)
            g.clip(beyond, 'evenodd');
        if (!land) {
            if (!close) {
                for (let c of built) {
                    let x = c % W, y = Math.floor(c / W);
                    if (!visible(x, y))
                        continue;
                    let k = shade(x, y), town = cover(c) === 'town';
                    g.fillStyle = town ? '#84705b9e' : '#997b5a76';
                    if (wide) {
                        g.fillRect(x, y, 1, 1);
                        continue;
                    }
                    for (let j = 0; j < (town ? 5 : 3); j++) {
                        let a = shade(c, j), b = shade(j, c);
                        g.fillRect(x + .06 + (.6 * a), y + .04 + .72 * b, .19 + .14 * k, .125 + .10 * k);
                    }
                }
            }
            else
                for (let y = Math.max(0, Math.floor(top)); y < Math.min(s.grid.height, Math.ceil(bot)); y++)
                    for (let x = Math.max(0, Math.floor(left)); x < Math.min(W, Math.ceil(right)); x++) {
                        if (!owners.has(y * W + x))
                            continue;
                        for (let b of neighborhood(y * W + x)) {
                            const [bx, by] = worldToPlan(b.centre, 100);
                            let rw = b.width / 100, rd = b.depth / 100;
                            if (bx > 385.15 && bx < 385.88 && by > 374.75 && by < 375.54)
                                continue;
                            g.save();
                            g.translate(bx, by);
                            g.rotate(b.yaw);
                            if (b.stage === 'yard' || b.stage === 'frame') {
                                g.fillStyle = '#ce8a3136';
                                g.fillRect(-rw / 2, -rd / 2, rw, rd);
                                line(g, [[-rw / 2, -rd / 2], [rw / 2, rd / 2]], '#b4803d', .8 * px);
                            }
                            else {
                                const live = b.id.startsWith('zone:'), named = b.id.startsWith('landmark:');
                                g.fillStyle = named ? '#7d2a1f' : live ? '#6c4b36' : '#90765e';
                                g.fillRect(-rw / 2, -rd / 2, rw, rd);
                                g.fillStyle = named ? '#b0503c' : live ? '#9b795e' : '#b79a78';
                                g.fillRect(-rw / 2, -rd / 2, rw, rd / 2);
                            }
                            g.strokeStyle = '#78654a';
                            g.lineWidth = .6 * px;
                            g.strokeRect(-rw / 2, -rd / 2, rw, rd);
                            g.restore();
                        }
                    }
        }
        g.restore();
        g.globalAlpha = compare ? .55 : 1;
        if (!land && visible(388, 375, traceReach)) {
            g.save();
            if (!survey) {
                g.save();
                g.clip(villageFabric, 'evenodd');
                // The village lanes and roofs stay visible through a plan, unlike the market.
                for (const [w, a] of [[.5, '38'], [.24, '5c']])
                    stroke(g, nearGround, '#d9c5a1' + a, w * .4);
                fill(g, nearGround, wide ? '#a98f6fb0' : '#d9c5a1');
                if (!wide) {
                    if (close) nearPaths.forEach((p, i) => stroke(g, p, '#f1e4c4', i ? .02 : .034));
                    for (const [colour, p] of nearRoofs)
                        fill(g, p, colour);
                    if (close)
                        fill(g, nearShade, '#fce5b92b');
                    if (scale > 78)
                        stroke(g, nearEdge, '#4a392c', .5 * px);
                }
                g.restore();
            }
            g.clip(openingFabric, 'evenodd');
            if (!survey) {
                for (const [w, a] of [[.5, '38'], [.24, '5c']])
                    stroke(g, outline, '#d9c5a1' + a, w);
                fill(g, outline, wide ? '#5a4635' : close ? '#d9c5a1' : '#b89f7c');
                if (close) {
                    fill(g, passages, '#fffae8');
                    for (let r of roofs) {
                        fill(g, r.p, r.color);
                        fill(g, r.shade, '#fce5b92b');
                        if (scale > 78) {
                            stroke(g, r.p, '#372a21', .55 * px);
                            stroke(g, r.ridge, '#e0c29699', .68 * px);
                            if (r.role === 'frontage_main')
                                stroke(g, r.arcade, '#fff2d1', 1.2 * px, [1.5 * px, 1.8 * px]);
                        }
                    }
                }
                if (!wide && !close) {
                    g.save();
                    g.clip(outline);
                    fill(g, passages, '#decb9b9c');
                    for (const [colour, p] of roofTints)
                        fill(g, p, colour);
                    g.restore();
                }
                if (!wide) {
                    stroke(g, mouths, '#473c2d', 1.3 * px);
                    stroke(g, axes, '#473c2d', Math.max(.07, 1.8 * px) + 1.3 * px);
                    stroke(g, axes, '#fff9de', Math.max(1.9 * px, .07));
                    fill(g, mouths, '#fff9de');
                }
                fill(g, theatre, '#483529');
                fill(g, newcomerWalls, '#b0503c');
                if (close) stroke(g, newcomerWalls, '#7d2a1f', 1.2 * px);
                if (close) {
                    stroke(g, theatre, '#2c2119', 1.2 * px);
                    hatch(g, theatre, '#dbc79880', px, 5);
                }
            }
            else {
                fill(g, outline, '#73634d4d');
                stroke(g, outline, '#48342f', 1.15 * px);
            }
            g.restore();
        }
        if (close && !land) for (const e of entrancesIn(left, top, right, bot)) {
            const w = Math.max(.06, 2 * px);
            stroke(g, e.court, '#d9c5a15c', .1);
            stroke(g, e.street, '#a08a66', w + 1.4 * px);
            stroke(g, e.street, '#e6d6b2', w);
            fill(g, e.court, '#e6d6b2');
            if (e.gate) {
                const [[x, y], [u, v]] = e.gate;
                line(g, [[x + u * .1 - v * .09, y + v * .1 + u * .09], [x + u * .1 + v * .09, y + v * .1 - u * .09]], '#9c2f25', Math.max(.03, 2.4 * px));
            }
        }
        drawRoads(g, scale, wide, survey, net);
        // Open the road's rounded end onto the street that meets it.
        if (close && !land && held.size) fill(g, mouths, '#fff9de');
        g.globalAlpha = 1;
        if (compare) {
            for (let a of compare.zones) {
                if (a.basis) {
                    // most blocks of the 1987 and 1992 plans are readings: the edge says what each rests on
                    g.globalAlpha = a.faint ? .4 : 1;
                    fill(g, a.path, PLAN_USE_COLOR[a.use] + '9c');
                    if (a.stage === 'works') hatch(g, a.path, blue, px);
                    stroke(g, a.outline, blue, 1.2 * px, { later_map: [5 * px, 3 * px], guess: [1.2 * px, 3 * px] }[a.basis] ?? []);
                    g.globalAlpha = 1;
                    continue;
                }
                let colour = { commercial: '#255b99', residential: '#79a7c4', industrial: '#476baf', park: '#8bbdc0', reserve: '#aec7da', civic: '#b8c2d8', yard: '#8a9ebd' }[a.use];
                fill(g, a.path, colour + '82');
                stroke(g, a.outline, blue, 1.1 * px, a.stage === 'reference' ? [4 * px, 3 * px] : []);
                if (a.stage === 'works')
                    hatch(g, a.path, blue, px);
            }
            printRoads(g, compare.roads, scale, wide, blue);
        }
        // Live information sits above the comparison print, below drafts.
        if (land || grid) {
            fill(g, waterMark, '#85ab945a');
            if (!wide)
                hatch(g, waterMark, '#375949a0', px, 7);
            stroke(g, waterEdge, '#304f40', 1.5 * px);
            fill(g, fixed, '#6e59485d');
            hatch(g, fixed, '#56463291', px, 5);
            stroke(g, fixedEdge, '#413427', 1.25 * px);
        }
        if (underway.size) {
            fill(g, progressPath, '#ecaa3766');
            if (!wide)
                hatch(g, progressPath, '#b66b13', px, 5);
            stroke(g, progressEdge, '#ad6617', 1.1 * px);
        }
        if (grid && scale >= 8) {
            g.save();
            g.clip(region);
            g.beginPath();
            for (let x = Math.floor(left); x < right; x++) {
                g.moveTo(x, top);
                g.lineTo(x, bot);
            }
            for (let y = Math.floor(top); y < bot; y++) {
                g.moveTo(left, y);
                g.lineTo(right, y);
            }
            g.strokeStyle = scale > 20 ? '#5d4b3945' : '#5d4b3929';
            g.lineWidth = .85 * px;
            g.stroke();
            g.restore();
        }
        if (wide && scale < 1.6) {
            g.restore();
            g.lineWidth = px;
            g.strokeStyle = '#847455';
            g.strokeRect(0, 0, W, s.grid.height);
        }
        g.restore();
        beforeLabels?.();
        const used = [[width/2-60,height-120,width/2+60,height-87]];
        for (let el of document.querySelectorAll('#quarter,#rail,#chips,#stack,#flyout,#inspector,#drawer,#tutorial,#overlay > *')) {
            let b = el.getBoundingClientRect(), dy = 0;
            if (b.width)
                used.push([b.left - 4, b.top - dy - 5, b.right + 4, b.bottom - dy + 5]);
        }
        used.push([width - 60, 248, width, 308]);
        if (selected) {
            let [x, y] = pos([selected.x + .5, selected.y + .5]), r = Math.max(7, scale / 2);
            used.push([x - r - 5, y - r - 5, x + r + 5, y + r + 5]);
        }
        function label(name, pt, rank = 1, marker = '', color = ink, offset = 0) {
            if (!name || !visible(...pt, 0))
                return;
            if (width < 700 && name.zh === '深圳墟')
                name = { zh: name.zh, en: 'Shenzhenxu' };
            let [x, y] = pos(pt), font = 'bold ' + [12, 15, 19, 24][rank] + 'px SimSun,serif', latin = (rank > 1 ? 'bold ' : '600 ') + [11, 12, 13, 15][rank] + 'px Georgia,serif';
            g.font = latin;
            let half = g.measureText(name.en).width / 2 + 5;
            g.font = font;
            half = Math.max(half, g.measureText(name.zh).width / 2 + 6);
            let H = [17, 19, 22, 26][rank];
            const opts = name.zh === '赤湾' ? [[-half - 10, 0], [0, H + 16], [-half - 8, H + 4], [half + 9, H + 8]] : name.zh === '罗湖口岸' && !wide ? [[half + 11, 0], [-half - 11, 0], [half + 11, -12]] : marker || offset ? [[half + 9 + offset, 0], [-half - 9 - offset, 0], [0, -H - 9 - offset], [0, H + 9 + offset]] : [[0, 0], [0, -H], [0, H]];
            for (let [dx, dy] of opts) {
                let a = x + dx, b = y + dy;
                if (a - half < 10 || a + half > width - 10 || b < H + 8 || b > height - H - 14 || used.some(([l, t, r, d]) => a + half > l && a - half < r && b + H > t && b - H < d))
                    continue;
                used.push([a - half, b - H, a + half, b + H]);
                g.textAlign = 'center';
                g.lineJoin = 'round';
                for (let [f, txt, off] of [[font, name.zh, -1], [latin, name.en, rank > 1 ? 15 : 12]]) {
                    g.font = f;
                    g.lineWidth = 4;
                    g.strokeStyle = '#faf2dbef';
                    g.strokeText(txt, a, b + off);
                    g.fillStyle = color;
                    g.fillText(txt, a, b + off);
                }
                if (marker) {
                    g.fillStyle = ink;
                    g.lineWidth = 1.6;
                    g.strokeStyle = paper;
                    g.beginPath();
                    if (marker === 'station')
                        g.rect(x - 4.5, y - 4.5, 9, 9);
                    else if (marker === 'port') {
                        g.moveTo(x, y - 6);
                        g.lineTo(x + 6, y);
                        g.lineTo(x, y + 6);
                        g.lineTo(x - 6, y);
                        g.closePath();
                    }
                    else
                        g.arc(x, y, 3.5, 0, 7);
                    g.fill();
                    g.stroke();
                }
                return true;
            }
        }
        const site = (id) => [...slice.startSites, ...west].find(a => a.id === 'site.' + id);
        const pin = (id, rank = 1, type = 'dot') => { let a = site(id); if (a)
            label(siteName(a), [a.cell[0] + .5, a.cell[1] + .5], rank, type); };
        if (wide) {
            label(site('shenzhen_market_town').name, [388, 375], 2, '', ink, 6);
            pin('nantou_old_town', 1);
            const sk = site('shekou_fishing_harbour');
            label({ zh: '蛇口', en: 'Shekou' }, [sk.cell[0] + .5, sk.cell[1] + .5], 1, 'port');
            const chiwan = site('chiwan');
            label({ zh: chiwan.name.zh, en: 'Chiwan' }, [chiwan.cell[0] + .5, chiwan.cell[1] + .5], 1, 'dot', ink, 3);
            label(SHORT_AREA[2], [386.5, 395.5], 1, 'port');
            pin('shenzhen_reservoir', 1);
            for (let [id, x, y] of WEST_LABELS)
                label(SHORT_AREA[id], [x, y], 2);
        }
        else if (compare) {
            // the largest blocks first; a name that would cover another is left out
            for (let a of compare.target ? [...compare.zones].sort((p, q) => q.cellCount - p.cellCount) : compare.zones)
                if (scale > 14 || (compare.target ? a.cellCount * scale * scale > 2600 : [0, 4, 5, 8, 9, 10, 13, 14].includes(compare.zones.indexOf(a))))
                    label(a.name, a.label, 1, '', blue);
        }
        else if (dist) {
            for (let a of areas) {
                let x = 0, y = 0;
                for (let c of a.cells) {
                    x += cell(c)[0];
                    y += cell(c)[1];
                }
                label(SHORT_AREA[a.id] || a.name, [x / a.cells.length, y / a.cells.length], 2);
            }
        }
        else {
            if (!close)
                label(site('shenzhen_market_town').name, [388.16, 374.9], 3, '', ink, scale * 3.15);
            if (close && !survey && !modern) {
                label(xu.main[0].name, [389.15, 375.44], 1);
                label(xu.main[1].name, [388.04, 374.32], 1);
                label(site('shenzhen_theatre').name, [385.49, 374.61], 1);
                let seen = new Set(), count = 0;
                if (scale >= 82)
                    for (let a of xu.names) {
                        if (seen.has(a.name.zh) || count >= Math.floor(scale / 16))
                            continue;
                        let mid = a.points[Math.floor(a.points.length / 2)];
                        if (visible(...mid, 0) && mid[0] > 385 && mid[0] < 391.6 && mid[1] > 372.3 && mid[1] < 377.6 && label(a.name, mid, 0, '', '#4f3b2c')) {
                            seen.add(a.name.zh);
                            count++;
                        }
                    }
            }
            if (close && (survey || modern)) {
                label(site('shenzhen_market_town').name, [388.15, 373], 2);
            }
            pin('shenzhen_station', 1, 'station');
            label(SHORT_AREA[2], [386.5, 395.5], 1, 'port');
            for (let [id, x, y] of [[7, 356, 369], [5, 374, 347], [4, 410, 370], [3, 376, 382], ...WEST_LABELS, ...CARD_LABELS])
                label(SHORT_AREA[id] || areas.find(a => a.id === id).name, [x, y], 2);
            pin('wenjindu_crossing', 1, 'port');
            pin('sungang_freight', 1, 'station');
            pin('shenzhen_reservoir', 1);
            if (scale > 11 && !modern) {
                for (let id of ['shuibei', 'nigang', 'tianbei_upper', 'hubei', 'xiangxi', 'yumin', 'shenzhen_middle_school'])
                    pin(id, 0);
                for (let a of [...slice.startSites, ...west])
                    if (a.area >= WEST_FROM) label(siteName(a), [a.cell[0] + .5, a.cell[1] + .5], 0, 'dot');
            }
            if (scale > 11 && !modern)
                label(site('county_offices').name, [378.5, 376.5], 1);
        }
        // a crossing that opened after 1979 gets its name when it opens
        if (!compare) for (const g of slice.tick.gateways ?? [])
            if (g.requires && gatewayOpen(scene.state, g))
                label(g.name, [g.cell % scene.state.grid.width + .5, Math.floor(g.cell / scene.state.grid.width) + .5], 1, 'port');
        if (!compare && !wide && !modern) {
            const placed = new Set();
            for (const a of scene.zoneLabels)
                if (!placed.has(a.name.zh) && label(a.name, [a.x, a.y], 0)) placed.add(a.name.zh);
        }
        // Paper sheet, marginal ticks and a north point.
        g.save();
        g.strokeStyle = '#664b303f';
        g.lineWidth = 1;
        g.strokeRect(7.5, 7.5, width - 15, height - 15);
        for (let i = 24; i < width - 12; i += 24) {
            let l = (i % 120 === 0 ? 7 : 3);
            line(g, [[i, 8], [i, 8 + l]], '#59402966', 1);
            line(g, [[i, height - 8], [i, height - 8 - l]], '#59402966', 1);
        }
        if (width > 760) {
            g.translate(width - 30, 288);
            g.fillStyle = ink;
            g.textAlign = 'center';
            g.font = 'bold 13px Georgia';
            g.fillText('N', 0, -20);
            let p = path([[0, -16], [8, 13], [0, 7], [-8, 13]]);
            fill(g, p, paper);
            stroke(g, p, ink, 1.3);
            fill(g, path([[0, -16], [0, 7], [-8, 13]]), ink);
        }
        g.restore();
        let n = [100, 50, 20, 10, 5, 2, 1, .5, .25].find(n => n * scale < 107) || .25;
        g.save();
        g.translate(width / 2, height - 99);
        g.fillStyle = '#faf2dbcf';
        g.fillRect(-n * scale / 2 - 6, -17, n * scale + 12, 26);
        g.fillStyle = ink;
        g.font = 'bold 12px Georgia';
        g.textAlign = 'center';
        g.fillText(n >= 10 ? n / 10 + tr(' km', ' 公里') : n * 100 + tr(' m', ' 米'), 0, -4);
        for (let i = 0; i < 4; i++) {
            g.fillStyle = i % 2 ? paper : ink;
            g.fillRect((i - 2) * n * scale / 4, 1, n * scale / 4, 4);
        }
        g.restore();
    };
}
