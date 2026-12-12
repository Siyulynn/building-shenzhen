// Inferred market-town fabric in world metres; +z is south.
import {corners, type Area, type Building, type Env} from './fabric';
import {bbox, densify, footprintsOverlap, segDist, segmentMeeting, type P, type Poly} from './geom';
import {Corridors} from './network';
import {rng, type Rand} from './rng';

type Range = readonly [number, number];
export interface XuStreet {
  id: string; cls: 'main' | 'street' | 'lane'; points: P[]; half: number;
  arcade?: 'continuous' | 'fragments' | 'none';
  setback?: number;
  traced?: true;
}
export interface XuLayoutCfg {
  bay: number; rowBays: Range; rowDepth: Range; rowGap: Range; crossLaneEvery: Range;
  crossLane: number; lane: Range; southTol: number; courtyardShare: number;
  frontDepth: Range; frontBay: Range; arcadeDepth: Range; crossroadsArcadeDepth: number; crossroadsRadius: number;
  mainFloors: Range; streetFloors: Range; rowFloors: Range; setback: number; backLane: number;
  /** Main-street bearings within this many degrees share one row grid. */
  grainMerge: number;
}
export const XU_DEFAULTS: XuLayoutCfg = {
  bay: 4, rowBays: [3,10], rowDepth: [10,12], rowGap: [1,2], crossLaneEvery: [5,7],
  crossLane: 2, lane: [1.2,1.5], southTol: 15, courtyardShare: .10,
  frontDepth: [17,18], frontBay: [3.6,4.8], arcadeDepth: [2.5,3.5], crossroadsArcadeDepth:4, crossroadsRadius:30,
  mainFloors: [2,3], streetFloors: [1,2], rowFloors: [1,2], setback: .5, backLane: 1.2, grainMerge: 3,
};

type Role = NonNullable<Building['role']>;
export interface XuBuilding extends Building {
  role: Role;
  /** Recess in metres, present only on an arcaded frontage bay. */
  arcadeDepth?: number;
  /** Internal light wells, one per bay of a solid row-house footprint. */
  wells?: number;
}
type Rect = Pick<Building, 'x'|'z'|'w'|'d'|'a'>;
const uniform = (r: Rand, [lo,hi]: Range) => lo + r()*(hi-lo);
const integer = (r: Rand, [lo,hi]: Range) => lo + Math.floor(r()*(hi-lo+1));
const ring = (q: Rect) => corners(q.x,q.z,q.a,q.w,q.d);
function shifted(q: Rect, u: number, v: number, w: number, d: number): Rect {
  const c = Math.cos(q.a), s = Math.sin(q.a);
  return {x:q.x+c*u-s*v, z:q.z+s*u+c*v, a:q.a, w,d};
}

class Plots {
  private cells = new Map<number, Rect[]>();
  private visit(q: Rect, put: boolean) {
    const [l,t,r,b]=bbox(ring(q));
    for(let j=Math.floor(t/24); j<=Math.floor(b/24); j++)
      for(let i=Math.floor(l/24); i<=Math.floor(r/24); i++) {
        const key=j*100003+i, cell=this.cells.get(key);
        if (put) {
          if(cell) cell.push(q); else this.cells.set(key,[q]);
        } else if(cell?.some(p=>footprintsOverlap(p,q))) return true;
      }
    return false;
  }
  hits(q: Rect) {return this.visit(q,false);}
  add(q: Rect) {this.visit(q,true);}
}

