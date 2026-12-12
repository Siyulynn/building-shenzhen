import {ShapeUtils,Vector2} from 'three';
import {describe,expect,it} from 'vitest';
import plan from '../../../docs/spikes/scene-review/zoning/core-basin-proposals.json';
import grid from '../../../docs/spikes/scene-review/zoning/core-basin-design-grid.json';
import {epochEntries} from '../src/epochs';
import {bbox,contains,poly,segDist,segmentMeeting,type P,type Poly} from '../src/procgen/geom';
import {toWorld} from '../src/procgen/gis';
import {januaryAdjacentZone,januaryGroundAt,retainedField,type DesignCell} from '../src/procgen/january-ground';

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
  it('keeps both endpoints of the Luohu housing run adjacent across the north cell edge',()=>{
    // Row 384 includes columns 390–394. The cell immediately north is picked at its NW edge.
    expect(januaryAdjacentZone(38950,38250,'luohu-housing')).toBe(true);
    expect(januaryAdjacentZone(39449.75,38300,'luohu-housing')).toBe(true);
    expect(januaryAdjacentZone(39450,38300,'luohu-housing')).toBe(false);
  });
  it('matches a full polygon scan across the January window and on polygon edges',()=>{
    const surfaceByGround:Record<string,DesignCell['surface']>={inherited_urban:'settlement',
      built_1984:'settlement',graded_works:'graded_ground',civic_park:'civic_park',transport_yard:'transport_land'};
    const {inherit,inherited_polygons,zones,context_areas,avenue_verge_polygon}=plan.visit;
    const inherited:Readonly<Record<string,Document>>=inherited_polygons;
    const areas=[...inherit.map(id=>({id,ground_state:'inherited_urban',polygon:inherited[id]!})),...zones,...context_areas];
    const shapes=areas.flatMap(({id,ground_state,polygon})=>{
      const surface=surfaceByGround[ground_state];
      if(!surface)return [];
      const tag:DesignCell={id,surface,...(ground_state==='inherited_urban'?{inherited:true}:{})};
      return polygons(polygon).map(geometry=>({geometry,tag}));
    });
    for(const geometry of polygons(avenue_verge_polygon)){
      shapes.push({geometry,tag:{id:'avenue-reserve',surface:'avenue_verge'}});
    }
    const {box:[left,top,right,bottom],cell_m:cell,origin_top_left}=plan.grid;
    const [ox,oz]=toWorld(origin_top_left);
    const l=ox+left!*cell,t=oz+top!*cell,r=ox+right!*cell,b=oz+bottom!*cell;
    const points:P[]=[];
    for(let z=t+21;z<b;z+=71)for(let x=l+13;x<r;x+=79)points.push([x,z]);
    for(const {geometry} of shapes)for(const ring of geometry.rings){
      // Exact vertices and midpoints exercise the ray-cast's half-open edge rule.
      for(let i=1;i<ring.length;i+=Math.max(1,Math.floor(ring.length/16))){
        const a=ring[i-1]!,b=ring[i]!;
        points.push(a,[(a[0]+b[0])/2,(a[1]+b[1])/2]);
      }
    }
    expect(points.length).toBeGreaterThan(7000);
    const mismatch=points.find(([x,z])=>{
      const expected=x>=l&&x<r&&z>=t&&z<b?shapes.find(({geometry})=>contains(geometry,x,z))?.tag:undefined;
      const actual=januaryGroundAt(x,z);
      return actual?.id!==expected?.id||actual?.surface!==expected?.surface||actual?.inherited!==expected?.inherited;
    });
    expect(mismatch).toBeUndefined();
  });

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
