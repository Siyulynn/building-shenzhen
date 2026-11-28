import * as T from 'three';
import {describe,expect,it} from 'vitest';
import {buildShenzhenxu,crossroads,postcardViewport,shenzhenxu,shenzhenxuState} from '../src/shenzhenxu';
import {nearest} from '../src/procgen/geom';
import {toWorld,type RawMap} from '../src/procgen/gis';
import map from '../core-basin-gis.json';

const raw=map as unknown as RawMap;
const place=crossroads(raw);
const fabricClaims=[
  'atlas.shenzhenxu.street_skeleton_pre_1979',
  'atlas.shenzhenxu.arcaded_shophouses_pre_1979',
];
type Row=ReturnType<typeof shenzhenxuState>['rows'][number];
const length=(row:Row)=>row.bays.reduce((sum,w)=>sum+w,0);

function footprint(row:Row):[number,number,number,number]{
  const end=row.start+length(row), front=row.side*row.front, rear=front+row.side*row.depth;
  const near=Math.min(front,rear), far=Math.max(front,rear);
  return row.axis==='renmin'?[near,row.start,far,end]:[row.start,near,end,far];
}

describe('Shenzhenxu crossroads prototype',()=>{
  it('locks both centre lines to the traced candidate junction',()=>{
    expect(place.at).toEqual(toWorld([203178,2496372]));
    expect(place.world(0,0)).toEqual(place.at);
    const lines=shenzhenxu.alignments.map(id=>{
      const l=raw.layers.alignments!.find(f=>f.id===id)!.geometry;
      if(l.type!=='LineString')throw Error('Missing trace');
      return l.coordinates.map(toWorld);
    });
    for(const [d,axis] of [[-25,0],[5,0],[82,0],[-122,1],[-25,1],[27,1],[77,1]] as const){
      const p=axis===0?place.world(d,0):place.world(0,d);
      expect(nearest(lines[axis]!,...p).d).toBeCloseTo(0,7);
      const next=axis===0?place.world(d+.5,0):place.world(0,d+.5);
      expect(Math.hypot(next[0]-p[0],next[1]-p[1])).toBeCloseTo(.5,7);
    }
  });
  it('keeps the photo-study crop on wide and tall screens',()=>{
    for(const [w,h] of [[1000,650],[390,700],[1000,1000]] as const){
      const [x,y,width,height]=postcardViewport(w,h);
      expect(width/height).toBeCloseTo(864/587);
      expect(x+width/2).toBeCloseTo(w/2);
      expect(y+height/2).toBeCloseTo(h/2);
      expect(width).toBeLessThanOrEqual(w);
      expect(height).toBeLessThanOrEqual(h+.0001);
    }
  });
  it('builds a small grounded scene with explicit prototype provenance and no image textures',()=>{
    const scene=buildShenzhenxu(place,()=>8);
    expect(scene.group.userData.status).toBe('stylized_prototype');
    expect(scene.group.userData.claim_ids.split(';')).toEqual(shenzhenxu.claims);
    expect(scene.group.userData.claim_ids.split(';')).toEqual(expect.arrayContaining(fabricClaims));
    expect(scene.bays).toBe(shenzhenxu.rows.flatMap(r=>r.bays).length);
    expect(scene.group.children.length).toBeLessThanOrEqual(7);
    expect(scene.triangles).toBeLessThan(30000);
    expect(scene.camera().eye.y).toBeCloseTo(10.28);
    const bounds=new T.Box3().setFromObject(scene.group);
    expect(bounds.min.y).toBeLessThan(8);
    expect(bounds.max.y).toBeGreaterThan(15);
    for(const item of scene.group.children){
      expect(item.userData.role).toBeTruthy();
      const o=item as T.Mesh<T.BufferGeometry,T.MeshLambertMaterial>;
      expect(o.material.map).toBeNull();
      expect(Array.from(o.geometry.getAttribute('position').array).every(Number.isFinite)).toBe(true);
    }
    scene.dispose();
  });

  it('keeps both opening street fronts and only uncertain January fragments on Renmin North',()=>{
    const opening=shenzhenxuState('opening'), visit=shenzhenxuState('visit');
    expect(opening.rows.every(r=>r.style!=='plain'&&!r.uncertain)).toBe(true);
    const openingRenmin=opening.rows.filter(r=>r.axis==='renmin');
    const frontage=openingRenmin.reduce((sum,r)=>sum+length(r),0);
    expect(frontage).toBeGreaterThanOrEqual(220);
    expect(frontage).toBeLessThanOrEqual(260);
    for(const side of [-1,1]){
      expect(openingRenmin.some(r=>r.side===side&&r.start<-30)).toBe(true);
      expect(openingRenmin.some(r=>r.side===side&&r.start>29)).toBe(true);
    }
    const jiefang=opening.rows.filter(r=>r.axis==='jiefang');
    expect(jiefang.filter(r=>r.style==='corner')).toHaveLength(4);
    expect(visit.rows.filter(r=>r.axis==='jiefang')).toEqual(jiefang);
    const fragments=visit.rows.filter(r=>r.axis==='renmin');
    expect(fragments.length).toBeGreaterThan(0);
    expect(fragments.length).toBeLessThan(openingRenmin.length);
    expect(fragments.every(r=>r.uncertain===true)).toBe(true);
    expect(visit.note?.en).toMatch(/40 m.*1981.*alignment.*unknown/);
  });

  it.each(['opening','visit'] as const)('%s has dimensioned arcades on separate plots inside the patch',date=>{
    const {rows}=shenzhenxuState(date), plots=rows.map(footprint);
    for(const [i,row] of rows.entries()){
      if(row.style!=='plain'){
        expect(row.arcadeDepth).toBeGreaterThanOrEqual(2.5);
        expect(row.arcadeDepth).toBeLessThanOrEqual(4);
        if(row.arcadeDepth>3.5){
          const farEnd=Math.max(Math.abs(row.start),Math.abs(row.start+length(row)));
          expect(Math.hypot(farEnd,row.front)).toBeLessThanOrEqual(30);
        }
      }
      expect(row.bays.every(w=>w>=3.5&&w<=4.5)).toBe(true);
      expect(row.depth).toBeGreaterThanOrEqual(12);
      expect(row.depth).toBeLessThanOrEqual(16);
      expect(row.heights).toHaveLength(row.bays.length);
      expect(row.heights.every(h=>(h>=6&&h<=7)||(h>=9&&h<=10))).toBe(true);
      const [l,t,r,b]=plots[i]!;
      for(const [x0,z0,x1,z1] of [shenzhenxu.patch,shenzhenxu.clear]){
        expect(l).toBeGreaterThanOrEqual(x0!);
        expect(t).toBeGreaterThanOrEqual(z0!);
        expect(r).toBeLessThanOrEqual(x1!);
        expect(b).toBeLessThanOrEqual(z1!);
      }
      const overlaps=plots.slice(i+1).filter(([l2,t2,r2,b2])=>l<r2&&l2<r&&t<b2&&t2<b);
      expect(overlaps,`overlap at ${row.id}`).toEqual([]);
    }
    const heights=rows.flatMap(r=>r.heights);
    expect(heights.filter(h=>h<=7).length).toBeGreaterThan(heights.length/2);

    const scene=buildShenzhenxu(place,()=>8,date,true);
    const claims=scene.group.userData.claim_ids.split(';');
    expect(claims).toEqual(expect.arrayContaining(fabricClaims));
    expect(claims).not.toContain('atlas.shenzhenxu.r01.frontage_reference');
    expect(scene.bays).toBe(heights.length);
    const instances=scene.group.children.filter(child=>child instanceof T.InstancedMesh);
    expect(new Set(instances.map(child=>child.name)).size).toBe(instances.length);
    expect(scene.group.children.length).toBe(instances.length+1);
    expect(scene.group.children.length).toBeLessThanOrEqual(150);
    expect(scene.camera().eye.y).toBeCloseTo(10.28);
    const paving=scene.group.getObjectByName('crossroads-paving') as T.Mesh;
    const vertices=paving.geometry.getAttribute('position');
    // The atlas supplies the centreline ribbons, including the junction.
    for(let i=0;i<vertices.count;i++)expect(Math.hypot(vertices.getX(i),vertices.getZ(i))).toBeGreaterThan(3.5);
    scene.dispose();
  });
});
