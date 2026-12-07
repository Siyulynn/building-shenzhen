import {AlwaysDepth,Color} from 'three';
import {expect,it} from 'vitest';
import {ribbonGeometry,roadRibbonMeshes} from '../src/procgen/mesh';
import type {Ribbon} from '../src/procgen/network';
import {roadPalette,roadTier,type RoadTier} from '../src/procgen/road-display';

it('steps from dark, saturated arterial ink to quiet lane ink',()=>{
  const road=['arterial','main','street','lane'] as const;
  const luminance=(color:string)=>{
    const {r,g,b}=new Color(color);
    return .2126*r+.7152*g+.0722*b;
  };
  const saturation=(color:string)=>{
    const {r,g,b}=new Color(color).convertLinearToSRGB();
    return (Math.max(r,g,b)-Math.min(r,g,b))/Math.max(r,g,b);
  };
  for(const [i,tier] of road.slice(1).entries()){
    expect(luminance(roadPalette[tier].color)).toBeGreaterThan(luminance(roadPalette[road[i]!].color));
    expect(saturation(roadPalette[tier].color)).toBeLessThan(saturation(roadPalette[road[i]!].color));
  }
  expect(luminance(roadPalette.main.edge)).toBeLessThan(luminance(roadPalette.main.color));
  expect(roadTier({class:'minor'})).toBe('street');
  expect(roadTier({class:'street',display:'main'})).toBe('main');
  expect(()=>roadTier({class:'invalid'})).toThrow('Unknown road display tier');
});

it('paints a higher-tier junction over a lower tier without changing road vertices or adding an edge mesh',()=>{
  const ribbon=(display:RoadTier,points:Ribbon['points'],y:number):Ribbon=>({
    id:display,display,cls:'street',points,ys:[y,y],half:3.5,skirt:[false,false],masked:[[],[]],
  });
  const lane=ribbon('lane',[[0,5],[10,5]],3),main=ribbon('main',[[5,0],[5,10]],2);
  const at=()=>0,clear=new Set<string>();
  const meshes=roadRibbonMeshes('test',at,[lane,main],clear);
  try{
    expect(meshes).toHaveLength(2);
    const primary=meshes.find(m=>m.name==='test-main')!,secondary=meshes.find(m=>m.name==='test-lane')!;
    expect(primary.renderOrder).toBeGreaterThan(secondary.renderOrder);
    expect(meshes.every(m=>m.renderOrder<0&&m.material.depthFunc===AlwaysDepth&&m.material.depthWrite)).toBe(true);
    expect(primary.material.toJSON().userData?.mainRoadEdge).toBe(true);
    expect(secondary.material.toJSON().userData?.mainRoadEdge).toBeUndefined();
    const old=ribbonGeometry(at,[main],clear,()=>new Color('white'),false);
    try{
      expect(primary.geometry.getAttribute('position').array).toEqual(old.getAttribute('position').array);
      expect(primary.geometry.index!.array).toEqual(old.index!.array);
    }finally{old.dispose();}
  }finally{for(const mesh of meshes){mesh.geometry.dispose();mesh.material.dispose();}}
});
