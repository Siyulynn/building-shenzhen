// From the project root run node --import tsx <path-to-this-script>/export-xu.mjs.
// Market scenery export for the 2D campaign map. No simulation inputs are changed.
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const atlas=resolve('apps/snapshot-3d')
const source=path=>import(pathToFileURL(resolve(atlas,'src',path+'.ts')).href)
const {decode}=await source('grid'),{readRelief}=await source('procgen/ground')
const {planBasin}=await source('procgen/plan'),{toWorld}=await source('procgen/gis')
const {kit}=await source('parts')
const read=file=>readFileSync(resolve(atlas,file))
const json=f=>JSON.parse(read(f+'.json')),base='public/grid/'
const bin=f=>Uint8Array.from(read(base+f+'.bin')).buffer
const grid=decode(json(base+'meta'),bin('grid'),bin('water1979'),bin('change_79_84'))
const cfg=json('basin-gen'),map=json('core-basin-gis')
const plan=planBasin(grid,map,cfg,readRelief(json(base+'core-relief')))
const areas=plan.basin.cover.filter(a=>a.parent==='shenzhenxu-fabric')
assert.equal(areas.length,1)
const town=areas[0],buildings=plan.buildings.filter(b=>b.parent===town.id)
const round=x=>Number(x.toFixed(6))
const point=([x,z])=>[round(x/100+.5),round(z/100+.5)]
const ring=town.poly.rings[0].map(point)
const roofs=buildings.map(b=>[...point([b.x,b.z]),b.a,round(b.w/100),round(b.d/100),b.role,b.floors])
const lanes=plan.xuLanes.map(l=>l.ring.map(point))
const streets=json('shenzhenxu-streets').streets
const names=streets.filter(s=>s.name).map(s=>({name:s.name,points:s.points.map(point)}))
const axes=[['town-cross-east-west','解放路','Jiefang Road'],['town-cross-north-south','人民北路','Renmin North Road']]
const main=axes.map(([key,zh,en])=>({name:{zh,en},points:plan.basin.lines.get(key).points.map(point)}))
// Trace the footprint of the two foundation solids of the opening theatre kit.
// The atlas location has an uncertainty of 50 m. The outline is illustrative.
const feature=json('municipal-epochs').features.find(f=>f.id==='landmark.shenzhen-theatre')
const building=feature.states.opening.model,part=building.parts[0]
const [X,Z]=toWorld(building.at),yaw=-part.yaw*Math.PI/180
const [porch,hall]=kit(part.kit),c=Math.cos(yaw),s=Math.sin(yaw)
assert.equal(porch.z-porch.d/2,hall.z+hall.d/2)
assert.equal(porch.x,0);assert.equal(hall.x,0)
const l=-hall.w/2,r=-porch.w/2,top=hall.z-hall.d/2,joint=porch.z-porch.d/2,end=porch.z+porch.d/2
const theatre=[[l,top],[-l,top],[-l,joint],[-r,joint],[-r,end],[r,end],[r,joint],[l,joint],[l,top]]
  .map(([x,z])=>point([X+c*x-s*z,Z+s*x+c*z]))
const claims=[...new Set([...streets.flatMap(s=>s.claims),...axes.flatMap(([key])=>plan.basin.lines.get(key).raw.claims),...feature.claims,...feature.landmark.form_from.claims])]
const data={ring,roofs,lanes,main,names,theatre,status:'lead',claims,
  note:{en:'Illustrative atlas scenery. September 1980 interpretation with earlier street traces. The theatre is a model with an approximate location.',zh:'图集示意景观。按一九八〇年九月影像判读，辅以较早的街巷图线。戏院模型位置为估算。'},
  tracedStreetCount:streets.length,theatrePositionErrorM:feature.landmark.position_error_m}
for(const [label,a] of Object.entries({ring,roofs,lanes:lanes.flat(),main:main.flatMap(s=>s.points),names:names.flatMap(s=>s.points),theatre})){
  const extent=[0,1].map(i=>[Math.min(...a.map(p=>p[i])),Math.max(...a.map(p=>p[i]))])
  assert(extent[0][0]>380&&extent[0][1]<395&&extent[1][0]>370&&extent[1][1]<381)
  console.log(label,a.length,extent)
}
for (const row of roofs) assert(row.length===7&&row.every((n,i)=>i===5?typeof n==='string':Number.isFinite(n)))
assert.equal(roofs.length,1785);assert.equal(names.length,27);assert.equal(streets.length,78)
console.log({lanePolygons:lanes.length,main,namedStreets:names.length,claims,theatre})
writeFileSync(new URL('xu.json',import.meta.url),JSON.stringify(data))

// The settlements around the market, so the old town doesn't stop at its own outline. The envelopes
// are September 1980 image picks. The atlas generator fills them, so no single house is a trace.
const AROUND=['rail-market-edge','town-north-fabric','hubei-candidate-fabric','xiangxi-fabric']
const settlements=AROUND.map(id=>{
  const cover=plan.basin.cover.filter(a=>a.parent===id)
  assert.equal(cover.length,1)
  const pick=map.layers.area_picks.find(a=>a.id===id)
  assert.deepEqual(pick.claims,[])
  return {id,name:{zh:pick.name_zh,en:pick.name_en},date:pick.date,source:pick.source,locator:pick.locator,basis:pick.basis,
    ring:cover[0].poly.rings[0].map(point),
    houses:plan.buildings.filter(b=>b.parent===cover[0].id).map(b=>[...point([b.x,b.z]),Number(b.a.toFixed(4)),
      Number((b.w/100).toFixed(4)),Number((b.d/100).toFixed(4)),b.floors])}
})
for(const s of settlements){
  assert(s.houses.length>400&&s.houses.every(h=>h.length===6&&h.every(Number.isFinite)))
  console.log(s.id,s.houses.length)
}
writeFileSync(new URL('xu-around.json',import.meta.url),JSON.stringify({status:'lead',claims:[],settlements,
  note:{en:'Illustrative atlas scenery. The settlement outlines are read from a September 1980 image. The houses inside them are generated.',
    zh:'图集示意景观。聚落范围按一九八〇年九月影像判读，范围内的房屋为程序生成。'}}))
