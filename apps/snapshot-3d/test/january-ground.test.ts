import {ShapeUtils,Vector2} from 'three';
import {describe,expect,it} from 'vitest';
import plan from '../../../docs/spikes/scene-review/zoning/core-basin-proposals.json';
import grid from '../../../docs/spikes/scene-review/zoning/core-basin-design-grid.json';
import {epochEntries} from '../src/epochs';
import {bbox,contains,poly,segDist,segmentMeeting,type P,type Poly} from '../src/procgen/geom';
import {toWorld} from '../src/procgen/gis';
import {januaryGroundAt,retainedField} from '../src/procgen/january-ground';

type Document={type:string;coordinates:number[][][]|number[][][][]};
const polygons=(doc:Document)=>(
  doc.type==='Polygon'?[doc.coordinates as number[][][]]:doc.coordinates as number[][][][]
).map(rings=>poly(rings.map(ring=>ring.map(toWorld))));
const ringsOf=(phase:'opening'|'visit')=>{
  const {zones,context_areas}=plan[phase];
  const areas=[...zones,...context_areas].map(area=>[area.id,area.polygon] as const);
  if(phase==='visit')areas.push(...Object.entries(plan.visit.inherited_polygons));
  return areas.flatMap(([id,doc])=>polygons(doc).map(geometry=>({id,geometry})));
};
const boundsOverlap=([l,t,r,b]:Poly['box'],[a,c,d,e]:Poly['box'])=>l<d&&a<r&&t<e&&c<b;
const edges=(line:P[])=>line.slice(1).map((p,i)=>[line[i]!,p] as const);

function outsidePads(line:P[],pads:Poly[]){
  return edges(line).flatMap(([a,b])=>{
    const intersections=pads.flatMap(pad=>pad.rings.flatMap(ring=>edges(ring).flatMap(([c,d])=>{
      const p=segmentMeeting(a,b,c,d);
      return p?[p]:[];
    })));
    const points=[a,...intersections.sort((p,q)=>Math.hypot(p[0]-a[0],p[1]-a[1])-Math.hypot(q[0]-a[0],q[1]-a[1])),b];
    return edges(points).filter(([p,q])=>!pads.some(pad=>contains(pad,(p[0]+q[0])/2,(p[1]+q[1])/2)));
  });
}

type Triangle={points:P[];box:Poly['box']};
function triangulate(geometry:Poly):Triangle[]{
  const openRings=geometry.rings.map(ring=>ring.slice(0,-1));
  const [outside,...holes]=openRings.map(ring=>ring.map(([x,z])=>new Vector2(x,z)));
  const vertices=openRings.flat();
  return ShapeUtils.triangulateShape(outside!,holes).map(face=>{
    const points=face.map(i=>vertices[i]!);
    return {points,box:bbox(points)};
  });
}

function overlaps(a:Triangle,b:Triangle){
  if(!boundsOverlap(a.box,b.box))return false;
  // Convex triangles have an overlapping interior only if no edge normal separates them.
  return [a,b].every(({points})=>points.every(([x,z],i)=>{
    const [u,v]=points[(i+1)%3]!;
    const normal=[z-v,u-x] as const;
    const length=Math.hypot(...normal);
    const project=([px,pz]:P)=>(px*normal[0]+pz*normal[1])/length;
    const p=a.points.map(project),q=b.points.map(project);
    return Math.min(Math.max(...p),Math.max(...q))-Math.max(Math.min(...p),Math.min(...q))>1e-6;
  }));
}

describe('January design ground',()=>{
  it.each([
    ['guomao','luohu-works','graded_ground'],
    ['guoshang','luohu-high','settlement'],
    ['electronics-building','shangbu-factories','settlement'],
    ['municipal-government','municipal-civic','civic_park'],
  ])('keeps the %s model anchor inside %s',(id,zone,surface)=>{
    const model=epochEntries('visit').find(entry=>entry.id===id)!.state.model!;
    expect(januaryGroundAt(...toWorld(model.at))).toMatchObject({id:zone,surface});
  });

  it('samples the same zone beyond its boxes and preserves field inside a clipped part of a box',()=>{
    const [e,n]=plan.grid.origin_top_left as [number,number];
    const [ox,oz]=toWorld([e,n]);
    const step=plan.grid.cell_m;
    let outside:P|undefined,clipped:P|undefined;
    for(const zone of plan.visit.zones.filter(z=>z.ground_state==='built_1984')){
      const id=zone.id;
      const resolved=grid.phases.visit.zones.find(z=>z.id===id)!;
      for(const [l,t,r,b] of zone.boxes as [number,number,number,number][]){
        for(let y=t-.55;y<b+.6;y+=.1)for(let x=l-.55;x<r+.6;x+=.1){
          const point:P=[ox+x*step,oz+y*step];
          const inBox=zone.boxes.some(([a,c,d,f])=>x>=a!&&x<d!&&y>=c!&&y<f!);
          const tag=januaryGroundAt(...point);
          if(!inBox&&tag?.id===id){
            expect(tag.surface).toBe('settlement');
            outside=point;
          }
          if(inBox&&!tag&&resolved.runs.some(([row,first,last])=>row===Math.floor(y)&&x>=first!&&x<last!+1)){
            expect(retainedField('field',...point,true)).toBe(true);
            clipped=point;
          }
          if(outside&&clipped)return;
        }
      }
    }
    expect(outside).toBeDefined();
    expect(clipped).toBeDefined();
  });

  it.each(['opening','visit'] as const)('%s polygons have no interior overlap',phase=>{
    const areas=ringsOf(phase).map(a=>({...a,triangles:triangulate(a.geometry)}));
    for(const [i,a] of areas.entries())for(const b of areas.slice(i+1)){
      if(!boundsOverlap(a.geometry.box,b.geometry.box))continue;
      expect(a.triangles.some(p=>b.triangles.some(q=>overlaps(p,q))),`${a.id} / ${b.id}`).toBe(false);
    }
  });

  it.each(['opening','visit'] as const)('%s polygons clear the drawn road corridors',phase=>{
    const areas=ringsOf(phase);
    const page=plan[phase] as {polygon_route_gaps?:Readonly<Record<string,Document>>};
    for(const route of grid.phases[phase].routes){
      const stroke=route.tier==='avenue'?(route.basis==='dated'?4.8:4):route.tier==='street'?2.3:1.3;
      // The resolved file stores centreline coordinates to 0.1 m. The pipeline's
      // Shapely check verifies the unrounded buffers as well as water and rail.
      const half=stroke/24*plan.grid.cell_m-.1;
      const gap=page.polygon_route_gaps?.[route.id];
      const pads=gap?polygons(gap):[];
      for(const line of route.utm_parts.map(part=>part.map(toWorld)))for(const [a,b] of outsidePads(line,pads)){
        const [l,t,r,d]=bbox([a,b]);
        for(const {id,geometry} of areas){
          if(!boundsOverlap([l-half,t-half,r+half,d+half],geometry.box))continue;
          const hits=contains(geometry,...a)||contains(geometry,...b)||geometry.rings.some(ring=>
            edges(ring).some(([c,f])=>segmentMeeting(a,b,c,f)||
              Math.min(segDist(...a,c,f),segDist(...b,c,f),segDist(...c,a,b),segDist(...f,a,b))<half));
          expect(hits,`${route.id} / ${id}`).toBe(false);
        }
      }
    }
  });
});
