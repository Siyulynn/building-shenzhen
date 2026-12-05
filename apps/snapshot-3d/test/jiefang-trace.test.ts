// 解放路 west of the crossroads was re-picked on 2026-12-04 onto the road band visible in KH-9 (see
// docs/design/shenzhenxu-fabric-and-3d-plan.md, "Correction, 2026-12-04"). core-basin-gis.json was patched for that
// line by hand, so this test stops a later re-export from silently restoring the old block-break trace.
import {describe,expect,it} from 'vitest';
import raw from '../core-basin-gis.json';
import picks from '../basemap/basin-picks.json';
import {toWorld,type RawMap} from '../src/procgen/gis';
import {nearest,type P} from '../src/procgen/geom';

const map=raw as unknown as RawMap;
const line=(id:string)=>{
  const g=map.layers.alignments!.find(f=>f.id===id)?.geometry;
  if(g?.type!=='LineString')throw Error('Missing alignment '+id);
  return g.coordinates.map(toWorld) as P[];
};

describe('解放路 trace west of the crossroads',()=>{
  const jiefang=line('town-cross-east-west');
  it('follows the visible road band, not the old block break toward 老北门',()=>{
    for(const [x,z] of [[38520,37490],[38547,37476],[38600,37458],[38650,37459]] as P[])
      expect(nearest(jiefang,x,z).d,`${x},${z}`).toBeLessThan(4);
    // The old trace started at the block break by 老北门.
    expect(nearest(jiefang,38570,37432).d).toBeGreaterThan(15);
  });
  it('keeps the crossroads vertex and meets the western approach and the link road',()=>{
    expect(jiefang).toContainEqual([38728,37478]);
    expect(jiefang[0]).toEqual(line('town-west-approach').at(-1));
    const link=line('town-west-link');
    expect(link.some(p=>jiefang.some(q=>q[0]===p[0]&&q[1]===p[1])&&p[0]>38500)).toBe(true);
  });
  it('matches its source picks (pixel edges: E = 198800 + 2 col, N = 2497400 - 2 row)',()=>{
    for(const id of ['town-cross-east-west','town-west-link']){
      const pick=(picks.lines as unknown[][]).find(l=>l[0]===id)!.at(-1) as number[][];
      expect(line(id)).toEqual(pick.map(([c,r])=>toWorld([198800+2*c!,2497400-2*r!])));
    }
  });
});
