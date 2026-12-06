import {readFileSync} from 'node:fs';
import * as T from 'three';
import {expect,it} from 'vitest';
import raw from '../core-basin-gis.json';
import gen from '../basin-gen.json';
import {models} from '../src/assembly';
import {deriveEpoch,epochEntries,epochRegister,validateLandmarks} from '../src/epochs';
import {decode,type Meta} from '../src/grid';
import {landmarkEvidence} from '../src/landmark-evidence';
import {buildShenzhenxu,crossroads} from '../src/shenzhenxu';
import {coreDry} from '../src/procgen/districts';
import {corners} from '../src/procgen/fabric';
import {bbox,footprintsOverlap,nearest} from '../src/procgen/geom';
import {loadBasin,type RawMap} from '../src/procgen/gis';
import {readRelief,type ReliefPatch} from '../src/procgen/ground';
import {dryAt,type MunicipalMap} from '../src/procgen/municipal-lod0';
import {Corridors} from '../src/procgen/network';
import {basinGround,basinNetwork,planBasin,type GenCfg} from '../src/procgen/plan';
import {createTileSource,fabricFits} from '../src/procgen/tile-source';
import {xuBays,xuReplacement} from '../src/procgen/xu-frame';
import {tracedXuLayout} from '../src/procgen/xu-streets';
import {overlaps} from '../src/procgen/tiles';

const map=raw as unknown as RawMap,cfg=gen as unknown as GenCfg;
const file=(name:string)=>new URL(`../public/grid/${name}`,import.meta.url);
const json=<T>(name:string)=>JSON.parse(readFileSync(file(name),'utf8')) as T;
const bytes=(name:string)=>Uint8Array.from(readFileSync(file(name))).buffer;
const grid=()=>decode(json<Meta>('meta.json'),bytes('grid.bin'),bytes('water1979.bin'),bytes('change_79_84.bin'));
const junction=crossroads(map);
const ids=['landmark.shenzhen-theatre','landmark.watchtower-crossroads-near',
  'landmark.watchtower-crossroads-far','landmark.watchtower-west','landmark.xinan-restaurant','landmark.boya'];
const dates=['opening','baseline','visit'] as const;

it('validates landmark tiers and requires distinct, cited form and date records',()=>{
  const features=epochRegister.features.filter(f=>f.landmark);
  expect(features.map(f=>f.id)).toEqual(ids);
  expect(()=>validateLandmarks(features)).not.toThrow();
  const first=structuredClone(features[0]!);
  Object.assign(first.landmark!,{tier:'fabric'});
  expect(()=>validateLandmarks([first])).toThrow('Invalid landmark metadata');
  first.landmark!.tier='landmark';
  first.landmark!.form_from.claims=[];
  expect(()=>validateLandmarks([first])).toThrow('Missing landmark claims');
  expect(()=>validateLandmarks([{...features[0]!,claims:[]}])).toThrow('Missing landmark claims');
  expect(()=>validateLandmarks([{...features[0]!,states:{opening:{...features[0]!.states.opening!,claims:[]}}}]))
    .toThrow('missing state claims');
});

it.each(dates)('shows the dated landmark placements at %s, clear of streets and water',date=>{
  const g=grid(),water=new Uint8Array(bytes('municipal-water.bin'));
  const relief=readRelief(json<ReliefPatch>('core-relief.json'));
  const epoch=deriveEpoch(date,map,cfg);
  const base=basinGround(g,epoch.map,epoch.cfg,relief);
  const net=basinNetwork(base,epoch.cfg);
  const landmarks=epoch.models.filter(m=>m.landmark);
  expect(landmarks.map(m=>m.id)).toEqual(date==='visit'?ids:ids.filter(id=>id!=='landmark.boya'));
  const roads=Object.entries(epoch.cfg.roads).map(([id,r])=>({points:base.b.lines.get(id)!.points,half:r.width/2}));
  const traced=new Corridors(),civil=new Corridors();
  for(const area of base.b.cover.filter(a=>a.parent===epoch.cfg.settlement.shenzhenxu!.area)){
    const layout=tracedXuLayout(area,roads,epoch.cfg.settlement.street_setback_m,epoch.cfg.settlement.shenzhenxu!.traced_setback_m);
    for(const s of layout.streets)traced.add(s.points,s.half,s.id);
  }
  for(const r of net.ribbons)civil.add(r.points,r.half,r.id);
  for(const [index,m] of landmarks.entries()){
    const [x,z]=m.at,[w,d,h]=m.coarse;
    const {kit,yaw}=m.parts[0]!;
    const a=-yaw*Math.PI/180;
    const outline=corners(x,z,a,w,d);
    expect(civil.hitsFootprint(x,z,w,d,a),m.id).toBe(false);
    expect(traced.hitsFootprint(x,z,w,d,a),m.id).toBe(false);
    expect(net.water.hitsFootprint(x,z,w,d,a),m.id).toBe(false);
    expect([...outline,m.at].every(([px,pz])=>coreDry(base.b,px,pz)&&dryAt(g,water,px,pz)),m.id).toBe(true);
    const [l,t,r,b]=m.clear,[x0,z0,x1,z1]=bbox(outline);
    expect(l<x0&&t<z0&&r>x1&&b>z1,m.id).toBe(true);
    expect(landmarks.slice(index+1).some(other=>overlaps(m.clear,other.clear)),m.id).toBe(false);
    for(const kind of [kit,m.overviewKit!]){
      const group=models(g,[{key:m.id,kind,x,z,yaw:-a}],base.l.at,true);
      const bounds=new T.Box3().setFromObject(group);
      expect(bounds.min.x>l&&bounds.min.z>t&&bounds.max.x<r&&bounds.max.z<b,m.id).toBe(true);
      expect(bounds.max.y).toBeGreaterThan(base.l.at(x,z)+h-1);
      expect(group.children.length).toBeLessThanOrEqual(2);
      group.traverse(child=>{if(child instanceof T.Mesh){child.geometry.dispose();child.material.dispose();}});
    }
  }
  expect(epochEntries(date).filter(e=>e.id.startsWith('landmark.watchtower-')).every(e=>e.state.status==='lead')).toBe(true);
},120_000);

