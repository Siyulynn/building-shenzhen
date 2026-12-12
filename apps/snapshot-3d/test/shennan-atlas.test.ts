import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import raw from '../core-basin-gis.json';
import gen from '../basin-gen.json';
import {deriveEpoch,epochEntries} from '../src/epochs';
import {decode,type Meta} from '../src/grid';
import {loadBasin,toWorld,type RawMap} from '../src/procgen/gis';
import {contains,densify,length,nearest,offset,type P} from '../src/procgen/geom';
import {roadSurfaces} from '../src/procgen/network';
import {basinGround,basinNetwork,planBasin,type GenCfg} from '../src/procgen/plan';
import {dryAt,planMunicipal,type MunicipalMap} from '../src/procgen/municipal-lod0';
import {readRelief,type ReliefPatch} from '../src/procgen/ground';
import {applyStageB} from '../src/stage-b';

const core=raw as unknown as RawMap, cfg=gen as unknown as GenCfg;
const west='shangbu-east-west-corridor', middle='shennan-caiwuwei-rail', approach='shennan-east-rail-approach', east='market-south-road';
const continuation='m84.road.shennan-huangbeiling/1';
const asset=(name:string)=>new URL(`../public/grid/${name}`,import.meta.url);
const json=<T>(name:string)=>JSON.parse(readFileSync(asset(name),'utf8')) as T;
const bytes=(name:string)=>Uint8Array.from(readFileSync(asset(name)));
const doc=json<MunicipalMap>('municipal-gis.json'), water=bytes('municipal-water.bin');
const grid=decode(json<Meta>('meta.json'),bytes('grid.bin').buffer,bytes('water1979.bin').buffer,bytes('change_79_84.bin').buffer);
const january=deriveEpoch('visit',core,cfg,doc);
const basin=loadBasin(january.map,[]);
const line=(id:string)=>basin.lines.get(id)!.points;
const planned=(epoch:ReturnType<typeof deriveEpoch>)=>
  planMunicipal(epoch.doc!,epoch.map,epoch.cfg.roads,(x,z)=>dryAt(grid,water,x,z));

