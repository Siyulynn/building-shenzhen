import type { Point } from './data.js';

export interface Place { id: string; zh: string; en: string; at: Point; dist: number; yaw: number; pitch: number }
/** Where the buttons fly to, east to west. */
export const PLACES: readonly Place[] = [
  { id: 'all', zh: '全景：罗湖到蛇口', en: 'The whole strip', at: [27200, 39300], dist: 21000, yaw: -.1, pitch: .7 },
  { id: 'luohu', zh: '罗湖口岸 · 国贸', en: 'Luohu crossing & Guomao', at: [38700, 38450], dist: 1500, yaw: .45, pitch: .6 },
  { id: 'dongmen', zh: '东门 · 深圳墟', en: 'Dongmen, the old market', at: [38950, 37450], dist: 1100, yaw: .35, pitch: .68 },
  { id: 'caiwuwei', zh: '蔡屋围 · 京基100与地王', en: 'Caiwuwei: KK100 & Diwang', at: [37650, 37720], dist: 1500, yaw: .5, pitch: .48 },
  { id: 'huaqiangbei', zh: '华强北 · 赛格广场', en: 'Huaqiangbei & SEG Plaza', at: [35500, 37700], dist: 1500, yaw: .6, pitch: .56 },
  { id: 'futian', zh: '福田中心区 · 平安', en: 'Futian centre & Ping An', at: [32450, 38150], dist: 2700, yaw: .5, pitch: .46 },
  { id: 'oct', zh: '华侨城 · 欢乐海岸', en: 'Overseas Chinese Town', at: [24900, 38500], dist: 2300, yaw: .3, pitch: .55 },
  { id: 'houhai', zh: '后海 · 深圳湾体育中心', en: 'Houhai & Shenzhen Bay', at: [20900, 40450], dist: 2300, yaw: .75, pitch: .48 },
  { id: 'qianhai', zh: '前海', en: 'Qianhai', at: [15800, 38700], dist: 2700, yaw: -.6, pitch: .48 },
  { id: 'nantou', zh: '南头古城', en: 'Nantou old town', at: [18400, 37350], dist: 1000, yaw: .3, pitch: .7 },
  { id: 'shekou', zh: '蛇口 · 赤湾', en: 'Shekou & Chiwan', at: [17700, 44000], dist: 2900, yaw: .35, pitch: .55 },
];

/** Name tags. `h` lifts the tag clear of the roof. Spots are the buildings' own, read from the map data. */
export const TAGS: readonly { zh: string; en: string; at: Point; h: number; far?: true }[] = [
  { zh: '平安金融中心', en: 'Ping An', at: [32149, 38627], h: 600, far: true },
  { zh: '京基100', en: 'KK100', at: [37441, 37726], h: 442, far: true },
  { zh: '地王大厦', en: 'Diwang', at: [37845, 37774], h: 384 },
  { zh: '赛格广场', en: 'SEG Plaza', at: [35457, 37871], h: 356, far: true },
  { zh: '国贸大厦', en: 'Guomao', at: [38781, 38029], h: 160 },
  { zh: '深圳站', en: 'Shenzhen station', at: [38500, 38990], h: 30 },
  { zh: '东门', en: 'Dongmen', at: [38950, 37450], h: 40 },
  { zh: '荔枝公园', en: 'Lizhi Park', at: [36950, 37450], h: 15 },
  { zh: '市民中心', en: 'Civic Centre', at: [32599, 37564], h: 95 },
  { zh: '莲花山', en: 'Lianhuashan', at: [32650, 36350], h: 110 },
  { zh: '华侨城大厦', en: 'OCT Tower', at: [24656, 38376], h: 300, far: true },
  { zh: '中国华润大厦', en: 'China Resources Tower', at: [20913, 40492], h: 393, far: true },
  { zh: '深圳湾体育中心', en: 'Shenzhen Bay Sports Centre', at: [21215, 40165], h: 45 },
  { zh: '南头古城', en: 'Nantou old town', at: [18380, 37330], h: 25 },
  { zh: '前海', en: 'Qianhai', at: [15850, 38700], h: 300, far: true },
  { zh: '海上世界', en: 'Sea World, Shekou', at: [17700, 44000], h: 60, far: true },
];
