import {describe,expect,it} from 'vitest';
import {corners,type Area,type Env} from '../src/procgen/fabric';
import {contains,poly,segDist,segmentMeeting,type P} from '../src/procgen/geom';
import {footprintCoverage} from './coverage';
import {xuLayout,XU_DEFAULTS,type XuStreet} from '../src/procgen/xu-layout';

const env:Env={height:()=>0,blocked:()=>false,masks:()=>[]};
function fixture(angle=0, cut=false, w=200, d=150) {
  const a=angle*Math.PI/180;
  const rotate=([x,z]:P):P=>[x*Math.cos(a)-z*Math.sin(a),x*Math.sin(a)+z*Math.cos(a)];
  const outer:P[]=cut?[[0,0],[w,0],[w,95],[145,95],[145,d],[0,d]]:[[0,0],[w,0],[w,d],[0,d]];
  const hole:P[]=[[22,25],[30,25],[30,39],[22,39]];
  const area:Area={id:'xu',poly:poly((cut?[outer,hole]:[outer]).map(r=>r.map(rotate)))};
  const streets:XuStreet[]=[
    {id:'trunk',cls:'main',points:[[0,d/2],[w,d/2]],half:4},
    {id:'cross',cls:'street',points:[[w/2,0],[w/2,d]],half:3},
    {id:'path',cls:'lane',points:[[w/4,0],[w/4,d]],half:1},
  ];
  streets.forEach(s=>{s.points=s.points.map(rotate);});
  return {area,streets};
}
// Independent SAT using polygon projections (shared walls have zero intersection area).
function overlap(p:P[],q:P[]) {
  for(const shape of [p,q]) for(let i=0;i<2;i++) {
    const [x,z]=shape[i]!, [xx,zz]=shape[i+1]!;
    const project=([u,v]:P)=>u*(zz-z)-v*(xx-x);
    const m=p.map(project), n=q.map(project);
    if(Math.min(Math.max(...m),Math.max(...n))-Math.max(Math.min(...m),Math.min(...n))<1e-6) return false;
  }
  return true;
}
describe('Shenzhenxu market-town fabric',()=>{
  for(const [name,deg,cut] of [['rectangle',0,false],['oblique',25,false],['near east',10,false],['L with hole',0,true]] as const)
    it(name,()=>{
      const {area,streets}=fixture(deg,cut), start=performance.now();
      const result=xuLayout(area,streets,XU_DEFAULTS,env,'atlas'), ms=performance.now()-start;
      const {buildings,lanes,stats}=result;
      expect(xuLayout(area,streets,XU_DEFAULTS,env,'atlas')).toEqual(result);
      expect(xuLayout(area,streets,XU_DEFAULTS,env,'other')).not.toEqual(result);
      expect(new Set(buildings.map(b=>b.key)).size).toBe(buildings.length);
      const rings=buildings.map(b=>corners(b.x,b.z,b.a,b.w,b.d));
      const whole=footprintCoverage(buildings,area.poly).coverage;
      // Each fixture street is straight and reaches the boundary: its round end caps lie outside.
      const exclude=streets.map(s=>{
        const [[x,z],[xx,zz]]=s.points as [P,P];
        return poly([corners((x+xx)/2,(z+zz)/2,Math.atan2(zz-z,xx-x),
          Math.hypot(xx-x,zz-z),2*(s.half+XU_DEFAULTS.setback))]);
      });
      const coverage=footprintCoverage(buildings,area.poly,{exclude}).coverage;
      const courts=buildings.filter(b=>b.role==='courtyard'&&!b.key.includes('/wing')).length;
      const share=courts/(courts+stats.counts.row);
      console.info(name,{whole,coverage,share,ms,...stats});
      expect(whole).toBeGreaterThanOrEqual(name==='rectangle'?.70:cut?.62:.66);
      expect(coverage).toBeGreaterThanOrEqual(.55);
      expect(share).toBeGreaterThanOrEqual(.04);
      expect(share).toBeLessThanOrEqual(.18);
      expect(stats.southShare).toBeGreaterThanOrEqual(.85);
      for(const kind of ['/tooth','/cross','/back']) expect(lanes.some(l=>l.id.endsWith(kind)),kind).toBe(true);
      for(let i=0;i<buildings.length;i++) {
        const b=buildings[i]!, p=rings[i]!;
        expect(b.parent).toBe(area.id);
        expect([b.base,b.foot,b.masks]).toEqual([.3,-1.5,[]]);
        expect(p.every(v=>contains(area.poly,...v))).toBe(true);
        for(const hole of area.poly.rings.slice(1)) {
          expect(hole.some(v=>contains(poly([p]),...v))).toBe(false);
          expect(hole.some((v,h)=>p.some((q,k)=>segmentMeeting(v,hole[(h+1)%hole.length]!,q,p[(k+1)%4]!)))).toBe(false);
        }
        expect(rings.slice(i+1).some(q=>overlap(p,q))).toBe(false);
        expect(lanes.some(l=>overlap(p,l.ring))).toBe(false);
        for(const s of streets) {
          const [a,end]=s.points as [P,P], buffer=s.half+XU_DEFAULTS.setback;
          for(let j=0;j<4;j++) {
            const v=p[j]!, next=p[(j+1)%4]!;
            expect(segmentMeeting(v,next,a,end)).toBeUndefined();
            expect(Math.min(segDist(...v,a,end),segDist(...a,v,next),segDist(...end,v,next))).toBeGreaterThanOrEqual(buffer-1e-7);
          }
        }
        const main=b.role==='frontage_main';
        if(b.arcade) expect(main).toBe(true);
        if(main) {
          expect(b.arcade).toBe(true); // Fixture uses the default continuous main.
          expect(b.arcadeDepth).toBeGreaterThanOrEqual(2.5);
          expect(b.arcadeDepth).toBeLessThanOrEqual(3.5);
        } else expect(b.arcadeDepth).toBeUndefined();
        if(main || b.role==='frontage_street') {
          const s=streets[main?0:1]!;
          expect(b.arch).toBe('lingnan_block');
          expect(b.floors).toBeGreaterThanOrEqual(main?2:1);
          expect(b.floors).toBeLessThanOrEqual(main?3:2);
          const face:P=[b.x-Math.sin(b.a)*b.d/2,b.z+Math.cos(b.a)*b.d/2];
          expect(segDist(...face,s.points[0]!,s.points[1]!)).toBeCloseTo(s.half+XU_DEFAULTS.setback,4);
        } else {
          expect(b.arch).toBe('village_row');
          if(b.role==='row') {
            expect(Number.isInteger(b.wells)).toBe(true);
            expect(b.wells).toBeGreaterThanOrEqual(2);
            expect(b.w/b.wells!).toBeGreaterThanOrEqual(3.6);
            expect(b.w/b.wells!).toBeLessThanOrEqual(4.4);
          }
          expect(b.a).toBeCloseTo(deg===10?Math.PI/18:0,8);
        }
      }
      for(const s of streets.filter(s=>s.cls!=='lane')) {
        const band=buildings.filter(b=>b.key.startsWith(`xu/xu/${s.id}:`));
        expect(new Set(band.map(b=>b.a)).size).toBe(2);
        // Consecutive surviving plots on the same side share the full party wall.
        for(const b of band) {
          const slash=b.key.lastIndexOf('/'), index=Number(b.key.slice(slash+1));
          const next=band.find(n=>n.key===b.key.slice(0,slash+1)+(index+1));
          if(next) expect(Math.hypot(next.x-b.x,next.z-b.z)).toBeCloseTo((next.w+b.w)/2,7);
        }
      }
    });

  it('honours relief, masks and blocked ground',()=>{
    const {area,streets}=fixture();
    const changed:Env={height:(x)=>x<80?12:0,blocked:(_,z)=>z<20,masks:(x)=>x<80?['west']:[]};
    const {buildings}=xuLayout(area,streets,XU_DEFAULTS,changed,'atlas');
    expect(buildings.length).toBeGreaterThan(0);
    for(const b of buildings) {
      const ps=corners(b.x,b.z,b.a,b.w,b.d);
      expect(ps.every(p=>p[1]>=20)).toBe(true);
      expect(b.base-b.foot).toBeCloseTo(1.8);
      expect(b.masks).toEqual(b.x<80?['west']:[]);
    }
  });
  it('deepens arcades within 30 m of a main-street crossing',()=>{
    const {area,streets}=fixture();
    streets[1]!.cls='main';
    const main=xuLayout(area,streets,XU_DEFAULTS,env,'atlas').buildings.filter(b=>b.role==='frontage_main');
    expect(main.some(b=>b.arcadeDepth===4)).toBe(true);
    for(const b of main) {
      const x=b.x-Math.sin(b.a)*b.d/2,z=b.z+Math.cos(b.a)*b.d/2;
      expect(b.arcadeDepth===4).toBe(Math.hypot(x-100,z-75)<=30);
    }
    const twoStoreys=main.filter(b=>b.floors===2).length/main.length;
    expect(twoStoreys).toBeGreaterThan(.6);
    expect(twoStoreys).toBeLessThan(.8);
  });
  it('preserves plain shops between fragments and on a main with no arcade',()=>{
    const {area,streets}=fixture(), trunk=streets[0]!;
    const houses=(arcade:XuStreet['arcade'])=>xuLayout(area,[{...trunk,arcade}],XU_DEFAULTS,env,'atlas')
      .buildings.filter(b=>b.role==='frontage_main');
    const fragmented=houses('fragments'), continuous=houses('continuous'), plain=houses('none');
    expect(fragmented.map(b=>b.key)).toEqual(continuous.map(b=>b.key));
    expect(plain.map(b=>b.key)).toEqual(continuous.map(b=>b.key));
    expect(plain.every(b=>!b.arcade && b.arcadeDepth===undefined)).toBe(true);
    expect(fragmented.every(b=>Boolean(b.arcade)===(b.arcadeDepth!==undefined))).toBe(true);
    const share=fragmented.filter(b=>b.arcade).length/fragmented.length;
    expect(share).toBeGreaterThanOrEqual(.3);
    expect(share).toBeLessThanOrEqual(.7);
    for(const side of [-1,1]) {
      const runs:boolean[][]=[];
      for(const b of fragmented.filter(b=>Math.sign(b.z-75)===side)) {
        if(runs.at(-1)?.[0]!==Boolean(b.arcade)) runs.push([]);
        runs.at(-1)!.push(Boolean(b.arcade));
      }
      expect(runs.slice(0,-1).every(run=>run.length>=3 && run.length<=8)).toBe(true);
    }
  });
  it('keeps both terraces continuous across collinear trace vertices',()=>{
    const {area,streets}=fixture(), trunk=streets[0]!;
    trunk.points.splice(1,0,[65,75],[68,75]);
    const result=xuLayout(area,[trunk],XU_DEFAULTS,env,'atlas');
    for(const side of [-1,1]) {
      const band=result.buildings.filter(b=>b.role==='frontage_main'&&Math.sign(b.z-75)===side);
      expect(band.reduce((sum,b)=>sum+b.w,0)).toBeCloseTo(200,3);
      expect(new Set(band.map(b=>b.arcadeDepth)).size).toBe(1);
    }
  });
  it('packs 30 hectares with 2.1 km of streets',()=>{
    const {area,streets}=fixture(0,false,600,500);
    streets.push({id:'other',cls:'street',half:3,points:[[450,0],[450,500]]});
    const start=performance.now(), result=xuLayout(area,streets,XU_DEFAULTS,env,'atlas');
    const ms=performance.now()-start;
    console.info('30 ha',{ms,buildings:result.buildings.length});
    expect(result.buildings.length).toBeGreaterThan(1000);
    expect(ms).toBeLessThan(1500);
  });
  // The real env.blocked scans road and water buffers, so its call count is the cost that matters on the
  // prepared grid (a trivial env hid a 22 s regression). Budget: probes per placed building, with headroom.
  it('keeps env.blocked calls per placed building within budget on a many-vertex polygon',()=>{
    const ring:P[]=[];
    for(let k=0;k<400;k++){const t=2*Math.PI*k/400;ring.push([300+290*Math.cos(t)+6*Math.sin(9*t),250+240*Math.sin(t)]);}
    const area:Area={id:'xu',poly:poly([ring])};
    const streets:XuStreet[]=[
      {id:'trunk',cls:'main',points:[[0,250],[600,250]],half:4},
      {id:'oblique',cls:'main',points:[[150,0],[450,500]],half:4},
      {id:'cross',cls:'street',points:[[300,0],[300,500]],half:3},
    ];
    let calls=0;
    const counted:Env={height:()=>0,blocked:()=>{calls++;return false;},masks:()=>[]};
    const result=xuLayout(area,streets,XU_DEFAULTS,counted,'atlas');
    const perBuilding=calls/result.buildings.length;
    console.info('blocked calls',{calls,buildings:result.buildings.length,perBuilding});
    expect(result.buildings.length).toBeGreaterThan(1000);
    expect(perBuilding).toBeLessThan(BLOCKED_PER_BUILDING);
  });
});
/** Measured 30.8 on 2026-11-27 (kernel after the real-data speed-up); about 1.5× headroom. */
const BLOCKED_PER_BUILDING=45;
