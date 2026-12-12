import design from '../../../../docs/spikes/scene-review/zoning/core-basin-proposals.json';
import simulation from '../../../../docs/spikes/scene-review/zoning/core-basin-design-grid.json';
import {planToWorld,SHENZHEN,worldToPlan} from '@sz/spatial';
import {assertAtlasRegistration,pickGroundCell} from '../grid';
import {poly,segDist,type Poly} from './geom';
import {toWorld,type GroundTint} from './gis';
import type {District} from './districts';

export type DesignSurface='settlement'|'graded_ground'|'civic_park'|'transport_land'|'avenue_verge';
export interface DesignCell{id:string;surface:DesignSurface;inherited?:boolean}

const surfaces:Readonly<Record<string,DesignSurface>>={
  inherited_urban:'settlement',
  built_1984:'settlement',
  graded_works:'graded_ground',
  civic_park:'civic_park',
  transport_yard:'transport_land',
};
assertAtlasRegistration({...SHENZHEN,...design.grid,origin_top_left:design.grid.origin_top_left as [number,number]});
const cell=SHENZHEN.cell_m;
const [left,top,right,bottom]=design.grid.box as [number,number,number,number];
const [minX,minZ]=planToWorld([left,top],cell),[maxX,maxZ]=planToWorld([right,bottom],cell);
function designPick(x:number,z:number){
  if(x<minX||x>=maxX||z<minZ||z>=maxZ)return null;
  return pickGroundCell(x,z);
}
const january=design.visit;
type PolygonDocument={type:string;coordinates:number[][][]|number[][][][]};
const inherited=design.opening.zones.filter(area=>january.inherit.includes(area.id));
const inheritedPolygons:Readonly<Record<string,PolygonDocument>>=january.inherited_polygons;
const areas=[...inherited.map(area=>({...area,polygon:inheritedPolygons[area.id]!})),
  ...january.zones,...january.context_areas];
type PreparedPolygon={geometry:Poly;has:(x:number,z:number)=>boolean};
const slabHeight=4;

function preparePolygon(geometry:Poly):PreparedPolygon{
  const [l,t,r,b]=geometry.box;
  const slabOf=(z:number)=>Math.floor((z-t)/slabHeight);
  const rings=geometry.rings.map(ring=>{
    const slabs:number[][]=[];
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [xi,zi]=ring[i]!,[xj,zj]=ring[j]!;
      if(zi===zj)continue;
      for(let slab=slabOf(Math.min(zi,zj));slab<=slabOf(Math.max(zi,zj));slab++){
        (slabs[slab]??=[]).push(xi,zi,xj,zj);
      }
    }
    return slabs;
  });
  function crosses(edges:number[]|undefined,x:number,z:number){
    if(!edges)return false;
    let inside=false;
    for(let i=0;i<edges.length;i+=4){
      const xi=edges[i]!,zi=edges[i+1]!,xj=edges[i+2]!,zj=edges[i+3]!;
      // Use the same arithmetic and half-open edge rule as geom.contains.
      if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)inside=!inside;
    }
    return inside;
  }
  return {geometry,has(x,z){
    if(x<l||x>r||z<t||z>b)return false;
    const slab=slabOf(z);
    if(!crosses(rings[0]![slab],x,z))return false;
    for(let i=1;i<rings.length;i++)if(crosses(rings[i]![slab],x,z))return false;
    return true;
  }};
}

const polygons=(doc:PolygonDocument):PreparedPolygon[]=>{
  const parts=doc.type==='Polygon'?[doc.coordinates as number[][][]]:doc.coordinates as number[][][][];
  return parts.map(rings=>preparePolygon(poly(rings.map(ring=>ring.map(toWorld)))));
};
const resolved=simulation.phases.visit;
const districtRuns=new Map([...resolved.zones,...resolved.context_areas].map(area=>[area.id,area.runs]));
const buckets=new Map<number,{has:PreparedPolygon['has'];tag:DesignCell}[]>();
const index=(col:number,row:number)=>(row-top)*(right-left)+col-left;

// Buckets only accelerate exact polygon queries; a polygon may cut across any bucket.
function add(parts:PreparedPolygon[],tag:DesignCell){
  for(const {geometry,has} of parts){
    const [l,t,r,b]=geometry.box;
    const [u0,v0]=worldToPlan([l,t],cell),[u1,v1]=worldToPlan([r,b],cell);
    const entry={has,tag};
    for(let row=Math.max(top,Math.floor(v0));row<=Math.min(bottom-1,Math.floor(v1));row++){
      for(let col=Math.max(left,Math.floor(u0));col<=Math.min(right-1,Math.floor(u1));col++){
        const key=index(col,row);
        const entries=buckets.get(key);
        if(entries)entries.push(entry);
        else buckets.set(key,[entry]);
      }
    }
  }
}

