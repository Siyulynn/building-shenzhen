import type {Landmark} from './epochs';

const tierLabels:Record<Landmark['tier'],string>={
  landmark:'Landmark · 地标',named:'Named building · 具名建筑',
};
const basisLabels:Record<Landmark['position_basis'],string>={
  map:'Map · 地图',photo:'Photo · 照片',kh9:'KH-9 · KH-9 影像',reconstruction:'Reconstruction · 复原判读',
};

export function landmarkEvidence({tier,form_from,position_basis,position_error_m}:Landmark,claims:readonly string[]){
  return {
    lines:[
      `Tier / 类别: ${tierLabels[tier]}`,
      `Form sources / 形制来源 (${form_from.dates.join(', ')}): ${form_from.en}`,
      form_from.zh,
      `Position basis / 定位依据: ${basisLabels[position_basis]}`,
      `Estimated position error / 估计位置误差: ~${position_error_m} m / 约 ${position_error_m} 米`,
    ],
    claims:[...new Set([...form_from.claims,...claims])],
  };
}
