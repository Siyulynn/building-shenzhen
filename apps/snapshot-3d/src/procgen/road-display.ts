// Map ink only. These tiers do not set widths, grades or frontage rules.
export const roadPalette={
  arterial:{color:'#73543d',label:'Arterial · 干道',order:4},
  main:{color:'#92765a',label:'Main street · 主街',order:3,edge:'#7e644b'},
  street:{color:'#a99677',label:'Street · 街',order:2},
  lane:{color:'#bfaa88',label:'Lane · 巷',order:1},
  works:{color:'#c8a57a',label:'Works · 施工',order:0},
} as const;
export type RoadTier=keyof typeof roadPalette;
export const roadTiers=Object.keys(roadPalette) as RoadTier[];

const classTiers:Record<string,RoadTier>={
  arterial:'arterial',main:'main',street:'street',minor:'street',lane:'lane',works:'works',
  local:'street',service:'lane',
};

export function roadTier(profile:{class:string;display?:RoadTier}):RoadTier{
  const tier=profile.display??classTiers[profile.class];
  if(!tier||!Object.hasOwn(roadPalette,tier))throw Error('Unknown road display tier: '+(tier??profile.class));
  return tier;
}