// The legacy close-up field-piece filter accepts rectangles. Cover only the interior
// with 25 m rectangles; the terrain surface itself always uses the exact polygon.
const cuts:GroundTint['rect'][]=[];
function cutFields(parts:PreparedPolygon[]){
  const step=25, radius=Math.SQRT2*step/2;
  for(const {geometry,has} of parts){
    const [l,t,r,b]=geometry.box;
    const edges=geometry.rings.flatMap(ring=>ring.slice(1).map((point,i)=>[ring[i]!,point] as const));
    for(let z=Math.ceil(t/step)*step;z+step<=b;z+=step){
      let first:number|undefined;
      const start=Math.ceil(l/step)*step;
      for(let x=start;x<=r;x+=step){
        const cx=x+step/2,cz=z+step/2;
        const inside=x+step<=r&&has(cx,cz)&&
          edges.every(([a,b])=>segDist(cx,cz,a,b)>radius);
        if(inside)first??=x;
        else if(first!==undefined){
          cuts.push([first,z,x,z+step]);
          first=undefined;
        }
      }
    }
  }
}

for(const area of areas){
  const surface=surfaces[area.ground_state];
  if(!surface)continue;
  const parts=polygons(area.polygon);
  add(parts,{id:area.id,surface,...(area.ground_state==='inherited_urban'?{inherited:true}:{})});
  cutFields(parts);
}
const verge=polygons(january.avenue_verge_polygon);
add(verge,{id:'avenue-reserve',surface:'avenue_verge'});
cutFields(verge);

export const januaryFieldCuts:readonly GroundTint['rect'][]=cuts;

/** Terrain callers retain their existing relief blend around this exact sample. */
export function januaryGroundAt(x:number,z:number):DesignCell|undefined{
  const hit=designPick(x,z);
  if(!hit)return;
  const bucket=buckets.get(index(hit.x,hit.y));
  if(bucket)for(const {has,tag} of bucket)if(has(x,z))return tag;
}

/** Keep the existing one-cell search for infill building candidates near inherited ground. */
export function januaryAdjacentZone(x:number,z:number,zoneId:string):boolean{
  const hit=designPick(x,z);
  if(!hit)return false;
  const {x:col,y:row}=hit;
  const neighbours=[[col-1,row],[col+1,row],[col,row-1],[col,row+1]] as const;
  const runs=districtRuns.get(zoneId);
  return !!runs&&neighbours.some(([c,r])=>runs.some(([y,first,last])=>r===y&&c>=first!&&c<=last!));
}

/** Fine-scale water and rail exclusions still win at the terrain callers. */
export function retainedField(original:string|undefined,x:number,z:number,useJanuary:boolean){
  return original==='field'&&(!useJanuary||!januaryGroundAt(x,z));
}

type ZonePreset=Omit<District,'id'|'rect'|'designZone'|'excludeRects'>;
const ZONE_PRESETS:Readonly<Record<string,ZonePreset>>={
  'luohu-housing':{surface:'settlement',mix:{estate_slab:4,worker_dorm:3,danwei_slab:2},parcel:50,compound:true,heading:-9},
  'luohu-high':{surface:'settlement',mix:{early_highrise:3,danwei_slab:3,worker_dorm:1},parcel:48,compound:true,heading:-10},
  'luohu-support':{surface:'settlement',mix:{danwei_slab:3,worker_dorm:2,early_highrise:1},parcel:54,compound:true,heading:-10},
  'luohu-works':{surface:'worksite',form:'works-compound',heading:-10},
  'shangbu-factories':{surface:'settlement',mix:{standard_factory:4,factory_hall:3,worker_dorm:2},parcel:58,compound:true,heading:-4},
  'shangbu-housing':{surface:'settlement',mix:{estate_slab:4,worker_dorm:3,danwei_slab:1},parcel:54,compound:true,heading:-4},
  'shangbu-works':{surface:'worksite',form:'works-compound',heading:-4},
  'bagualing':{surface:'worksite',form:'graded-yard',heading:-4},
  'hubei-housing':{surface:'settlement',mix:{estate_slab:3,danwei_slab:2,worker_dorm:2},parcel:58,compound:true,heading:-9},
  'huangbeiling-works':{surface:'worksite',form:'works-compound',heading:-9},
  'municipal-civic':{form:'grove',designSurface:'civic_park'},
  'luohu-station-yard':{surface:'worksite',form:'rail-yard',designSurface:'transport_land',heading:-6},
  'sungang-yard':{surface:'worksite',form:'rail-yard',designSurface:'transport_land',heading:-6},
  'wenjindu-port':{surface:'worksite',form:'rail-yard',designSurface:'transport_land',heading:-12},
};

export const DESIGN_GENERATED_ZONES=new Set(Object.keys(ZONE_PRESETS));

/** Preserve the candidate-building lattice origin; the polygon lookup clips its footprint. */
export function januaryDesignDistricts(excludeRects:GroundTint['rect'][]):District[]{
  const out:District[]=[];
  for(const area of areas){
    const preset=ZONE_PRESETS[area.id];
    const runs=districtRuns.get(area.id);
    if(!preset||!runs?.length)continue;
    const c0=Math.min(...runs.map(([,first])=>first!));
    const r0=Math.min(...runs.map(([row])=>row!));
    const c1=Math.max(...runs.map(([,,last])=>last!));
    const r1=Math.max(...runs.map(([row])=>row!));
    const rect:GroundTint['rect']=[...planToWorld([c0,r0],cell),...planToWorld([c1+1,r1+1],cell)];
    out.push({
      ...preset,
      id:`design:${area.id}`,
      rect,
      designZone:area.id,
      ...(excludeRects.length?{excludeRects}:{}),
    });
  }
  return out;
}