// Exact point-in-polygon for the settlement, with the edges bucketed in 4 m z-slabs. It evaluates the same
// crossing test as `contains` in geom.ts on the same edges, so it gives identical answers; only edges that
// span the query's z are visited. The layout probes this hundreds of thousands of times per settlement.
const SLAB = 4;
function areaTest(p: Poly) {
  const [a, b, c, d] = p.box;
  const rings = p.rings.map(ring => {
    const slabs: number[][] = Array.from({length: Math.floor((d - b) / SLAB) + 1}, () => []);
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const zi = ring[i]![1], zj = ring[j]![1];
      const s0 = Math.max(0, Math.floor((Math.min(zi, zj) - b) / SLAB)), s1 = Math.min(slabs.length - 1, Math.floor((Math.max(zi, zj) - b) / SLAB));
      for (let s = s0; s <= s1; s++) slabs[s]!.push(i, j);
    }
    return {ring, slabs};
  });
  const inRing = ({ring, slabs}: (typeof rings)[number], x: number, z: number) => {
    const edges = slabs[Math.floor((z - b) / SLAB)];
    if (!edges) return false;
    let inside = false;
    for (let e = 0; e < edges.length; e += 2) {
      const [xi, zi] = ring[edges[e]!]!, [xj, zj] = ring[edges[e + 1]!]!;
      if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside;
    }
    return inside;
  };
  return (x: number, z: number) => {
    if (x < a || x > c || z < b || z > d) return false;
    if (!inRing(rings[0]!, x, z)) return false;
    for (let k = 1; k < rings.length; k++) if (inRing(rings[k]!, x, z)) return false;
    return true;
  };
}

// Remove survey vertices inside straight stretches: a new vertex must not split a terrace.
function straightRuns(points: P[]) {
  const run: P[]=[];
  for(const p of points) {
    const last=run.at(-1), prev=run.at(-2);
    if(last && p[0]===last[0] && p[1]===last[1]) continue;
    if(prev && last && segDist(...last,prev,p)<1e-7) run.pop();
    run.push(p);
  }
  return run.slice(1).map((end,i)=>({start:run[i]!, end}));
}

export const isXuLaneFrontage = (key: string) => key.includes('/xu/lane-frontage/');