describe('Shennan Road atlas reaches',()=>{
  it('joins the January centreline from the west edge to the Huangbeiling approach: rail gaps, provisional water crossings',()=>{
    const base=basinGround(grid,january.map,january.cfg);
    const net=basinNetwork(base,january.cfg);
    const parts=roadSurfaces(line(middle),january.cfg.roads[middle]!);
    // The 1984 map draws this reach as a broken (unfinished) band: works throughout, no carriageway.
    expect(parts.map(p=>p.profile.class)).toEqual(['works','works','works','works']);
    expect(parts.every(p=>p.profile.carriageway===undefined)).toBe(true);
    const chain=[line(west),...parts.map(p=>p.points),line(approach)];
    expect(chain[0]![0]![0]).toBe(basin.window[0]);
    expect(chain[0]!.at(-1)).toEqual(chain[1]![0]);
    // The railway approach is a separate alignment so the east reach keeps its own chainage (and frontage lots).
    expect(line(approach).at(-1)).toEqual(line(east)[0]);
    expect(parts.at(-1)!.points.at(-1)).toEqual(line(middle).at(-1));

    const pond=basin.cover.find(a=>a.id==='rail-central-pond/1')!.poly;
    const rail=(id:string,width:number)=>([x,z]:P)=>nearest(line(id),x,z).d<width/2;
    const barriers=[
      rail('rail-west-corridor',gen.rail['rail-west-corridor'].bed),
      rail('buji-lower',gen.rivers['buji-lower'].width),
      ([x,z]:P)=>contains(pond,x,z),
      rail('rail-main',gen.rail['rail-main'].bed),
    ];
    // Water (barriers 1 and 2) is crossed by exactly one provisional deck from one works piece to the next.
    for(const [i,over] of [[1,'buji-lower'],[2,'rail-central-pond']] as const){
      const decks=net.bridges.filter(b=>b.carries===middle&&b.over===over);
      expect(decks,over).toHaveLength(1);
      const [a,z]=[chain[i+1]!.at(-1)!,chain[i+2]![0]!];
      expect(decks[0]!.span).toBeCloseTo(Math.hypot(z[0]-a[0],z[1]-a[1]),6);
      expect(decks[0]!.name[1]).toBe('临时跨越（形式未明）');
    }
    // Rail beds (barriers 0 and 3) stay open gaps.
    for(const [i,inside] of barriers.entries()){
      if(i===1||i===2)continue;
      const gap=[chain[i+1]!.at(-1)!,chain[i+2]![0]!] as P[];
      const probes=densify(gap,0.1), step=length(gap)/(probes.length-1);
      const first=probes.findIndex(inside), last=probes.length-1-[...probes].reverse().findIndex(inside);
      expect(first).toBeGreaterThan(0);
      expect(last).toBeGreaterThan(first);
      expect(last).toBeLessThan(probes.length-1);
      expect(first*step).toBeLessThanOrEqual(10.1);
      expect((probes.length-1-last)*step).toBeLessThanOrEqual(10.1);
      expect(probes.slice(first,last+1).every(inside)).toBe(true);
    }
    const coreSurfaces=net.ribbons.filter(r=>[west,middle,approach,east].includes(r.id));
    const citySurfaces=planned(january).routes.filter(r=>[west,middle,approach,east].includes(r.id));
    expect(coreSurfaces.filter(r=>r.id===middle)).toHaveLength(4);
    expect(citySurfaces.filter(r=>r.id===middle).map(r=>r.kind)).toEqual(['works','works','works','works']);
    expect(citySurfaces.filter(r=>r.id===approach).map(r=>[r.kind,r.width])).toEqual([['road',33]]);
    for(const surface of [...coreSurfaces,...citySurfaces]){
      const half='half' in surface?surface.half:surface.width/2;
      const footprint=[surface.points,offset(surface.points,-half),offset(surface.points,half)];
      for(const edge of footprint)expect(densify(edge,1).some(p=>barriers.some(inside=>inside(p))),surface.id).toBe(false);
    }
    expect(net.bridges.filter(b=>[west,middle,approach,east].includes(b.carries)).map(b=>b.over).sort())
      .toEqual(['buji-lower','rail-central-pond']);
  });

  it('stops the September reach in Caiwuwei and keeps the undated east corridor unnamed in both early views',()=>{
    const september=deriveEpoch('baseline',core,cfg,doc);
    const older=loadBasin(september.map,[]);
    const [x,z]=older.lines.get(west)!.points.at(-1)!;
    expect(older.cover.some(a=>a.parent==='caiwuwei-urban-envelope'&&contains(a.poly,x,z))).toBe(true);
    for(const date of ['opening','baseline'] as const){
      expect(epochEntries(date).find(e=>e.id===middle)).toBeUndefined();
      expect(epochEntries(date).find(e=>e.id===approach)).toBeUndefined();
      const context=epochEntries(date).find(e=>e.id===east)!;
      expect(context.name.zh).toBe('墟南及墟东亮色通道');
      const epoch=deriveEpoch(date,core,cfg,doc);
      expect(epoch.map.layers.alignments!.some(f=>f.id===middle)).toBe(false);
      expect(epoch.cfg.roads[east]).toEqual(cfg.roads[east]);
    }
    for(const date of ['baseline','visit'] as const){
      const named=epochEntries(date).filter(e=>e.state.road&&e.name.zh.includes('深南'));
      expect(named.map(e=>e.id)).toEqual(date==='baseline'?[west]:[west,middle,approach,east]);
      expect(named.every(e=>e.name.en.includes('Shennan')&&e.claims.length>0)).toBe(true);
    }
    expect(basin.lines.get(middle)!.raw.basis).toBe('interpreted');
    expect(basin.lines.get(east)!.raw.claims).toContain('phase1.shennan.east_reach_1983');
  });

  it('cuts through existing settlements without rotating them',()=>{
    // The January reaches are epoch-added roads: rail-market-edge keeps its September grain (it had turned -7° -> +15°).
    const september=deriveEpoch('baseline',core,cfg,doc);
    const grain=(epoch:ReturnType<typeof deriveEpoch>)=>{
      const counts=new Map<number,number>();
      for(const b of planBasin(grid,epoch.map,epoch.cfg).buildings)if(b.parent.startsWith('rail-market-edge')){
        const a=Math.round(((b.a*180/Math.PI)%90+90)%90);
        counts.set(a,(counts.get(a)??0)+1);
      }
      return [...counts].sort((p,q)=>q[1]-p[1])[0]![0];
    };
    expect(january.map.layers.alignments!.find(f=>f.id===middle)?.epochAdded).toBe(true);
    expect(grain(january)).toBe(grain(september));
  },120_000);

  it('draws the east reach at city scale independently of Stage B and joins the Stage B eastern approach',()=>{
    const staged=applyStageB(january,grid,water,readRelief(json<ReliefPatch>('core-relief.json')));
    for(const date of ['opening','baseline'] as const){
      const early=deriveEpoch(date,core,cfg,doc);
      const route=planned(early).routes.find(r=>r.id===east)!;
      const geometry=early.map.layers.alignments!.find(f=>f.id===east)?.geometry;
      if(geometry?.type!=='LineString')throw Error('East corridor missing from the core');
      expect(route.points).toEqual(geometry.coordinates.map(toWorld));
    }
    const unloaded=planned(january).routes.find(r=>r.id===east)!;
    const overview=planned(staged);
    expect(overview.routes.find(r=>r.id===east)).toEqual(unloaded);
    expect(overview.routes.find(r=>r.id===continuation)?.points[0]).toEqual(unloaded.points.at(-1));
  });
});
