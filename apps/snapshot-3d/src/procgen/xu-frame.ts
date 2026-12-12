// The Shenzhenxu crossroads frame: signed chainage along the two traced streets. No three.js, so the
// headless basin plan (plan.ts) can derive the detail mask from it.
import layout from '../../shenzhenxu-lod2.json';
import {bbox,chainage,footprintsOverlap,type Footprint,type P} from './geom';
import {toWorld,type RawMap} from './gis';
import {pointAt} from './network';
import type {BuiltDate,Rect} from '../epochs';

type FrontageRow={
  id:string; axis?:'jiefang'|'renmin'; side:number; start:number; front:number; depth:number;
  bays:number[]; heights:number[]; uncertain?:boolean;
}&(
  {style:'plain'; arcadeDepth?:never; cornerAt?:never}|
  {style:'arcade'|'gallery'; arcadeDepth:number; cornerAt?:never}|
  {style:'corner'; arcadeDepth:number; cornerAt?:'start'|'end';reservedCorner?:{centre:number;width:number;depth:number;height:number}}
);

export function xuRows(date:BuiltDate):FrontageRow[]{
  return (date==='baseline'?layout.rows:[...layout.continuityRows.jiefang,...layout.continuityRows[date]]) as FrontageRow[];
}

export const xuRowUV=(row:FrontageRow,u:number,v:number):P=>row.axis==='renmin'?[v,u]:[u,v];
export function xuBayAngle(world:ReturnType<typeof crossroads>['world'],row:FrontageRow,u:number,v:number){
  const [x,z]=world(...xuRowUV(row,u,v)),[x1,z1]=world(...xuRowUV(row,u+.1,v));
  return Math.atan2(z1-z,x1-x);
}

/** Author in signed chainage along the two existing traces, not on a modern
 * street grid. R01 gives a camera composition, not a survey or a bearing. */
export function crossroads(map:RawMap){
  const lines=layout.alignments.map(id=>{
    const l=map.layers.alignments?.find(row=>row.id===id)?.geometry;
    if(l?.type!=='LineString')throw Error('Missing Shenzhenxu trace: '+id);
    return l.coordinates.map(toWorld);
  });
  // The GIS place pins assign 解放路 to the east–west candidate and 人民北路
  // to the north–south candidate. The shared image vertex remains provisional.
  const [east,south]=lines as [P[],P[]];
  const common=east.filter(([x,z])=>south.some(p=>p[0]===x&&p[1]===z));
  if(common.length!==1)throw Error('Expected one shared Shenzhenxu trace vertex');
  const at=common[0]!;
  const make=(line:P[])=>{
    const s=chainage(line);
    const zero=s[line.findIndex(([x,z])=>x===at[0]&&z===at[1])]!;
    return (d:number)=>pointAt(line,zero+d);
  };
  const u=make(east),v=make(south);
  const world=(a:number,b:number):P=>{
    const p=u(a),q=v(b);
    return [p[0]+q[0]-at[0],p[1]+q[1]-at[1]];
  };
  const bounds=(r:number[]):Rect=>{
    const [a,b,c,d]=r as Rect;
    return bbox([world(a,b),world(c,b),world(c,d),world(a,d),world(0,b),world(0,d)]);
  };
  return {at,world,patch:bounds(layout.patch),clear:bounds(layout.clear),baselineClear:bounds(layout.baselineClear)};
}

const rectangle=([l,t,r,b]:Rect):Footprint=>({x:(l+r)/2,z:(t+b)/2,w:r-l,d:b-t,a:0});

/** One envelope per authored bay, shared by the close-up mesh and the replacement mask. */
export function xuBays(xr:ReturnType<typeof crossroads>,date:BuiltDate,reserved:readonly Rect[]=[]){
  const cuts=reserved.map(rectangle);
  let index=0;
  return xuRows(date).flatMap(row=>{
    const v=row.front*row.side;
    let start=row.start;
    const envelope=(u:number,width:number,depth:number,i:number)=>{
      const a=xuBayAngle(xr.world,row,u,v);
      const at=(along:number,across:number,w:number,d:number)=>{
        const [x,z]=xr.world(...xuRowUV(row,along,across));
        return {x,z,a,w,d};
      };
      // Include the roof eaves, end returns and projecting gallery. The
      // foundation and the recessed wall are inside this envelope.
      const rear=v+row.side*depth;
      const bay=at(u,(v+rear)/2,width+.75,depth+1.3);
      // The two traced axes aren't perpendicular. In the authored frame the
      // front and back details can shift along the bay relative to the roof.
      const shear=Math.max(...[v,rear].map(across=>{
        const [x,z]=xr.world(...xuRowUV(row,u,across));
        return Math.abs((x-bay.x)*Math.cos(a)+(z-bay.z)*Math.sin(a));
      }));
      bay.w+=2*shear;
      const footprints=row.style==='gallery'&&i>=row.bays.length-2?
        [bay,at(u,v-row.side*.65,width+.6,1.65)]:[bay];
      return {a,footprints};
    };
    const fits=(footprints:Footprint[])=>!cuts.some(cut=>footprints.some(f=>footprintsOverlap(cut,f)));
    return row.bays.flatMap((width,i)=>{
      const bayIndex=index++,u0=start,u=start+width/2;
      start+=width;
      const full=envelope(u,width,row.depth,i);
      const info={row,i,u0,u,v,width,depth:row.depth,height:row.heights[i]!,bayIndex};
      if(fits(full.footprints))return [{...info,...full}];
      // Keep the street-facing corner where its full-depth return would
      // intersect a landmark. Both the mesh and mask use this smaller bay.
      const end=row.style==='corner'&&row.cornerAt==='end'?row.bays.length-1:0;
      const corner=row.style==='corner'&&i===end?row.reservedCorner:undefined;
      if(!corner)return [];
      const shallow=envelope(corner.centre,corner.width,corner.depth,i);
      return fits(shallow.footprints)?[{...info,...shallow,u0:corner.centre-corner.width/2,u:corner.centre,
        width:corner.width,depth:corner.depth,height:corner.height}]:[];
    });
  });
}

/** Replacement strips follow surviving bays around bends and leave the blocks behind them intact. */
export function xuReplacement(xr:ReturnType<typeof crossroads>,date:BuiltDate,reserved:readonly Rect[]=[]):Footprint[]{
  return date==='baseline'?[rectangle(xr.baselineClear)]:xuBays(xr,date,reserved).flatMap(bay=>bay.footprints);
}