export function xuLayout(area: Area, streets: XuStreet[], cfg: XuLayoutCfg, env: Env, seed: string) {
  const random=(...parts:(number|string)[])=>rng(seed,area.id,...parts);
  const buildings: XuBuilding[]=[], lanes:{id:string;ring:P[]}[]=[];
  const counts: Record<Role,number>={frontage_main:0, frontage_street:0, row:0, courtyard:0};
  let builtFootprintM2=0, gridRows=0, south=0;
  const occupied=new Plots(), buffers=new Corridors();
  const streetEdge=(s:XuStreet)=>s.half+(s.setback??cfg.setback);
  for(const s of streets) buffers.add(s.points,streetEdge(s),s.id);
  // Zero-radius boundary segments also catch a hole entirely enclosed by one bay.
  for(const edge of area.poly.rings) buffers.add([...edge,edge[0]!],0,'boundary');
  const inside=areaTest(area.poly);
  // fits() in fabric.ts with the fast area test: the same probes (corners, 3 m perimeter samples, centre).
  function fitsHere(pts: P[]) {
    const probe=[...densify([...pts.slice(0,4),pts[0]!],3),...pts.slice(4)];
    return probe.every(([x,z])=>inside(x,z) && !env.blocked(x,z));
  }
  function clear(q: Rect) {
    return inside(q.x,q.z) && !occupied.hits(q) && !buffers.hitsFootprint(q.x,q.z,q.w,q.d,q.a)
      && !env.blockedFootprint?.(q)
      && fitsHere([...ring(q),[q.x,q.z]]);
  }
  function relief(q: Rect) {
    const heights=ring(q).map(p=>env.height(...p));
    return {hi:Math.max(...heights),lo:Math.min(...heights)};
  }
  function build(q: Rect, key: string, role: Role, floors: number) {
    const front=role.startsWith('frontage');
    const {hi,lo}=relief(q), probes:P[]=[...ring(q),[q.x,q.z]];
    buildings.push({...q,key:`${area.id}/xu/${key}`,parent:area.id,role,
      arch:front?'lingnan_block':'village_row',
      floors,base:hi+.3,foot:lo-1.5,tone:random(key,'tone')(),
      masks:[...new Set(probes.flatMap(p=>env.masks(...p,'buildings')))]});
    counts[role]++;
    builtFootprintM2+=q.w*q.d;
    if(!front && !key.startsWith('lane-frontage/')) {
      gridRows++;
      if(Math.abs(q.a)<=cfg.southTol*Math.PI/180+1e-10) south++;
    }
    occupied.add(q);
    return buildings[buildings.length-1]!;
  }
  function lane(q: Rect, id: string) {
    if(q.w>0 && q.d>0 && clear(q)) {
      lanes.push({id:`${area.id}/xu/${id}`,ring:ring(q)});
      occupied.add(q);
    }
  }
  const segments=[...streets].filter(s=>s.cls!=='lane')
    .sort((p,q)=>Number(q.cls==='main')-Number(p.cls==='main') || p.id.localeCompare(q.id))
    .flatMap(street=>straightRuns(street.points).map(({start,end},i)=>{
      const dx=end[0]-start[0], dz=end[1]-start[1], a=Math.atan2(dz,dx);
      const east=Math.atan2(dz*Math.sign(dx||1),Math.abs(dx));
      const grain=Math.abs(east)<=cfg.southTol*Math.PI/180 ? east : 0;
      return {street,start,end,i,a,grain,length:Math.hypot(dx,dz)};
    }));
  const mains=segments.filter(s=>s.street.cls==='main'), crossings:P[]=[];
  mains.forEach((p,i)=>{
    for(const q of mains.slice(i+1)) if(p.street.id!==q.street.id) {
      const point=segmentMeeting(p.start,p.end,q.start,q.end);
      if(point) crossings.push(point);
    }
  });
  for(const {street,start,i,a,length} of segments) for(const side of [-1,1]) {
    const band=`${street.id}:${i}:${side}`, r=random(band);
    const d=uniform(r,cfg.frontDepth), span=length-.00002;
    const min=Math.ceil(span/cfg.frontBay[1]), max=Math.floor(span/cfg.frontBay[0]);
    if(max===0) continue;
    const count=min<=max?integer(r,[min,max]):max, w=Math.min(span/count,cfg.frontBay[1]);
    const arcadeDepth=uniform(r,cfg.arcadeDepth);
    const origin={x:start[0],z:start[1],a,w,d};
    let arcaded=street.arcade!=='none', runEnd=0;
    for(let k=0;k<count;k++) {
      if(street.arcade==='fragments' && k===runEnd) {
        arcaded=k===0?r()>.5:!arcaded;
        runEnd+=integer(random(band,'fragment',k),[3,8]);
      }
      const key=`${band}/${k}`, q=shifted(origin,.00001+(k+.5)*w,side*(streetEdge(street)+.00001+d/2),w,d);
      if(side===1) q.a+=Math.PI;
      if(!clear(q)) continue;
      const {hi,lo}=relief(q);
      if(hi-lo>4) continue;
      const main=street.cls==='main';
      const floors=main?(random(key)()<.7?cfg.mainFloors[0]:cfg.mainFloors[1]):integer(random(key),cfg.streetFloors);
      const house=build(q,key,main?'frontage_main':'frontage_street',floors);
      if(main && arcaded) {
        house.arcade=true;
        const face=shifted(q,0,d/2,w,0);
        house.arcadeDepth=crossings.some(([x,z])=>Math.hypot(x-face.x,z-face.z)<=cfg.crossroadsRadius)
          ?cfg.crossroadsArcadeDepth:arcadeDepth;
      }
      const rear=shifted(q,0,-(d+cfg.backLane)/2,w,cfg.backLane);
      if(clear(rear)) lanes.push({id:`${area.id}/xu/${key}/back`,ring:ring(rear)});
      occupied.add(rear); // Keep the setback even if the lane terminates at a boundary or crossing.
    }
  }

  // Shallow wall-to-wall frontage fills pockets the deep shop bays leave behind.
  // Short lane-frontage houses use the street bearing; the interior grid below does not.
  const tracedRuns=streets.filter(street=>street.traced).flatMap(street=>
    straightRuns(street.points).map(({start,end},i)=>({
      street,start,end,i,length:Math.hypot(end[0]-start[0],end[1]-start[1]),
      a:Math.atan2(end[1]-start[1],end[0]-start[0]),
    })));
  for(const {street,start,end,i,length,a} of [...tracedRuns].sort((p,q)=>q.length-p.length)) {
    for(const side of [-1,1]) {
      const band=`lane-frontage/${street.id}:${i}:${side}`, r=random(band);
      const preferred=uniform(r,cfg.frontBay), minimum=cfg.frontBay[0];
      const origin={x:start[0],z:start[1],a,w:0,d:0};
      for(let u=.001;u+minimum<=length;){
        let builtWidth=0;
        for(const w of [Math.min(preferred,length-u),minimum]){
          const edge=shifted(origin,u+w/2,side*streetEdge(street),w,0);
          const own=segDist(edge.x,edge.z,start,end);
          if(tracedRuns.some(run=>run.street!==street && segDist(edge.x,edge.z,run.start,run.end)<own-1e-6)) continue;
          for(let d=12;d>=8;d-=.5){
            const q=shifted(origin,u+w/2,side*(streetEdge(street)+.00001+d/2),w,d);
            if(side===1) q.a+=Math.PI;
            if(!clear(q)) continue;
            const {hi,lo}=relief(q);
            if(hi-lo>4) continue;
            const key=`${band}/${u.toFixed(4)}`;
            build(q,key,'row',integer(random(key),cfg.rowFloors)).wells=1;
            builtWidth=w;
            break;
          }
          if(builtWidth) break;
        }
        u+=builtWidth?builtWidth+.00001:.25;
      }
    }
  }

  // The nearest backbone run governs a patch. Runs whose bearings lie within `grainMerge` degrees share one grid
  // (their length-weighted mean bearing): each distinct grain costs a full scan of the settlement.
  const guides=(segments.some(s=>s.street.cls==='main')?segments.filter(s=>s.street.cls==='main'):segments)
    .map(s=>({...s}));
  const tol=cfg.grainMerge*Math.PI/180, order=[...guides].sort((p,q)=>p.grain-q.grain);
  for(let i=0;i<order.length;){
    let j=i+1;
    while(j<order.length&&order[j]!.grain-order[j-1]!.grain<=tol+1e-12&&order[j]!.grain-order[i]!.grain<=2*tol+1e-12)j++;
    const group=order.slice(i,j), weight=group.reduce((t,s)=>t+s.length,0);
    const mean=Number((group.reduce((t,s)=>t+s.grain*s.length,0)/Math.max(weight,1e-9)).toFixed(10));
    for(const s of group)s.grain=mean;
    i=j;
  }
  const grains=[...new Set(guides.map(s=>s.grain))];
  if(!grains.length) grains.push(0);
  for(const a of grains) {
    const c=Math.cos(a), s=Math.sin(a), origin={x:0,z:0,a,w:0,d:0};
    const [l,t,r,b]=bbox(area.poly.rings[0]!.map(([x,z])=>[x*c+z*s,z*c-x*s]));
    const endWidth=2*cfg.bay;
    const top=t+.001, bottom=b-.001, left=l+.001, width=r-.001-left;
    if(width<endWidth) continue;
    const pitch=(cfg.rowDepth[0]+cfg.rowDepth[1]+cfg.rowGap[0]+cfg.rowGap[1])/2;
    const minGap=Math.max(cfg.rowGap[0],pitch-cfg.rowDepth[1]);
    const maxGap=Math.min(cfg.rowGap[1],pitch-cfg.rowDepth[0]);
    const col=random(a,'column'), tooth=uniform(col,cfg.lane), bay=cfg.bay+(col()-.5)*.8;
    // Per metre across the grain: the first free south coordinate and number of rows built.
    // A courtyard or oblique street can thus stagger one terrace independently of its neighbour.
    const skyline=new Float64Array(Math.ceil(width)).fill(top);
    const rowNumber=new Uint32Array(skyline.length), crossRows=new Set<number>();
    for(let row=0;row<(bottom-top)/cfg.rowDepth[0];) {
      row+=integer(random(a,'cross',row),cfg.crossLaneEvery);
      crossRows.add(row);
    }
    let slots=0, courts=0;
    const phase=random(a,'grain')();
    // Hoisted out of the scan: a closure per scan position cost more than the geometry.
    const room=(k:number,w:number,north:number)=>{
      if(k+w>width) return false;
      for(let ix=k;ix<k+w-1e-8;ix++) if(skyline[ix]!>north) return false;
      return true;
    };
    const plotAt=(u:number,north:number,depth:number,w:number)=>shifted(origin,u+w/2,north+depth/2,w,depth);
    for(let north=top;north+cfg.rowDepth[0]<=bottom+1e-7;north+=.5) {
      const pr=random(a,'pitch',north-top);
      const gap=minGap+(maxGap-minGap)*pr()*pr(), depth=pitch-gap;
      let adjoining=0;
      for(let k=0;k+endWidth<=width;k++) {
        if(skyline[k]!>north) continue;
        const u=left+k;
        if(!room(k,endWidth,north)) continue;
        let q=plotAt(u,north,depth,endWidth), bayCount=2;
        // Both tests are pure and clear() starts with the same inside() test, so this order changes no result:
        // most scan positions fall outside the polygon, then the guide test is cheaper than the clearance test.
        if(!inside(q.x,q.z)) continue;
        if(grains.length>1) {
          let best=Infinity, local=0;
          for(const g of guides) {
            const dist=segDist(q.x,q.z,g.start,g.end);
            if(dist<best) {best=dist;local=g.grain;}
          }
          if(Math.abs(a-local)>1e-8) continue;
        }
        if(!clear(q)) continue;
        const key=`row:${a}/${north-top},${k}`, roll=random(key);
        const preferred=Math.min(integer(roll,cfg.rowBays),integer(roll,cfg.rowBays));
        for(let bays=cfg.rowBays[0];bays<=preferred;bays++) {
          // Try standard terraces first; the two-bay end piece survives only if none fit.
          const w=Math.min(Math.floor((cfg.bay+.4)*bays),
            Math.max(Math.ceil((cfg.bay-.4)*bays),Math.round(bay*bays)));
          if(!room(k,w,north)) break;
          const wide=plotAt(u,north,depth,w);
          if(!clear(wide)) break;
          q=wide;
          bayCount=bays;
        }
        const {hi,lo}=relief(q);
        if(hi-lo>4) continue;
        let preceding=0;
        for(let ix=k;ix<k+q.w;ix++) preceding=Math.max(preceding,rowNumber[ix]!);
        const row=preceding+1, cross=crossRows.has(row);
        const yard=4+2*roll(), wing=Math.min(bay,q.w/3);
        const yardRect=shifted(q,0,(depth+yard)/2,q.w,yard);
        const wings=[shifted(q,(wing-q.w)/2,(depth+yard)/2,wing,yard)];
        if(roll()<.65) wings.push(shifted(q,(q.w-wing)/2,(depth+yard)/2,wing,yard));
        slots++;
        const court=Math.floor(slots*cfg.courtyardShare+phase)>courts &&
          north+depth+yard<=bottom && clear(yardRect) && wings.every(p=>{
            const {hi,lo}=relief(p);return hi-lo<=4;
          });
        const main=build(q,key,court?'courtyard':'row',roll()<.8?cfg.rowFloors[0]:cfg.rowFloors[1]);
        if(court) {
          wings.forEach((p,n)=>build(p,`${key}/wing${n}`,'courtyard',1));
          occupied.add(yardRect);
          courts++;
        } else main.wells=bayCount;
        const setback=cross?cfg.crossLane:gap, end=north+depth+(court?yard:0);
        if(cross) lane(shifted(q,0,end-north+(setback-depth)/2,q.w,setback),`${key}/cross`);
        skyline.fill(end+setback,k,k+Math.ceil(q.w));
        rowNumber.fill(row,k,k+Math.ceil(q.w));
        k+=Math.ceil(q.w)-1;
        if(++adjoining===3) {
          lane(shifted(q,(q.w+tooth)/2,0,tooth,depth),`${key}/tooth`);
          const cells=Math.ceil(tooth);
          for(let ix=k+1;ix<Math.min(width,k+1+cells);ix++)
            skyline[ix]=Math.max(skyline[ix]!,north+depth+gap);
          k+=cells;
          adjoining=0;
        }
      }
    }
  }
  // Oblique streets leave staggered terrace ends. Their side passages are also
  // comb teeth where a full-width lane fits alongside the completed houses.
  for(const house of buildings) if(house.role==='row') {
    const width=uniform(random(house.key,'passage'),cfg.lane);
    for(const side of [-1,1]) {
      const key=house.key.slice(`${area.id}/xu/`.length);
      lane(shifted(house,side*(house.w+width)/2,0,width,house.d),`${key}/edge${side}/tooth`);
    }
  }
  return {buildings,lanes,stats:{counts,builtFootprintM2,southShare:south/Math.max(1,gridRows)}};
}