it('places the south-frontage pair together directly across Jiefang Road from the theatre',()=>{
  const line=loadBasin(map,[]).lines.get('town-cross-east-west')!.points;
  const {models}=deriveEpoch('visit',map,cfg);
  const theatre=models.find(m=>m.id==='landmark.shenzhen-theatre')!;
  const boya=models.find(m=>m.id==='landmark.boya')!,xinan=models.find(m=>m.id==='landmark.xinan-restaurant')!;
  const westMouth=line.findIndex(([x])=>x===38520);
  const [ax,az]=line[westMouth]!,[bx,bz]=line[westMouth+1]!;
  const streetSide=([x,z]:number[])=>z!-(az+(x!-ax)*(bz-az)/(bx-ax));
  expect(streetSide(theatre.at)).toBeLessThan(0);
  expect(Math.hypot(boya.at[0]-xinan.at[0],boya.at[1]-xinan.at[1])).toBeLessThan(25);
  for(const shop of [boya,xinan]){
    const [x,z]=shop.at, a=shop.parts[0]!.yaw*Math.PI/180, d=shop.coarse[1];
    expect(corners(x,z,-a,shop.coarse[0],d).every(p=>streetSide(p)>0)).toBe(true);
    expect(nearest(line,x+Math.sin(a)*d/2,z+Math.cos(a)*d/2).d).toBeLessThan(nearest(line,x,z).d);
    expect(Math.abs(x-theatre.at[0])).toBeLessThan(30);
  }
});

it('publishes tier, form dates and claims, position basis and estimated error for the drawer',()=>{
  for(const entry of epochEntries('visit').filter(e=>e.landmark)){
    const {lines,claims}=landmarkEvidence(entry.landmark!,entry.claims);
    expect(lines[0]).toContain(entry.id===ids[0]?'Landmark':'Named building');
    expect(lines[1]).toContain('1984');
    expect(lines[3]).toContain(entry.id.startsWith('landmark.watchtower-')?'Reconstruction':'Map');
    expect(lines[4]).toContain(`${entry.landmark!.position_error_m} m`);
    expect(claims).toEqual(expect.arrayContaining([...entry.landmark!.form_from.claims,...entry.claims]));
    expect(new Set(claims).size).toBe(claims.length);
  }
});

it.each(dates)('reserves landmark space in the %s crossroads bays and their replacement masks',date=>{
  const reserved=deriveEpoch(date,map,cfg).models.filter(m=>m.landmark).map(m=>m.clear);
  const clear=reserved.map(([l,t,r,b])=>({x:(l+r)/2,z:(t+b)/2,w:r-l,d:b-t,a:0}));
  const source=xuBays(junction,date),bays=xuBays(junction,date,reserved);
  const detail=buildShenzhenxu(junction,()=>8,date,true,reserved);
  try{
    expect(detail.bays).toBe(bays.length);
    expect(bays.length).toBeLessThanOrEqual(source.length);
    expect(bays.every(b=>b.footprints.every(f=>clear.every(r=>!footprintsOverlap(f,r))))).toBe(true);
    if(date!=='baseline'){
      expect(bays.length).toBeLessThan(source.length);
      expect(xuReplacement(junction,date,reserved)).toEqual(bays.flatMap(b=>b.footprints));
      const {eye,look,fov}=detail.camera();
      const camera=new T.PerspectiveCamera(fov,864/587,.12,1800);
      camera.position.copy(eye);camera.lookAt(look);camera.updateMatrixWorld();
      for(const p of clear.slice(1,3)){
        const point=new T.Vector3(p.x,20,p.z).project(camera);
        expect(Math.abs(point.x)).toBeLessThan(1);
        expect(Math.abs(point.y)).toBeLessThan(1);
      }
    }
  }finally{detail.dispose();}
});

it('clears whole generated building instances from landmark reserves in the core tile plan',()=>{
  const g=grid(),water=new Uint8Array(bytes('municipal-water.bin'));
  const doc=json<MunicipalMap>('municipal-gis.json'),relief=readRelief(json<ReliefPatch>('core-relief.json'));
  const epoch=deriveEpoch('baseline',map,cfg,doc);
  const plan=planBasin(g,epoch.map,epoch.cfg,relief);
  const reserved=epoch.models.map(m=>m.clear);
  const fits=({x,z,w,d,a}:typeof plan.buildings[number])=>fabricFits(reserved,x,z,w+1.2,d+1.2,a);
  expect(plan.buildings.some(b=>!fits(b))).toBe(true);
  const material=new T.MeshLambertMaterial();
  const source=createTileSource({g,plan,doc,cfg,water,material,textures:undefined,clear:new Set(),reviewRoutes:[],reserved});
  try{
    expect(source.coreBuildings).toHaveLength(plan.buildings.filter(fits).length);
    expect(source.coreBuildings.every(fits)).toBe(true);
  }finally{source.dispose();material.dispose();}
},120_000);
