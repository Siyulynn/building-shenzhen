// The Shenzhenxu crossroads frame: signed chainage along the two traced streets. No three.js, so the
// headless basin plan (plan.ts) can derive the detail mask from it.
import layout from '../../shenzhenxu-lod2.json';
import {bbox,chainage,type P} from './geom';
import {toWorld,type RawMap} from './gis';
import {pointAt} from './network';

type Rect=[number,number,number,number];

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
