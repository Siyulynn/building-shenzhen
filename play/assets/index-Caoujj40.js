const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./campaign-three-f4JeJG6m.js","./station-kit-DQMTOIkx.js","./fabric-DRWz_4sK.js","./mount-4Jrjua68.js","./mount-Bmp5pKGX.css"])))=>i.map(i=>d[i]);
(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))r(s);new MutationObserver(s=>{for(const o of s)if(o.type==="childList")for(const i of o.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&r(i)}).observe(document,{childList:!0,subtree:!0});function n(s){const o={};return s.integrity&&(o.integrity=s.integrity),s.referrerPolicy&&(o.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?o.credentials="include":s.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function r(s){if(s.ep)return;s.ep=!0;const o=n(s);fetch(s.href,o)}})();const Ef="modulepreload",xf=function(e,t){return new URL(e,t).href},Ga={},$l=function(t,n,r){let s=Promise.resolve();if(n&&n.length>0){let i=function(d){return Promise.all(d.map(u=>Promise.resolve(u).then(h=>({status:"fulfilled",value:h}),h=>({status:"rejected",reason:h}))))};const a=document.getElementsByTagName("link"),c=document.querySelector("meta[property=csp-nonce]"),l=c?.nonce||c?.getAttribute("nonce");s=i(n.map(d=>{if(d=xf(d,r),d in Ga)return;Ga[d]=!0;const u=d.endsWith(".css"),h=u?'[rel="stylesheet"]':"";if(!!r)for(let w=a.length-1;w>=0;w--){const _=a[w];if(_.href===d&&(!u||_.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${d}"]${h}`))return;const g=document.createElement("link");if(g.rel=u?"stylesheet":Ef,u||(g.as="script"),g.crossOrigin="",g.href=d,l&&g.setAttribute("nonce",l),document.head.appendChild(g),u)return new Promise((w,_)=>{g.addEventListener("load",w),g.addEventListener("error",()=>_(new Error(`Unable to preload CSS for ${d}`)))})}))}function o(i){const a=new Event("vite:preloadError",{cancelable:!0});if(a.payload=i,window.dispatchEvent(a),!a.defaultPrevented)throw i}return s.then(i=>{for(const a of i||[])a.status==="rejected"&&o(a.reason);return t().catch(o)})},Yn={width:931,height:686,cell_m:100,origin_top_left:[164400,2533900]};function vi({width:e,height:t}){return Number.isSafeInteger(e)&&e>0&&Number.isSafeInteger(t)&&t>0&&Number.isSafeInteger(e*t)}function Sl(e,t,n){return e>=0&&e<n.width&&t>=0&&t<n.height}function Ms(e,t){if(!vi(t)||!Number.isInteger(e)||e<0||e>=t.width*t.height)throw new RangeError("Invalid cell index");return[e%t.width,Math.floor(e/t.width)]}function Te(e,t,n){if(!vi(n)||!Number.isInteger(e)||!Number.isInteger(t)||!Sl(e,t,n))throw new RangeError("Invalid cell coordinates");return t*n.width+e}function Mt(e,t){return[e+.5,t+.5]}function D_([e,t],n){return[(e-.5)*n,(t-.5)*n]}function Tf([e,t],n){return[e/n+.5,t/n+.5]}function F_([e,t],{origin_top_left:[n,r],cell_m:s}){return[e-n-s/2,r-t-s/2]}function zl([e,t],n){if(!Sl(e,t,n)||!vi(n))return null;const r=Math.floor(e),s=Math.floor(t);return{x:r,y:s,index:s*n.width+r}}function Ml(e,t,n){return!Number.isFinite(n)||n<=0?null:zl(Tf(e,n),t)}function ki(e){const t=/^(\d{4})-(\d{2})$/.exec(e);if(!t)throw new Error(`not a YYYY-MM month: ${e}`);const n=Number(t[2]);if(n<1||n>12)throw new Error(`month out of range: ${e}`);return Number(t[1])*12+(n-1)}function pe(e){return`${Math.floor(e/12)}-${String(e%12+1).padStart(2,"0")}`}function jf(e){let t=2166136261;for(let n=0;n<e.length;n++)t^=e.charCodeAt(n),t=Math.imul(t,16777619);return t>>>0}function Cf(e){let t=e>>>0;return()=>{t=t+2654435769|0;let n=t;return n=Math.imul(n^n>>>16,2246822507),n=Math.imul(n^n>>>13,3266489909),(n^n>>>16)>>>0}}class Va{constructor(t){this.s=t}next(){const t=this.s;let[n,r,s,o]=t;const i=(n+r|0)+o|0;return o=o+1|0,n=r^r>>>9,r=s+(s<<3)|0,s=s<<21|s>>>11,s=s+i|0,t[0]=n,t[1]=r,t[2]=s,t[3]=o,i>>>0}float(){return this.next()/4294967296}int(t){if(!Number.isInteger(t)||t<=0)throw new Error(`int(n) needs a positive integer, got ${t}`);return Math.floor(this.float()*t)}}class wr{constructor(t,n){if(this.seed=t,!Number.isInteger(t)||t<0||t>4294967295)throw new Error(`seed must be a uint32, got ${t}`);for(const[r,s]of Object.entries(n??{}))this.streams.set(r,[...s])}streams=new Map;stream(t){let n=this.streams.get(t);if(!n){const r=Cf((this.seed^jf(t))>>>0);n=[r()|0,r()|0,r()|0,r()|0];const s=new Va(n);for(let o=0;o<12;o++)s.next();this.streams.set(t,n)}return new Va(n)}save(){const t={};for(const n of[...this.streams.keys()].sort())t[n]=[...this.streams.get(n)];return{seed:this.seed,streams:t}}static load(t){return new wr(t.seed,t.streams)}}const pn=["villager","urban_resident","migrant_factory","migrant_construction","hk_manager"],rn=["migrant_factory","migrant_construction"],nt=e=>e==="migrant_factory"||e==="migrant_construction",El={villager:"local",urban_resident:"local",migrant_factory:"nonlocal",migrant_construction:"nonlocal",hk_manager:"hmt"},te=["state","farming_fishing","factory","construction","services"],or=["village_house","state_flats","village_rental","dormitory"],Of=[...or,"standard_factory","shop_market"],Af={village_house:"local",state_flats:"local",village_rental:"rental",dormitory:"rental"},xl=["village_house","village_rental"],Gt={village_house:"residential_owner",state_flats:"residential_owner",village_rental:"residential_rental",dormitory:"dormitory",standard_factory:"factory",shop_market:"shop"},rs={village_house:"village_household",village_rental:"village_household",state_flats:"city",dormitory:"investor",standard_factory:"investor",shop_market:"investor"},mn=["loose","standard","strict"],ir=["low","medium","high"],ss=["strict","balanced","open"],_r=["industrial","residential","commercial","reserve","park"],Es=["low","standard","high"],Tl="intensity.high",gn=["hk_processing","inland_soe","joint_venture","foreign_owned","overseas_chinese","local_collective","trading_company"],Nf=["hk_processing","joint_venture","foreign_owned","overseas_chinese"],Rf=e=>Nf.includes(e),Ya=["investor_rate","scrutiny_gain","cohort_crew","wage_drift","reserve_months","service_budget","grant"],xs=(e,t)=>e.date<=t.until;function pt(e,t){let n=1;for(const r of e.events.modifiers??[])r.target===t&&xs(e,r)&&(n*=r.factor);return n}function Za(e){const t=e.events.modifiers;if(!t)return;const n=t.filter(r=>xs(e,r));n.length?e.events.modifiers=n:delete e.events.modifiers}function os(e,t){if(!Number.isFinite(e)||e<0)throw new Error(`stochRound needs a finite x >= 0, got ${e}`);const n=Math.floor(e);return n+(t.float()<e-n?1:0)}function _e(e,t){const n=t.reduce((a,c)=>a+c,0);if(e<=0||n<=0)return t.map(()=>0);const r=t.map(a=>e*a/n),s=r.map(Math.floor);let o=e-s.reduce((a,c)=>a+c,0);const i=r.map((a,c)=>[a-Math.floor(a),c]).sort((a,c)=>c[0]-a[0]||a[1]-c[1]);for(let a=0;o>0;a++,o--)s[i[a%i.length][1]]+=1;return s}const yr=(e,t)=>e.trade?.import_quota?.[t??"balanced"]??{demand_factor:1,turnover_factor:1,forex_share:1,scrutiny_gain:0},Lf={far:1,formation_cost:1,formation_work:1,power:1},Ts=(e,t)=>e?.intensity?.[t?.intensity??"standard"]??Lf;function _o(e,t,n){const r=o=>typeof o=="number"&&o>=0&&o<=1;if(typeof e?.archetype!="string"||!e.archetype||n.investors.archetypes[e.archetype])throw new Error(`params: ${t}.archetype must be an id of its own, not an investor card archetype`);if(!(e.firm?.dorm_beds_per_job>=0)||!Number.isInteger(e.firm.build_months)||e.firm.build_months<1||!Number.isInteger(e.firm.ramp_months)||e.firm.ramp_months<1)throw new Error(`params: ${t}.firm needs dorm_beds_per_job >= 0 and whole build_months and ramp_months >= 1`);if(!gn.includes(e.ownership))throw new Error(`params: ${t}.ownership ${e.ownership} is unknown`);if(!Number.isInteger(e.firm_jobs)||e.firm_jobs<1)throw new Error(`params: ${t}.firm_jobs must be a positive integer`);if(!(e.floor_m2_per_month>=0))throw new Error(`params: ${t}.floor_m2_per_month must be >= 0`);if(!r(e.min_utility_share))throw new Error(`params: ${t}.min_utility_share must be in [0, 1]`);if(e.max_backlog_m2!==void 0&&!(e.max_backlog_m2>=0))throw new Error(`params: ${t}.max_backlog_m2 must be >= 0`);if(e.regime_factor?.default===void 0)throw new Error(`params: ${t}.regime_factor needs a default`);for(const[o,i]of Object.entries(e.regime_factor))if(!(i>=0))throw new Error(`params: ${t}.regime_factor.${o} must be >= 0`);if(e.zone_use!==void 0&&e.zone_use!=="industrial"&&e.zone_use!=="commercial")throw new Error(`params: ${t}.zone_use must be industrial or commercial`);if(e.priority_factor!==void 0){if(e.priority_factor.default===void 0)throw new Error(`params: ${t}.priority_factor needs a default`);for(const[o,i]of Object.entries(e.priority_factor))if(!(i>=0))throw new Error(`params: ${t}.priority_factor.${o} must be >= 0`)}const s=n.industry.by_ownership[e.ownership]?.sector??"factory";if(e.zone_use==="commercial"!=(s==="services"))throw new Error(`params: ${t}: a services ownership builds on commercial zones, a factory one on industrial zones`)}function If(e,t){const n=s=>typeof s=="number"&&s>0,r=s=>typeof s=="number"&&s>=0&&s<=1;if(!["high","normal","low"].includes(e.pool_priority))throw new Error("params: growth.pool_priority must be high, normal or low");if(!r(e.response)||!r(e.spend_share))throw new Error("params: growth.response and growth.spend_share must be in [0, 1]");if(!Number.isInteger(e.build_months)||e.build_months<1)throw new Error("params: growth.build_months must be a positive integer");de(e.far,["industrial","commercial","residential"],"growth.far");for(const s of["industrial","commercial","residential"])if(!n(e.far[s]))throw new Error(`params: growth.far.${s} must be > 0`);if(_o(e.industrial,"growth.industrial",t),e.collective!==void 0&&(_o(e.collective,"growth.collective",t),e.collective.archetype===e.industrial.archetype))throw new Error("params: growth.collective.archetype must differ from growth.industrial.archetype");if(e.commercial!==void 0&&(_o(e.commercial,"growth.commercial",t),[e.industrial.archetype,e.collective?.archetype].includes(e.commercial.archetype)))throw new Error("params: growth.commercial.archetype must differ from the other streams");if(!n(e.services?.spend_per_job_month)||!r(e.services.formal_share)||!n(e.services.m2_per_job)||!r(e.services.tax_rate))throw new Error("params: growth.services needs spend_per_job_month > 0, formal_share and tax_rate in [0, 1] and m2_per_job > 0");if(!(e.residential?.min_crowding>=0))throw new Error("params: growth.residential.min_crowding must be >= 0");if(!n(e.village_shops?.m2_per_job))throw new Error("params: growth.village_shops.m2_per_job must be > 0");if(e.intensity!==void 0){de(e.intensity,["low","standard","high"],"growth.intensity");for(const[s,o]of Object.entries(e.intensity))for(const i of["far","formation_cost","formation_work","power"])if(!n(o?.[i]))throw new Error(`params: growth.intensity.${s}.${i} must be > 0`);for(const s of["far","formation_cost","formation_work","power"])if(e.intensity.standard[s]!==1)throw new Error(`params: growth.intensity.standard.${s} must be 1`)}if(e.land_cover!==void 0){de(e.land_cover,["upland","lowland_farm","pond","town"],"growth.land_cover");for(const[s,o]of Object.entries(e.land_cover)){if(!["upland","lowland_farm","pond","town"].includes(s))throw new Error(`params: growth.land_cover.${s}: only formable classes have factors`);if(!n(o?.cost)||!(o.compensation>=0))throw new Error(`params: growth.land_cover.${s} needs cost > 0 and compensation >= 0`)}}}const Po={school:"schoolPlaces"},_t=["track","street","avenue"];function Pf(e){const t=(r,s)=>Number.isSafeInteger(r)&&r>=s;if(!t(e.crew_per_cell,1))throw new Error("params: works.crew_per_cell must be a whole number >= 1");if(!t(e.crew_per_front,1))throw new Error("params: works.crew_per_front must be a whole number >= 1");if(!(e.maint_rate_year>=0&&e.maint_rate_year<=1))throw new Error("params: works.maint_rate_year must be in [0, 1]");if(e.pace!==void 0){for(const r of["normal","push","all_out"]){const s=e.pace[r];if(!(s&&s.units>0&&s.units<=1&&s.money>=1))throw new Error(`params: works.pace.${r} needs units in (0, 1] and money >= 1`)}if(e.pace.normal.units!==1||e.pace.normal.money!==1)throw new Error("params: works.pace.normal must be units 1, money 1")}for(const r of["service","road","bridge"])if(!t(e[r]?.units_per_cell,1)||!t(e[r]?.yuan_per_cell,0))throw new Error(`params: works.${r} needs whole units_per_cell >= 1 and yuan_per_cell >= 0`);if(e.road.yuan_per_cell*e.bridge.units_per_cell!==e.bridge.yuan_per_cell*e.road.units_per_cell)throw new Error("params: works.road and works.bridge must cost the same per unit");const n=[["structures.water_source",e.structures?.water_source],["structures.power_source",e.structures?.power_source],["structures.power_substation",e.structures?.power_substation],["structures.power_station",e.structures?.power_station],...Object.entries(e.facilities??{}).map(([r,s])=>[`facilities.${r}`,s])];for(const[r,s]of n)if(!s||!t(s.units,1)||!t(s.yuan,0)||!t(s.capacity,0)||s.forex_usd!==void 0&&!t(s.forex_usd,0))throw new Error(`params: works.${r} needs whole units >= 1, yuan, capacity and any forex_usd >= 0`);if(e.roads!==void 0){for(const s of _t){const o=e.roads.classes?.[s];if(!o||!t(o.units_per_cell,1)||!t(o.capacity_t_month,1))throw new Error(`params: works.roads.classes.${s} needs whole units_per_cell and capacity_t_month >= 1`)}const r=e.roads.classes;if(r.street.units_per_cell!==e.road.units_per_cell)throw new Error("params: works.roads.classes.street must keep the units_per_cell of works.road");if(!(r.track.units_per_cell<r.street.units_per_cell&&r.street.units_per_cell<r.avenue.units_per_cell)||!(r.track.capacity_t_month<r.street.capacity_t_month&&r.street.capacity_t_month<r.avenue.capacity_t_month))throw new Error("params: works.roads.classes must rise in units and capacity from track to avenue")}if(!t(e.structures.power_station.build_months,1))throw new Error("params: works.structures.power_station.build_months must be a whole number >= 1");for(const[r,s]of Object.entries(e.facilities??{})){if(!Object.hasOwn(Po,r))throw new Error(`params: works.facilities.${r} has no area stock to feed (known: ${Object.keys(Po).join(", ")})`);if(s.staff!==void 0&&!t(s.staff,0)||s.service_per_place_month!==void 0&&!(s.service_per_place_month>=0))throw new Error(`params: works.facilities.${r} needs whole staff and service_per_place_month >= 0`)}}function qo(e,t){if(e==null)throw new Error(`params: ${t} is not set`);if(typeof e=="number"&&!Number.isFinite(e))throw new Error(`params: ${t} is not a finite number`);if(Array.isArray(e))e.forEach((n,r)=>qo(n,`${t}[${r}]`));else if(typeof e=="object")for(const[n,r]of Object.entries(e))qo(r,`${t}.${n}`)}function de(e,t,n){for(const r of t)if(!(r in e))throw new Error(`params: ${n}.${r} is missing`)}function qf(e){qo(e,"params");const t=e;if(!t.eras?.length)throw new Error("params: eras is empty");de(t.labour.participation,pn,"labour.participation"),de(t.labour.fill_order,te,"labour.fill_order"),de(t.labour.wage_start,te,"labour.wage_start"),de(t.labour.wage_floor,te,"labour.wage_floor");for(const o of te)for(const i of t.labour.fill_order[o])if(!pn.includes(i))throw new Error(`params: labour.fill_order.${o} names ${i}`);if(!(t.labour.turnover_month>=0&&t.labour.turnover_month<=1))throw new Error("params: labour.turnover_month must be in [0, 1]");if(!(t.labour.wage_speed>=0))throw new Error("params: labour.wage_speed must be >= 0");for(const o of["wage_speed_up","wage_speed_down"])if(t.labour[o]!==void 0&&!(t.labour[o]>=0))throw new Error(`params: labour.${o} must be >= 0`);if(t.migration.inland_wage_growth_month!==void 0&&!(t.migration.inland_wage_growth_month>=0))throw new Error("params: migration.inland_wage_growth_month must be >= 0");if(t.housing.sheds!==void 0&&(!(t.housing.sheds.beds_per_construction_job>=0)||!(t.housing.sheds.scrutiny_per_1000>=0)))throw new Error("params: housing.sheds needs beds_per_construction_job and scrutiny_per_1000 >= 0");if(!(t.labour.jobs_per_crew_unit>=0))throw new Error("params: labour.jobs_per_crew_unit must be >= 0");de(t.migration.base,rn,"migration.base"),de(t.migration.sector,rn,"migration.sector"),de(t.migration.pull_sectors,rn,"migration.pull_sectors");for(const o of rn)for(const i of t.migration.pull_sectors[o]){if(!te.includes(i))throw new Error(`params: migration.pull_sectors.${o} names ${i}`);if(!t.labour.fill_order[i].includes(o))throw new Error(`params: migration.pull_sectors.${o}: ${o} may not fill ${i}`)}de(t.migration.permit_factor,mn,"migration.permit_factor"),de(t.housing.m2_per_bed,or,"housing.m2_per_bed");for(const o of or)if(t.housing.m2_per_bed[o]<=0)throw new Error(`params: housing.m2_per_bed.${o} must be > 0`);if(de(t.village_build.p_enforce,ir,"village_build.p_enforce"),de(t.village_build.enforcement_max_floors,ir,"village_build.enforcement_max_floors"),!Number.isInteger(t.migration.network_lag_months)||t.migration.network_lag_months<1)throw new Error("params: migration.network_lag_months must be a positive integer");if(!(t.housing.crowding_max>=1))throw new Error("params: housing.crowding_max must be >= 1");if(!Number.isInteger(t.village_build.duration_months)||t.village_build.duration_months<1)throw new Error("params: village_build.duration_months must be a positive integer");const n=t.zoning?.names;if(!n)throw new Error("params: zoning.names is not set");if(!(n.min_overlap>0&&n.min_overlap<=1))throw new Error("params: zoning.names.min_overlap must be in (0, 1]");if(!(n.max_offset_cells>0))throw new Error("params: zoning.names.max_offset_cells must be > 0");if(!(n.max_scale_ratio>1))throw new Error("params: zoning.names.max_scale_ratio must be > 1");for(const o of["overlap","offset","scale"])if(!(n.weights?.[o]>=0))throw new Error(`params: zoning.names.weights.${o} must be >= 0`);const r=t.industry,s=t.investors;if(!r||!s)throw new Error("params: industry and investors must be set");if(de(r.by_ownership,gn,"industry.by_ownership"),!(r.max_far>0))throw new Error("params: industry.max_far must be > 0");if(!(r.premises_output_factor>0&&r.premises_output_factor<=1))throw new Error("params: industry.premises_output_factor must be in (0, 1]");if(!(Number.isInteger(r.premises_jobs_per_area)&&r.premises_jobs_per_area>=0))throw new Error("params: industry.premises_jobs_per_area must be a whole number >= 0");if(!(r.order_index>=0))throw new Error("params: industry.order_index must be >= 0");for(const o of gn){const i=r.by_ownership[o];if(!(i.value_added_ratio>=0&&i.value_added_ratio<=1))throw new Error(`params: industry.by_ownership.${o}.value_added_ratio must be in [0, 1]`);if(!(i.export_share>=0&&i.export_share<=1))throw new Error(`params: industry.by_ownership.${o}.export_share must be in [0, 1]`);if(!(i.floor_m2_per_job>0))throw new Error(`params: industry.by_ownership.${o}.floor_m2_per_job must be > 0`);if(i.sector!==void 0&&i.sector!=="factory"&&i.sector!=="services")throw new Error(`params: industry.by_ownership.${o}.sector must be factory or services`);if(i.import_share!==void 0&&!(i.import_share>=0&&i.import_share<=1))throw new Error(`params: industry.by_ownership.${o}.import_share must be in [0, 1]`);for(const a of["output_per_job_month","power_kw_per_job","water_m3_day_per_job"])if(!(i[a]>=0))throw new Error(`params: industry.by_ownership.${o}.${a} must be >= 0`)}if(!Number.isInteger(s.offer_months)||s.offer_months<=3)throw new Error("params: investors.offer_months must be an integer above 3: an offer outlives a quarter (§5.5)");for(const[o,i]of Object.entries(s.archetypes)){const[a,c]=i.jobs;if(!Number.isInteger(a)||!Number.isInteger(c)||a<1||c<a)throw new Error(`params: investors.archetypes.${o}.jobs must be [min, max] integers`);for(const l of["build_months","ramp_months"])if(!Number.isInteger(i[l])||i[l]<1)throw new Error(`params: investors.archetypes.${o}.${l} must be a positive integer`);if(!(i.dorm_beds_per_job>=0))throw new Error(`params: investors.archetypes.${o}.dorm_beds_per_job must be >= 0`);if(!(i.rate_per_quarter>=0&&i.rate_per_quarter<=3))throw new Error(`params: investors.archetypes.${o}.rate_per_quarter must be in [0, 3]`);if(i.tax_holiday_months!==void 0&&!(Number.isInteger(i.tax_holiday_months)&&i.tax_holiday_months>=0))throw new Error(`params: investors.archetypes.${o}.tax_holiday_months must be a whole number >= 0`)}for(const o of t.migration.spring.away_months)if(!Number.isInteger(o)||o<0||o>11)throw new Error("params: spring.away_months are 0..11");if(Bf(t),t.works!==void 0&&Pf(t.works),t.freight!==void 0){const o=t.freight;if(!Number.isSafeInteger(o.yard_cells)||o.yard_cells<0)throw new Error("params: freight.yard_cells must be a whole number >= 0");if(!(o.t_per_crew_month>=0))throw new Error("params: freight.t_per_crew_month must be >= 0");for(const[i,a]of Object.entries(o.by_archetype??{}))if(!(a?.t_per_yuan>=0)||!(a.input_ratio>=0)||a.mode!=="rail"&&a.mode!=="road")throw new Error(`params: freight.by_archetype.${i} needs t_per_yuan and input_ratio >= 0 and mode rail or road`)}if(t.growth!==void 0&&If(t.growth,t),t.trade!==void 0){const o=t.trade.customs;for(const a of["input_rate","import_rate","local_share"])if(!(o?.[a]>=0&&o[a]<=1))throw new Error(`params: trade.customs.${a} must be in [0, 1]`);const i=t.trade.import_quota;if(i!==void 0)for(const a of ss){const c=i[a];if(!c||!(c.demand_factor>=0)||!(c.turnover_factor>=0)||!(c.forex_share>=0&&c.forex_share<=1)||!(c.scrutiny_gain>=0))throw new Error(`params: trade.import_quota.${a} needs demand_factor and turnover_factor >= 0, forex_share in [0, 1], scrutiny_gain >= 0`)}}return Ff(t),Df(t),t}function Df(e){const t=e.climate,n=e.sweep,r=e.review,s=e.fall;if(!t||!n||!r||!s)throw new Error("params: climate, sweep, review and fall must be set (§5.8)");if(de(t.permit_factor,mn,"climate.permit_factor"),!(t.scrutiny_decay>=0&&t.scrutiny_decay<=1))throw new Error("params: climate.scrutiny_decay must be in [0, 1]");if(!(t.failure_threshold>0&&t.failure_threshold<=100))throw new Error("params: climate.failure_threshold must be in (0, 100]");if(!Fn(t.failure_quarters))throw new Error("params: climate.failure_quarters must be a positive integer");de(t.gain,["loose_permit","illegal_share","grey_land_per_100k","shortcut"],"climate.gain");for(const[i,a]of Object.entries(t.gain))if(!(a>=0))throw new Error(`params: climate.gain.${i} must be >= 0`);for(const i of mn)if(!(t.permit_factor[i]>=0))throw new Error(`params: climate.permit_factor.${i} must be >= 0`);if(!(t.reform_wind>=-1&&t.reform_wind<=1))throw new Error("params: climate.reform_wind must be in [-1, 1]");if(!Fn(n.campaign_months))throw new Error("params: sweep.campaign_months must be a positive integer");if(!(n.visible_cut>=0&&n.visible_cut<=1)||!(n.cash_cost>=0)||!(n.mood_penalty>=0)||!(n.base_p>=0))throw new Error("params: sweep has a bad cost, penalty, cut or base_p");if(!(r.pass_mark>0&&r.pass_mark<=1))throw new Error("params: review.pass_mark must be in (0, 1]");for(const i of["standing_pass","standing_fail","scrutiny_relief","scrutiny_fail"])if(!(r[i]>=0))throw new Error(`params: review.${i} must be >= 0`);if(!(r.recall_at>=0&&r.recall_at<=100))throw new Error("params: review.recall_at must be in [0, 100]");const o=r.fail_year;if(!o||!(o.investor_rate>=0&&o.investor_rate<=1)||!(o.grant>=0&&o.grant<=1)||!Fn(o.months))throw new Error("params: review.fail_year needs investor_rate and grant in [0, 1] and whole months");if(!(s.scrutiny>=0)||!(s.threshold>=0))throw new Error("params: fall.scrutiny and fall.threshold must be >= 0");if(!(s.base>=0&&s.base<=1)||!(s.k>0)||!Fn(s.freeze_months))throw new Error("params: fall needs base in [0, 1], k > 0, whole freeze_months")}const Fn=e=>Number.isInteger(e)&&e>=1;function Ff(e){const t=e.readiness,n=e.sez,r=e.shekou,s=e.shortcut;if(!e.events||!t||!n||!r||!s)throw new Error("params: events, readiness, sez, shekou and shortcut must be set (§5.7)");for(const[i,a]of Object.entries(e.events)){if(a.jobs!==void 0&&!(Number.isInteger(a.jobs)&&a.jobs>=1))throw new Error(`params: events.${i}.jobs must be a positive integer`);const c=l=>{throw new Error(`params: events.${i}.${l} is out of range`)};a.cost!==void 0&&!(a.cost>=0)&&c("cost"),a.factor!==void 0&&!(a.factor>=0)&&c("factor"),a.months!==void 0&&!Fn(a.months)&&c("months"),a.tax_holiday_months!==void 0&&!(Number.isInteger(a.tax_holiday_months)&&a.tax_holiday_months>=0)&&c("tax_holiday_months"),a.land_fee_factor!==void 0&&!(a.land_fee_factor>=0&&a.land_fee_factor<=1)&&c("land_fee_factor");for(const l of["scrutiny","standing"])a[l]!==void 0&&!Number.isFinite(a[l])&&c(l)}if(!t.areas?.length||t.areas.some(i=>!Number.isInteger(i)))throw new Error("params: readiness.areas must list area ids");for(const i of["roads","serviced_land","water_power"])if(!(t.weights[i]>=0))throw new Error(`params: readiness.weights.${i} must be >= 0`);if(!(t.weights.roads+t.weights.serviced_land+t.weights.water_power>0))throw new Error("params: readiness.weights must not all be 0");if(!(Number.isInteger(t.road_reach_cells)&&t.road_reach_cells>=0))throw new Error("params: readiness.road_reach_cells must be a whole number");for(const i of["roads","serviced_land"])if(!(t.full_at[i]>0&&t.full_at[i]<=1))throw new Error(`params: readiness.full_at.${i} must be in (0, 1]`);if(!gn.includes(t.standard_wave.ownership))throw new Error("params: readiness.standard_wave.ownership is unknown");if(!(t.standard_wave.jobs>0))throw new Error("params: readiness.standard_wave.jobs must be > 0");const o=t.first_wave;if(!Number.isInteger(o.min_cards)||!Number.isInteger(o.max_cards)||o.min_cards<0||o.max_cards<o.min_cards)throw new Error("params: readiness.first_wave needs whole min_cards <= max_cards");for(const[i,a]of Object.entries(n.priorities))for(const[c,l]of Object.entries(a))if(!(l>=0))throw new Error(`params: sez.priorities.${i}.${c} must be >= 0`);if(!(r.capture_share>=0&&r.capture_share<=1))throw new Error("params: shekou.capture_share must be in [0, 1]");if(!(s.discipline_weight>=0)||!(s.rapport_on_decline>=0))throw new Error("params: shortcut weights must be >= 0");if(!(s.land_fee_factor>=0&&s.land_fee_factor<=1))throw new Error("params: shortcut.land_fee_factor must be in [0, 1]");if(!(Number.isInteger(s.extra_tax_holiday_months)&&s.extra_tax_holiday_months>=0))throw new Error("params: shortcut.extra_tax_holiday_months must be a whole number >= 0")}const it=e=>Number.isInteger(e)&&e>=1;function Bf(e){const t=e.fiscal,n=e.capacity;if(!t||!n||!e.construction||!e.projects||!e.teams||!e.gdp)throw new Error("params: fiscal, capacity, construction, projects, teams and gdp must be set (§5.6)");de(t.start_balances,["general","land","debt","forex_usd"],"fiscal.start_balances");for(const[s,o]of Object.entries(t.start_balances))if(!(Number.isInteger(o)&&o>=0))throw new Error(`params: fiscal.start_balances.${s} must be a whole number >= 0`);for(const s of["provincial_base_grant_per_year","county_base_revenue_per_month","county_base_obligations_per_month","admin_per_resident_month","police_per_present_month","sanitation_per_m2_month","reserve_months"])if(!(t[s]>=0))throw new Error(`params: fiscal.${s} must be >= 0`);for(const s of["collection_efficiency","austerity_max_cut","cancel_penalty"])if(!(t[s]>=0&&t[s]<=1))throw new Error(`params: fiscal.${s} must be in [0, 1]`);if(!(t.forex.yuan_per_usd>0)||!(t.forex.retention_share>=0))throw new Error("params: fiscal.forex needs yuan_per_usd > 0 and retention_share >= 0");if(!(t.power_import&&t.power_import.yuan_per_kw_month>=0))throw new Error("params: fiscal.power_import.yuan_per_kw_month must be >= 0");if(!(Number.isSafeInteger(t.power_import.lead_months)&&t.power_import.lead_months>=0&&Number.isSafeInteger(t.power_import.max_kw)&&t.power_import.max_kw>=0))throw new Error("params: fiscal.power_import needs whole lead_months and max_kw >= 0");if(!it(t.short_loan.term_months)||!(t.short_loan.rate_month>=0)||!(t.short_loan.revenue_multiple>=0))throw new Error("params: fiscal.short_loan needs term_months >= 1, rate_month >= 0 and revenue_multiple >= 0");const r=t.loan;if(!(Number.isInteger(r.principal)&&r.principal>0)||!(r.rate_month>=0)||!Number.isInteger(r.grace_months)||r.grace_months<0||!it(r.term_months))throw new Error("params: fiscal.loan has a bad term");if(!Number.isInteger(r.offer_months)||r.offer_months<=3)throw new Error("params: fiscal.loan.offer_months must be an integer above 3: the offer outlives a quarter (§5.6)");if(!(Number.isInteger(n.local_crew)&&n.local_crew>=0))throw new Error("params: capacity.local_crew must be a whole number");if(!(n.crew_per_m2>0))throw new Error("params: capacity.crew_per_m2 must be > 0");for(const[s,o]of Object.entries(e.projects)){const i=o.budget_per_cell!==void 0;if(o.budget_per_m2!==void 0?!(o.budget_per_m2>0&&it(o.crew)&&it(o.m2_min)&&it(o.m2_max)&&o.m2_max>=o.m2_min):i?!(o.budget_per_cell>=0&&o.crew_per_cell>0):!(o.budget>=0&&it(o.crew)))throw new Error(`params: projects.${s} needs budget and a whole crew, budget_per_cell and crew_per_cell, or budget_per_m2, crew and whole m2_min <= m2_max`);if(!it(o.work_months))throw new Error(`params: projects.${s}.work_months must be a positive integer`);if(!(o.maint_rate_year>=0))throw new Error(`params: projects.${s}.maint_rate_year must be >= 0`);for(const c of["forex_usd","road_km","water_m3_day","power_kw","school_places","staff","service_per_place_month"]){const l=o[c];if(l!==void 0&&!(l>=0))throw new Error(`params: projects.${s}.${c} must be >= 0`)}}for(const[s,o]of Object.entries(e.teams))if(!it(o.crew)||!Number.isInteger(o.mobilization_months)||o.mobilization_months<0||!it(o.duration_months)||!(o.cost_per_month>=0))throw new Error(`params: teams.${s} has a bad crew, mobilization, duration or cost`);de(e.construction.cost_per_m2,["standard_factory","dormitory","state_flats","shop_market"],"construction.cost_per_m2");for(const[s,o]of Object.entries(e.construction.cost_per_m2))if(!(o>=0))throw new Error(`params: construction.cost_per_m2.${s} must be >= 0`);de(e.gdp.base_va_per_job_month,te,"gdp.base_va_per_job_month");for(const s of te)if(!(e.gdp.base_va_per_job_month[s]>=0))throw new Error(`params: gdp.base_va_per_job_month.${s} must be >= 0`);if(!(e.gdp.construction_va_ratio>=0&&e.gdp.construction_va_ratio<=1))throw new Error("params: gdp.construction_va_ratio must be in [0, 1]")}const jl=(e,t,n)=>!t?.intensity||t.intensity==="standard"?n:Math.round(n*Ts(e,t).power);class W extends Error{code;meta;constructor(t,n,r={}){super(n),this.name="SimValidationError",this.code=t,this.meta=r}}function $i(e){let t=0,n=0;for(const r of e.power.purchases)r.from<=e.date?t+=r.kw:n+=r.kw;return{arrived:t,pending:n}}function Uf(e,t){const n=t.power.consumption;let r=0,s=0;for(const c of e.firms){if(c.opens===void 0||c.opens>e.date||c.jobs<=0)continue;const l=Math.min(1,Math.max(0,(c.staffed??0)/c.jobs));r+=c.powerKw*l,s+=c.staffed??0}const o=e.pops.reduce((c,l)=>c+l.present,0),i=e.labour.jobs.reduce((c,l)=>c+l.filled,0),a=Math.max(0,i-s);return n.hours_month*n.firm_load_factor*r+o*n.kwh_person_month+a*n.kwh_job_month}function br(e){const t=e.areas.reduce((s,o)=>s+o.utilities.powerCap,0),n=$i(e).arrived,r=e.structures.reduce((s,o)=>s+(o.kind==="power_station"?o.capacity:0),0);return{local:t,imported:n,stations:r,total:t+n+r}}function Si(e,t,n,r=br(e).total){const s=Cl(e,t,n),o=Ol(s,r),i=new Map;for(const[a,c]of t)i.set(a,c>0?Math.min(1,(s.get(a)??0)*o/c):1);return i}function Cl(e,t,n){const r=new Map;for(const[s,o]of t){if(!(o>0))continue;const i=e.areas.find(a=>a.id===s);r.set(s,Math.min(o,Math.max(0,(i?.utilities.powerCap??0)+(n?.get(s)?.power??0))))}return r}function Ol(e,t){let n=0;for(const r of e.values())n+=r;return n>t?Math.max(0,t)/n:1}function Al(e,t,n){const r=t.fiscal.power_import;if(!Number.isInteger(n.kw)||n.kw<=0)throw new Error("buy_power needs a whole kw > 0");const{arrived:s,pending:o}=$i(e);if(s+o+n.kw>r.max_kw)throw new W("power_import_cap",`the line carries at most ${r.max_kw} kW; ${s+o} kW is bought or on order`,{max:r.max_kw,used:s+o});const i=e.date+r.lead_months;e.power={purchases:[...e.power.purchases,{kw:n.kw,from:i}]};const a=Math.round(n.kw*r.yuan_per_kw_month);a>0&&je(e,{kind:"service",perMonth:a,index:"none",from:i,createdBy:"power_import"})}const js=(e,t)=>{const n=e.growth,r=[n?.industrial,n?.collective,n?.commercial].find(o=>o?.archetype===t),s=e.investors.archetypes[t]??r?.firm;if(!s)throw new Error(`params: no firm archetype ${t} in investors.archetypes or growth.industrial`);return s};function zi(e,t,n,r){const s=e.industry.by_ownership[n],o=js(e,t);return{archetype:t,ownership:n,sector:s.sector??"factory",jobs:r,floorM2:Math.round(r*s.floor_m2_per_job),dormM2:s.sector==="services"?0:Math.round(r*o.dorm_beds_per_job*e.housing.m2_per_bed.dormitory),powerKw:r*s.power_kw_per_job,waterM3Day:r*s.water_m3_day_per_job}}function Nl(e,t,n,r){const s=r?.taxHolidayMonths??js(e,t).tax_holiday_months??0,o={},i=s+(n?e.shortcut.extra_tax_holiday_months:0);return i>0&&(o.taxHolidayMonths=i),r?.landFeeFactor!==void 0&&(o.landFeeFactor=r.landFeeFactor),n&&(o.landFeeFactor=Math.min(o.landFeeFactor??1,e.shortcut.land_fee_factor),o.shortcut=n),Object.keys(o).length?o:void 0}function Ur(e,t,n,r,s,o){const i=js(t,n.archetype),a=r.premises==="existing",c=Nl(t,n.archetype,s,o),l={id:e.nextFirmId,archetype:n.archetype,ownership:n.ownership,sector:n.sector??"factory",area:r.area,...r.premises==="new_factory"?{zone:r.zone}:{},premises:r.premises,jobs:n.jobs,floorM2:a?0:n.floorM2,dormM2:a?0:n.dormM2,powerKw:r.premises==="new_factory"?jl(t.growth,e.zones.find(d=>d.id===r.zone),n.powerKw):n.powerKw,waterM3Day:n.waterM3Day,accepted:e.date,...a?{opens:e.date+1}:{},posted:0,staffed:0,output:0,...c?{terms:c}:{}};if(!a){const d=e.blocks.find(p=>p.area===r.area);if(!d)throw new Error(`area ${r.area} has no block stock`);const u=d.cohorts[0]?.era??0,h=l.sector==="services"?"shop_market":"standard_factory";for(const[p,g]of[[h,l.floorM2],["dormitory",l.dormM2]])g<=0||(d.cohorts.push({era:u,use:Gt[p],stage:"under_construction",legality:"permitted",m2:g,archetype:p,due:e.date+i.build_months-1,workDone:0,workTotal:i.build_months,firm:l.id}),d.events.push({date:e.date,kind:"start",use:Gt[p],m2:g,builder:rs[p]}))}return e.nextFirmId+=1,e.firms.push(l),l}const ar=(e,t)=>e.opens!==void 0&&t>=e.opens;function Wf(e,t,n){return Mi(e,n).get(t)??1}function Mi(e,t){const n=new Map;for(const r of e.firms)ar(r,e.date)&&n.set(r.area,(n.get(r.area)??0)+r.powerKw);return Si(e,n,t)}function Do(e,t,n,r,s){const o=new Map([[t,n]]);for(const i of e.firms)o.set(i.area,(o.get(i.area)??0)+i.powerKw);return Si(e,o,s).get(t)??1}const Ei=e=>e.orders.until!==void 0&&e.date<=e.orders.until?e.orders.factor:1;function Kf(e,t,n,r){const s=new Map,o=new Map;for(const i of e.firms){if(i.staffed=0,!ar(i,e.date)){i.posted=0;continue}if(!s.size)for(const[h,p]of Mi(e,n))s.set(h,p);const a=e.date-i.opens+1,c=Math.floor(i.jobs*Math.min(1,a/js(t,i.archetype).ramp_months)),l=i.jobs,d=Math.floor(i.jobs*(s.get(i.area)??1)),u=Math.floor(i.jobs*t.industry.order_index*Ei(e));i.posted=Math.max(0,Math.min(c,l,d,u)),o.set(i,i.posted)}if(r&&o.size){const i=r(o);for(const[a,c]of o)a.posted=Math.floor(c*Math.min(1,i(a)))}}const Hf=(e,t,n)=>e.firms.reduce((r,s)=>r+(s.area===t&&s.sector===n?s.posted:0),0);function Rl(e,t){for(const n of t){const r=e.firms.filter(i=>i.area===n.area&&i.sector===n.sector&&i.posted>0);if(!r.length)continue;const s=n.jobs-r.reduce((i,a)=>i+a.posted,0),o=_e(n.filled,[s,...r.map(i=>i.posted)]);r.forEach((i,a)=>{i.staffed=o[a+1]})}}function Gf(e){return t=>{const n=e.industry,r=t.state;for(const a of r.firms){const c=a.premises==="existing"?n.premises_output_factor:1;a.output=a.staffed*n.by_ownership[a.ownership].output_per_job_month*c}const s=yr(e,r.policy.importQuota);if(s.turnover_factor!==1)for(const a of r.firms)(n.by_ownership[a.ownership].import_share??0)>0&&(a.output*=s.turnover_factor);const o=Il(r,e),i=Math.max(0,r.fiscal.balances.forex)*s.forex_share;if(o>i){const a=i/o;for(const c of r.firms)(n.by_ownership[c.ownership].import_share??0)>0&&(c.output*=a);t.events.push({step:"production",kind:"forex_short",detail:{wanted:o,quota:r.fiscal.balances.forex,room:i}})}}}function Ll(e,t){let n=0;for(const r of e.firms)n+=r.output*(t.industry.by_ownership[r.ownership].import_share??0);return n}const Il=(e,t)=>Math.floor(Ll(e,t)/t.fiscal.forex.yuan_per_usd+1e-9),Vf=(e,t)=>!!e.terms?.taxHolidayMonths&&e.opens!==void 0&&t<e.opens+e.terms.taxHolidayMonths;function Pl(e,t){let n=0,r=0,s=0,o=0,i=0;for(const a of e.firms){const c=t.industry.by_ownership[a.ownership];n+=a.output,r+=a.output*c.export_share,s+=a.output*c.value_added_ratio,o+=a.posted,i+=a.staffed}return{output:n,exports:r,valueAdded:s,posted:o,staffed:i}}function Yf(e,t){const n=Object.fromEntries(Of.map(r=>[r,0]));for(const r of e.cohorts)t.includes(r.stage)&&(n[r.archetype]+=r.m2);return n}function Cs(e,t){const n=Yf(e,["completed"]),r={local:0,rental:0};for(const s of or)r[Af[s]]+=Math.floor(n[s]/t.housing.m2_per_bed[s]);return r.rental+=Dl(e,t),r}const Os=e=>xl.includes(e.archetype)||e.builder==="village_household";function wn(e,t){return e.cohorts.reduce((n,r)=>n+(t.includes(r.stage)&&Os(r)?r.m2:0),0)}function xi(e){let t=0,n=0;for(const r of e.cohorts)r.stage!=="completed"||!Os(r)||(t+=r.m2,r.legality!=="permitted"&&(n+=r.m2));return t>0?n/t:0}const ql=e=>e.stage==="completed"&&e.legality!=="permitted"&&Os(e),Ti=(e,t)=>e.blocks.reduce((n,r)=>n+(r.area===t?r.cohorts.reduce((s,o)=>s+(ql(o)?o.m2:0),0):0),0);function Zf(e,t,n){let r=n;for(const s of e.blocks)if(s.area===t)for(const o of[...s.cohorts]){if(r<=0)break;if(!ql(o))continue;const i=Math.min(r,o.m2);i===o.m2?o.legality="permitted":(o.m2-=i,s.cohorts.push({...o,m2:i,legality:"permitted"})),s.events.push({date:e.date,kind:"legalise",use:o.use,m2:i,builder:o.builder??"village_household"}),r-=i}return n-r}const ji=e=>e.cohorts.reduce((t,n)=>t+(n.stage==="under_construction"?n.m2:0),0);function Dl(e,t){const n=t.housing.sheds;return!n||n.beds_per_construction_job<=0?0:Math.floor(Math.floor(ji(e)*t.labour.construction_jobs_per_m2)*n.beds_per_construction_job)}function Ci(e,t){return e.blocks.reduce((n,r)=>n+Dl(r,t),0)}const Jf=(e,t)=>e.pops.filter(n=>n.area===t);function Qf(e,t,n){const r=e.pops.find(c=>c.area===t&&c.kind===n);if(r)return r;const s=c=>e.areas.findIndex(l=>l.id===c),o=c=>s(c.area)*10+pn.indexOf(c.kind),i={area:t,kind:n,registration:El[n],size:0,stayedSixMonths:0,underSix:[0,0,0,0,0,0],present:0,employed:{state:0,farming_fishing:0,factory:0,construction:0,services:0},wage:0,savings:0,mood:.5},a=e.pops.findIndex(c=>o(c)>o(i));return a<0?e.pops.push(i):e.pops.splice(a,0,i),i}const Oi=(e,t)=>Math.round(e.size*t.labour.participation[e.kind]);function Xf(e,t){const n=new Map(e.areas.map((r,s)=>[r.id,s]));return t.filter(r=>r.n>0).sort((r,s)=>n.get(r.home)-n.get(s.home)||pn.indexOf(r.kind)-pn.indexOf(s.kind)||n.get(r.area)-n.get(s.area)||te.indexOf(r.sector)-te.indexOf(s.sector))}function eh(e,t,n){const r=te.reduce((a,c)=>a+t.employed[c],0)-Oi(t,n);if(r<=0)return;const s=_e(r,te.map(a=>t.employed[a])),o=[],i=(a,c)=>e.labour.jobs.find(l=>l.area===a&&l.sector===c);te.forEach((a,c)=>{let l=s[c];if(l<=0)return;t.employed[a]-=l;const d=e.labour.held.filter(h=>h.home===t.area&&h.kind===t.kind&&h.sector===a);for(const h of[...d.filter(p=>p.area===t.area),...d.filter(p=>p.area!==t.area)]){const p=Math.min(l,h.n);if(p<=0)continue;h.n-=p,l-=p;const g=i(h.area,a);if(g&&(g.filled-=p,o.push(g)),l<=0)break}if(l<=0)return;const u=e.labour.jobs.filter(h=>h.sector===a);for(const h of[...u.filter(p=>p.area===t.area),...u.filter(p=>p.area!==t.area)]){const p=Math.min(l,h.filled);if(h.filled-=p,l-=p,p>0&&o.push(h),l<=0)break}}),e.labour.held=e.labour.held.filter(a=>a.n>0),Rl(e,o)}function Fl(e,t,n,r){const s=t.size,o=Bl(t,n);return o>0&&(t.present=Math.max(0,Math.min(t.size,t.present-Math.round(o*t.present/s))),eh(e,t,r)),o}function Bl(e,t){let n=Math.min(t,e.size);const r=n;for(let o=0;o<6&&n>0;o++){const i=Math.min(n,e.underSix[o]);e.underSix[o]=e.underSix[o]-i,n-=i}const s=Math.min(n,e.stayedSixMonths);return e.stayedSixMonths-=s,n-=s,e.size-=r,r}const th=["zone"];function q(e,t){if(!Array.isArray(e))throw new Error("zone runs must be a list of [y, x0, x1]");const n=new Set;for(const r of e){if(!Array.isArray(r)||r.length!==3||!r.every(a=>Number.isInteger(a)))throw new Error(`malformed zone run ${JSON.stringify(r)}`);const[s,o,i]=r;if(s<0||s>=t.height||o<0||i<o||i>=t.width)throw new Error(`zone run ${JSON.stringify(r)} is malformed or outside the grid`);for(let a=o;a<=i;a++)n.add(s*t.width+a)}return[...n].sort((r,s)=>r-s)}function mt(e,t){const n=[];for(const r of e){const s=Math.floor(r/t),o=r%t,i=n[n.length-1];i&&i[0]===s&&i[2]===o-1?i[2]=o:n.push([s,o,o])}return n}function nh(e,t){let n=0,r=e.length-1;for(;n<=r;){const s=n+r>>1,o=e[s];if(o===t)return!0;o<t?n=s+1:r=s-1}return!1}function X(e,t){for(const n of e.areas)if(n.access==="playable"&&nh(n.cells,t))return n.id;return 0}function Ul(e,t){const n=new Set;for(const r of e.zones)if(r.id!==t)for(const s of q(r.runs,e.grid))n.add(s);return n}function rh(e,t,n){const r=Ul(e,n);return mt(q(t,e.grid).filter(s=>!r.has(s)&&X(e,s)>0),e.grid.width)}function sh(e,t){const n=new Map;for(const o of t){const i=X(e,o);n.set(i,(n.get(i)??0)+1)}let r=0,s=0;for(const[o,i]of n)o>0&&(i>s||i===s&&o<r)&&(r=o,s=i);return r}function Fo(e){if(!_r.includes(e))throw new Error(`unknown land use ${String(e)}`);return e}function Ja(e){if(e==="park")throw new W("zone_use_reserved","park land is designated by an event, not zoned by the player");return e}function yo(e,t){if(e.protected)throw new W("zone_protected",`zone ${e.id} is a protected site: it cannot ${t}`,{zone:e.id})}function oh(e,t){const n=[...new Set(t.cells)].sort((a,c)=>a-c);if(!n.length)throw new Error("a designated site needs at least one cell");Bo(e,n);const r=new Set(e.roads),s=new Set(e.structures.map(a=>a.cell)),o=new Set(e.cellWorks.map(a=>a.cell));for(const a of e.worksOrders)if(a.stage!=="done"&&a.stage!=="cancelled"){for(const c of a.path??[])r.add(c.cell);a.placement&&s.add(a.placement.cell)}for(const a of n){if(r.has(a))throw new W("cell_is_road",`cell ${a} is a road`,{cell:a});if(s.has(a))throw new W("cell_holds_structure",`cell ${a} already holds a structure`,{cell:a});if(o.has(a))throw new W("cell_has_works",`cell ${a} already has works underway`,{cell:a})}const i={id:e.nextZoneId,use:t.use,runs:[],cellCount:0,area:0,created:e.date,protected:!0,name:{kind:"custom",zh:t.name.zh,en:t.name.en}};return Uo(e,i,n),e.nextZoneId+=1,e.zones.push(i),i}function Bo(e,t,n){const r=Ul(e,n);for(const s of t){const o=`cell [${s%e.grid.width}, ${Math.floor(s/e.grid.width)}]`;if(X(e,s)===0)throw new W("cell_not_playable",`${o} is not in a playable area`,{cell:s});if(r.has(s))throw new W("cell_already_zoned",`${o} is already in another zone`,{cell:s})}}function Uo(e,t,n){t.runs=mt(n,e.grid.width),t.cellCount=n.length,t.area=sh(e,n)}const ih=["create_zone","edit_zone","remove_zone","rename_zone"],ah=e=>ih.includes(e.type);function Qa(e,t,n,r){if(!Es.includes(t))throw new Error(`unknown intensity ${String(t)}`);return t==="high"&&Wl(e,n,r),t}function Wl(e,t,n){if(!e.events.unlocked.includes(Tl))throw new W("high_intensity_locked","high intensity is not available yet");if(!n)throw new Error("high intensity needs the road network to check its avenue");if(!n(e,t))throw new W("high_intensity_needs_avenue","high intensity needs an avenue beside the zone")}function ch(e,t,n){if(e.cellWorks.some(s=>s.zone===t))return!0;const r=new Set(q(e.servicedLand,e.grid));return n.some(s=>r.has(s))}function lh(e,t,n){const r=s=>{const o=e.zones.find(i=>i.id===s);if(!o)throw new Error(`no zone ${s}`);return o};switch(t.type){case"create_zone":{const s=Ja(Fo(t.use)),o=q(t.runs,e.grid);if(!o.length)throw new W("zone_empty","a zone needs at least one cell");if(Bo(e,o),t.template!==void 0&&typeof t.template!="string")throw new Error("a zone template must be a precedent id");const i=t.intensity!==void 0?Qa(e,t.intensity,o,n):void 0,a={id:e.nextZoneId,use:s,runs:[],cellCount:0,area:0,created:e.date,...t.template!==void 0?{template:t.template}:{},...i&&i!=="standard"?{intensity:i}:{},name:{kind:"generic"}};Uo(e,a,o),e.nextZoneId+=1,e.zones.push(a);return}case"edit_zone":{const s=r(t.zone);yo(s,"be edited");const o=q(s.runs,e.grid),i=new Set(o),a=(t.add?q(t.add,e.grid):[]).filter(p=>!i.has(p)),c=new Set(t.remove?q(t.remove,e.grid):[]);Bo(e,a,s.id);const l=[...o,...a].filter(p=>!c.has(p)).sort((p,g)=>p-g);if(!l.length)throw new Error(`the edit would leave zone ${s.id} empty: remove it instead`);const d=t.use!==void 0?Ja(Fo(t.use)):s.use,u=t.intensity!==void 0?t.intensity:s.intensity??"standard";(t.intensity!==void 0||u==="high")&&Qa(e,u,l,n);const h=p=>Es.indexOf(p);if(h(u)>h(s.intensity??"standard")&&ch(e,s.id,o))throw new Error(`zone ${s.id} has formed land: its intensity can no longer be raised`);s.use=d,u==="standard"?delete s.intensity:s.intensity=u,Uo(e,s,l);return}case"remove_zone":{yo(r(t.zone),"be removed"),e.zones=e.zones.filter(s=>s.id!==t.zone);return}case"rename_zone":{const s=r(t.zone);if(yo(s,"be renamed"),t.name===null){s.name={kind:"generic"};return}const o=t.name;if(typeof o?.zh!="string"||typeof o.en!="string"||!o.zh.trim()||!o.en.trim())throw new Error("a zone name needs zh and en text, or null for the default");s.name={kind:"custom",zh:o.zh,en:o.en};return}default:throw new Error(`not a zone action: ${t.type}`)}}function Kl(e,t){if(!e.length)return null;let n=0,r=0;for(const s of e)n+=s%t,r+=Math.floor(s/t);return[n/e.length,r/e.length]}function dh(e,t){const n=t.grid;if(!Array.isArray(e))throw new Error("precedents: expected a list");const r=new Set;return e.map((s,o)=>{if(typeof s?.id!="string"||!s.id)throw new Error(`precedents[${o}]: id is missing`);if(r.has(s.id))throw new Error(`precedents: duplicate id ${s.id}`);if(r.add(s.id),!th.includes(s.kind))throw new Error(`${s.id}: kind ${s.kind} is not supported yet`);if(typeof s.name?.zh!="string"||typeof s.name?.en!="string")throw new Error(`${s.id}: name needs zh and en`);const i=Fo(s.use),a=s.geometry;let c=[];if(a?.kind==="square"){const[l,d]=Array.isArray(a.cell)?a.cell:[NaN,NaN];if(![l,d,a.side].every($=>Number.isInteger($))||a.side<1)throw new Error(`${s.id}: a square needs an integer cell and side`);const u=Math.floor((a.side-1)/2),h=Math.max(0,l-u),p=Math.min(n.width-1,l-u+a.side-1),g=Math.max(0,d-u),w=Math.min(n.height-1,d-u+a.side-1),_=[];for(let $=g;$<=w;$++)h<=p&&_.push([$,h,p]);c=q(_,n)}else if(a?.kind==="runs")c=q(a.runs,n);else if(a?.kind!=="unplaced")throw new Error(`${s.id}: geometry kind must be square, runs or unplaced`);if(a.kind!=="unplaced"&&!c.length)throw new Error(`${s.id}: its geometry has no cell inside the grid`);return{id:s.id,kind:"zone",name:{zh:s.name.zh,en:s.name.en},use:i,cells:c,centroid:Kl(c,n.width)}})}function uh(e,t,n,r){if(!t.cells.length||!t.centroid||e.use!==t.use||!e.cells.length)return null;const s=new Set(t.cells);let o=0;for(const u of e.cells)s.has(u)&&o++;const i=o/t.cells.length,[a,c]=Kl(e.cells,n),l=Math.hypot(a-t.centroid[0],c-t.centroid[1]),d=e.cells.length/t.cells.length;return i<r.min_overlap&&l>r.max_offset_cells||d<1/r.max_scale_ratio||d>r.max_scale_ratio?null:r.weights.overlap*i+r.weights.offset*Math.max(0,1-l/r.max_offset_cells)+r.weights.scale*(1-Math.abs(Math.log(d))/Math.log(r.max_scale_ratio))}function fh(e,t,n){const r=n.zoning.names,s=e.zones.filter(d=>d.name.kind!=="custom"),o=new Map(s.map(d=>[d.id,q(d.runs,e.grid)])),i=(d,u)=>uh({use:d.use,cells:o.get(d.id)},u,e.grid.width,r),a=new Set,c=new Set;for(const d of s){if(d.name.kind!=="precedent")continue;const u=d.name.precedent,h=t.find(p=>p.id===u);h&&!a.has(h.id)&&i(d,h)!==null&&(a.add(h.id),c.add(d.id))}const l=[];t.forEach((d,u)=>{if(!(d.kind!=="zone"||a.has(d.id)))for(const h of s){if(c.has(h.id))continue;const p=i(h,d);p!==null&&l.push({z:h,pi:u,sc:p})}}),l.sort((d,u)=>u.sc-d.sc||d.z.id-u.z.id||d.pi-u.pi);for(const{z:d,pi:u}of l){const h=t[u];c.has(d.id)||a.has(h.id)||(d.name={kind:"precedent",precedent:h.id},a.add(h.id),c.add(d.id))}for(const d of s)c.has(d.id)||(d.name={kind:"generic"})}const hh=(e,t)=>n=>fh(n.state,t,e),ph={industrial:{zh:"工业区",en:"industrial zone"},residential:{zh:"居住区",en:"residential zone"},commercial:{zh:"商业区",en:"commercial zone"},reserve:{zh:"储备用地",en:"reserve land"},park:{zh:"公园",en:"park"}};function mh(e,t,n){const r=t.name;if(r.kind==="custom")return{zh:r.zh,en:r.en};if(r.kind==="precedent"){const i=n.find(a=>a.id===r.precedent);if(i)return{...i.name}}const s=e.areas.find(i=>i.id===t.area),o=ph[t.use];return{zh:`${s?.name.zh??"?"} · ${o.zh} #${t.id}`,en:`${s?.name.en??"?"} · ${o.en} #${t.id}`}}const gh=["road","water_main","power_line","site_preparation","school","village_upgrade"],ln=["high","normal","low"],wh=["borrow_short","use_land_money","austerity"],Wo="fiscal.deficit",cr="fiscal.project_loan",bo=(e,t)=>{if(typeof e.name?.zh!="string"||typeof e.name?.en!="string")throw new Error(`${t}: name needs zh and en`);return{zh:e.name.zh,en:e.name.en}},vo=(e,t)=>{if(!Array.isArray(e))throw new Error(`${t}: expected a list`);const n=new Set;for(const[r,s]of e.entries()){if(typeof s?.id!="string"||!s.id)throw new Error(`${t}[${r}]: id is missing`);if(n.has(s.id))throw new Error(`${t}: duplicate id ${s.id}`);n.add(s.id)}return e};function ko(e,t,n,r){if(!Array.isArray(e))throw new Error(`${t}: ${n} must be a list`);const s=e.map(o=>({...r(o),from:ki(String(o.from))}));for(let o=1;o<s.length;o++)if(s[o].from<=s[o-1].from)throw new Error(`${t}: ${n} must be in date order`);return s}function _h(e,t){const n=vo(e.regimes,"fiscal_regimes").map(o=>{if(typeof o.tax!="object"||o.tax===null)throw new Error(`${o.id}: tax is missing`);const i=o.tax.value_added_rate??{};for(const d of gn)if(!(i[d]>=0&&i[d]<=1))throw new Error(`${o.id}: tax.value_added_rate.${d} must be in [0, 1]`);if(!(o.tax.local_share>=0&&o.tax.local_share<=1))throw new Error(`${o.id}: tax.local_share must be in [0, 1]`);if(!["sanctioned","grey","forbidden"].includes(o.land_for_recurring))throw new Error(`${o.id}: land_for_recurring is unknown`);const a=ko(o.grant_schedule,o.id,"grant_schedule",d=>{if(!(d.factor>=0))throw new Error(`${o.id}: a grant factor must be >= 0`);return{factor:d.factor}});if(!a.length)throw new Error(`${o.id}: grant_schedule is empty`);const c=ko(o.land_fee,o.id,"land_fee",d=>{if(!(d.per_m2_year>=0))throw new Error(`${o.id}: land_fee per_m2_year must be >= 0`);return{perM2Year:d.per_m2_year}}),l=ko(o.construction_credit,o.id,"construction_credit",d=>{if(!(d.limit_revenue_multiple>=0))throw new Error(`${o.id}: construction_credit limit_revenue_multiple must be >= 0`);if(!(d.bank_loan_share_max>=0&&d.bank_loan_share_max<=1))throw new Error(`${o.id}: construction_credit bank_loan_share_max must be in [0, 1]`);if(!(d.rate_month>=0))throw new Error(`${o.id}: construction_credit rate_month must be >= 0`);if(!Number.isInteger(d.grace_months)||d.grace_months<0)throw new Error(`${o.id}: construction_credit grace_months must be a whole number >= 0`);if(!Number.isInteger(d.term_months)||d.term_months<1)throw new Error(`${o.id}: construction_credit term_months must be a positive whole number`);return{limitRevenueMultiple:d.limit_revenue_multiple,bankLoanShareMax:d.bank_loan_share_max,rateMonth:d.rate_month,graceMonths:d.grace_months,termMonths:d.term_months}});return{id:o.id,name:bo(o,o.id),tax:{value_added_rate:{...i},local_share:o.tax.local_share},landFee:c,landForRecurring:o.land_for_recurring,credit:l,grantSchedule:a}});if(!n.some(o=>o.id===t.fiscal.start_regime))throw new Error(`params: fiscal.start_regime ${t.fiscal.start_regime} is not a regime`);const r=vo(e.projects,"projects").map(o=>{if(!gh.includes(o.kind))throw new Error(`${o.id}: unknown kind ${o.kind}`);const i=o.kind==="site_preparation"?"zone":"area";if(o.target!==i)throw new Error(`${o.id}: a ${o.kind} project targets a ${i}`);const a=t.projects[o.id];if(!a)throw new Error(`${o.id}: params.projects has no entry for it`);if(o.kind==="site_preparation"!=(a.budget_per_cell!==void 0))throw new Error(`${o.id}: site preparation is priced per cell, every other project by budget`);if(o.kind==="village_upgrade"!=(a.budget_per_m2!==void 0))throw new Error(`${o.id}: only a village upgrade is priced per m²`);return{id:o.id,name:bo(o,o.id),kind:o.kind,target:i}}),s=vo(e.teams,"teams").map(o=>{const i=Array.isArray(o.modes)?o.modes:[];if(!i.length||i.some(a=>a!=="pool"&&a!=="dedicated"))throw new Error(`${o.id}: modes must be pool and/or dedicated`);if(!t.teams[o.id])throw new Error(`${o.id}: params.teams has no entry for it`);if(o.event_only!==void 0&&typeof o.event_only!="boolean")throw new Error(`${o.id}: event_only must be true or false`);return{id:o.id,name:bo(o,o.id),modes:[...i],...o.event_only?{eventOnly:!0}:{}}});return{regimes:n,projects:r,teams:s}}function yh(e){const t=e.fiscal.start_balances;return{regime:e.fiscal.start_regime,balances:{general:t.general,land:t.land,debt:t.debt,forex:t.forex_usd},ledger:[],obligations:[],loans:[],projects:[],contracts:[],nextId:{obligation:1,loan:1,project:1,contract:1},projectLoan:"not_offered",loanWanted:!1,austerity:0}}function bh(e){return{...e,balances:{...e.balances},ledger:[...e.ledger],obligations:e.obligations.map(t=>({...t})),loans:e.loans.map(t=>({...t})),projects:e.projects.map(t=>({...t,...t.cells?{cells:t.cells.map(n=>[...n])}:{}})),contracts:e.contracts.map(t=>({...t})),nextId:{...e.nextId},...e.deficit?{deficit:{...e.deficit}}:{}}}function ue(e,t,n,r,s){const o=Math.round(r);return o===0?0:(e.fiscal.balances[n]+=o,e.fiscal.ledger.push({date:e.date,type:t,account:n,amount:o,ref:s}),o)}function Lt(e,t){const n=t.regimes.find(r=>r.id===e.fiscal.regime);if(!n)throw new Error(`no fiscal regime ${e.fiscal.regime}`);return n}function Hl(e,t,n){let r=0;for(const s of e)s.from<=t&&(r=n(s));return r}const As=(e,t)=>Hl(e.grantSchedule,t,n=>n.factor),Gl=(e,t)=>Hl(e.landFee,t,n=>n.perM2Year);function Ai(e,t){let n;for(const r of e.credit)r.from<=t&&(n=r);return n}const Ns=(e,t)=>e.from<=t&&(e.until===void 0||t<=e.until);function vr(e,t){return e.index==="wages"&&e.baseWage?Math.round(e.perMonth*t.labour.wage.state/e.baseWage):e.perMonth}function je(e,t){const n={id:e.fiscal.nextId.obligation++,...t,perMonth:Math.round(t.perMonth)};return e.fiscal.obligations.push(n),n}const Rs=(e,t)=>e.schedule.reduce((n,r)=>n+(r.date===t?r.principal+r.interest:0),0),It=(e,t)=>e.principal-(e.prepaid??0)-e.schedule.reduce((n,r)=>n+(r.date<t?r.principal:0),0),Vl=e=>e.fiscal.loans.reduce((t,n)=>t+It(n,e.date),0);function vh(e,t,n){if(!Number.isSafeInteger(n)||n<=0)throw new Error("repay_loans needs a positive whole amount");const r=Vl(e);if(n>r)throw new Error(`repaying ${n}: only ${r} is outstanding`);if(n>Ge(e,t))throw new Error(`repaying ${n} needs more than the money for projects`);let s=n;for(const o of[...e.fiscal.loans].sort((i,a)=>a.rate-i.rate||i.id-a.id)){const i=Math.min(s,It(o,e.date));i>0&&(kh(e,t,o,i),s-=i)}}function kh(e,t,n,r){const s=It(n,e.date),o=zn(e,t);let i=r;for(const u of["debt","land","general"]){const h=Math.min(i,o[u]);h>0&&(ue(e,"loan",u,-h,`repay.${n.id}`),i-=h)}if(i>0)throw new Error(`loan repayment ${n.id} short by ${i}`);n.prepaid=(n.prepaid??0)+r;const a=n.schedule.filter(u=>u.date>=e.date),c=_e(s-r,a.map(u=>u.principal));let l=s-r;const d=a.map((u,h)=>{const p={date:u.date,principal:c[h],interest:Math.round(l*n.rate)};return l-=c[h],p});n.schedule=[...n.schedule.filter(u=>u.date<e.date),...s>r?d:[]]}function Yl(e,t,n,r,s){const o=[];let i=e;const a=Math.floor(e/s);for(let c=0;c<r+s;c++){const l=c<r?0:c===r+s-1?i:a;o.push({date:n+c,principal:l,interest:Math.round(i*t)}),i-=l}return o}function Zl(e,t,n,r="line"){const s=e.fiscal.nextId.loan++,o={id:s,kind:"project",principal:t,rate:n.rateMonth,taken:e.date,origin:r,schedule:Yl(t,n.rateMonth,e.date+1,n.graceMonths,n.termMonths)};return e.fiscal.loans.push(o),ue(e,"loan","debt",t,`loan.${s}`),o}const $h=e=>e.history.revenue.slice(-12).reduce((t,n)=>t+n,0);function Jl(e,t,n){const r=Ai(Lt(e,n),e.date);if(!r)return 0;const s=e.fiscal.loans.reduce((l,d)=>l+(d.kind==="project"?It(d,e.date):0),0),o=r.limitRevenueMultiple*$h(e)-s,i=e.fiscal.loans.reduce((l,d)=>l+(d.kind==="project"&&(d.origin??"briefing")==="line"&&d.taken>=r.from?d.principal:0),0),a=Ql(e,r.from,e.date).total+Is(e),c=r.bankLoanShareMax*a-i;return Math.max(0,Math.floor(Math.min(o,c)))}function Ni(e,t,n,r){const s=Jl(e,t,n),o=Math.max(0,Math.min(Math.round(r),s));return o<=0?0:(Zl(e,o,Ai(Lt(e,n),e.date)),o)}function Ql(e,t,n){let r=0;for(const i of e.fiscal.ledger)i.type==="project"&&i.account!=="forex"&&i.date>=t&&i.date<=n&&(r+=Math.abs(i.amount));let s=0,o=0;for(const i of e.fiscal.loans)i.kind!=="project"||i.taken<t||i.taken>n||(i.origin==="line"?s+=i.principal:o+=i.principal);return{line:s,briefing:o,total:r,share:r>0?Math.min(1,s/r):0,briefingShare:r>0?Math.min(1,o/r):0}}const Ko=e=>e.length?e[e.length-1]:0;function Ls(e,t){const n=t.fiscal;let r=0,s=0,o=0;for(const i of e.pops)r+=i.stayedSixMonths,s+=i.present;for(const i of e.blocks)for(const a of i.cohorts)a.stage==="completed"&&(o+=a.m2);return Math.round(n.county_base_obligations_per_month+n.admin_per_resident_month*r+n.police_per_present_month*s+n.sanitation_per_m2_month*o)}const Sh=(e,t)=>{const n=e.history.obligationsDue.length?Ko(e.history.obligationsDue):Ls(e,t);return Math.round(t.fiscal.reserve_months*Math.max(0,pt(e,"reserve_months"))*n)},fe=e=>e.stage!=="done"&&e.stage!=="cancelled";function zn(e,t){const n=e.fiscal.balances;return{debt:n.debt,land:n.land,general:Math.max(0,n.general-Sh(e,t))}}const Is=e=>e.fiscal.projects.reduce((t,n)=>t+(fe(n)?n.budget-n.spent:0),0)+e.worksOrders.reduce((t,n)=>t+(n.stage==="queued"||n.stage==="working"?n.budget-n.spent:0),0);function Ge(e,t){const n=zn(e,t);return n.debt+n.land+n.general-Is(e)}function Xl(e,t,n,r){let s=n;const o=zn(e,t);for(const i of["debt","land","general"]){const a=Math.min(s,o[i]);a>0&&(ue(e,"project",i,-a,r),s-=a)}if(s>0)throw new Error(`project payment ${r} short by ${s}`)}function Ho(e,t){const n=e.history.revenue.slice(-12).reduce((s,o)=>s+o,0),r=e.fiscal.loans.reduce((s,o)=>s+(o.kind==="short"?It(o,e.date):0),0);return Math.max(0,Math.floor(t.fiscal.short_loan.revenue_multiple*n-r))}const zh=(e,t)=>{let n=0,r=e.length-1;for(;n<=r;){const s=n+r>>1,o=e[s];if(o===t)return!0;o<t?n=s+1:r=s-1}return!1};function ed(e,t,n){const r=q(t,e.grid);return n?r.filter(s=>zh(n.cells,s)):r}function td(e,t){const n=new Set(q(e.servicedLand,e.grid));for(const r of e.zones){const s=ed(e,r.runs,t);r.servicedShare=s.length?s.filter(o=>n.has(o)).length/s.length:0}}function nd(e,t){const n=new Set([...q(e.servicedLand,e.grid),...q(t,e.grid)]);e.servicedLand=mt([...n].sort((r,s)=>r-s),e.grid.width)}const Mh=["commit_project","set_project_priority","cancel_project","contract_team","buy_power","draw_credit","repay_loans"],Eh=e=>Mh.includes(e.type),rd=(e,t)=>{const n=e.projects[t];if(!n)throw new Error(`params: projects has no ${t}`);return n},$o=(e,t)=>{const n=e.fiscal.projects.find(r=>r.id===t);if(!n)throw new Error(`no project ${t}`);return n};function sd(e,t,n,r,s,o=!1){const i=e.fiscal;if(r.type==="commit_project"){const a=n.projects.find($=>$.id===r.template);if(!a)throw new Error(`no project template ${r.template}`);const c=rd(t,a.id);if(r.priority!==void 0&&!ln.includes(r.priority))throw new Error(`unknown priority ${r.priority}`);let l,d,u,h,p,g;if(a.target==="zone"){const $=e.zones.find(S=>S.id===r.zone);if(!$)throw new Error(`${a.id} needs an existing zone`);const b=new Set(q(e.servicedLand,e.grid));for(const S of i.projects)if(S.cells&&fe(S))for(const y of q(S.cells,e.grid))b.add(y);for(const S of e.cellWorks)b.add(S.cell);const k=ed(e,$.runs,s).filter(S=>!b.has(S));if(!k.length)throw new Error(`zone ${$.id} has no buildable cells left to service`);l=$.area,d=$.id,u=mt(k,e.grid.width),p=c.budget_per_cell*k.length,g=Math.max(1,Math.ceil(c.crew_per_cell*k.length))}else{const $=e.areas.find(b=>b.id===r.area);if(!$||$.access!=="playable")throw new Error(`${a.id} needs a playable area`);if(l=$.id,g=c.crew,a.kind==="village_upgrade"){if(i.projects.some(b=>b.kind===a.kind&&b.area===l&&fe(b)))throw new Error(`area ${l} already has a village upgrade under way`);if(h=Math.min(c.m2_max,Ti(e,l)),h<c.m2_min)throw new Error(`area ${l} has too little village floor to upgrade`);p=c.budget_per_m2*h}else p=c.budget}const w=c.forex_usd??0;if(w>i.balances.forex)throw new Error(`${a.id} needs ${w} USD of forex quota; ${i.balances.forex} is left`);const _=i.nextId.project++;w>0&&ue(e,"import","forex",-w,`project.${_}`),i.projects.push({id:_,template:a.id,kind:a.kind,area:l,...d!==void 0?{zone:d,cells:u}:{},...h!==void 0?{m2:h}:{},budget:Math.round(p),spent:0,crew:g,workTotal:c.work_months,workDone:0,crewBank:0,priority:r.priority??"normal",committed:e.date,stage:"committed"}),Ge(e,t)<0&&(i.loanWanted=!0)}else if(r.type==="set_project_priority"){if(!ln.includes(r.priority))throw new Error(`unknown priority ${r.priority}`);const a=$o(e,r.project);if(!fe(a))throw new Error(`project ${a.id} is ${a.stage}`);a.priority=r.priority}else if(r.type==="cancel_project"){const a=$o(e,r.project);if(!fe(a))throw new Error(`project ${a.id} is ${a.stage}`);a.stage="cancelled",delete a.waiting;const c=Math.round(t.fiscal.cancel_penalty*(a.budget-a.spent));c>0&&je(e,{kind:"transfer",perMonth:c,index:"none",from:e.date,until:e.date,createdBy:`cancel:project.${a.id}`});for(const l of i.contracts)l.project===a.id&&l.ends===void 0&&(l.ends=e.date);i.loanWanted&&Ge(e,t)>=0&&(i.loanWanted=!1)}else if(r.type==="contract_team"){const a=n.teams.find(u=>u.id===r.team);if(!a)throw new Error(`no team ${r.team}`);if(a.eventOnly&&!o)throw new Error(`${a.id} arrives only with its event`);if(!a.modes.includes(r.mode))throw new Error(`${a.id} does not work in ${r.mode} mode`);if(i.contracts.some(u=>u.team===a.id&&od(e,u)))throw new Error(`${a.id} already has a live contract`);const c=t.teams[a.id],l=i.nextId.contract++,d=e.date+c.mobilization_months;if(r.mode==="dedicated"){if(r.project===void 0)throw new Error("a dedicated contract names a project");const u=$o(e,r.project);if(!fe(u))throw new Error(`project ${u.id} is ${u.stage}`);if(u.contract!==void 0)throw new Error(`project ${u.id} already has a contract`);u.contract=l,i.contracts.push({id:l,team:a.id,mode:"dedicated",project:u.id,crew:c.crew,signed:e.date,starts:d})}else{if(r.project!==void 0)throw new Error("a pool contract names no project");const u=d+c.duration_months-1;i.contracts.push({id:l,team:a.id,mode:"pool",crew:c.crew,signed:e.date,starts:d,ends:u}),c.cost_per_month>0&&je(e,{kind:"service",perMonth:c.cost_per_month,index:"none",from:e.date,until:u,createdBy:`contract.${l}`})}}else if(r.type==="buy_power")Al(e,t,r);else if(r.type==="draw_credit"){if(!(r.amount>0)||!Number.isFinite(r.amount))throw new Error("draw_credit needs a positive amount");if(Ni(e,t,n,r.amount)<=0)throw new Error("the construction credit line has no room")}else if(r.type==="repay_loans")vh(e,t,r.amount);else throw new Error(`not a fiscal action: ${r.type}`)}function xh(e,t,n,r,s){const o=n.projects.find(d=>d.id===r);if(!o||o.target!=="area"||o.kind==="village_upgrade")throw new Error(`${r} is not an area project template`);const i=e.areas.find(d=>d.id===s);if(!i||i.access!=="playable")throw new Error(`${r} needs a playable area`);const a=rd(t,o.id),c=e.fiscal,l={id:c.nextId.project++,template:o.id,kind:o.kind,area:s,budget:0,spent:0,crew:a.crew,workTotal:a.work_months,workDone:0,crewBank:0,priority:"normal",committed:e.date,stage:"committed",cofinanced:!0};return c.projects.push(l),l}function Th(e,t){const n=e.fiscal.projects.find(r=>r.id===t);if(!n||!n.cofinanced||!fe(n))return!1;n.stage="cancelled",delete n.waiting;for(const r of e.fiscal.contracts)r.project===n.id&&r.ends===void 0&&(r.ends=e.date);return!0}function od(e,t){if(t.ends!==void 0)return e.date<=t.ends;const n=e.fiscal.projects.find(r=>r.id===t.project);return!!n&&fe(n)}function id(e,t){const n=Ko(e.history.revenue),r=Ko(e.history.obligationsDue),s=zn(e,t),o=Is(e),i={baseline:Ls(e,t),debt_service:e.fiscal.loans.reduce((a,c)=>a+Rs(c,e.date),0),payroll:0,service:0,maintenance:0,transfer:0,arrears:0,compensation:0};for(const a of e.fiscal.obligations)Ns(a,e.date)&&(i[a.kind]+=vr(a,e));return{recurring:{revenue:n,due:r,available:n-r,perYear:12*(n-r)},projects:{funds:s.debt+s.land+s.general,unspent:o,available:s.debt+s.land+s.general-o},importAccessUSD:e.fiscal.balances.forex,borrowingCapacity:Ho(e,t),obligationsByKind:i,loans:e.fiscal.loans.map(a=>({id:a.id,kind:a.kind,outstanding:It(a,e.date),schedule:a.schedule}))}}const Go=e=>"prologueTurn"in e.trigger&&e.trigger.prologueTurn===0&&!e.recurring;function jh(e,t){let n=0;const r=s=>(!s.requires||e.events.unlocked.includes(s.requires))&&(!s.until||!e.events.unlocked.includes(s.until));for(const s of t){if(!Go(s)||e.events.fired.some(i=>i.id===s.id)||!r(s))continue;e.events.fired.push({id:s.id,date:e.date});for(const i of s.effects){if(i.kind!=="unlock")throw new Error(`${s.id}: a turn-0 beat fires at init and can only unlock (§5.8)`);e.events.unlocked.includes(i.key)||e.events.unlocked.push(i.key)}if(!s.card)continue;const o={id:`${s.id}@${pe(e.date)}.${n++}`,card:s.id,options:s.card.options.map(i=>i.id),interrupting:s.card.interrupting,raisedAt:e.date};s.card.interrupting||(o.expires=e.date+(3-e.subStep)),e.pendingCards.push(o)}}function Vo(e,{width:t,height:n}){const r=e%t,s=[];return r>0&&s.push(e-1),r+1<t&&s.push(e+1),e>=t&&s.push(e-t),e<t*(n-1)&&s.push(e+t),s}function is(e,t){if(!Number.isSafeInteger(e)||e<0||e>=t.width*t.height)throw new Error(`invalid network cell ${e}`)}function ad(e,t){const n=new Set(t),r=new Map;for(const s of[...n].sort((o,i)=>o-i)){if(is(s,e),r.has(s))continue;const o=[s];r.set(s,s);for(let i=0;i<o.length;i++)for(const a of Vo(o[i],e))n.has(a)&&!r.has(a)&&(r.set(a,s),o.push(a))}return{grid:e,component:r}}function Ps(e,t,n){if(!Number.isSafeInteger(n)||n<1)throw new Error("invalid frontage depth");const r=new Set(t),s=new Map;for(const i of r){if(is(i,e.grid),e.component.has(i)){r.delete(i);continue}const a=Vo(i,e.grid).flatMap(c=>e.component.has(c)?[e.component.get(c)]:[]);a.length&&s.set(i,{component:Math.min(...a),depth:1})}const o=[...s.keys()].sort((i,a)=>s.get(i).component-s.get(a).component||i-a);for(let i=0;i<o.length;i++){const a=o[i],{component:c,depth:l}=s.get(a);if(!(l>=n))for(const d of Vo(a,e.grid))r.has(d)&&!s.has(d)&&(s.set(d,{component:c,depth:l+1}),o.push(d))}return s}function cd(e,t,n,r){const s=new Map,o=new Map,i=new Map,a=c=>{if(!Number.isSafeInteger(c)||c<0)throw new Error("invalid utility amount")};for(const[c,l]of n){a(l),is(c,e.grid);const d=e.component.get(c);d!==void 0&&s.set(d,(s.get(d)??0)+l)}for(const[c,l]of r){a(l),is(c,e.grid),i.set(c,0);const d=t.get(c)?.component;d===void 0||!s.has(d)||(o.has(d)||o.set(d,[]),o.get(d).push(c))}for(const[c,l]of o){l.sort((h,p)=>h-p);const d=l.map(h=>r.get(h)),u=_e(Math.min(s.get(c),d.reduce((h,p)=>h+p,0)),d);l.forEach((h,p)=>i.set(h,u[p]))}return i}const Ri=["water_source","power_source","facility","power_substation","power_station"],Li=["power_substation","power_station","facility"],Xa=["normal","push","all_out"],J=e=>e.stage==="queued"||e.stage==="working",Ch=e=>({...e,...e.path?{path:e.path.map(t=>({...t}))}:{},...e.placement?{placement:{...e.placement}}:{},...e.paceBase?{paceBase:{...e.paceBase}}:{}}),Oh=["water","power"],Ah=["power"],Ii={water:["water_source"],power:["power_source","power_substation"]},Nh=e=>e.workDone===0?"planned":e.workDone<e.workTotal?"servicing":"serviced",Pi=(e,t)=>Number.isSafeInteger(e)&&e>=t;function Yo(e,t){return Number.isSafeInteger(t)&&t>=0&&t<e.grid.width*e.grid.height}function Rh(e,t){let n=0,r=e.length-1;for(;n<=r;){const s=n+r>>1,o=e[s];if(o===t)return!0;o<t?n=s+1:r=s-1}return!1}function Lh(e,t,n,r=()=>!0){if(!Pi(t,0))throw new Error(`invalid work units: ${t}`);const s=e.cellWorks.filter(i=>i.stage!=="serviced"&&n.has(i.cell)&&r(i)).sort((i,a)=>n.get(i.cell).depth-n.get(a.cell).depth||i.cell-a.cell),o=[];for(const i of s){if(t===0)break;const a=Math.min(t,i.workTotal-i.workDone);i.workDone+=a,t-=a,i.stage=Nh(i),i.stage==="serviced"&&o.push(i.cell)}return o.length&&nd(e,mt(o.sort((i,a)=>i-a),e.grid.width)),t}function qs(e,t){if(!Ri.includes(t.kind))throw new Error(`unknown structure kind ${t.kind}`);if(!Yo(e,t.cell)||!Yo(e,t.attach))throw new W("cell_off_grid","structure cell off the grid");if(e.zones.some(o=>o.protected&&q(o.runs,e.grid).includes(t.cell)))throw new W("cell_protected_site",`cell ${t.cell} is a protected site`,{cell:t.cell});if(!e.areas.some(o=>o.access==="playable"&&Rh(o.cells,t.cell)))throw new W("cell_not_playable",`cell ${t.cell} is not playable land`,{cell:t.cell});const n=e.grid.width,r=t.attach-t.cell;if(!(r===0||r===n||r===-n||Math.abs(r)===1&&Math.floor(t.attach/n)===Math.floor(t.cell/n)))throw new W("attach_not_adjacent",`attach cell ${t.attach} does not touch cell ${t.cell}`,{cell:t.cell});if(!Pi(t.capacity,0))throw new Error(`invalid capacity: ${t.capacity}`);if(t.kind==="facility"!=(typeof t.facility=="string"&&t.facility.length>0))throw new Error("a facility, and only a facility, names its facility type")}function Ih(e,t){qs(e,t);const n={id:e.nextStructureId++,kind:t.kind,cell:t.cell,attach:t.attach,capacity:t.capacity,...t.kind==="facility"?{facility:t.facility}:{},placed:e.date};return e.structures=[...e.structures,n],n}const ec=e=>new Map([...e].sort((t,n)=>t[0]-n[0]));function ot(e,t,n={}){const r=t.routes.filter(l=>l.kind==="road").flatMap(l=>l.cells),s=ad(e.grid,[...r,...e.roads,...n.roads??[]]),o=new Map;for(const l of e.zones)for(const[d,u]of Ps(s,q(l.runs,e.grid),t.maxFrontageDepth))o.has(d)||o.set(d,u);const i=new Set(q(e.servicedLand,e.grid)),a={},c={};for(const l of Oh){const d=new Map;for(const p of e.structures)Ii[l].includes(p.kind)&&d.set(p.attach,(d.get(p.attach)??0)+p.capacity);a[l]=ec(d);const u=n.demand?.[l]??new Map;for(const[p,g]of u)if(!Yo(e,p)||!Pi(g,0))throw new Error(`invalid ${l} demand at ${p}`);const h=cd(s,o,d,new Map([...u].filter(([p])=>i.has(p))));for(const p of u.keys())h.has(p)||h.set(p,0);c[l]=ec(h)}return{roads:s,frontage:new Map([...o].sort((l,d)=>l[0]-d[0])),sources:a,supply:c}}const Ph=["deal_maker","cautious"],tc=1;function qh(e,t){let n=0;for(const[,o,i]of e)n+=i-o+1;const r=new Uint32Array(n);let s=0;for(const[o,i,a]of e)for(let c=i;c<=a;c++)r[s++]=o*t+c;return r.sort()}const Dh=()=>Object.fromEntries(te.map(e=>[e,0])),nc=()=>Object.fromEntries(te.map(e=>[e,[]])),rc=e=>typeof e=="number"&&Number.isInteger(e)&&e>=0;function Fh(){return{months:[],registered:[],resident:[],present:[],migrants:[],jobs:nc(),employed:nc(),rentalBeds:[],crowding:[],rent:[],underConstructionM2:[],illegalShare:[],inflow:[],outflow:[],firmJobs:[],firmStaffed:[],output:[],exports:[],valueAdded:[],gdp:[],revenue:[],obligationsDue:[],baselineDue:[],obligationsPaid:[],projectSpend:[],reserve:[],debtOutstanding:[],austerity:[],vacancies:[],turnedAway:[],servicePosts:[],constructionPosts:[],electricity:[],gdpSector:{primary:[],secondary:[],tertiary:[],construction:[]}}}function Bh(e){if(!Array.isArray(e))throw new Error("leaders: expected a list");const t=new Set,n=e.map((r,s)=>{if(typeof r?.id!="string"||!r.id)throw new Error(`leaders[${s}]: id is missing`);if(t.has(r.id))throw new Error(`leaders: duplicate id ${r.id}`);if(t.add(r.id),r.fictional!==!0)throw new Error(`${r.id}: leaders are fictional composites; set fictional: true`);if(typeof r.name?.zh!="string"||typeof r.name?.en!="string")throw new Error(`${r.id}: name needs zh and en`);if(r.role!=="secretary"&&r.role!=="mayor")throw new Error(`${r.id}: role must be secretary or mayor`);const o=Array.isArray(r.traits)?r.traits:[];for(const i of o)if(!Ph.includes(i))throw new Error(`${r.id}: unknown trait ${i}`);if(!(typeof r.rapport=="number"&&r.rapport>=-100&&r.rapport<=100))throw new Error(`${r.id}: rapport must be in [-100, 100]`);if(r.replacement_for!==void 0&&r.replacement_for!==r.role)throw new Error(`${r.id}: replacement_for must be its own role (${r.role})`);return{id:r.id,name:{zh:r.name.zh,en:r.name.en},role:r.role,traits:[...o],rapport:r.rapport,...r.replacement_for?{replacementFor:r.replacement_for}:{}}});for(const r of["secretary","mayor"])if(n.filter(s=>s.role===r&&!s.replacementFor).length>1)throw new Error(`leaders: more than one ${r} in office`);return n}function ld(e){const{scenario:t,areas:n,start:r,params:s}=e;if(t.months_per_turn!==3)throw new Error("the slice has three monthly sub-steps per turn (§2)");if(!Number.isInteger(t.turns)||t.turns<=0)throw new Error("scenario.turns must be a positive integer");if(n.format!==tc)throw new Error(`slice_areas.json format ${n.format}, expected ${tc}`);const o=ki(t.start);if(o%3!==0)throw new Error(`the start month ${t.start} is not the first month of a quarter`);const i=s.eras.findIndex(b=>b.id===r.era);if(i<0)throw new Error(`start era ${r.era} is not in params.eras`);const a=new Set,c=n.areas.map(b=>{if(a.has(b.id))throw new Error(`duplicate area id ${b.id}`);a.add(b.id);const k=qh(b.runs,n.grid.width);if(k.length!==b.cell_count)throw new Error(`area ${b.id}: runs give ${k.length} cells, not ${b.cell_count}`);return{id:b.id,key:b.key,name:{zh:b.name.zh,en:b.name.en},cells:k,access:b.access,...b.flag?{flag:b.flag}:{},utilities:{waterCap:0,powerCap:0},facilities:{schoolPlaces:0,clinicVisits:0,policePosts:0},illegalFloorShare:0,serviceGap:0,roadKm:0}}),l=[],d=[],u=[],h=[],p=[],g=new Map(r.areas.map(b=>[b.area,b]));for(const b of c){const k=g.get(b.id);if(!k)continue;if(b.access!=="playable")throw new Error(`area ${b.id} is card-only and has no pops (§6.1)`);for(const L of pn){const I=k.pops[L];if(!rc(I))throw new Error(`start area ${b.id}: pops.${L} must be a count`);I!==0&&l.push({area:b.id,kind:L,registration:El[L],size:I,stayedSixMonths:I,underSix:[0,0,0,0,0,0],present:I,employed:Dh(),wage:0,savings:0,mood:.5})}for(const L of te){const I=k.base_jobs[L];if(!rc(I))throw new Error(`start area ${b.id}: base_jobs.${L} must be a count`);h.push({area:b.id,sector:L,jobs:I})}const S=[];for(const L of or){const I=k.housing_m2[L];if(!(I>=0))throw new Error(`start area ${b.id}: housing_m2.${L} must be >= 0`);I>0&&S.push({era:i,use:Gt[L],stage:"completed",legality:"permitted",m2:I,archetype:L})}const y=k.utilities;if(!y||!(y.water_m3_day>=0)||!(y.power_kw>=0))throw new Error(`start area ${b.id}: utilities need water_m3_day and power_kw >= 0`);b.utilities={waterCap:y.water_m3_day,powerCap:y.power_kw},d.push({blockId:b.id,cell:b.cells[0]??0,area:b.id,cohorts:S,events:[],rightsSummary:r.rights.map(L=>({...L}))}),u.push({area:b.id,footprintM2:k.village_footprint_m2});const v=Cs(d[d.length-1],s),M=l.filter(L=>L.area===b.id),E={local:M.reduce((L,I)=>L+(nt(I.kind)?0:I.size),0),rental:M.reduce((L,I)=>L+(nt(I.kind)?I.size:0),0)},C=E.rental/Math.max(1,v.rental),j=s.housing;p.push({area:b.id,beds:v,occupants:E,crowding:C,rent:j.base_rent*Math.pow(Math.max(C,j.crowding_floor),j.rent_elasticity),turnedAway:0})}for(const b of r.areas)if(!a.has(b.area))throw new Error(`start names unknown area ${b.area}`);const w=s.migration.network_lag_months,_=b=>l.filter(k=>k.kind===b).reduce((k,S)=>k+S.size,0),$={date:o,turn:0,subStep:0,scenario:{start:o,turns:t.turns,monthsPerTurn:t.months_per_turn},grid:{width:n.grid.width,height:n.grid.height},areas:c,pops:l,blocks:d,villagePlots:u,labour:{wage:{...s.labour.wage_start},jobs:[],baseJobs:h,held:[],servicePosts:[]},housing:p,migration:{stockLag:{migrant_factory:Array(w).fill(_("migrant_factory")),migrant_construction:Array(w).fill(_("migrant_construction"))}},policy:{permitRegime:r.policy.permit_regime,enforcement:r.policy.enforcement},zones:[],nextZoneId:1,firms:[],nextFirmId:1,fiscal:yh(s),servicedLand:[],cellWorks:[],structures:[],nextStructureId:1,roads:[],worksOrders:[],nextOrderId:1,requisitioned:[],power:{purchases:[]},crew:[],growth:{carry:0},events:{fired:[],unlocked:[]},sez:{},shekou:{captured:0,jobs:0,carry:0},leadership:{leaders:(e.leaders??[]).filter(b=>!b.replacementFor).map(sc),entangled:[],bench:(e.leaders??[]).filter(b=>b.replacementFor).map(sc)},climate:{reformWind:s.climate.reform_wind,scrutiny:0,overQuarters:0},sweep:{},reviews:{held:[],vetoes:[]},falls:[],orders:{factor:1},pendingCards:[],answered:[],actionLog:[],history:Fh()};return e.events&&jh($,e.events),$}const sc=e=>({id:e.id,name:{...e.name},role:e.role,traits:[...e.traits],disciplineRisk:0,rapport:e.rapport,standing:50}),oc=e=>({...e,options:[...e.options],...e.payload?{payload:JSON.parse(JSON.stringify(e.payload))}:{}}),ic=(e,t)=>Object.fromEntries(te.map(n=>[n,t(e[n])]));function qi(e){const t=e.history;return{...e,scenario:{...e.scenario},grid:{...e.grid},areas:e.areas.map(n=>({...n,name:{...n.name},utilities:{...n.utilities},facilities:{...n.facilities}})),pops:e.pops.map(n=>({...n,underSix:[...n.underSix],employed:{...n.employed}})),blocks:e.blocks.map(n=>({...n,cohorts:n.cohorts.map(r=>({...r})),events:[...n.events],rightsSummary:n.rightsSummary.map(r=>({...r}))})),villagePlots:e.villagePlots.map(n=>({...n})),labour:{wage:{...e.labour.wage},jobs:e.labour.jobs.map(n=>({...n})),baseJobs:e.labour.baseJobs.map(n=>({...n})),held:e.labour.held.map(n=>({...n})),servicePosts:e.labour.servicePosts.map(n=>({...n}))},housing:e.housing.map(n=>({...n,beds:{...n.beds},occupants:{...n.occupants}})),migration:{stockLag:{migrant_factory:[...e.migration.stockLag.migrant_factory],migrant_construction:[...e.migration.stockLag.migrant_construction]}},policy:{...e.policy},zones:e.zones.map(n=>({...n,runs:n.runs.map(r=>[...r]),name:{...n.name}})),firms:e.firms.map(n=>({...n,...n.terms?{terms:{...n.terms}}:{}})),fiscal:bh(e.fiscal),servicedLand:e.servicedLand.map(n=>[...n]),cellWorks:e.cellWorks.map(n=>({...n})),structures:e.structures.map(n=>({...n})),roads:[...e.roads],worksOrders:e.worksOrders.map(Ch),requisitioned:[...e.requisitioned],power:{purchases:e.power.purchases.map(n=>({...n}))},crew:e.crew.map(n=>({...n})),...e.roadClass?{roadClass:{track:[...e.roadClass.track],street:[...e.roadClass.street],avenue:[...e.roadClass.avenue]}}:{},growth:{...e.growth},events:{fired:[...e.events.fired],unlocked:[...e.events.unlocked],...e.events.modifiers?{modifiers:e.events.modifiers.map(n=>({...n}))}:{}},sez:{...e.sez},shekou:{...e.shekou},leadership:{leaders:e.leadership.leaders.map(n=>({...n,name:{...n.name},traits:[...n.traits]})),entangled:[...e.leadership.entangled],bench:e.leadership.bench.map(n=>({...n,name:{...n.name},traits:[...n.traits]}))},climate:{...e.climate},sweep:{...e.sweep},reviews:{held:[...e.reviews.held],vetoes:[...e.reviews.vetoes]},falls:[...e.falls],orders:{...e.orders},...e.ended?{ended:{...e.ended}}:{},pendingCards:e.pendingCards.map(oc),answered:e.answered.map(n=>({card:oc(n.card),option:n.option})),actionLog:[...e.actionLog],history:{months:[...t.months],registered:[...t.registered],resident:[...t.resident],present:[...t.present],migrants:[...t.migrants],jobs:ic(t.jobs,n=>[...n]),employed:ic(t.employed,n=>[...n]),rentalBeds:[...t.rentalBeds],crowding:[...t.crowding],rent:[...t.rent],underConstructionM2:[...t.underConstructionM2],illegalShare:[...t.illegalShare],inflow:[...t.inflow],outflow:[...t.outflow],firmJobs:[...t.firmJobs],firmStaffed:[...t.firmStaffed],output:[...t.output],exports:[...t.exports],valueAdded:[...t.valueAdded],gdp:[...t.gdp],revenue:[...t.revenue],obligationsDue:[...t.obligationsDue],baselineDue:[...t.baselineDue],obligationsPaid:[...t.obligationsPaid],projectSpend:[...t.projectSpend],reserve:[...t.reserve],debtOutstanding:[...t.debtOutstanding],austerity:[...t.austerity],vacancies:[...t.vacancies],turnedAway:[...t.turnedAway],servicePosts:[...t.servicePosts],constructionPosts:[...t.constructionPosts],electricity:[...t.electricity],gdpSector:{primary:[...t.gdpSector.primary],secondary:[...t.gdpSector.secondary],tertiary:[...t.gdpSector.tertiary],construction:[...t.gdpSector.construction]},...t.freightUnmet?{freightUnmet:Object.fromEntries(Object.entries(t.freightUnmet).map(([n,r])=>[n,[...r]]))}:{}}}}function Zn(e){return e.turn>=e.scenario.turns||e.ended!==void 0}function Uh(e,t){let n=0,r=e.length-1;for(;n<=r;){const s=n+r>>1,o=e[s];if(o===t)return!0;o<t?n=s+1:r=s-1}return!1}function Di(e,t){const n=e.areas.filter(l=>l.access==="playable"),r=new Map;if(!t){const l=Math.min(...n.map(d=>d.id));for(const d of n)r.set(d.id,l);return r}const s=ad(e.grid,[...t.routes.filter(l=>l.kind==="road").flatMap(l=>l.cells),...e.roads]),o=new Map(n.map(l=>[l.id,l.id])),i=l=>{let d=l;for(;o.get(d)!==d;)d=o.get(d);return o.set(l,d),d},a=(l,d)=>{const u=i(l),h=i(d);u!==h&&o.set(Math.max(u,h),Math.min(u,h))},c=new Map;for(const[l,d]of s.component){const u=n.find(p=>Uh(p.cells,l));if(!u)continue;const h=c.get(d);h===void 0?c.set(d,u.id):a(h,u.id)}for(const l of n)r.set(l.id,i(l.id));return r}const ac=["hong_kong","mainland"];function dd(e,t,n){return e.freight&&e.works?.roads&&t&&n?.length?{gateways:n,network:t,freight:e.freight,classes:e.works.roads.classes}:void 0}function Wh(e,t,n,r){if(!Array.isArray(e))throw new Error("gateways: expected a list");const s=r.grid.width,o=new Set,i=new Set;return e.map((a,c)=>{const l=a?.id;if(typeof l!="string"||!l.startsWith("gateway.")||o.has(l))throw new Error(`gateways[${c}]: bad or duplicate id`);if(o.add(l),typeof a.name?.zh!="string"||typeof a.name?.en!="string")throw new Error(`${l}: name needs zh and en`);if(!ac.includes(a.faces))throw new Error(`${l}: faces must be ${ac.join(" or ")}`);if(a.mode!=="rail"&&a.mode!=="road")throw new Error(`${l}: mode must be rail or road`);const d=`${a.faces}:${a.mode}`;if(i.has(d))throw new Error(`${l}: a second ${a.mode} gateway facing ${a.faces}`);i.add(d);const u=a.capacity_t_month;for(const p of["in","out"])if(!Number.isSafeInteger(u?.[p])||u[p]<0)throw new Error(`${l}: capacity_t_month.${p} must be a whole number >= 0`);if(!Array.isArray(a.claims)||!a.claims.length||!a.claims.every(p=>typeof p?.id=="string"&&p.use==="design_note"))throw new Error(`${l}: every claim is cited as design_note (capacities are placeholders)`);let h;if(a.at==="site"){const p=t.find(g=>g.id===a.site);if(!p)throw new Error(`${l}: no placed site ${a.site}`);h=p.cell[1]*s+p.cell[0]}else if(a.at?.route_end==="first"||a.at?.route_end==="last"){const p=n.routes.find(g=>g.id===a.site);if(!p)throw new Error(`${l}: no start route ${a.site}`);h=a.at.route_end==="first"?p.cells[0]:p.cells[p.cells.length-1]}else throw new Error(`${l}: at must be site or { route_end: first | last }`);return{id:l,name:{zh:a.name.zh,en:a.name.en},site:a.site,cell:h,faces:a.faces,mode:a.mode,capacity:{in:u.in,out:u.out},claims:a.claims.map(p=>({id:p.id,use:p.use}))}})}function Fi(e,t){const n=new Map;for(const r of t.routes)if(r.kind==="road")for(const s of r.cells)n.set(s,r.class??"street");for(const r of e.roads)n.has(r)||n.set(r,"street");if(e.roadClass)for(const r of _t)for(const s of e.roadClass[r])n.has(s)&&n.set(s,r);return n}function Kh(e,t,n){const r=e.roadClass??(e.roadClass={track:[],street:[],avenue:[]});for(const s of _t)r[s]=r[s].filter(o=>o!==t);r[n]=[...r[n],t].sort((s,o)=>s-o)}const Hh=(e,t,n)=>{const r=[],s=e%t;return s>0&&r.push(e-1),s+1<t&&r.push(e+1),e>=t&&r.push(e-t),e<t*(n-1)&&r.push(e+t),r};class Gh{a=[];get size(){return this.a.length}above=(t,n)=>this.a[t][0]>this.a[n][0]||this.a[t][0]===this.a[n][0]&&this.a[t][1]<this.a[n][1];swap(t,n){const r=this.a[t];this.a[t]=this.a[n],this.a[n]=r}push(t){this.a.push(t);for(let n=this.a.length-1;n>0;){const r=n-1>>1;if(!this.above(n,r))break;this.swap(n,r),n=r}}pop(){const t=this.a[0],n=this.a.pop();if(this.a.length){this.a[0]=n;for(let r=0;;){const s=2*r+1,o=s+1;let i=r;if(s<this.a.length&&this.above(s,i)&&(i=s),o<this.a.length&&this.above(o,i)&&(i=o),i===r)break;this.swap(r,i),r=i}}return t}}function Vh(e,t,n,r){const s=new Map,o=new Map,i=new Gh,a=new Set;for(const c of[...r].sort((l,d)=>l-d)){const l=n.get(c);l===void 0||s.has(c)||(s.set(c,l),o.set(c,c),i.push([l,c]))}for(;i.size;){const[c,l]=i.pop();if(!(a.has(l)||c!==s.get(l))){a.add(l);for(const d of Hh(l,e,t)){const u=n.get(d);if(u===void 0||a.has(d))continue;const h=Math.min(c,u);h>(s.get(d)??-1)&&(s.set(d,h),o.set(d,u<c?d:o.get(l)),i.push([h,d]))}}}return{width:s,via:o}}const cc=new WeakMap;function Yh(e){const t=e.areas[0].cells;let n=cc.get(t);if(!n){n=new Int32Array(e.grid.width*e.grid.height).fill(-1);for(const r of e.areas)if(r.access==="playable")for(const s of r.cells)n[s]=r.id;cc.set(t,n)}return n}function Zh(e,t,n){const r=Yh(e),s=e.grid.width,o=e.grid.height,i=new Map;for(const a of t){const c=a%s,l=Math.floor(a/s);for(let d=Math.max(0,l-n);d<=Math.min(o-1,l+n);d++)for(let u=Math.max(0,c-n);u<=Math.min(s-1,c+n);u++){const h=r[d*s+u];if(h>=0){let p=i.get(h);p||i.set(h,p=new Set),p.add(a)}}}return new Map([...i].sort((a,c)=>a[0]-c[0]).map(([a,c])=>[a,[...c].sort((l,d)=>l-d)]))}function Ds(e,t){const n=Fi(e,t.network),r=new Map;for(const[l,d]of n)r.set(l,t.classes[d].capacity_t_month);const s=Zh(e,n.keys(),t.network.maxFrontageDepth),o=e.grid.width,i=e.grid.height,a=t.freight.yard_cells,c=t.gateways.map(l=>{const d=l.cell%o,u=Math.floor(l.cell/o),h=[...r.keys()].filter(p=>Math.abs(p%o-d)+Math.abs(Math.floor(p/o)-u)<=a);return{gateway:l,...Vh(o,i,r,h)}});return{reach:c,access:s,path(l,d){const u=c.find(g=>g.gateway===d);let h=0,p;for(const g of s.get(l)??[]){const w=u.width.get(g)??0;w>h&&(h=w,p=u.via.get(g))}return p===void 0?{capacity:h}:{capacity:h,weakest:p}}}}function ud(e,t,n){const r=[],s=new Map;for(const a of[...n].sort((c,l)=>c.area-l.area)){if(!(a.t>0))continue;const c=e.gateways.find(g=>g.faces===a.face&&g.mode===a.mode),l=e.gateways.find(g=>g.faces===a.face&&g.mode!==a.mode),d=g=>g?t.path(a.area,g).capacity:0,u=d(c)>0&&d(c)>=d(l)?c:d(l)>0?l:void 0,h=`${a.area}:${a.face}:${a.dir}:${u?.id??""}`,p=s.get(h);if(p!==void 0){r[p].demand+=a.t,r[p].flow+=a.t;continue}s.set(h,r.push({area:a.area,face:a.face,dir:a.dir,...u?{gateway:u.id}:{},demand:a.t,flow:a.t})-1)}const o=new Map;r.forEach((a,c)=>{if(a.gateway===void 0)return;const l=e.gateways.find(h=>h.id===a.gateway),d=`${l.id}:${a.dir}`;(o.get(d)??(o.set(d,[]),o.get(d))).push({i:c,want:Math.min(a.demand,t.path(a.area,l).capacity)})});const i=[];for(const a of e.gateways)for(const c of["in","out"]){const l=o.get(`${a.id}:${c}`)??[],d=a.capacity[c],h=l.reduce((p,g)=>p+g.want,0)<=d?l.map(p=>p.want):_e(d,l.map(p=>p.want));l.forEach((p,g)=>{r[p.i].flow=Math.min(p.want,h[g])}),i.push({gateway:a.id,dir:c,capacity:d,demand:l.reduce((p,g)=>p+r[g.i].demand,0),flow:l.reduce((p,g)=>p+r[g.i].flow,0)})}return{areas:r,gateways:i}}function lc(e,t,n,r){let s=0,o=0;for(const i of e.areas)i.area===t&&i.dir===n&&i.face===r&&(s+=i.demand,o+=i.flow);return s>0?Math.min(1,o/s):1}function Fs(e,t){return e.premises==="existing"?void 0:t.by_archetype[e.archetype]}function Jh(e,t,n,r){const s=new Map,o=(i,a,c,l,d)=>{const u=`${i}:${a}:${c}:${l}`,h=s.get(u);h?h.t+=d:s.set(u,{area:i,face:a,mode:c,dir:l,t:d})};for(const[i,a]of r){const c=Fs(i,n.freight);if(!c||a<=0)continue;const l=t.industry.by_ownership[i.ownership],d=a*l.output_per_job_month*l.export_share*c.t_per_yuan,u=a*l.output_per_job_month*(l.import_share??0)*c.t_per_yuan;o(i.area,"hong_kong",c.mode,"out",d),o(i.area,"hong_kong",c.mode,"in",d*c.input_ratio+u)}return[...s.values()]}const Qh=(e,t)=>[...t].map(([n,r])=>({area:n,face:"mainland",mode:"rail",dir:"in",t:r*e.freight.t_per_crew_month}));function Xh(e,t){const n=new Map;for(const r of t.areas)r.face!=="mainland"||r.dir!=="in"||n.set(r.area,r.flow>=r.demand||e.freight.t_per_crew_month<=0?1/0:Math.floor(r.flow/e.freight.t_per_crew_month));return n}function fd(e,t){return t.gateways.filter(n=>n.demand>0).map(n=>({step:e,kind:"freight",detail:{gateway:n.gateway,dir:n.dir,demand:n.demand,flow:n.flow,capacity:n.capacity}}))}const ep=1e4,tp=e=>e==="industrial"||e==="commercial"||e==="residential";function np(e,t){let n=0,r=e.length-1;for(;n<=r;){const s=n+r>>1,o=e[s];if(o===t)return!0;o<t?n=s+1:r=s-1}return!1}function Bs(e,t){let n=0;for(const r of e.firms)r.zone===t&&(n+=r.floorM2+r.dormM2);for(const r of e.blocks)for(const s of r.cohorts)s.zone===t&&s.firm===void 0&&s.stage!=="demolished"&&(n+=s.m2);return n}function Bi(e,t){const n=ot(e,t.network),r=new Set(q(e.servicedLand,e.grid)),s=new Map;for(const o of e.zones)s.set(o.id,q(o.runs,e.grid).filter(i=>r.has(i)&&n.frontage.has(i)&&(!t.buildable||np(t.buildable.cells,i))));return s}function Us(e,t,n,r){const s=new Map;if(!e.structures.some(c=>Ii.power.includes(c.kind)))return s;const o=Bi(e,t),i={power:new Map,water:new Map};for(const c of e.zones){const l=o.get(c.id)??[];if(!l.length)continue;let d=0,u=0;for(const h of e.firms)h.zone===c.id&&n(h)&&(d+=h.powerKw,u+=h.waterM3Day);r?.zone===c.id&&(d+=r.kw,u+=r.m3);for(const[h,p]of[["power",d],["water",u]].filter(([g])=>Ah.includes(g))){const g=_e(Math.ceil(p),l.map(()=>1));l.forEach((w,_)=>{g[_]>0&&i[h].set(w,g[_])})}}if(!i.power.size&&!i.water.size)return s;const a=ot(e,t.network,{demand:i});for(const c of e.zones){let l=0,d=0;for(const h of o.get(c.id)??[])l+=a.supply.power.get(h)??0,d+=a.supply.water.get(h)??0;if(!l&&!d)continue;const u=s.get(c.area)??{power:0,water:0};s.set(c.area,{power:u.power+l,water:u.water+d})}return s}function hd(e,t,n,r){return!tp(t.use)||n===0?0:Math.max(0,Math.floor(n*ep*r.far[t.use]*Ts(r,t).far-Bs(e,t.id)))}function Ui(e,t){const n=t.growth,r=new Map;let s=0,o=0;for(const d of e.pops){let u=0;for(const h of te)h!=="services"&&(u+=d.employed[h]*e.labour.wage[h]);r.set(d.area,(r.get(d.area)??0)+u*n.spend_share),s+=u*n.spend_share}for(const d of e.labour.baseJobs)d.sector!=="services"&&(o+=d.jobs*e.labour.wage[d.sector]*n.spend_share);const i=t.labour.wage_start.services>0?Math.max(.01,e.labour.wage.services/t.labour.wage_start.services):1,a=Math.floor(Math.max(0,s-o)/(n.services.spend_per_job_month*i)+1e-9),c=e.areas.filter(d=>d.access==="playable").map(d=>d.id),l=_e(a,c.map(d=>Math.max(0,r.get(d)??0)));return new Map(c.map((d,u)=>[d,l[u]]))}const Zo=(e,t)=>e.cohorts.reduce((n,r)=>n+(t(r)?r.m2:0),0),dc=e=>e.stage==="under_construction"||e.stage==="completed",Wi=e=>e.builder==="private"&&e.archetype==="shop_market",rp=e=>e.builder==="village_household"&&e.archetype==="shop_market";function pd(e,t){let n=0;for(const r of e.values())n+=r;return Math.floor(n*t.services.formal_share*t.services.m2_per_job)}function sp(e,t){const n=new Map;for(const o of e.blocks)for(const i of o.cohorts)i.stage==="completed"&&Wi(i)&&i.zone!==void 0&&n.set(i.zone,(n.get(i.zone)??0)+i.m2);const r=new Map;let s=t;for(const[o,i]of[...n].sort((a,c)=>a[0]-c[0])){const a=Math.min(i,Math.max(0,s));r.set(o,a),s-=a}return r}function op(e,t){const n=t.growth,r=Ui(e,t),s=sp(e,pd(r,n)),o=new Map;for(const c of e.blocks)for(const l of c.cohorts)l.zone!==void 0&&Wi(l)&&o.set(l.zone,c.area);const i=new Map;for(const[c,l]of s){const d=o.get(c);i.set(d,(i.get(d)??0)+l)}const a=[];for(const[c,l]of r){const d=Math.floor((i.get(c)??0)/n.services.m2_per_job+1e-9),u=Math.floor(l*(1-n.services.formal_share)+1e-9);(d||u)&&a.push({area:c,formal:d,informal:u})}return a}function md(e,t,n,r){const s=e.state;t.cohorts.push({era:t.cohorts[0]?.era??0,stage:"under_construction",...n,builder:r}),t.events.push({date:s.date,kind:"start",use:n.use,m2:n.m2,builder:r}),e.events.push({step:"construction",kind:"organic_start",detail:{area:t.area,archetype:n.archetype,m2:n.m2,builder:r,...n.zone!==void 0?{zone:n.zone}:{}}})}function uc(e,t,n,r,s,o){const i=e.state,a=_e(n,t.map(c=>c.room));t.forEach(({z:c},l)=>{const d=a[l],u=i.blocks.find(h=>h.area===c.area);d<=0||!u||md(e,u,{use:Gt[r],legality:"permitted",m2:d,archetype:r,zone:c.id,due:i.date+o.build_months,workDone:0,workTotal:o.build_months},s)})}function So(e,t,n,r,s,o,i=1){const a=e.state,c=r.regime_factor[a.fiscal.regime]??r.regime_factor.default,l=r.priority_factor,d=l?(a.sez.priority!==void 0?l[a.sez.priority]:void 0)??l.default:1;let u=(a.growth[s]??0)+r.floor_m2_per_month*t.industry.order_index*Ei(a)*c*d*i;const h=r.zone_use??"industrial";let p=r.gateway_reach?null:void 0;const g=zi(t,r.archetype,r.ownership,r.firm_jobs),w=g.floorM2+g.dormM2,_=new Map(a.firms.map(b=>[b.id,b.zone])),$=new Map;for(const b of a.blocks)for(const k of b.cohorts){if(k.stage!=="under_construction"||k.firm===void 0)continue;const S=_.get(k.firm);S!==void 0&&$.set(S,($.get(S)??0)+k.m2)}for(;u>=g.floorM2;){let b,k=0;p===null&&a.zones.some(y=>y.use===h)&&(p=ip(a,n));for(const y of a.zones){if(y.use!==h||p&&!p.has(y.area)||r.max_backlog_m2!==void 0&&($.get(y.id)??0)>r.max_backlog_m2)continue;const v=o(y),M=jl(t.growth,y,g.powerKw);v>=w&&v>k&&Do(a,y.area,M,g.waterM3Day,Us(a,n,()=>!0,{zone:y.id,kw:M,m3:g.waterM3Day}))>=r.min_utility_share&&(b=y,k=v)}if(!b){u=g.floorM2;break}const S=Ur(a,t,g,{premises:"new_factory",area:b.area,zone:b.id});S.origin="organic",$.set(b.id,($.get(b.id)??0)+w),u-=g.floorM2,e.events.push({step:"construction",kind:"organic_firm",detail:{firm:S.id,zone:b.id,area:b.area}})}a.growth[s]=Math.round(u*1e6)/1e6}function ip(e,t){if(!t.freight)return;const n=Ds(e,t.freight),r=new Set;for(const s of e.areas)s.access==="playable"&&t.freight.gateways.some(o=>o.faces==="hong_kong"&&n.path(s.id,o).capacity>0)&&r.add(s.id);return r}function ap(e,t,n){const r=e.state,s=t.growth,o=Bi(r,n),i=g=>hd(r,g,o.get(g.id)?.length??0,s);So(e,t,n,s.industrial,"carry",i),s.collective&&So(e,t,n,s.collective,"collectiveCarry",i),s.commercial&&So(e,t,n,s.commercial,"commercialCarry",i,yr(t,r.policy.importQuota).demand_factor);const a=Ui(r,t),c=pd(a,s),l=r.blocks.reduce((g,w)=>g+Zo(w,_=>dc(_)&&Wi(_)),0),d=r.zones.filter(g=>g.use==="commercial").map(g=>({z:g,room:i(g)})).filter(g=>g.room>0),u=d.reduce((g,w)=>g+w.room,0),h=Math.floor(Math.min(Math.max(0,c-l)*s.response,u));h>0&&uc(e,d,h,"shop_market","private",s);for(const g of r.housing){if((g.occupants.rental+g.turnedAway)/Math.max(1,g.beds.rental)<s.residential.min_crowding)continue;const w=r.zones.filter(k=>k.use==="residential"&&k.area===g.area).map(k=>({z:k,room:i(k)})).filter(k=>k.room>0);if(!w.length)continue;const _=r.blocks.find(k=>k.area===g.area);if(!_)continue;const $=Math.max(0,g.occupants.rental+g.turnedAway-Cs(_,t).rental-gd(_,t)),b=Math.floor(Math.min($*t.housing.m2_per_bed.dormitory*s.response,w.reduce((k,S)=>k+S.room,0)));b>0&&uc(e,w,b,"dormitory","work_unit",s)}const p=t.village_build;for(const g of r.blocks){const w=r.villagePlots.find(E=>E.area===g.area),_=r.pops.find(E=>E.area===g.area&&E.kind==="villager")?.size??0;if(!w||w.footprintM2<=0||_<=0)continue;const $=(a.get(g.area)??0)*(1-s.services.formal_share)*s.village_shops.m2_per_job,b=Zo(g,E=>dc(E)&&rp(E)),k=g.cohorts[0]?.era??0,S=Math.min(t.eras[k].structural_max_floors,p.enforcement_max_floors[r.policy.enforcement]),y=wn(g,["completed","under_construction"]),v=Math.floor(Math.min(Math.max(0,$-b)*s.response,Math.max(0,w.footprintM2*S-y)));if(v<=0)continue;const M=Math.min(v,Math.max(0,Math.floor(w.footprintM2*p.legal_floors-y)));for(const[E,C]of[[M,"permitted"],[v-M,"unpermitted_tolerated"]])E<=0||md(e,g,{use:Gt.shop_market,legality:C,m2:E,archetype:"shop_market",due:r.date+p.duration_months,workDone:0,workTotal:p.duration_months},"village_household")}}function gd(e,t){let n=0;for(const r of["village_rental","dormitory"])n+=Math.floor(Zo(e,s=>s.stage==="under_construction"&&s.archetype===r)/t.housing.m2_per_bed[r]);return n}function wd(e,t){const n=Oi(e,t);if(n<=0)return 0;const r=te.reduce((s,o)=>s+e.employed[o],0);return Math.max(0,Math.min(1,1-r/n))}function cp(e,t){const n=e.state,r=t.migration.spring,s=n.date%12,o=(n.date+11)%12,i=r.away_months.includes(s),a=r.away_months.includes(o);for(const c of n.pops){if(!nt(c.kind)||c.size===0){c.present=c.size;continue}if(i&&!a)c.present=c.size-Math.min(c.size,os(c.size*r.away_share,e.rng));else if(i)c.present=Math.min(c.present,c.size);else if(a){const l=c.size-c.present,d=Math.min(1,r.nonreturn+r.nonreturn_unemployment*wd(c,t)),u=Bl(c,Math.min(l,os(l*d,e.rng)));c.present=c.size,u>0&&e.events.push({step:"labour",kind:"flow",detail:{area:c.area,pop:c.kind,inflow:0,outflow:u,reason:"spring_nonreturn"}})}else c.present=c.size}}const _d=(e,t,n,r)=>`${e}|${t}|${n}|${r}`;function zo(e,t){const n=_e(t,e.map(r=>r.n));e.forEach((r,s)=>{r.n-=n[s]})}function lp(e,t,n,r){const s=new Map,o=new Set(e.pops.map(c=>`${c.area}|${c.kind}`)),i=new Set(n.map(c=>`${c.area}|${c.sector}`));for(const c of e.labour.held)c.n>0&&o.has(`${c.home}|${c.kind}`)&&i.has(`${c.area}|${c.sector}`)&&s.set(_d(c.home,c.kind,c.area,c.sector),{...c});const a=[...s.values()];for(const c of e.pops){const l=a.filter(u=>u.home===c.area&&u.kind===c.kind),d=l.reduce((u,h)=>u+h.n,0)-r.get(c);d>0&&zo(l,d)}for(const c of n){const l=a.filter(p=>p.area===c.area&&p.sector===c.sector&&p.n>0),d=l.reduce((p,g)=>p+g.n,0);d>c.jobs&&zo(l,d-c.jobs);const u=l.filter(p=>nt(p.kind)),h=Math.round(u.reduce((p,g)=>p+g.n,0)*t.labour.turnover_month);h>0&&zo(u,h),c.filled=l.reduce((p,g)=>p+g.n,0)}for(const[c,l]of s)l.n<=0&&s.delete(c);return s}function dp(e,t,n,r,s,o){const i=t.labour,a=e.areas.filter(d=>d.access==="playable").map(d=>d.id),c=(d,u)=>n.find(h=>h.area===d&&h.sector===u),l=(d,u,h)=>{if(h<=0)return;r.set(u,r.get(u)-h),d.filled+=h;const p=_d(u.area,u.kind,d.area,d.sector),g=s.get(p);g?g.n+=h:s.set(p,{home:u.area,kind:u.kind,area:d.area,sector:d.sector,n:h})};for(const d of a)for(const u of te){const h=c(d,u);if(h)for(const p of i.fill_order[u])for(const g of e.pops)g.area===d&&g.kind===p&&l(h,g,Math.min(r.get(g),h.jobs-h.filled))}for(const d of[...new Set(a.map(u=>o.get(u)))]){const u=a.filter(h=>o.get(h)===d);if(!(u.length<2))for(const h of te)for(const p of i.fill_order[h]){const g=u.map(v=>c(v,h)).filter(v=>!!v&&v.filled<v.jobs),w=e.pops.filter(v=>v.kind===p&&u.includes(v.area)&&r.get(v)>0),_=g.map(v=>v.jobs-v.filled),$=w.map(v=>r.get(v)),b=Math.min(_.reduce((v,M)=>v+M,0),$.reduce((v,M)=>v+M,0));if(b<=0)continue;const k=_e(b,_),S=_e(b,$);let y=0;g.forEach((v,M)=>{let E=k[M];for(;E>0&&y<w.length;){const C=Math.min(E,S[y]);l(v,w[y],C),S[y]-=C,E-=C,S[y]===0&&y++}})}}}function up(e,t,n,r){return s=>{const o=s.state,i=e.labour;cp(s,e);const a=r?w=>{const _=ud(r,Ds(o,r),Jh(o,e,r,w));return s.events.push(...fd("labour",_)),$=>Fs($,r.freight)?Math.min(lc(_,$.area,"out","hong_kong"),lc(_,$.area,"in","hong_kong")):1}:void 0;Kf(o,e,t?Us(o,{network:t,...n?{buildable:n}:{}},w=>ar(w,o.date)):void 0,a);const c=new Map;for(const w of s.events)if(w.step==="construction"&&w.kind==="crew"){const _=w.detail.area;c.set(_,(c.get(_)??0)+w.detail.units)}o.labour.servicePosts=e.growth&&t?op(o,e):[];const l=o.labour.baseJobs.map(w=>{let _=w.jobs+(w.sector==="factory"||w.sector==="services"?Hf(o,w.area,w.sector):0);if(w.sector==="services"){const $=o.labour.servicePosts.find(b=>b.area===w.area);$&&(_+=$.formal+$.informal)}if(w.sector==="construction"){const $=o.blocks.find(b=>b.area===w.area);$&&(_+=Math.floor(ji($)*i.construction_jobs_per_m2)),_+=Math.floor((c.get(w.area)??0)*i.jobs_per_crew_unit)}return{area:w.area,sector:w.sector,jobs:_,filled:0}}),d=new Map;for(const w of o.pops)d.set(w,Oi(w,e));const u=lp(o,e,l,d),h=new Map;for(const w of o.pops){let _=0;for(const $ of u.values())$.home===w.area&&$.kind===w.kind&&(_+=$.n);h.set(w,d.get(w)-_)}dp(o,e,l,h,u,Di(o,t)),o.labour.jobs=l,o.labour.held=Xf(o,[...u.values()]);const p=new Map(o.pops.map(w=>[`${w.area}|${w.kind}`,w]));for(const w of o.pops)for(const _ of te)w.employed[_]=0;for(const w of o.labour.held)p.get(`${w.home}|${w.kind}`).employed[w.sector]+=w.n;Rl(o,l);const g=Math.max(0,pt(o,"wage_drift")-1);for(const w of te){let _=0,$=0,b=0,k=0;for(const E of l)E.sector===w&&(_+=E.jobs,$+=E.filled);for(const E of o.pops)i.fill_order[w].includes(E.kind)&&(b+=d.get(E),k+=h.get(E));const S=_>0?(_-$)/_:0,y=b>0?k/b:0,v=Math.max(i.wage_floor[w],o.labour.wage[w]*(1+g)),M=S>y?i.wage_speed_up??i.wage_speed:i.wage_speed_down??i.wage_speed;o.labour.wage[w]=Math.max(i.wage_floor[w],v+M*v*(S-y))}for(const w of o.pops){const _=te.reduce(($,b)=>$+w.employed[b],0);w.wage=_>0?te.reduce(($,b)=>$+w.employed[b]*o.labour.wage[b],0)/_:0}}}function fp(e,t,n){return n.map(r=>e.labour.jobs.filter(s=>s.area===r&&t.includes(s.sector)).reduce((s,o)=>s+Math.max(0,o.jobs-o.filled),0))}function yd(e,t){const n=new Set;for(const r of e.housing)r.beds.rental>0&&t.has(r.area)&&n.add(t.get(r.area));return new Set([...t].filter(([,r])=>n.has(r)).map(([r])=>r))}function hp(e,t){return n=>{const r=n.state,s=e.migration,o=new Map,i=h=>{let p=o.get(h);return p||o.set(h,p={inflow:0,outflow:0}),p};for(const h of r.pops){if(!nt(h.kind)||h.size===0)continue;const p=r.housing.find(w=>w.area===h.area)?.crowding??0,g=s.base_exit+s.unemployment_push*wd(h,e)+s.housing_push*Math.max(0,p-1);i(h).outflow+=Fl(r,h,os(h.size*g,n.rng),e)}for(const h of r.pops)h.stayedSixMonths+=h.underSix[5],h.underSix=[0,h.underSix[0],h.underSix[1],h.underSix[2],h.underSix[3],h.underSix[4]];for(const h of r.housing)h.turnedAway=0;const a=Di(r,t),c=yd(r,a),l=r.areas.filter(h=>h.access==="playable").map(h=>h.id),d=l.filter(h=>r.housing.some(p=>p.area===h)),u=d.map(h=>{const p=r.housing.find(w=>w.area===h),g=r.pops.reduce((w,_)=>w+(_.area===h&&nt(_.kind)?_.size:0),0);return Math.max(0,Math.floor(e.housing.crowding_max*p.beds.rental)-g)});for(const h of rn){const p=s.sector[h],g=fp(r,s.pull_sectors[h],l).map((L,I)=>c.has(l[I])?L:0),w=g.reduce((L,I)=>L+I,0),_=r.labour.wage[p],$=s.inland_wage*Math.pow(1+(s.inland_wage_growth_month??0),r.date-r.scenario.start),b=Math.max(0,(_-$)/$),k=w/(w+s.K_vac),S=r.migration.stockLag[h][0]??0,y=1+s.network_alpha*Math.log1p(S/s.K_net),v=os(s.base[h]*b*k*y*s.permit_factor[r.policy.permitRegime],n.rng),M=d.map(L=>g[l.indexOf(L)]),E=d.map(()=>0);for(const L of[...new Set(l.map(I=>a.get(I)))]){const O=l.filter(F=>a.get(F)===L&&!(u[d.indexOf(F)]>0)).reduce((F,V)=>F+g[l.indexOf(V)],0),N=d.map((F,V)=>a.get(F)===L&&u[V]>0?u[V]:0);_e(O,N).forEach((F,V)=>{E[V]+=F})}const C=d.map(()=>0);let j=v;for(;j>0;){const L=d.map((N,F)=>u[F]>0?M[F]+u[F]+E[F]:0);if(L.every(N=>N===0))break;const I=_e(j,L);let O=0;if(d.forEach((N,F)=>{const V=Math.min(I[F],u[F]);C[F]+=V,u[F]-=V,O+=V}),j-=O,O===0)break}if(d.forEach((L,I)=>{const O=C[I];if(O<=0)return;const N=Qf(r,L,h);N.underSix[0]+=O,N.size+=O,N.present+=O,i(N).inflow+=O}),j>0){const L=d.map((I,O)=>r.housing.find(N=>N.area===I).beds.rental>0?M[O]:0);_e(j,L).forEach((I,O)=>{I<=0||(r.housing.find(N=>N.area===d[O]).turnedAway+=I,n.events.push({step:"migration",kind:"turned_away",detail:{area:d[O],pop:h,n:I}}))})}}for(const h of r.housing)h.occupants.rental=r.pops.reduce((p,g)=>p+(g.area===h.area&&nt(g.kind)?g.size:0),0),h.crowding=h.occupants.rental/Math.max(1,h.beds.rental);for(const h of rn){const p=r.pops.filter(g=>g.kind===h).reduce((g,w)=>g+w.size,0);r.migration.stockLag[h]=[...r.migration.stockLag[h].slice(1),p]}for(const h of r.pops){const p=o.get(h);p&&(p.inflow||p.outflow)&&n.events.push({step:"migration",kind:"flow",detail:{area:h.area,pop:h.kind,inflow:p.inflow,outflow:p.outflow}})}}}function bd(e,t,n=0){const r=Pl(e,t);let s=0;const o=e.labour.jobs.length===0;for(const i of e.labour.baseJobs){const a=e.labour.jobs.find(c=>c.area===i.area&&c.sector===i.sector);a&&a.jobs>0?s+=i.jobs*(a.filled/a.jobs)*t.gdp.base_va_per_job_month[i.sector]:!a&&o&&(s+=i.jobs*t.gdp.base_va_per_job_month[i.sector])}for(const i of e.labour.servicePosts){const a=e.labour.jobs.find(c=>c.area===i.area&&c.sector==="services");a&&a.jobs>0&&(s+=(i.formal+i.informal)*(a.filled/a.jobs)*t.gdp.base_va_per_job_month.services)}return r.valueAdded+s+n*t.gdp.construction_va_ratio}function pp(e,t,n,r){const s=(l,d)=>e.labour.jobs.find(u=>u.area===l&&u.sector===d);let o=0,i=0,a=0,c=0;for(const l of e.labour.baseJobs){const d=s(l.area,l.sector);if(!d||d.jobs<=0)continue;const u=l.jobs*(d.filled/d.jobs)*t.gdp.base_va_per_job_month[l.sector];l.sector==="farming_fishing"?o+=u:l.sector==="factory"||l.sector==="construction"?(i+=u,l.sector==="construction"&&(c+=u)):a+=u}for(const l of e.labour.servicePosts){const d=s(l.area,"services");!d||d.jobs<=0||(a+=(l.formal+l.informal)*(d.filled/d.jobs)*t.gdp.base_va_per_job_month.services)}return i+=n.factory+r,a+=n.services,c+=r,{primary:o,secondary:i,tertiary:a,construction:c}}function mp(e,t){const n={factory:0,services:0};for(const r of e.firms)n[r.sector??"factory"]+=r.output*t.industry.by_ownership[r.ownership].value_added_ratio;return n}function vd(e,t,n){return r=>{const s=r.state,o=s.history,i=k=>s.pops.reduce((S,y)=>S+k(y),0);o.months.push(s.date),o.registered.push(i(k=>k.registration==="local"?k.size:0)),o.resident.push(i(k=>k.stayedSixMonths)),o.present.push(i(k=>k.present)),o.migrants.push(i(k=>nt(k.kind)?k.size:0));for(const k of te)o.jobs[k].push(s.labour.jobs.reduce((S,y)=>S+(y.sector===k?y.jobs:0),0)),o.employed[k].push(s.labour.jobs.reduce((S,y)=>S+(y.sector===k?y.filled:0),0));const a=s.housing.reduce((k,S)=>k+S.beds.rental,0),c=s.housing.reduce((k,S)=>k+S.occupants.rental,0);o.rentalBeds.push(a),o.crowding.push(c/Math.max(1,a)),o.rent.push(a>0?s.housing.reduce((k,S)=>k+S.rent*S.beds.rental,0)/a:0),o.underConstructionM2.push(s.blocks.reduce((k,S)=>k+ji(S),0));const l=s.blocks.reduce((k,S)=>k+wn(S,["completed"]),0);o.illegalShare.push(l>0?s.blocks.reduce((k,S)=>k+xi(S)*wn(S,["completed"]),0)/l:0);let d=0,u=0;for(const k of r.events)k.kind==="flow"&&(d+=k.detail.inflow,u+=k.detail.outflow);o.inflow.push(d),o.outflow.push(u);const h=e?Pl(s,e):{output:0,exports:0,valueAdded:0,posted:0,staffed:0};o.firmJobs.push(h.posted),o.firmStaffed.push(h.staffed),o.output.push(h.output),o.exports.push(h.exports),o.valueAdded.push(h.valueAdded),o.electricity.push(e?Uf(s,e):0);let p=0,g=0,w;for(const k of r.events)k.kind==="work"?p+=k.detail.value:k.kind==="project_paid"?g+=k.detail.amount:k.step==="finance"&&k.kind==="month"&&(w=k.detail);o.gdp.push(e?bd(s,e,p):0);const _=e?pp(s,e,mp(s,e),p*e.gdp.construction_va_ratio):{primary:0,secondary:0,tertiary:0,construction:0};for(const k of["primary","secondary","tertiary","construction"])o.gdpSector[k].push(_[k]);o.revenue.push(w?.revenue??0),o.obligationsDue.push(w?.due??0),o.baselineDue.push(w?.baseline??0),o.obligationsPaid.push(w?.paid??0),o.austerity.push(w?.austerity??0),o.projectSpend.push(g),o.reserve.push(s.fiscal.balances.general),o.debtOutstanding.push(s.fiscal.loans.reduce((k,S)=>k+It(S,s.date+1),0));const $=yd(s,Di(s,t));o.vacancies.push(s.labour.jobs.reduce((k,S)=>k+($.has(S.area)?Math.max(0,S.jobs-S.filled):0),0)),o.turnedAway.push(s.housing.reduce((k,S)=>k+S.turnedAway,0)),o.servicePosts.push(s.labour.servicePosts.reduce((k,S)=>k+S.formal+S.informal,0));const b=new Map;for(const k of r.events)k.step==="construction"&&k.kind==="crew"&&b.set(k.detail.area,(b.get(k.detail.area)??0)+k.detail.units);if(o.constructionPosts.push(e?[...b.values()].reduce((k,S)=>k+Math.floor(S*e.labour.jobs_per_crew_unit),0):0),n?.length){const k=o.freightUnmet??(o.freightUnmet={}),S=new Map;for(const y of r.events)if(y.kind==="freight"){const v=`${y.detail.gateway}:${y.detail.dir}`;S.set(v,(S.get(v)??0)+y.detail.demand-y.detail.flow)}for(const y of n)for(const v of["in","out"]){const M=`${y.id}:${v}`;(k[M]??(k[M]=o.months.slice(0,-1).map(()=>0))).push(Math.round(S.get(M)??0))}}}}const Me=()=>{},Ki=Object.freeze([{name:"external",run:Me},{name:"events",run:Me},{name:"investment",run:Me},{name:"construction",run:Me},{name:"labour",run:Me},{name:"production",run:Me},{name:"housing",run:Me},{name:"migration",run:Me},{name:"needs",run:Me},{name:"informal",run:Me},{name:"finance",run:Me},{name:"stability",run:Me},{name:"statistics",run:vd()},{name:"reviews",run:Me}]),kd=(e,t)=>e.actionLog.push({date:e.date,subStep:e.subStep,action:JSON.parse(JSON.stringify(t))});function $d(e,t,n){for(const r of n){const s=r.refuse?.(e,t);if(s)throw typeof s=="string"?new Error(s):s}if(t.type==="set_enforcement"){if(!ir.includes(t.level))throw new Error(`unknown enforcement ${t.level}`);e.policy.enforcement=t.level}else if(t.type==="set_import_quota"){if(!ss.includes(t.level))throw new Error(`unknown import quota ${t.level}`);e.policy.importQuota=t.level}else if(t.type==="set_permit_regime"){if(!mn.includes(t.regime))throw new Error(`unknown permit regime ${t.regime}`);e.policy.permitRegime=t.regime}else if(ah(t))lh(e,t,n.find(r=>r.avenueAt)?.avenueAt);else if(!n.some(r=>r.act?.(e,t)))throw new Error(`unknown action type ${t.type}`);for(const r of n)r.afterAction?.(e,t);kd(e,t)}function gp(e,t){const n=e.pendingCards.findIndex(s=>s.id===t.instance);if(n<0)throw new Error(`no pending card ${t.instance}`);const r=e.pendingCards[n];if(!r.options.includes(t.option))throw new Error(`card ${r.id} has no option ${t.option}`);e.pendingCards.splice(n,1),e.answered.push({card:r,option:t.option}),kd(e,t)}function as(e,t){return t?.startsWith("accept:")&&typeof e.payload?.offerCard=="string"?e.payload.offerCard:void 0}const cs=e=>e.pendingCards.filter(t=>t.interrupting&&!e.answered.some(({card:n,option:r})=>as(n,r)===t.id));function wp(e,t,n,r=Ki){if(Zn(e)&&!t.length&&!cs(e).length)throw new Error("the scenario has ended: no turns left");if(Zn(e)){const u=t.find(h=>h.type!=="answer_card");if(u)throw new Error(`the scenario has ended: ${u.type} cannot be applied, only card answers`)}const s=qi(e);for(const u of t)u.type==="answer_card"&&gp(s,u);const o=cs(s);if(o.length)return{status:"paused",state:s,pendingCards:o};for(const u of t)u.type!=="answer_card"&&$d(s,u,r);if(Zn(s))return{status:"finished",state:s};const i=[];let a=0;const c=s.ended!==void 0;let l=!1;for(const u of r){const h={state:s,rng:n.stream(u.name),events:i,raise:({card:p,options:g,interrupting:w})=>{if(!g.length)throw new Error(`card ${p} has no options`);const _={id:`${p}@${pe(s.date)}.${a++}`,card:p,options:[...g],interrupting:w,raisedAt:s.date};return s.pendingCards.push(_),i.push({step:u.name,kind:"card_raised",detail:{instance:_.id}}),_}};if(u.run(h),u.name==="events"&&!c&&s.ended!==void 0){l=!0;break}}s.answered=[];const d={date:s.date};return l?{status:"advanced",state:s,events:i,stats:d}:(s.date+=1,s.subStep===2?(s.subStep=0,s.turn+=1):s.subStep=s.subStep+1,{status:"advanced",state:s,events:i,stats:d})}function _p(e,t,n,r=Ki){if(Zn(e)&&!t.length&&!cs(e).length)return{status:"finished",state:e};const s=e.turn;let o=e,i=t;for(;;){const a=wp(o,i,n,r);if(i=[],a.status!=="advanced")return a;o=a.state;const c=cs(o);if(o.turn!==s)return{status:"turn_end",state:o,pendingCards:c};if(c.length)return{status:"paused",state:o,pendingCards:c}}}const Wr=9,yp={1:e=>({...e,header:{...e.header,version:2},body:{...e.body,state:{...e.body.state,cellWorks:[],structures:[],nextStructureId:1}}}),2:e=>({...e,header:{...e.header,version:3},body:{...e.body,state:{...e.body.state,roads:[],worksOrders:[],nextOrderId:1}}}),3:e=>({...e,header:{...e.header,version:4},body:{...e.body,state:{...e.body.state,growth:{carry:0}}}}),4:e=>{const t=e.body.state,n=()=>t.history.months.map(()=>0);return{...e,header:{...e.header,version:5},body:{...e.body,state:{...t,labour:{...t.labour,held:[],servicePosts:[]},housing:t.housing.map(r=>({...r,turnedAway:0})),history:{...t.history,vacancies:n(),turnedAway:n(),servicePosts:n(),constructionPosts:n()}}}}},5:e=>{const t=e.body.state,n=a=>a==="public"?"reserve":a,r=a=>a.kind==="power_source"?{...a,kind:"power_substation"}:a,s=a=>a.flatMap(([c,l,d])=>Array.from({length:d-l+1},(u,h)=>c*t.grid.width+l+h)),o=new Set([...t.cellWorks.map(a=>a.cell),...s(t.servicedLand),...t.fiscal.projects.flatMap(a=>a.cells?s(a.cells):[])]),i=a=>(a.type==="create_zone"||a.type==="edit_zone")&&a.use==="public"?{...a,use:"reserve"}:a.type==="place_structure"&&a.kind==="power_source"?{...a,kind:"power_substation"}:a;return{...e,header:{...e.header,version:6},body:{...e.body,state:{...t,zones:t.zones.map(a=>({...a,use:n(a.use)})),structures:t.structures.map(r),worksOrders:t.worksOrders.map(a=>a.placement?{...a,placement:r(a.placement)}:a),requisitioned:t.requisitioned??[...o].sort((a,c)=>a-c),power:t.power??{purchases:[]},actionLog:t.actionLog.map(a=>({...a,action:i(a.action)}))}}}},6:e=>({...e,header:{...e.header,version:7},body:{...e.body,state:{...e.body.state,crew:[]}}}),7:e=>{const t=e.body.state;return{...e,header:{...e.header,version:8},body:{...e.body,state:{...t,history:{...t.history,electricity:t.history.months.map(()=>0)}}}}},8:(e,t)=>{if(!t.events)throw new Error("loading a save older than version 9 needs the events content (its unlock keys)");const n=e.body.state,r=()=>n.history.months.map(()=>0),s=[...n.events.unlocked];for(const o of n.events.fired){const i=t.events.find(a=>a.id===o.id);for(const a of i?.effects??[])a.kind==="unlock"&&!s.includes(a.key)&&s.push(a.key)}return{...e,header:{...e.header,version:9},body:{...e.body,state:{...n,events:{...n.events,unlocked:s},history:{...n.history,gdpSector:n.history.gdpSector??{primary:r(),secondary:r(),tertiary:r(),construction:r()}}}}}}};function Sd(e,t){if(typeof t=="number"&&!Number.isFinite(t))throw new Error(`cannot save a non-finite number at "${e}": ${t}`);return t}const bp=e=>typeof e=="object"&&e!==null&&"$array"in e;function vp(e,t,n){const r={},s={...e,areas:e.areas.map((o,i)=>{const a=`areas.${i}.cells`;return r[a]=o.cells.slice(),{...o,cells:{$array:a}}})};return{header:{format:"sz-save",version:Wr,date:e.date,seed:t.seed,content:{...n}},body:{state:JSON.parse(JSON.stringify(s,Sd)),rng:t.save()},arrays:r}}function kp(e,t={}){if(e.header.format!=="sz-save")throw new Error("not a save file");if(e.header.version>Wr)throw new Error(`save version ${e.header.version} is newer than ${Wr}`);let n=e;for(let o=n.header.version;o<Wr;o++){const i=yp[o];if(!i)throw new Error(`no migration from save version ${o}`);n=i(n,t)}const r=JSON.parse(JSON.stringify(n.body.state));return{state:{...r,areas:r.areas.map(o=>{if(!bp(o.cells))throw new Error("area cells missing from the save");const i=n.arrays[o.cells.$array];if(!i)throw new Error(`save has no array ${o.cells.$array}`);return{...o,cells:i.slice()}})},rng:wr.load(n.body.rng),header:{...n.header}}}const Bn="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";function $p(e){let t="";for(let n=0;n<e.length;n+=3){const r=e[n],s=e[n+1]??0,o=e[n+2]??0,i=r<<16|s<<8|o;t+=Bn[i>>18&63]+Bn[i>>12&63],t+=n+1<e.length?Bn[i>>6&63]:"=",t+=n+2<e.length?Bn[i&63]:"="}return t}function Sp(e){const t=e.replace(/=+$/,""),n=new Uint8Array(Math.floor(t.length*3/4));let r=0;for(let s=0;s<t.length;s+=4){const o=[0,1,2,3].map(a=>s+a<t.length?Bn.indexOf(t[s+a]):0);if(o.some(a=>a<0))throw new Error("bad base64");const i=o[0]<<18|o[1]<<12|o[2]<<6|o[3];r<n.length&&(n[r++]=i>>16&255),r<n.length&&(n[r++]=i>>8&255),r<n.length&&(n[r++]=i&255)}return n}function zp(e){const t=new Uint8Array(e.length*4),n=new DataView(t.buffer);return e.forEach((r,s)=>n.setUint32(s*4,r,!0)),t}function Mp(e){if(e.length%4)throw new Error("u32 array byte length is not a multiple of 4");const t=new DataView(e.buffer,e.byteOffset,e.byteLength),n=new Uint32Array(e.length/4);for(let r=0;r<n.length;r++)n[r]=t.getUint32(r*4,!0);return n}function Jo(e){if(Array.isArray(e))return e.map(Jo);if(e&&typeof e=="object"){const t=e;return Object.fromEntries(Object.keys(t).sort().filter(n=>t[n]!==void 0).map(n=>[n,Jo(t[n])]))}return e}function Hi(e){return JSON.stringify(Jo(e),Sd)}function Ep(e){const t=Object.fromEntries(Object.keys(e.arrays).sort().map(n=>[n,{dtype:"u32le",b64:$p(zp(e.arrays[n]))}]));return Hi({header:e.header,body:e.body,arrays:t})+`
`}function xp(e){const t=JSON.parse(e),n={};for(const[r,s]of Object.entries(t.arrays)){if(s.dtype!=="u32le")throw new Error(`unknown array dtype ${s.dtype}`);n[r]=Mp(Sp(s.b64))}return{header:t.header,body:t.body,arrays:n}}const vt=["water","tidal_flat","pond","hill","village","town","upland","lowland_farm","transport_yard"],zd=["upland","lowland_farm","pond","town"],Tp=["water","tidal_flat"],Qo=255;function jp(e,t){if(e.format!==1)throw new Error(`landcover: unknown format ${e.format}`);if(e.areas_sha256!==t.areas_sha256)throw new Error("landcover: compiled from other areas; rerun pipeline/m3c_landcover.py");const{width:n,height:r}=t.grid;if(e.grid.width!==n||e.grid.height!==r)throw new Error("landcover: grid size differs");if(e.classes.length!==vt.length||e.classes.some((a,c)=>a!==vt[c]))throw new Error(`landcover: classes must be ${vt.join(", ")}, in that order`);if(e.placeholder!==!0||e.evidence_status!=="lead")throw new Error("landcover: the layer is a placeholder at lead");const s=new Uint8Array(n*r).fill(Qo);for(const a of t.areas){if(a.access!=="playable")continue;const c=e.areas.find(u=>u.id===a.id);if(!c)throw new Error(`landcover: no classes for playable area ${a.id}`);const l=new Set(q(a.runs,t.grid));let d=0;for(const[u,h]of vt.entries())for(const p of q(c.runs[h]??[],t.grid)){if(!l.has(p))throw new Error(`landcover: area ${a.id}'s ${h} cell ${p} is outside the area`);if(s[p]!==Qo)throw new Error(`landcover: cell ${p} has two classes`);s[p]=u,d++}if(d!==l.size)throw new Error(`landcover: area ${a.id} has ${l.size-d} cells with no class`)}for(const a of Object.keys(e.areas.flatMap(c=>Object.keys(c.runs)).reduce((c,l)=>({...c,[l]:1}),{})))if(!vt.includes(a))throw new Error(`landcover: unknown class ${a}`);const o=[],i=new Set(zd.map(a=>vt.indexOf(a)));return s.forEach((a,c)=>{i.has(a)&&o.push(c)}),{classOf:s,width:n,formable:Uint32Array.from(o)}}function Ae(e,t){const n=e.classOf[t];return n===void 0||n===Qo?void 0:vt[n]}const Gi=(e,t)=>{const n=Ae(e,t);return n!==void 0&&zd.includes(n)},Md=(e,t)=>{const n=Ae(e,t);return n!==void 0&&Tp.includes(n)};function Ed(e,t,n){const r=t?Ae(t,n):void 0,s=r?e.growth?.land_cover?.[r]:void 0;return s?{cost:s.cost,compensation:s.compensation}:{cost:1,compensation:0}}const Cp=["commit_works","build_road","place_structure","cancel_works","set_works_paused","set_works_priority","set_works_crews","set_works_pace"],Op=e=>Cp.includes(e.type);function kr(e,t){let n=0,r=e.length-1;for(;n<=r;){const s=n+r>>1,o=e[s];if(o===t)return!0;o<t?n=s+1:r=s-1}return!1}const Ap=(e,t)=>e.areas.some(n=>n.access==="playable"&&kr(n.cells,t)),ls=(e,t,n)=>{const r=[],s=e%t;return s>0&&r.push(e-1),s+1<t&&r.push(e+1),e>=t&&r.push(e-t),e<t*(n-1)&&r.push(e+t),r};function Ws(e,t){return new Set([...t.routes.filter(n=>n.kind==="road").flatMap(n=>n.cells),...e.roads])}const Ks=e=>new Set(e.worksOrders.filter(t=>J(t)&&t.path).flatMap(t=>t.path.map(n=>n.cell))),Vi=e=>new Set([...e.structures.map(t=>t.cell),...e.worksOrders.filter(t=>J(t)&&t.placement).map(t=>t.placement.cell)]);function $r(e,t,n){if(t==="facility"){const r=n!==void 0?e.facilities[n]:void 0;if(!r)throw new Error(`no facility type ${n}`);return r}return e.structures[t]}const fc=e=>e.yuan_per_cell/e.units_per_cell;function xd(e,t){if(e.cofinanced)return 0;if(e.kind==="service")return fc(t.service)*(e.rateFactor??1);if(e.kind==="road")return fc(t.road);const n=$r(t,e.placement.kind,e.placement.facility);return n.yuan/n.units}function Hs(e,t){return e.pace&&t.pace?t.pace[e.pace]:{units:1,money:1}}function Pt(e,t,n){const r=xd(e,t)*Hs(e,t).money,s=e.paceBase;return s?s.spent+Math.round(r*(n-s.units)):Math.round(r*n)}const Td=1e-9;function Kr(e,t,n){const r=Hs(e,t).units;return r===1?n:Math.ceil(n*r-Td)}function Xo(e,t,n){const r=Hs(e,t).units;return r===1?n:Math.floor(n/r+Td)}function _n(e,t,n){if(t.kind!=="service")return 1;let r=0;for(const s of e.cellWorks)s.order===t.id&&(!n||n.frontage.has(s.cell))&&r++;return r}function jd(e,t,n,r){return t.crew!==void 0?t.crew:t.kind==="service"?Math.max(1,_n(e,t,r)*n.crew_per_cell):Math.max(1,n.crew_per_front)}function Sr(e,t){if(t===void 0)return"normal";if(!Xa.includes(t))throw new Error(`unknown pace ${String(t)}; one of ${Xa.join(", ")}`);if(t!=="normal"&&!e.pace)throw new Error("a works pace needs works.pace in the params");return t}function Cd(e){if(e.placement?.kind==="power_station")return{code:"station_own_pace",message:"a power station is built at its own pace, over its build months"}}const Od="a co-financed order is paid by its investor: its pace is theirs";function Yi(e,t,n){const r=Sr(t,n);if(r!=="normal"){const s=Cd(e);if(s)throw new W(s.code,s.message);if(e.cofinanced)throw new Error(Od);e.pace=r}return e}function Np(e,t,n,r){const s=Sr(t.works,r);if((n.pace??"normal")===s)return;const o=s!=="normal"?Cd(n):void 0;if(o)throw new W(o.code,o.message);if(s!=="normal"&&n.cofinanced)throw new Error(Od);n.paceBase={units:n.unitsDone,spent:n.spent},s==="normal"?delete n.pace:n.pace=s,n.budget=Pt(n,t.works,n.unitsTotal),Ge(e,t.params)<0?Hr(e,t.params):Ji(e,t.params)}function Un(e,t){const n=e.worksOrders.find(r=>r.id===t);if(!n)throw new Error(`no works order ${t}`);if(!J(n))throw new Error(`works order ${t} is ${n.stage}`);return n}function Gs(e){if(e!==void 0&&!ln.includes(e))throw new Error(`unknown priority ${e}`);return e??"normal"}const ds=(e,t)=>{if(!Array.isArray(t)||t.length!==2||!t.every(Number.isSafeInteger))throw new Error("expected an [x,y] cell");const[n,r]=t;if(n<0||r<0||n>=e.grid.width||r>=e.grid.height)throw new W("cell_off_grid",`cell ${n},${r} is off the grid`);return r*e.grid.width+n};function Vs(e,t){if(!Array.isArray(t)||t.length<1)throw new Error("a road path needs waypoints");const n=[ds(e,t[0])];for(let r=1;r<t.length;r++){ds(e,t[r]);let[s,o]=t[r-1];const[i,a]=t[r],c=Math.sign(i-s),l=Math.sign(a-o);if(c===0==(l===0))throw new Error("road waypoints must be distinct and orthogonal");for(;s!==i||o!==a;)s+=c,o+=l,n.push(o*e.grid.width+s)}return n}function Zi(e,t,n){if(t.unitsDone<t.unitsTotal||(t.stage=t.unitsDone>0?"done":"cancelled",delete t.waiting,t.stage!=="done"))return;t.completed=e.date;const r=t.spent*n.maint_rate_year/12;Math.round(r)>0&&je(e,{kind:"maintenance",perMonth:r,index:"none",from:e.date+1,createdBy:`works.${t.id}`})}function Rp(e,t,n,r){t.unitsTotal-=r,t.budget=Pt(t,n,t.unitsTotal),Zi(e,t,n)}function Hr(e,t){Ge(e,t)<0&&(e.fiscal.loanWanted=!0)}function Ji(e,t){e.fiscal.loanWanted&&Ge(e,t)>=0&&(e.fiscal.loanWanted=!1)}function Lp(e,t){const n=new Map(e.zones.map(o=>[o.id,new Set(q(o.runs,e.grid))])),r=new Set,s=[];for(const o of e.cellWorks){const i=o.order!==void 0?e.worksOrders.find(a=>a.id===o.order):void 0;if(!i||!J(i)||n.get(o.zone)?.has(o.cell)){s.push(o);continue}i.unitsTotal-=o.workTotal-o.workDone,r.add(i),o.workDone!==0&&(delete o.order,s.push(o))}e.cellWorks=s;for(const o of r)o.budget=Pt(o,t.works,o.unitsTotal),Zi(e,o,t.works);r.size&&Ji(e,t.params)}function Ip(e,t,n){const r=e.zones.find(S=>S.id===n.zone);if(!r)throw new Error(`no zone ${n.zone}`);if(r.protected)throw new W("zone_protected",`zone ${r.id} is a protected site: it cannot be formed`,{zone:r.id});const s=Gs(n.priority);Sr(t.works,n.pace);const o=q(r.runs,e.grid);r.intensity==="high"&&Wl(e,o,Ld(t));const i=Ts(t.params.growth,r),a=new Set(q(e.servicedLand,e.grid));for(const S of e.fiscal.projects)if(S.cells&&fe(S))for(const y of q(S.cells,e.grid))a.add(y);const c=Ws(e,t.network),l=Ks(e),d=new Set(e.worksOrders.filter(J).map(S=>S.id)),u=new Map(e.cellWorks.map(S=>[S.cell,S])),h=S=>{const y=u.get(S);return!a.has(S)&&!c.has(S)&&!l.has(S)&&(!y||y.stage!=="serviced"&&(y.order===void 0||!d.has(y.order)))},p=S=>!t.buildable||kr(t.buildable.cells,S),g=S=>{const y=t.landcover?Ae(t.landcover,S):void 0;return y?`its land cover is ${y}, which is not formable`:"site formation there adds no capacity"};let w;if(n.cells!==void 0){const S=new Set(o);w=[...new Set(q(n.cells,e.grid))].sort((y,v)=>y-v);for(const y of w){if(!S.has(y))throw new W("cell_not_in_zone",`cell ${y} is not in zone ${r.id}`,{cell:y,zone:r.id});if(!p(y)){const v=t.landcover?Ae(t.landcover,y):void 0;throw new W("cell_not_buildable",`cell ${y} is not buildable: ${g(y)}`,v?{cell:y,landCover:v}:{cell:y})}if(!h(y))throw new W("cell_already_formed",`cell ${y} is already formed, a road, or already has works`,{cell:y})}}else{if(t.landcover&&!o.some(p))throw new W("zone_no_formable",`zone ${r.id} has no formable land`,{zone:r.id});w=o.filter(S=>p(S)&&h(S))}if(!w.length)throw new W("zone_no_cells_left",`zone ${r.id} has no cells left for site formation`,{zone:r.id});const _=e.nextOrderId++;let $=0;const b=[];for(const S of w){const y=u.get(S);if(y){y.order=_,y.zone=r.id,$+=y.workTotal-y.workDone;continue}const v=Math.max(1,Math.round(t.works.service.units_per_cell*Ed(t.params,t.landcover,S).cost*i.formation_work));b.push({cell:S,zone:r.id,workTotal:v,workDone:0,stage:"planned",order:_}),$+=v}e.cellWorks=[...e.cellWorks,...b].sort((S,y)=>S.cell-y.cell);const k={id:_,kind:"service",priority:s,paused:!1,committed:e.date,stage:"queued",unitsTotal:$,unitsDone:0,budget:0,spent:0,zone:r.id,...i.formation_cost!==i.formation_work?{rateFactor:i.formation_cost/i.formation_work}:{}};if(Yi(k,t.works,n.pace),n.crew!==void 0){if(!Number.isSafeInteger(n.crew)||n.crew<1)throw new Error("crew must be a whole number >= 1");const S=Math.max(t.works.crew_per_front,t.works.crew_per_cell)*10;if(n.crew>S)throw new W("crews_over_max",`crews may be at most ${S} per order`,{max:S});k.crew=n.crew}return k.budget=Pt(k,t.works,$),e.worksOrders.push(k),Pp(e,t,w,`works.${_}`),k}function Pp(e,t,n,r){if(!t.landcover)return;const s=new Set(e.requisitioned),o=n.filter(a=>!s.has(a));if(!o.length)return;const i=o.reduce((a,c)=>a+Ed(t.params,t.landcover,c).compensation*t.works.service.yuan_per_cell,0);e.requisitioned=[...s,...o].sort((a,c)=>a-c),Math.round(i)>0&&je(e,{kind:"compensation",perMonth:i,index:"none",from:e.date+1,until:e.date+1,createdBy:r})}function qp(e,t,n){const r=Gs(n.priority);Sr(t.works,n.pace);const s=n.class??"street";if(!_t.includes(s))throw new Error(`unknown road class ${s}`);if(s!=="street"&&!t.works.roads)throw new Error("road classes need works.roads in the params");const o=Vs(e,n.path),i=Ws(e,t.network),a=Ks(e),c=Vi(e),l=Fi(e,t.network),d=new Set,u=new Set(e.cellWorks.map(b=>b.cell)),h=new Set,p=[];let g=[];for(const b of o){if(h.has(b))throw new W("road_crosses_self",`the road path crosses itself at cell ${b}`,{cell:b});if(h.add(b),i.has(b)&&!a.has(b)&&hc(l.get(b)??"street")<hc(s)){d.add(b),g.push(b);continue}if(i.has(b)||a.has(b)){g.length&&p.push(g),g=[];continue}if(!Ap(e,b))throw new W("cell_not_playable",`cell ${b} is not playable land`,{cell:b});if(c.has(b))throw new W("cell_holds_structure",`cell ${b} holds a structure`,{cell:b});if(u.has(b))throw new W("cell_has_works",`cell ${b} has works`,{cell:b});g.push(b)}if(g.length&&p.push(g),!p.length)throw new W("road_no_new","that drag adds no new road");const w=b=>ls(b,e.grid.width,e.grid.height).some(k=>i.has(k)||a.has(k)),_=p.map(b=>{if(d.has(b[0])||w(b[0]))return b;if(d.has(b[b.length-1])||w(b[b.length-1]))return[...b].reverse();throw new W("road_needs_connection","a new road must start or end next to a road")}),$=t.works;return _.map(b=>{const k=b.map(v=>{const M=t.landcover?Md(t.landcover,v):t.buildable!==void 0&&!kr(t.buildable.cells,v);return d.has(v)?{cell:v,bridge:M,units:Mo($,s,M)-Mo($,l.get(v),M),class:s,upgrade:!0}:{cell:v,bridge:M,units:Mo($,s,M),...s!=="street"?{class:s}:{}}}),S=k.reduce((v,M)=>v+M.units,0),y={id:e.nextOrderId++,kind:"road",priority:r,paused:!1,committed:e.date,stage:"queued",unitsTotal:S,unitsDone:0,budget:0,spent:0,path:k};return Yi(y,$,n.pace),y.budget=Pt(y,$,S),e.worksOrders.push(y),y})}const hc=e=>_t.indexOf(e);function Mo(e,t,n){const r=e.roads?e.roads.classes[t].units_per_cell:e.road.units_per_cell;return n?Math.round(e.bridge.units_per_cell*r/e.road.units_per_cell):r}function Dp(e,t,n){const r=Gs(n.priority);if(Sr(t.works,n.pace)!=="normal"&&n.kind==="power_station")throw new W("station_own_pace","a power station is built at its own pace, over its build months");if(!Ri.includes(n.kind))throw new Error(`unknown structure kind ${n.kind}`);if(!Li.includes(n.kind))throw new Error(`a ${n.kind} is no longer built: power comes from substations and stations`);const s=ds(e,n.cell),o=ds(e,n.attach),i=$r(t.works,n.kind,n.facility),a={kind:n.kind,cell:s,attach:o,capacity:i.capacity,...n.kind==="facility"?{facility:n.facility}:{}};if(qs(e,a),Ws(e,t.network).has(s)||Ks(e).has(s))throw new W("cell_is_road",`cell ${s} is a road`,{cell:s});if(Vi(e).has(s))throw new W("cell_holds_structure",`cell ${s} already holds a structure`,{cell:s});const c=i.forex_usd??0;if(c>e.fiscal.balances.forex)throw new W("structure_needs_forex",`the structure needs ${c} USD of forex quota; ${e.fiscal.balances.forex} is left`,{need:c,have:e.fiscal.balances.forex});const l=e.nextOrderId++;c>0&&ue(e,"import","forex",-c,`works.${l}`);const d={id:l,kind:"structure",priority:r,paused:!1,committed:e.date,stage:"queued",unitsTotal:i.units,unitsDone:0,budget:0,spent:0,placement:a};return Yi(d,t.works,n.pace),d.budget=Pt(d,t.works,i.units),e.worksOrders.push(d),d}function Ad(e,t,n){const r=Ws(e,t),s=Ks(e),o=Vi(e),i=new Set(e.zones.flatMap(c=>q(c.runs,e.grid))),a=new Set(e.cellWorks.map(c=>c.cell));for(const c of n.cells){if(r.has(c)||s.has(c)||o.has(c)||i.has(c)||a.has(c))continue;const l=ls(c,e.grid.width,e.grid.height).filter(d=>r.has(d)).sort((d,u)=>d-u)[0];if(l!==void 0)return{cell:c,attach:l}}}function Fp(e,t,n,r,s){const o=e.areas.find(d=>d.id===s&&d.access==="playable");if(!o)return;const i=Ad(e,n,o);if(!i)return;const a=$r(t,r),c={kind:r,cell:i.cell,attach:i.attach,capacity:a.capacity};qs(e,c);const l={id:e.nextOrderId++,kind:"structure",priority:"normal",paused:!1,committed:e.date,stage:"queued",unitsTotal:a.units,unitsDone:0,budget:0,spent:0,placement:c,cofinanced:!0};return e.worksOrders.push(l),l}function Bp(e,t,n,r,s){const o=e.areas.filter(c=>c.access==="playable").sort((c,l)=>c.id===s?-1:l.id===s?1:c.id-l.id),i=$r(t,r),a=i.forex_usd??0;if(!(a>e.fiscal.balances.forex))for(const c of o){const l=Ad(e,n,c);if(!l)continue;const d={kind:r,cell:l.cell,attach:l.attach,capacity:i.capacity};qs(e,d);const u={id:e.nextOrderId++,kind:"structure",priority:"normal",paused:!1,committed:e.date,stage:"queued",unitsTotal:i.units,unitsDone:0,budget:0,spent:0,placement:d};return u.budget=Pt(u,t,i.units),a>0&&ue(e,"import","forex",-a,`works.${u.id}`),e.worksOrders.push(u),u}}function Up(e,t){const n=e.worksOrders.find(r=>r.id===t);return!n||!n.cofinanced||!J(n)?!1:(n.stage="cancelled",delete n.waiting,!0)}function Wp(e,t,n){const r=Un(e,n.order),s=n.cells!==void 0?new Set(q(n.cells,e.grid)):void 0;let o=0;if(r.kind==="service")e.cellWorks=e.cellWorks.filter(i=>{const a=i.order===r.id&&i.workDone===0&&(!s||s.has(i.cell));return a&&(o+=i.workTotal),!a});else if(r.kind==="road"){let i=0,a=r.path.length;for(const[c,l]of r.path.entries()){if(i>=r.unitsDone&&(!s||s.has(l.cell))){a=c;break}i+=l.units}for(const c of r.path.slice(a))o+=c.units;r.path=r.path.slice(0,a)}else if(r.unitsDone===0&&(!s||s.has(r.placement.cell))){o=r.unitsTotal;const i=-e.fiscal.ledger.filter(a=>a.ref===`works.${r.id}`&&a.account==="forex").reduce((a,c)=>a+c.amount,0);i>0&&ue(e,"import","forex",i,`cancel:works.${r.id}`)}if(o===0)throw new W("cancel_no_unstarted",`works order ${r.id} has no unstarted work to cancel there`,{order:r.id});Rp(e,r,t.works,o),Ji(e,t.params)}function Kp(e,t,n){if(n.type==="commit_works")Ip(e,t,n),Hr(e,t.params);else if(n.type==="build_road")qp(e,t,n),Hr(e,t.params);else if(n.type==="place_structure")Dp(e,t,n),Hr(e,t.params);else if(n.type==="cancel_works")Wp(e,t,n);else if(n.type==="set_works_paused"){if(typeof n.paused!="boolean")throw new Error("paused must be true or false");Un(e,n.order).paused=n.paused}else if(n.type==="set_works_priority"){const r=Un(e,n.order);if(n.priority===void 0)throw new Error("a priority is needed");r.priority=Gs(n.priority)}else if(n.type==="set_works_crews"){const r=Un(e,n.order);if(!Number.isSafeInteger(n.crews)||n.crews<1)throw new Error("crews must be a whole number >= 1");const s=ot(e,t.network),o=r.kind==="service"?Math.max(1,_n(e,r,s)):1,i=Math.max(t.works.crew_per_front,t.works.crew_per_cell)*10*o;if(n.crews>i)throw new W("crews_over_max",`crews may be at most ${i} per order`,{max:i});const a=r.kind==="service"?Math.max(1,_n(e,r,s)*t.works.crew_per_cell):Math.max(1,t.works.crew_per_front);n.crews===a?delete r.crew:r.crew=n.crews}else if(n.type==="set_works_pace"){if(n.pace===void 0)throw new Error("a pace is needed");Np(e,t,Un(e,n.order),n.pace)}else throw new Error(`not a works action: ${n.type}`)}function Nd(e,t){const{works:n,vector:r}=t,s=r?void 0:ot(e,t.network),o=new Set(s?.roads.component.keys()),i=d=>{let u=0;for(const[h,p]of d.path.entries()){if(u+p.units>d.unitsDone)return h;u+=p.units}return d.path.length},a=d=>{if(r)return r.usable(d);const u=d.unitsTotal-d.unitsDone;if(d.kind==="service")return e.cellWorks.reduce((g,w)=>g+(w.order===d.id&&w.stage!=="serviced"&&s.frontage.has(w.cell)?w.workTotal-w.workDone:0),0);if(d.kind==="road"){const g=i(d);if(g>=d.path.length)return 0;const w=d.path[g].cell;return g>0||d.unitsDone>0||d.path[g].upgrade===!0||ls(w,e.grid.width,e.grid.height).some($=>o.has($))?u:0}const h=d.placement;if(!o.has(h.attach)){const g=ls(h.cell,e.grid.width,e.grid.height).find(w=>o.has(w));g!==void 0&&(h.attach=g)}if(!o.has(h.attach)&&!s.frontage.has(h.cell))return 0;const p=h.kind==="power_station"?n.structures.power_station:void 0;return p?Math.min(u,Math.ceil(p.units/p.build_months)):u},c=(d,u)=>r?Math.round(d.budget*u/d.unitsTotal):Pt(d,n,u),l=(d,u)=>{const h=r?d.budget/d.unitsTotal:xd(d,n)*Hs(d,n).money;if(h===0||u<=0)return Math.max(0,u);const p=zn(e,t.params),g=p.debt+p.land+p.general,w=d.paceBase??{units:0,spent:0};let _=Math.min(u,Math.max(0,Math.floor((g+d.spent-w.spent)/h)+w.units-d.unitsDone+1));for(;_>0&&c(d,d.unitsDone+_)-d.spent>g;)_--;return _};return{usable(d){return Kr(d,n,a(d))},cap(d){const u=jd(e,d,n,s);return r?Math.min(u,n.crew_per_front):u},affordable(d,u){return Math.min(u,Kr(d,n,l(d,Math.min(a(d),Xo(d,n,u)))))},work(d,u,h){if(u<=0)return 0;const p=Rd(e,d,r),g=l(d,Math.min(a(d),Xo(d,n,u)));let w=g;if(s&&d.kind==="service"){const k=Lh(e,g,s.frontage,S=>S.order===d.id);w=g-k}const _=Math.min(u,Kr(d,n,w)),$=c(d,d.unitsDone+w)-d.spent;$>0&&(Xl(e,t.params,$,`works.${d.id}`),h.push({step:"construction",kind:"project_paid",detail:{order:d.id,amount:$}}),h.push({step:"construction",kind:"work",detail:{value:$}})),d.spent+=$;const b=d.unitsDone;if(d.unitsDone+=w,d.stage="working",r)r.progress(d,w,$);else if(d.kind==="road"){let k=0;const S=[];for(const y of d.path)k+=y.units,k>b&&k<=d.unitsDone&&(y.upgrade||S.push(y.cell),(y.upgrade||y.class!==void 0&&y.class!=="street")&&Kh(e,y.cell,y.class??"street"));S.length&&(e.roads=[...e.roads,...S].sort((y,v)=>y-v))}else if(d.kind==="structure"&&d.unitsDone===d.unitsTotal){const k=Ih(e,d.placement);k.kind==="facility"&&Hp(e,n,d,k)}return Zi(e,d,n),_>0&&p!==void 0&&h.push({step:"construction",kind:"crew",detail:{area:p,units:_}}),_}}}function Hp(e,t,n,r){const s=e.areas.find(c=>c.access==="playable"&&kr(c.cells,r.cell)),o=$r(t,"facility",r.facility);s.facilities[Po[r.facility]]+=r.capacity;const i=e.labour.wage.state,a=`works.${n.id}`;(o.staff??0)>0&&je(e,{kind:"payroll",perMonth:o.staff*i,index:"wages",baseWage:i,from:e.date+1,createdBy:a}),r.capacity*(o.service_per_place_month??0)>0&&je(e,{kind:"service",perMonth:r.capacity*o.service_per_place_month,index:"none",from:e.date+1,createdBy:a})}function Rd(e,t,n){if(n)return n.area(t);const r=s=>e.areas.find(o=>o.access==="playable"&&kr(o.cells,s))?.id;if(t.kind==="service"){const s=e.zones.find(i=>i.id===t.zone);if(s)return s.area;const o=e.cellWorks.find(i=>i.order===t.id&&i.stage!=="serviced");return o?r(o.cell):void 0}if(t.kind==="road"){let s=0;for(const o of t.path){if(s+o.units>t.unitsDone)return r(o.cell);s+=o.units}return}return r(t.placement.cell)}const Ld=e=>(t,n)=>{const r=Fi(t,e.network),s=t.grid.width;return n.some(o=>[o-s,o+s,...o%s?[o-1]:[],...(o+1)%s?[o+1]:[]].some(i=>r.get(i)==="avenue"))};function Gp(e){return e?{avenueAt:Ld(e),act:(t,n)=>Op(n)?(Kp(t,e,n),!0):!1,afterAction:(t,n)=>{(n.type==="edit_zone"||n.type==="remove_zone")&&Lp(t,e)}}:{}}function Vp(e,t,n,r,s,o){const i=qi(e);try{for(const l of n)r(i,l)}catch(l){return l instanceof W?{ok:!1,error:l.message,code:l.code,meta:l.meta}:{ok:!1,error:l.message}}const a=o?ot(i,o):void 0,c=l=>i.fiscal.ledger.filter(d=>d.ref===`works.${l}`&&d.account==="forex").reduce((d,u)=>d-u.amount,0);return{ok:!0,orders:i.worksOrders.filter(l=>l.id>=e.nextOrderId).map(l=>({order:l.id,kind:l.kind,cells:l.kind==="service"?i.cellWorks.filter(d=>d.order===l.id).length:l.kind==="road"?l.path.length:1,bridges:l.path?.filter(d=>d.bridge).length??0,units:l.unitsTotal,budget:l.budget,forexUsd:c(l.id),compensation:i.fiscal.obligations.filter(d=>d.kind==="compensation"&&d.createdBy===`works.${l.id}`).reduce((d,u)=>d+u.perMonth,0),...s&&l.kind==="service"?{byClass:i.cellWorks.filter(d=>d.order===l.id).reduce((d,u)=>{const h=Ae(s,u.cell);return h&&(d[h]=(d[h]??0)+1),d},{})}:{},...(()=>{const d=l.placement?.kind==="power_station"?t.structures.power_station:void 0,u=d?Math.ceil(d.units/d.build_months):l.unitsTotal,h=l.kind==="service"?_n(i,l):0,p=l.kind==="service"&&a?_n(i,l,a):0,g=l.crew??(l.kind==="service"?Math.max(1,(a&&p||h)*t.crew_per_cell):t.crew_per_front),w=Math.min(u,Xo(l,t,g));return{crewPerMonth:Math.min(g,Kr(l,t,w)),months:Math.ceil(l.unitsTotal/Math.max(1,w))}})()}))}}const Id=e=>e.firm!==void 0||e.builder==="private"||e.builder==="work_unit",Qi=(e,t,n)=>Math.max(1,Math.ceil(e.m2*t.capacity.crew_per_m2*(n?pt(n,"cohort_crew"):1)));function Yp(e,t){const n=Os(e)?t.village_build.build_cost_per_m2:t.construction.cost_per_m2[e.archetype]??0;return e.m2*n/Math.max(1,e.workTotal??1)}function Zp(e,t){return zr(e.state,t)}function zr(e,t){let n=t.capacity.local_crew;for(const r of e.crew)r.from<=e.date&&(n+=r.crew);for(const r of e.fiscal.contracts)r.mode==="pool"&&r.starts<=e.date&&e.date<=(r.ends??e.date)&&(n+=r.crew);return n}const sn=e=>e.workDone*e.crew+e.crewBank,ei=(e,t)=>Math.round(e.budget*(sn(e)+t)/(e.crew*e.workTotal))-e.spent;function pc(e,t,n,r){if(n.budget===0)return r;const s=zn(e.state,t),o=s.debt+s.land+s.general;if(ei(n,r)<=o)return r;let i=n.budget>0?Math.floor((o+n.spent)*n.crew*n.workTotal/n.budget)-sn(n):r;for(i=Math.max(0,Math.min(r,i));i>0&&ei(n,i)>o;)i--;return i}function mc(e,t,n,r){const s=e.state;if(r<=0)return;const o=ei(n,r);o>0&&(Xl(s,t,o,`project.${n.id}`),e.events.push({step:"construction",kind:"project_paid",detail:{project:n.id,amount:o}}),e.events.push({step:"construction",kind:"work",detail:{value:o}})),n.spent+=o,r>0&&e.events.push({step:"construction",kind:"crew",detail:{area:n.area,units:r}}),n.crewBank+=r,n.crewBank>=n.crew&&(n.workDone+=1,n.crewBank-=n.crew),n.stage="building",n.workDone>=n.workTotal&&Jp(e,t,n)}function Jp(e,t,n){const r=e.state,s=t.projects[n.template],o=r.areas.find(a=>a.id===n.area);if(n.stage="done",n.completed=r.date,n.crewBank=0,delete n.waiting,n.kind==="road")o.roadKm+=s.road_km??0;else if(n.kind==="water_main")o.utilities.waterCap+=s.water_m3_day??0;else if(n.kind==="power_line")o.utilities.powerCap+=s.power_kw??0;else if(n.kind==="site_preparation")nd(r,n.cells??[]);else if(n.kind==="village_upgrade")Zf(r,n.area,n.m2??0);else if(n.kind==="school"){const a=s.school_places??0;o.facilities.schoolPlaces+=a;const c=r.labour.wage.state;(s.staff??0)>0&&je(r,{kind:"payroll",perMonth:s.staff*c,index:"wages",baseWage:c,from:r.date+1,createdBy:`project.${n.id}`}),a*(s.service_per_place_month??0)>0&&je(r,{kind:"service",perMonth:a*s.service_per_place_month,index:"none",from:r.date+1,createdBy:`project.${n.id}`})}const i=n.budget*s.maint_rate_year/12;Math.round(i)>0&&je(r,{kind:"maintenance",perMonth:i,index:"none",from:r.date+1,createdBy:`project.${n.id}`});for(const a of r.fiscal.contracts)a.project===n.id&&a.ends===void 0&&(a.ends=r.date);e.events.push({step:"construction",kind:"project_completed",detail:{project:n.id}})}function gc(e,t,n){const r=Qi(e,t,n);return Math.max(0,Math.min(r,r*((e.workTotal??1)-(e.workDone??0))-(e.crewBank??0)))}function Qp(e,t,n){const r=t.freight,s=new Map;for(const[i,a]of n)i!==void 0&&a>0&&s.set(i,(s.get(i)??0)+a);const o=ud(r,Ds(e.state,r),Qh(r,s));return e.events.push(...fd("construction",o)),Xh(r,o)}function Pd(e,t,n){const r=e.state,s=[];let o=0;const i=ln.indexOf(t.growth?.pool_priority??"normal");for(const g of r.blocks)for(const w of g.cohorts){if(w.stage!=="under_construction"||!Id(w))continue;if(w.firm===void 0){s.push({pri:i,start:(w.due??r.date)-(w.workTotal??0),type:0,id:0,ord:o++,area:g.area,cohort:w});continue}const _=r.firms.find($=>$.id===w.firm);s.push({pri:_?.origin==="organic"?i:1,start:_?.accepted??r.date,type:0,id:w.firm,ord:o++,area:g.area,cohort:w})}for(const g of r.fiscal.projects)fe(g)&&(delete g.waiting,g.stage==="stalled"&&(g.stage=g.workDone>0||g.crewBank>0?"building":"committed"),s.push({pri:ln.indexOf(g.priority),start:g.committed,type:1,id:g.id,ord:o++,area:g.area,project:g}));const a=n&&r.worksOrders.some(J)?Nd(r,n):void 0;if(a)for(const g of r.worksOrders){if(!J(g))continue;delete g.waiting;const w=Rd(r,g,n?.vector);s.push({pri:ln.indexOf(g.priority),start:g.committed,type:2,id:g.id,ord:o++,...w!==void 0?{area:w}:{},order:g})}s.sort((g,w)=>g.pri-w.pri||g.start-w.start||g.type-w.type||g.id-w.id||g.ord-w.ord);const c=r.fiscal.frozenUntil!==void 0&&r.date<=r.fiscal.frozenUntil,l=n?.freight?Qp(e,n,s.map(g=>{if(g.order)return[g.area,g.order.paused||c?0:Math.min(a.cap(g.order),a.usable(g.order))];if(g.cohort)return[g.area,gc(g.cohort,t,r)];const w=g.project,_=w.contract!==void 0?r.fiscal.contracts.find($=>$.id===w.contract):void 0;return c||_&&r.date<_.starts?[g.area,0]:[g.area,Math.min(_?Math.min(_.crew,w.crew):w.crew,w.crew*w.workTotal-sn(w))]})):void 0,d=(g,w)=>l&&g!==void 0?Math.max(0,Math.min(w,l.get(g)??1/0)):w,u=(g,w)=>{l&&g!==void 0&&l.has(g)&&l.set(g,l.get(g)-w)},h=new Map;let p=Zp(e,t);for(const g of s){if(g.order){const b=g.order;if(b.paused){b.waiting="paused";continue}if(c){b.waiting="frozen";continue}const k=a.usable(b);if(k===0){b.waiting="access";continue}const S=Math.min(a.cap(b),k),y=Math.min(S,p,d(g.area,S)),v=a.affordable(b,y);v<S&&(b.waiting=v<y?"finance":"capacity");const M=a.work(b,v,e.events);p-=M,u(g.area,M);continue}if(g.cohort){const b=g.cohort,k=Qi(b,t,r),S=Math.max(0,Math.min(k,p,gc(b,t,r),d(g.area,k)));h.set(g.cohort,S),p-=S,u(g.area,S);continue}const w=g.project;if(r.fiscal.frozenUntil!==void 0&&r.date<=r.fiscal.frozenUntil){w.waiting="frozen";continue}if(w.contract!==void 0){const b=r.fiscal.contracts.find(v=>v.id===w.contract);if(r.date<b.starts){w.waiting="mobilization";continue}const k=Math.min(b.crew,w.crew,w.crew*w.workTotal-sn(w)),S=d(g.area,k);if(S===0&&k>0){w.waiting="capacity";continue}const y=pc(e,t,w,S);if(y<S?w.waiting="finance":y<k&&(w.waiting="capacity"),y===0){w.stage="stalled";continue}mc(e,t,w,y),u(g.area,y);continue}const _=Math.min(w.crew,p,w.crew*w.workTotal-sn(w),d(g.area,w.crew)),$=pc(e,t,w,_);if(p-=$,u(g.area,$),$<Math.min(w.crew,w.crew*w.workTotal-sn(w))&&(w.waiting=$<_?"finance":"capacity"),$===0){w.waiting==="finance"&&(w.stage="stalled");continue}mc(e,t,w,$)}return h}const Xp=24,em=rs.village_rental;function tm(e){const t=[];for(const n of e.cohorts){const r=n.stage==="completed"?t.find(s=>s.stage==="completed"&&s.era===n.era&&s.use===n.use&&s.legality===n.legality&&s.archetype===n.archetype&&s.builder===n.builder&&s.zone===n.zone):void 0;r?r.m2+=n.m2:t.push(n)}e.cohorts=t}function nm(e,t=!1,n,r,s){return o=>{const i=o.state,a=e.village_build,c=t?Pd(o,e,r):void 0;t&&td(i,n);for(const l of i.blocks){for(const g of l.cohorts)if(g.stage==="under_construction"){if(c&&Id(g)){const w=Qi(g,e,i);if(g.crewBank=(g.crewBank??0)+(c.get(g)??0),g.crewBank<w)continue;g.crewBank-=w}if(g.workDone=(g.workDone??0)+1,o.events.push({step:"construction",kind:"work",detail:{value:Yp(g,e),builder:g.builder??rs[g.archetype]}}),g.workDone>=(g.workTotal??0)){if(g.stage="completed",g.firm!==void 0&&(g.archetype==="standard_factory"||g.archetype==="shop_market")){const w=i.firms.find(_=>_.id===g.firm);w&&g.archetype===(w.sector==="services"?"shop_market":"standard_factory")&&(w.opens=i.date)}delete g.due,delete g.workDone,delete g.workTotal,delete g.firm,delete g.crewBank,l.events.push({date:i.date,kind:"complete",use:g.use,m2:g.m2,builder:g.builder??rs[g.archetype]})}}tm(l);const d=i.housing.find(g=>g.area===l.area),u=i.villagePlots.find(g=>g.area===l.area),h=i.pops.find(g=>g.area===l.area&&g.kind==="villager")?.size??0;if(d&&u&&u.footprintM2>0&&h>0){const g=d.rent*Math.min(1,d.crowding)*a.horizon_months,w=a.build_cost_per_m2,_=a.p_enforce[i.policy.enforcement]*w;if(g-w-_>a.hurdle*w){const $=e.housing.m2_per_bed.village_rental,b=Math.max(0,d.occupants.rental+d.turnedAway-Cs(l,e).rental-gd(l,e)),k=Math.min(h*a.max_start_m2_per_villager_month,b*$*a.response),S=l.cohorts[0]?.era??0,y=Math.min(e.eras[S].structural_max_floors,a.enforcement_max_floors[i.policy.enforcement]),v=wn(l,["completed","under_construction"]),M=Math.floor(Math.min(k,Math.max(0,u.footprintM2*y-v)));if(M>0){const E=Math.min(M,Math.max(0,Math.floor(u.footprintM2*a.legal_floors-v))),C=i.date+a.duration_months;for(const[j,L]of[[E,"permitted"],[M-E,"unpermitted_tolerated"]])j<=0||(l.cohorts.push({era:S,use:Gt.village_rental,stage:"under_construction",legality:L,m2:j,archetype:"village_rental",due:C,workDone:0,workTotal:a.duration_months}),l.events.push({date:i.date,kind:"start",use:Gt.village_rental,m2:j,builder:em}))}}}l.events=l.events.filter(g=>g.date>i.date-Xp);const p=i.areas.find(g=>g.id===l.area);p&&(p.illegalFloorShare=xi(l))}s&&e.growth&&ap(o,e,s)}}const wc=["debt_service","arrears","payroll","baseline","service","maintenance","compensation","transfer"],rm=["baseline","payroll","service"];function _c(e,t,n,r){if(t==="project"){Zl(e,n,{rateMonth:r.fiscal.loan.rate_month,graceMonths:r.fiscal.loan.grace_months,termMonths:r.fiscal.loan.term_months},"briefing");return}const s=e.fiscal,o={...r.fiscal.short_loan,grace_months:0},i=s.nextId.loan++;s.loans.push({id:i,kind:t,principal:n,rate:o.rate_month,taken:e.date,schedule:Yl(n,o.rate_month,e.date+1,o.grace_months,o.term_months)}),ue(e,"loan","general",n,`loan.${i}`)}function qd(e,t){const n=e.state,r=n.fiscal,s=t.fiscal.loan;if(r.projectLoan==="taken"||n.pendingCards.some(i=>i.card===cr))return!1;const o=e.raise({card:cr,options:["take","decline"],interrupting:!1});return o.payload={principal:s.principal,rate_month:s.rate_month,grace_months:s.grace_months,term_months:s.term_months},o.expires=n.date+s.offer_months,r.projectLoan="offered",!0}function sm(e,t){return n=>{const r=n.state,s=r.fiscal,o=e.fiscal,i=(O,N)=>n.events.push({step:"finance",kind:O,detail:N});for(const{card:O,option:N}of r.answered)O.card===Wo?s.deficit={turn:r.turn,option:N}:O.card===cr&&s.projectLoan==="offered"&&(N==="take"?(_c(r,"project",o.loan.principal,e),s.projectLoan="taken",i("loan_taken",{})):(s.projectLoan="declined",i("loan_declined",{})));r.pendingCards=r.pendingCards.filter(O=>O.card!==cr||O.expires===void 0||r.date<O.expires?!0:(s.projectLoan="declined",i("loan_lapsed",{card:O.id}),!1));const a=Lt(r,t);let c=0;for(const O of r.firms)Vf(O,r.date)||(c+=O.output*e.industry.by_ownership[O.ownership].value_added_ratio*a.tax.value_added_rate[O.ownership]);let l=ue(r,"tax","general",c*o.collection_efficiency*a.tax.local_share,"tax.industry");if(e.growth){let O=0;for(const N of r.labour.servicePosts){const F=r.labour.jobs.find(V=>V.area===N.area&&V.sector==="services");F&&F.jobs>0&&(O+=N.formal*(F.filled/F.jobs))}l+=ue(r,"tax","general",O*e.gdp.base_va_per_job_month.services*e.growth.services.tax_rate*o.collection_efficiency*a.tax.local_share,"tax.services")}l+=ue(r,"tax","general",o.county_base_revenue_per_month,"tax.county_base"),l+=ue(r,"grant","general",o.provincial_base_grant_per_year/12*As(a,r.date)*pt(r,"grant"),"grant.provincial_base");const d=Gl(a,r.date);if(d>0){let O=0;for(const N of r.firms)N.zone!==void 0&&(O+=(N.floorM2+N.dormM2)/e.industry.max_far*(N.terms?.landFeeFactor??1));for(const N of r.blocks)for(const F of N.cohorts)F.zone!==void 0&&F.firm===void 0&&(F.builder==="private"||F.builder==="work_unit")&&F.stage!=="demolished"&&(O+=F.m2/e.industry.max_far);ue(r,"land_fee","land",d*O/12,"land_fee")}let u=0;for(const O of r.firms)u+=O.output*e.industry.by_ownership[O.ownership].export_share;ue(r,"retention","forex",u*o.forex.retention_share/o.forex.yuan_per_usd,"retention");const h=Math.min(Il(r,e),Math.max(0,Math.floor(r.fiscal.balances.forex)));if(h>0&&ue(r,"import","forex",-h,"import.trade"),e.trade){const O=e.trade.customs;let N=0;for(const V of r.firms){const Ue=e.freight?Fs(V,e.freight):void 0;Ue&&(N+=V.output*e.industry.by_ownership[V.ownership].export_share*Ue.input_ratio)}const F=N*O.input_rate+Ll(r,e)*O.import_rate;l+=ue(r,"customs","general",F*o.collection_efficiency*O.local_share,"customs")}const p=Ls(r,e),g=[{ref:"baseline",kind:"baseline",amount:p}];for(const O of s.obligations)Ns(O,r.date)&&g.push({ref:O.createdBy,kind:O.kind,amount:vr(O,r)});for(const O of s.loans){const N=Rs(O,r.date);N>0&&g.push({ref:`loan.${O.id}`,kind:"debt_service",amount:N})}g.sort((O,N)=>wc.indexOf(O.kind)-wc.indexOf(N.kind));const w=g.reduce((O,N)=>O+N.amount,0),_=g.filter(O=>rm.includes(O.kind)),$=_.reduce((O,N)=>O+N.amount,0),b=Math.floor(o.austerity_max_cut*$),k=Math.min(1,Math.max(0,pt(r,"service_budget")));let S=Math.min(b,$-Math.round($*k)),y=Math.max(0,w-S-s.balances.general),v=0;if(y>0){const O=s.deficit?.turn===r.turn?s.deficit.option:void 0;if(s.deficit?.turn!==r.turn){const N=n.raise({card:Wo,options:[...wh],interrupting:!0});N.payload={shortfall:y,capacity:Ho(r,e)},s.deficit={turn:r.turn}}else{const N=[...new Set([...O?[O]:[],"borrow_short","austerity"])];for(const F of N){if(y<=0)break;if(F==="borrow_short"){const V=Math.min(y,Ho(r,e));V>0&&(_c(r,"short",V,e),y-=V,i("short_borrowing",{amount:V}))}else if(F==="use_land_money"){const V=Math.min(y,s.balances.land);V>0&&(v=V,y-=V,a.landForRecurring!=="sanctioned"&&i("land_for_recurring",{amount:V,status:a.landForRecurring}))}else{const V=Math.min(y,b-S);V>0&&(S+=V,y-=V)}}}}const M=_e(S,_.map(O=>O.amount)),E=new Map(_.map((O,N)=>[O,M[N]]));let C=v,j=0,L=0,I=0;for(const O of g){let N=O.amount-(E.get(O)??0);for(const F of["general","land"]){const V=F==="general"?s.balances.general:C,Ue=Math.min(N,V);Ue>0&&(ue(r,"obligation",F,-Ue,O.ref),F==="land"&&(C-=Ue),N-=Ue,j+=Ue)}N>0&&(L+=N,O.kind==="payroll"&&(I+=N))}if(L>0&&(je(r,{kind:"arrears",perMonth:L,index:"none",from:r.date+1,until:r.date+1,createdBy:"arrears"}),i("arrears",{amount:L,payroll:I})),s.austerity=$>0?S/$:0,s.loanWanted){s.loanWanted=!1;const O=Math.max(0,-Ge(r,e)),N=O>0?Ni(r,e,t,O):0;N>0?i("credit_drawn",{amount:N}):qd(n,e)}i("month",{revenue:l,due:w,baseline:p,paid:j,austerity:s.austerity})}}function om(e){return t=>{const n=t.state,r=e.housing;for(const s of n.housing){const o=n.blocks.find(h=>h.area===s.area);s.beds=o?Cs(o,e):{local:0,rental:0};const i=Jf(n,s.area),a=i.filter(h=>nt(h.kind));let c=a.reduce((h,p)=>h+p.size,0);const l=Math.floor(r.crowding_max*s.beds.rental);if(c>l){const h=_e(c-l,a.map(p=>p.size));a.forEach((p,g)=>{const w=Fl(n,p,h[g],e);w<=0||t.events.push({step:"housing",kind:"flow",detail:{area:p.area,pop:p.kind,inflow:0,outflow:w,reason:"crowding_cap"}})}),c=a.reduce((p,g)=>p+g.size,0)}s.occupants={local:i.filter(h=>!nt(h.kind)).reduce((h,p)=>h+p.size,0),rental:c},s.crowding=c/Math.max(1,s.beds.rental);const d=(c+s.turnedAway)/Math.max(1,s.beds.rental),u=r.base_rent*Math.pow(Math.max(d,r.crowding_floor),r.rent_elasticity);s.rent+=r.rent_speed*(u-s.rent)}}}const $t="leader.shortcut",im="shekou.competes",am=1e4;function cm(e,t){if(!Array.isArray(e))throw new Error("investors: expected a list");const n=new Set;return e.map((r,s)=>{if(typeof r?.id!="string"||!r.id)throw new Error(`investors[${s}]: id is missing`);if(n.has(r.id))throw new Error(`investors: duplicate id ${r.id}`);if(n.add(r.id),!gn.includes(r.ownership))throw new Error(`${r.id}: unknown ownership ${r.ownership}`);if(typeof r.name?.zh!="string"||typeof r.name?.en!="string")throw new Error(`${r.id}: name needs zh and en`);if(typeof r.existing_premises!="boolean")throw new Error(`${r.id}: existing_premises must be true or false`);if(r.requires!==void 0&&(typeof r.requires!="string"||!r.requires))throw new Error(`${r.id}: requires must be an unlock key`);if(!t.investors.archetypes[r.id])throw new Error(`${r.id}: params.investors.archetypes has no entry for it`);return{id:r.id,name:{zh:r.name.zh,en:r.name.en},ownership:r.ownership,existingPremises:r.existing_premises,...r.requires?{requires:r.requires}:{}}})}function lm(e,t){let n=0,r=e.length-1;for(;n<=r;){const s=n+r>>1,o=e[s];if(o===t)return!0;o<t?n=s+1:r=s-1}return!1}const Dd=(e,t)=>!t.requires||e.events.unlocked.includes(t.requires);function Fd(e,t,n,r,s=!1){const o=q(t.runs,e.grid);return(r?o.filter(a=>lm(r.cells,a)).length:o.length)*(s?1:t.servicedShare??1)*am*n.industry.max_far*Ts(n.growth,t).far}const Bd=(e,t)=>Bs(e,t),lr=(e,t,n,r,s,o=!1)=>t.use==="industrial"&&Bd(e,t.id)+n.floorM2+n.dormM2<=Fd(e,t,r,s,o),Ud=(e,t)=>e.firms.reduce((n,r)=>n+(r.area===t&&r.premises==="existing"?r.jobs:0),0),Wd=(e,t,n,r)=>e.areas.some(s=>s.id===t&&s.access==="playable")&&Ud(e,t)+n.jobs<=r.industry.premises_jobs_per_area;function Kd(e,t,n,r,s){const o=e.zones.filter(i=>lr(e,i,n,r,s)).map(i=>`accept:zone:${i.id}`);if(t.existingPremises){const i=e.areas.filter(a=>a.access==="playable").map(a=>a.id).sort((a,c)=>a-c);for(const a of i)Wd(e,a,n,r)&&o.push(`accept:premises:${a}`)}return o.push("decline"),o}function yc(e,t,n,r){return["decline",...e.zones.filter(o=>!lr(e,o,t,n,r)&&lr(e,o,t,n,r,!0)).map(o=>`accept:zone:${o.id}`)]}const Gr=e=>e.payload?.terms,at=e=>{const t=e.payload?.offer;if(!t)throw new Error(`card ${e.id} carries no offer`);return t},dm=e=>e.leadership.leaders.find(t=>t.traits.includes("deal_maker"));function ti(e,t,n,r,s,o,i=!1){const a=e.state,c=zi(s,n.id,n.ownership,r),l=Kd(a,n,c,s,o);if(!l.some(u=>u!=="decline")){e.events.push({step:t,kind:"offer_not_sited",detail:{archetype:n.id,jobs:c.jobs}});return}const d=e.raise({card:n.id,options:l,interrupting:i});return d.payload={offer:{...c}},d.expires=a.date+s.investors.offer_months,e.events.push({step:t,kind:"offer_raised",detail:{card:d.id,jobs:c.jobs}}),d}function um(e,t){const n=t.investors??[],r=new Map(n.map(s=>[s.id,s]));return s=>{if(!n.length)return;const o=s.state,i=(u,h)=>s.events.push({step:"investment",kind:u,detail:h}),a=u=>{const h=u.payload?.cofinanced;typeof h=="number"&&Th(o,h)&&i("cofinance_withdrawn",{card:u.id,project:h});const p=u.payload?.cofinancedOrder;if(typeof p=="number"&&Up(o,p)&&i("cofinance_withdrawn",{card:u.id,order:p}),!o.events.unlocked.includes(im))return;const g=o.shekou;g.carry=Math.round((g.carry+e.shekou.capture_share)*1e9)/1e9,g.carry>=1&&(g.carry=Math.round((g.carry-1)*1e9)/1e9,g.captured+=1,g.jobs+=at(u).jobs,i("shekou_captured",{card:u.id,jobs:at(u).jobs}))};o.pendingCards=o.pendingCards.filter(u=>!r.has(u.card)||u.expires===void 0||o.date<u.expires?!0:(i("offer_lapsed",{card:u.id}),a(u),!1));for(const{card:u,option:h}of o.answered){if(u.card===$t){c(u,h);continue}const p=r.get(u.card);if(!p)continue;if(h==="decline"){i("offer_declined",{card:u.id}),a(u);continue}const g=at(u),[,w,_]=h.split(":"),$=Number(_);let b;if(w==="zone"){const k=o.zones.find(S=>S.id===$);k&&lr(o,k,g,e,t.buildable)&&(b=Ur(o,e,g,{premises:"new_factory",area:k.area,zone:k.id},void 0,Gr(u)).id)}else w==="premises"&&p.existingPremises&&Wd(o,$,g,e)&&(b=Ur(o,e,g,{premises:"existing",area:$},void 0,Gr(u)).id);b!==void 0?i("offer_accepted",{card:u.id,firm:b}):(i("offer_failed",{card:u.id,option:h}),a(u))}function c(u,h){const p=o.leadership.leaders.find(S=>S.id===u.payload?.leader),g=u.payload?.offerCard;if(h==="decline"){p&&(p.rapport=Math.max(-100,p.rapport-e.shortcut.rapport_on_decline)),i("shortcut_declined",{card:u.id,offer:g});return}const w=o.pendingCards.findIndex(S=>S.id===g),_=o.zones.find(S=>S.id===Number(h.split(":")[2])),$=at(u);if(w<0||!p||!_||!lr(o,_,$,e,t.buildable,!0)){i("offer_failed",{card:u.id,option:h});return}const[b]=o.pendingCards.splice(w,1),k=Ur(o,e,$,{premises:"new_factory",area:_.area,zone:_.id},p.id,Gr(b)).id;p.disciplineRisk+=e.shortcut.discipline_weight,o.leadership.entangled.push({leader:p.id,ref:`firm.${k}`,date:o.date}),i("offer_accepted",{card:g,firm:k,shortcut:p.id})}o.pendingCards=o.pendingCards.filter(u=>u.card!==$t||o.pendingCards.some(h=>h.id===u.payload?.offerCard)&&o.leadership.leaders.some(h=>h.id===u.payload?.leader)?!0:(i("shortcut_withdrawn",{card:u.id}),!1));for(const u of o.pendingCards){const h=r.get(u.card);h?u.options=Kd(o,h,at(u),e,t.buildable):u.card===$t&&(u.options=yc(o,at(u),e,t.buildable))}const l=pt(o,"investor_rate");for(const u of n){if(!Dd(o,u))continue;const h=e.investors.archetypes[u.id];if(s.rng.float()>=Math.min(1,h.rate_per_quarter/3*l))continue;const[p,g]=h.jobs;ti(s,"investment",u,p+s.rng.int(g-p+1),e,t.buildable)}const d=dm(o);if(!(!d||o.pendingCards.some(u=>u.card===$t)))for(const u of[...o.pendingCards]){if(!r.has(u.card)||u.payload?.shortcutOffered||u.options.some(g=>g.startsWith("accept:zone:")))continue;const h=yc(o,at(u),e,t.buildable);if(h.length<2)continue;u.payload={...u.payload,shortcutOffered:!0};const p=s.raise({card:$t,options:h,interrupting:!1});p.payload={offerCard:u.id,offer:{...at(u)},leader:d.id},u.expires!==void 0&&(p.expires=u.expires),i("shortcut_offered",{card:p.id,offer:u.id});break}}}function fm(e,t,n,r={}){const s=at(t),o=n.investors.archetypes[s.archetype];if(!o)throw new Error(`params: investors.archetypes has no ${s.archetype}`);const i=t.card===$t,a=i?e.pendingCards.find(k=>k.id===t.payload?.offerCard):t,c=Nl(n,s.archetype,i?String(t.payload?.leader):void 0,a?Gr(a):void 0),l=c?.taxHolidayMonths??0,d=c?.landFeeFactor??1,u=n.industry.by_ownership[s.ownership],h=Math.floor(s.dormM2/n.housing.m2_per_bed.dormitory),p=k=>{const S=e.areas.find(M=>M.id===k);let y=0,v=0;for(const M of e.firms)M.area===k&&(y+=M.powerKw,v+=M.waterM3Day);return{powerFreeKw:Math.max(0,S.utilities.powerCap-y),waterFreeM3Day:Math.max(0,S.utilities.waterCap-v)}},g=k=>{const S=s.jobs*u.output_per_job_month*12*k;return{output:S,exports:S*u.export_share,valueAdded:S*u.value_added_ratio}},w=n.fiscal,_=r.fiscal?Lt(e,r.fiscal):void 0,$=(k,S,y)=>{if(!_)return{};const v=S?y/n.industry.max_far*d:0,M=E=>Gl(_,e.date+E)*v/12;return{fiscal:{cashThisQuarter:Math.round(M(0)+M(1)+M(2)),retainedTaxPerYear:Math.round(k.valueAdded*_.tax.value_added_rate[s.ownership]*w.collection_efficiency*_.tax.local_share),newObligationsPerYear:Math.round(12*(s.jobs*(w.admin_per_resident_month+w.police_per_present_month)+y*w.sanitation_per_m2_month))}}},b=[];for(const k of t.options){const[,S,y]=k.split(":");if(S==="zone"){const v=e.zones.find(M=>M.id===Number(y));if(!v)continue;b.push({option:k,area:v.area,premises:"new_factory",shortcut:i,opensInMonths:o.build_months-1,floorM2:s.floorM2,dormM2:s.dormM2,dormBeds:h,bedsNeeded:Math.max(0,s.jobs-h),zoneFreeM2:Fd(e,v,n,r.buildable,i)-Bd(e,v.id),...p(v.area),taxHolidayMonths:l,landFeeFactor:d,perYear:g(1),...$(g(1),!0,s.floorM2+s.dormM2)})}else if(S==="premises"){const v=Number(y);b.push({option:k,area:v,premises:"existing",shortcut:!1,opensInMonths:1,floorM2:0,dormM2:0,dormBeds:0,bedsNeeded:s.jobs,premisesJobsFree:n.industry.premises_jobs_per_area-Ud(e,v),...p(v),taxHolidayMonths:l,landFeeFactor:1,perYear:g(n.industry.premises_output_factor),...$(g(n.industry.premises_output_factor),!1,0)})}}return{archetype:s.archetype,ownership:s.ownership,jobs:s.jobs,buildMonths:o.build_months,rampMonths:o.ramp_months,powerKw:s.powerKw,waterM3Day:s.waterM3Day,sites:b}}const hm=["roads","servicedLand","waterPower"],bc=10,pm=e=>Math.max(0,br(e).total-e.firms.reduce((t,n)=>t+n.powerKw,0));function mm(e,t){if(!t)return e.length;const n=t.cells;let r=0,s=0,o=0;for(;r<e.length&&s<n.length;)e[r]===n[s]?(o++,r++,s++):e[r]<n[s]?r++:s++;return o}const Nr=(e,t)=>{let n=0,r=e.length-1;for(;n<=r;){const s=n+r>>1,o=e[s];if(o===t)return!0;o<t?n=s+1:r=s-1}return!1};function dr(e,t,n){const r=t.readiness,s=e.areas.filter(k=>k.access==="playable"&&r.areas.includes(k.id)),o=(2*r.road_reach_cells+1)*bc;let i=0,a=0,c=0,l=0;for(const k of s){const S=mm(k.cells,n);i+=S;let y=0;for(const j of e.roads)Nr(k.cells,j)&&y++;a+=Math.min(S,(k.roadKm+y/bc)*o);let v=0,M=0,E=0,C=0;for(const j of e.firms)j.area===k.id&&(v+=j.powerKw,M+=j.waterM3Day);for(const j of e.structures)j.kind!=="power_source"&&j.kind!=="power_substation"&&j.kind!=="water_source"||Nr(k.cells,j.cell)&&(j.kind==="water_source"?C+=j.capacity:E+=j.capacity);c+=Math.max(0,k.utilities.powerCap+E-v),l+=Math.max(0,k.utilities.waterCap+C-M)}let d=0;for(const k of q(e.servicedLand,e.grid))(!n||Nr(n.cells,k))&&s.some(S=>Nr(S.cells,k))&&d++;const u=k=>i>0?k/i:0,h=t.industry.by_ownership[r.standard_wave.ownership],p=r.standard_wave.jobs*h.power_kw_per_job;r.standard_wave.jobs*h.water_m3_day_per_job;const g=(k,S)=>S>0?k/S:1,w={roads:Math.min(1,u(a)/r.full_at.roads),servicedLand:Math.min(1,u(d)/r.full_at.serviced_land),waterPower:Math.min(1,g(Math.min(c,pm(e)),p))},_=r.weights,$=(_.roads*w.roads+_.serviced_land*w.servicedLand+_.water_power*w.waterPower)/(_.roads+_.serviced_land+_.water_power);let b="roads";for(const k of hm)w[k]<w[b]&&(b=k);return{...w,bar:$,weakest:b,cells:i}}function us(e,t){const n=t.readiness.first_wave;return n.min_cards+Math.round(Math.min(1,Math.max(0,e))*(n.max_cards-n.min_cards))}const Eo=e=>e.reduce((t,n)=>t+n,0),Nn=e=>e[e.length-1]??0,gm=(e,t)=>e.fiscal.ledger.reduce((n,r)=>n+(r.date===t&&r.type==="tax"?r.amount:0),0);function wm(e,t){const n=Ls(e,t);let r=0;for(let s=e.date;s<e.date+12;s++){r+=n;for(const o of e.fiscal.obligations)Ns(o,s)&&(r+=vr(o,e));for(const o of e.fiscal.loans)r+=Rs(o,s)}return r}function _m(e){let t=0;for(let n=e.date;n<e.date+12;n++)for(const r of e.fiscal.loans)t+=Rs(r,n);return t}function Hd(e,t,n){const r=e.history,s=Math.min(12,r.months.length),o=r.resident[s-1]??0,i=Eo(r.gdp.slice(0,s)),a=Eo(r.gdp.slice(-12));let c=0;for(const _ of e.fiscal.obligations)_.kind==="arrears"&&Ns(_,e.date)&&(c+=vr(_,e));const l=[e.date-3,e.date-2,e.date-1],d=12*(Eo(l.map(_=>gm(e,_)))/l.length),u=wm(e,t),h=e.reviews.held[e.reviews.held.length-1],p=Nn(r.months),g=Ql(e,p-23,p),w=r.revenue.slice(-12).reduce((_,$)=>_+$,0);return{growth:{residents:o>0?Nn(r.resident)/o:0,gdp:i>0?a/i:0},ledger:{reserve:e.fiscal.balances.general,debtOutstanding:Nn(r.debtOutstanding),arrears:c},...h?{lastReview:h}:{},scrutiny:e.climate.scrutiny,illegalShare:Nn(r.illegalShare),fiscalTest:{grantFactor:As(Lt(e,n),e.date),revenuePerYear:d,dueNext12:u,balance:d-u,debtService:_m(e)},forex:{burnedUsd:-e.fiscal.ledger.reduce((_,$)=>_+($.type==="import"&&$.ref==="import.trade"?$.amount:0),0),earnedUsd:e.fiscal.ledger.reduce((_,$)=>_+($.type==="retention"?$.amount:0),0),quotaUsd:e.fiscal.balances.forex},bankShare:Math.round(g.share*1e4)/1e4,briefingLoan:Math.round(e.fiscal.loans.reduce((_,$)=>_+($.kind==="project"&&($.origin??"briefing")==="briefing"?It($,e.date):0),0)),debtToRevenue:w>0?Math.round(Nn(r.debtOutstanding)/w*1e4)/1e4:0,wageMonth:e.labour.wage.factory,shedBeds:Ci(e,t)}}const ym=["offer","readiness_check","unlock","set_regime","sez_open","first_wave","scrutiny","cost","standing","set_permit","commit_choice","offer_loan","cofinance","contract_team","rush","orders","budget_report","sweep","veto","end_run","modifier","modifier_shift","credit_draw","crew_arrival","set_aside","order_structure","buy_power"],bm={scrutiny:["scrutiny"],cost:["cost"],standing:["standing"],orders:["factor","months"],credit_draw:["credit"],buy_power:["kw"]},vm=["first_zone_firm_open","firm_open","shekou_captured","site_preparation_committed","village_works","power_shortage"],km=["site_free","formed_use","commercial_corridor","road_class","structure","structure_building","team_active","power_shortage","fired"],$m=["commercial_corridor","power_shortage"],vc=["beijing","province","city","hong_kong"],kc=["opening","warning","relief","texture"],$c=["unlock","modifier"],Sm="noted",Gd="climate.failure",Vd="review.recalled",Sc=["anchor","scripted","recurring","emergent","milestone","news"],zc=e=>Number.isInteger(e)&&e>=0&&e<=11,Mc=e=>Number.isInteger(e)&&e>=0;function Ec(e,t,n){if(e===void 0)return[];if(!Array.isArray(e))throw new Error(`${t}: ${n} must be a list`);return e.map(r=>{if(!ym.includes(r?.kind))throw new Error(`${t}: unknown effect kind ${r?.kind}`);if(r.kind==="offer"&&typeof r.archetype!="string")throw new Error(`${t}: an offer names an archetype`);if(r.interrupting!==void 0){if(r.kind!=="offer")throw new Error(`${t}: only an offer effect may set interrupting`);if(typeof r.interrupting!="boolean")throw new Error(`${t}: an offer's interrupting must be true or false`)}if(r.kind==="unlock"&&(typeof r.key!="string"||!r.key))throw new Error(`${t}: an unlock names a key`);if(r.kind==="set_regime"&&typeof r.regime!="string")throw new Error(`${t}: set_regime names a regime`);if((r.kind==="commit_choice"||r.kind==="cofinance")&&!Number.isInteger(r.area))throw new Error(`${t}: ${r.kind} names an area`);if(r.kind==="cofinance"&&typeof r.template=="string"==(r.structure!==void 0))throw new Error(`${t}: cofinance names a template or a structure, not both`);if(r.kind==="cofinance"&&r.structure!==void 0&&!Li.includes(r.structure))throw new Error(`${t}: cofinance cannot order a ${r.structure}`);if((r.kind==="contract_team"||r.kind==="crew_arrival")&&typeof r.team!="string")throw new Error(`${t}: ${r.kind} names a team`);if(r.kind==="veto"&&typeof r.reason!="string")throw new Error(`${t}: a veto names its reason`);if(r.kind==="modifier"&&!Ya.includes(r.target))throw new Error(`${t}: a modifier's target must be one of ${Ya.join(", ")}`);if(r.kind==="modifier_shift"&&(typeof r.source!="string"||!r.source))throw new Error(`${t}: modifier_shift names its source event`);if(r.kind==="set_aside"&&(typeof r.site!="string"||!r.site))throw new Error(`${t}: set_aside names a landmark`);if(r.kind==="order_structure"&&!["power_substation","power_station"].includes(r.structure))throw new Error(`${t}: order_structure orders a substation or a station, not a ${r.structure}`);if(r.kind==="order_structure"&&r.area!==void 0&&!Number.isInteger(r.area))throw new Error(`${t}: order_structure's area must be a whole number`);if(r.option!==void 0&&n!=="on_answer")throw new Error(`${t}: only an on_answer effect names an option`);return{...r}})}function zm(e){const t=e.trigger??{},n=["date","prologue_turn","month_of_year","hazard","condition"].filter(i=>t[i]!==void 0),r=n.includes("hazard")?["hazard"]:n;if(r.length!==1)throw new Error(`${e.id}: the trigger needs exactly one of date, prologue_turn, month_of_year, hazard and condition`);const s=t.recurring===!0,o=i=>{if(!vm.includes(i))throw new Error(`${e.id}: unknown condition ${i}`);return i};switch(r[0]){case"date":return{trigger:{date:ki(String(t.date))},recurring:!1};case"prologue_turn":if(!Mc(t.prologue_turn))throw new Error(`${e.id}: prologue_turn must be a whole number`);return{trigger:{prologueTurn:t.prologue_turn},recurring:!1};case"month_of_year":if(!zc(t.month_of_year))throw new Error(`${e.id}: month_of_year must be 0..11`);if(!s)throw new Error(`${e.id}: a month_of_year trigger is recurring`);return{trigger:{monthOfYear:t.month_of_year},recurring:!0};case"hazard":{if(!(typeof t.hazard=="number"&&t.hazard>=0&&t.hazard<=1))throw new Error(`${e.id}: hazard must be in [0, 1]`);if(t.months_of_year!==void 0&&!(Array.isArray(t.months_of_year)&&t.months_of_year.every(zc)))throw new Error(`${e.id}: months_of_year must list months 0..11`);for(const i of["from_turn","guaranteed_by_turn"])if(t[i]!==void 0&&!Mc(t[i]))throw new Error(`${e.id}: ${i} must be a whole number`);if(t.guaranteed_by_turn!==void 0&&t.from_turn!==void 0&&t.guaranteed_by_turn<t.from_turn)throw new Error(`${e.id}: guaranteed_by_turn must not come before from_turn`);return{trigger:{hazard:t.hazard,...t.months_of_year?{monthsOfYear:[...t.months_of_year]}:{},...t.from_turn!==void 0?{fromTurn:t.from_turn}:{},...t.guaranteed_by_turn!==void 0?{guaranteedByTurn:t.guaranteed_by_turn}:{},...t.condition!==void 0?{condition:o(t.condition)}:{}},recurring:s}}default:return{trigger:{condition:o(t.condition)},recurring:!1}}}function xc(e,t,n,r,s){if(e===void 0)return;if(e===null||typeof e!="object"||Array.isArray(e))throw new Error(`${t}: ${n} must be a map`);const o=[];for(const[i,a]of Object.entries(e)){if(!km.includes(i))throw new Error(`${t}: unknown ${n} condition ${i}`);const c=i;if($m.includes(c)){if(a!==!0)throw new Error(`${t}: ${n}.${c} takes no argument`);o.push({kind:c});continue}if(typeof a!="string"||!a)throw new Error(`${t}: ${n}.${c} needs an argument`);if(c==="site_free"){const l=s.find(d=>d.id===a);if(!l)throw new Error(`${t}: ${n}.site_free names no landmark ${a}`);if(!l.use)throw new Error(`${t}: ${n}.site_free cannot set aside ${a}: it has no land use`)}else{if(c==="formed_use"&&!_r.includes(a))throw new Error(`${t}: ${n}.formed_use names an unknown land use ${a}`);if(c==="road_class"&&!_t.includes(a))throw new Error(`${t}: ${n}.road_class names an unknown class ${a}`);if((c==="structure"||c==="structure_building")&&!Ri.includes(a))throw new Error(`${t}: ${n}.${c} names an unknown structure ${a}`);if(c==="team_active"&&!r.teams[a])throw new Error(`${t}: ${n}.team_active names an unknown team ${a}`)}o.push({kind:c,arg:a})}if(!o.length)throw new Error(`${t}: ${n} needs at least one condition`);return o}function Mm(e,t,n,r,s=[]){if(!Array.isArray(e))throw new Error("events: expected a list");for(const[a,c]of Object.entries(t.sez.priorities))for(const l of Object.keys(c))if(!n.some(d=>d.id===l))throw new Error(`params: sez.priorities.${a} names unknown archetype ${l}`);const o=new Set,i=e.map((a,c)=>{if(typeof a?.id!="string"||!a.id)throw new Error(`events[${c}]: id is missing`);if(o.has(a.id))throw new Error(`events: duplicate id ${a.id}`);if(o.add(a.id),typeof a.name?.zh!="string"||typeof a.name?.en!="string")throw new Error(`${a.id}: name needs zh and en`);if(!Sc.includes(a.family))throw new Error(`${a.id}: family must be one of ${Sc.join(", ")}`);const l=a.description;if(l!==void 0&&(typeof l?.zh!="string"||!l.zh.trim()||typeof l.en!="string"||!l.en.trim()))throw new Error(`${a.id}: description needs a non-empty zh and en`);const{trigger:d,recurring:u}=zm(a);if(a.family==="anchor"&&!("date"in d))throw new Error(`${a.id}: an anchor fires on its date`);let h,p;if(a.family==="news"){if(!vc.includes(a.news?.desk))throw new Error(`${a.id}: news.desk must be one of ${vc.join(", ")}`);if(!kc.includes(a.news?.tone))throw new Error(`${a.id}: news.tone must be one of ${kc.join(", ")}`);if(a.news.weather!==void 0)throw new Error(`${a.id}: news has no weather; a timed modifier carries it (§5.8)`);if(typeof a.text?.zh!="string"||!a.text.zh.trim()||typeof a.text?.en!="string"||!a.text.en.trim())throw new Error(`${a.id}: news text needs a non-empty zh and en`);if(!Array.isArray(a.claims)||!a.claims.length)throw new Error(`${a.id}: a news record cites at least one claim`);if(a.card!==void 0||a.on_answer!==void 0)throw new Error(`${a.id}: a news record has no card`);if(!("date"in d)&&!Go({trigger:d,recurring:u}))throw new Error(`${a.id}: news fires on a date, or at turn 0`);for(const y of a.effects??[])if(!$c.includes(y?.kind))throw new Error(`${a.id}: a news record's effects may only be ${$c.join(" or ")}`);h={desk:a.news.desk,tone:a.news.tone},p={zh:a.text.zh,en:a.text.en}}else if(a.news!==void 0||a.text!==void 0)throw new Error(`${a.id}: only a news record has news and text`);for(const y of["requires","until"])if(a[y]!==void 0&&(typeof a[y]!="string"||!a[y]))throw new Error(`${a.id}: ${y} names an unlock key`);let g;if(a.card!==void 0){const y=Array.isArray(a.card.options)?a.card.options:[];if(!y.length)throw new Error(`${a.id}: a card needs options`);for(const v of y)if(typeof v?.id!="string"||typeof v.name?.zh!="string"||typeof v.name?.en!="string")throw new Error(`${a.id}: each card option needs an id and a name in zh and en`);if(typeof a.card.interrupting!="boolean")throw new Error(`${a.id}: card.interrupting must be true or false`);if(g={interrupting:a.card.interrupting,options:y.map(v=>({id:v.id,name:{zh:v.name.zh,en:v.name.en}}))},a.card.lapse!==void 0){if(g.interrupting)throw new Error(`${a.id}: an interrupting card never lapses`);if(!g.options.some(v=>v.id===a.card.lapse))throw new Error(`${a.id}: card.lapse ${a.card.lapse} is not an option`);g.lapse=a.card.lapse}}const w=Ec(a.effects,a.id,"effects"),_=Ec(a.on_answer,a.id,"on_answer"),$=xc(a.when,a.id,"when",t,s),b=xc(a.unless,a.id,"unless",t,s);if(Go({trigger:d,recurring:u})&&w.some(y=>y.kind!=="unlock"))throw new Error(`${a.id}: a turn-0 beat fires at init and its effects may only unlock`);if(_.length&&!g)throw new Error(`${a.id}: on_answer needs a card`);const k=g?.options.map(y=>y.id)??[],S=t.events[a.id];for(const y of[...w,..._]){if(y.option!==void 0&&!k.includes(y.option))throw new Error(`${a.id}: no card option ${y.option}`);for(const v of bm[y.kind]??[])if(typeof S?.[v]!="number")throw new Error(`${a.id}: params.events.${a.id}.${v} is not set`);if(y.kind==="modifier"){const v=S?.[y.factor??y.target],M=S?.[y.months??"months"];if(!(typeof v=="number"&&v>0))throw new Error(`${a.id}: params.events.${a.id}.${y.factor??y.target} must be a positive factor`);if(!(Number.isInteger(M)&&M>=1))throw new Error(`${a.id}: params.events.${a.id}.${y.months??"months"} must be a positive integer`)}if(y.kind==="modifier_shift"){const v=S?.[y.months??"months"];if(!(Number.isInteger(v)&&v!==0))throw new Error(`${a.id}: params.events.${a.id}.${y.months??"months"} must be a non-zero integer`)}if(y.kind==="offer"){if(!n.some(v=>v.id===y.archetype))throw new Error(`${a.id}: unknown archetype ${y.archetype}`);if(!S?.jobs)throw new Error(`${a.id}: params.events.${a.id}.jobs is not set`);if(y.terms&&S.tax_holiday_months===void 0&&S.land_fee_factor===void 0)throw new Error(`${a.id}: an offer with terms needs params.events.${a.id}.tax_holiday_months or land_fee_factor`)}if(r){if(y.kind==="set_regime"&&!r.regimes.some(v=>v.id===y.regime))throw new Error(`${a.id}: unknown regime ${y.regime}`);if(y.kind==="cofinance"&&y.template!==void 0&&!r.projects.some(v=>v.id===y.template&&v.target==="area"))throw new Error(`${a.id}: cofinance needs an area project template, not ${y.template}`);if(y.kind==="crew_arrival"&&!r.teams.some(v=>v.id===y.team&&v.eventOnly))throw new Error(`${a.id}: crew_arrival needs an event-only team, not ${y.team}`);if(y.kind==="crew_arrival"&&!(t.teams[y.team]?.crew>0))throw new Error(`${a.id}: params.teams.${y.team}.crew is not set`);if(y.kind==="contract_team"&&!r.teams.some(v=>v.id===y.team&&v.modes.includes("pool")))throw new Error(`${a.id}: contract_team needs a pool team, not ${y.team}`)}if((y.kind==="set_permit"||y.kind==="commit_choice")&&!_.includes(y))throw new Error(`${a.id}: ${y.kind} runs on answer`);if(y.kind==="set_permit"&&!k.every(v=>mn.includes(v)))throw new Error(`${a.id}: set_permit's options must be permit regimes`);if((y.kind==="budget_report"||y.kind==="end_run")&&!g)throw new Error(`${a.id}: ${y.kind} needs a card`);if((y.kind==="sez_open"||y.kind==="first_wave")&&!_.includes(y))throw new Error(`${a.id}: ${y.kind} runs on answer`);if((y.kind==="set_aside"||y.kind==="order_structure"||y.kind==="buy_power")&&!_.includes(y))throw new Error(`${a.id}: ${y.kind} runs on answer`);if(y.kind==="set_aside"){const v=s.find(M=>M.id===y.site);if(!v)throw new Error(`${a.id}: set_aside names no landmark ${y.site}`);if(!v.use)throw new Error(`${a.id}: set_aside cannot set aside ${y.site}: it has no land use`)}}if(_.some(y=>y.kind==="sez_open"||y.kind==="first_wave")){const y=Object.keys(t.sez.priorities).sort().join(",");if([...k].sort().join(",")!==y)throw new Error(`${a.id}: its options must be params.sez.priorities' keys`)}return{id:a.id,name:{zh:a.name.zh,en:a.name.en},family:a.family,...l?{description:{zh:l.zh,en:l.en}}:{},...h?{news:h,text:p}:{},trigger:d,recurring:u,...a.requires?{requires:a.requires}:{},...a.until?{until:a.until}:{},...$?{when:$}:{},...b?{unless:b}:{},effects:w,...g?{card:g}:{},onAnswer:_}});for(const a of i)for(const c of[...a.effects,...a.onAnswer]){if(c.kind!=="modifier_shift")continue;const l=i.find(d=>d.id===c.source);if(!l||![...l.effects,...l.onAnswer].some(d=>d.kind==="modifier"))throw new Error(`${a.id}: modifier_shift's source ${c.source} carries no modifier`)}for(const a of i)for(const c of[...a.when??[],...a.unless??[]])if(c.kind==="fired"){if(c.arg===a.id)throw new Error(`${a.id}: a fired gate cannot name its own record`);if(!i.some(l=>l.id===c.arg))throw new Error(`${a.id}: fired gate names no event ${c.arg}`)}return i}function Em(e,t){const n=new Set;if(!t)return n;const r=vt.indexOf("village");for(const s of e.areas)s.access==="playable"&&s.cells.some(o=>t.classOf[o]===r)&&n.add(s.id);return n}function xm(e,t){if(e.fiscal.obligations.some(s=>s.kind==="compensation"))return!0;const n=s=>e.zones.find(o=>o.id===s)?.area,r=s=>{const o=n(s);return o!==void 0&&t.has(o)};return e.worksOrders.some(s=>s.kind==="service"&&J(s)&&r(s.zone))||e.fiscal.projects.some(s=>s.kind==="site_preparation"&&!s.cofinanced&&fe(s)&&r(s.zone))}function Tc(e,t,n=new Set){return t==="village_works"?xm(e,n):t==="first_zone_firm_open"?e.firms.some(r=>r.zone!==void 0&&ar(r,e.date)):t==="firm_open"?e.firms.some(r=>ar(r,e.date)):t==="shekou_captured"?e.shekou.captured>0:t==="power_shortage"?Yd(e)<=0:e.fiscal.projects.some(r=>r.kind==="site_preparation"&&r.stage!=="cancelled")||e.worksOrders.some(r=>r.kind==="service"&&r.stage!=="cancelled")}const Yd=e=>br(e).total-e.firms.reduce((t,n)=>t+n.powerKw,0);function Tm(e,t){const n=new Set([...t?.routes.filter(r=>r.kind==="road").flatMap(r=>r.cells)??[],...e.roads]);for(const r of e.worksOrders)if(J(r))for(const s of r.path??[])n.add(s.cell);return n}function Zd(e,t,n){const r=Tm(e,n),s=t.cells.filter(o=>!r.has(o));return s.length>0&&s.length*2>=t.cells.length?s:void 0}function jm(e,t,n){return t?.length?t.every(r=>fs(e,r,n)):!0}function Cm(e,t,n){return!!t?.length&&t.some(r=>fs(e,r,n))}function fs(e,t,n){switch(t.kind){case"site_free":{const r=n.landmarks?.find(c=>c.id===t.arg);if(!r)return!1;const s=Zd(e,r,n.network);if(!s)return!1;const o=new Set(e.zones.flatMap(c=>q(c.runs,e.grid))),i=new Set([...e.structures.map(c=>c.cell),...e.worksOrders.filter(c=>J(c)&&c.placement).map(c=>c.placement.cell)]),a=new Set(e.cellWorks.map(c=>c.cell));for(const c of e.fiscal.projects)if(c.cells&&fe(c))for(const l of q(c.cells,e.grid))a.add(l);return r.cells.every(c=>!o.has(c)&&!i.has(c))&&s.every(c=>!a.has(c))}case"formed_use":{const r=new Set(q(e.servicedLand,e.grid)),s=new Set(e.worksOrders.filter(o=>o.kind==="service"&&J(o)&&o.zone!==void 0).map(o=>o.zone));return e.zones.some(o=>o.use===t.arg&&(s.has(o.id)||q(o.runs,e.grid).some(i=>r.has(i))))}case"commercial_corridor":return fs(e,{kind:"formed_use",arg:"commercial"},n)||fs(e,{kind:"road_class",arg:"avenue"},n);case"road_class":return Om(e,n.network).has(t.arg);case"structure":return e.structures.some(r=>r.kind===t.arg);case"structure_building":return e.worksOrders.some(r=>J(r)&&r.placement?.kind===t.arg);case"team_active":return e.crew.some(r=>r.team===t.arg&&r.from<=e.date);case"power_shortage":return Yd(e)<=0;case"fired":return e.events.fired.some(r=>r.id===t.arg)}}function Om(e,t){const n=new Set;for(const r of t?.routes??[])r.kind==="road"&&n.add(r.class??"street");e.roads.length&&n.add("street");for(const r of _t)e.roadClass?.[r]?.length&&n.add(r);return n}const Am=(e,t)=>(!t.requires||e.events.unlocked.includes(t.requires))&&(!t.until||!e.events.unlocked.includes(t.until));function jc(e,t,n){const r=dr(e,t,n);return{...r,forecastCards:us(r.bar,t)}}function Nm(e,t,n){const r=Lt(e,n),s=As(r,e.date),o=t.fiscal.provincial_base_grant_per_year/12,i=o*s*pt(e,"grant"),a=e.fiscal.ledger.reduce((d,u)=>d+(u.date===e.date-1&&u.type==="grant"?u.amount:0),0),c=e.history.months.length?id(e,t).recurring.available-a+i:0,l=r.grantSchedule.find(d=>d.from>e.date&&d.from<=e.date+12&&d.factor<s);return{grantFactor:s,recurring:c,...l?{warning:{from:l.from,factor:l.factor,recurringAfter:c-i+o*l.factor}}:{}}}function Rm(e,t){const n=t.events??[],r=new Map(n.map(a=>[a.id,a])),s=t.investors??[],o=t.fiscal;let i;return a=>{if(!n.length)return;const c=a.state;i??=Em(c,t.landcover);const l=(y,v)=>a.events.push({step:"events",kind:y,detail:v}),d=(y,v)=>e.events[y.id][v],u=()=>c.date+(3-c.subStep);let h,p;const g=(y,v,M)=>{switch(v.kind){case"offer":{const E=s.find(j=>j.id===v.archetype);if(!E)throw new Error(`${y.id}: no investor archetype ${v.archetype}`);const C=ti(a,"events",E,d(y,"jobs"),e,t.buildable,v.interrupting);if(!C){h=void 0,p=void 0;return}if(h!==void 0&&(C.payload={...C.payload,cofinanced:h},h=void 0),p!==void 0&&(C.payload={...C.payload,cofinancedOrder:p},p=void 0),v.terms){const j={},L=e.events[y.id];L.tax_holiday_months&&(j.taxHolidayMonths=L.tax_holiday_months),L.land_fee_factor!==void 0&&(j.landFeeFactor=L.land_fee_factor),C.payload={...C.payload,terms:j}}return}case"readiness_check":{const E=jc(c,e,t.buildable);if(y.card)return{report:E};const C=a.raise({card:y.id,options:[Sm],interrupting:!1});C.payload={report:E},C.expires=u();return}case"unlock":c.events.unlocked.includes(v.key)||c.events.unlocked.push(v.key),l("unlocked",{key:v.key,by:y.id});return;case"set_regime":c.fiscal.regime=v.regime,l("regime",{regime:v.regime,by:y.id});return;case"sez_open":{const E=dr(c,e,t.buildable);c.sez={opened:c.date,priority:M,readiness:E.bar},l("sez_opened",{priority:M,readiness:E.bar,weakest:E.weakest});return}case"first_wave":_(y);return;case"scrutiny":c.climate.scrutiny=Cc(c.climate.scrutiny+d(y,"scrutiny")),l("scrutiny",{delta:d(y,"scrutiny"),by:y.id});return;case"cost":je(c,{kind:"transfer",perMonth:d(y,"cost"),index:"none",from:c.date,until:c.date,createdBy:y.id});return;case"standing":for(const E of c.leadership.leaders)E.standing=Cc(E.standing+d(y,"standing"));return;case"set_permit":c.policy.permitRegime=M,l("permit",{regime:M,by:y.id});return;case"commit_choice":if(!o||!M||!o.projects.some(E=>E.id===M))return;w(y,{type:"commit_project",template:M,area:v.area});return;case"offer_loan":o&&qd(a,e);return;case"cofinance":if(v.structure!==void 0){const E=e.works&&t.network?Fp(c,e.works,t.network,v.structure,v.area):void 0;if(!E){l("event_action_failed",{action:"cofinance",by:y.id,reason:`no free site beside a road in area ${v.area}`});return}p=E.id,l("cofinanced",{order:E.id,by:y.id});return}if(!o)return;h=xh(c,e,o,v.template,v.area).id,l("cofinanced",{project:h,by:y.id});return;case"contract_team":o&&w(y,{type:"contract_team",team:v.team,mode:"pool"});return;case"rush":for(const E of c.fiscal.projects)fe(E)&&(E.priority="high");return;case"orders":c.orders={factor:d(y,"factor"),until:c.date+d(y,"months")-1},l("orders",{factor:c.orders.factor,until:c.orders.until,by:y.id});return;case"budget_report":return o?{budget:Nm(c,e,o)}:void 0;case"sweep":je(c,{kind:"transfer",perMonth:e.sweep.cash_cost,index:"none",from:c.date,until:c.date,createdBy:y.id});for(const E of c.pops)E.registration==="nonlocal"&&(E.mood=Math.max(0,E.mood-e.sweep.mood_penalty));c.sweep={until:c.date+e.sweep.campaign_months-1},l("sweep",{months:e.sweep.campaign_months});return;case"veto":c.reviews.vetoes.push({date:c.date,reason:v.reason});return;case"end_run":return c.ended={date:c.date,reason:"visit"},l("run_ended",{reason:"visit",by:y.id}),o?{verdict:Hd(c,e,o)}:void 0;case"crew_arrival":{const E={team:v.team,crew:e.teams[v.team].crew,from:c.date};c.crew=[...c.crew,E].sort((C,j)=>C.from-j.from||(C.team<j.team?-1:C.team>j.team?1:0)),l("crew_arrived",{...E,by:y.id});return}case"credit_draw":{if(!o)return;const E=Ni(c,e,o,d(y,"credit"));E>0?l("credit_drawn",{amount:E,by:y.id}):l("event_action_failed",{action:"credit_draw",by:y.id,reason:"no room on the construction line"});return}case"set_aside":{const E=(t.landmarks??[]).find(j=>j.id===v.site);if(!E?.use){l("event_action_failed",{action:"set_aside",by:y.id,reason:`no settable landmark ${v.site}`});return}const C=Zd(c,E,t.network);if(!C){l("event_action_failed",{action:"set_aside",by:y.id,reason:`${v.site} is too paved over to set aside`});return}try{const j=oh(c,{cells:C,use:E.use,name:E.name});l("site_set_aside",{site:E.id,zone:j.id,cells:j.cellCount,by:y.id})}catch(j){l("event_action_failed",{action:"set_aside",by:y.id,reason:j.message})}return}case"order_structure":{if(!e.works||!t.network)return;if(v.structure==="power_station"&&(c.structures.some(C=>C.kind==="power_station")||c.worksOrders.some(C=>J(C)&&C.placement?.kind==="power_station"))){l("event_action_failed",{action:"order_structure",by:y.id,reason:"a power station is already built or under construction"});return}const E=Bp(c,e.works,t.network,v.structure,v.area);E?l("structure_ordered",{order:E.id,kind:v.structure,budget:E.budget,by:y.id}):l("event_action_failed",{action:"order_structure",by:y.id,reason:`no free site for a ${v.structure}`});return}case"buy_power":{try{Al(c,e,{type:"buy_power",kw:d(y,"kw")}),l("power_bought",{kw:d(y,"kw"),by:y.id})}catch(E){l("event_action_failed",{action:"buy_power",by:y.id,reason:E.message})}return}case"modifier":{const E={source:y.id,target:v.target,factor:d(y,v.factor??v.target),until:c.date+d(y,v.months??"months")-1};c.events.modifiers=[...c.events.modifiers??[],E],l("modifier_set",{...E});return}case"modifier_shift":{const E=d(y,v.months??"months");c.events.modifiers=(c.events.modifiers??[]).map(C=>C.source===v.source?{...C,until:C.until+E}:C),Za(c),l("modifier_shifted",{source:v.source,months:E,by:y.id});return}}},w=(y,v)=>{try{sd(c,e,o,v,t.buildable,!0),l("event_action",{action:v.type,by:y.id})}catch(M){l("event_action_failed",{action:v.type,by:y.id,reason:M.message})}},_=y=>{const v=c.sez.readiness??dr(c,e,t.buildable).bar,M=us(v,e),E=e.sez.priorities[c.sez.priority??""]??{},C=s.filter(I=>Dd(c,I)&&(E[I.id]??0)>0),j=C.reduce((I,O)=>I+E[O.id],0);let L=0;for(let I=0;I<M&&j>0;I++){let O=a.rng.float()*j,N=C[C.length-1];for(const Ue of C)if(O-=E[Ue.id],O<0){N=Ue;break}const[F,V]=e.investors.archetypes[N.id].jobs;ti(a,"events",N,F+a.rng.int(V-F+1),e,t.buildable)&&L++}c.sez={...c.sez,waveCards:L},l("first_wave",{cards:L,readiness:v,by:y.id})};Za(c);const $=[];c.pendingCards=c.pendingCards.filter(y=>{if(!r.has(y.card)||y.expires===void 0||c.date<y.expires)return!0;const v=r.get(y.card);return l("event_card_lapsed",{card:y.id,...v.card?.lapse?{option:v.card.lapse}:{}}),v.card?.lapse&&$.push({d:v,option:v.card.lapse}),!1});for(const{d:y,option:v}of $)for(const M of y.onAnswer)(M.option===void 0||M.option===v)&&g(y,M,v);for(const{card:y,option:v}of c.answered){const M=r.get(y.card);if(M){l("event_answered",{event:M.id,option:v});for(const E of M.onAnswer)(E.option===void 0||E.option===v)&&g(M,E,v)}}const b=y=>c.events.fired.some(v=>v.id===y.id),k=y=>c.events.fired.some(v=>v.id===y.id&&v.date===c.date),S=y=>Am(c,y)&&jm(c,y.when,t)&&!Cm(c,y.unless,t);for(const y of n){if(k(y)||!y.recurring&&b(y)||!S(y))continue;const v=y.trigger;let M;if("date"in v)M=c.date>=v.date;else if("prologueTurn"in v)M=c.turn>=v.prologueTurn;else if("monthOfYear"in v)M=c.date%12===v.monthOfYear;else if("hazard"in v){if(v.fromTurn!==void 0&&c.turn<v.fromTurn||v.condition&&!Tc(c,v.condition,i))continue;M=(!v.monthsOfYear||v.monthsOfYear.includes(c.date%12))&&a.rng.float()<v.hazard,!M&&v.guaranteedByTurn===c.turn&&c.subStep===2&&!b(y)&&(M=!0)}else M=Tc(c,v.condition,i);if(!M)continue;c.events.fired.push({id:y.id,date:c.date}),l("event_fired",{event:y.id});let E={};for(const C of y.effects)E={...E,...g(y,C)};if(y.card){const C=a.raise({card:y.id,options:y.card.options.map(j=>j.id),interrupting:y.card.interrupting});y.onAnswer.some(j=>j.kind==="first_wave")&&(E={...E,report:jc(c,e,t.buildable)}),Object.keys(E).length&&(C.payload=E),y.card.interrupting||(C.expires=u())}}}}const Cc=e=>Math.min(100,Math.max(0,e)),Lm=["exports_usd","forex_earned_usd","foreign_firm_jobs","projects_completed","order_check"],dn="review.annual";function Im(e){if(!Array.isArray(e))throw new Error("targets: expected a list");const t=new Set;return e.map((n,r)=>{if(typeof n?.id!="string"||!n.id)throw new Error(`targets[${r}]: id is missing`);if(t.has(n.id))throw new Error(`targets: duplicate id ${n.id}`);if(t.add(n.id),typeof n.lightweight!="boolean")throw new Error(`${n.id}: lightweight must be true or false`);if(!Array.isArray(n.indicators)||!n.indicators.length)throw new Error(`${n.id}: indicators must be a non-empty list`);const s=n.indicators.map(o=>{if(!Lm.includes(o?.indicator))throw new Error(`${n.id}: unknown indicator ${o?.indicator}`);if(!(Number.isFinite(o.weight)&&o.weight>0))throw new Error(`${n.id}: ${o.indicator}'s weight must be > 0`);if(!Number.isFinite(o.floor)||!Number.isFinite(o.target)||o.floor===o.target)throw new Error(`${n.id}: ${o.indicator} needs a floor and a different target`);return{indicator:o.indicator,weight:o.weight,floor:o.floor,target:o.target}});return{id:n.id,lightweight:n.lightweight,indicators:s}})}const Jn=(e,t,n)=>Math.min(n,Math.max(t,e));function Mn(e){const t=e.blocks.reduce((n,r)=>n+wn(r,["completed"]),0);return t>0?e.blocks.reduce((n,r)=>n+xi(r)*wn(r,["completed"]),0)/t:0}const Jd=(e,t)=>Mn(e)*(Xi(e)?1-t.sweep.visible_cut:1),Xi=e=>e.sweep.until!==void 0&&e.date<=e.sweep.until,Pm=e=>e.history.months[e.history.months.length-1]??e.date;function Qd(e,t,n){const r=e.history;if(n==="exports_usd")return r.exports.slice(-12).reduce((o,i)=>o+i,0)/t.fiscal.forex.yuan_per_usd;const s=Pm(e);if(n==="forex_earned_usd")return e.fiscal.ledger.reduce((o,i)=>o+(i.type==="retention"&&i.date>s-12&&i.date<=s?i.amount:0),0);if(n==="foreign_firm_jobs")return e.firms.reduce((o,i)=>o+(Rf(i.ownership)?i.posted:0),0);if(n==="projects_completed"){const o=c=>c!==void 0&&c>s-12&&c<=s,i=(c,l)=>l>0?Math.min(1,-e.fiscal.ledger.reduce((d,u)=>u.type==="project"&&u.ref===c&&u.date>s-12&&u.date<=s?d+u.amount:d,0)/l):0;let a=0;for(const c of e.fiscal.projects)o(c.completed)?a+=1:fe(c)&&(a+=i(`project.${c.id}`,c.budget));for(const c of e.worksOrders)c.stage==="done"&&o(c.completed)?a+=1:(c.stage==="queued"||c.stage==="working")&&(a+=c.budget>0?i(`works.${c.id}`,c.budget):c.unitsTotal>0?Math.min(1,c.unitsDone/c.unitsTotal):0);return a}return Jd(e,t)}function Xd(e,t,n){let r=0,s=0;const o=n.indicators.map(i=>{const a=Qd(e,t,i.indicator),c=Jn((a-i.floor)/(i.target-i.floor),0,1);return r+=i.weight*c,s+=i.weight,{indicator:i.indicator,value:a,score:c}});return{score:r/s,items:o}}function qm(e){return t=>{const n=t.state,r=e.climate;let s=n.policy.permitRegime==="loose"?r.gain.loose_permit:0;s+=r.gain.illegal_share*Mn(n),(r.gain.shed_per_1000??0)>0&&(s+=(r.gain.shed_per_1000??0)*Ci(n,e)/1e3);for(const i of t.events)i.kind==="land_for_recurring"&&i.detail?.status!=="sanctioned"&&(s+=r.gain.grey_land_per_100k*i.detail.amount/1e5),i.kind==="offer_accepted"&&i.detail?.shortcut!==void 0&&(s+=r.gain.shortcut);const o=yr(e,n.policy.importQuota);if(o.scrutiny_gain>0&&n.fiscal.ledger.reduce((a,c)=>a+(c.date===n.date&&c.account==="forex"?c.amount:0),0)<0&&(s+=o.scrutiny_gain),s*=pt(n,"scrutiny_gain"),n.climate.scrutiny=Jn(n.climate.scrutiny*(1-r.scrutiny_decay)+r.permit_factor[n.policy.permitRegime]*s,0,100),n.subStep===2&&(n.climate.overQuarters=n.climate.scrutiny>r.failure_threshold?n.climate.overQuarters+1:0,n.climate.overQuarters>=r.failure_quarters&&!n.ended)){n.ended={date:n.date,reason:"failure"};const i=t.raise({card:Gd,options:["noted"],interrupting:!0});i.payload={scrutiny:n.climate.scrutiny,quarters:n.climate.overQuarters},t.events.push({step:"stability",kind:"run_ended",detail:{reason:"failure"}})}}}const eu=(e,t)=>t.fall.base/(1+Math.exp(-t.fall.k*(e-t.fall.threshold))),ea=e=>e.leadership.leaders.find(t=>t.role==="secretary")?.standing??100;function Dm(e,t){return n=>{const r=n.state,s=(p,g)=>n.events.push({step:"reviews",kind:p,detail:g});r.pendingCards=r.pendingCards.filter(p=>p.card!==dn||p.expires===void 0||r.date<p.expires);for(const p of[...r.leadership.leaders]){if(!(p.disciplineRisk>0)||n.rng.float()>=eu(p.disciplineRisk,e))continue;const g=r.leadership.entangled.some($=>$.leader===p.id),w=r.leadership.bench.findIndex($=>$.role===p.role);let _=p.id;if(w>=0){const[$]=r.leadership.bench.splice(w,1);r.leadership.leaders[r.leadership.leaders.indexOf(p)]={...$,disciplineRisk:0},_=$.id}else p.disciplineRisk=0;r.falls.push({date:r.date,leader:p.id,replacedBy:_,entangled:g}),r.fiscal.frozenUntil=r.date+e.fall.freeze_months,r.climate.scrutiny=Jn(r.climate.scrutiny+e.fall.scrutiny,0,100),g&&r.reviews.vetoes.push({date:r.date,reason:"leader_corruption"}),s("fall",{leader:p.id,replacedBy:_,entangled:g})}if(!t||r.date%12!==11)return;const o=t[r.reviews.held.length];if(!o)return;const{score:i,items:a}=Xd(r,e,o);let c=!1;if(Xi(r)){const p=Mn(r)-Jd(r,e);c=n.rng.float()<Math.min(1,e.sweep.base_p*p),c&&r.reviews.vetoes.push({date:r.date,reason:"sweep_caught"})}const l=r.reviews.vetoes.find(p=>p.date>r.date-12)?.reason,d=o.lightweight||i>=e.review.pass_mark&&l===void 0;if(!o.lightweight){for(const p of r.leadership.leaders)p.standing=Jn(p.standing+(d?e.review.standing_pass:-e.review.standing_fail),0,100);if(r.climate.scrutiny=Jn(r.climate.scrutiny+(d?-e.review.scrutiny_relief:e.review.scrutiny_fail),0,100),!d){const{months:p,...g}=e.review.fail_year;for(const w of["investor_rate","grant"])(r.events.modifiers??=[]).push({source:dn,target:w,factor:g[w],until:r.date+p})}}const u={index:r.reviews.held.length,date:r.date,lightweight:o.lightweight,score:i,pass:d,caught:c,...l!==void 0&&!o.lightweight?{vetoed:l}:{},items:a};r.reviews.held.push(u);const h=n.raise({card:dn,options:["noted"],interrupting:!1});h.payload={review:u,target:o.id},h.expires=r.date+(3-r.subStep),s("review",{index:u.index,score:i,pass:d,...u.vetoed?{vetoed:u.vetoed}:{}}),!d&&!r.ended&&ea(r)<=e.review.recall_at&&(r.ended={date:r.date,reason:"recalled"},n.raise({card:Vd,options:["noted"],interrupting:!0}).payload={failed:r.reviews.held.filter(p=>!p.pass).length},s("run_ended",{reason:"recalled"}))}}const Oc=Object.freeze([..._r.map(e=>`zone.${e}`),...Es.map(e=>`zone.intensity.${e}`),..._t.map(e=>`road.${e}`),...Li.map(e=>`structure.${e}`),"formation.bulk","works.priority","policy.enforcement","policy.import_quota","finance.credit","team.contract","power.buy"]);function Fm(e){const t=new Map;for(const n of e)for(const r of[...n.effects,...n.onAnswer])r.kind==="unlock"&&!t.has(r.key)&&t.set(r.key,{id:n.id,name:n.name});return t}function Bm(e,t){if(e==null)return[];if(!Array.isArray(e))throw new Error("tools: expected a list");const n=Fm(t),r=new Set;return e.map((s,o)=>{if(!Oc.includes(s?.gate))throw new Error(`tools[${o}]: unknown gate ${s?.gate}; one of ${Oc.join(", ")}`);if(r.has(s.gate))throw new Error(`tools: duplicate gate ${s.gate}`);if(r.add(s.gate),typeof s.requires!="string"||!s.requires)throw new Error(`${s.gate}: requires names an unlock key`);if(typeof s.name?.zh!="string"||typeof s.name?.en!="string")throw new Error(`${s.gate}: name needs zh and en`);const i=n.get(s.requires);if(!i)throw new Error(`${s.gate}: no event unlocks ${s.requires}`);return{gate:s.gate,requires:s.requires,name:{zh:s.name.zh,en:s.name.en},opener:i}})}function Um(e,t){const n=[],r=(s,o)=>{(s!==void 0&&s!=="normal"||o!==void 0&&o!=="normal")&&n.push("works.priority")};switch(t.type){case"create_zone":n.push(`zone.${t.use}`,`zone.intensity.${t.intensity??"standard"}`);break;case"edit_zone":t.use!==void 0&&n.push(`zone.${t.use}`),t.intensity!==void 0&&n.push(`zone.intensity.${t.intensity}`);break;case"build_road":n.push(`road.${t.class??"street"}`),r(t.priority,t.pace);break;case"place_structure":n.push(`structure.${t.kind}`),r(t.priority,t.pace);break;case"commit_works":e.worksOrders.some(s=>s.kind==="service"&&J(s)&&s.zone!==t.zone)&&n.push("formation.bulk"),r(t.priority,t.pace);break;case"commit_project":r(t.priority);break;case"set_works_priority":case"set_project_priority":case"set_works_pace":n.push("works.priority");break;case"set_enforcement":n.push("policy.enforcement");break;case"set_import_quota":n.push("policy.import_quota");break;case"contract_team":n.push("team.contract");break;case"buy_power":n.push("power.buy");break;case"draw_credit":n.push("finance.credit");break}return n}function Wm(e,t,n){for(const r of Um(e,n)){const s=t.find(o=>o.gate===r);if(s&&!e.events.unlocked.includes(s.requires))return s}}function Km(e,t,n){const r=Wm(e,t,n);if(r)return new W("gate_locked",`${r.name.en} is locked: it opens with ${r.opener.name.en}`,{gateNameZh:r.name.zh,gateNameEn:r.name.en,openerNameZh:r.opener.name.zh,openerNameEn:r.opener.name.en})}function Hm(e,t){const n=hh(e,t.precedents??[]),r=um(e,t);return s=>{t.fiscal&&td(s.state,t.buildable),n(s),r(s)}}function tu(e,t={}){const n=t.fiscal,r=dd(e,t.network,t.gateways),s=n&&t.network&&e.works?{params:e,works:e.works,network:t.network,...t.buildable?{buildable:t.buildable}:{},...t.landcover?{landcover:t.landcover}:{},...r?{freight:r}:{}}:void 0,o=e.growth&&t.network?{network:t.network,...t.buildable?{buildable:t.buildable}:{},...r?{freight:r}:{}}:void 0,i={...t.events?.length?{events:Rm(e,t),stability:qm(e),reviews:Dm(e,t.targets)}:{},investment:Hm(e,t),construction:nm(e,!!n,t.buildable,s,o),labour:up(e,t.network,t.buildable,r),housing:om(e),migration:hp(e,t.network),production:Gf(e),...n?{finance:sm(e,n)}:{},statistics:vd(e,t.network,r?.gateways)},a=n?(d,u)=>Eh(u)?(sd(d,e,n,u,t.buildable),!0):!1:void 0,c=t.gates,l=c?.length?(d,u)=>Km(d,c,u):void 0;return Object.freeze(Ki.map(d=>{if(d.name==="events"&&l)return{name:d.name,run:i.events??d.run,refuse:l};const u=i[d.name];return u?d.name==="construction"?{name:d.name,run:u,...Gp(s)}:d.name==="finance"&&a?{name:d.name,run:u,act:a}:{name:d.name,run:u}:d}))}const Gm={park:"park"};function Vm(e,t){const n=e?.context;if(n===void 0)return[];if(!Array.isArray(n))throw new Error("historical zones: context must be a list");const r=new Set(t.areas.filter(i=>i.access==="playable").flatMap(i=>q(i.runs,t.grid))),s=i=>r.has(i),o=new Set;return n.map((i,a)=>{if(typeof i?.id!="string"||!i.id)throw new Error(`context[${a}]: id is missing`);if(o.has(i.id))throw new Error(`historical zones: duplicate context id ${i.id}`);if(o.add(i.id),typeof i.name?.zh!="string"||typeof i.name?.en!="string")throw new Error(`${i.id}: name needs zh and en`);if(typeof i.kind!="string")throw new Error(`${i.id}: kind is missing`);const c=q(i.runs,t.grid);if(!c.length)throw new Error(`${i.id}: the footprint has no cell inside the grid`);const l=_r.includes(i.kind)?i.kind:Gm[i.kind];if(l!==void 0&&c.some(d=>!s(d)))throw new Error(`${i.id}: a settable site must lie inside the playable areas`);return{id:i.id,name:{zh:i.name.zh,en:i.name.en},...l!==void 0?{use:l}:{},cells:c}})}const Ym=Object.freeze([{id:"luohu-works",use:"commercial",intensity:"high",ground:"graded",runs:[[378,389,390],[379,389,390],[380,390,390],[381,390,390]]},{id:"luohu-high",use:"commercial",intensity:"high",ground:"built",runs:[[378,392,392],[379,391,392],[380,391,392],[382,389,392],[383,389,390],[383,392,392]]},{id:"luohu-support",use:"commercial",intensity:"standard",ground:"built",runs:[[379,387,387],[380,387,387],[380,393,394],[381,387,387],[381,394,394],[382,387,387],[382,393,393],[383,387,387],[384,387,387],[385,387,387],[386,387,387]]},{id:"luohu-housing",use:"residential",intensity:"standard",ground:"built",runs:[[384,388,388],[384,390,394],[385,388,388],[385,390,394],[386,388,388],[386,390,394],[387,388,388],[387,390,394]]},{id:"shangbu-factories",use:"industrial",intensity:"standard",ground:"built",runs:[[375,349,353],[375,355,363],[376,349,353],[376,355,363],[377,349,353],[377,355,363],[378,349,353],[378,355,363],[379,349,353],[379,355,363]]},{id:"shangbu-housing",use:"residential",intensity:"standard",ground:"built",runs:[[372,355,363],[373,349,353],[373,355,363],[374,349,353],[374,355,363]]},{id:"shangbu-works",use:"industrial",intensity:"low",ground:"graded",runs:[[369,355,363],[370,355,363],[371,355,363]]},{id:"shangbu-edge",use:"reserve",intensity:"low",ground:"farm",runs:[[369,350,352],[370,349,353],[371,349,353],[372,349,353]]},{id:"bagualing",use:"industrial",intensity:"low",ground:"graded",runs:[[361,363,375],[362,363,375],[363,363,375]]},{id:"shuibei",use:"industrial",intensity:"low",ground:"farm",runs:[[348,396,398],[349,396,398],[350,395,398],[351,395,396],[351,398,398],[352,395,398]]},{id:"hubei-housing",use:"residential",intensity:"standard",ground:"built",runs:[[371,410,413],[372,398,404],[372,409,413],[373,398,404],[373,408,409],[373,411,411],[374,398,403],[374,405,405]]},{id:"huangbeiling-works",use:"industrial",intensity:"low",ground:"graded",runs:[[375,406,416],[376,405,416],[377,405,414]]}]),nu=[{path:[[378,352],[380,352],[380,363]],class:"avenue"},{path:[[380,363],[384,363],[384,377]],class:"avenue"},{path:[[384,377],[386,377],[386,390]],class:"avenue"}],Zm=[[387,384],[397,384],[397,376]],Jm=[[387,380],[396,380]];Object.freeze({zones:[{template:"precedent.zone.shangbu_industrial"},{use:"residential",area:7,cells:8},{use:"commercial",area:1,cells:4},{use:"industrial",area:5,cells:16},{use:"commercial",area:2,cells:8}],roads:[[[365,353],[365,372],[355,372]],[[355,373],[355,376],[349,376]],[[355,371],[355,369],[351,369]],Zm,Jm],upgrades:nu.map(e=>({...e,from_turn:12})),crew_share:.5,room_ahead_m2:4e4,service_crews:40,credit_share:.4,utilities:{headroom_jobs:300,max_sources:8,import_kw:1e3,import_from_turn:8,station_turn:9},facilities:[["school",1]],teams:["team.outside_soe"],reserve:0,borrow_until_turn:3,roads_at_once:3});const Qm=[["shangbu-factories",0,56,6,2],["luohu-support",0,12,4,2],["luohu-high",0,12,4,2],["shangbu-housing",10,37,4,1],["luohu-housing",10,24,4,1],["hubei-housing",10,33,4,1],["shangbu-works",12,8,2,1],["huangbeiling-works",12,15,3,1],["luohu-works",12,3,1,1],["bagualing",18,6,2,1],["shangbu-edge",0,0,0,0]],Xm=e=>e.map(([t,n,r,s,o])=>{const i=Ym.find(a=>a.id===t);if(!i)throw new Error(`no design zone ${t}`);return{id:t,use:i.use,intensity:i.intensity,runs:i.runs,from_turn:n,service:r,service_rate:s,service_weight:o}}),ni=[[[374,379],[349,379]],[[388,377],[396,377],[396,376],[399,376],[399,375],[406,375],[406,374],[412,374]],[[354,378],[354,365]],[[395,378],[395,383]],[[387,388],[394,388]],[[354,364],[376,364],[376,362],[379,362]]],e4=[{path:ni[0],class:"avenue"},{path:ni[1],class:"avenue"}];Object.freeze({zones:Xm(Qm),roads:ni,upgrades:[...nu.map(e=>({...e,from_turn:4})),...e4],crew_share:1,room_ahead_m2:3e4,small_zones_first:!0,service_fronts:16,service_crews:40,credit_share:.4,import_quota:{level:"open",from_turn:16},utilities:{headroom_jobs:200,max_sources:8,import_kw:1e3,import_from_turn:2,station_turn:2,station_area:7},facilities:[["school",2]],teams:["team.outside_soe"],reserve:75e4,borrow_until_turn:3,roads_at_once:2});function t4(e,t,n){const r=e;if(!Number.isSafeInteger(r?.max_frontage_depth)||r.max_frontage_depth<1||!Array.isArray(r.routes)||!Array.isArray(t))throw new Error("invalid start network");const s=new Set;return{routes:r.routes.map(i=>{const a=t.find(d=>d.id===i.site);if(!a||s.has(a.id)||a.geometry.kind!=="unplaced"||a.in_start_state!=="road"||a.kind!=="road"&&a.kind!=="railway"||i.placement!=="temporary"||!a.claims.some(d=>d.id&&d.use==="encyclopedia"))throw new Error(`invalid temporary route: ${i.site}`);if(s.add(a.id),!Array.isArray(i.waypoints)||i.waypoints.length<2)throw new Error(`${a.id}: missing waypoints`);const c=[],l=(d,u)=>{if(!n.areas.some(h=>h.access==="playable"&&h.runs.some(([p,g,w])=>p===u&&d>=g&&d<=w)))throw new Error(`${a.id}: route leaves playable land at ${d},${u}`);c.push(u*n.grid.width+d)};for(const[d,u]of i.waypoints.entries()){if(!Array.isArray(u)||u.length!==2||!u.every(Number.isSafeInteger))throw new Error(`${a.id}: invalid waypoint`);if(d===0){l(u[0],u[1]);continue}let[h,p]=i.waypoints[d-1];const g=Math.sign(u[0]-h),w=Math.sign(u[1]-p);if(g===0==(w===0))throw new Error(`${a.id}: expected distinct orthogonal waypoints`);for(;h!==u[0]||p!==u[1];)h+=g,p+=w,l(h,p)}if(i.class!==void 0&&(a.kind!=="road"||!_t.includes(i.class)))throw new Error(`${a.id}: invalid road class ${i.class}`);return{id:a.id,name:a.name,claims:a.claims,kind:a.kind,placement:"temporary",cells:c,...i.class!==void 0?{class:i.class}:{}}}),maxFrontageDepth:r.max_frontage_depth}}function n4(e,t,n,r){const s=n.grid,o=t.grid;if(t.format!==1||t.register_sha256!==r||o.width!==s.width||o.height!==s.height||o.cell_m!==s.cell_m||o.crs!==s.crs||o.origin_top_left.some((l,d)=>l!==s.origin_top_left[d]))throw new Error("stale site projection: rebuild with pipeline/m1b_sites.py");if(!Array.isArray(e))throw new Error("expected a site register");const i=l=>Array.isArray(l)&&l.length===2&&l.every(Number.isInteger)&&l[0]>=0&&l[0]<s.width&&l[1]>=0&&l[1]<s.height,a=[],c=new Set;for(const l of e){if(c.has(l.id))throw new Error(`duplicate site: ${l.id}`);c.add(l.id);const d=t.placements[l.id];if(l.geometry.kind==="unplaced"&&!d)continue;if(l.geometry.kind!=="point"||!d||!i(d.cell)||!i(d.landCell))throw new Error(`${l.id}: inconsistent point placement`);const u=n.areas.find(g=>g.id===l.area),[h,p]=d.landCell;if(!u||!u.runs.some(([g,w,_])=>g===p&&h>=w&&h<=_))throw new Error(`${l.id}: land cell outside registered area`);if(u.access==="card_only"!=(l.in_start_state==="card_only"))throw new Error(`${l.id}: inconsistent access`);if(u.access!=="card_only"){if(!l.name.zh||!l.name.en||!l.geometry.proxy||!Number.isFinite(l.geometry.confidence)||!l.claims.some(g=>g.id&&g.use==="geometry")||!l.claims.some(g=>g.id&&g.use==="encyclopedia"))throw new Error(`${l.id}: missing site label or evidence`);a.push({...d,id:l.id,name:l.name,kind:l.kind,area:u.id,claims:l.claims,proxy:l.geometry.proxy,confidence:l.geometry.confidence,layer:l.kind==="town"||l.kind==="village"?"settlement":l.in_start_state==="tracked_building"?"landmark":"landscape"})}}for(const l of Object.keys(t.placements))if(!c.has(l))throw new Error(`unknown projected site: ${l}`);return a}const ru=Object.freeze({areas:"data/starts/slice_areas.json",landcover:"data/starts/slice_landcover.json",sites:"content/slice/sites_1979.yaml",siteCells:"data/starts/slice_site_cells.json",network:"content/slice/start_network.yaml",gateways:"content/slice/gateways.yaml",scenario:"content/slice/scenario.yaml",start:"content/slice/start_1979.yaml",params:"params/slice.yaml",precedents:"content/slice/precedents.yaml",investors:"content/slice/investors.yaml",regimes:"content/slice/fiscal_regimes.yaml",projects:"content/slice/projects.yaml",teams:"content/slice/teams.yaml",events:"content/slice/events.yaml",targets:"content/slice/targets.yaml",leaders:"content/slice/leaders.yaml",tools:"content/slice/tools.yaml",historicalZones:"data/starts/slice_historical_zones.json"});function r4(e,t,n){const r=Object.fromEntries(Object.entries(ru).map(([S,y])=>[S,e(y).replace(/\r\n/g,`
`)])),s=JSON.parse(r.areas),o=qf(t(r.params)),i=dh(t(r.precedents),s),a=cm(t(r.investors),o),c=jp(JSON.parse(r.landcover),s),l={cells:c.formable},d=Vm(JSON.parse(r.historicalZones),s),u=_h({regimes:t(r.regimes),projects:t(r.projects),teams:t(r.teams)},o),h=Mm(t(r.events),o,a,u,d),p=Im(t(r.targets)),g=Bm(t(r.tools),h),w=Bh(t(r.leaders)),_=t(r.sites),$=t4(t(r.network),_,s),b=n4(_,JSON.parse(r.siteCells),s,n(r.sites)),k=Wh(t(r.gateways),b,$,s);return{startSites:b,startNetwork:$,init:{scenario:t(r.scenario),areas:s,start:t(r.start),params:o,leaders:w,events:h},tick:{precedents:i,investors:a,buildable:l,landcover:c,fiscal:u,events:h,targets:p,network:$,gateways:k,gates:g,landmarks:d},params:o,content:{areas_sha256:s.areas_sha256,params_sha256:n(r.params),precedents_sha256:n(r.precedents),investors_sha256:n(r.investors),landcover_sha256:n(r.landcover),fiscal_sha256:n([r.regimes,r.projects,r.teams].join(`
---
`)),events_sha256:n(r.events),leaders_sha256:n(r.leaders),targets_sha256:n(r.targets),network_sha256:n(r.network),gateways_sha256:n(r.gateways),tools_sha256:n(r.tools)}}}const he={bounds:{minX:387,maxX:394,minY:369,maxY:377},gatewayCell:[390,375],gateway:[39e3,37500],loadCell:[389,374],load:[38900,37400],demandKw:1200,openingGeneral:3e6,roadWidth:12,snap:8,roadEnd:[39e3,37100],stationAnchor:[39026,37200],stationRotation:3,localEntrance:[0,-20],localOutline:[[-25,-20],[25,-20],[30,-15],[30,15],[25,20],[-25,20],[-30,15],[-30,-15],[-25,-20]]},ta=he.roadWidth/2,we=(e,t)=>[e[0]-t[0],e[1]-t[1]],En=(e,t)=>e[0]*t[0]+e[1]*t[1],Ys=(e,t)=>e[0]*t[1]-e[1]*t[0],et=e=>En(e,e),Vr=(e,t)=>e[0]===t[0]&&e[1]===t[1],su=([e,t])=>[Math.round(e),Math.round(t)],hs=([e,t])=>Number.isSafeInteger(e)&&Number.isSafeInteger(t),ou=e=>Ml(e,Yn,Yn.cell_m)!==null,iu=(e,t,n)=>Math.max(t,Math.min(e,n));function au([e,t],n){switch(n){case 1:return[-t,e];case 2:return[-e,-t];case 3:return[t,-e];default:return[e,t]}}function B_({a:e,b:t},n,r){const s=au(he.localEntrance,r);if(![0,1,2,3].includes(r)||!hs(e)||!hs(t)||Vr(e,t)||!n.every(Number.isFinite)||En(s,we(t,e))!==0)return null;const o=i=>s[i]?e[i]-s[i]-Math.sign(s[i])*ta:iu(Math.round(n[i]),Math.min(e[i],t[i]),Math.max(e[i],t[i]));return[o(0),o(1)]}function s4(e,t){let n=he.snap**2,r=1/0,s=t;for(const o of e.nodes){const i=et(we(o.point,t));(i<n||i===n&&o.id<r)&&(n=i,r=o.id,s=o.point)}return s}function Ac({a:e,b:t},n){return Ys(we(t,e),we(n,e))===0&&En(we(n,e),we(n,t))<0}function Wn({a:e,b:t},n,r){const s=we(t,e),o=we(n,e),i=En(o,s);return i<=0?et(o)-r*r:i>=et(s)?et(we(n,t))-r*r:Ys(s,o)**2-r*r*et(s)}function ps({a:e,b:t},n){return Ys(we(t,e),we(n,e))}function cu(e,t){const n=(s,o)=>ps(s,o.a)*ps(s,o.b)<=0,r=s=>Math.max(e.a[s],e.b[s])>=Math.min(t.a[s],t.b[s])&&Math.max(t.a[s],t.b[s])>=Math.min(e.a[s],e.b[s]);return r(0)&&r(1)&&n(e,t)&&n(t,e)}function lu(e,t,n){return cu(e,t)||Wn(e,t.a,n)<0||Wn(e,t.b,n)<0||Wn(t,e.a,n)<0||Wn(t,e.b,n)<0}function xo(e,t){for(let n=1;n<e.length;n++)if(t({a:e[n-1],b:e[n]}))return!0;return!1}function na(e,t){if("outline"in e){const n=(r,s)=>xo(r,o=>s.every(i=>ps(o,i)<=0));return!n(t,e.outline)&&!n(e.outline,t)}return!xo(t,n=>ps(n,e.a)<0)||xo(t,n=>lu(e,n,ta))}const Rr=e=>Math.floor((e+50)/25);function*Nc(e){const t=new Set;function*n(r,s,o,i){for(let a=s;a<=i;a++)for(let c=r;c<=o;c++){const l=Math.floor(a/4)*Yn.width+Math.floor(c/4),d=c<0||a<0||c>=4*Yn.width||a>=4*Yn.height,u=l*16+a%4*4+c%4;if(!d&&t.has(u))continue;d||t.add(u);const h=c*25-50,p=a*25-50,g=[[h,p],[h+25,p],[h+25,p+25],[h,p+25],[h,p]];na(e,g)&&(yield d?-1:u)}}if("outline"in e){const r=e.outline.map(o=>Rr(o[0])),s=e.outline.map(o=>Rr(o[1]));yield*n(Math.min(...r),Math.min(...s),Math.max(...r),Math.max(...s))}else{const[r,s]=we(e.b,e.a),o=Math.ceil(Math.max(Math.abs(r),Math.abs(s))/25);for(let i=0;i<=o;i++){const a=Rr(e.a[0]+r*i/o),c=Rr(e.a[1]+s*i/o);yield*n(a-1,c-1,a+1,c+1)}}}function du(e){const t=new Set(e.scenario.allowedCells),n=new Map;function r(l,d){for(const u of d){const h=n.get(u);h?h.push(l):n.set(u,[l])}}const s=[...e.edges,...e.stations].sort((l,d)=>l.orderId-d.orderId||l.id-d.id),o=new Map;s.forEach((l,d)=>{o.set(l,d),r(l,Nc(l))});let i=1/0,a;function c(l,d){const u=[],h=new Set;for(const p of Nc(l)){if(p<0||!t.has(Math.floor(p/16)))return"excluded";u.push(p);for(const g of n.get(p)??[])h.add(g)}for(const p of h){const g=o.get(p)??s.length;if(g>=i)continue;const w=d(p);w&&(i=g,a=w)}a||r(l,u)}return{reserve:c,refusal:()=>a}}function Rc(e,t,n){const r=we(t,e);return[n.a,n.b].every(s=>{const o=we(s,e);return En(r,o)<=0||4*Ys(r,o)**2>=et(r)*et(o)})}function o4(e,{points:t,junctions:n=[]}){if(!t.every(hs))return"invalid_point";if(t.length<2)return"too_short";if(!t.every(ou))return"excluded";if(t.some((a,c)=>c>0&&Vr(a,t[c-1])))return"zero_length";const r=new Set(n);if(r.size!==n.length||n.some(a=>!Number.isInteger(a)||!t[a]||!e.edges.some(c=>Ac(c,t[a]))))return"invalid_junction";const{reserve:s,refusal:o}=du(e);let i;for(let a=1;a<t.length;a++){const c={a:t[a-1],b:t[a]},l=s(c,d=>{if("outline"in d)return na(c,d.outline)?"overlap":void 0;if(!lu(c,d,he.roadWidth))return;const u="id"in d,h=(w,_)=>Vr(w,d.a)||Vr(w,d.b)||r.has(_)&&Ac(d,w),p=u?h(c.a,a-1):d===i,g=u&&h(c.b,a);if(!(p&&Rc(c.a,c.b,d))&&!(g&&Rc(c.b,c.a,d)))return u?!p&&!g&&cu(c,d)?"crossing":"overlap":"self_intersection"});if(l)return l;i=c}return o()}function i4(e,t){const n=su(t.anchor),r=h=>{const[p,g]=au(h,t.rotation);return[n[0]+p,n[1]+g]},s=r(he.localEntrance),o={...t,anchor:n,outline:he.localOutline.map(r),entrance:s};if(!hs(n))return{geometry:o,code:"invalid_point"};if(![0,1,2,3].includes(t.rotation))return{geometry:o,code:"invalid_rotation"};const i=e.edges.find(h=>h.id===t.edgeId);if(!i)return{geometry:o,code:"unknown_edge"};const a=we(i.b,i.a),c=iu(En(we(s,i.a),a)/et(a),0,1);if(o.connector=[s,[i.a[0]+c*a[0],i.a[1]+c*a[1]]],o.along=c*Math.sqrt(et(a)),o.dependency=i.orderId,!ou(n))return{geometry:o,code:"excluded"};if(Wn(i,s,ta)!==0)return{geometry:o,code:"entrance_miss"};const{reserve:l,refusal:d}=du(e),u=l(o,h=>na(h,o.outline)?"overlap":void 0);return{geometry:o,code:u??d()}}function a4(e,t){if(t.kind==="power_station")return i4(e,t);const n=t.points.map(o=>s4(e,su(o)));let r=0;for(let o=1;o<n.length;o++)r+=Math.sqrt(et(we(n[o],n[o-1])));const s={...t,points:n,length:Number.isFinite(r)?Math.ceil(r):0,width:he.roadWidth};return{geometry:s,code:o4(e,s)}}const Yr=(e,t)=>Math.hypot(t[0]-e[0],t[1]-e[1]),Kn=e=>e.unitsTotal-e.unitsDone;function Et(e,t,n){const r=t.reduce((i,a)=>i+a,0);if(!r){if(e)throw new Error("pilot allocation without work");return t.map(()=>0)}const s=t.map(i=>Math.floor(e*i/r));let o=e-s.reduce((i,a)=>i+a,0);for(let i=0;o>0;i=(i+1)%s.length)t[i]>0&&(!n||s[i]<n[i])&&(s[i]++,o--);return s}function c4(e,[t,n]){const r=e.b[0]-e.a[0],s=e.b[1]-e.a[1],o=t-e.a[0],i=n-e.a[1],a=o*r+i*s;return o*s===i*r&&a>0&&a<r*r+s*s}function l4(e,t,n){n.sort((p,g)=>Yr(t.a,p.point)-Yr(t.a,g.point));const r=[t.a,...n.map(p=>p.point),t.b],s=[t.from,...n.map(p=>p.id),t.to],o=r.map(p=>Yr(t.a,p)),i=t.a[0]===t.b[0]?1:0,a=r.slice(1).map((p,g)=>Math.abs(p[i]-r[g][i])),c=Et(t.unitsTotal,a),l=Et(t.budget,a),d=Et(t.unitsDone,a,c),u=Et(t.spent,a,l),h=a.map((p,g)=>({...t,id:e.nextEdge++,parentId:t.id,from:s[g],to:s[g+1],a:r[g],b:r[g+1],span:[t.span[0]+o[g],g===n.length?t.span[1]:t.span[0]+o[g+1]],unitsTotal:c[g],unitsDone:d[g],budget:l[g],spent:u[g]}));for(const p of e.stations){if(p.edgeId!==t.id)continue;const g=n.filter((w,_)=>o[_+1]<p.along).length;p.edgeId=h[g].id,p.along-=o[g]}return h}function d4(e,t,n){const r=t.points.map(c=>{const l=e.nodes.find(u=>u.point[0]===c[0]&&u.point[1]===c[1]);if(l)return l;const d={id:e.nextNode++,point:c,gateway:!1};return e.nodes.push(d),d}),s=r.filter((c,l)=>t.junctions?.includes(l));e.edges=e.edges.flatMap(c=>{const l=s.filter(d=>c4(c,d.point));return l.length?l4(e,c,l):[c]});const o=r.slice(1).map((c,l)=>Yr(r[l].point,c.point)),i=Et(n.unitsTotal,o),a=Et(n.budget,o);o.forEach((c,l)=>{const d=r[l],u=r[l+1],h=e.nextEdge++;e.edges.push({id:h,from:d.id,to:u.id,a:d.point,b:u.point,orderId:n.id,rootId:h,span:[0,c],built:!1,connected:!1,unitsTotal:i[l],unitsDone:0,budget:a[l],spent:0})}),e.edges.sort((c,l)=>c.id-l.id),Mr(e)}function ur(e,t){const n=new Set(e.nodes.filter(s=>s.gateway).map(s=>s.id)),r=new Map(e.nodes.map(s=>[s.id,[]]));for(const s of e.edges)t(s)&&(r.get(s.from).push(s.to),r.get(s.to).push(s.from));for(const s of n)for(const o of r.get(s))n.add(o);return n}function Mr(e){const t=ur(e,r=>r.built),n=new Set;for(const r of e.edges)r.connected=e.gatewayOnline&&r.built&&t.has(r.from),r.connected&&n.add(r.id);for(const r of e.stations)r.connected=r.built&&n.has(r.edgeId)}function u4(e){const t=ur(e,()=>!0);return e.edges.every(n=>t.has(n.from))}function f4(e,t){e.edges=e.edges.filter(r=>r.orderId!==t||r.built),e.stations=e.stations.filter(r=>r.orderId!==t||r.built);const n=new Set(e.edges.flatMap(r=>[r.from,r.to]));e.nodes=e.nodes.filter(r=>r.gateway||n.has(r.id)),Mr(e)}function uu(e,t){if(!e.gatewayOnline)return 0;const n=ur(e,r=>r.built||r.orderId===t);return e.edges.reduce((r,s)=>s.orderId===t&&n.has(s.from)?r+Kn(s):r,0)}function h4(e,t,n,r){if(!e.gatewayOnline||n>uu(e,t))return;const s=e.edges.filter(l=>l.orderId===t),o=s.map(()=>0);let i=ur(e,l=>l.built);for(;;){const l=s.findIndex(h=>!h.built&&(n>0||Kn(h)===0)&&(i.has(h.from)||i.has(h.to)));if(l<0)break;const d=s[l],u=Math.min(n,Kn(d));o[l]=u,n-=u,d.unitsDone+=u,Kn(d)===0&&(d.built=!0,i=ur(e,h=>h.built))}if(r>0){const l=Et(r,o);s.forEach((d,u)=>{d.spent+=l[u]})}const a=s.reduce((l,d)=>l+d.budget-d.spent,0),c=Et(a,s.map(Kn));s.forEach((l,d)=>{l.budget=l.spent+c[d]}),Mr(e)}function p4(e){const{fiscal:t,works:n}=e.params,{landcover:r}=e.tick;if(!n||!r)throw new Error("The pilot needs municipal works and land cover");const s={...e.params,fiscal:{...t,start_balances:{...t.start_balances,general:he.openingGeneral}}},o=ld({...e.init,params:s}),i=e.startNetwork,a=Te(...he.gatewayCell,o.grid),c=Te(...he.loadCell,o.grid),l=new Set(i.routes.filter(y=>y.kind==="road").flatMap(y=>y.cells)),d=o.areas.find(y=>y.access==="playable"&&y.cells.includes(c));if(!l.has(a)||!d)throw new Error("Missing pilot gateway or load area");o.zones.push({id:o.nextZoneId++,use:"industrial",name:{kind:"generic"},area:d.id,runs:mt([c],o.grid.width),cellCount:1,created:o.date,servicedShare:1}),o.servicedLand=mt([c],o.grid.width);const u=[],{minX:h,maxX:p,minY:g,maxY:w}=he.bounds;for(let y=g;y<=w;y++)for(let v=h;v<=p;v++){const M=Te(v,y,o.grid);M===c||l.has(M)&&M!==a||Gi(r,M)&&Ae(r,M)!=="pond"&&u.push(M)}const _={nodes:[{id:1,gateway:!0,point:he.gateway}],edges:[],stations:[],nextNode:2,nextEdge:1,nextStation:1,gatewayOnline:!0},{demandKw:$,roadEnd:b,stationAnchor:k,stationRotation:S}=he;return{state:o,graph:_,content:{params:s,network:i,works:n},revision:0,hashes:{...e.content},inputs:[],scenario:{allowedCells:u,gateway:he.gateway,load:he.load,demandKw:$,roadEnd:b,stationAnchor:k,stationRotation:S}}}const ye=([e,t])=>[e,t];function fu(e){return{...e,nodes:e.nodes.map(t=>({...t,point:ye(t.point)})),edges:e.edges.map(t=>({...t,a:ye(t.a),b:ye(t.b),span:ye(t.span)})),stations:e.stations.map(t=>({...t,anchor:ye(t.anchor),entrance:ye(t.entrance),outline:t.outline.map(ye),connector:[ye(t.connector[0]),ye(t.connector[1])]}))}}function m4(e){const{kind:t}=e;if(t==="advance")return{kind:t,months:e.months};if(t==="control"){const r=e.command;return{kind:t,command:r.kind==="gateway"?{kind:r.kind,online:r.online}:{kind:r.kind,orderId:r.orderId}}}const n=e.proposal;return{kind:t,proposal:n.kind==="road"?{kind:n.kind,points:n.points.map(ye),...n.junctions?{junctions:[...n.junctions]}:{}}:{kind:n.kind,anchor:ye(n.anchor),rotation:n.rotation,edgeId:n.edgeId}}}function ra(e,t){return{...e,graph:fu(e.graph),state:qi(e.state),revision:e.revision+1,inputs:[...e.inputs,m4(t)]}}function U_({state:e,graph:t,content:n,scenario:r,revision:s}){const{nodes:o,edges:i,stations:a,gatewayOnline:c}=fu(t),l=e.worksOrders.map(S=>{const y=a.find(v=>v.orderId===S.id);return{...S,kind:S.kind==="road"?"road":"structure",...y?{dependency:y.dependency}:{}}});let d=0,u=0;for(const S of a)S.built&&(d+=S.capacityKw,S.connected&&(u+=S.capacityKw));const{roads:h,frontage:p}=ot(e,n.network),g=Te(...he.gatewayCell,e.grid),w=Te(...he.loadCell,e.grid),_=q(e.servicedLand,e.grid).includes(w)?r.demandKw:0,$=cd(h,p,new Map([[g,u]]),new Map([[w,_]])),{general:b,forex:k}=e.fiscal.balances;return{revision:s,month:e.date-e.scenario.start,gatewayOnline:c,general:b,forexUsd:k,scenario:{...r,allowedCells:[...r.allowedCells],gateway:ye(r.gateway),load:ye(r.load),roadEnd:ye(r.roadEnd),stationAnchor:ye(r.stationAnchor)},nodes:o,edges:i,stations:a,queue:l,power:{nameplateKw:d,connectedKw:u,deliveredKw:$.get(w)??0}}}function g4(e,t){const{state:n,content:r,revision:s,graph:o,scenario:i}=e,{geometry:a,code:c}=a4({...o,scenario:i},t),l=a.kind==="road"&&!a.junctions?.length&&!a.points.some(([v,M])=>o.nodes.some(E=>E.point[0]===v&&E.point[1]===M)),d=r.works,u=d.structures.power_station,h=a.kind==="road"?Math.ceil(a.length):0,p=d.roads?.classes.street??d.road,g=a.kind==="road"?Math.ceil(h*p.units_per_cell/100):u.units,w=a.kind==="road"?Math.ceil(h*d.road.yuan_per_cell/100):u.yuan,_=a.kind==="road"?0:u.forex_usd??0,$=Math.min(d.crew_per_front,a.kind==="road"?g:Math.ceil(g/u.build_months)),b=Math.ceil(g/Math.max(1,$)),k=c??(l?"no_access":_>n.fiscal.balances.forex?"forex":w>Ge(n,r.params)?"finance":void 0),y={...a.kind==="road"?{...a,points:a.points.map(ye)}:a,revision:s,units:g,cost:w,forexUsd:_,crewPerMonth:$,months:b};return k?{...y,ok:!1,code:k}:{...y,ok:!0}}function hu({graph:e,content:t},n){if(!e.gatewayOnline)return 0;if(n.kind==="road")return uu(e,n.id);const r=e.stations.find(s=>s.orderId===n.id);return e.edges.some(s=>s.id===r.edgeId&&s.connected)?Math.min(n.unitsTotal-n.unitsDone,Math.ceil(n.unitsTotal/t.works.structures.power_station.build_months)):0}function pu(e){Mr(e.graph);for(const t of e.state.worksOrders)J(t)&&(t.paused?t.waiting="paused":hu(e,t)?(t.waiting==="paused"||t.waiting==="access")&&delete t.waiting:t.waiting="access")}function w4(e,t,n){if(n!==e.revision)return{ok:!1,session:e,code:"stale"};const r=g4(e,t);if(!r.ok)return{ok:!1,session:e,code:r.code};const s=ra(e,{kind:"commit",proposal:t}),{state:o,graph:i,content:a}=s,c=o.nextOrderId++,l={id:c,kind:r.kind==="road"?"road":"structure",committed:o.date,priority:"normal",paused:!1,stage:"queued",unitsTotal:r.units,unitsDone:0,budget:r.cost,spent:0};if(r.kind==="road")d4(i,r,l);else{const{kind:d,anchor:u,rotation:h,edgeId:p,outline:g,entrance:w,connector:_,along:$,dependency:b}=r;if(!_||$===void 0||b===void 0)return{ok:!1,session:e,code:"entrance_miss"};i.stations.push({id:i.nextStation++,orderId:c,kind:d,anchor:u,rotation:h,edgeId:p,outline:g,entrance:w,connector:_,along:$,dependency:b,built:!1,connected:!1,capacityKw:a.works.structures.power_station.capacity})}return r.forexUsd&&ue(o,"import","forex",-r.forexUsd,`works.${c}`),o.worksOrders.push(l),pu(s),{ok:!0,session:s,orderId:c}}function _4(e,t){const n=ra(e,{kind:"control",command:t}),{state:r,graph:s}=n;if(t.kind==="gateway")s.gatewayOnline=t.online;else{const o=r.worksOrders.find(i=>i.id===t.orderId);if(!o)return{ok:!1,session:e,code:"unknown_order"};if(!J(o))return{ok:!1,session:e,code:"not_live"};if(t.kind==="cancel"){if(f4(s,o.id),!u4(s)||s.stations.some(i=>!s.edges.some(a=>a.id===i.edgeId)))return{ok:!1,session:e,code:"has_dependents"};if(o.kind==="structure"&&!o.unitsDone){const i=`works.${o.id}`,a=r.fiscal.ledger.reduce((c,l)=>l.ref===i&&l.account==="forex"?c-l.amount:c,0);a>0&&ue(r,"import","forex",a,`cancel:${i}`)}o.stage="cancelled",delete o.waiting}else o.paused=t.kind==="pause"}return pu(n),{ok:!0,session:n}}function y4(e,t=1){if(!Number.isSafeInteger(t)||t<0)throw new RangeError("Expected whole non-negative months");if(!t)return e;const n=ra(e,{kind:"advance",months:t}),{state:r,graph:s,content:o}=n;n.revision=e.revision+t;for(let i=0;i<t;i++){const a=new Map(r.worksOrders.filter(J).map(c=>[c.id,hu(n,c)]));Pd({state:r,events:[]},o.params,{...o,vector:{area(c){const l=c.kind==="road"?s.edges.find(u=>u.orderId===c.id&&!u.built)?.a:s.stations.find(u=>u.orderId===c.id)?.anchor,d=l&&Ml(l,r.grid,100);return d?r.areas.find(u=>u.access==="playable"&&u.cells.includes(d.index))?.id:void 0},usable:c=>a.get(c.id)??0,progress(c,l,d){c.kind==="road"?h4(s,c.id,l,d):c.unitsDone===c.unitsTotal&&(s.stations.find(u=>u.orderId===c.id).built=!0)}}}),Mr(s),r.date++}return n}const b4=new Uint32Array([1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298]),Je=(e,t)=>e>>>t|e<<32-t;function mu(e){const t=e.length*8,n=new Uint8Array(Math.ceil((e.length+9)/64)*64);n.set(e),n[e.length]=128;const r=new DataView(n.buffer);r.setUint32(n.length-8,Math.floor(t/2**32)),r.setUint32(n.length-4,t>>>0);const s=new Uint32Array([1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225]),o=new Uint32Array(64);for(let i=0;i<n.length;i+=64){for(let w=0;w<16;w++)o[w]=r.getUint32(i+w*4);for(let w=16;w<64;w++){const _=o[w-15],$=o[w-2],b=Je(_,7)^Je(_,18)^_>>>3,k=Je($,17)^Je($,19)^$>>>10;o[w]=o[w-16]+b+o[w-7]+k>>>0}let[a,c,l,d,u,h,p,g]=s;for(let w=0;w<64;w++){const _=g+(Je(u,6)^Je(u,11)^Je(u,25))+(u&h^~u&p)+b4[w]+o[w]>>>0,$=(Je(a,2)^Je(a,13)^Je(a,22))+(a&c^a&l^c&l)>>>0;g=p,p=h,h=u,u=d+_>>>0,d=l,l=c,c=a,a=_+$>>>0}s[0]=s[0]+a>>>0,s[1]=s[1]+c>>>0,s[2]=s[2]+l>>>0,s[3]=s[3]+d>>>0,s[4]=s[4]+u>>>0,s[5]=s[5]+h>>>0,s[6]=s[6]+p>>>0,s[7]=s[7]+g>>>0}return[...s].map(i=>i.toString(16).padStart(8,"0")).join("")}function se(e){if(!e)throw new Error("Invalid pilot input journal")}function To(e){return se(typeof e=="object"&&e!==null&&!Array.isArray(e)),e}function yt(e,...t){se(Object.keys(e).length===t.length&&t.every(n=>Object.hasOwn(e,n)))}function jo(e){return typeof e=="number"&&Number.isSafeInteger(e)&&e>0}function Lc(e){se(Array.isArray(e)&&e.length===2);for(const t of e)se(Number.isFinite(t)&&Math.abs(t)<=1e5)}function gu(e,t,n){se(Array.isArray(e)&&e.length<=2048);let r=0,s=0,o=0,i=0;for(const a of e){const c=To(a);if(c.kind==="advance"){yt(c,"kind","months"),se(jo(c.months)),r+=c.months,se(r<=1200);continue}if(s++,c.kind==="control"){yt(c,"kind","command");const d=To(c.command);d.kind==="gateway"?(yt(d,"kind","online"),se(typeof d.online=="boolean")):(yt(d,"kind","orderId"),se(d.kind==="pause"||d.kind==="resume"||d.kind==="cancel"),se(jo(d.orderId)));continue}se(c.kind==="commit"),yt(c,"kind","proposal");const l=To(c.proposal);if(l.kind==="power_station"){yt(l,"kind","anchor","rotation","edgeId"),i++,se(i<=128),Lc(l.anchor);const{rotation:d}=l;se(d===0||d===1||d===2||d===3),se(jo(l.edgeId))}else{se(l.kind==="road");const{points:d,junctions:u}=l;se(Array.isArray(d)&&d.length>=2),o+=d.length,se(o<=512);for(const h of d)Lc(h);if(Object.hasOwn(l,"junctions")){yt(l,"kind","points","junctions"),se(Array.isArray(u)&&u.length<=d.length);for(const h of u)se(Number.isSafeInteger(h)&&h>=0&&h<d.length);se(new Set(u).size===u.length)}else yt(l,"kind","points")}}se(t===r&&n===r+s)}const wu="sz-pilot-save",_u=2*1024*1024,v4=Hi({pilot:he,revision:1}),yu=mu(Uint8Array.from(v4,e=>e.charCodeAt(0)));function bu({graph:e,state:t}){const{edges:n,stations:r,...s}=e,{date:o,fiscal:i,worksOrders:a,nextOrderId:c}=t;return{graph:{...s,edges:n.map(({connected:l,...d})=>d),stations:r.map(({connected:l,...d})=>d)},state:{date:o,fiscal:i,worksOrders:a,nextOrderId:c}}}function k4(e,t){const{state:n,inputs:r,revision:s,hashes:o}=e,i=n.date-n.scenario.start;gu(r,i,s);const c=Hi({header:{format:t,version:1,content:o,rulesHash:yu,revision:s,month:i},inputs:r,checkpoint:bu(e)});if(c.length>_u)throw new Error("Exercise record too large");return c}function ri(e,t){if(e===t)return!0;if(!e||typeof e!="object"||!t||typeof t!="object"||Array.isArray(e)!==Array.isArray(t))return!1;const n=Object.entries(e).filter(([,r])=>r!==void 0);return n.length===Object.keys(t).length&&n.every(([r,s])=>Object.hasOwn(t,r)&&ri(s,t[r]))}function $4(e,t,n){if(typeof t!="string"||t.length>_u)throw new Error("Invalid exercise record size");const r=JSON.parse(t),{header:s,inputs:o}=r??{};if(s?.format!==n||s.version!==1||s.rulesHash!==yu||!ri(e.content,s.content)||Object.keys(s).length!==6||Object.keys(r).length!==3||!r.checkpoint)throw new Error("Incompatible exercise record");gu(o,s.month,s.revision);let i=p4(e);for(const a of o){if(a.kind==="advance"){i=y4(i,a.months);continue}const c=a.kind==="control"?_4(i,a.command):w4(i,a.proposal,i.revision);if(!c.ok)throw new Error(`Invalid exercise input: ${c.code}`);i=c.session}if(!ri(bu(i),r.checkpoint))throw new Error("Exercise checkpoint disagrees with its history");return i}function W_(e){return k4(e,wu)}function K_(e,t){return $4(e,t,wu)}const f=(e,t)=>({zh:e,en:t}),Lr={find:f("查找已通道路","Find road access"),road:f("从框选格起修","Start at the outlined cell"),station:f("建议电厂位置（框选格）","Suggested site: outlined cell"),none:f("附近未找到可用位置。请另选一处再试。","No suitable start found nearby. Select another area and try again."),wait:f("若依赖计划中的道路，等候通路的时间不计入预计工期。","Waiting for a queued road can add time beyond the construction estimate.")},sa={quick:f("快速","Quick"),road:f("逐点绘制","Draw by points"),station:f("选址并确认","Pin & review"),quickRoad:f("点击或拖动，松开即加入计划。","Click or drag to queue on release."),quickStation:f("点击即加入计划，自动选路。","Click to queue; auto-pick road."),draw:f("点击定点，双击终点加入计划。","Click points. Double-click to queue."),pin:f("点击选址或移动，按 R 切换相邻道路，再确认。","Click to pin or move. R selects an adjacent road."),choose:f("R 只切换相邻道路，不旋转电厂。","R changes the adjacent road only, not the station’s orientation."),bend:f("每段先横后竖。新路须与已有、在建或计划中的道路共边。","Each leg runs east/west first. Join a built, unfinished or queued road along a side."),fixed:f("已定路线","Fixed route"),site:f("电厂选址","Station site"),undo:f("撤销","Undo"),queue:f("加入计划","Queue"),cycle:f("下一条路","Next road"),backspace:f("退格键","Backspace"),enter:f("回车键","Enter"),escape:f("退出键","Escape"),changed:f("方案有变，请核对后再确认。","Draft changed. Check it before queuing again."),fixRoad:f("请接到道路，或撤销后改线。","Extend to a road or undo and reroute."),fixStation:f("请点击空格重新选址。","Click an empty cell to pin again."),total:f("工程合计","Work total"),orders:f("工单","Orders"),cells:f("施工格","Work cells"),duration:f("最长工单（月）","Longest order (months)"),generation:f("完工后电力并入全市，供电还需配电。","Adds to the city pool on completion. Delivery requires distribution."),north:f("北","North"),east:f("东","East"),south:f("南","South"),west:f("西","West"),only:f("只有一条相邻道路。","Only one adjacent road."),placeholder:f("暂用厂址占位。","Site placeholder."),built:f("已建成","Built"),queued:f("已排队","Queued"),unfinished:f("在建","Unfinished"),missing:f("缺路","Missing road"),waiting:f("等待通路","Waiting for access"),upgrade:f("升级原路","Upgrade")},ke={allowed:f("可加入计划","Can queue"),built:f("已通路","Built access now"),queued:f("等本季计划的道路建到","Wait for queued road at"),unfinished:f("等在建道路","Wait for road"),missing:f("未接路。请修路到地块一侧，不能只接对角。","No connection. Extend a road to a side, not a corner."),frontage:f("可通过区块临路面施工，但尚未直接接路。","Work can start via zone frontage. No direct road yet."),start:f("起点","Start"),generation:f("全市新增发电容量","City generation"),delivery:f("配电容量（不发电）","Delivery only"),estimate:f("接通后按足额人力、资金和材料估算，不含等待。","After access, with full crews, funds and materials. Excludes waits."),lost:f("撤销后，下列工程将失去道路连接，请补路。","These works will lose their road link. Reconnect them."),invalid:f("剩余计划将无法提交。请先撤销或重画后续道路。","The remaining queue cannot be submitted. Remove or redraw dependent roads."),confirm:f("保留其他工程，仍撤销这条道路？","Remove this road and keep the other orders?")},vu={"leader.shortcut":f("领导的捷径","The leader's shortcut"),"fiscal.project_loan":f("银行项目贷款","The project loan"),"fiscal.deficit":f("财政赤字","The deficit"),"review.annual":f("年度考核","The annual review"),"climate.failure":f("被撤职","Removed from office"),"review.recalled":f("被省里召回","Recalled by the province")},Ic={noted:f("知道了","Noted"),decline:f("拒绝","Decline"),take:f("接受贷款","Take the loan"),borrow_short:f("短期借款","Borrow short-term"),use_land_money:f("动用土地收入","Use land money"),austerity:f("削减开支","Cut spending")},S4=f("接受，落户：","Accept, sited in"),z4=f("接受，用现有厂房：","Accept, in existing premises in"),ku=f("区块","Zone"),M4={project:f("项目贷款","Project loan"),short:f("短期借款","Short-term loan")},E4=f("片区","Area"),Vt={industrial:f("工业","Industrial"),residential:f("居住","Residential"),commercial:f("商业","Commercial"),reserve:f("储备","Reserve"),park:f("公园","Park")},si={low:f("低","Low"),medium:f("中","Medium"),high:f("高","High")},fr={strict:f("从严审批","Strict approval"),balanced:f("按常规审批","Standard approval"),open:f("从宽审批","Lenient approval")},oa={loose:f("宽松","Loose"),standard:f("一般","Standard"),strict:f("严格","Strict")},Pc={high:f("优先","High"),normal:f("正常","Normal"),low:f("靠后","Low")},x4={villager:f("村民","Villagers"),urban_resident:f("城镇居民","Town residents"),migrant_factory:f("外来工人","Factory migrants"),migrant_construction:f("建筑工人","Construction migrants"),hk_manager:f("港方管理人员","Hong Kong managers")},$u={state:f("国营单位","State units"),farming_fishing:f("农渔业","Farming and fishing"),factory:f("工厂","Factories"),construction:f("建筑","Construction"),services:f("服务业","Services")},Su={baseline:f("基本支出","Baseline"),debt_service:f("还本付息","Debt service"),payroll:f("工资","Payroll"),service:f("公共服务","Services"),maintenance:f("维护","Maintenance"),compensation:f("征地补偿","Land compensation"),transfer:f("转移支付","Transfers"),arrears:f("拖欠","Arrears")},ms={exports_usd:f("出口（美元）","Exports (USD)"),forex_earned_usd:f("留成外汇（美元）","Forex earned (USD)"),foreign_firm_jobs:f("外资企业岗位","Jobs at foreign firms"),projects_completed:f("完工项目","Projects completed"),order_check:f("违建比例（可见）","Illegal floor share (visible)")},T4={sweep_caught:f("突击检查发现扫荡行动","The unannounced inspection caught the sweep"),order_check:f("火灾致违建检查不合格","The fire failed the order check"),leader_corruption:f("领导牵涉捷径","A leader's entangled shortcut")},j4={primary:f("第一产业","Primary"),secondary:f("第二产业","Secondary"),tertiary:f("第三产业","Tertiary"),construction:f("其中建筑业","of which construction")},C4={low:f("低落","low"),mid:f("一般","fair"),high:f("稳定","steady")},O4={secretary:f("书记","Secretary"),mayor:f("市长","Mayor")},A4={deal_maker:f("善于谈判","Deal-maker"),cautious:f("谨慎","Cautious")},N4={low:f("低","low"),medium:f("中","medium"),high:f("高","high")},R4={committed:f("已立项","Committed"),building:f("施工中","Building"),stalled:f("停工","Stalled"),done:f("完工","Done"),cancelled:f("取消","Cancelled")},Ht={capacity:f("等施工力量","waiting for crews"),finance:f("等资金","waiting for money"),mobilization:f("等进场","mobilising"),frozen:f("冻结","frozen"),paused:f("已暂停","paused"),access:f("道路未通","no road access")},L4={unbuildable:f("不可建设用地","Unbuildable land"),unzoned:f("未规划","Not zoned"),not_queued:f("未安排三通一平","No site formation ordered"),waiting:f("工程在等待","Works waiting"),no_frontage:f("不临路：三通一平无法开工","No road frontage: site formation cannot start"),servicing:f("三通一平进行中","Site formation under way"),utility:f("企业用电不足","Not enough power for its firms"),low_demand:f("需求不足","Low demand"),building:f("正在建设","Building under way"),active:f("无：已在运转","Nothing: active")},yn={service:f("三通一平工程","Site formation order"),road:f("道路","Road"),structure:f("设施","Structure")},I4={queued:f("排队中","Queued"),working:f("施工中","Working"),done:f("完工","Done"),cancelled:f("已取消","Cancelled")},bn={water_source:f("水源","Water source"),power_source:f("电源","Power source"),facility:f("公共设施","Facility"),power_substation:f("变电站","Substation"),power_station:f("电厂","Power station")},Zs={school:f("学校","School")},qc={low:f("低","Low"),standard:f("标准","Standard"),high:f("高","High")},P4={low:f("低：每平方米楼面最省电，占地最多。","Low: least power per m², most land."),standard:f("标准：造价、土地和用电都居中。","Standard: balanced cost, land and power."),high:f("高：每平方米楼面最省钱，但需要大道。","High: least money per m², but needs an avenue.")},q4={low:f("低强度：每平方米楼面最省电，但占地最多。","Low: the least power per m² of floor, but the most land."),standard:f("标准强度：造价、用地和用电都居中。","Standard: balanced cost, land and power."),high:f("高强度：每平方米楼面最省钱，但需要大道，用电也更多。","High: the least money per m² of floor, but it needs an avenue and more power.")},Co={track:f("土路","Track"),street:f("街道","Street"),avenue:f("大道","Avenue")},Dc={normal:f("正常：按标准施工力量和单价。","Normal: standard crew and cost per unit."),push:f("加快：进度更快，单位造价更高。","Push: faster, more expensive per unit."),all_out:f("全力：最快，单位造价最高。","All-out: fastest, most expensive per unit.")},Zr={zoned:f("已规划，未安排工程","Zoned, no works"),planned:f("已安排","Planned"),servicing:f("平整中","Forming"),serviced:f("已平整","Formed")},zu={select:f("查看","Inspect"),road:f("道路","Roads"),zone:f("规划","Zones"),service:f("平整土地","Form site"),erase:f("撤销","Erase / cancel"),power:f("变电站","Substation"),station:f("电厂","Power station"),facility:f("公共设施","Facilities")},Fc={select:f("点击地块查看","Click a cell to inspect it"),road:f("拖画道路（先横后竖）。新路须与原路共边，不能只接角。可接在建或已排队的道路，待接点建成后开工。","Drag across, then vertically. Connect by a side, not a corner. You can extend even a queued or unfinished road. Crews wait for the connection to be built."),zone:f("拖出一个矩形：划区并安排三通一平","Drag a rectangle: zone it and order its site formation"),service:f("点击区块安排三通一平；拖动只平整拖过的格","Click a zone to order its site formation; drag to form only the cells you drag over"),erase:f("点击撤销未开工的工程或本回合的指令","Click to cancel unstarted work or this turn's orders"),power:f("点击与道路共边的空格（斜角不算）。路未建成也可排队，待路建成后开工。变电站只沿道路向附近区块配电，不发电。","Click a cell beside a road (side, not corner). You can queue now and wait for the road to be built. A substation distributes power along roads to nearby zones but generates none."),station:f("点击与道路共边的空格（斜角不算）。路未建成也可排队，待路建成后开工。电厂建成后为全市发电。","Click a cell beside a road (side, not corner). You can queue now and wait for the road to be built. A completed power station generates power for the whole city."),facility:f("点击临路的地块放置公共设施","Click a cell beside a road to place a facility")},Qe={crews:f("施工力量 · 已承诺","Crews · committed"),works:f("进行中／停滞","Running / stalled"),forProjects:f("项目资金","For projects"),commitments:f("已承诺 · 之后","Committed · after"),residents:f("常住人口","Residents"),turnedAway:f("缺住房","Turned away"),gdp:f("本季度GDP","GDP, quarter"),vacancies:f("空缺岗位","Vacancies"),scrutiny:f("上级关注","Scrutiny"),targets:f("考核达标","Targets met")},St={building:f("建设","Building"),budget:f("预算","Budget"),population:f("人口","Population"),economy:f("经济","Economy"),politics:f("政治","Politics")},D4={i:f("工","I"),c:f("商","C"),r:f("住","R")},Ee={industrialDemand:f("工业用地需求","Industrial floor demand"),headroom:f("新企业的水电余量","Utility headroom for a new firm"),spending:f("消费带动的正式服务岗位","Formal service jobs from spending"),shopPosts:f("有铺面的正式岗位","Formal posts with shop floor"),crowding:f("出租屋拥挤度","Rental crowding"),turnedAway:f("上月缺住房人数","Turned away last month")},Ot={water:f("水面（不可平整）","Water (not formable)"),tidal_flat:f("滩涂（不可平整）","Tidal flat (not formable)"),pond:f("鱼塘","Fishponds"),hill:f("山地（不可平整）","Hill (not formable)"),village:f("村庄（不可平整）","Village (not formable)"),town:f("镇区边缘","Town fringe"),upland:f("坡地","Upland"),lowland_farm:f("平地农田","Lowland farmland"),transport_yard:f("站场口岸（不可平整）","Rail and port yard (not formable)")},Bc={areas:f("片区","Areas"),land_use:f("用地规划","Land use"),plan_1984:f("1984年规划","1984 plan"),illegal:f("违建比例","Illegal floor share"),occupancy:f("出租屋拥挤度","Rental crowding"),service_gap:f("公共服务缺口","Service gap"),buildable:f("可建设用地与已平整土地","Buildable and formed land"),land_cover:f("1979年土地覆盖","Land cover, 1979"),stages:f("工程阶段","Works stages"),network:f("路网与临路深度","Road network and frontage"),utilities:f("水电供应","Utility supply"),held:f("受制约因素","Held back by"),demand:f("需求","Demand")},m={title:f("深圳 · 第一阶段试玩","Shenzhen · the Phase 1 slice"),turn:f("回合","Turn"),quarters:f("个季度","quarters"),continue:f("继续","Continue"),paused:f("季度中途：先回答这张卡","Mid-quarter: answer this card first"),mustAnswer:f("必须回答","Must be answered"),optional:f("可稍后回答","Can wait"),moreOffers:f("更多要约","More offers"),firstWaveMix:f("首批投资构成","First-wave mix"),reviewOffers:f("待决事项：查看未答复的投资要约","Decisions: review unanswered offers"),processingDue:f("本季度将收到来料加工要约。结束本季度时会在季度中途暂停，先答复这份要约，再点「继续」完成本季度。","A processing offer is due this quarter. Ending the quarter pauses when it arrives so you can answer the offer; Continue finishes the quarter."),offerZonesGroup:f("新建厂房（已划工业/商业区块）","New factory sites (zoned)"),offerPremisesGroup:f("现有厂房（按片区）","Existing premises (by district)"),shortcutFrom:f("来自要约","Shortcut for"),expires:f("到期","Expires"),noCards:f("没有待办的卡片","No cards waiting"),cancelPending:f("取消待生效","Cancel pending"),highPriority:f("高优先级","High priority"),compensation:f("征地补偿","Land compensation"),showGap:f("显示缺口","Show gap"),crewHint:f("成片土地按可施工格数分配施工队；道路与设施每次一个作业面。","Site formation scales crews with its reachable cells; roads and structures work one front."),crewPerCell:f("每格","per cell"),crewPerFront:f("每个作业面","per front"),crews:f("施工队","Crews"),overspend:f("超出可用资金；本季度将动用下期补助或储备","Over available; the quarter draws on the next grant or reserve"),briefing:f("简报","Briefing"),queue:f("本回合的指令","This turn's orders"),remove:f("移除","Remove"),error:f("无法执行","Could not apply"),residents:f("常住人口","Residents"),presentNonlocal:f("在地外来人口","Non-locals present"),firmJobs:f("企业岗位","Firm jobs posted"),offerJobs:f("提供岗位","Jobs offered"),gdpQuarter:f("本季度GDP（元）","The quarter's GDP (yuan)"),gdpYear:f("全年GDP","A year's GDP"),moneyForProjects:f("可用于项目的资金（元）","Money for projects (yuan)"),scrutiny:f("上级关注度","Scrutiny"),zones:f("规划","Zones"),recurring:f("经常性收支（每月）","Recurring (per month)"),revenue:f("收入","Revenue"),due:f("应付","Due"),available:f("结余","Balance"),perYear:f("全年","Per year"),projectsView:f("项目资金","Money for projects"),funds:f("资金","Funds"),unspent:f("已承诺未支出","Committed, unspent"),forex:f("外汇额度（美元）","Forex quota (USD)"),borrowing:f("可借额度","Borrowing capacity"),obligations:f("按类别的支出（每月）","Obligations by kind (per month)"),loans:f("贷款","Loans"),outstanding:f("未还本金","Outstanding"),noLoans:f("没有贷款","No loans"),pops:f("人口","People"),size:f("常住","Usual residents"),present:f("在地","Present"),beds:f("床位与住户","Beds and occupants"),localBeds:f("自住","Own homes"),rentalBeds:f("出租","Rental"),crowding:f("拥挤度","Crowding"),rent:f("租金","Rent"),jobs:f("岗位（已填/总数）","Jobs (filled / posted)"),utilities:f("富余容量","Spare capacity"),powerPool:f("全市电力（千瓦）","City power pool (kW)"),powerLocal:f("本地电源","Local plant"),powerBought:f("外购（已到）","Bought (arrived)"),powerOnOrder:f("外购（在途）","Bought (on order)"),powerStations:f("电厂","Power stations"),powerSited:f("企业用电","Firms' need"),powerSpare:f("富余","Spare"),powerUnmet:f("供电不足的片区","Areas short of power"),buyPower:f("外购电力","Buy power"),roadTier:f("道路等级","Road tier"),roadTierHint:f("等级越高，造价越高，运力越大；在已有道路上拖动可升级","A higher tier costs more and carries more freight; drag along an existing road to upgrade it"),freight:f("货运（吨/月）","Freight (t/month)"),freightUnmet:f("上月未运出","Not moved last month"),freightRoute:f("片区至口岸的最弱路段","Weakest link, area to gateway"),freightHint:f("口岸容量为设计设定，非历史数据","Gateway capacities are design settings, not historical figures"),buyPowerHint:f("全市购电：到货前有等待期，到货后每月付费；线路有上限","A city purchase: it arrives after a wait, then is paid monthly; the line has a ceiling"),powerBuyQueued:f("已加入本季购电计划（结束本季生效）","Power purchase queued (applies on End Quarter)"),drawCredit:f("提取建设信贷","Draw construction credit"),noLandToZone:f("此处没有可划区的空地","No land here can be zoned"),offMap:f("所选位置超出了地图范围","Outside the map"),facilities:f("公共设施","Facilities"),schoolPlaces:f("学位","School places"),clinicVisits:f("门诊量","Clinic visits"),policePosts:f("派出所","Police posts"),illegalShare:f("违建比例","Illegal floor share"),firms:f("企业","Firms"),rapport:f("默契","Rapport"),standing:f("省里的信任","Province's trust"),disciplineRisk:f("纪律风险","Discipline risk"),shortcuts:f("记录在案的捷径","Shortcuts on record"),falls:f("撤换","Replacements"),thisYear:f("今年的考核指标","This year's review"),projected:f("按现在算的得分","Score if held now"),target:f("目标","Target"),value:f("现值","Now"),held:f("已进行的考核","Reviews held"),pass:f("通过","pass"),fail:f("未通过","fail"),vetoed:f("一票否决","vetoed"),noReviewLeft:f("没有更多考核","No review left"),actual:f("实际","Actual"),failedReview:f("年度考核未通过","Annual review failed"),missedIndicators:f("未达标指标","Missed targets"),overBy:f("超出","Over by"),reviewDetailMissing:f("此存档未记录该次考核的指标明细。","This save has no indicator detail for this review."),reviewVetoOnly:f("各项考核指标均达标，但因一票否决未通过。","All indicator targets were met; the veto failed the review."),vetoReasonOther:f("原因未记录","Reason not recorded"),projectsCompletedHint:f("完工项目按 1 个计；未完工的项目或工程，按最近 12 个月已支付的预算比例计入。","A finished project counts 1; an unfinished project or works order counts the share of its budget paid in the trailing 12 months."),enforcement:f("违建执法力度","Enforcement against illegal floors"),permits:f("暂住证政策","Temporary permits"),importQuota:f("进口审批松紧","Import approval"),forexBurned:f("外汇：进口花去 · 留成所得 · 余额","Forex: spent on imports · earned · left"),removeZone:f("撤销区块","Remove zone"),cells:f("格","cells"),commit:f("立项","Commit"),priority:f("优先级","Priority"),projectsList:f("项目","Projects"),cancel:f("取消","Cancel"),teams:f("施工队伍","Construction teams"),contract:f("签约（统筹使用）","Contract (pool)"),live:f("在场","on site"),verdict:f("结局","The verdict"),growth:f("增长（相对第一年）","Growth (over the first year)"),fiscalTest:f("财政检验（不计补助）","The fiscal test (without the grant)"),reserve:f("储备","Reserve"),bankShare:f("基建贷款占比（1982–83）","Bank share of construction (1982–83)"),debtToRevenue:f("债务 ÷ 年收入","Debt ÷ yearly revenue"),wage:f("工厂月工资","Factory monthly wage"),sheds:f("工棚床位","Worksite shed beds"),briefingLoan:f("1980年简报贷款","The 1980 briefing loan"),debtService:f("未来12个月还本付息","Debt service, next 12 months"),debt:f("债务","Debt"),arrears:f("拖欠","Arrears"),ended:f("试玩结束","The slice is over"),failure:f("因上级关注度过高被撤职","Removed: scrutiny stayed too high"),recalled:f("多次考核未通过，省里不再信任这套班子，把你们召回了。","Recalled: after repeated failed reviews, the province no longer trusts this leadership."),failedCount:f("未通过的考核","Failed reviews"),provinceTrust:f("省里的信任","Province's trust"),trustRule:f("信任归零后再有考核不过，就会被召回，游戏结束。","If a failed review leaves trust at zero, you are recalled and the game ends."),trustPassFail:f("考核通过 / 未通过","Review passed / failed"),lastWarning:f("最后警告：下一次考核再不通过，你们就会被召回，游戏结束。","Last warning: fail the next review and you are recalled. The game ends."),villageUpgrade:f("村屋改造","Village upgrade"),villageUncoded:f("未达标的村屋面积","Village floor not up to code"),upgradeHint:f("为村屋加装水管、排水和消防通道，使其合法，违建比例会真正下降。村民仍会继续加建。","Adds water, drains and fire lanes so the floor becomes legal and the illegal share really falls. Villagers keep building."),upgradeLive:f("改造进行中","Upgrade under way"),upgradeQueued:f("已加入本季计划","Queued for this quarter"),upgradeTooLittle:f("这里的违建太少，不值得立项。","Too little illegal floor here for a project."),upgradePointer:f("清查只是暂时压住数字。想真正降下来，请到“人口”面板做村屋改造。","A sweep only hides the number for a while. To lower it for good, fund a village upgrade in the Population panel."),repayLoan:f("提前还款","Repay early"),repayHint:f("提前还款会减少以后每年的还本付息，用的是可用于项目的钱。","Repaying early lowers every later payment. It uses money for projects."),repayQueued:f("已加入本季还款计划","Repayment queued"),opensIn:f("开工还需（月）","Months to open"),bedsNeeded:f("需要床位","Beds needed"),powerNeed:f("用电","Power"),powerEnough:f("电力够","Power enough"),powerShort:f("电力不足","Power short"),bedsEnough:f("床位够","Beds enough"),bedsShort:f("床位不足","Beds short"),inPremises:f("现有厂房","in premises"),inNewFactory:f("新建厂房","in a new factory"),premisesFree:f("现有厂房空位","Premises jobs free"),perYearOutput:f("满产年产值","Output a year at full ramp"),cash:f("本季度现金","Cash this quarter"),retained:f("每年留成税收","Retained tax a year"),newObligations:f("每年新增支出","New obligations a year"),shortfall:f("缺口","Shortfall"),capacity:f("可借","Can borrow"),principal:f("本金","Principal"),rate:f("月利率","Monthly rate"),grace:f("宽限期（月）","Grace (months)"),term:f("期限（月）","Term (months)"),bar:f("准备程度","Readiness"),readyRoads:f("道路","Roads"),readyLand:f("已平整土地","Formed land"),readyWaterPower:f("水电","Water and power"),mandate:f("任务","The mandate"),mandateMet:f("已完成","met"),mandateOpen:f("未完成","not yet met"),noMandate:f("特区成立后确定","Set when the zone is established"),answerFirst:f("请先回答","Answer first"),turnStartOnly:f("指令只能在回合开始时下达","Orders are given at a turn's start"),noSuchCard:f("没有这张卡片","No such card"),noSuchOption:f("没有这个选项","No such option"),forecast:f("首批投资者预计","First wave forecast"),score:f("得分","Score"),grantFactor:f("补助系数","Grant factor"),warning:f("补助将削减","The grant will be cut"),restart:f("重新开始","Start again"),month:f("月","month"),none:f("无","none"),temporaryAlignment:f("临时走线","Temporary alignment"),temporaryAlignments:f("临时走线","Temporary alignments"),temporaryAlignmentHint:f("临时道路走线可接新路，也能为相邻区块提供临路条件，但不计入新建市政道路。","Temporary road alignments give zones access and let you extend roads. They do not count as new roads."),roadAccess:f("道路可达","Road access"),noRoadAccess:f("无道路连接","No road access"),language:f("语言","Language"),endQuarter:f("结束季度","End quarter"),pendingDecisions:f("待决事项","Pending decisions"),toAnswer:f("必须回答","to answer"),overlay:f("图层","Overlay"),close:f("关闭","Close"),planOnly:f("只规划，不安排三通一平","Plan only (no site formation)"),showGuide:f("显示1984年规划","Show the 1984 plan"),facilityType:f("设施类型","Facility type"),cell:f("地块","Cell"),use:f("用途","Use"),stage:f("阶段","Stage"),progress:f("工程进度","Work progress"),supplied:f("水电","Power and water"),noDemand:f("无需求","no demand"),areaShare:f("片区企业的水电保障","The area's firms' utility share"),zoneFloor:f("区块楼面（区块存量）","Floor in the zone (zone stock)"),villageFloor:f("村屋楼面（片区存量）","Village floor (area stock)"),perCell:f("本格的事实","This cell"),heldBackBy:f("受制于","Held back by"),notZoned:f("不在区块内","Not in a zone"),depth:f("临路深度","Frontage depth"),protectedPark:f("保护公园","Protected park"),workFinished:f("完工情况","Where work finished"),heldBackArea:f("最受制约的片区","The area most held back"),nothingHeld:f("没有受制约的片区","Nothing is held back"),noWorkFinished:f("上季度没有完工的工程","No work finished last quarter"),toMap:f("回到地图","To the map"),servicedCells:f("格土地平整完成","cells formed"),roadCells:f("格道路","road cells"),sourcesPlaced:f("个水电源","sources"),facilitiesPlaced:f("个公共设施","facilities"),ordersDone:f("项工程完工","works done"),firmsOpened:f("家企业开业","firms opened"),cellsHeld:f("格","cells"),cost:f("费用","Cost"),crewPerMonth:f("每月施工","Crew a month"),months:f("满负荷月数","Months at full pace"),bridges:f("座桥","bridges"),units:f("工作量","Work units"),landCover:f("土地覆盖","Land cover"),refused:f("不能这样建","Cannot build this"),nothingToService:f("没有可以平整的格","No cells to form"),startedWork:f("已开工的工程不能撤销","Started work cannot be erased"),builtRoad:f("已建成的道路不能拆除","A built road cannot be removed"),startRoad:f("原有道路不能拆除","A start road cannot be removed"),builtStructure:f("已建成的设施不能拆除","A built structure cannot be removed"),zoneHasWorks:f("区块里有工程：先撤销工程","The zone has works: cancel them first"),existingStock:f("原有村镇是现有存量，不是规划","An existing settlement is stock, not zoning"),nothingToErase:f("这里没有可撤销的东西","Nothing to erase here"),worksQueue:f("工程队列","Works queue"),remaining:f("剩余费用","Remaining cost"),pause:f("暂停","Pause"),resume:f("恢复","Resume"),worksRunning:f("进行中／停滞的工程","Works running / stalled"),turnedAway:f("缺住房人数","Turned away"),vacancies:f("可到达的空缺岗位","Accessible vacancies"),targetsMet:f("达标的考核指标","Review targets met"),demandCue:f("需求","Demand"),low:f("偏低","low"),exports:f("出口（美元，本季度）","Exports (USD, this quarter)"),newZone:f("新区块","new zone"),stocks:f("区块与片区的存量","Zone and area stock"),siteFormation:f("三通一平","Site formation"),formationHint:f("清场、平整、内部道路，以及地块边上的接水接电。这些已经包含在内，不必另外建设。","Clearing, levelling, internal lanes, and the water and power connection at the plot edge. Already included — you do not build these separately."),intensity:f("开发强度","Intensity"),intensityHint:f("低强度：每平方米楼面最省电，但占地最多。高强度：每平方米最省钱，但需要大道。","Low: the least power per m² of floor, but the most land. High: the least money per m², and it needs an avenue."),highLocked:f("高强度尚未开放，需要特区政策。","High intensity is not available yet: it comes with the zone policy."),committed:f("已承诺未支出","Committed"),afterCommitments:f("承诺之后的项目资金","Funds after commitments"),commitmentsHint:f("已承诺未支出：在建工程、项目和本回合排队的指令，加上本季度到期的一次性支出 · 扣除之后可用于项目的资金","Committed: live orders and projects, this turn's queued orders, and one-off costs due this quarter · money for projects after them"),crewsCommitted:f("在用施工力量／总数 · 已承诺未支出","Crews in use / total · committed"),queuedThisTurn:f("本回合排队的指令","This turn's queued orders"),oneOffDue:f("本季度到期的一次性支出","One-off costs due this quarter"),opensWith:f("随此开放：","Opens with "),unlockLater:f("稍后解锁","Unlocks later"),pace:f("施工节奏","Pace"),paceHint:f("加快：同样的工程，每月施工力量做得更多，但每单位花钱更多。只影响尚未完成的部分。","Faster: the same work, more of it done by each month's crew, at more money a unit. Only unworked units are re-priced."),showDetails:f("显示详细说明","Show details"),formationBrief:f("清场、平整和地块边的接水接电已包含在内。","Clearing, levelling and the plot-edge connections are included."),roadTierBrief:f("等级越高，造价越高，运力越大。","Higher tiers cost more and carry more freight."),monthsSaved:f("节省月数","Months saved"),extraYuan:f("额外费用","Extra cost"),news:f("消息","News"),noNews:f("上季度没有新消息。","No news since the last quarter."),liveModifiers:f("仍在起作用的影响","Effects still in force"),quartersLeft:f("剩余季度","quarters left"),noModifiers:f("没有。","None."),mapKey:f("图例","Map key"),playableArea:f("可开发片区","Playable area"),cardOnlyArea:f("仅卡片片区","Card-only area"),cardsOnly:f("仅卡片","cards only"),cityBorder:f("市界","City limit"),farmlandBuildable:f("农田（可平整，有补偿）","Lowland farmland (buildable, compensated)"),notFormable:f("不可平整（划区时显示红色斜线）","Not formable (red stripes while zoning)"),notFormableVillage:f("村庄：米色底上的红色斜线","Village: red stripes on beige"),notFormableHill:f("山丘：绿色底上的红色斜线","Hill: red stripes on green"),zoneKey:f("规划用地","Zoned land"),historicalPlan:f("1984年规划","1984 proposal"),historicalPlanZones:f("1984年规划用地","1984 plan zones"),historicalRoadAvenue:f("1984年干道","1984 avenue"),historicalRoadStreet:f("1984年街道","1984 street"),historicalRoadTrack:f("1984年小路","1984 track"),historicalProposal:f("建议用地","Proposed zone"),historicalWorks:f("在建用地","Works zone"),historicalReference:f("公园、机关与站场（参考，无效果）","Park, civic and yard (reference, no effect)"),startRoutes:f("临时道路／铁路","Temporary road / rail"),areasLegend:f("片区","Areas"),focusArea:f("定位","Focus"),fitPlayable:f("可开发片区","Fit playable"),fitAll:f("全境","Whole city"),zoomIn:f("放大","Zoom in"),zoomOut:f("缩小","Zoom out"),mapGestureHint:f("左键拖动建设 · 右键拖动平移 · 滚轮缩放","Drag to build · right-drag to pan · scroll to zoom"),mapNavigationHint:f("右键拖动平移 · 滚轮缩放","Right-drag to pan · scroll to zoom"),outsidePlayable:f("不在七个可开发片区之内，请在片区内选格","Outside the seven playable areas — choose a cell inside one"),frontageIfZoned:f("划区后可临路","Frontage if zoned"),noFrontageNear:f("附近没有临路条件","No road frontage nearby"),openingRoad:f("本格已有道路","Existing road on this cell"),completedRoad:f("本格道路已建成","Road built on this cell"),raised:f("提出","Raised"),stacked:f("本季度共","This quarter:"),chosenApplies:f("已选 — 结束本季时生效","Chosen — applies on End Quarter"),chosenCount:f("已选","chosen"),confirmContinue:f("确认并继续","Confirm & continue"),confirmClose:f("确认并关闭","Confirm & close"),structure:f("设施建筑","Structure"),structureBuilt:f("已建成","Built"),structureBuilding:f("建设中","Under construction"),attachedRoad:f("道路接入","Attached road"),places:f("个学位","places"),structCapacity:f("容量","Capacity"),readinessTarget:f("序章目标","Prologue target"),readinessForecast:f("首批投资卡预计","First-wave cards forecast"),readinessCards:f("张首批投资卡","first-wave cards"),weakestPart:f("最弱的一环","Weakest part"),startHere:f("先从这里开始","Start here"),points:f("个百分点","pts"),newFirms:f("家新企业接入，消耗了备用电力","new firms connected, drawing on spare power"),readinessExplainer:f("道路算新建的道路格；已平整土地算准备区里完成三通一平的格；水电算全市余量够不够再开一家标准企业。","Roads counts newly built road cells; formed land counts serviced cells in the readiness areas; power asks whether the city pool can carry one more standard firm."),guideReference:f("仅供参考；只显示，不下达指令","Reference only; showing it creates no orders"),verdictGrew:f("城市长大了，账面也撑住了这一轮建设。","The town grew, and the books carried the build."),verdictStagnant:f("城市几乎没有长大；规划跑在了建设前面。","The town barely grew; the plan outran the building."),verdictFiscalGood:f("不算补助，第一年也能自己撑住。","Without the grant, the city can carry its first year."),verdictFiscalDeficit:f("不算补助，第一年就出现赤字。","Without the grant, the first year ends in deficit."),verdictFiscalBad:f("不算补助，第一年就出现赤字；繁荣是靠借款撑起来的。","Without the grant, the first year ends in deficit; the boom was carried by borrowing."),verdictReviewsGood:f("历次年度考核都过了。","Every annual review held."),verdictReviewsMixed:f("至少有一次年度考核没有通过。","At least one annual review failed."),tutorialSpeaker:f("老梁","Old Liang"),tutorialRole:f("市革委会办公室","Committee office"),tutorialStart:f("开始","Start"),tutorialDone:f("开始建设","Start building"),tutorialUseBlock:f("直接采用这块地","Use this block"),tutorialWait:f("完成上面的操作后继续","Finish the step to continue"),tut0Title:f("先坐下","Sit down first"),tut0Body:f("小同志，来，先坐。我是老梁，在市革委会办公室管些杂事。县里的印封了，市里的印还没刻好，咱们先不立章程，先看地图。亮着的是可开发的地，别处先压暗；拖一拖，滚轮缩放。","Sit down, comrade. I am Old Liang, from the committee office. The county seal is sealed up and the city seal is not cut yet, so we will not write rules first. Look at the map. The lit land is playable, the rest is covered; drag to look around, scroll to zoom."),tut1Title:f("先摸清情况","Find out what we have"),tut1Body:f("省里让咱们先按“出口基地”做方案，“特区”这个名字先别对外讲。桌上那张摸底调查，你先签个“知道了”。","The province wants us to plan on an export-base footing, and the name “special zone” stays off the record for now. Sign the survey on the desk with Noted."),tut2Title:f("先选一块地","Pick one piece of land"),tut2Body:f("别贪大。先选一块能开工的地。左边点“规划”，工业和标准强度我都替你选好了。","Do not be ambitious. Pick one piece of land we can actually start. Choose Zones on the left; I have set Industrial and Standard for you."),tut3Title:f("就画这两格","Draw these two cells"),tut3Body:f("就画这两格，靠着那条临时走线，划区后就有临路条件。三通一平会自己排队；账上钱不多，别铺开。","Draw these two cells beside the temporary alignment; they get frontage once zoned, and site formation queues itself. There is not much money, so do not spread out."),tut4Title:f("看账，结束季度","Check the books, end the quarter"),tut4Body:f("右下角是这一季的指令。看一眼钱和施工队，然后结束季度。饭堂在楼下，饭票自理——这句你记住就行。","The bottom right holds this quarter’s orders. Check the money and the crews, then end the quarter. The canteen is downstairs; meal tickets are your own — just remember that."),tut5Title:f("准备程度","Readiness"),tut5Body:f("省里明年补助会少。准备程度到一半，第一批投资才像样。先补最弱的那一环；右下角那条小条，点开能看到细账。新企业接进来会用掉备用电力，水电那一项可能掉一格，那是电网的事，不是你算错了。划了区也要临路——临时走线只照顾挨着它的地块。","The province’s grant will shrink next year. Get readiness to half and the first wave looks decent. Fix the weakest part first; click the small strip at the bottom right for the details. New firms drawing on the spare power margin can dip the water-and-power reading for a quarter; that is the grid, not a mistake. Zoned cells still need road frontage — the temporary alignment covers only the cells beside it."),tutScrutinyTitle:f("审查分是什么","What scrutiny means"),tutScrutinyBody:f("你头上现在有审查分了。省里看你怎么迈步：抢工、破例、人情，都会记上一笔。摸着石头过河，但别成了垫脚石。分高了会来检查，评审不过，人就得走。政治面板里有来源明细和风险线，心里没底就去看看。","You have a scrutiny score now. It is the province’s file on how boldly you move: rushed work, exceptions and favours all leave a mark. Cross the river by touching the stones — but do not become the stepping stone. High scrutiny brings inspections, and a failed review can remove you. Politics shows where it comes from and the risk line; look there when you are unsure."),tutScrutinyDone:f("知道了","Understood"),sezResult:f("序章结果","Prologue result"),sezResultTitle:f("特区成立","The zone opens"),sezResultMet:f("特区成立时，序章目标达到了。","The prologue target was met when the zone opened."),sezResultMissed:f("特区成立时，序章目标没有达到。","The prologue target was missed when the zone opened."),sezResultDone:f("继续","Continue"),guidance:f("指导","Guidance"),guidanceFull:f("完整（老梁）","Full (Old Liang)"),guidanceLow:f("精简","Low"),guidanceToLow:f("切换到精简提示","Switch to Low Guidance"),guidanceFullTitle:f("完整指导：老梁会随时提点；点一下改为精简提示。","Full guidance: Old Liang speaks up as things change; click to switch to low guidance."),guidanceLowTitle:f("精简提示：不弹老梁对话，新解锁和瓶颈只显示在提示条上。","Low guidance: no Old Liang pop-ups; new unlocks and bottlenecks show only on the strips."),guidanceFullOption:f("完整指导（老梁）","Full guidance (Old Liang)"),guidanceLowOption:f("精简提示（只看提示条）","Low guidance (strips only)"),tipGotIt:f("知道了","Got it"),tipOpen:f("打开","Open"),unlockNew:f("新解锁：","New unlocked:"),unlockDismiss:f("不再提示这一项","Dismiss this notice"),cityBottlenecks:f("城市瓶颈","City bottlenecks"),noBottleneck:f("没有瓶颈，城市运转正常。","No bottleneck: the city is running."),bnPower:f("电力","Power"),bnPowerHint:f("打开经济面板，外购电力或建电厂","Open the Economy drawer to buy power or build a station"),bnStalled:f("工程停滞","Works stalled"),bnRoadAccessHint:f("补上缺口，或等道路修到工地。","Add the missing link or wait for the road to reach the site."),bnHousing:f("住房紧张","Housing squeeze"),bnHousingHint:f("打开人口面板查看住房与岗位","Open the Population drawer for housing and jobs"),bnFiscal:f("财政风险","Fiscal risk"),bnReview:f("考核风险","Review risk"),bnIdle:f("施工队闲置","Idle crews"),bnIdleHint:f("打开建设面板给它们安排工程","Open the Building drawer to give them work"),bnDeficitExGrant:f("不计补助出现赤字","Deficit without the grant"),bnOverCommitted:f("承诺超出项目资金","Commitments over funds"),bnIllegalOver:f("违建比例超过考核目标","Illegal floor share over the review target"),bnScrutinyHigh:f("上级关注偏高","Scrutiny is high"),bnTargetsLow:f("考核指标未达标","Review targets unmet"),bnSpare:f("余量","Spare"),readinessDipFirms:f("新企业接入动用了备用电力","New firms connected and drew on the spare power margin"),readinessDipLine:f("水电准备程度","Water and power readiness"),toolNumbers:f("开工前的数字","Before you build"),costPerCell:f("每格费用","Cost a cell"),capacityCol:f("容量","Capacity"),tonMonth:f("吨/月","t/mo"),buildMonthsCol:f("工期（月）","Build (months)"),floorCap:f("每格楼面上限（平方米）","Floor cap a cell (m²)"),preflight:f("落笔前的检查","Before you let go"),formableCount:f("可平整","Formable"),excludedCount:f("划入但不可平整","In the zone, not formable"),accessCount:f("临路格数","Cells with road access"),noAccessWarn:f("尚未通路。道路修到区块边缘后，三通一平才能开工。","No access yet. Site formation waits for a road to reach the zone edge."),zoneTypeActive:f("划区用途","Zone type"),demandOk:f("正常","normal"),gdpBySector:f("GDP 构成（本季）","GDP by sector (quarter)"),gdpDeltaPrev:f("比上季","vs last quarter"),whatMovedGdp:f("GDP 变动的原因","What moved GDP"),powerFactorLine:f("电力保障","Power factor"),powerThrottled:f("企业因电力不足被压低","firms throttled by the power pool"),commercialDemand:f("商业需求","Commercial demand"),tertiaryShare:f("第三产业占 GDP","Tertiary share of GDP"),tradingFirms:f("贸易公司","Trading companies"),forexCue:f("留成外汇","Retained forex"),powerByArea:f("片区用电与变电站供电","Area demand and substation delivery"),areaNeed:f("需求","Demand"),areaLocalPlant:f("本地电源","Local plant"),areaDelivered:f("变电站供电","Substation delivery"),areaSupplied:f("保障","Supplied"),stationsBuilding:f("在建电厂","Power stations under construction"),monthsLeft:f("预计还需（月）","Months left"),commercialUpside:f("商业区块带来贸易公司岗位、第三产业 GDP 和留成外汇；进口审批越宽，见效越快。","Commercial zones bring trading-company jobs, tertiary GDP and retained forex; a looser import approval speeds it up."),fiscalExGrant:f("不计补助的财政检验（每月）","Fiscal test without the grant (monthly)"),revenueLastMonth:f("上月收入","Revenue last month"),grantOfRevenue:f("其中省补助","of which the provincial grant"),balanceExGrant:f("不计补助结余","Balance without the grant"),grantSchedule:f("补助安排","Grant schedule"),grantMonthly:f("省补助（每月）","Provincial grant (monthly)"),creditLine:f("建设信贷额度","Construction credit line"),opensAt:f("开放于","Opens"),creditRoom:f("可用额度","Room"),creditBankShareMax:f("银行占基建支出上限","Bank share cap"),creditCeiling:f("债务上限倍数","Debt ceiling multiple"),creditQueued:f("本季已排队提取","Queued this quarter"),creditHint:f("向银行提取基建贷款：款项进入债务账户，按还款表偿还。","Draw on the bank line: the money enters the debt account and is repaid on its schedule."),creditNoRoom:f("额度已用满","No room left"),scrutinySources:f("上级关注的来源（每月）","Where scrutiny comes from (monthly)"),scrutinyFade:f("自然消退","Fades each month"),scrutinySheds:f("工棚床位","Worksite sheds"),loosePermits:f("暂住证宽松","Loose permits"),scrutinyQuota:f("进口审批（外汇下降时）","Import approval (while forex falls)"),scrutinyEventsNote:f("事件、整顿和捷径另行加分；见消息与卡片。","Events, rectification and shortcuts add separately; see the news and cards."),sweepInForce:f("扫荡行动进行中：违建暂时被遮掩，外来人口情绪下降。","A sweep is under way: illegal floors are hidden and migrants' mood falls."),scrutinyRiskLine:f("风险线与撤职","Risk line and removal"),reviewPassMark:f("通过分数线","Pass mark"),permitHint:f("暂住证越宽，外来工人来得越快，但上级关注也涨得更快。","Looser permits bring migrant workers sooner but raise scrutiny faster."),enforceHint:f("执法越严，违建越少，但村里能出租的床位也越少。","Stricter enforcement cuts illegal floors, but also the rental beds the villages add."),quotaHint:f("审批越宽，贸易公司越活跃、用汇越多；外汇下降时上级关注上升。","A looser approval keeps trading companies busier and spends more forex; scrutiny rises while forex falls."),migrantsMood:f("外来人口情绪","Migrants' mood"),jobsShort:f("岗位","Jobs"),serviceGap:f("服务缺口","Service gap"),areaHeld:f("受制","Held"),verdictMargins:f("阈值与余量","Thresholds and margins"),inspectMap:f("查看地图","Inspect map"),showVerdict:f("查看结局","Show verdict"),riskLine:f("风险线","Risk line"),within:f("以内","within"),over:f("超出","over"),margin:f("余量","Margin"),reviewTargetsAll:f("今年全部考核指标","This year's targets"),tipCorpsTitle:f("人要来了","People are coming"),tipCorpsBody:f("居住区、公共设施和施工队都开放了。先盖住房，再接工人——右下角的“缺住房”往上走，就是有人被挡在城外。学校、诊所这类公共设施也别落下，企业招工看的就是这些。","Residential zones, facilities and contracting teams are open. Build housing before you bring in more workers: when Turned away rises at the bottom right, people are being stopped at the gate. Do not skip facilities such as schools and clinics; firms look at them when they hire."),tipPowerTitle:f("电从哪里来","Where the power comes from"),tipPowerBody:f("购电和变电站开放了。城市只有一个电力池：买来的电、电厂和本地电源都汇进去，变电站再把电送到附近片区。留一点余量，新企业接进来才不会把老企业压低。","Buying power and substations are open. The city runs one power pool: purchased power, stations and local plant all feed it, and substations deliver it to the areas nearby. Keep a spare margin so a new firm does not throttle the ones already running."),tipPowerBuyOnlyBody:f("购电开放了；变电站还没有。买来的电先进城市的电力池，再由现有的变电站送到附近片区。先买电保住眼前的生产，变电站则要等它自己的里程碑。","Buying power is open; substations are not yet. Purchased power joins the city pool and the substations already built deliver it to the areas nearby. Buy power to keep production up now; substations wait for their own milestone."),tipPowerSubOnlyBody:f("变电站开放了；购电还没有。变电站只把现有电力池里的电送到附近片区，池子本身要靠电厂和本地电源；先看经济面板里的电力池。","Substations are open; buying power is not yet. Substations only carry the existing city pool to the areas nearby; the pool itself comes from stations and local plant. Check the power pool in the Economy drawer."),tipDeficitTitle:f("电不够用了","The power is short"),tipDeficitBody:f("有企业因为电力不足被压低了产量。快办法是去经济面板购电，一按就能补上；长办法是建电厂，工期要两年上下。先保住眼前的生产，再排长远的电源。","Some firms are being throttled for lack of power. The quick fix is Buy power in the Economy drawer; the long fix is a power station, which takes about two years to build. Keep production up now, then plan the capacity."),tipStalledTitle:f("工程停在那儿","Works have stalled"),tipStalledBody:f("有工程停住了：多半是没有临路，或者账上没钱。临时走线只给挨着它的地块临时临路条件；真要开工，还是把路接过去。去建设面板看是哪一单、缺什么。","Some works have stalled: usually no road frontage, or no money. A temporary alignment gives frontage only to the cells beside it; to build for real, connect a road. Open the Building drawer to see which order and what it lacks."),tipCreditTitle:f("借钱也是本事","Borrowing is a skill too"),tipCreditBody:f("基建贷款额度开了。贷款能让你今年多开工，但从放款后要按月还本付息。先看预算面板里“不计补助的财政检验”，确认经常性收入撑得住，再决定借多少。","The construction credit line is open. Credit lets you start more this year, but principal and interest fall due every month after it is drawn. Check the grant-free fiscal test in the Budget drawer first: make sure recurring revenue can carry it before you decide how much to draw."),tipQuotaTitle:f("外汇要会用","Make the forex work"),tipQuotaBody:f("进口审批开了。留成外汇放在账上不生钱：放宽审批，贸易公司和海关业务会更活跃，用汇也更快；但外汇往下走的时候，上级关注会跟着涨。松紧自己拿捏。","Import approval is open. Retained forex earns nothing sitting in the account: a looser approval keeps trading companies and customs busier and spends it faster, but scrutiny rises while the forex balance falls. Set the dial as you see fit."),tipIntensityTitle:f("往高处建","Build taller"),tipIntensityBody:f("高强度开发开了。高强度地块吃路、吃电，最好贴着大道成片规划，电也要先留出余量；东一块西一块，路和变电站都跟不上。","High-intensity zoning is open. Tall blocks eat road capacity and power, so lay them in coherent blocks along an avenue and keep a power margin in hand; scattered patches outrun both the roads and the substations."),tipReviewTitle:f("考核快到了","The review is close"),tipReviewBody:f("违建比例在往考核目标上走，或者今年的分数还压在线下。政治面板里有“执法力度”和“今年考核”，先看还差哪一项；年度考核一到，账就按那一年的指标算。","The illegal-floor share is climbing toward the review target, or this year's score is still under the pass mark. Politics has Enforcement and This Year's Review: see which item is short. When the annual review comes, the books are judged on that year's targets."),unlockCorps:f("居住区 · 公共设施 · 施工队","Residential zones · Facilities · Teams"),unlockPower:f("购电","Buy power"),unlockSubstation:f("变电站","Substations"),unlockSez:f("商业区 · 大道 · 电厂","Commercial zones · Avenues · Power stations"),unlockCredit:f("基建贷款","Construction credit"),unlockQuota:f("进口审批","Import approval"),unlockIntensity:f("高强度开发","High intensity")},F4={cell_is_road:f("该格已是道路，请选择临路的空地","That cell is a road — choose a cell beside a road instead"),cell_holds_structure:f("该格已有设施建筑，请另选空格","That cell already holds a structure — choose an empty cell"),cell_not_playable:f("该格不在可开发片区之内，请在片区内选格","That cell is outside the playable areas — choose a cell inside one"),cell_has_works:f("该格已有在建工程，请另选空格","That cell already has works underway — choose an empty cell"),cell_already_zoned:f("该格已属于其他区块","That cell is already in another zone"),cell_not_buildable:f("该格地形不可平整建设","That terrain cannot be formed for building"),cell_already_formed:f("该格已平整、已是道路或已有工程","That cell is already formed, a road, or already has works"),cell_not_in_zone:f("该格不在所选区块内","That cell is not inside the selected zone"),cell_off_grid:f("所选位置超出了地图范围","That position is outside the map"),zone_no_formable:f("该区块内没有可平整的土地","That zone has no formable land"),zone_no_cells_left:f("该区块已没有剩余待平整地块","That zone has no cells left for site formation"),zone_empty:f("划区至少需要一个可划地块","A zone needs at least one usable cell"),road_no_new:f("这条路线没有新增道路，请从原路延伸到相邻空格。","No new road. Extend from a road into an adjacent empty cell."),road_needs_connection:f("每段新路至少一端须与已有或已排队的道路共边，不能只接对角。请先补上缺口。","Start or end each segment next to a road, including queued roads. Share an edge, not a corner. Fill any gap first."),road_crosses_self:f("道路路径不能与自身交叉","The road path cannot cross itself"),station_own_pace:f("发电厂按固定工期施工，不能加急","A power station builds on its own schedule and cannot be rushed"),structure_needs_forex:f("外汇额度不足，无法开工建设，请等额度充足后重试","Not enough foreign-exchange quota to build this structure — retry when you have enough"),high_intensity_locked:f("高强度开发尚未开放","High-intensity zoning is not available yet"),high_intensity_needs_avenue:f("高强度区块必须紧邻主干道","High-intensity zoning requires an avenue beside the zone"),cancel_no_unstarted:f("该工程此处已无未动工部分可取消","That works order has no unstarted work left to cancel here"),power_import_cap:f("购电线路已达上限","Power import line is at capacity"),crews_over_max:f("单个工程施工队数量已达上限","Crews per order exceed the allowed limit"),attach_not_adjacent:f("接入点必须紧邻设施所在格","The road attachment must be adjacent to the structure cell"),zone_protected:f("这里是保护公园，不能修改或取消","This is a protected park: it cannot be changed or removed"),zone_use_reserved:f("公园用地由城市事件划定，不能手工圈地","Park land is set aside by an event, not painted as a zone"),cell_protected_site:f("这里是保护公园，不能建设","This is a protected park: nothing can be built on it"),gate_locked:f("尚未开放","Locked")},oi={normal:f("正常","Normal"),push:f("加快","Push"),all_out:f("全力","All-out")},B4={beijing:f("来自北京","From Beijing"),province:f("来自省里","From the province"),city:f("来自本市","From the city"),hong_kong:f("来自香港","From Hong Kong")},hr={investor_rate:f("投资者到来","Investor arrivals"),scrutiny_gain:f("上级关注的增长","Scrutiny gains"),cohort_crew:f("民间施工每平方米所需人力","Builders' crew per m²"),wage_drift:f("名义工资增长","Nominal wage growth"),reserve_months:f("财政储备月数","Fiscal reserve months"),service_budget:f("经常性支付比例","Recurring spending paid"),grant:f("省里补助","Provincial grant")},Mu={cost:f("花费","Cost"),scrutiny:f("上级关注","Scrutiny"),standing:f("省里的信任","Province's trust"),commits:f("立项：","Commits "),permit:f("暂住证政策：","Permits: "),rush:f("在建项目全部改为优先","Every live project to high priority"),sweepHides:f("暂时遮住违建（月）","Hides illegal floors (months)"),sweepMood:f("外来人口情绪下降","Migrants' mood falls"),team:f("施工队伍：","Adds a team: "),cofinance:f("不花城市的钱：","At no city cost: "),offer:f("一份投资意向","An investor offer"),offerTerms:f("附优惠条件","with a concession"),landFee:f("地价","Land fee"),loan:f("提供项目贷款","Offers the project loan"),sezOpen:f("特区开放","Opens the zone"),credit:f("动用基建贷款额度","Draws on the construction credit line"),regime:f("新的财政体制","A new fiscal regime"),unlockInvestment:f("开放投资","Unlocks investment"),unlock:f("开启新的一步","Unlocks the next step"),firstWave:f("第一批投资者","The first wave of investors"),orders:f("香港订单变化","Hong Kong orders change"),veto:f("今年考核一项不及格","Fails one of this year's review items"),endRun:f("试玩结束","Ends the slice"),report:f("一份汇报","A report"),noEffect:f("没有影响","No effect"),opens:f("开放：","Opens "),months:f("个月","months"),monthsFor:f("，为期"," for"),sooner:f("提前结束","end sooner by"),later:f("推迟结束","end later by"),effectsOf:f("的影响","'s effects"),setAside:f("留作保护公园：","Sets aside: "),ordersStructure:f("立项建设：","Orders: "),buyPower:f("购买电力","Buys power")},Tt=e=>`${e.zh} ${e.en}`,Yt=e=>({zh:Tt(e),en:Tt(e)}),G={title:f("深圳 1979–1984","Shenzhen 1979–1984"),subtitle:f("从边境小镇到经济特区","From a border market town to a special zone"),newGame:f("新游戏","New game"),continue:f("继续","Continue"),load:f("读取存档","Load"),pilot:f("3D 建设练习 · 修路与供电","3D exercise · Road to power"),pilotError:f("练习加载失败。请刷新页面后重试。","Exercise unavailable. Refresh the page and try again."),back:f("返回","Back"),game:f("游戏","Game"),save:f("保存","Save"),close:f("关闭","Close"),mainMenu:f("主菜单","Main menu"),resume:f("回到游戏","Resume"),slot:f("存档位","Slot"),auto:f("自动存档","Autosave"),empty:f("空","Empty"),turnShort:f("第","Turn "),turnSuffix:f("回合",""),exportFile:f("导出到文件","Export to file"),importFile:f("从文件读取","Load from file"),delete:f("删除","Delete"),saveOnlyAtTurnStart:f("只能在回合开始时保存（季度进行中或游戏结束后不能保存）。","You can save only at the start of a turn, not mid-quarter or after the end."),saved:f("已保存","Saved"),loaded:f("已读取","Loaded"),storageFull:f("浏览器存储已满或被禁用；请改用“导出到文件”。","Browser storage is full or blocked; use Export to file instead."),otherContent:f("此存档用不同版本的游戏内容制作，读取后结果可能与原来不同。","This save was made with different game content; it loads, but play may differ from the original."),badFile:f("无法读取此文件","Could not read this file"),leaveWarning:f("未保存的进度将丢失。","Unsaved progress will be lost."),autosaveNote:f("每个回合开始时自动存档。","The game autosaves at the start of each turn.")},Ve=e=>e.reduce((t,n)=>t+n,0),dt=e=>e[e.length-1]??0,U4={": ":"："," ":""},P=(e,t,n=" ",r=U4[n]??n)=>({zh:`${e.zh}${r}${t.zh}`,en:`${e.en}${n}${t.en}`}),T=e=>({zh:e,en:e}),Le=(e,t)=>({zh:`${e.zh} ${t}`,en:`${e.en} ${t}`}),rt=(e,t)=>({zh:e.map(n=>n.zh).join(t),en:e.map(n=>n.en).join(t)}),R=e=>{const t=Math.round(e);return`¥${(Object.is(t,-0)?0:t).toLocaleString("en-US")}`},x=e=>{const t=Math.round(e);return(Object.is(t,-0)?0:t).toLocaleString("en-US")},K=e=>`${(100*e).toFixed(1)}%`,ii={2:{zh:"罗湖口岸",en:"Luohu crossing"},4:{zh:"黄贝岭",en:"Huangbeiling"}},W4={park:[96,150,84],civic:[128,132,158],yard:[120,112,104]};function K4(e,t){const n=JSON.parse(e);if(!n.date||!Array.isArray(n.zones))return null;const r=s=>s.flatMap(([o,i,a])=>Array.from({length:a-i+1},(c,l)=>o*t+i+l));return{date:n.date,zones:[...n.zones.map(s=>({id:s.id,name:s.name,use:s.use,intensity:s.intensity,stage:s.stage,cellCount:s.cellCount,label:s.label,cells:r(s.runs)})),...(n.context??[]).map(s=>({id:s.id,name:s.name,use:s.kind,intensity:"standard",stage:"reference",cellCount:s.cellCount,label:s.label,cells:r(s.runs)}))],roads:n.roads??[]}}const H4={"site.sungang_freight":{zh:"笋岗货场",en:"Sungang freight yard"}},Eu=e=>H4[e.id]??e.name;function xu(e,t){const n=Yt(Eu(e));return t?.zh===n.zh&&t.en===n.en?void 0:n}function ae(e,t){if(ii[t])return Yt(ii[t]);const n=e.areas.find(r=>r.id===t)?.name;return n?Yt(n):P(E4,T(` ${t}`),"")}function At(e,t,n){const r=e.zones.find(a=>a.id===n);if(!r)return P(ku,T(` #${n}`),"");const s=t.tick.precedents??[],o=mh(e,r,s),i=r.name;return i.kind==="precedent"&&s.some(a=>a.id===i.precedent)?Yt(o):o}const ut=(e,t)=>e?.find(n=>n.id===t)?.name;function ia(e,t,n){const r=F4[t];if(t==="gate_locked"&&n?.gateNameZh!==void 0&&n.gateNameEn!==void 0&&n.openerNameZh!==void 0&&n.openerNameEn!==void 0)return{zh:`${n.gateNameZh}尚未开放：随${n.openerNameZh}开放`,en:`${n.gateNameEn} is locked: it opens with ${n.openerNameEn}`};if(n?.cell!==void 0){const s=X(e,n.cell),o=n.cell%e.grid.width,i=Math.floor(n.cell/e.grid.width),a=s?P(ae(e,s),T(` (${o},${i})`),""):T(`${o},${i}`);return n.landCover&&Ot[n.landCover]?P(a,P(r,Ot[n.landCover],": "),": "):P(a,r,": ")}return t==="structure_needs_forex"&&n?.need!==void 0&&n?.have!==void 0?P(r,T(`${x(n.need)} / ${x(n.have)} USD`)," · "):t==="power_import_cap"&&n?.max!==void 0&&n?.used!==void 0?P(r,T(`${x(n.used)} / ${x(n.max)} kW`)," · "):r}function G4(e,t){return ut(e.tick.events,t)??ut(e.tick.investors,t)??vu[t]}function aa(e,t,n,r){const o=t.tick.events.find(c=>c.id===n)?.card?.options.find(c=>c.id===r)?.name;if(o)return o;if(Ic[r])return Ic[r];const i=/^accept:zone:(\d+)$/.exec(r);if(i)return P(S4,At(e,t,Number(i[1])));const a=/^accept:premises:(\d+)$/.exec(r);if(a)return P(z4,ae(e,Number(a[1])))}function Rn(e,t,n,r){const s=e.sites.map(n);if(s.some(d=>d===void 0))return;const o=[...new Set(s)];if(!o.length)return;if(o.length===1)return{label:t,value:T(r(o[0]))};const i=new Map;for(const[d,u]of e.sites.entries()){const h=u.premises,p=i.get(h)??new Set;p.add(s[d]),i.set(h,p)}const a=["existing","new_factory"];if(o.length===2&&a.every(d=>(i.get(d)?.size??0)<=1)&&a.some(d=>i.get(d)?.size===1)){const d=a.filter(u=>i.get(u)?.size===1).map(u=>{const h=[...i.get(u)][0];return rt([T(r(h)),u==="existing"?m.inPremises:m.inNewFactory]," ")});return{label:t,value:rt(d," · ")}}const c=Math.min(...o),l=Math.max(...o);return{label:t,value:T(c===l?r(c):`${r(c)}–${r(l)}`)}}function V4(e,t,n){const r=fm(e,t,n.params,n.tick),s=[{label:m.offerJobs,value:T(x(r.jobs))},{label:m.powerNeed,value:T(`${x(r.powerKw)} kW`)}],o=[Rn(r,m.bedsNeeded,l=>l.bedsNeeded,x),Rn(r,m.perYearOutput,l=>l.perYear.output,R),Rn(r,m.cash,l=>l.fiscal?.cashThisQuarter,R),Rn(r,m.retained,l=>l.fiscal?.retainedTaxPerYear,R),Rn(r,m.newObligations,l=>l.fiscal?.newObligationsPerYear,R)];for(const l of o)l&&s.push(l);const i=new Map,a=new Map,c=new Map;for(const l of r.sites){const d=e.housing.find(g=>g.area===l.area),u=d?Math.max(0,d.beds.local+d.beds.rental-d.occupants.local-d.occupants.rental):0,h=ae(e,l.area),p=[h,Le(m.opensIn,String(l.opensInMonths)),l.powerFreeKw>=r.powerKw?m.powerEnough:m.powerShort,u>=l.bedsNeeded?m.bedsEnough:m.bedsShort];l.premises==="existing"&&l.premisesJobsFree!==void 0&&p.push(Le(m.premisesFree,x(l.premisesJobsFree))),i.set(l.option,rt(p," · ")),a.set(l.option,l.premises),c.set(l.option,h)}return{lines:s,notes:i,kinds:a,areas:c}}function Y4(e,t,n){const r=t.params,s=n.payload??{},o=[];if(n.card===cr&&o.push({label:m.principal,value:T(R(s.principal))},{label:m.rate,value:T(K(s.rate_month))},{label:m.grace,value:T(String(s.grace_months))},{label:m.term,value:T(String(s.term_months))}),n.card===Wo&&o.push({label:m.shortfall,value:T(R(s.shortfall))},{label:m.capacity,value:T(R(s.capacity))}),n.card===dn&&s.review){const i=s.review,a=rt([i.pass?m.pass:m.fail,...i.vetoed?[m.vetoed]:[]],", ");o.push({label:m.score,value:P(T(`${i.score.toFixed(2)} (`),P(a,T(")"),""),"")});for(const c of i.items){const l=c.indicator==="order_check"?`${x(c.value*100)}%`:c.indicator==="projects_completed"?c.value.toFixed(1):x(c.value);o.push({label:ms[c.indicator]??T(c.indicator),value:T(`${l} → ${c.score.toFixed(2)}`)})}}if(n.card===dn&&s.review&&!s.review.pass&&!s.review.lightweight){const i=r.review.fail_year,a=ea(e);o.push({label:m.provinceTrust,value:T(`−${r.review.standing_fail} → ${x(a)}`)},{label:hr.investor_rate,value:T(`×${i.investor_rate} → ${pe(n.raisedAt+i.months)}`)},{label:hr.grant,value:T(`×${i.grant} → ${pe(n.raisedAt+i.months)}`)}),Js(e,t).last&&o.push({label:m.warning,value:m.lastWarning})}if(n.card===Vd&&o.push({label:m.failedCount,value:T(x(s.failed))}),n.card===Gd&&o.push({label:m.scrutiny,value:T(x(s.scrutiny))}),s.report){const i=s.report;o.push({label:m.bar,value:T(K(i.bar))},{label:m.readyRoads,value:T(K(i.roads))},{label:m.readyLand,value:T(K(i.servicedLand))},{label:m.readyWaterPower,value:T(K(i.waterPower))},{label:m.forecast,value:T(String(i.forecastCards))})}return s.grantFactor!==void 0&&(o.push({label:m.grantFactor,value:T(String(s.grantFactor))},{label:m.recurring,value:T(R(s.recurring))}),s.warning&&o.push({label:m.warning,value:T(`${pe(s.warning.from)} → ${s.warning.factor}`)})),o}const Uc=(e,t)=>Le(e,`${t>=0?"+":"−"}${x(Math.abs(t))}`),bt=(e,t)=>({zh:`${e.zh}${t.zh}`,en:`${e.en}${t.en}`});function Z4(e,t,n,r,s=1){const o=r.params,i=o.events[e.id]??{},a=r.tick.fiscal,c=Mu;switch(t.kind){case"cost":return[Le(c.cost,R((i.cost??0)*s))];case"scrutiny":return[Uc(c.scrutiny,(i.scrutiny??0)*s)];case"standing":return[Uc(c.standing,(i.standing??0)*s)];case"commit_choice":{const l=a?.projects.find(u=>u.id===n);if(!l)return[];const d=o.projects?.[l.id]?.budget;return[bt(c.commits,l.name),...d!==void 0?[Le(c.cost,R(d))]:[]]}case"set_permit":return[bt(c.permit,oa[n]??T(n))];case"rush":return[c.rush];case"sweep":return[Le(c.cost,R(o.sweep.cash_cost)),Le(c.sweepHides,x(o.sweep.campaign_months)),c.sweepMood];case"contract_team":case"crew_arrival":{const l=a?.teams.find(d=>d.id===t.team);return[bt(c.team,l?.name??T(t.team))]}case"cofinance":{if(t.structure!==void 0)return[bt(c.cofinance,bn[t.structure]??T(t.structure))];const l=a?.projects.find(d=>d.id===t.template);return[bt(c.cofinance,l?.name??T(t.template))]}case"offer":{if(!t.terms)return[c.offer];const l=[];return i.tax_holiday_months&&l.push(P(T(String(i.tax_holiday_months)),c.months," ")),i.land_fee_factor!==void 0&&l.push(P(c.landFee,T(`×${i.land_fee_factor}`)," ")),[l.length?P(c.offerTerms,rt(l," · "),": "):c.offerTerms]}case"offer_loan":return[c.loan];case"sez_open":return[c.sezOpen];case"set_regime":return[c.regime];case"unlock":{const l=(r.tick.gates??[]).filter(u=>u.requires===t.key),d=l.length?[bt(c.opens,{zh:l.map(u=>u.name.zh).join("、"),en:l.map(u=>u.name.en).join(", ")})]:[];return t.key.startsWith("investors.")?[c.unlockInvestment,...d]:d.length?d:[c.unlock]}case"first_wave":return[c.firstWave];case"orders":return[Le(c.orders,`×${i.factor??1}`)];case"veto":return[c.veto];case"end_run":return[c.endRun];case"readiness_check":case"budget_report":return[c.report];case"modifier":{const l=i[t.factor??t.target]??1,d=i[t.months??"months"]??0,u=hr[t.target]??T(t.target);return[{zh:`${u.zh} ×${l}${c.monthsFor.zh}${d}${c.months.zh}`,en:`${u.en} ×${l}${c.monthsFor.en} ${d} ${c.months.en}`}]}case"modifier_shift":{const l=i[t.months??"months"]??0,d=r.tick.events.find(h=>h.id===t.source)?.name??T(t.source),u=l<0?c.sooner:c.later;return[{zh:`${d.zh}${c.effectsOf.zh}${u.zh}${Math.abs(l)}${c.months.zh}`,en:`${d.en}${c.effectsOf.en} ${u.en} ${Math.abs(l)} ${c.months.en}`}]}case"credit_draw":return[Le(c.credit,R(i.credit??0))];case"set_aside":{const l=r.tick.landmarks?.find(d=>d.id===t.site);return[bt(c.setAside,l?.name??T(t.site))]}case"order_structure":{const l=t.structure==="power_station"||t.structure==="power_substation"?o.works?.structures[t.structure]?.yuan:void 0;return[bt(c.ordersStructure,bn[t.structure]??T(t.structure)),...l!==void 0?[Le(c.cost,R(l))]:[]]}case"buy_power":return[Le(c.buyPower,`${x(i.kw??0)} kW`)];default:return t}}function J4(e,t,n,r=1){const s={};for(const o of e.card?.options??[]){const i=e.onAnswer.filter(a=>a.option===void 0||a.option===o.id).flatMap(a=>Z4(e,a,o.id,t,r));s[o.id]=i.length?i:[Mu.noEffect]}return s}function Q4(e,t,n,r=1,s=[n.id]){const o=t.tick.events.find(h=>h.id===n.card),i=o?J4(o,t,e,r):{},a=n.payload?.offer?V4(e,n,t):void 0,c=n.card===$t?n.payload?.offer:void 0,l=c?.archetype?ut(t.tick.investors,c.archetype):void 0,d=c?.archetype?[{label:m.shortcutFrom,value:rt([l??T(c.archetype),Le(m.offerJobs,x(c.jobs??0))]," · ")}]:[],u=h=>{if(n.card!=="event.sez_established")return;const p=t.params.sez?.priorities?.[h];if(!p)return;const g=Object.values(p).reduce((_,$)=>_+$,0);if(!g)return;const w=Object.entries(p).filter(([,_])=>_>0).map(([_,$])=>P(ut(t.tick.investors,_)??T(_),T(`${Math.round(100*$/g)}%`)," "));return P(m.firstWaveMix,rt(w," · "),": ")};return{id:n.id,card:n.card,title:G4(t,n.card)??T(n.card),interrupting:n.interrupting,ids:s,count:r,...n.raisedAt!==void 0?{raised:pe(n.raisedAt)}:{},...n.expires!==void 0?{expires:pe(n.expires)}:{},...o?.description?{description:o.description}:{},options:n.options.map(h=>{const p=a?.notes.get(h)??u(h),g=a?.kinds.get(h),w=a?.areas.get(h);return{id:h,label:aa(e,t,n.card,h)??T(h),badges:i[h]??[],...p?{note:p}:{},...g?{siteKind:g}:{},...w?{siteArea:w}:{}}}),lines:[...a?.lines??[],...d,...Y4(e,t,n)]}}function ai(e,t){const n=[...e.pendingCards].sort((s,o)=>Number(o.interrupting)-Number(s.interrupting)),r=new Map;for(const s of n){const o=t.tick.events.find(l=>l.id===s.card),a=!s.interrupting&&o?.family==="emergent"?`emergent:${s.card}`:`card:${s.id}`,c=r.get(a);c?c.push(s):r.set(a,[s])}return[...r.values()].map(([s,...o])=>Q4(e,t,s,o.length+1,[s.id,...o.map(i=>i.id)]))}const Tu=(e,t)=>e.history.gdp.length?Ve(e.history.gdp.slice(-3)):3*bd(e,t.params),X4=e=>Ve(e.pops.map(t=>t.registration==="nonlocal"?t.present:0)),Wc=(e,t)=>[{label:m.residents,value:Ve(e.pops.map(n=>n.stayedSixMonths))},{label:m.presentNonlocal,value:X4(e)},{label:m.firmJobs,value:Ve(e.firms.map(n=>n.posted))},{label:m.gdpQuarter,value:Math.round(Tu(e,t)),money:!0},{label:m.moneyForProjects,value:Math.round(Ge(e,t.params)),money:!0},{label:m.scrutiny,value:Math.round(e.climate.scrutiny)}];function Ke(e,t,n){const r=(t.tick.gates??[]).find(s=>s.gate===n);if(!(!r||e.events.unlocked.includes(r.requires)))return{zh:`${m.opensWith.zh}${r.opener.name.zh}`,en:`${m.opensWith.en}${r.opener.name.en}`}}function e0(e,t,n){const r=new Set(e.events.fired.slice(n?n.events.fired.length:0).map(d=>d.id)),s=new Set(["news.1979q1.office_note"]),o=t.tick.events.filter(d=>d.family==="news"&&d.news&&r.has(d.id)&&!s.has(d.id)),i=o.filter(d=>d.news.tone==="opening"),a=o.filter(d=>d.news.tone!=="opening"),c=[...i.map(d=>({id:d.id,desk:d.news.desk,name:d.name,...d.text?{text:d.text}:{},letter:!0})),...a.slice(0,1).map(d=>({id:d.id,desk:d.news.desk,name:d.name,...d.text?{text:d.text}:{},letter:!1})),...a.slice(1,3).map(d=>({id:d.id,desk:d.news.desk,name:d.name,letter:!1}))],l=[];for(const d of c){const u=l.find(h=>h.desk===d.desk);u?u.items.push(d):l.push({desk:d.desk,items:[d]})}return l}function t0(e,t){return(e.events.modifiers??[]).filter(n=>xs(e,n)).map(n=>({target:hr[n.target]??T(n.target),factor:n.factor,quartersLeft:Math.ceil((n.until-e.date+1)/3),source:t.tick.events.find(r=>r.id===n.source)?.name??vu[n.source]??T(n.source)}))}function n0(e,t,n){const r=Wc(e,t),s=n?Wc(n,t):void 0;return{when:pe(e.date),turn:e.turn+1,rows:r.map((o,i)=>s?{...o,delta:o.value-s[i].value}:o)}}const Xt=(e,t)=>e==="order_check"?K(t):e==="projects_completed"?t.toFixed(1):e==="exports_usd"||e==="forex_earned_usd"?`$${x(t)}`:x(t);function r0(e,t,n,r){const s=n.tick.targets??[],o=typeof e.index=="number"&&s[e.index]?e.index:t,i=s[o],a=Array.isArray(e.items)?e.items:[],c=[];for(const p of a){if(!p||typeof p.indicator!="string"||typeof p.value!="number"||!Number.isFinite(p.value))continue;const g=i?.indicators.find(v=>v.indicator===p.indicator),w=g?.target,_=p.indicator==="order_check"||g!==void 0&&g.target<g.floor;if(!(typeof p.score=="number"&&Number.isFinite(p.score)?p.score<1-1e-9:w!==void 0&&(_?p.value>w:p.value<w)))continue;const k=Xt(p.indicator,p.value);if(w===void 0||!Number.isFinite(w)){c.push({indicator:p.indicator,label:ms[p.indicator]??T(p.indicator),actualValue:p.value,actual:k});continue}const S=Math.max(0,_?p.value-w:w-p.value),y=_&&p.indicator==="order_check"?{zh:`${m.overBy.zh} ${(100*S).toFixed(1)} ${m.points.zh}`,en:`${m.overBy.en} ${(100*S).toFixed(1)} ${m.points.en}`}:_?{zh:`${m.overBy.zh} ${Xt(p.indicator,S)}`,en:`${m.overBy.en} ${Xt(p.indicator,S)}`}:{zh:`${m.shortfall.zh} ${Xt(p.indicator,S)}`,en:`${m.shortfall.en} ${Xt(p.indicator,S)}`};c.push({indicator:p.indicator,label:ms[p.indicator]??T(p.indicator),actualValue:p.value,actual:k,targetValue:w,target:Xt(p.indicator,w),gap:y})}const l=e.vetoed,d=typeof l=="string"&&l.trim()?l:l===!0?"other":void 0,u=d?{code:d,label:T4[d]??m.vetoReasonOther}:void 0,h=typeof e.date=="number"&&Number.isFinite(e.date)?e.date:r;return{date:h,at:pe(h),score:typeof e.score=="number"&&Number.isFinite(e.score)?e.score:0,passMark:n.params.review?.pass_mark??0,...u?{veto:u}:{},missed:c,detailMissing:a.length===0}}function s0(e,t,n){const s=(Array.isArray(e.reviews?.held)?e.reviews.held:[]).map((a,c)=>({record:a,position:c})),o=n&&Array.isArray(n.reviews?.held)?n.reviews.held.length:void 0;let i;if(o!==void 0)i=s.slice(o);else{const a=s[s.length-1];i=a&&a.record&&e.date>=a.record.date&&e.date-a.record.date<=1?[a]:[]}return i.filter(({record:a})=>a&&a.pass===!1).map(({record:a,position:c})=>r0(a,c,t,e.date))}function o0(e,t){const n=id(e,t.params);return{recurring:n.recurring,projects:n.projects,forexUsd:n.importAccessUSD,borrowing:n.borrowingCapacity,balances:{...e.fiscal.balances},obligations:Object.entries(n.obligationsByKind).map(([r,s])=>({label:Su[r]??T(r),value:s})),loans:n.loans.map(r=>({id:r.id,kind:M4[r.kind]??T(r.kind),outstanding:r.outstanding,next:r.schedule.filter(s=>s.date>=e.date).slice(0,4).map(s=>({at:pe(s.date),principal:s.principal,interest:s.interest}))})),regime:ut(t.tick.fiscal?.regimes,e.fiscal.regime)??T(e.fiscal.regime)}}function ju(e,t){const n=e.areas.find(o=>o.id===t);if(!n)return;const r=e.pops.filter(o=>o.area===t),s=e.housing.find(o=>o.area===t);return{name:Yt(n.name),access:n.access,pops:r.map(o=>({label:x4[o.kind]??T(o.kind),size:o.size,present:o.present})),housing:s?{beds:s.beds,occupants:s.occupants,crowding:s.crowding,rent:s.rent}:void 0,jobs:e.labour.jobs.filter(o=>o.area===t).map(o=>({label:$u[o.sector]??T(o.sector),jobs:o.jobs,filled:o.filled})),utilities:n.utilities,facilities:n.facilities,illegalFloorShare:n.illegalFloorShare,roadKm:n.roadKm,firms:e.firms.filter(o=>o.area===t).length}}function i0(e,t){return e>0?1-Math.pow(1-eu(e,t.params),12)<.25?"medium":"high":"low"}const a0="mandate.met",c0="event.sez_established";function l0(e,t){const n=e.sez.priority?aa(e,t,c0,e.sez.priority):void 0;return{...n?{priority:n}:{},met:e.events.unlocked.includes(a0)}}const Kc=(e,t,n)=>[...e.leadership.leaders,...e.leadership.bench,...t.init.leaders].find(r=>r.id===n)?.name??T(n);function Js(e,t){const n=t.params.review,r=ea(e);return{trust:r,pass:n.standing_pass,fail:n.standing_fail,last:r-n.standing_fail<=n.recall_at}}const Qn="project.village_upgrade",Cu=(e,t,n)=>Math.min(t.params.projects[Qn]?.m2_max??0,Ti(e,n));function d0(e,t,n){const r=Cu(e,t,n);return{all:Ti(e,n),m2:r,cost:Ou(t,Qn,0,r).yuan,enough:r>=(t.params.projects[Qn]?.m2_min??1/0),live:e.fiscal.projects.find(s=>s.template===Qn&&s.area===n&&fe(s))}}function u0(e,t){return{mandate:l0(e,t),leaders:e.leadership.leaders.map(n=>({id:n.id,name:n.name,role:O4[n.role]??T(n.role),traits:n.traits.map(r=>A4[r]??T(r)),rapport:n.rapport,standing:n.standing,risk:N4[i0(n.disciplineRisk,t)],shortcuts:e.leadership.entangled.filter(r=>r.leader===n.id).length})),falls:e.falls.map(n=>({at:pe(n.date),leader:Kc(e,t,n.leader),replacedBy:Kc(e,t,n.replacedBy)}))}}function Nt(e,t){const n=t.tick.targets?.[e.reviews.held.length],r=n?Xd(e,t.params,n):void 0;return{next:n&&r?{lightweight:n.lightweight,score:r.score,items:n.indicators.map((s,o)=>({label:ms[s.indicator]??T(s.indicator),indicator:s.indicator,floor:s.floor,target:s.target,weight:s.weight,value:r.items[o].value,score:r.items[o].score,share:s.indicator==="order_check"}))}:void 0,held:e.reviews.held.map(s=>({at:pe(s.date),score:s.score,pass:s.pass,vetoed:s.vetoed})),indicatorNow:s=>Qd(e,t.params,s)}}function f0(e,t){return e.ended?.reason==="visit"?Hd(e,t.params,t.tick.fiscal):void 0}function h0(e,t){return e.fiscal.projects.filter(fe).map(n=>({id:n.id,name:ut(t.tick.fiscal?.projects,n.template)??T(n.template),where:n.zone!==void 0?At(e,t,n.zone):ae(e,n.area),stage:R4[n.stage]??T(n.stage),waiting:n.waiting?Ht[n.waiting]:void 0,progress:n.workTotal?n.workDone/n.workTotal:0,budget:n.budget,spent:n.spent,priority:n.priority}))}function p0(e,t){return(t.tick.fiscal?.teams??[]).filter(n=>!n.eventOnly&&n.modes.includes("pool")).map(n=>({id:n.id,name:n.name,live:e.fiscal.contracts.some(r=>r.team===n.id&&od(e,r)),costPerMonth:t.params.teams[n.id]?.cost_per_month??0,crew:t.params.teams[n.id]?.crew??0}))}function Ou(e,t,n=0,r=0){const s=e.params.projects[t];return s?{yuan:s.budget??(s.budget_per_m2!==void 0?s.budget_per_m2*r:(s.budget_per_cell??0)*n),forexUsd:s.forex_usd??0}:{yuan:0,forexUsd:0}}function ca(e,t){const n=new Map;let r=e.nextZoneId;return t.forEach((s,o)=>{s.type==="create_zone"&&n.set(o,r++)}),n}function m0(e,t,n){const r=new Set(t.flatMap(s=>s.type==="create_zone"?q(s.runs,e.grid):[]));return rh(e,mt(q(n,e.grid).filter(s=>!r.has(s)),e.grid.width))}function g0(e,t,n,r,s,o){const[i,a]=[Math.max(0,Math.min(n,s)),Math.min(e.grid.width-1,Math.max(n,s))],[c,l]=[Math.max(0,Math.min(r,o)),Math.min(e.grid.height-1,Math.max(r,o))];if(i>a||c>l)return[];const d=[];for(let u=c;u<=l;u++)d.push([u,i,a]);return m0(e,t,d)}function la(e,t,n,r){const s=n[r];switch(s.type){case"set_enforcement":return P(m.enforcement,si[s.level]??T(s.level),": ");case"set_import_quota":return P(m.importQuota,fr[s.level]??T(s.level),": ");case"set_permit_regime":return P(m.permits,oa[s.regime]??T(s.regime),": ");case"create_zone":{const o=s.runs.reduce((c,[,l,d])=>c+d-l+1,0),i=s.template?ut(t.tick.precedents,s.template):void 0,a=i?Yt(i):void 0;return P(P(Vt[s.use]??T(s.use),a??T(`#${ca(e,n).get(r)}`)," "," "),{zh:`（${o}${m.cells.zh}）`,en:` (${o} ${m.cells.en})`},"")}case"remove_zone":return P(m.removeZone,At(e,t,s.zone),": ");case"commit_project":{const o=ut(t.tick.fiscal?.projects,s.template)??T(s.template),i=s.zone!==void 0?At(e,t,s.zone):ae(e,s.area??0);return P(P(m.commit,o,": "),i," · ")}case"cancel_project":return P(m.cancel,T(` #${s.project}`),"");case"contract_team":return P(m.contract,ut(t.tick.fiscal?.teams,s.team)??T(s.team),": ");case"set_project_priority":return P(P(m.priority,T(` #${s.project}`),""),Pc[s.priority]??T(s.priority),": ");case"edit_zone":return P(m.zones,Jr(e,t,s.zone),": ");case"rename_zone":return P(m.zones,Jr(e,t,s.zone),": ");case"commit_works":{const o=s.cells?q(s.cells,e.grid).length:void 0,i=Jr(e,t,s.zone);return P(P(yn.service,i,": "),o===void 0?T(""):{zh:`（${o}${m.cells.zh}）`,en:` (${o} ${m.cells.en})`},"")}case"build_road":{const[o,i]=s.path[0]??[0,0],[a,c]=s.path[s.path.length-1]??[0,0];return P(yn.road,T(`${o},${i} → ${a},${c}`),": ")}case"place_structure":{const o=s.kind==="facility"&&s.facility?Zs[s.facility]??T(s.facility):bn[s.kind]??T(s.kind);return P(o,P(ae(e,X(e,s.cell[1]*e.grid.width+s.cell[0])),T(` · ${s.cell[0]},${s.cell[1]}`),""),": ")}case"cancel_works":return P(m.cancel,P(Ln(e,s.order),T(s.cells?` (${q(s.cells,e.grid).length})`:""),""),": ");case"set_works_paused":return P(s.paused?m.pause:m.resume,Ln(e,s.order),": ");case"set_works_priority":return P(P(m.priority,Ln(e,s.order)," "," · "),Pc[s.priority]??T(s.priority),": ");case"set_works_crews":return P(P(m.crews,Ln(e,s.order)," "," · "),T(String(s.crews)),": ");case"set_works_pace":return P(P(m.pace,Ln(e,s.order)," "," · "),oi[s.pace]??T(s.pace),": ");case"buy_power":return P(m.buyPower,T(`${x(s.kw)} kW`)," "," ");case"repay_loans":return P(m.repayLoan,T(R(s.amount)),": ");case"draw_credit":return P(m.drawCredit,T(R(s.amount)),": ");default:return T(s.type)}}const w0=["areas","land_use","plan_1984","stages","network","utilities","held","demand","occupancy","illegal","service_gap","buildable","land_cover"];function _0(e){const t=Math.max(0,Math.min(1,e));return[Math.round(240-40*t),Math.round(220-180*t),Math.round(120-90*t),170]}const Er={industrial:[126,82,160,210],residential:[214,192,148,210],commercial:[54,96,160,210],reserve:[120,160,110,200],park:[64,132,72,220]},y0=[255,236,120,60],b0=[200,150,80,60],Au={water:[70,120,190,200],tidal_flat:[140,170,190,200],pond:[90,170,190,210],hill:[110,120,90,190],village:[170,80,60,220],town:[120,60,70,220],upland:[170,160,90,180],lowland_farm:[190,210,120,170],transport_yard:[120,112,104,210]};function v0(e,t,n){const r=e.areas.find(s=>s.id===n);return r?t==="illegal"?r.illegalFloorShare:t==="occupancy"?Math.min(1,(e.housing.find(s=>s.area===n)?.crowding??0)/1.5):t==="service_gap"?r.serviceGap:0:0}function k0(e,t,n){const{width:r,height:s}=e.grid,o=new Uint8ClampedArray(r*s*4),i=(a,c)=>{for(const l of a)o.set(c,l*4)};if(n==="areas")for(const a of e.areas)i(a.cells,a.access==="playable"?y0:b0);else if(n==="land_use")for(const a of e.zones)i(q(a.runs,e.grid),Er[a.use]??[255,255,255,180]);else if(n!=="plan_1984")if(n==="land_cover"){const a=t.tick.landcover;if(a)for(let c=0;c<a.classOf.length;c++){const l=Ae(a,c);l&&o.set(Au[l],c*4)}}else if(n==="buildable")i(t.tick.buildable?.cells??[],[150,190,120,110]),i(q(e.servicedLand,e.grid),[60,200,120,220]);else if(n==="stages"||n==="network"||n==="utilities"||n==="held"||n==="demand"){const a=Fe(e,t),c=[...a.zoneAt.keys()];if(n==="stages"){i(c,gs.zoned);for(const l of e.cellWorks)o.set($0(l),l.cell*4);i(a.served,gs.serviced)}else if(n==="network"){i(c,z0);for(const[l,d]of a.spatial.frontage)o.set(j0(d.depth,t.startNetwork.maxFrontageDepth),l*4);i(a.spatial.roads.component.keys(),S0)}else if(n==="utilities"){for(const l of a.developable.values())i(l,Hc);for(const[l,d]of a.shares)o.set(Gc(Math.min(d.power,d.water)),l*4);for(const l of e.structures)o.set(l.kind==="power_source"||l.kind==="power_substation"?M0:l.kind==="power_station"?T0:l.kind==="water_source"?E0:x0,l.cell*4)}else if(n==="held")for(const l of c)o.set(C0[Xs(e,t,l).rung],l*4);else for(const[l,d]of a.zoneAt){const u=d.use==="industrial"?a.cue.i:d.use==="commercial"?a.cue.c:d.use==="residential"?a.cue.r:void 0;o.set(u?Gc(u.level):Hc,l*4)}}else for(const a of e.areas)a.access==="playable"&&i(a.cells,_0(v0(e,n,a.id)));return o}const gs={zoned:[210,210,210,90],planned:[120,160,255,160],serviced:[60,200,120,220]};function $0(e){if(e.stage==="serviced")return gs.serviced;if(e.stage==="planned")return gs.planned;const t=e.workDone/Math.max(1,e.workTotal);return[Math.round(120-60*t),Math.round(160+40*t),Math.round(255-135*t),200]}const S0=[24,40,56,245],z0=[190,20,30,225],Hc=[40,70,90,160],M0=[255,220,60,255],E0=[80,170,255,255],x0=[200,120,255,255],T0=[255,150,60,255];function j0(e,t){const n=t>1?(e-1)/(t-1):0;return[Math.round(30+110*n),Math.round(110+110*n),Math.round(210+45*n),230]}function Gc(e){const t=Math.max(0,Math.min(1,e));return[Math.round(230-170*t),Math.round(70+140*t),70,225]}const C0={unbuildable:[70,55,50,210],unzoned:[0,0,0,0],not_queued:[150,150,150,200],waiting:[220,30,40,230],no_frontage:[190,0,150,230],servicing:[30,80,220,225],utility:[255,130,0,235],low_demand:[150,80,220,225],building:[0,150,170,225],active:[0,150,70,225]};function Nu(e,t){for(const n of e.areas){let r=0,s=n.cells.length-1;for(;r<=s;){const o=r+s>>1,i=n.cells[o];if(i===t)return n.id;i<t?r=o+1:s=o-1}}return 0}function Ru(e){let t=1/0,n=1/0,r=-1/0,s=-1/0;for(const o of e.areas)for(const i of o.cells){const a=i%e.grid.width,c=Math.floor(i/e.grid.width);a<t&&(t=a),a>r&&(r=a),c<n&&(n=c),c>s&&(s=c)}return[t,n,r,s]}function O0(e,t=10){let n=1/0,r=1/0,s=-1/0,o=-1/0;for(const i of e.areas)if(i.access==="playable")for(const a of i.cells){const c=a%e.grid.width,l=Math.floor(a/e.grid.width);c<n&&(n=c),c>s&&(s=c),l<r&&(r=l),l>o&&(o=l)}return Number.isFinite(n)?[n-t,r-t,s+t,o+t]:Ru(e)}function A0(e,t,n=6){const r=e.areas.find(c=>c.id===t);if(!r||!r.cells.length)return;let s=1/0,o=1/0,i=-1/0,a=-1/0;for(const c of r.cells){const l=c%e.grid.width,d=Math.floor(c/e.grid.width);l<s&&(s=l),l>i&&(i=l),d<o&&(o=d),d>a&&(a=d)}return[s-n,o-n,i+n,a+n]}function Qs(e,t,n){const r=dr(e,t.params,t.tick.buildable),s=t.params.readiness.first_wave,o=Math.min(s.max_cards,Math.max(s.min_cards,3));let i=0;for(let d=0;d<=1;d+=.01)if(us(d,t.params)>=o){i=d;break}const a=n?dr(n,t.params,t.tick.buildable):void 0,c=a?{bar:r.bar-a.bar,roads:r.roads-a.roads,servicedLand:r.servicedLand-a.servicedLand,waterPower:r.waterPower-a.waterPower}:void 0,l=n?e.firms.filter(d=>d.opens!==void 0&&d.opens>n.date&&d.opens<=e.date).length:0;return{bar:r.bar,roads:r.roads,servicedLand:r.servicedLand,waterPower:r.waterPower,weakest:r.weakest,forecast:us(r.bar,t.params),targetCards:o,targetBar:i,...c?{delta:c}:{},newFirms:l}}const N0=1e4,R0=1/3,Lu=e=>e==="industrial"||e==="commercial"||e==="residential",Zt=(e,t)=>e.opens!==void 0&&t>=e.opens;function L0(e,t){let n=0,r=e.length-1;for(;n<=r;){const s=n+r>>1,o=e[s];if(o===t)return!0;o<t?n=s+1:r=s-1}return!1}const da=e=>({network:e.startNetwork,...e.tick.buildable?{buildable:e.tick.buildable}:{}}),Iu=e=>xl.includes(e.archetype)||e.builder==="village_household";function Jr(e,t,n){return e.zones.some(r=>r.id===n)?At(e,t,n):P(m.newZone,T(` #${n}`),"","")}function Ln(e,t){const n=e.worksOrders.find(r=>r.id===t);return P(n?yn[n.kind]??T(n.kind):yn.service,T(` #${t}`),"","")}const en=(e,t,n)=>({level:e,low:e<R0,inputs:[{label:t[0],level:t[1]},{label:n[0],level:n[1]}]}),In=e=>Math.max(0,Math.min(1,Number.isFinite(e)?e:0));function Pu(e){const t=new Set(e.areas.filter(o=>o.access==="playable").map(o=>o.id)),n=new Map;let r=0,s=0;for(const o of e.housing){if(!t.has(o.area))continue;const i=(o.occupants.rental+o.turnedAway)/Math.max(1,o.beds.rental);n.set(o.area,i),r=Math.max(r,i),s+=o.turnedAway}return{max:r,byArea:n,turnedAway:s}}function ua(e,t){const n=t.params,r=n.growth;if(!r)return{i:en(0,[Ee.industrialDemand,0],[Ee.headroom,0]),c:en(0,[Ee.spending,0],[Ee.shopPosts,0]),r:en(0,[Ee.crowding,0],[Ee.turnedAway,0])};const s=r.industrial,o=s.regime_factor[e.fiscal.regime]??s.regime_factor.default,i=zi(n,s.archetype,s.ownership,s.firm_jobs),a=In((s.floor_m2_per_month*n.industry.order_index*Ei(e)*o+e.growth.carry)/Math.max(1,i.floorM2)),c=da(t),l=e.zones.filter(k=>k.use==="industrial");let d=0;if(l.length)for(const k of l)d=Math.max(d,Do(e,k.area,i.powerKw,i.waterM3Day,Us(e,c,()=>!0,{zone:k.id,kw:i.powerKw,m3:i.waterM3Day})));else for(const k of e.areas)k.access==="playable"&&(d=Math.max(d,Do(e,k.id,i.powerKw,i.waterM3Day)));const u=In(d/Math.max(1e-9,s.min_utility_share));let h=0;for(const k of Ui(e,n).values())h+=k;const p=h*r.services.formal_share,g=e.labour.servicePosts.reduce((k,S)=>k+S.formal,0),w=p>0?In((p-g)/p):0,_=Pu(e),$=In(_.max/(2*r.residential.min_crowding)),b=_.turnedAway>0?2/3:0;return{i:en(Math.min(a,u),[Ee.industrialDemand,a],[Ee.headroom,u]),c:en(w,[Ee.spending,p>0?1:0],[Ee.shopPosts,p>0?In(g/p):0]),r:en(Math.max($,b),[Ee.crowding,$],[Ee.turnedAway,b])}}const Vc=new WeakMap;function I0(e,t,n){const r=new Map,s={power:new Map,water:new Map},o=new Map;for(const u of e.firms)if(Zt(u,e.date)){const h=o.get(u.area)??{power:0,water:0};o.set(u.area,{power:h.power+u.powerKw,water:h.water+u.waterM3Day})}const i=new Map;for(const u of e.zones){const h=n.get(u.id)??[];if(!h.length)continue;let p=0,g=0;for(const _ of e.firms)_.zone===u.id&&Zt(_,e.date)&&(p+=_.powerKw,g+=_.waterM3Day);const w=_e(Math.ceil(p),h.map(()=>1));h.forEach((_,$)=>{w[$]>0&&(s.power.set(_,w[$]),i.set(_,u.area))})}const a=[...s.power.keys()].sort((u,h)=>u-h);if(!a.length)return r;const c=e.structures.some(u=>Ii.power.includes(u.kind))?ot(e,t.startNetwork,{demand:s}).supply:void 0,l=new Map;for(const u of a){const h=i.get(u),p=Math.min(s.power.get(u)??0,c?.power.get(u)??0);l.set(h,{power:(l.get(h)?.power??0)+p})}const d=Ol(Cl(e,new Map([...o].map(([u,h])=>[u,h.power])),l),br(e).total);for(const u of a){const h=e.areas.find(_=>_.id===i.get(u)),p=o.get(h?.id??-1)?.power??0,g=s.power.get(u)??0,w=p>0?Math.max(0,h?.utilities.powerCap??0)/p:1;r.set(u,{power:g>0?Math.min(1,w+(c?.power.get(u)??0)/g)*d:1,water:1})}return r}function fa(e,t){const n=br(e),r=$i(e),s=e.firms.reduce(($,b)=>$+b.powerKw,0),o=da(t),i=Us(e,o,$=>Zt($,e.date)),c=[...Mi(e,i)].filter(([,$])=>$<1).map(([$])=>$).sort(($,b)=>$-b),l=t.params.fiscal.power_import,d=new Map;for(const $ of e.firms)Zt($,e.date)&&d.set($.area,(d.get($.area)??0)+$.powerKw);const u=Si(e,d,i),h=e.areas.filter($=>$.access==="playable").map($=>({id:$.id,need:d.get($.id)??0,local:$.utilities.powerCap,delivered:i.get($.id)?.power??0,share:u.get($.id)??1})),p=t.params.works,g=p?.structures.power_station.build_months??0,w=p?.structures.power_station.units??0,_=e.worksOrders.filter($=>J($)&&$.placement?.kind==="power_station").map($=>{const b=Math.max(0,$.unitsTotal-$.unitsDone),k=g>0?w/g:0;return{id:$.id,area:X(e,$.placement.cell),done:$.unitsDone,total:$.unitsTotal,monthsLeft:k>0?Math.ceil(b/k):void 0}});return{...n,onOrder:r.pending,sited:s,spare:Math.max(0,n.total-s),unmet:c,areas:h,stationsBuilding:_,room:Math.max(0,l.max_kw-r.arrived-r.pending),step:Math.min(500,Math.max(0,l.max_kw-r.arrived-r.pending))}}function P0(e,t){const n=dd(t.params,t.tick.network,t.tick.gateways);if(!n)return;const r=Ds(e,n),s=e.grid.width,o=d=>dt(e.history.freightUnmet?.[d]??[]),i=n.gateways.map(d=>({id:d.id,name:d.name,capacity:d.capacity,unmet:{in:o(`${d.id}:in`),out:o(`${d.id}:out`)}})),a=n.gateways.find(d=>d.faces==="hong_kong"&&d.mode==="rail"),c=[...new Set(e.firms.filter(d=>Zt(d,e.date)&&Fs(d,n.freight)).map(d=>d.area))].sort((d,u)=>d-u),l=a?c.map(d=>{const u=r.path(d,a);return{area:d,capacity:u.capacity,...u.weakest!==void 0?{weakest:[u.weakest%s,Math.floor(u.weakest/s)]}:{}}}):[];return{gateways:i,areas:l,hk:a?.name}}function Fe(e,t){const n=Vc.get(e);if(n)return n;const r=ot(e,t.startNetwork),s=Bi(e,da(t)),o=new Map;for(const h of e.zones)for(const p of q(h.runs,e.grid))o.has(p)||o.set(p,h);const i=new Map;for(const h of e.fiscal.projects)if(h.cells&&fe(h))for(const p of q(h.cells,e.grid))i.set(p,h);const a=new Set;for(const h of e.blocks)for(const p of h.cohorts)p.zone!==void 0&&p.stage==="under_construction"&&a.add(p.zone);for(const h of e.firms)h.zone!==void 0&&!Zt(h,e.date)&&a.add(h.zone);const c=new Map(e.structures.map(h=>[h.cell,h])),l=new Map;for(const h of e.worksOrders)J(h)&&h.placement&&l.set(h.placement.cell,h);const d=new Set;for(const h of e.worksOrders)if(J(h)&&h.path)for(const p of h.path)d.add(p.cell);const u={spatial:r,developable:s,served:new Set(q(e.servicedLand,e.grid)),zoneAt:o,works:new Map(e.cellWorks.map(h=>[h.cell,h])),orders:new Map(e.worksOrders.map(h=>[h.id,h])),queuedRoadCells:d,siteAt:i,structureAt:c,buildingStructureAt:l,shares:I0(e,t,s),cue:ua(e,t),building:a,crowding:Pu(e).byArea};return Vc.set(e,u),u}const qu=(e,t)=>!e.tick.buildable||L0(e.tick.buildable.cells,t);function Xs(e,t,n){const r=Fe(e,t);if(!qu(t,n)){const g=t.tick.landcover?Ae(t.tick.landcover,n):void 0;return g?{rung:"unbuildable",why:Ot[g]}:{rung:"unbuildable"}}if(r.structureAt.get(n))return{rung:"active"};const s=r.buildingStructureAt.get(n);if(s)return s.waiting?{rung:"waiting",why:Ht[s.waiting]??T(s.waiting)}:{rung:"building"};const o=r.zoneAt.get(n);if(!o)return{rung:"unzoned"};if(!Lu(o.use))return{rung:"active"};if(r.spatial.roads.component.has(n)||r.queuedRoadCells.has(n))return{rung:"active"};const i=r.served.has(n),a=r.works.get(n),c=a?.order!==void 0?r.orders.get(a.order):void 0,l=c!==void 0&&J(c)?c:void 0,d=r.siteAt.get(n);if(!i&&!l&&!d)return{rung:"not_queued"};if(!i){if(l?.waiting)return{rung:"waiting",why:Ht[l.waiting]??T(l.waiting)};if(d?.waiting)return{rung:"waiting",why:Ht[d.waiting]??T(d.waiting)}}if(!r.spatial.frontage.has(n))return{rung:"no_frontage"};if(!i)return{rung:"servicing"};const u=r.shares.get(n);if(u&&Math.min(u.power,u.water)<1)return{rung:"utility"};const h=t.params.growth;if((h?hd(e,o,r.developable.get(o.id)?.length??0,h):0)>0){const g=o.use==="industrial"?r.cue.i:o.use==="commercial"?r.cue.c:r.cue.r;if(g.low)return{rung:"low_demand",why:g.inputs[0].level<=g.inputs[1].level?g.inputs[0].label:g.inputs[1].label};if(o.use==="residential"&&h&&(r.crowding.get(o.area)??0)<h.residential.min_crowding)return{rung:"low_demand",why:Ee.crowding}}return r.building.has(o.id)?{rung:"building"}:{rung:"active"}}function ha(e){const t=L4[e.rung];return e.why?P(t,e.why,": "):t}const Du=["utility","no_frontage","waiting","not_queued","servicing","low_demand","building"];function q0(e,t){const n=new Map,r=Fe(e,t);for(const[o,i]of[...r.zoneAt].sort((a,c)=>a[0]-c[0])){const a=Xs(e,t,o),c=Du.indexOf(a.rung);if(c<0)continue;const l=X(e,o)||i.area,d=n.get(l);!d||c<d.rank?n.set(l,{rank:c,cells:1,constraint:a}):c===d.rank&&(d.cells+=1)}let s;for(const o of[...n].sort((i,a)=>i[0]-a[0]))(!s||o[1].rank<s[1].rank||o[1].rank===s[1].rank&&o[1].cells>s[1].cells)&&(s=o);return s?{area:s[0],name:ae(e,s[0]),constraint:s[1].constraint,cells:s[1].cells}:void 0}function D0(e,t,[n,r]){const s=Fe(e,t).spatial.roads.component,{width:o,height:i}=e.grid,a=new Set;for(const l of s.keys())if(X(e,l))for(const d of[l-o,l-1,l+1,l+o])d<0||d>=o*i||Math.abs(d%o-l%o)>1||!s.has(d)&&X(e,d)&&a.add(d);const c=l=>(l%o-n)**2+(Math.floor(l/o)-r)**2;return[...a].sort((l,d)=>c(l)-c(d)||l-d).map(l=>[l%o,Math.floor(l/o)])}function Fu(e,t,n){if(Fe(e,t).spatial.roads.component.has(n))return e.roads.includes(n)?m.completedRoad:m.openingRoad}function F0(e,t,n,r){const s=r*e.grid.width+n,o=Fe(e,t),i=t.tick.landcover?Ae(t.tick.landcover,s):void 0,a=X(e,s)||Nu(e,s),c=o.zoneAt.get(s),l=o.works.get(s),d=l?Zr[l.stage]:o.served.has(s)?Zr.serviced:c?Zr.zoned:m.notZoned,u=o.spatial.frontage.get(s),h=t.startSites.find(j=>j.cell[0]===n&&j.cell[1]===r),p=t.startNetwork.routes.find(j=>j.cells.includes(s)),g=e.labour.jobs.filter(j=>j.area===a),w=e.housing.find(j=>j.area===a),_=e.blocks.filter(j=>j.area===a).reduce((j,L)=>j+L.cohorts.reduce((I,O)=>I+(O.stage==="completed"&&Iu(O)?O.m2:0),0),0),$=o.shares.get(s),b={x:n,y:r,stage:d,constraint:Xs(e,t,s),jobs:{filled:g.reduce((j,L)=>j+L.filled,0),posted:g.reduce((j,L)=>j+L.jobs,0)},beds:{occupants:w?w.occupants.local+w.occupants.rental:0,beds:w?w.beds.local+w.beds.rental:0}};a&&(b.area=ae(e,a)),i&&(b.landCover=Ot[i]??T(i)),c&&(b.zone=At(e,t,c.id),b.use=Vt[c.use]??T(c.use),b.zoneFloorM2=Bs(e,c.id)),c?.protected&&(b.protected=m.protectedPark,b.stage=m.protectedPark),l&&(b.progress={done:l.workDone,total:l.workTotal});const k=Fu(e,t,s);if(k)b.roadOnCell=k;else if(u)b.frontage={depth:u.depth,max:t.startNetwork.maxFrontageDepth};else if(!c){const j=Ps(o.spatial.roads,[s],t.startNetwork.maxFrontageDepth).get(s);j&&(b.prospectiveFrontage={depth:j.depth,max:t.startNetwork.maxFrontageDepth})}$&&(b.share=$,b.areaShare=Wf(e,c?.area??a)),a&&_>0&&(b.villageFloorM2=_);const S=h&&xu(h,b.area);S&&(b.site=S),p&&(b.route=Yt(p.name));const y=e.grid.width,v=o.structureAt.get(s),M=o.buildingStructureAt.get(s),E=(j,L)=>j==="facility"?Zs[L??""]??bn.facility:bn[j]??T(j),C=j=>({zh:`${x(j)} ${m.places.zh}`,en:`${x(j)} ${m.places.en}`});if(v){const j=v.kind==="power_substation"||v.kind==="power_station"?T(`${x(v.capacity)} kW`):v.capacity>0?C(v.capacity):void 0;b.structure={kind:E(v.kind,v.facility),status:m.structureBuilt,...j?{capacity:j}:{},attach:[v.attach%y,Math.floor(v.attach/y)],attachedToRoad:o.spatial.roads.component.has(v.attach)},b.stage=m.structureBuilt}else if(M?.placement){const j=M.placement,L=t.params.works?.structures,I=j.kind==="power_substation"?L?.power_substation.capacity:j.kind==="power_station"?L?.power_station.capacity:j.facility?t.params.works?.facilities?.[j.facility]?.capacity:void 0,O=I===void 0?void 0:j.kind==="power_substation"||j.kind==="power_station"?T(`${x(I)} kW`):C(I);b.structure={kind:E(j.kind,j.facility),status:m.structureBuilding,...O?{capacity:O}:{},attach:[j.attach%y,Math.floor(j.attach/y)],attachedToRoad:o.spatial.roads.component.has(j.attach),progress:{done:M.unitsDone,total:M.unitsTotal}},b.stage=m.structureBuilding,l||(b.progress={done:M.unitsDone,total:M.unitsTotal})}return b}function B0(e,t){const n=new Map,r=t.params.growth;if(!r)return n;const s=Fe(e,t);for(const o of e.zones){if(!Lu(o.use))continue;const i=N0*r.far[o.use],a=[...s.developable.get(o.id)??[]].sort((l,d)=>(s.spatial.frontage.get(l)?.depth??99)-(s.spatial.frontage.get(d)?.depth??99)||l-d);let c=Bs(e,o.id);for(const l of a){if(c<=0)break;const d=Math.min(i,c);n.set(l,d/i),c-=d}}return n}function U0(e){const t=new Map;for(const n of e.villagePlots){if(n.footprintM2<=0)continue;const r=e.blocks.filter(s=>s.area===n.area).reduce((s,o)=>s+o.cohorts.reduce((i,a)=>i+(a.stage==="completed"&&Iu(a)?a.m2:0),0),0);t.set(n.area,r/n.footprintM2)}return t}const W0=e=>`${e<0?"−":"+"}${R(Math.abs(e))}`;function eo(e){let t=0,n=0;for(const r of e.worksOrders)J(r)&&(r.waiting?n++:t++);for(const r of e.fiscal.projects)fe(r)&&(r.waiting||r.stage==="stalled"?n++:t++);return{running:t,stalled:n}}function Bu(e,t){const n=t.params,r=zr(e,n);return{used:Math.round(dt(e.history.constructionPosts)/Math.max(1e-9,n.labour.jobs_per_crew_unit)),total:r}}function Uu(e,t){const n=Nt(e,t).next;return n?{met:n.items.filter(r=>r.score>=1).length,of:n.items.length}:{met:0,of:0}}const Wu=e=>{const t=e.fiscal.ledger.filter(r=>r.type==="grant"&&r.date>e.date-3),n=new Set(t.map(r=>r.date)).size;return n?t.reduce((r,s)=>r+s.amount,0)/n:0};function pa(e,t){return Nt(e,t).next?.items.find(n=>n.indicator==="order_check")?.target??.1}function K0(e,t){const n=[],r=fa(e,t),s=r.total>0?r.spare/r.total:0;r.sited>0&&(r.spare<=0||s<.15)&&n.push({id:"power",rank:1,label:m.bnPower,value:T(`${x(r.sited)} / ${x(r.total)} kW`),detail:P(m.bnPowerHint,P(m.bnSpare,T(x(r.spare)),": ")," · "),drawer:"economy",overlay:"utilities"});const o=new Map;for(const M of e.worksOrders)J(M)&&M.waiting&&o.set(M.waiting,(o.get(M.waiting)??0)+1);for(const M of e.fiscal.projects)fe(M)&&M.waiting&&o.set(M.waiting,(o.get(M.waiting)??0)+1);const i=[...o.values()].reduce((M,E)=>M+E,0);if(i>0){const M=["access","finance","capacity","mobilization","frozen","paused"],E=[...o].sort((C,j)=>M.indexOf(C[0])-M.indexOf(j[0])).map(([C,j])=>P(Ht[C]??T(C),T(` ${x(j)}`)," "));o.has("access")&&E.push(m.bnRoadAccessHint),n.push({id:"stalled",rank:2,label:m.bnStalled,value:T(x(i)),detail:rt(E," · "),drawer:"building"})}const a=e.housing.reduce((M,E)=>M+E.turnedAway,0),c=dt(e.history.vacancies);a>0&&n.push({id:"housing",rank:3,label:m.bnHousing,value:rt([P(m.turnedAway,T(x(a))," "),P(m.vacancies,T(x(c))," ")]," · "),detail:m.bnHousingHint,drawer:"population"});const l=[];let d=!1,u=!1;const h=to(e,t).projected;h<0&&(l.push({label:m.bnOverCommitted,value:R(-h)}),d=!0);const p=dt(e.history.revenue)-Wu(e)-dt(e.history.obligationsDue);p<0&&(l.push({label:m.bnDeficitExGrant,value:R(-p)}),d=!0);const g=Mn(e),w=pa(e,t);g>w&&(l.push({label:m.bnIllegalOver,value:`${K(g)} / ${K(w)}`}),u=!0);const _=t.params.climate.failure_threshold;if(e.climate.scrutiny>=_/2&&(l.push({label:m.bnScrutinyHigh,value:`${x(e.climate.scrutiny)} / ${x(_)}`}),u=!0),l.length){const M=l[0];n.push({id:"fiscal",rank:4,label:m.bnFiscal,value:T(M.value),detail:rt([M.label,...l.slice(1).map(E=>P(E.label,T(E.value)," "))]," · "),drawer:d||!u?"budget":"politics"})}const $=Nt(e,t).next,b=Uu(e,t),k=(11-e.date%12+12)%12;$&&k<=3&&b.met<b.of&&n.push({id:"review",rank:4.5,label:m.bnReview,value:T(`${b.met} / ${b.of}`),detail:P(m.bnTargetsLow,T(`${$.score.toFixed(2)} / ${t.params.review.pass_mark.toFixed(2)}`)," · "),drawer:"politics"});const S=Bu(e,t),y=eo(e),v=S.total-S.used;return y.running>0&&v>=Math.max(100,S.total*.5)&&n.push({id:"idle",rank:5,label:m.bnIdle,value:T(`${x(v)} / ${x(S.total)}`),detail:m.bnIdleHint,drawer:"building"}),n.sort((M,E)=>M.rank-E.rank).slice(0,4)}function Ku(e,t,n){const r=Qs(e,t,n);if(!r.delta||!n||!(r.newFirms>0)||!((r.delta.waterPower??0)<-5e-4))return;const s=r.waterPower,o=s-(r.delta.waterPower??0);return{zh:`${m.readinessDipFirms.zh}：${m.readinessDipLine.zh} ${K(o)} → ${K(s)}（${x(r.newFirms)} ${m.firms.zh}）。`,en:`${m.readinessDipFirms.en}: ${m.readinessDipLine.en} ${K(o)} → ${K(s)} (${x(r.newFirms)} ${m.firms.en.toLowerCase()}).`}}function Hu(e){const t=e.history.gdpSector,n=o=>Ve(t[o].slice(-3)),r=o=>Ve(t[o].slice(-6,-3)),s=["primary","secondary","tertiary"].reduce((o,i)=>o+n(i),0);return["primary","secondary","tertiary","construction"].map(o=>({key:o,label:j4[o],value:n(o),previous:r(o),delta:n(o)-r(o),share:o==="construction"||s<=0?void 0:n(o)/s}))}function H0(e,t){const n=[...Fe(e,t).shares.values()],r=n.length?Ve(n.map(o=>Math.min(o.power,o.water)))/n.length:1,s=yr(t.params,e.policy.importQuota);return{powerFactor:r,vacancies:dt(e.history.vacancies),quotaLevel:e.policy.importQuota??"balanced",quotaDemand:s.demand_factor}}function G0(e,t){const n=ua(e,t).c,r=Hu(e),s=r.find(a=>a.key==="tertiary"),o=["primary","secondary","tertiary"].reduce((a,c)=>a+(r.find(l=>l.key===c)?.value??0),0),i=e.firms.filter(a=>Zt(a,e.date)&&a.ownership==="trading_company").length;return{low:n.low,level:n.level,tertiary:s.value,tertiaryShare:o>0?s.value/o:0,trading:i,forex:e.fiscal.balances.forex,quota:e.policy.importQuota??"balanced"}}function V0(e,t){const n=t.params.climate,r=n.permit_factor[e.policy.permitRegime],s=e.fiscal.ledger.reduce((c,l)=>Math.max(c,l.date),e.date-1),o=e.fiscal.ledger.reduce((c,l)=>c+(l.date===s&&l.account==="forex"?l.amount:0),0),i=[{label:m.illegalShare,value:n.gain.illegal_share*Mn(e)*r},{label:m.loosePermits,value:(e.policy.permitRegime==="loose"?n.gain.loose_permit:0)*r},{label:m.scrutinySheds,value:(n.gain.shed_per_1000??0)*Ci(e,t.params)/1e3*r},{label:m.scrutinyQuota,value:o<0?yr(t.params,e.policy.importQuota).scrutiny_gain*r:0}];e.climate.scrutiny>0&&i.push({label:m.scrutinyFade,value:-e.climate.scrutiny*n.scrutiny_decay});const a=i.reduce((c,l)=>c+l.value,0);return{drivers:i,total:a,threshold:n.failure_threshold,quarters:n.failure_quarters,passMark:t.params.review.pass_mark,permitFactor:r}}function Y0(e){const t=e.pops.filter(s=>s.registration==="nonlocal"&&s.present>0),n=Ve(t.map(s=>s.present));if(!(n>0))return;const r=Ve(t.map(s=>s.mood*s.present))/n;return{mood:r,band:r<.4?"low":r<.6?"mid":"high"}}function Z0(e,t){const n=t.tick.fiscal,r=n?Lt(e,n):void 0,s=dt(e.history.revenue),o=dt(e.history.obligationsDue),i=Wu(e),a=e.fiscal.loans.reduce((d,u)=>d+u.schedule.filter(h=>h.date>=e.date&&h.date<e.date+12).reduce((h,p)=>h+p.principal+p.interest,0),0),c=r?As(r,e.date)*pt(e,"grant"):0,l=(r?.grantSchedule??[]).filter(d=>d.from>e.date).slice(0,3).map(d=>({at:pe(d.from),factor:d.factor}));return{revenue:s,due:o,grant:i,balance:s-o,exGrant:s-i-o,next12:a,grantFactor:c,grantBase:t.params.fiscal.provincial_base_grant_per_year/12,scheduled:l}}function Gu(e,t){const n=t.tick.fiscal;if(!n)return;const r=Lt(e,n),s=r.credit[0];if(!s)return;const o=Ai(r,e.date),i=o??s;return{open:o!==void 0,from:s.from,room:Jl(e,t.params,n),rate:i.rateMonth,grace:i.graceMonths,term:i.termMonths,ceiling:i.limitRevenueMultiple,shareMax:i.bankLoanShareMax,locked:Ke(e,t,"finance.credit")}}const Yc=new WeakMap;function J0(e,t){const n=Yc.get(e);if(n)return n;const r=Fe(e,t),s=e.areas.filter(o=>o.access==="playable").map(o=>{let i=1/0,a,c=0;for(const[d]of r.zoneAt){if(X(e,d)!==o.id)continue;const u=Xs(e,t,d),h=Du.indexOf(u.rung);h<0||(h<i?(i=h,a=u,c=1):h===i&&c++)}const l=e.labour.jobs.filter(d=>d.area===o.id);return{id:o.id,name:ae(e,o.id),residents:e.pops.filter(d=>d.area===o.id).reduce((d,u)=>d+u.stayedSixMonths,0),jobs:{filled:l.reduce((d,u)=>d+u.filled,0),posted:l.reduce((d,u)=>d+u.jobs,0)},serviceGap:o.serviceGap,...a?{held:{label:ha(a),cells:c}}:{}}});return Yc.set(e,s),s}function to(e,t,n=0){const r=e.date+(2-e.subStep);let s=0;for(const i of e.fiscal.obligations){if(i.until===void 0||i.until<e.date)continue;const a=Math.max(0,Math.min(i.until,r)-Math.max(i.from,e.date)+1);s+=a*vr(i,e)}const o=Is(e);return{live:o,queued:n,oneOff:s,committed:o+n+s,projected:Ge(e,t.params)-n-s}}function Q0(e,t,n=0){const r=Bu(e,t),s=eo(e),o=Uu(e,t),i=to(e,t,n);return[{id:"building",label:St.building,captions:[Qe.crews,Qe.works],values:[`${x(r.used)} / ${x(r.total)} · ${R(i.committed)}`,`${s.running} / ${s.stalled}`],hints:[m.crewsCommitted,m.worksRunning]},{id:"budget",label:St.budget,captions:[Qe.forProjects,Qe.commitments],values:[R(Ge(e,t.params)),`${R(i.committed)} · ${W0(i.projected)}`],hints:[m.moneyForProjects,m.commitmentsHint]},{id:"population",label:St.population,captions:[Qe.residents,Qe.turnedAway],values:[x(Ve(e.pops.map(a=>a.stayedSixMonths))),x(Ve(e.housing.map(a=>a.turnedAway)))],hints:[m.residents,m.turnedAway]},{id:"economy",label:St.economy,captions:[Qe.gdp,Qe.vacancies],values:[R(Tu(e,t)),x(dt(e.history.vacancies))],hints:[m.gdpQuarter,m.vacancies]},{id:"politics",label:St.politics,captions:[Qe.scrutiny,Qe.targets],values:[x(e.climate.scrutiny),`${o.met} / ${o.of}`],hints:[m.scrutiny,m.targetsMet]}]}function X0(e,t,n){const r=e.grid.width,s=a=>`${a%r},${Math.floor(a/r)}`;if(n.kind==="service")return n.zone!==void 0?Jr(e,t,n.zone):yn.service;if(n.kind==="road"){const a=n.path?.[0]?.cell??0,c=n.path?.[n.path.length-1]?.cell??a;return P(ae(e,X(e,a)),T(` · ${s(a)} → ${s(c)}`),"","")}const o=n.placement,i=o.kind==="facility"&&o.facility?Zs[o.facility]??T(o.facility):bn[o.kind];return P(i,P(ae(e,X(e,o.cell)),T(` · ${s(o.cell)}`),"",""),": ")}function eg(e,t,n=[]){const r=e.grid.width,s=t.params.works,o=new Set(n.flatMap(c=>c.type==="cancel_works"?[c.order]:[])),i=new Map(n.flatMap(c=>c.type==="set_works_crews"?[[c.order,c.crews]]:[])),a=s&&e.worksOrders.some(c=>J(c)&&c.kind==="service")?ot(e,t.startNetwork):void 0;return e.worksOrders.filter(J).map(c=>{const l=c.kind==="service"?e.cellWorks.filter($=>$.order===c.id):[],d=c.kind==="service"&&t.tick.landcover?l.reduce(($,b)=>{const k=Ae(t.tick.landcover,b.cell);return k&&($[k]=($[k]??0)+1),$},{}):void 0,u=c.kind==="road"?c.path?.[0]?.cell:c.placement?.cell,h=c.waiting==="access"&&u!==void 0?{x:u%r,y:Math.floor(u/r)}:void 0,p=e.fiscal.obligations.filter($=>$.kind==="compensation"&&$.createdBy===`works.${c.id}`).reduce(($,b)=>$+b.perMonth,0),g=c.kind==="service"&&s?_n(e,c,a):void 0,w=s?jd(e,c,s,a):0,_=Math.max(1,g??1);return{id:c.id,kind:yn[c.kind],where:X0(e,t,c),stage:I4[c.stage],...c.waiting?{waiting:Ht[c.waiting]??T(c.waiting)}:{},paused:c.paused,priority:c.priority,done:c.unitsDone,total:c.unitsTotal,spent:c.spent,budget:c.budget,crew:i.get(c.id)??c.crew??w,crewDefault:w,crewMax:s?Math.max(s.crew_per_front,s.crew_per_cell)*10*_:0,...c.kind==="service"&&s?{crewPerCell:s.crew_per_cell,crewReachable:g}:{},...i.has(c.id)?{crewPending:!0}:{},cancelling:o.has(c.id),...p>0?{compensation:p}:{},...d&&Object.keys(d).length?{byClass:d}:{},...h?{gap:h}:{},...c.kind==="service"?{cells:l.map($=>({x:$.cell%r,y:Math.floor($.cell/r),stage:Zr[$.stage]}))}:{}}})}function tg(e,t){if(!t)return[];const n=new Map,r=a=>{let c=n.get(a);return c||(c={area:a,name:ae(e,a),serviced:0,roads:0,sources:0,facilities:0,orders:0,firms:0},n.set(a,c)),c},s=new Set(q(t.servicedLand,t.grid));for(const a of q(e.servicedLand,e.grid))s.has(a)||r(X(e,a)).serviced++;const o=new Set(t.roads);for(const a of e.roads)o.has(a)||r(X(e,a)).roads++;for(const a of e.structures)if(a.id>=t.nextStructureId){const c=r(X(e,a.cell));a.kind==="facility"?c.facilities++:c.sources++}const i=new Set(t.worksOrders.filter(a=>a.stage==="done").map(a=>a.id));for(const a of e.worksOrders)if(a.stage==="done"&&!i.has(a.id)){const c=a.kind==="road"?a.path?.[0]?.cell:a.kind==="structure"?a.placement?.cell:e.cellWorks.find(l=>l.order===a.id)?.cell;r(c!==void 0?X(e,c):e.zones.find(l=>l.id===a.zone)?.area??0).orders++}for(const a of e.firms)a.opens!==void 0&&a.opens>t.date&&a.opens<=e.date&&r(a.area).firms++;return[...n.values()].filter(a=>a.area>0).sort((a,c)=>a.area-c.area)}const ng=new Set(["commit_works","commit_project","edit_zone","remove_zone","rename_zone"]),rg=e=>ng.has(e.type)?e.zone:void 0;function sg(e,t,n){const r=ca(e,t).get(n);return t.flatMap((s,o)=>{if(o===n)return[];const i=rg(s);return r===void 0||i===void 0?[s]:i===r?[]:i>r?[{...s,zone:i-1}]:[s]})}const gt=(e,t)=>t===void 0?{what:e}:{what:e,detail:t},ma=e=>Zn(e)&&(e.ended?.reason==="failure"||e.ended?.reason==="recalled"||!e.pendingCards.some(t=>t.interrupting))?"over":"turn";function ci(e,t=1){const n=ld(e.init);return{slice:e,steps:tu(e.params,e.tick),seed:t,rng:new wr(t),state:n,mode:ma(n),turnStart:n,answers:{},queue:[]}}function Vu(e,t,n){const r=e.state.pendingCards.find(c=>c.id===t);if(!r)return{...e,error:gt(m.noSuchCard,t)};if(n!==void 0&&!r.options.includes(n))return{...e,error:gt(m.noSuchOption,n)};const s={...e.answers},o=as(r,n);if(o&&delete s[o],n!==void 0)for(const c of e.state.pendingCards)as(c,s[c.id])===t&&delete s[c.id];n===void 0?delete s[t]:s[t]=n;const{error:i,...a}=e;return{...a,answers:s}}function og(e,t,n){const r=e.state.pendingCards.find(l=>l.id===t);if(!r)return{...e,error:gt(m.noSuchCard,t)};if(!r.options.includes(n))return{...e,error:gt(m.noSuchOption,n)};const s=e.state.pendingCards.filter(l=>l.card===r.card&&!l.interrupting&&l.options.includes(n)),o={...e.answers},i=r.options.length>1&&s.length>0&&s.every(l=>o[l.id]===n);for(const l of s)i?delete o[l.id]:o[l.id]=n;const{error:a,...c}=e;return{...c,answers:o}}function ig(e,t,n,r=!1){if(r)return og(e,t,n);const s=e.state.pendingCards.find(o=>o.id===t);return s?Vu(e,t,e.answers[t]===n&&s.options.length>1?void 0:n):{...e,error:gt(m.noSuchCard,t)}}function ag(e,t){const n={...e.answers};for(const o of t)delete n[o];const{error:r,...s}=e;return{...s,answers:n}}function Yu(e,t){if(e.mode!=="turn")return{...e,error:gt(m.turnStartOnly)};if(t.type==="answer_card")return Vu(e,t.instance,t.option);const{error:n,...r}=e;return{...r,queue:[...e.queue,t]}}function Zu(e,t){const{error:n,...r}=e;return{...r,queue:sg(e.state,e.queue,t)}}const wt=e=>e.state.pendingCards.filter(t=>t.interrupting&&e.answers[t.id]===void 0&&!e.state.pendingCards.some(n=>as(n,e.answers[n.id])===t.id));function cg(e){const t=e.state.pendingCards.flatMap(n=>e.answers[n.id]!==void 0?[{type:"answer_card",instance:n.id,option:e.answers[n.id]}]:[]);return e.mode==="turn"?[...t,...e.queue]:t}function lg(e){if(e.mode==="over")return{...e,error:gt(m.ended)};const t=wt(e);if(t.length)return{...e,error:gt(m.answerFirst,t.map(o=>o.id).join(", "))};const n=e.rng.save();let r;try{r=_p(e.state,cg(e),e.rng,e.steps)}catch(o){return{...e,rng:wr.load(n),error:dg(o,e.state)}}const s={slice:e.slice,steps:e.steps,seed:e.seed,rng:e.rng,state:r.state,answers:{},queue:[]};return r.status==="paused"?{...s,mode:"paused",turnStart:e.turnStart,...e.lastTurnStart?{lastTurnStart:e.lastTurnStart}:{}}:r.status==="turn_end"?{...s,mode:ma(r.state),turnStart:r.state,lastTurnStart:e.turnStart}:{...s,mode:"over",turnStart:e.turnStart,lastTurnStart:e.turnStart}}const dg=(e,t)=>e instanceof W&&t?{what:ia(t,e.code,e.meta)}:gt(m.error,e instanceof Error?e.message:String(e)),ug=["en","zh"],fg="en",Ju="sz.slice-ui.lang",hg={en:"English",zh:"中文"},Qu={en:"en",zh:"zh-Hans"},li=e=>e==="en"||e==="zh";function pg(e,t){const n=new URLSearchParams(e).get("lang");return li(n)?n:li(t)?t:fg}const re=(e,t)=>e[t];function mg(e=()=>localStorage){try{return e().getItem(Ju)}catch{return null}}function Xu(e,t=()=>localStorage){try{t().setItem(Ju,e)}catch{}}function gg(e,t){const n=new URLSearchParams(e);return n.set("lang",t),`?${n.toString()}`}const wg=`# The slice areas (docs/design/systems/phase1-slice.md §3, §5.1). A design proposal, decided 2026-11-23 (§13).
# Names and roles come from general knowledge and are lead; the roles stay in the spec.
# Geometry: each area is a union of whole present-day OSM subdistricts (names without 街道), used as proxies.
# No subdistrict is split, and none belongs to two areas. Redraw from period maps when those are in hand.
# Compile: pipeline/m1_areas.py -> data/starts/slice_areas.json (checks the invariant against the Spike A grid).
- id: 1
  key: market_town
  name: { zh: 深圳墟, en: Shenzhen market town }
  access: playable
  proxy_subdistricts: [东门, 翠竹]
- id: 2
  key: luohu_crossing
  name: { zh: 罗湖口岸与渔民村, en: Luohu crossing and Yumin }
  access: playable
  proxy_subdistricts: [南湖]
- id: 3
  key: caiwuwei
  name: { zh: 蔡屋围, en: Caiwuwei }
  access: playable
  proxy_subdistricts: [桂园]
- id: 4
  key: huangbeiling
  name: { zh: 黄贝岭与文锦渡, en: Huangbeiling and Wenjindu }
  access: playable
  proxy_subdistricts: [黄贝]
- id: 5
  key: sungang
  name: { zh: 笋岗, en: Sungang }
  access: playable
  proxy_subdistricts: [笋岗, 清水河]
- id: 6
  key: donghu_liantang
  name: { zh: 东湖–莲塘, en: Donghu–Liantang }
  access: playable
  proxy_subdistricts: [东湖, 东晓, 莲塘]
- id: 7
  key: shangbu
  name: { zh: 上步, en: Shangbu }
  access: playable
  proxy_subdistricts: [华强北, 园岭]
- id: 8
  key: shekou
  name: { zh: 蛇口工业区, en: Shekou Industrial Zone }
  access: card_only
  flag: shekou_enclave
  proxy_subdistricts: [蛇口, 招商]
- id: 9
  key: nantou
  name: { zh: 南头, en: Nantou }
  access: card_only
  proxy_subdistricts: [南头]
`,_g=`# The end-1983 checkpoint (phase1-slice.md §9.2): the slice's final state, after 1983-Q4 and before the January 1984 visit.
# Compared with end-1983 figures, not end-1984. Citywide (2014 vintage) and SEZ (1985 vintage) figures are upper
# bounds or growth multiples for the seven playable areas; the vintages are never mixed. SEZ usual (常住) and
# temporary (暂住) residents stay separate categories. Growth bands start at the multiple × [0.5, 1.5] (design_note).
- id: checkpoint.1983q4
  kind: checkpoint
  at_end_of: 1983-Q4
  growth_band: [0.5, 1.5]

- id: band.1983q4.slice_residents
  measure: slice.resident_pop
  applies_as: upper_bound_and_growth
  bound: phase1.pop.sez.period_resident.1983
  growth_from: phase1.pop.sez.period_resident.1979
  claims:
    - { id: phase1.pop.sez.period_resident.1983, use: calibration_target }
    - { id: phase1.pop.sez.period_resident.1979, use: calibration_target }

- id: band.1983q4.slice_temporary_residents
  measure: slice.present_pop.temporary
  applies_as: upper_bound
  bound: phase1.pop.sez.period_temporary.1983
  claims: [{ id: phase1.pop.sez.period_temporary.1983, use: calibration_target }]

- id: band.1983q4.city_residents_growth
  measure: slice.resident_pop
  applies_as: growth
  growth: { from: phase1.pop.city.resident.1979, to: phase1.pop.city.resident.1983 }
  note: A citywide multiple, a looser guide than the SEZ one.
  claims:
    - { id: phase1.pop.city.resident.1979, use: calibration_target }
    - { id: phase1.pop.city.resident.1983, use: calibration_target }

- id: band.1983q4.slice_gdp
  measure: slice.gdp_nominal.year
  applies_as: upper_bound_and_growth
  bound: phase1.gdp.city.nominal.1983
  growth_from: phase1.gdp.city.nominal.1979
  claims:
    - { id: phase1.gdp.city.nominal.1983, use: calibration_target }
    - { id: phase1.gdp.city.nominal.1979, use: calibration_target }

- id: band.1983q4.spending_to_revenue
  measure: city.general.spending_over_revenue.year
  applies_as: ratio_band
  ratio: { numerator: phase1.fiscal.city.budget_spending.1983, denominator: phase1.fiscal.city.budget_revenue.1983 }
  tolerance: [0.75, 1.25]                   # design_note
  claims:
    - { id: phase1.fiscal.city.budget_spending.1983, use: calibration_target }
    - { id: phase1.fiscal.city.budget_revenue.1983, use: calibration_target }

- id: band.1983q4.grant_test
  use: design_note
  facts:
    - "The scorecard's projected 1984 recurring balance without the provincial grant (§7.2) is computed and shown.
      Golden runs with the aggressive policy should end it negative, and with the cautious policy near or above zero."
  claims:
    - { id: phase1.fiscal.provincial_base.1984, use: fiscal_rule }

# --- M6a (§5.9): the exit-criteria report's trade-off margin and §9.2's remaining plausibility bands ------------
# Design notes, each replaced by a real target when a claim reaches verified. The checks are named in sim-core's
# calibration (DESIGN_CHECKS); their numbers live here. The report shows a failing band as a finding (M6b).
- id: check.tradeoff
  use: design_note
  margin: 0.15                              # a review failed, or passed by less than this, counts as close
  claims: []

- id: band.1983q4.design.residents_multiply
  applies_as: design_band
  check: residents_multiply
  range: [1.5, 5]                           # roughly multiplies, rather than staying flat or exploding
  claims: []

- id: band.1983q4.design.exports_outgrow_gdp
  applies_as: design_band
  check: exports_outgrow_gdp
  factor: 2                                 # exports ÷ GDP at least doubles from the first year to the last
  claims: []

- id: band.1983q4.design.village_outgrows_planned
  applies_as: design_band
  check: village_outgrows_planned           # village rental floor grows more than state flats and dormitories
  claims: []

- id: band.1983q4.design.deficit_before_visit
  applies_as: design_band
  check: deficit_before_visit               # at least one recurring deficit before 1984, most likely in 1983
  claims: []

- id: band.1983q4.design.readiness_moves_wave
  applies_as: design_band
  check: readiness_moves_wave               # across the golden runs: more readiness, a bigger first wave
  claims: []

- id: band.1983q4.design.stall_after_credit
  applies_as: design_band
  check: stall_after_credit                 # not checkable: the slice has no credit series (tick step 1 is off)
  claims: []
`,yg=`# The slice's events (docs/design/systems/phase1-slice.md §5.7, §5.8, §7). M5a's four first, then M5b's.
# trigger: { date: YYYY-MM } for an anchor (fires in the first month on or after it; the date cites the anchor's
# claim); { prologue_turn: n } for a scripted beat (turn 0 is the scenario's first quarter); { month_of_year: m,
# recurring: true } for a seasonal one (0 = January); { hazard: p, ... } for an emergent one, drawn each month;
# { condition: c } for a milestone. Never a year in code. requires / until: an unlock key that must be set, or not yet.
# effects apply when the event fires; on_answer effects apply the month after its card is answered, an effect with
# option: only for that option. Effect numbers are in params/slice.yaml under events.<id>.
# Card options: the headless default first. A card that only reports offers \`noted\`. card.lapse: the option a
# non-interrupting card takes when it expires unanswered (a crisis cannot be ignored for free).
# description (R7, §5.7): every card has one, { zh, en }: what happened and why it matters, no params numbers.

- id: event.first_processing_contract
  name: { zh: 第一份来料加工合同, en: Our first processing contract }
  family: scripted
  trigger: { prologue_turn: 1 }          # 1979-Q2 (§2.1)
  # a guaranteed offer in the market town: "our first contract", not the city's (§6.5)
  effects:
    - { kind: offer, archetype: investor.hk_processing, interrupting: true }   # R20 (§5.8): pauses its April quarter
    - { kind: unlock, key: tools.formation_bulk }   # R9 (§2.1): site formation on several zones at once
  claims:
    - { id: phase1.industry.processing_contract, use: design_note }

- id: event.shekou_works
  name: { zh: 蛇口工业区破土动工, en: Shekou breaks ground }
  family: anchor
  trigger: { date: 1979-07 }
  # from here Shekou competes for the investors the player loses (§5.7)
  effects:
    - { kind: unlock, key: shekou.competes }
  claims:
    - { id: phase1.event.shekou_works, use: anchor_date }

- id: event.readiness_check
  name: { zh: 特区筹备情况汇报, en: The readiness check }
  description:
    zh: "一份汇报列出罗湖、上步一带的道路、已平整土地和水电，并指出最薄弱的一环。这是特区成立前最后一个可以安排工程的季度：准备得越充分，第一批投资者越多。"
    en: "A report on roads, formed land, and water and power near Luohu and Shangbu names the weakest part. This is the last quarter to commit works before the zone opens: the readier the land, the larger the first wave of investors."
  family: scripted
  trigger: { prologue_turn: 5 }          # 1980-Q2, the last quarter to commit (§2.1)
  effects:
    - { kind: readiness_check }          # the card carries the report and the first wave's forecast
  card:
    interrupting: true                   # a prologue decision: answered in its month (§5.8)
    options:
      - { id: noted, name: { zh: 知道了, en: Noted } }
      - { id: rush, name: { zh: 抢工期, en: Rush the works } }
  on_answer:                             # M5b (§5.8): every live project to high priority, at a cost
    - { kind: rush, option: rush }
    - { kind: cost, option: rush }
  claims: []                             # a design milestone (design_note in §2.1)

- id: event.sez_established
  name: { zh: 经济特区成立, en: The Special Economic Zone is established }
  description:
    zh: "经济特区成立，从此可以接受外来投资。你选的优先方向决定第一批投资者的构成。"
    en: "The Special Economic Zone opens, and outside investors can now be accepted. The priority you choose steers the mix of the first wave."
  family: anchor
  trigger: { date: 1980-08 }
  card:
    interrupting: true
    options:                             # the first priorities (§7.1 step 2); the mix is params.sez.priorities
      - { id: priority.industry, name: { zh: 工业与来料加工, en: Industry and processing } }
      - { id: priority.trade, name: { zh: 港口与贸易, en: The port and trade } }
      - { id: priority.commerce, name: { zh: 商业与旅游, en: Commerce and tourism } }
  on_answer:                             # the opening, the month after the answer (§7.1 step 3)
    - { kind: sez_open }
    - { kind: set_regime, regime: regime.contracting_1980s }
    - { kind: unlock, key: investors.sez }
    - { kind: unlock, key: finance.credit }        # R12: the state bank's construction line opens with the zone's works
    - { kind: first_wave }
    - { kind: crew_arrival, team: team.sez_builders }    # R9 (§5.6): the zone's own construction companies
  claims:
    - { id: phase1.event.sez_regulations, use: anchor_date }
    - { id: phase1.fiscal.sez_income_tax_1980, use: design_note }

# ---- M5b (§5.8): the prologue beats ----

- id: event.first_project
  name: { zh: 先把情况摸清, en: "The city's own survey" }
  description:
    zh: "市革委会的班子刚搭起来，第一件事是自己摸清情况：罗湖、上步和墟镇的地是谁的，路通到哪里。第一块地和第一条路，就画在地图上。"
    en: "The committee's team has just been assembled, and its first job is its own survey: who holds the land in Luohu, Shangbu and the market town, and where the roads go. Draw the first zone and the first road on the map."
  family: scripted
  trigger: { prologue_turn: 0 }          # 1979-Q1 (§2.1, R9): the decision is made on the map; the card only reports
  card:
    interrupting: true                   # it opens Turn 1 (R7)
    options:
      - { id: noted, name: { zh: 知道了, en: Noted } }
  claims: []                             # a design beat: no documented Q1 1979 first-project decision (§2.1 framing)

- id: event.shenzhen_city
  name: { zh: 宝安县改设深圳市, en: "Bao'an County becomes Shenzhen City" }
  description:
    zh: "宝安县改设深圳市，这座城市的账从此由你来管。账面上暂时没有变化，这张卡只是一个起点。"
    en: "Bao'an County becomes Shenzhen City, and the city's accounts are now yours to keep. Nothing in the ledger changes yet; this card only marks the start."
  family: anchor
  trigger: { date: 1979-03 }             # a declared fact (§2.1)
  card:
    interrupting: false
    options:
      - { id: noted, name: { zh: 知道了, en: Noted } }
  claims:
    - { id: phase1.event.shenzhen_city_approval, use: anchor_date }

- id: event.shekou_command
  name: { zh: 蛇口工业区建设指挥部成立, en: "Shekou's construction headquarters is set up" }
  description:
    zh: "蛇口的建设指挥部成立。蛇口不在你的地图上，但在游戏里它会成为争夺投资者的对手。"
    en: "Shekou's construction headquarters is set up next door. Shekou is not on your map, but in this game it becomes a rival for the investors you lose."
  family: anchor
  trigger: { date: 1979-04 }             # a declared fact (§2.1)
  card:
    interrupting: false
    options:
      - { id: noted, name: { zh: 知道了, en: Noted } }
  claims:
    - { id: phase1.event.shekou_command, use: anchor_date }

- id: event.permit_choice
  name: { zh: 边防和户口规定怎么执行, en: Applying the border and residence rules }
  description:
    zh: "建设者和想留下的人越来越多。省里的边防和户口规定管着他们，市里执行得宽还是严，会影响来的人有多少，也影响上级对你的关注。"
    en: "More builders, and more people who want to stay, are arriving. The province's border and residence rules apply to them. How strictly the city applies them changes how many come and how closely the province watches you."
  family: scripted
  trigger: { prologue_turn: 2 }          # 1979-Q3: the permit regime and the scrutiny gauge switch on (§2.1); R9: the province's rules, not the city's
  effects:
    - { kind: unlock, key: scrutiny.gauge }
    - { kind: unlock, key: tools.priorities }       # R9 (§2.1): works priority and enforcement
  card:
    interrupting: true                   # a prologue decision: answered in its month (§5.8)
    options:
      - { id: standard, name: { zh: 照章执行, en: Apply them as written } }
      - { id: loose, name: { zh: 先让人进来干活, en: Let the builders in first } }
      - { id: strict, name: { zh: 从严把关, en: Apply them strictly } }
  on_answer:
    - { kind: set_permit }
  claims: []                             # a design beat

- id: event.typhoon
  name: { zh: 台风, en: A typhoon }
  description:
    zh: "台风吹坏了工棚、道路和在建工程。马上抢修要花钱；放着不修，会引起上级关注。"
    en: "A typhoon has damaged sheds, roads and works in progress. Repairing now costs money; leaving it draws the province's attention."
  family: emergent
  trigger: { hazard: 0.15, months_of_year: [6, 7, 8], from_turn: 2, guaranteed_by_turn: 2, recurring: true }
  card:
    interrupting: false
    lapse: defer                         # ignored, it is that choice
    options:
      - { id: repair, name: { zh: 立即抢修, en: Repair now } }
      - { id: defer, name: { zh: 暂缓修复, en: Leave it for now } }
  on_answer:
    - { kind: cost, option: repair }
    - { kind: scrutiny, option: defer }
  claims:
    - { id: phase1.event.typhoon_1979, use: design_note }   # a lead: the storm stays emergent, not an anchor

- id: event.corps_advance
  name: { zh: 基建工程兵先遣队到达, en: "The engineering corps' advance units arrive" }
  description:
    zh: "基建工程兵先遣队到了，加入施工。他们要有地方住：先搭竹棚帐篷不花钱，但会引起关注；盖营房整齐，但马上要花钱。"
    en: "The engineering corps' advance units arrive to join the works. They need somewhere to live: bamboo sheds and tents cost nothing but draw attention; proper quarters are orderly but cost money now."
  family: scripted
  trigger: { prologue_turn: 3 }          # 1979-Q4 (§2.1)
  effects:
    - { kind: crew_arrival, team: team.corps_advance }   # R9 (§5.6): +crew from now on, not a nine-month contract
    - { kind: unlock, key: tools.corps }            # R9 (§2.1): residential zones, facilities and teams
  card:
    interrupting: true                   # a prologue decision: answered in its month (§5.8)
    options:
      - { id: tents, name: { zh: 先住竹棚帐篷, en: Bamboo sheds and tents } }   # R9: the sheds first, the quarters the alternative
      - { id: quarters, name: { zh: 盖临时营房, en: Build them quarters } }
  on_answer:
    - { kind: cost, option: quarters }
    - { kind: scrutiny, option: tents }
  claims:
    - { id: phase1.event.construction_corps_first_units, use: design_note }
    - { id: phase1.event.construction_corps_december_arrival, use: design_note }

- id: event.cofinancing
  name: { zh: 1980年工作汇报：贷款与合作建设, en: "The 1980 briefing: a loan and a co-financing offer" }
  description:
    zh: "年度工作汇报带来了银行的项目贷款，还有一位香港投资者提出出资在罗湖一带建一座变电站。接受合作建设，城市不花钱就有了变电站，代价是给这位投资者优惠条件。"
    en: "The year's briefing brings the bank's project loan and an offer from a Hong Kong investor to pay for a substation near Luohu. Accepting the co-financing gets the substation at no cost to the city, in return for a concession to the investor."
  family: scripted
  trigger: { prologue_turn: 4 }          # 1980-Q1 (§2.1)
  effects:
    - { kind: offer_loan }               # the state bank's project loan (§5.6), unless taken or pending
    - { kind: unlock, key: power.substations }      # R9 (§2.1): substations
  card:
    interrupting: true                   # a prologue decision: answered in its month (§5.8)
    options:
      - { id: decline, name: { zh: 婉拒, en: Decline } }
      - { id: accept, name: { zh: 接受合作建设, en: Accept the co-financing } }
  on_answer:                             # R9 (§5.8): a co-financed substation near Luohu, a composite, for a concession
    - { kind: cofinance, structure: power_substation, area: 2, option: accept }
    - { kind: offer, archetype: investor.hk_processing, terms: true, option: accept }
  claims: []                             # a design beat

- id: event.power_relief
  name: { zh: 电力缺口, en: The power crunch }
  description:
    zh: "特区的企业接上了电，城市电厂的余量却见底了。可以立刻在线上买电、把缺口补上，也可以排一座自己的电厂——电要两年后才到，但从此不再看别人的脸色。"
    en: "The zone's firms are connected, and the city's spare power is gone. The gap can be closed now with purchased power, or the city can commission a power station of its own: the station takes two years, but from then the supply is the city's."
  family: milestone
  trigger: { condition: power_shortage }        # R13 C2: the pool's spare is zero or negative
  requires: investors.sez
  unless: { structure: power_station, structure_building: power_station }
  card:
    interrupting: false
    options:
      - { id: buy, name: { zh: 先买电, en: Buy power for now } }
      - { id: station, name: { zh: 上马电厂, en: Commission a power station } }
      - { id: noted, name: { zh: 先撑一撑, en: Ride it out } }
  on_answer:
    - { kind: order_structure, structure: power_station, option: station }
    - { kind: buy_power, option: buy }
  claims: []                             # a situational directive (design_note): no dated claim

# ---- M5b: the recurring cards ----

- id: event.budget
  name: { zh: 年度预算, en: "The year's budget" }
  description:
    zh: "省里确定今年的补助，预算抽屉列出补助之后的经常性收支。安排今年的工程，要想到补助减少以后城市还撑不撑得住。"
    en: "The province sets this year's grant, and the Budget drawer lists the recurring balance it leaves. Plan the year's works against what the city can carry once the grant shrinks."
  family: recurring
  trigger: { month_of_year: 0, recurring: true }
  effects:
    - { kind: budget_report }            # the grant factor, the recurring balance, the four-quarter warning
  card:
    interrupting: false
    options:
      - { id: noted, name: { zh: 知道了, en: Noted } }
  claims:
    - { id: phase1.fiscal.contracting_retain, use: design_note }

- id: event.review_budget
  name: { zh: 年度考核前的预算, en: "The budget before the annual review" }
  description:
    zh: "年度考核前，市里要在两份预算里选一份。削减经常性开支能省出钱来投入工程，却会失去省里的信任；保住服务、多留一般现金作储备，能缓解考核压力，却会束缚工程投入。"
    en: "Before the annual review the city must choose between two budgets. Trimming recurring spending frees cash for works but costs the province's trust; protecting services by holding more general cash in reserve eases scrutiny but ties up money for works."
  family: recurring
  trigger: { month_of_year: 9, recurring: true }   # October, before December's review
  card:
    interrupting: true
    options:
      - { id: trim, name: { zh: 削减开支, en: Trim spending } }
      - { id: protect, name: { zh: 保住服务, en: Protect services } }
  on_answer:
    - { kind: modifier, target: service_budget, months: trim_months, option: trim }
    - { kind: standing, option: trim }
    - { kind: modifier, target: reserve_months, option: protect }
    - { kind: scrutiny, option: protect }
  claims: []                             # R20 (§5.9): a design mechanic

- id: event.sweep
  name: { zh: 迎检整顿, en: A pre-inspection sweep }
  description:
    zh: "年度考核快到了，违建楼面会被扣分。突击整顿能暂时把它们遮住，但要花钱、伤外来人口的情绪，而且突击检查仍可能发现。"
    en: "The annual review is coming, and illegal floors count against you. A sweep hides them for a while, but it costs money and migrants' goodwill, and an unannounced inspection can still find them."
  family: recurring
  trigger: { month_of_year: 9, recurring: true }   # October, before December's review
  card:
    interrupting: true
    options:
      - { id: no_sweep, name: { zh: 照常, en: Carry on as usual } }
      - { id: sweep, name: { zh: 突击整顿, en: Sweep before the inspectors come } }
  on_answer:
    - { kind: sweep, option: sweep }
  claims: []                             # a design mechanic (leadership §4.4)

# ---- M5b: the other anchors (§7) ----

- id: event.bamboo_garden
  name: { zh: 竹园宾馆开业, en: The Bamboo Garden Hotel opens }
  description:
    zh: "竹园宾馆开业。它是市饮食服务公司与港商合作的第一家宾馆，也说明沿罗湖、上步的商业路已经有了起色：来谈生意的人住得下，商业和旅游的名声也就立住了。"
    en: "The Bamboo Garden Hotel opens. The municipal catering company's joint venture with a Hong Kong partner is the first of its kind, and it shows that the commercial spine toward Luohu and Shangbu has taken shape: visitors can stay, and the city's name for commerce and tourism begins to carry."
  family: anchor
  trigger: { date: 1981-01 }
  when: { commercial_corridor: true }      # R13 C2: a commercial zone is formed or an avenue exists
  unless: { fired: event.bamboo_garden.spine }
  effects:
    - { kind: standing }
    - { kind: modifier, target: investor_rate }   # the hotel's trade makes the city better known
  card:
    interrupting: false
    options:
      - { id: noted, name: { zh: 知道了, en: Noted } }
  claims:
    - { id: phase1.event.bamboo_garden_agreement, use: encyclopedia }
    - { id: phase1.event.bamboo_garden_opens, use: anchor_date }

- id: event.bamboo_garden.spine
  name: { zh: 竹园宾馆与商业街, en: The Bamboo Garden and a commercial spine }
  description:
    zh: "竹园宾馆开业，可沿罗湖、上步还没有一条像样的商业街：客人来了没有地方住，生意也没有门面。市里可以趁这个名声，先把商业地块和一条商业干道排出来。"
    en: "The Bamboo Garden Hotel opens, but there is still no real commercial street toward Luohu and Shangbu: visitors have nowhere to stay and trade has no frontage. The city can turn the hotel's name into a first commercial block and a commercial spine."
  family: anchor
  trigger: { date: 1981-01 }
  unless: { commercial_corridor: true, fired: event.bamboo_garden }
  card:
    interrupting: false
    options:
      - { id: plan_spine, name: { zh: 规划商业干道, en: Plan a commercial spine } }
      - { id: noted, name: { zh: 暂不张罗, en: Leave it for now } }
  on_answer:
    - { kind: modifier, target: investor_rate, factor: spine, option: plan_spine }
    - { kind: standing, option: plan_spine }
  claims:
    - { id: phase1.event.bamboo_garden_agreement, use: encyclopedia }
    - { id: phase1.event.bamboo_garden_opens, use: anchor_date }

- id: event.municipal_compound
  name: { zh: 市政府迁往上步，荔枝园旁, en: "The municipal compound moves to Shangbu, beside the lychee orchard" }
  description:
    zh: "年底，市委、市政府机关搬上上步岭的新办公楼。选址时就留下了旁边的荔枝园，低洼处后来成了湖。现在可以把这片园子和湖留作公园，也可以留给城市开发。"
    en: "At the end of the year the Party committee and municipal government move into the new office block on the Shangbu ridge. The site was chosen beside a lychee orchard, and the low hollow was turned into a lake. The orchard and lake can now be set aside as a park, or kept for building."
  family: scripted                       # the claim gives the year and says late in it; the month is a design choice
  trigger: { date: 1981-12 }
  when: { site_free: lizhi-park }        # R13 C2: no zone, structure or non-road works; a road along the edge stays
  unless: { fired: event.municipal_compound.built }
  card:
    interrupting: true
    options:
      - { id: set_aside, name: { zh: 留作荔枝公园, en: Set aside Lizhi Park } }
      - { id: keep_open, name: { zh: 留给开发, en: Keep the land open for development } }
  on_answer:
    - { kind: set_aside, site: lizhi-park, option: set_aside }
    - { kind: cost, option: set_aside }
    - { kind: standing, option: set_aside }
    - { kind: modifier, target: scrutiny_gain, option: set_aside }
  claims:
    - { id: phase1.site.municipal_government.1981_move, use: design_note }
    - { id: phase1.site.municipal_government.site_choice, use: design_note }
    - { id: phase1.landcover.1980.lychee_park_hill, use: design_note }

- id: event.municipal_compound.built
  name: { zh: 市政府迁往上步（果园已开发）, en: "The municipal compound moves to Shangbu (the orchard is built over)" }
  description:
    zh: "市委、市政府机关搬上上步岭的新办公楼。当年选址留下的荔枝园和洼地，已经被地块、建筑和工程占去，没有余地再留作公园。"
    en: "The Party committee and municipal government move into the new office block on the Shangbu ridge. The lychee orchard and hollow that the site was chosen for have already been taken by zones, buildings and works; there is no room left to set them aside as a park."
  family: scripted
  trigger: { date: 1981-12 }
  unless: { site_free: lizhi-park, fired: event.municipal_compound }
  card:
    interrupting: false
    options:
      - { id: noted, name: { zh: 知道了, en: Noted } }
  claims:
    - { id: phase1.site.municipal_government.1981_move, use: design_note }
    - { id: phase1.site.municipal_government.site_choice, use: design_note }

- id: event.land_rules
  name: { zh: 特区土地管理暂行规定施行, en: The land-use rules take effect }
  description:
    zh: "特区土地管理暂行规定施行。此后城市收取的土地使用费按这套规定执行。"
    en: "The zone's land-use rules take effect. From now on the land-use fees the city collects follow these rules."
  family: anchor
  trigger: { date: 1982-01 }             # the fees are the regime's dated schedule (§5.6)
  card:
    interrupting: false
    options:
      - { id: noted, name: { zh: 知道了, en: Noted } }
  claims:
    - { id: phase1.event.land_rules_1981, use: anchor_date }

- id: event.second_line
  name: { zh: 特区管理线动工, en: Work begins on the second-line fence }
  description:
    zh: "特区管理线开始动工。沿线查得紧，违建楼面和越线的人就少，但进出也慢；沿线放得松，货和人来得快，上级却会问起边界上的秩序。试玩不模拟这条管理线本身，只记下市里的姿态。"
    en: "Work begins on the second-line fence. Tight checks along the line hold down illegal floors and crossings, but slow everything that enters; a looser line keeps goods and people moving, and the province asks about order at the border. The slice does not model the fence itself, only the city's posture."
  family: anchor
  trigger: { date: 1982-06 }
  card:
    interrupting: false
    options:
      - { id: order, name: { zh: 沿线从严检查, en: Check the line strictly } }
      - { id: trade, name: { zh: 保持货客畅通, en: Keep goods and people moving } }
  on_answer:
    - { kind: modifier, target: scrutiny_gain, factor: order, option: order }
    - { kind: modifier, target: investor_rate, factor: trade, option: trade }
  claims:
    - { id: phase1.event.second_line_construction, use: anchor_date }

- id: event.corps_deployment
  name: { zh: 基建工程兵大部队调深, en: The main engineering corps deployment }
  description:
    zh: "一支基建工程兵大部队可以调来支援城市建设。接收后，施工力量从此大增。"
    en: "A large engineering corps deployment is offered to the city's works. Taking them on adds a large, lasting force to the construction pool."
  family: scripted                       # not an anchor: the claim gives the year and says autumn, so the month
  trigger: { date: 1982-09 }             # is a design choice within that season; it needs a source to be an anchor
  card:
    interrupting: true
    options:
      - { id: accept, name: { zh: 接收, en: Take them on } }
      - { id: decline, name: { zh: 婉拒, en: Decline } }
  on_answer:
    - { kind: crew_arrival, team: team.engineering_corps, option: accept }   # R9 (§5.6): permanent
  claims:
    - { id: phase1.event.construction_corps_arrival, use: design_note }

- id: event.corps_transfer
  name: { zh: 基建工程兵集体转业, en: The engineering corps converts into municipal companies }
  description:
    zh: "一九八三年九月十五日，基建工程兵集体转业，改编为市属建筑企业。近两万人的队伍（不是全市二十万建设大军）从此留在深圳。是把他们编成市属建筑公司、留住这支队伍，还是推行竞争性的工程承包、把市里的编制压小，现在要定下来。"
    en: "On 15 September 1983 the Capital Construction Engineering Corps is collectively transferred and becomes municipal construction enterprises. The contingent of nearly twenty thousand (not the province's two hundred thousand construction workers) now stays in Shenzhen. The city must decide whether to organize them into municipal companies and keep the workforce, or push competitive contracting and keep its own establishment lean."
  family: anchor
  trigger: { date: 1983-09 }
  when: { team_active: team.engineering_corps }     # R13 C2: the 1982 deployment was taken
  unless: { fired: event.corps_transfer.note }
  card:
    interrupting: true
    options:
      - { id: organize, name: { zh: 编为市属建筑公司, en: Organize municipal construction companies } }
      - { id: market, name: { zh: 推行竞争承包, en: Push competitive contracting } }
  on_answer:
    - { kind: crew_arrival, team: team.municipal_construction, option: organize }
    - { kind: cost, option: organize }
    - { kind: standing, option: organize }
    - { kind: modifier, target: cohort_crew, factor: market_pace, option: market }
    - { kind: modifier, target: investor_rate, factor: market_rate, option: market }
  claims:
    - { id: phase1.event.construction_corps_transfer, use: anchor_date }
    - { id: phase1.event.construction_corps_arrival, use: design_note }

- id: event.corps_transfer.note
  name: { zh: 基建工程兵集体转业（未驻深）, en: The engineering corps transfer (no deployment here) }
  description:
    zh: "一九八三年九月十五日，基建工程兵集体转业，改编为市属建筑企业。市里当年没有接收那支大部队，所以这里没有队伍可以改编，也没有留下的施工力量。"
    en: "On 15 September 1983 the Capital Construction Engineering Corps is collectively transferred and becomes municipal construction enterprises. The city declined the main deployment in 1982, so there is no contingent here to convert and no workforce retained."
  family: anchor
  trigger: { date: 1983-09 }
  unless: { team_active: team.engineering_corps, fired: event.corps_transfer }
  card:
    interrupting: false
    options:
      - { id: noted, name: { zh: 知道了, en: Noted } }
  claims:
    - { id: phase1.event.construction_corps_transfer, use: anchor_date }

- id: event.temporary_residence
  name: { zh: 特区暂住证暂行规定, en: The temporary-residence rules }
  description:
    zh: "新规定明确了在特区暂住要办的手续。执行的宽严会影响外来人口来多少。"
    en: "New rules set how temporary residence in the zone is documented. How strictly you apply them changes how many migrants come."
  family: anchor
  trigger: { date: 1983-07 }
  card:
    interrupting: false
    options:
      - { id: standard, name: { zh: 照章办理, en: Standard approvals } }
      - { id: strict, name: { zh: 从严办理, en: Strict approvals } }
  on_answer:
    - { kind: set_permit }
  claims:
    - { id: phase1.event.temporary_residence_documents, use: anchor_date }

# ---- R9 (§5.8): the news layer. No card, no pause; shown in the next briefing (§11.2). Design and calendar:
# docs/design/systems/prologue-flavor-and-news.md §3-§4. Every fact cites a sourced claim (use: encyclopedia);
# a quotation is a claim's own quote, shortened. The two opening letters are fiction that carries cited facts. ----

- id: news.1979q1.assignment
  name: { zh: 省委组织部介绍信, en: A letter from the Provincial Organization Department }
  family: news
  trigger: { prologue_turn: 0 }          # the opening letters fire at init with the turn-0 beats (§5.8)
  news: { desk: province, tone: opening }
  text:
    zh: "兹介绍×××同志前往深圳市革命委员会工作。该同志政治可靠，熟悉财经与城建，请予接洽。省里已决定将深圳改为省辖市，任务繁重。望到职后，依靠市委领导，团结原有干部，先把情况摸清，再定章程。\\n\\n此致革命敬礼。\\n中共广东省委组织部\\n一九七九年一月。"
    en: "Comrade ××× is assigned to the Shenzhen Municipal Revolutionary Committee. Politically reliable, with experience in finance and construction. Please receive this comrade. The province has decided to make Shenzhen a provincial municipality, with heavy duties. On arrival, work under the Municipal Party Committee, respect the cadres already here, and understand conditions before setting rules.\\n\\nWith revolutionary greetings,\\nOrganization Department,\\nCPC Guangdong Provincial Committee, January 1979."
  claims:
    - { id: phase1.politics.province_decision_1979, use: encyclopedia }

- id: news.1979q1.office_note
  name: { zh: 市革委会办公室便笺, en: A note from the Revolutionary Committee office }
  family: news
  trigger: { prologue_turn: 0 }
  news: { desk: city, tone: opening }
  text:
    zh: "同志：县里的印封了，市里的印还没刻好。你先用这张便条。省里让我们先按“出口基地”做方案。“特区”这个名字，等北京定了再说，先不要对外讲。眼下三件事：一、把地图挂起来。罗湖、上步、深圳墟，哪块地是谁的，哪条路通哪里，先弄清楚。二、选一块能开工的地。不要贪大，先把水、电、路通到地边。三、账上只有省里的补助，没有余钱。花每一笔，都要想着明年省里少给怎么办。饭堂在楼下，饭票自理。此致革命敬礼。市革委会办公室，一九七九年一月。"
    en: "Comrade: the county seal is sealed up; the city's seal is not yet cut. Use this note for now. The province wants us to plan on the basis of an “export base”. The name “special zone” will wait for Beijing; do not use it in public yet. Three things for now. 1. Hang the map: find out who holds each plot in Luohu, Shangbu and the old market, and which road goes where. 2. Choose one piece of land you can actually start on. Do not be ambitious: get water, power and road to its edge first. 3. The account holds the provincial grant and little else. For every yuan you spend, ask what happens when the grant is smaller next year. The canteen is downstairs; meal tickets are your own. With revolutionary greetings, Office of the Municipal Revolutionary Committee, January 1979."
  claims:
    - { id: phase1.politics.city_reply_1979, use: encyclopedia }

- id: news.1979q1.wage_growth
  name: { zh: 职工工资逐年提高, en: Wages rise year by year }
  family: news
  trigger: { date: 1979-01 }
  news: { desk: city, tone: texture }
  text:
    zh: "全市职工年平均工资769元。随着建设铺开和物价上涨，工资逐年上调：奖金、津贴和新的工资形式陆续出现。"
    en: "The city's staff and workers average 769 yuan a year. As the building spreads and prices rise, pay is raised year by year: bonuses, allowances and new wage forms appear."
  effects:                               # R11b (§5.14): the dated nominal-wage path (a timed modifier, params below)
    - { kind: modifier, target: wage_drift }
  claims:
    - { id: phase1.wage.city.urban_units.1979, use: encyclopedia }
    - { id: phase1.wage.city.urban_units.1980, use: encyclopedia }

- id: news.1979q1.city_reply
  name: { zh: 国务院批复：宝安县改设深圳市, en: "The State Council's reply: Bao'an becomes Shenzhen City" }
  family: news
  trigger: { date: 1979-03 }
  news: { desk: province, tone: opening }
  text:
    zh: "国务院批复：将宝安县改设为深圳市，市革命委员会驻深圳。省委一月间已作出撤县设市的决定。"
    en: "The State Council has replied: Bao'an County becomes Shenzhen City, and the municipal revolutionary committee sits at Shenzhen. The provincial committee had decided on the change in January."
  claims:
    - { id: phase1.politics.city_reply_1979, use: encyclopedia }
    - { id: phase1.politics.province_decision_1979, use: encyclopedia }

- id: news.1979q2.zone_name
  name: { zh: 中央工作会议：“还是叫特区好”, en: "The work conference: call it a special zone" }
  family: news
  trigger: { date: 1979-04 }
  news: { desk: beijing, tone: relief }
  text:
    zh: "四月中央工作会议上，广东请求先走一步。邓小平说：“还是叫特区好……中央没有钱，可以给些政策，你们自己去搞，杀出一条血路来。”"
    en: "At the April central work conference Guangdong asked to go first. Deng Xiaoping said it should be called a special zone: the centre had no money, but could give policy, and Guangdong should go and do it itself."
  claims:
    - { id: phase1.politics.central_work_conference_1979, use: encyclopedia }

- id: news.1979q3.document_50
  name: { zh: 中央50号文件：特殊政策、灵活措施, en: "Document 50: special policies, flexible measures" }
  family: news
  trigger: { date: 1979-07 }
  news: { desk: province, tone: relief }
  text:
    zh: "中央50号文件下达：对广东、福建两省对外经济活动实行特殊政策和灵活措施。"
    en: "Central Document 50 is issued: Guangdong and Fujian may use special policies and flexible measures in their foreign economic activity."
  claims:
    - { id: phase1.politics.special_policies_1979, use: encyclopedia }

- id: news.1979q3.organs
  name: { zh: 市级机构六十一个, en: Sixty-one municipal organs }
  family: news
  trigger: { date: 1979-08 }
  news: { desk: city, tone: texture }
  text:
    zh: "市级机构定为61个，比原来的宝安县机关多12个。"
    en: "The city now has 61 municipal organs, twelve more than the old Bao'an county offices."
  claims:
    - { id: phase1.local.city_organs_1979, use: encyclopedia }

- id: news.1979q4.provincial_city
  name: { zh: 深圳升格为地区一级省辖市, en: Shenzhen becomes a prefecture-level provincial city }
  family: news
  trigger: { date: 1979-11 }
  news: { desk: province, tone: relief }
  text:
    zh: "深圳市升格为地区一级的省辖市，由广东省委直接领导，政权机关仍称深圳市革命委员会。从明年一月一日起，市里的计划直接列入省的计划。"
    en: "Shenzhen becomes a prefecture-level municipality under the provincial committee's direct leadership; its organ of government is still the Municipal Revolutionary Committee. From 1 January the city's plans go straight onto the province's list."
  effects:                               # the province now plans for, and supplies, the city directly (revision plan §4.4)
    - { kind: unlock, key: power.purchase }
  claims:
    - { id: phase1.politics.provincial_city_1979, use: encyclopedia }

- id: news.1980q1.east_lake
  name: { zh: 东湖丽苑：以地换资, en: "East Lake Garden: land for capital" }
  family: news
  trigger: { date: 1980-02 }             # the sale's month; the signing's day is in conflict (31 Dec / 1 Jan)
  news: { desk: city, tone: texture }
  text:
    zh: "市里出让土地使用权，港商出钱盖楼并负责销售，利润按85%、15%分成。因为出租土地还不合法，合同按补偿贸易签。第一期108套在香港三天卖完。"
    en: "The city supplies the land use, a Hong Kong developer the money and the sales, and the profit is split 85:15. Leasing land is not yet lawful, so the contract is signed as compensation trade. The first 108 flats sold out in Hong Kong in three days."
  claims:
    - { id: phase1.local.donghu_liyuan_contract_1979, use: encyclopedia }
    - { id: phase1.local.donghu_liyuan_sales_1980, use: encyclopedia }

- id: news.1980q2.build_shenzhen_first
  name: { zh: 先把深圳特区建设好, en: Build the Shenzhen zone first }
  family: news
  trigger: { date: 1980-05 }
  news: { desk: beijing, tone: relief }
  text:
    zh: "中央批转两省会议纪要：广东应首先集中力量把深圳特区建设好，其次是珠海；“出口特区”改称“经济特区”，特区主要是实行市场调节。"
    en: "The centre approves the two-province minutes: Guangdong is to concentrate first on building the Shenzhen zone, then Zhuhai. “Export zone” becomes “special economic zone”, and the zone is to rely mainly on market regulation."
  claims:
    - { id: phase1.politics.shenzhen_first_1980, use: encyclopedia }
    - { id: phase1.politics.sez_market_1980, use: encyclopedia }

- id: news.1980q4.newspaper_decision
  name: { zh: 市委决定办一份报纸, en: The city decides to found a newspaper }
  family: news
  trigger: { date: 1980-11 }
  news: { desk: city, tone: texture }
  text:
    zh: "市委常委会决定，由市委宣传部负责筹办一份报纸。"
    en: "The Municipal Party Committee's standing committee decides that the city will found a newspaper, with the propaganda department in charge."
  claims:
    - { id: phase1.local.sztqb_decision_1980, use: encyclopedia }

- id: news.1981q1.shekou_slogan
  name: { zh: 时间就是金钱，效率就是生命, en: "Time is money, efficiency is life" }
  family: news
  trigger: { date: 1981-03 }
  news: { desk: city, tone: texture }
  text:
    zh: "蛇口工业区的袁庚提出口号：“时间就是金钱，效率就是生命”。口号引起争议，写着它的木牌后来几度拆下又竖起。"
    en: "Yuan Geng of the Shekou industrial zone puts out a slogan: “Time is money, efficiency is life”. It is controversial, and the board that carries it will be taken down and put up again more than once."
  claims:
    - { id: phase1.local.shekou_slogan_1981, use: encyclopedia }
    - { id: phase1.local.shekou_slogan_sign_1981, use: encyclopedia }

- id: news.1981q2.newspaper_trial
  name: { zh: 《深圳特区报》试刊, en: The Special Zone Daily's trial issue }
  family: news
  trigger: { date: 1981-06 }
  news: { desk: city, tone: texture }
  text:
    zh: "《深圳特区报》出了第一期试刊。市里没有印刷厂，报纸在香港印；报头是红色的，头版登广告。"
    en: "The Shenzhen Special Zone Daily prints its first trial issue. The city has no press, so it is printed in Hong Kong; the masthead is red and the front page carries advertising."
  claims:
    - { id: phase1.local.sztqb_trial_1981, use: encyclopedia }

- id: news.1981q3.document_27
  name: { zh: 中央27号文件：经济特区，不是政治特区, en: "Document 27: economic zones, not political ones" }
  family: news
  trigger: { date: 1981-07 }
  news: { desk: beijing, tone: relief }
  text:
    zh: "中央27号文件批转特区工作会议纪要：“我国特区是经济特区，不是政治特区。”深圳特区应成立特区人民政府，归省直接领导，并恢复宝安县建制。"
    en: "Central Document 27 approves the zones' work-meeting minutes: “Our special zones are economic special zones, not political special zones.” Shenzhen is to set up a zone people's government under the province's direct leadership, and Bao'an County is to be restored."
  claims:
    - { id: phase1.politics.sez_not_concession_1981, use: encyclopedia }
    - { id: phase1.politics.sez_government_1981, use: encyclopedia }

- id: news.1981q4.government
  name: { zh: 深圳市人民政府, en: "The Shenzhen Municipal People's Government" }
  family: news
  trigger: { date: 1981-12 }
  news: { desk: city, tone: relief }
  text:
    zh: "十月，深圳市经济特区人民政府正式成立，深圳市革命委员会取消。十二月，经国务院批准，定名为深圳市人民政府。"
    en: "In October the Shenzhen Special Economic Zone People's Government was established and the Revolutionary Committee abolished. In December, with the State Council's approval, it takes the name Shenzhen Municipal People's Government."
  claims:
    - { id: phase1.local.sez_government_1981_10, use: encyclopedia }
    - { id: phase1.local.sz_gov_rename_1981_12, use: encyclopedia }

- id: news.1981q4.chenyun
  name: { zh: 陈云：特区第一位的任务是总结经验, en: "Chen Yun: the zones' first task is to sum up experience" }
  family: news
  trigger: { date: 1981-12 }
  news: { desk: beijing, tone: warning }
  text:
    zh: "在省市区第一书记座谈会上，陈云说：“特区第一位的任务是认真总结经验”，特区暂时不再增加。"
    en: "At the forum of provincial first secretaries, Chen Yun said the zones' first task is to sum up experience conscientiously, and that no new zones should be added."
  effects:                               # R9 (revision plan §4.4): the weather turns; params.events.<id>
    - { kind: modifier, target: investor_rate }
  claims:
    - { id: phase1.politics.chenyun_summary_1981, use: encyclopedia }

- id: news.1982q1.concession_material
  name: { zh: 旧中国租界的由来, en: The origin of the old concessions }
  family: news
  trigger: { date: 1982-02 }             # the forum's month; the newspaper route and January date stay in the conflict
  news: { desk: beijing, tone: warning }
  text:
    zh: "中央书记处召开广东、福建两省座谈会，会上推荐印发了一份关于旧中国租界由来的材料。陈云批示：“此件发全国各省市。对于办经济特区，要警惕这类问题。”一月，中央已发出打击走私的紧急通知。"
    en: "The Central Secretariat has held the Guangdong–Fujian forum and circulated a compilation on the origin of the old foreign concessions. Chen Yun's instruction: send it to every province; in special-zone work, be on guard against this kind of problem. In January the centre had already issued an emergency notice against smuggling."
  effects:                               # R9: the storm's modifiers; the card that follows chooses a posture
    - { kind: modifier, target: investor_rate }
    - { kind: modifier, target: scrutiny_gain }
    # R10d (phase1-slice §5.13): with the smuggling notice in the news, how freely goods come in becomes the city's
    # call. A game gate on this beat's date, not a claim that a quota rule began then (design_note)
    - { kind: unlock, key: tools.import_quota }
  claims:
    - { id: phase1.politics.two_provinces_meeting_1982, use: encyclopedia }
    - { id: phase1.politics.concession_material_1982, use: encyclopedia }
    - { id: phase1.politics.chenyun_concession_warning_1982, use: encyclopedia }
    - { id: phase1.politics.smuggling_notice_1982, use: encyclopedia }

- id: news.1982q2.economic_crime
  name: { zh: 打击经济领域严重犯罪活动的决定, en: The decision against serious economic crime }
  family: news
  trigger: { date: 1982-04 }
  news: { desk: beijing, tone: warning }
  text:
    zh: "中央作出打击经济领域严重犯罪活动的决定：实行对外开放和对内搞活经济的政策，必须坚持以计划经济为主、市场调节为辅；这一政策决不会因打击犯罪而改变和动摇。"
    en: "The centre decides on a campaign against serious economic crime. Opening up and enlivening the economy must keep to planning first and market regulation second; the policy itself, it says, will not change or waver because of the campaign."
  claims:
    - { id: phase1.politics.economic_crime_1982, use: encyclopedia }
    - { id: phase1.politics.open_door_unchanged_1982, use: encyclopedia }

- id: news.1982q2.newspaper_launch
  name: { zh: 《深圳特区报》正式创刊, en: The Special Zone Daily is launched }
  family: news
  trigger: { date: 1982-05 }
  news: { desk: city, tone: texture }
  text:
    zh: "试刊五期之后，《深圳特区报》正式创刊。"
    en: "After five trial issues, the Shenzhen Special Zone Daily is formally launched."
  claims:
    - { id: phase1.local.sztqb_founded_1982, use: encyclopedia }

- id: news.1982q3.wage_reform
  name: { zh: 特区企业试行新的工资制度, en: The zone pilots a new wage system }
  family: news
  trigger: { date: 1982-07 }
  news: { desk: city, tone: texture }
  text:
    zh: "特区在合资、合作和外商独资企业试行新的工资制度：劳务费中七成用于工资，其余用于保险和福利。工资不再只是固定的级别工资。"
    en: "In joint, cooperative and wholly foreign-owned enterprises the zone pilots a new wage system: seven tenths of the labour service fee goes to wages, the rest to insurance and welfare. Pay is no longer only a fixed grade wage."
  effects:                               # R11b (§5.14): a dated wage-policy step, a timed drift (params.events.<id>)
    - { kind: modifier, target: wage_drift }
  claims:
    - { id: phase1.wage.sez.foreign_enterprise_labour_fee_share, use: encyclopedia }

- id: news.1982q3.census
  name: { zh: 第三次全国人口普查, en: The third national census }
  family: news
  trigger: { date: 1982-07 }
  news: { desk: city, tone: texture }
  text:
    zh: "第三次全国人口普查以七月一日零时为标准时间登记。市里第一次有了一份全市的人口普查数。"
    en: "The third national census takes midnight on 1 July as its moment. For the first time the city has a census count of its own people."
  claims:
    - { id: phase1.local.census_1982, use: encyclopedia }
    - { id: phase1.local.census_total_1982, use: design_note }   # context only: the count is never shown or targeted

- id: news.1982q3.congress
  name: { zh: 十二大：建设有中国特色的社会主义, en: "The Twelfth Congress: socialism with Chinese characteristics" }
  family: news
  trigger: { date: 1982-09 }
  news: { desk: beijing, tone: texture }
  text:
    zh: "党的十二大开幕。邓小平说：“走自己的道路，建设有中国特色的社会主义。”大会报告提出，力争使全国工农业的年总产值翻两番。"
    en: "The Twelfth Party Congress opens. Deng Xiaoping says China will take its own road and build socialism with Chinese characteristics. The congress report sets a target of quadrupling gross industrial and agricultural output."
  claims:
    - { id: phase1.politics.12th_congress_1982, use: encyclopedia }
    - { id: phase1.politics.output_target_1982, use: encyclopedia }

- id: news.1982q4.storm_passes
  name: { zh: 特区要办, en: The zone is to be run }
  family: news
  trigger: { date: 1982-12 }
  news: { desk: beijing, tone: relief }
  text:
    zh: "十月，陈云批准了广东试办特区的总结：“特区要办，必须不断总结经验，力求使特区办好。”十二月，中央新的特区工作纪要提出：特区要有更多的自主权，深圳、珠海要逐步办成综合性特区。"
    en: "In October Chen Yun approved Guangdong's summary of the trial zones: the zone must be run, with experience constantly summed up. In December new central minutes give the zones more autonomy, and make Shenzhen and Zhuhai comprehensive zones of industry, commerce, agriculture, housing and tourism."
  effects:                               # more autonomy once the summary is approved (revision plan §4.4)
    - { kind: unlock, key: intensity.high }
    - { kind: modifier, target: investor_rate }
  claims:
    - { id: phase1.politics.chenyun_summary_1982, use: encyclopedia }
    - { id: phase1.politics.new_50_1982, use: encyclopedia }
    - { id: phase1.politics.sez_comprehensive_1982, use: encyclopedia }

- id: news.1983q1.hu_visit
  name: { zh: 胡耀邦视察深圳, en: Hu Yaobang visits Shenzhen }
  family: news
  trigger: { date: 1983-02 }
  news: { desk: beijing, tone: relief }
  text:
    zh: "胡耀邦视察深圳，要求创新：“新事新办、特事特办、立场不变、方法全新。”此行没有公开报道。"
    en: "Hu Yaobang has visited Shenzhen and told the city to innovate: new things handled in new ways, special things handled specially, the stand unchanged, the methods wholly new. The trip is not publicly reported."
  claims:
    - { id: phase1.politics.hu_yaobang_1983, use: encyclopedia }

- id: news.1983q2.deng_relay
  name: { zh: 谷牧转达：特区办得不错, en: "Gu Mu relays: the zones are doing well" }
  family: news
  trigger: { date: 1983-06 }
  news: { desk: beijing, tone: relief }
  text:
    zh: "谷牧转达邓小平的意见：特区“现在办得不错，中外承认，不存在抹掉不干的问题”。"
    en: "Gu Mu relays Deng Xiaoping's view: the zones are doing well, are recognised at home and abroad, and there is no question of abolishing them."
  claims:
    - { id: phase1.politics.deng_via_gumu_1983, use: encyclopedia }

- id: news.1983q3.strike_hard
  name: { zh: 严厉打击刑事犯罪活动, en: The campaign against serious crime }
  family: news
  trigger: { date: 1983-08 }
  news: { desk: beijing, tone: warning }
  text:
    zh: "中央作出严厉打击刑事犯罪活动的决定，开始为期三年的“严打”，依法“从重从快”。"
    en: "The centre decides on a three-year campaign against serious crime, to be prosecuted heavily and quickly under the law."
  effects:
    - { kind: modifier, target: scrutiny_gain }
  claims:
    - { id: phase1.politics.strike_hard_1983, use: encyclopedia }

- id: news.1983q3.university
  name: { zh: 深圳大学开学, en: Shenzhen University opens }
  family: news
  trigger: { date: 1983-09 }
  news: { desk: city, tone: texture }
  text:
    zh: "深圳大学在深圳戏院举行成立暨首届开学典礼：216名学生，四个系，校园还在建设中。"
    en: "Shenzhen University holds its founding and first opening ceremony in the Shenzhen Theatre: 216 students in four departments, on a campus still being built."
  claims:
    - { id: phase1.local.szu_opens_1983, use: encyclopedia }

# ---- R9 (§5.8): the cards that follow the news. Their options are postures, not outcomes; the numbers are
# params.events.<id> placeholders. The text keeps to the claims; the options are game choices, not history. ----

- id: event.1981q1.slogan
  name: { zh: 要不要支持蛇口的口号, en: "Shekou's slogan: do we back it?" }
  description:
    zh: "蛇口的口号引起争议。市里表态支持，民间建房的人会干得更快，上级也看在眼里；不表态，什么也不变。"
    en: "Shekou's slogan is controversial. If the city backs it, the private builders work faster, and the province notices; if it says nothing, nothing changes."
  family: anchor
  trigger: { date: 1981-03 }             # the slogan's claimed month (news.1981q1.shekou_slogan)
  card:
    interrupting: false
    lapse: decline
    options:
      - { id: decline, name: { zh: 不表态, en: Say nothing } }
      - { id: endorse, name: { zh: 表态支持, en: Back it } }
  on_answer:
    - { kind: modifier, target: cohort_crew, option: endorse }
    - { kind: standing, option: endorse }
  claims:
    - { id: phase1.local.shekou_slogan_1981, use: encyclopedia }

- id: event.1982q1.concession_storm
  name: { zh: 省里要一份总结, en: The province wants a summary }
  description:
    zh: "关于旧中国租界的材料在各省传阅，陈云批示要警惕这类问题。省里要你们写一份总结。写什么、怎么写，北京在看。你只能选一个姿态，争论不由你来了结。"
    en: "The compilation on the old concessions is circulating, with Chen Yun's instruction to be on guard. The province wants your summary. What you write, and how, is being read in Beijing. You can choose a posture; you cannot settle the argument."
  family: anchor
  trigger: { date: 1982-02 }             # follows news.1982q1.concession_material, the same month
  card:
    interrupting: true
    options:
      - { id: honest, name: { zh: 如实写, en: Write it honestly } }
      - { id: public, name: { zh: 公开反驳, en: Answer in public } }
      - { id: numbers, name: { zh: 只报数字, en: Send numbers only } }
  on_answer:                             # the storm's modifiers end sooner or later; the public answer costs scrutiny
    - { kind: modifier_shift, source: news.1982q1.concession_material, months: shift_honest, option: honest }
    - { kind: scrutiny, option: public }
    - { kind: modifier_shift, source: news.1982q1.concession_material, months: shift_numbers, option: numbers }
  claims:
    - { id: phase1.politics.concession_material_1982, use: encyclopedia }
    - { id: phase1.politics.chenyun_concession_warning_1982, use: encyclopedia }
    - { id: phase1.politics.two_provinces_meeting_1982, use: encyclopedia }

- id: event.1983q4.rectification
  name: { zh: 整党, en: Rectifying the party }
  description:
    zh: "十二届二中全会决定整党。邓小平说，思想战线不能搞精神污染。省里要你们组织学习。怎么组织，会影响上级对你的关注。"
    en: "The second plenum has decided to rectify the party. Deng Xiaoping says the ideological front must not produce spiritual pollution. The province wants you to organise the study. How you do it changes how closely you are watched."
  family: anchor
  trigger: { date: 1983-10 }
  card:
    interrupting: true
    options:
      - { id: follow, name: { zh: 按规定学习, en: Follow the schedule } }
      - { id: strict, name: { zh: 从严检查, en: Check strictly } }
      - { id: transmit, name: { zh: 只传达, en: Transmit only } }
  on_answer:                             # a scrutiny_gain modifier by option (revision plan §4.4)
    - { kind: modifier, target: scrutiny_gain, factor: follow, option: follow }
    - { kind: modifier, target: scrutiny_gain, factor: strict, option: strict }
    - { kind: modifier, target: scrutiny_gain, factor: transmit, option: transmit }
  claims:
    - { id: phase1.politics.rectification_1983, use: encyclopedia }
    - { id: phase1.politics.spiritual_pollution_1983, use: encyclopedia }

# ---- M5b: milestones ----

- id: event.first_zone
  name: { zh: 第一个工业区投产, en: The first industrial zone opens }
  description:
    zh: "你规划的区块里第一家企业开工投产。"
    en: "The first firm in one of your zones has opened."
  family: milestone
  trigger: { condition: first_zone_firm_open }
  effects:
    - { kind: standing }
  card:
    interrupting: false
    options:
      - { id: noted, name: { zh: 知道了, en: Noted } }
  claims: []

- id: event.mandate_met
  name: { zh: 特区任务完成, en: "The zone's mandate is met" }
  family: milestone
  trigger: { condition: first_zone_firm_open }
  requires: investors.sez                # after the SEZ opens
  effects:
    - { kind: unlock, key: mandate.met }
    - { kind: standing }
  claims: []

- id: event.shekou_poach
  name: { zh: 投资者转投蛇口, en: An investor goes to Shekou }
  description:
    zh: "一位你没能安置的投资者转去了蛇口。蛇口每拿走一家，你的城市就少一家企业和它的岗位。"
    en: "An investor you could not place has gone to Shekou instead. Each one Shekou takes is a firm, and its jobs, that your city will not have."
  family: milestone
  trigger: { condition: shekou_captured }   # M5a's capture, shown the first time it happens
  card:
    interrupting: false
    options:
      - { id: noted, name: { zh: 知道了, en: Noted } }
  claims: []

# ---- M5b: emergent events, each drawn from the events stream ----

- id: event.orders_surge
  name: { zh: 香港订单激增, en: Hong Kong orders surge }
  family: emergent
  trigger: { hazard: 0.02, from_turn: 4, recurring: true }
  effects:
    - { kind: offer, archetype: investor.hk_processing }   # a firm wants capacity now: an extra offer
  claims: []

- id: event.orders_slump
  name: { zh: 香港订单下滑, en: Hong Kong orders slump }
  description:
    zh: "香港的订单一时下滑。订单恢复之前，加工企业的生产和招工都会减少。"
    en: "Hong Kong's orders fall for a while. Until they recover, processing firms produce less and hire fewer workers."
  family: emergent
  trigger: { hazard: 0.02, from_turn: 4, recurring: true }
  effects:
    - { kind: orders }
  card:
    interrupting: false
    options:
      - { id: noted, name: { zh: 知道了, en: Noted } }
  claims: []

- id: event.fire
  name: { zh: 厂房宿舍火灾, en: A fire in a factory with dormitories }
  description:
    zh: "一间楼上住人的厂房起火，今年考核的秩序一项会因此不及格。抚恤整改要花钱；低调处理会引起上级关注。"
    en: "A fire breaks out in a factory with dormitories, and this year's review will fail its order check because of it. Compensating and refitting cost money; keeping it quiet draws the province's attention."
  family: emergent
  trigger: { hazard: 0.01, condition: firm_open }
  effects:
    - { kind: veto, reason: order_check }   # that year's review fails its order check
  card:
    interrupting: false
    lapse: noted                         # ignored, it is that choice
    options:
      - { id: compensate, name: { zh: 抚恤整改, en: Compensate and refit } }
      - { id: noted, name: { zh: 低调处理, en: Keep it quiet } }
  on_answer:
    - { kind: cost, option: compensate }
    - { kind: scrutiny, option: noted }
  claims: []

- id: event.escapes
  name: { zh: 偷渡外逃, en: Escapes to Hong Kong }
  description:
    zh: "有人偷渡去香港，消息在传开。加强巡逻要花钱；不予声张会引起上级关注。"
    en: "People are crossing to Hong Kong without permission, and word of it travels. More patrols cost money; saying nothing draws the province's attention."
  family: emergent
  trigger: { hazard: 0.2, from_turn: 1 }
  until: investors.sez                   # before the SEZ; the outflow itself is not modelled (§5.8)
  card:
    interrupting: false
    lapse: noted                         # ignored, it is that choice
    options:
      - { id: patrols, name: { zh: 加强边防巡逻, en: More border patrols } }
      - { id: noted, name: { zh: 不予声张, en: Say nothing } }
  on_answer:
    - { kind: cost, option: patrols }
    - { kind: scrutiny, option: noted }
  claims:
    - { id: phase1.event.escapes_1979, use: design_note }   # a lead: no figure or month is claimed

- id: event.petition
  name: { zh: 村民上访, en: A village petition over compensation }
  description:
    zh: "土地正在平整的村民为补偿上访。补足补偿要花钱；按原方案办，事情会往上反映。"
    en: "Villagers whose land is being formed petition over their compensation. Topping it up costs money; keeping to the plan lets the complaint go up the line."
  family: emergent
  trigger: { hazard: 0.05, condition: village_works, recurring: true }   # R9 (§5.8): only for the player's works
  card:
    interrupting: false
    lapse: noted                         # ignored, it is that choice
    options:
      - { id: compensate, name: { zh: 补足补偿, en: Top up the compensation } }
      - { id: noted, name: { zh: 按原方案, en: Keep to the plan } }
  on_answer:
    - { kind: cost, option: compensate }
    - { kind: scrutiny, option: noted }
  claims: []

# ---- M5b: the closing visit ----

- id: event.deng_visit
  name: { zh: 邓小平首次视察深圳经济特区, en: "Deng Xiaoping's first visit to the Shenzhen SEZ" }
  description:
    zh: "邓小平首次视察深圳经济特区。试玩到此结束，卡片把游戏的结局与这次视察的史实并列。"
    en: "Deng Xiaoping makes his first visit to the Shenzhen SEZ. The slice ends here, and the card sets the game's verdict beside the documented fact of the visit."
  family: anchor
  trigger: { date: 1984-01 }             # in the events step, before that month's finance: the end-1983 state
  effects:
    - { kind: end_run }                  # the card shows the documented fact of the visit beside the game's verdict
  card:
    interrupting: true
    options:
      - { id: noted, name: { zh: 知道了, en: Noted } }
  claims:
    - { id: phase1.event.deng_first_visit, use: anchor_date }

# ---- R9.2 (revision plan, tempo): the 1982 investment programme ----

- id: event.investment_programme
  name: { zh: 1982年基建投资, en: The 1982 investment programme }
  description:
    zh: "省里和市里把1982年定为大建设年：一支基建队伍开进特区，几笔投资同时落地。接住它，工地就能同时铺开；银行也开出了基建贷款额度，钱和人都要现在定下来。"
    en: "The province and the city make 1982 a big construction year: an investment corps moves in and several projects are funded at once. The state bank opens a construction credit line as well. Taking it on lets more sites open together, but the money and the crews are committed now."
  family: scripted                       # the year is remembered; the month within it is a design choice
  trigger: { date: 1982-01 }
  effects:
    # R11a (§5.14): the state bank's construction line opens with the programme; the card decides whether to take the
    # programme (its crews and investor push), not whether the line exists
    - { kind: unlock, key: finance.credit }
  card:
    interrupting: true
    options:
      - { id: accept, name: { zh: 接住这一轮, en: Take the programme } }
      - { id: decline, name: { zh: 按自己的节奏, en: Keep to our own pace } }
      - { id: accept_credit, name: { zh: 接住这一轮，并在基建贷款上支一笔, en: "Take the programme, and draw on the construction line" } }
  on_answer:
    - { kind: crew_arrival, team: team.investment_corps, option: accept }   # R9.2: permanent capacity
    - { kind: modifier, target: investor_rate, option: accept }             # R9.2: the year's investment push
    - { kind: cost, option: accept }
    - { kind: crew_arrival, team: team.investment_corps, option: accept_credit }
    - { kind: modifier, target: investor_rate, option: accept_credit }
    - { kind: cost, option: accept_credit }
    - { kind: credit_draw, option: accept_credit }                          # R13 C2: an optional bank draw
  claims:
    - { id: phase1.event.construction_corps_arrival, use: design_note }
`,bg=`# The slice's fiscal regimes (docs/design/systems/phase1-slice.md §5.6, fiscal-and-macro §4.2, §11).
# Both regimes are lead (fiscal §11): the tax rates are placeholder design guesses, flagged per regime.
# Dates live here, never in code: the grant schedule and the land-fee start are dated factors citing claims.
# M4 runs regime.county_1979 throughout; M5a's SEZ event switches to regime.contracting_1980s (§5.7, §7.1).
# The county regime lists the SEZ-era ownerships too, so every regime has a rate for every ownership; none of
# them can arrive before the SEZ.
# value_added_rate: the effective tax on a firm's value added, by ownership. local_share: the share the city keeps
# ("收入留用", phase1.fiscal.contracting_retain). land_for_recurring: whether land money may pay recurring spending.

- id: regime.county_1979
  name: { zh: 县级财政, en: County budget }
  placeholder: true
  tax: { value_added_rate: { hk_processing: 0.1, inland_soe: 0.15, joint_venture: 0.1, foreign_owned: 0.1, overseas_chinese: 0.1,
                                 local_collective: 0.15, trading_company: 0.1 },   # R10b/R10c placeholders
         local_share: 1 }
  land_fee: []                           # no land-use fees before the land rules
  land_for_recurring: grey
  construction_credit: []                # R11a (§5.14): no bank line for city works before the 1982 programme
  grant_schedule:                        # factor × params.fiscal.provincial_base_grant_per_year
    - { from: 1979-01, factor: 1 }       # funded on the 1978 base from the start (contracting_retain)
    - { from: 1983-01, factor: 0.5 }     # halved in 1983; unchanged in 1982
    - { from: 1984-01, factor: 0 }       # from 1984 the city pays from its retained revenue
  claims:
    - { id: phase1.fiscal.contracting_retain, use: fiscal_rule }
    - { id: phase1.fiscal.provincial_base.1982, use: fiscal_rule }
    - { id: phase1.fiscal.provincial_base.1983, use: fiscal_rule }
    - { id: phase1.fiscal.provincial_base.1984, use: fiscal_rule }

- id: regime.contracting_1980s
  name: { zh: 财政包干, en: Fiscal contracting }
  placeholder: true
  # the SEZ's incentive: lower rates for the new origins (placeholders). The 15% income tax is a design_note below:
  # it is a rate on income, and the slice taxes value added, so no rate here is set from it
  tax: { value_added_rate: { hk_processing: 0.08, inland_soe: 0.12, joint_venture: 0.05, foreign_owned: 0.05, overseas_chinese: 0.05,
                                 local_collective: 0.12, trading_company: 0.05 },  # R10b/R10c placeholders
         local_share: 1 }
  land_fee:                              # yuan per m² of land per year, from the rules' in-force date
    - { from: 1982-01, per_m2_year: 15 } # placeholder; the 1981 ranges are a lead (land.regulations_1981)
  land_for_recurring: grey
  # R11a (§5.14): the state bank's construction line. R12: it opens with the SEZ in 1980, when the Luohu works begin,
  # not at the 1982 programme. The 1979-85 financing table shows bank loans at 25% of capital construction in 1980 and
  # 32% in 1982; the Luohu servicing package was financed by a Construction Bank loan. The shares are leads; the multiple
  # and cap are design notes (m6-tuning-log.md, R12).
  construction_credit:
    - { from: 1980-08, limit_revenue_multiple: 3.0, bank_loan_share_max: 0.5, rate_month: 0.005, grace_months: 18, term_months: 60 }
    - { from: 1982-01, limit_revenue_multiple: 3.0, bank_loan_share_max: 0.5, rate_month: 0.005, grace_months: 18, term_months: 60 }
  grant_schedule:                        # the grant runs on its own schedule through both regimes (fiscal §4.2)
    - { from: 1979-01, factor: 1 }
    - { from: 1983-01, factor: 0.5 }
    - { from: 1984-01, factor: 0 }
  claims:
    - { id: phase1.fiscal.contracting_retain, use: fiscal_rule }
    - { id: phase1.fiscal.provincial_base.1982, use: fiscal_rule }
    - { id: phase1.fiscal.provincial_base.1983, use: fiscal_rule }
    - { id: phase1.fiscal.provincial_base.1984, use: fiscal_rule }
    - { id: phase1.fiscal.luohu.ccb_project_loan, use: design_note }   # R12: the Luohu works were bank-financed
    - { id: phase1.event.land_rules_1981, use: anchor_date }
    - { id: land.regulations_1981, use: design_note }
    - { id: phase1.fiscal.sez_income_tax_1980, use: design_note }   # the SEZ's 15% income tax (§5.7)
`,vg=`# R8d (phase1-slice §5.12): the gateways freight passes through. Every capacity is a design setting, not a historical
# quantity: logistics volumes are hard to quantify from the sources, so each number is a placeholder (design_note),
# and no hint or card may state it as a historical volume. A gateway's cell comes from its site's placement
# (data/starts/slice_site_cells.json) or its start route's end, never a typed coordinate.
- id: gateway.luohu
  name: { zh: 罗湖口岸, en: Luohu crossing }
  site: site.luohu_crossing
  at: site
  faces: hong_kong
  mode: rail
  capacity_t_month: { out: 90000, in: 30000 }       # placeholder: the railway to Hong Kong
  claims:
    - { id: site.luohu_crossing.exists_1979, use: design_note }
- id: gateway.wenjindu
  name: { zh: 文锦渡口岸, en: Wenjindu crossing }
  site: site.wenjindu_crossing
  at: site
  faces: hong_kong
  mode: road
  capacity_t_month: { out: 12000, in: 6000 }        # placeholder: a narrow road crossing
  claims:
    - { id: site.wenjindu_crossing.exists_1979, use: design_note }
- id: gateway.shenzhen_station
  name: { zh: 深圳火车站, en: Shenzhen station }
  site: site.shenzhen_station
  at: site
  faces: mainland
  mode: rail
  capacity_t_month: { in: 40000, out: 10000 }       # placeholder: supplies from the mainland arrive here
  claims:
    - { id: site.shenzhen_station.exists_1979, use: design_note }
- id: gateway.guangshen_road
  name: { zh: 广深公路, en: Guangzhou–Shenzhen road }
  site: site.guangshen_road
  at: { route_end: last }                           # the start route's north-west end, toward Guangzhou
  faces: mainland
  mode: road
  capacity_t_month: { in: 15000, out: 5000 }        # placeholder
  claims:
    - { id: site.guangshen_road.exists_1979, use: design_note }
`,kg=`# The slice's investor archetypes (docs/design/systems/phase1-slice.md §5.5, §5.7, §6.5).
# Who they are and what they may do; their numbers (rates, sizes, build and ramp months, tax holidays) are
# placeholders in params/slice.yaml under the same id. requires: an unlock key (§5.7). An archetype with one makes
# no arrival draw until an event sets the key: joint ventures, foreign and overseas Chinese firms arrive with the SEZ.

- id: investor.hk_processing
  name: { zh: 香港来料加工, en: Hong Kong processing contract }
  ownership: hk_processing
  # the local side supplied premises and labour and received a processing fee: so early contracts may use
  # existing buildings before any industrial zone exists
  existing_premises: true
  claims:
    - { id: phase1.industry.processing_contract, use: design_note }

- id: investor.inland_state_unit
  name: { zh: 内地国营单位, en: Inland state unit }
  ownership: inland_soe
  existing_premises: false
  # A design category from the slice spec (§6.5). Which inland units set up plants in 1979–80 is a research target.
  claims: []

# ---- M5a (§5.7): the origins the SEZ opens. Design categories from §6.5; which firms came first is a research
# target (§9), so their claims are empty. The SEZ's income-tax incentive is in the contracting regime's rates.

- id: investor.joint_venture
  name: { zh: 中外合资企业, en: Joint venture }
  ownership: joint_venture
  existing_premises: false
  requires: investors.sez
  claims: []

- id: investor.foreign_owned
  name: { zh: 外商独资企业, en: Foreign-owned firm }
  ownership: foreign_owned
  existing_premises: false
  requires: investors.sez
  claims: []

- id: investor.overseas_chinese
  name: { zh: 华侨投资企业, en: Overseas Chinese firm }
  ownership: overseas_chinese
  existing_premises: false
  requires: investors.sez
  claims: []
`,$g=`# The slice's Secretary and Mayor (docs/design/systems/phase1-slice.md §5.7, §6.8; leadership §2, §7).
# Both are fictional composites with fictional names (AGENTS.md, PLAN §11): no real official, no real scandal.
# traits: the Phase 1 subset, deal_maker (offers the shortcut card) and cautious. M5a reads disciplineRisk and rapport;
# M5b adds standing (start 50) and the bench (replacement_for).

- id: leader.secretary
  name: { zh: 周立言, en: Zhou Liyan }
  role: secretary
  fictional: true
  traits: [cautious]
  rapport: 0

- id: leader.mayor
  name: { zh: 陈广达, en: Chen Guangda }
  role: mayor
  fictional: true
  traits: [deal_maker]
  rapport: 0

# M5b (§5.8): the bench. A fall from grace replaces the leader of that role with this record, at risk 0.
- id: leader.mayor_replacement
  name: { zh: 林守正, en: Lin Shouzheng }
  role: mayor
  fictional: true
  traits: [cautious]
  rapport: 0
  replacement_for: mayor
`,Sg=`# The slice's precedents (docs/design/systems/phase1-slice.md §5.3). The placed zone precedents are the historical
# zoning template: the player can show them as an overlay or apply one. A zone close enough in location, purpose and
# scale takes the precedent's name. Placement is lead and every footprint is a placeholder square around a
# present-day proxy cell (Spike A grid [x, y]), until the zones are traced on period maps.

- id: precedent.zone.shangbu_industrial
  kind: zone
  name: { zh: 上步工业区, en: Shangbu Industrial Zone }
  use: industrial
  geometry: { kind: square, cell: [351, 372], side: 6, proxy: "osm_shenzhen_places way 588326736", placeholder: true }
  claims:
    - { id: precedent.zone.shangbu_industrial.exists, use: encyclopedia }
    - { id: precedent.zone.shangbu_industrial.location, use: geometry }

- id: precedent.zone.bagualing_industrial
  kind: zone
  name: { zh: 八卦岭工业区, en: Bagualing Industrial Zone }
  use: industrial
  geometry: { kind: unplaced }
  claims:
    - { id: precedent.zone.bagualing_industrial.exists, use: encyclopedia }

- id: precedent.zone.shuibei_industrial
  kind: zone
  name: { zh: 水贝工业区, en: Shuibei Industrial Zone }
  use: industrial
  geometry: { kind: square, cell: [393, 348], side: 6, proxy: "osm_shenzhen_places node 13019007378", placeholder: true }
  claims:
    - { id: precedent.zone.shuibei_industrial.exists, use: encyclopedia }
    - { id: precedent.zone.shuibei_industrial.location, use: geometry }
`,zg=`# City project templates (docs/design/systems/phase1-slice.md §5.6, fiscal-and-macro §6.2).
# Who and what; the numbers (budget, crew, months of work, assets, maintenance) are placeholders in
# params/slice.yaml under the same id. target: area (a playable area) or zone (site preparation).
# Major projects (Guomao, the first Shennan Road section, the cultural programme, Shenzhen University) use this
# mechanism once their claims are in the store (§5.6 Deferred).

- id: project.road_link
  name: { zh: 道路, en: Road link }
  kind: road
  target: area
  # The first surfaced Shennan Road segment (2.1 km, 7 m wide, 1980) is the scale reference, not this template's size
  claims:
    - { id: phase1.map.shennan_1980, use: design_note }

- id: project.water_main
  name: { zh: 供水管道, en: Water main }
  kind: water_main
  target: area
  claims:
    - { id: phase1.water.urban_1982_capacity, use: design_note }   # the 1982 urban plant's design capacity, for scale

- id: project.power_line
  name: { zh: 输电线路, en: Power line }
  kind: power_line
  target: area
  claims: []                             # imported equipment draws on the forex quota (params forex_usd)

- id: project.site_preparation
  name: { zh: 三通一平, en: Site preparation (road, water, power, levelled ground) }
  kind: site_preparation
  target: zone
  # 三通一平 is the playable minimum, not a historical label for every site (§5.6). Budget is per serviced cell.
  claims: []

- id: project.school
  name: { zh: 学校, en: School }
  kind: school
  target: area
  claims: []

# R22 (§5.6; leadership §4.4 "real investment"): raises the real order check, where the sweep only hides it.
- id: project.village_upgrade
  name: { zh: 村屋改造, en: Village upgrade }
  kind: village_upgrade
  target: area
  claims: []                             # a game mechanic, not a named historical programme
`,Mg=`# The slice's time frame (docs/design/systems/phase1-slice.md §2, §5.1). The sim reads the start month and the
# number of turns from here; no year appears in code.
# 21 quarterly turns of three monthly sub-steps: 1979-Q1 to 1984-Q1, closing with the January 1984 visit.
start: 1979-01
turns: 21
months_per_turn: 3
claims:
  - { id: phase1.event.shenzhen_city_approval, use: design_note }   # the prologue opens in the quarter of the change
  - { id: phase1.event.deng_first_visit, use: design_note }         # the closing event, 1984-Q1
`,Eg=`# The 1979 site register (docs/design/systems/phase1-slice.md §3.1, milestone M1b).
# Existence and placement have separate claims. See docs/research/phase1-map-sources.md.
# geometry.kind: point (a modern or period-image proxy) | unplaced (known to exist, not yet located).
# evidence_status is not stored here: pipeline/m1b_sites.py computes it from the cited claims for the map.
# area: the slice area (phase1-slice.md §3, v0.3): 1–7 playable, 8 Shekou and 9 Nantou card-only.
# in_start_state: card_only for sites in areas 8–9; they appear only through cards.
- id: site.shenzhen_market_town
  name: { zh: 深圳墟, en: Shenzhen market town }
  kind: town
  area: 1
  geometry: { kind: point, lonlat: [114.1136, 22.5466], proxy: osm_shenzhen_places, confidence: 0.2 }
  in_start_state: block_stock
  placeholder: true
  claims:
    - { id: site.shenzhen_market_town.exists_1979, use: encyclopedia }
    - { id: site.shenzhen_market_town.location, use: geometry }
    - { id: phase1.map.shennan_1980, use: design_note }
  research: [Landsat 1979-10-19 built-up texture, USGS 1977 aerial (V15), Bao'an county gazetteer, period street maps]

- id: site.county_offices
  name: { zh: 县属机关与国营单位, en: County offices and state units }
  kind: state_unit
  area: 3
  geometry: { kind: point, lonlat: [114.10459, 22.54650], proxy: kh9_1980_09_11_a048, confidence: 0.35 }
  in_start_state: block_stock
  placeholder: true
  claims:
    - { id: site.county_offices.exists_1979, use: encyclopedia }
    - { id: site.county_offices.location, use: geometry }
    - { id: phase1.map.1984.caiwuwei_county_label, use: design_note }
  research: [County-seat neighbourhood only; individual offices and unit locations remain open]

- id: site.shenzhen_theatre
  name: { zh: 深圳戏院, en: Shenzhen Theatre }
  kind: theatre
  area: 1
  geometry: { kind: point, lonlat: [114.11186, 22.54820], proxy: kh9_1980_09_11_a048, confidence: 0.35 }
  in_start_state: tracked_building
  placeholder: true
  claims:
    - { id: site.shenzhen_theatre.exists_1979, use: encyclopedia }
    - { id: phase1.observation.kh9_1980.core_anchor_review, use: geometry }
    - { id: phase1.map.1984.dongmen_frontage, use: design_note }
  research: [Old theatre block and entrance; roof and footprint remain open]

- id: site.luohu_crossing
  name: { zh: 罗湖桥与口岸, en: Luohu bridge and crossing }
  kind: crossing
  area: 2
  geometry: { kind: point, lonlat: [114.1135, 22.5301], proxy: osm_shenzhen_places, confidence: 0.4 }
  in_start_state: tracked_building
  claims:
    - { id: site.luohu_crossing.exists_1979, use: encyclopedia }
    - { id: site.luohu_crossing.location, use: geometry }
    - { id: phase1.map.luohu_gate_roles, use: design_note }
  research: [Daily crossings in 1979, checkpoint facilities]

- id: site.shenzhen_station
  name: { zh: 深圳火车站, en: Shenzhen station }
  kind: railway
  area: 2
  geometry: { kind: point, lonlat: [114.1121, 22.5345], proxy: osm_shenzhen_places, confidence: 0.3 }
  in_start_state: tracked_building
  claims:
    - { id: site.shenzhen_station.exists_1979, use: encyclopedia }
    - { id: site.shenzhen_station.location, use: geometry }
  research: [Station site in 1979, freight sidings]

- id: site.kcr_line
  name: { zh: 广九铁路, en: Kowloon–Canton railway }
  kind: railway
  area: 2
  geometry: { kind: unplaced }
  in_start_state: road
  claims:
    - { id: site.kcr_line.exists_1979, use: encyclopedia }
  research: [Trace on Landsat 1979 and USGS 1977 aerial]

- id: site.guangshen_road
  name: { zh: 广深公路, en: Guangzhou–Shenzhen road }
  kind: road
  area: 5
  geometry: { kind: unplaced }
  in_start_state: road
  claims:
    - { id: site.guangshen_road.exists_1979, use: encyclopedia }
  research: [Route and condition in 1979]

- id: site.jianshe_road
  name: { zh: 建设路, en: Jianshe Road }
  kind: road
  area: 2
  geometry: { kind: unplaced }
  in_start_state: road
  claims:
    - { id: site.jianshe_road.exists_1979, use: encyclopedia }
    - { id: site.jianshe_road.town_to_station, use: encyclopedia }
  research: [Georeference the 1977 street sheet against the 1980 KH-9 mosaic and trace the road (docs/research/phase1-transport.md)]

- id: site.jiefang_road            # R12: the old-town street, a temporary path in start_network.yaml
  name: { zh: 解放路, en: Jiefang Road }
  kind: road
  area: 1
  geometry: { kind: unplaced }
  in_start_state: road
  claims:
    - { id: phase1.map.dongmen.crossroads_early_reform, use: encyclopedia }
  research: [Trace on the 1977 street sheet; the 1980 KH-9 block break is only a candidate]

- id: site.renmin_road             # R12: crosses Jiefang Road in the old core
  name: { zh: 人民路, en: Renmin Road }
  kind: road
  area: 1
  geometry: { kind: unplaced }
  in_start_state: road
  claims:
    - { id: phase1.map.dongmen.crossroads_early_reform, use: encyclopedia }
  research: [Trace and width; the 1980 KH-9 junction is only a candidate]

- id: site.town_west_approach      # R12: past the county offices
  name: { zh: 深圳墟西侧进路, en: Old-town west approach }
  kind: road
  area: 3
  geometry: { kind: unplaced }
  in_start_state: road
  claims:
    - { id: site.town_west_approach.visible_1980, use: encyclopedia }
  research: [A 1979 or earlier source for the road and its name]

- id: site.wenjindu_crossing
  name: { zh: 文锦渡, en: Wenjindu crossing }
  kind: crossing
  area: 4
  geometry: { kind: point, lonlat: [114.1269, 22.5430], proxy: osm_shenzhen_places, confidence: 0.3 }
  in_start_state: tracked_building
  claims:
    - { id: site.wenjindu_crossing.exists_1979, use: encyclopedia }
    - { id: site.wenjindu_crossing.location, use: geometry }
    - { id: phase1.map.luohu_gate_roles, use: design_note }
  research: [Freight role and volume in 1979]

- id: site.caiwuwei
  name: { zh: 蔡屋围, en: Caiwuwei village }
  kind: village
  area: 3
  geometry: { kind: point, lonlat: [114.1027, 22.5409], proxy: osm_shenzhen_places, confidence: 0.3 }
  in_start_state: block_stock
  placeholder: true
  claims:
    - { id: site.caiwuwei.exists_1979, use: encyclopedia }
    - { id: site.caiwuwei.location, use: geometry }
  research: [Houses, fields, population, lineage]

- id: site.yumin
  name: { zh: 渔民村, en: Yumin village }
  kind: village
  area: 2
  geometry: { kind: point, lonlat: [114.1071, 22.5358], proxy: osm_shenzhen_places, confidence: 0.4 }
  in_start_state: block_stock
  placeholder: true
  claims:
    - { id: site.yumin.exists_1979, use: encyclopedia }
    - { id: site.yumin.location, use: geometry }
    - { id: phase1.map.yumin_river_location, use: geometry }
  research: [Houses, fishponds, boats, population (V18)]

- id: site.huangbeiling
  name: { zh: 黄贝岭, en: Huangbeiling village }
  kind: village
  area: 4
  geometry: { kind: point, lonlat: [114.1332, 22.5501], proxy: osm_shenzhen_places, confidence: 0.3 }
  in_start_state: block_stock
  placeholder: true
  claims:
    - { id: site.huangbeiling.exists_1979, use: encyclopedia }
    - { id: site.huangbeiling.location, use: geometry }
  research: [Houses, fields, population]

- id: site.hubei
  name: { zh: 湖贝旧村, en: Old Hubei village }
  kind: village
  area: 1
  geometry: { kind: point, lonlat: [114.11985, 22.54914], proxy: kh9_1980_09_11_a048, confidence: 0.35 }
  in_start_state: block_stock
  placeholder: true
  claims:
    - { id: site.hubei.exists_1979, use: encyclopedia }
    - { id: site.hubei.old_core_location, use: design_note }
    - { id: phase1.observation.kh9_1980.core_anchor_review, use: geometry }
  research: [Core east of the pond strip; 1979 village bounds remain open]

- id: site.shuibei
  name: { zh: 水贝, en: Shuibei village }
  kind: village
  area: 1
  geometry: { kind: point, lonlat: [114.11906, 22.57424], proxy: kh9_1977_12_03_a010, confidence: 0.3 }
  in_start_state: block_stock
  placeholder: true
  claims:
    - { id: site.shuibei.exists_1979, use: encyclopedia }
    - { id: phase1.observation.kh9_1977.northern_settlement_anchors, use: geometry }
    - { id: phase1.map.1982.sungang_shuibei_tianbei, use: design_note }
  research: [Old village cluster; distinct from Shuibei Industrial Zone]

- id: site.tianbei_upper
  name: { zh: 上田贝, en: Upper Tianbei village }
  kind: village
  area: 1
  geometry: { kind: point, lonlat: [114.12214, 22.56617], proxy: kh9_1977_12_03_a010, confidence: 0.3 }
  in_start_state: block_stock
  placeholder: true
  claims:
    - { id: phase1.villages.tianbei_old_pair, use: encyclopedia }
    - { id: phase1.observation.kh9_1977.northern_settlement_anchors, use: geometry }
    - { id: phase1.map.1982.sungang_shuibei_tianbei, use: design_note }
  research: [Eastern cluster; test against the 1985 city sheet]

- id: site.tianbei_lower
  name: { zh: 下田贝, en: Lower Tianbei village }
  kind: village
  area: 1
  geometry: { kind: point, lonlat: [114.11824, 22.56700], proxy: kh9_1977_12_03_a010, confidence: 0.3 }
  in_start_state: block_stock
  placeholder: true
  claims:
    - { id: phase1.villages.tianbei_old_pair, use: encyclopedia }
    - { id: phase1.observation.kh9_1977.northern_settlement_anchors, use: geometry }
    - { id: phase1.map.1982.sungang_shuibei_tianbei, use: design_note }
  research: [Western cluster; test against the 1985 city sheet]

- id: site.shenzhen_middle_school
  name: { zh: 深圳中学, en: Shenzhen Middle School }
  kind: state_unit
  area: 1
  geometry: { kind: point, lonlat: [114.11711, 22.55552], proxy: kh9_1980_09_11_a048, confidence: 0.35 }
  in_start_state: tracked_building
  placeholder: true
  claims:
    - { id: phase1.map.1977.school_hospital, use: encyclopedia }
    - { id: phase1.observation.kh9_1980.core_anchor_review, use: geometry }
  research: [Campus locality; no individual building identification]

- id: site.peoples_hospital_inpatient
  name: { zh: 人民医院留医部, en: People's Hospital inpatient unit }
  kind: state_unit
  area: 1
  geometry: { kind: point, lonlat: [114.12291, 22.56194], proxy: kh9_1980_09_11_a048, confidence: 0.35 }
  in_start_state: tracked_building
  placeholder: true
  claims:
    - { id: phase1.map.1977.school_hospital, use: encyclopedia }
    - { id: phase1.observation.kh9_1980.core_anchor_review, use: geometry }
  research: [Inpatient campus locality; distinct from the Dongmen outpatient department]

- id: site.xiangxi
  name: { zh: 向西, en: Xiangxi village }
  kind: village
  area: 2   # its proxy point is in 南湖, area 2's proxy
  geometry: { kind: point, lonlat: [114.1207, 22.5454], proxy: osm_shenzhen_places, confidence: 0.2 }
  in_start_state: block_stock
  placeholder: true
  claims:
    - { id: site.xiangxi.exists_1979, use: encyclopedia }
    - { id: site.xiangxi.location, use: geometry }
  research: [Houses, fields, population]

- id: site.sungang
  name: { zh: 笋岗, en: Sungang village and farmland }
  kind: village
  area: 5
  geometry: { kind: point, lonlat: [114.1093, 22.5701], proxy: osm_shenzhen_places, confidence: 0.2 }
  in_start_state: land_use
  placeholder: true
  claims:
    - { id: site.sungang.exists_1979, use: encyclopedia }
    - { id: site.sungang.location, use: geometry }
  research: [Extent of fields and ponds]

- id: site.nigang
  name: { zh: 泥岗, en: Nigang village }
  kind: village
  area: 5
  geometry: { kind: point, lonlat: [114.09580, 22.57111], proxy: kh9_1977_12_03_a010, confidence: 0.3 }
  in_start_state: block_stock
  placeholder: true
  claims:
    - { id: site.nigang.exists_1979, use: encyclopedia }
    - { id: phase1.observation.kh9_1977.northern_settlement_anchors, use: geometry }
    - { id: phase1.map.1982.nigang_bagualing_hongling, use: design_note }
  research: [Village by the south-facing hill foot; extent unresolved]

- id: site.sungang_freight
  name: { zh: 深圳北站（笋岗货场）, en: Shenzhen North (Sungang freight yard) }
  kind: railway
  area: 5
  geometry: { kind: point, lonlat: [114.11058, 22.56587], proxy: kh9_1977_12_03_a010, confidence: 0.35 }
  in_start_state: tracked_building
  placeholder: true
  claims:
    - { id: phase1.rail.sungang.renamed_1977, use: encyclopedia }
    - { id: phase1.observation.kh9_1977.northern_settlement_anchors, use: geometry }
  research: [Rail-corridor yard proxy; track and building assignments unresolved]

- id: site.shenzhen_reservoir
  name: { zh: 深圳水库, en: Shenzhen Reservoir }
  kind: reservoir
  area: 6
  geometry: { kind: point, lonlat: [114.1526, 22.5852], proxy: osm_shenzhen_places, confidence: 0.5 }
  in_start_state: land_use
  claims:
    - { id: site.shenzhen_reservoir.exists_1979, use: encyclopedia }
    - { id: site.shenzhen_reservoir.location, use: geometry }
  research: [Capacity, supply commitments, outline on Landsat 1979]

- id: site.border_fence
  name: { zh: 深圳河边境线, en: Shenzhen River border fence }
  kind: border
  area: 2
  geometry: { kind: unplaced }
  in_start_state: land_use
  claims:
    - { id: site.border_fence.exists_1979, use: encyclopedia }
  research: [Fence line, patrol roads, restricted strip]

- id: site.shangbu_land
  name: { zh: 上步, en: Shangbu farmland and villages }
  kind: farmland
  area: 7
  # R12: one row south of the OSM point (114.0789, 22.5504), inside the 1979 design map's Shangbu reserve
  geometry: { kind: point, lonlat: [114.0788, 22.5491], proxy: osm_shenzhen_places, confidence: 0.2 }
  in_start_state: land_use
  placeholder: true
  claims:
    - { id: site.shangbu_land.exists_1979, use: encyclopedia }
    - { id: site.shangbu_land.location, use: geometry }
    - { id: phase1.shangbu.reported_pop, use: design_note }
  research: [District-scale farmland proxy; 1982 上步 village label refers to a separate locality south of Shennan]

- id: site.shangbu_villages
  name: { zh: 上步村组, en: Shangbu village group }
  kind: village
  area: null
  geometry: { kind: unplaced }
  in_start_state: block_stock
  placeholder: true
  claims:
    - { id: site.shangbu_villages.exists_1979, use: encyclopedia }
    - { id: phase1.map.1982.river_villages_planned_channel, use: design_note }
    - { id: phase1.map.1982.futian_villages, use: design_note }
  research: [Multiple settlements south of Shennan; most trial 1982 points are outside the playable mask]

- id: site.nantou_old_town
  name: { zh: 南头古城, en: Nantou old town }
  kind: town
  area: 9
  geometry: { kind: point, lonlat: [113.9160, 22.5463], proxy: osm_shenzhen_places, confidence: 0.4 }
  in_start_state: card_only
  placeholder: true
  claims:
    - { id: site.nantou_old_town.exists_1979, use: encyclopedia }
    - { id: site.nantou_old_town.location, use: geometry }
    - { id: phase1.nantou.pop_1984, use: design_note }
  research: [Walls, streets, population in 1979]

- id: site.shekou_fishing_harbour
  name: { zh: 蛇口渔村与渔港, en: Shekou fishing villages and harbour }
  kind: village
  area: 8
  geometry: { kind: point, lonlat: [113.9251, 22.4864], proxy: osm_shenzhen_places, confidence: 0.2 }
  in_start_state: card_only
  placeholder: true
  claims:
    - { id: site.shekou_fishing_harbour.exists_1979, use: encyclopedia }
    - { id: site.shekou_fishing_harbour.location, use: geometry }
    - { id: phase1.shekou.initial_area, use: design_note }
  research: [Villages, harbour, oyster beds; card only in the slice]

- id: site.chiwan
  name: { zh: 赤湾, en: Chiwan village }
  kind: village
  area: 8
  geometry: { kind: point, lonlat: [113.8814, 22.4759], proxy: osm_shenzhen_places, confidence: 0.2 }
  in_start_state: card_only
  placeholder: true
  claims:
    - { id: site.chiwan.exists_1979, use: encyclopedia }
    - { id: site.chiwan.location, use: geometry }
  research: [Village and shore in 1979; card only in the slice]

- id: site.military_land
  name: { zh: 军事与限制用地, en: Military and restricted land }
  kind: military
  area: null   # any area; where is open
  geometry: { kind: unplaced }
  in_start_state: land_use
  claims:
    - { id: site.military_land.exists_1979, use: encyclopedia }
  research: [Where building was not allowed]
`,xg=`# The 1980-Q2 snapshot (phase1-slice.md §9.1): the prologue's goal, and an alternative start at 1980-Q3.
# Three parts: declared facts, calibration bands, and the save (generated by sim-core's M5b test, §5.8).
# Bands name claims, never copy their numbers: values resolve from the claims in data/evidence/claims/ at check time.
# Slice measures (PLAN §3.2 counts) are for the seven playable areas. Citywide (2014 vintage) and SEZ (1985 vintage)
# figures are upper bounds on them; the two vintages are never mixed. No mid-year value is interpolated.

# --- 1. The snapshot and its save ---------------------------------------------------------------
- id: snapshot.1980q2
  kind: snapshot
  at_end_of: 1980-Q2
  roles: [prologue_goal, start_1980q3]
  start_note: A 1980-Q3 start enters at 1980-07; the SEZ announcement card arrives in its second month (1980-08).
  save:
    placeholder: true                       # no file is checked in: packages/sim-core/test/m5b.test.ts generates the
                                            # save with sim-core's format and checks every band below (§5.8)
    generated_by: { policy: historical_prologue, seed: 1, quarters: 6 }
    shipped_only_if: all bands in this file pass

# --- 2. Declared facts at the end of 1980-Q2 ----------------------------------------------------
- id: snapshot.1980q2.anchors_fired
  facts:
    - Bao'an County has become Shenzhen City; the leader pair is in office.
    - Shekou's construction headquarters is set up and its works have begun; area 8 is the rival enclave.
    - Forex retention is in force; the city holds a forex quota.
  claims:
    - { id: phase1.event.shenzhen_city_approval, use: anchor_date }
    - { id: phase1.event.shekou_command, use: anchor_date }
    - { id: phase1.event.shekou_works, use: anchor_date }
    - { id: forex.retention.start, use: fiscal_rule }

- id: snapshot.1980q2.anchors_pending
  facts:
    - The SEZ is not yet established; it fires in the next quarter.
    - SEZ tax incentives, foreign-owned firms, wider investor origins and leasing to outside investors are still locked.
  claims:
    - { id: phase1.event.sez_regulations, use: anchor_date }
    - { id: phase1.fiscal.sez_income_tax_1980, use: fiscal_rule }

- id: snapshot.1980q2.unlocked
  use: design_note
  facts:
    - "Unlocked by the prologue beats (§2.1): land-use painting, city projects, the three ledger views, investor cards
      (Hong Kong processing and inland state units), the import-access view, the permit regime, the scrutiny gauge,
      enforcement, the pre-inspection sweep, the advance engineering-corps units, the loan and the
      co-financing offer."
    - "R9's tool gates (§2.1): site formation on several zones at once, works priority and enforcement, residential
      zones, facilities and teams, buying power, and substations. Commercial zones, avenues and the power station
      wait for the SEZ."
    - "Readiness is a forecast of the first wave."
  claims: []

- id: snapshot.1980q2.grant
  facts:
    - The provincial base grant is at its full level (factor 1.0); its amount is the placeholder params.provincial_base_grant.
  claims:
    - { id: phase1.fiscal.contracting_retain, use: fiscal_rule }

# --- 3a. End-1979 checkpoint: a hard check against year-end claims ------------------------------
- id: band.1979q4.slice_residents
  measure: slice.resident_pop
  applies_as: upper_bound
  bound: phase1.pop.sez.period_resident.1979
  claims: [{ id: phase1.pop.sez.period_resident.1979, use: calibration_target }]

- id: band.1979q4.slice_nonlocal_residents
  measure: slice.resident_pop.nonlocal
  applies_as: upper_bound
  bound: phase1.pop.city.resident_nonregistered.1979
  note: Migrants are still a tiny share before the SEZ.
  claims: [{ id: phase1.pop.city.resident_nonregistered.1979, use: calibration_target }]

- id: band.1979q4.slice_gdp
  measure: slice.gdp_nominal.year
  applies_as: upper_bound
  bound: phase1.gdp.city.nominal.1979
  claims: [{ id: phase1.gdp.city.nominal.1979, use: calibration_target }]

- id: band.1979q4.slice_exports
  measure: slice.exports_usd.year
  applies_as: upper_bound
  bound: phase1.trade.city.exports.1979
  claims: [{ id: phase1.trade.city.exports.1979, use: calibration_target }]

- id: band.1979q4.spending_to_revenue
  measure: city.general.spending_over_revenue.year
  applies_as: ratio_band
  ratio: { numerator: phase1.fiscal.city.budget_spending.1979, denominator: phase1.fiscal.city.budget_revenue.1979 }
  tolerance: [0.75, 1.25]                   # design_note: a starting band around the ratio
  claims:
    - { id: phase1.fiscal.city.budget_spending.1979, use: calibration_target }
    - { id: phase1.fiscal.city.budget_revenue.1979, use: calibration_target }

# --- 3b. 1980-Q2 bands: between the end-1979 and end-1980 claims --------------------------------
# Stocks lie between the two year ends. Flows use the trailing four quarters, which lie between the two annual
# values if growth is monotone through 1980 (a design assumption, not a claim).
- id: band.1980q2.slice_residents
  measure: slice.resident_pop
  applies_as: upper_bound
  bound: phase1.pop.sez.period_resident.1980
  claims: [{ id: phase1.pop.sez.period_resident.1980, use: calibration_target }]

- id: band.1980q2.slice_nonlocal_residents
  measure: slice.resident_pop.nonlocal
  applies_as: upper_bound
  bound: phase1.pop.city.resident_nonregistered.1980
  claims: [{ id: phase1.pop.city.resident_nonregistered.1980, use: calibration_target }]

- id: band.1980q2.slice_employed
  measure: slice.employed
  applies_as: upper_bound
  bound: phase1.labour.city.employed.1980
  claims: [{ id: phase1.labour.city.employed.1980, use: calibration_target }]

- id: band.1980q2.slice_gdp
  measure: slice.gdp_nominal.trailing_4q
  applies_as: upper_bound
  bound: phase1.gdp.city.nominal.1980
  claims: [{ id: phase1.gdp.city.nominal.1980, use: calibration_target }]

- id: band.1980q2.slice_exports
  measure: slice.exports_usd.trailing_4q
  applies_as: upper_bound
  bound: phase1.trade.city.exports.1980
  claims: [{ id: phase1.trade.city.exports.1980, use: calibration_target }]

- id: band.1980q2.spending_to_revenue
  measure: city.general.spending_over_revenue.trailing_4q
  applies_as: between_ratios
  from: { numerator: phase1.fiscal.city.budget_spending.1979, denominator: phase1.fiscal.city.budget_revenue.1979 }
  to: { numerator: phase1.fiscal.city.budget_spending.1980, denominator: phase1.fiscal.city.budget_revenue.1980 }
  tolerance: [0.75, 1.25]                   # design_note
  claims:
    - { id: phase1.fiscal.city.budget_spending.1980, use: calibration_target }
    - { id: phase1.fiscal.city.budget_revenue.1980, use: calibration_target }

- id: band.1980q2.design
  use: design_note
  facts:
    - "At least one processing contract is running, and processing exports are large next to its value added."
    - "Readiness is above zero in each of its three parts, and the weakest part is named in the 1980-Q2 check."
    - "The ledger has at least one project obligation, and the loan has been offered."
  claims: []
`,Tg=`# The slice's start state, 1979-01 (docs/design/systems/phase1-slice.md §5.2). PLACEHOLDER.
# Every number below is a design guess, sized so that the start economy is at rest: base jobs roughly match the
# local labour force, and housing has a little slack. None is a historical figure. The research targets are in §9.
# The claims are upper bounds the totals must respect (§9.1), cited as design_note: the playable areas are a subset
# of the SEZ and of the city. Slice totals here: 18,000 urban residents, 12,000 villagers, 320 migrants, 20 Hong Kong
# managers.
# utilities (M3b, §5.5): spare water (m³ per day) and power (kW) for new industry, not the town's own use.
placeholder: true
claims:
  - { id: phase1.pop.sez.period_resident.1979, use: design_note }
  - { id: phase1.pop.sez.period_agricultural.1979, use: design_note }
  - { id: phase1.pop.sez.period_nonagricultural.1979, use: design_note }
  - { id: phase1.pop.city.resident_nonregistered.1979, use: design_note }
policy: { permit_regime: standard, enforcement: medium }
era: slice_early
rights: [{ title: collective, share: 0.7 }, { title: state, share: 0.3 }]
areas:
  - area: 1
    pops: { urban_resident: 12000, villager: 1000, migrant_factory: 100, migrant_construction: 50, hk_manager: 10 }
    base_jobs: { state: 3600, farming_fishing: 385, factory: 870, construction: 266, services: 1565 }
    housing_m2: { village_house: 16800, state_flats: 176500, village_rental: 1360, dormitory: 0 }
    village_footprint_m2: 11200
    utilities: { water_m3_day: 150, power_kw: 300 }
  - area: 2
    pops: { urban_resident: 2500, villager: 1500, migrant_factory: 30, migrant_construction: 30, hk_manager: 10 }
    base_jobs: { state: 750, farming_fishing: 578, factory: 261, construction: 124, services: 405 }
    housing_m2: { village_house: 25200, state_flats: 36900, village_rental: 550, dormitory: 0 }
    village_footprint_m2: 16800
    utilities: { water_m3_day: 50, power_kw: 100 }
  - area: 3
    pops: { urban_resident: 1500, villager: 2000, migrant_factory: 20, migrant_construction: 10, hk_manager: 0 }
    base_jobs: { state: 450, farming_fishing: 770, factory: 219, construction: 109, services: 298 }
    housing_m2: { village_house: 33600, state_flats: 22000, village_rental: 270, dormitory: 0 }
    village_footprint_m2: 22400
    utilities: { water_m3_day: 40, power_kw: 80 }
  - area: 4
    pops: { urban_resident: 300, villager: 2500, migrant_factory: 10, migrant_construction: 10, hk_manager: 0 }
    base_jobs: { state: 90, farming_fishing: 962, factory: 165, construction: 110, services: 175 }
    housing_m2: { village_house: 42000, state_flats: 4400, village_rental: 180, dormitory: 0 }
    village_footprint_m2: 28000
    utilities: { water_m3_day: 30, power_kw: 50 }
  - area: 5
    pops: { urban_resident: 800, villager: 2000, migrant_factory: 10, migrant_construction: 10, hk_manager: 0 }
    base_jobs: { state: 240, farming_fishing: 770, factory: 168, construction: 99, services: 210 }
    housing_m2: { village_house: 33600, state_flats: 11800, village_rental: 180, dormitory: 0 }
    village_footprint_m2: 22400
    utilities: { water_m3_day: 30, power_kw: 60 }
  - area: 6
    pops: { urban_resident: 500, villager: 2000, migrant_factory: 0, migrant_construction: 0, hk_manager: 0 }
    base_jobs: { state: 150, farming_fishing: 770, factory: 140, construction: 85, services: 172 }
    housing_m2: { village_house: 33600, state_flats: 7400, village_rental: 0, dormitory: 0 }
    village_footprint_m2: 22400
    utilities: { water_m3_day: 20, power_kw: 40 }
  - area: 7
    pops: { urban_resident: 400, villager: 1000, migrant_factory: 20, migrant_construction: 20, hk_manager: 0 }
    base_jobs: { state: 120, farming_fishing: 385, factory: 98, construction: 64, services: 105 }
    housing_m2: { village_house: 16800, state_flats: 5900, village_rental: 360, dormitory: 0 }
    village_footprint_m2: 11200
    utilities: { water_m3_day: 60, power_kw: 120 }
`,jg=`# Planning fixtures on the 100 m grid, not surveyed 1979 alignments.
# Replace these core segments at the 3D map merge; retain the register IDs.
max_frontage_depth: 6
routes:
  - site: site.kcr_line
    placement: temporary
    waypoints: [[385, 395], [385, 390], [385, 382], [382, 382], [382, 368], [383, 368], [383, 347]]
  - site: site.guangshen_road
    placement: temporary
    waypoints: [[387, 377], [384, 377], [384, 363], [380, 363], [380, 352], [365, 352], [365, 346], [347, 346]]
  - site: site.jianshe_road           # R4.5: the town's road to the station joins Areas 1 and 2 (phase1-slice §1.1)
    placement: temporary             # beside the market-town cell on the Guangshen route, east of the railway
    waypoints: [[386, 378], [386, 390]]
  - site: site.jiefang_road           # R12: the old-town streets of the core-basin 1979 design map (phase1-slice §1.1)
    placement: temporary
    waypoints: [[386, 375], [390, 375]]
  - site: site.renmin_road            # crosses Jiefang at (387,375); south end beside the Guangshen route's (387,377)
    placement: temporary
    waypoints: [[387, 374], [387, 376]]
  - site: site.town_west_approach     # county offices east to (384,376), beside the Guangshen route's (384,377)
    placement: temporary
    waypoints: [[375, 379], [376, 379], [376, 378], [377, 378], [377, 377], [380, 377], [380, 376], [384, 376]]
`,Cg=`# The annual reviews (docs/design/systems/phase1-slice.md §5.8; leadership §3, §4.3). The k-th entry is the k-th
# December review of the run: no year is read. Each indicator scores clamp((value − floor) ÷ (target − floor), 0, 1);
# when floor > target, lower is better. Every floor, target and weight is a placeholder design guess (design_note).
# Indicators: exports_usd and forex_earned_usd (the last 12 months), foreign_firm_jobs (posted now by firms of
# foreign or Hong Kong origin), projects_completed (R13 B4: finished projects count one; an unfinished live project or
# works order counts the share of its budget paid in the last 12 months), order_check (the visible illegal-floor share).
# R20 design_note: the steep ramp in reviews 2–5 (including USD 86M exports)
# is a gameplay stretch target fitted to simulated policies, NOT historical statistics or official quotas.

- id: review.1
  lightweight: true                      # the first review scores and teaches, and always passes
  indicators:
    - { indicator: exports_usd, weight: 1, floor: 0, target: 200000 }
    - { indicator: projects_completed, weight: 1, floor: 0, target: 1 }
    - { indicator: order_check, weight: 1, floor: 0.5, target: 0.1 }
  claims: []

- id: review.2
  lightweight: false
  indicators:
    - { indicator: exports_usd, weight: 2, floor: 0, target: 4500000 }
    - { indicator: foreign_firm_jobs, weight: 2, floor: 0, target: 2100 }
    - { indicator: projects_completed, weight: 1, floor: 0, target: 3 }
    - { indicator: order_check, weight: 1, floor: 0.5, target: 0.1 }
  claims: []

- id: review.3
  lightweight: false
  indicators:
    - { indicator: exports_usd, weight: 2, floor: 0, target: 21000000 }
    - { indicator: forex_earned_usd, weight: 1, floor: 0, target: 2100000 }
    - { indicator: foreign_firm_jobs, weight: 2, floor: 0, target: 8000 }
    - { indicator: order_check, weight: 1, floor: 0.5, target: 0.1 }
  claims: []

- id: review.4
  lightweight: false
  indicators:
    - { indicator: exports_usd, weight: 2, floor: 0, target: 46000000 }
    - { indicator: forex_earned_usd, weight: 1, floor: 0, target: 4600000 }
    - { indicator: foreign_firm_jobs, weight: 2, floor: 0, target: 17000 }
    - { indicator: order_check, weight: 1, floor: 0.5, target: 0.1 }
  claims: []

- id: review.5
  lightweight: false
  indicators:
    - { indicator: exports_usd, weight: 2, floor: 0, target: 86000000 }
    - { indicator: forex_earned_usd, weight: 1, floor: 0, target: 8600000 }
    - { indicator: foreign_firm_jobs, weight: 2, floor: 0, target: 26000 }
    - { indicator: projects_completed, weight: 1, floor: 0, target: 4 }
    - { indicator: order_check, weight: 1, floor: 0.5, target: 0.1 }
  claims: []
`,Og=`# Construction teams that can join the slice (docs/design/systems/phase1-slice.md §5.6). Design categories: names
# are lead, and each crew size, mobilisation and cost is a placeholder in params/slice.yaml under the same id.
# modes: pool (adds time-limited capacity to the shared pool) or dedicated (delivers one project outside the pool).
# A contract takes one mode: a crew is never both a pool bonus and a project exemption.
# event_only: true: contracted only by its event (§5.8), never by the player's contract_team.

- id: team.county_crew
  name: { zh: 外县施工队, en: Contracted county crew }
  modes: [dedicated]
  # The historical example is the Lufeng crews on the first Shennan Road section (research note, awaiting intake)
  claims: []

- id: team.engineering_corps
  name: { zh: 基建工程兵, en: Capital Construction Engineering Corps }
  modes: [pool]
  event_only: true                       # R9 (§5.6): a permanent arrival with event.corps_deployment, never a contract
  # Their arrival is M5's: the 1979 advance units and the 1982 deployment, as cards
  claims:
    - { id: phase1.event.construction_corps_first_units, use: design_note }
    - { id: phase1.event.construction_corps_arrival, use: design_note }

- id: team.outside_soe
  name: { zh: 外地国营建筑公司, en: Outside state construction company }
  modes: [dedicated, pool]
  claims: []

- id: team.corps_advance
  name: { zh: 基建工程兵先遣队, en: Engineering corps advance units }
  modes: [pool]
  event_only: true                       # paid centrally: it arrives with event.corps_advance, never by contract
  # M5b's prologue beat (§5.8): the advance and survey units before the main deployment; crews are a placeholder
  claims:
    - { id: phase1.event.construction_corps_first_units, use: design_note }
    - { id: phase1.event.construction_corps_survey, use: design_note }

- id: team.sez_builders
  name: { zh: 特区建筑公司, en: "The zone's construction companies" }
  modes: [pool]
  event_only: true                       # R9 (§5.6): a permanent arrival with the SEZ's establishment
  # a composite (design_note): the zone's own construction companies, not a documented headcount or firm
  claims: []

- id: team.investment_corps
  name: { zh: 基建工程兵与省建队伍, en: The 1982 investment corps }
  modes: [pool]
  event_only: true                       # R9.2: a permanent arrival with the 1982 investment programme
  # a composite (design_note): the crews the 1982 programme brought, not a documented headcount
  claims:
    - { id: phase1.event.construction_corps_arrival, use: design_note }

- id: team.municipal_construction
  name: { zh: 市属建筑公司, en: Municipal construction companies }
  modes: [pool]
  event_only: true                       # R13 C2: a permanent arrival with the 1983 corps conversion
  # a composite (design_note): the converted corps' permanent municipal enterprises, not a documented headcount
  claims:
    - { id: phase1.event.construction_corps_transfer, use: design_note }
`,Ag=`# The tool gates (docs/design/systems/phase1-slice.md §5.8, revision plan §4.4): for each gate, the unlock key that
# opens it. step refuses a gated action while its key is unset; a gate not listed here is open. Keys are set only by
# event \`unlock\` effects (content/slice/events.yaml); the rail shows a locked tool greyed with the event that opens it.
# Gate ids: zone.<use>, zone.intensity.<tier>, road.<class>, structure.<kind>, formation.bulk, works.priority,
# policy.enforcement, policy.import_quota, team.contract, power.buy.
# The schedule is phase1-slice.md §2.1's R9 table. Open from the start: industrial and reserve zones, low and standard
# intensity, track and street roads, site formation on one zone at a time, and the cards.
- { gate: formation.bulk, requires: tools.formation_bulk, name: { zh: 多片同时平整, en: Forming several zones at once } }
- { gate: works.priority, requires: tools.priorities, name: { zh: 工程优先级, en: Works priority } }
- { gate: policy.enforcement, requires: tools.priorities, name: { zh: 执法力度, en: Enforcement } }
- { gate: policy.import_quota, requires: tools.import_quota, name: { zh: 进口审批, en: Import approval } }   # R10d (phase1-slice §5.13)
- { gate: finance.credit, requires: finance.credit, name: { zh: 基建贷款额度, en: Construction credit } }   # R11a (§5.14)
- { gate: zone.residential, requires: tools.corps, name: { zh: 居住区, en: Residential zones } }
- { gate: structure.facility, requires: tools.corps, name: { zh: 公共设施, en: Facilities } }
- { gate: team.contract, requires: tools.corps, name: { zh: 雇用施工队, en: Contracting teams } }
- { gate: power.buy, requires: power.purchase, name: { zh: 购电, en: Buying power } }
- { gate: structure.power_substation, requires: power.substations, name: { zh: 变电站, en: Substations } }
- { gate: zone.commercial, requires: investors.sez, name: { zh: 商业区, en: Commercial zones } }
- { gate: road.avenue, requires: investors.sez, name: { zh: 大道, en: Avenues } }
- { gate: structure.power_station, requires: investors.sez, name: { zh: 电厂, en: Power stations } }
- { gate: zone.intensity.high, requires: intensity.high, name: { zh: 高强度开发, en: High intensity } }
`,Ng=`# Balance parameters for the Phase 1 slice (docs/design/systems/phase1-slice.md §5.2, §8).
# Every value here is a placeholder design guess (placeholder: true), chosen so the M2 loop behaves sensibly.
# None is a historical figure: wages, rents, m² per bed and build costs are open research targets (§9).
# Units: money in nominal yuan; wages per worker-month; rents per m² per month; floor in m².
# Sections for later milestones (production, climate, review, investors, readiness, sweep, corps) arrive with them.
# Keys are never years: seasonality uses month-of-year indices (0 = January), eras use ids.
placeholder: true

eras:
  - { id: slice_early, structural_max_floors: 4 }

labour:
  participation: { villager: 0.55, urban_resident: 0.5, migrant_factory: 0.95, migrant_construction: 0.95, hk_manager: 1.0 }
  # fill order per sector: who may take these jobs, in the order they are offered
  fill_order:
    state: [urban_resident]
    farming_fishing: [villager]
    factory: [migrant_factory, villager, urban_resident, hk_manager]
    construction: [migrant_construction, villager, urban_resident]
    services: [hk_manager, urban_resident, villager, migrant_factory]
  wage_start: { farming_fishing: 40, factory: 60, construction: 70, services: 50, state: 55 }
  wage_floor: { farming_fishing: 40, factory: 60, construction: 70, services: 50, state: 55 }
  wage_speed: 0.02                       # share of the wage per month, times (vacancy rate - unemployment rate)
  wage_speed_up: 0.06                    # R11b (§5.14): bidding wages up when the market is tight
  wage_speed_down: 0.01                  # R11b: slowly down when there is slack
  construction_jobs_per_m2: 0.02         # workers per m² under construction
  turnover_month: 0.02                   # R4 placeholder: share of a job row's migrant holders who quit to idle each month
  jobs_per_crew_unit: 1                  # R4: a crew unit is one worker-month (§5.6), so one job for the month

migration:
  inland_wage: 45                        # the reference wage migrants compare with
  inland_wage_growth_month: 0.004        # R11b: the outside benchmark grows more slowly, so the gap widens in the boom
  base: { migrant_factory: 2300, migrant_construction: 1150 }   # people per month at gap 1, full pull, network 1
  sector: { migrant_factory: factory, migrant_construction: construction }
  pull_sectors:                          # R4 (§5.11): the sectors whose vacancies pull each kind (fill_order lets them in)
    migrant_factory: [factory, services]
    migrant_construction: [construction]
  K_vac: 200                             # vacancies at which the pull is one half
  network_alpha: 0.5
  K_net: 1000
  network_lag_months: 6
  permit_factor: { loose: 1.3, standard: 1.0, strict: 0.6 }
  base_exit: 0                           # per month. 0 so the start is a fixed point: exits come from unemployment and crowding
  unemployment_push: 0.2                 # per month, times the group's unemployment rate
  housing_push: 0.02                     # per month, times (crowding - 1) when above 1
  spring:
    away_months: [0, 1]                  # January and February
    away_share: 0.6
    nonreturn: 0                         # 0 for the same reason; only the unemployed stay home
    nonreturn_unemployment: 0.5          # added to the non-return share, times the unemployment rate

housing:
  m2_per_bed: { village_house: 16, state_flats: 14, village_rental: 7, dormitory: 5 }
  base_rent: 2.5                         # yuan per m² per month at crowding 1
  rent_elasticity: 2
  crowding_floor: 0.5                    # below this, crowding no longer lowers the target rent
  rent_speed: 0.15                       # share of the gap to the target closed each month
  crowding_max: 2.5                      # above this, the excess migrants leave
  sheds:                                 # R11c (§5.14): worksite sheds derived from construction jobs. Placeholders
    beds_per_construction_job: 1.0       # a bed for each construction post on the sites
    scrutiny_per_1000: 0.5               # scrutiny points a month per 1,000 shed beds

village_build:
  build_cost_per_m2: 150
  horizon_months: 60
  hurdle: 0.2                            # share of cost the margin must beat
  p_enforce: { low: 0.02, medium: 0.1, high: 0.3 }
  response: 0.5                          # share of the unmet rental beds started per month
  max_start_m2_per_villager_month: 0.5
  duration_months: 4
  legal_floors: 2
  enforcement_max_floors: { low: 4, medium: 3, high: 2 }

zoning:
  names:                                 # when a zone takes a historical zone's name (§5.3): labels only
    min_overlap: 0.25                    # share of the precedent's cells the zone covers
    max_offset_cells: 10                 # or: centroids at most this far apart
    max_scale_ratio: 3                   # zone cells ÷ precedent cells within [1/3, 3]
    weights: { overlap: 0.5, offset: 0.25, scale: 0.25 }

industry:                                # M3b (§5.5): firms, production and value added. All placeholders
  max_far: 1.0                           # floor m² per m² of buildable zone land (a cell is 10,000 m²)
  premises_jobs_per_area: 150            # jobs in existing premises per area (small processing contracts)
  premises_output_factor: 0.8            # existing premises produce a little less than a new factory
  order_index: 1                         # flat until M5's Hong Kong demand series
  by_ownership:
    hk_processing: { output_per_job_month: 520, value_added_ratio: 0.2, export_share: 1,
                     floor_m2_per_job: 10, power_kw_per_job: 0.5, water_m3_day_per_job: 0.1 }
    inland_soe:    { output_per_job_month: 200, value_added_ratio: 0.35, export_share: 0.2,
                     floor_m2_per_job: 15, power_kw_per_job: 0.8, water_m3_day_per_job: 0.2 }
    # M5a (§5.7): the SEZ's new origins
    joint_venture: { output_per_job_month: 350, value_added_ratio: 0.3, export_share: 0.7,
                     floor_m2_per_job: 12, power_kw_per_job: 0.8, water_m3_day_per_job: 0.15 }
    foreign_owned: { output_per_job_month: 400, value_added_ratio: 0.3, export_share: 0.8,
                     floor_m2_per_job: 12, power_kw_per_job: 1.0, water_m3_day_per_job: 0.15 }
    overseas_chinese: { output_per_job_month: 300, value_added_ratio: 0.25, export_share: 0.8,
                     floor_m2_per_job: 10, power_kw_per_job: 0.6, water_m3_day_per_job: 0.12 }
    # R10b (phase1-slice §5.13): local collectives (集体), small workshops selling mostly at home. Placeholders
    local_collective: { output_per_job_month: 160, value_added_ratio: 0.3, export_share: 0.1,
                     floor_m2_per_job: 12, power_kw_per_job: 0.4, water_m3_day_per_job: 0.1 }
    # R10c (phase1-slice §5.13): trading companies (贸易公司) on commercial zones. Output is turnover; half of it is
    # imported from Hong Kong for resale, paid in forex and dutiable. Placeholders, design_note
    trading_company: { output_per_job_month: 800, value_added_ratio: 0.25, export_share: 0, sector: services, import_share: 0.35,
                     floor_m2_per_job: 15, power_kw_per_job: 0.2, water_m3_day_per_job: 0.05 }

investors:                               # M3b (§5.5): offers by archetype (content/slice/investors.yaml). Placeholders
  offer_months: 6                        # an offer outlives a quarter: runQuarter does not stop between months
  # R3 (b&c §13.3): routine cards are rarer, exceptional deals; ordinary firms now come without a card (growth below).
  # Every rate was cut to about a third of its M3b/M5a value (0.4, 0.1, 0.3, 0.15, 0.25 a quarter). Placeholders
  archetypes:
    investor.hk_processing:     { rate_per_quarter: 0.12, jobs: [60, 200], dorm_beds_per_job: 0.3, build_months: 9, ramp_months: 3 }
    investor.inland_state_unit: { rate_per_quarter: 0.04, jobs: [100, 400], dorm_beds_per_job: 0.5, build_months: 12, ramp_months: 6 }
    # M5a (§5.7): arrive only once the SEZ unlocks them.
    # tax_holiday_months: no value-added tax in a firm's first months open (absent = 0)
    investor.joint_venture:     { rate_per_quarter: 0.1, jobs: [100, 400], dorm_beds_per_job: 0.4, build_months: 12, ramp_months: 6,
                                  tax_holiday_months: 24 }
    investor.foreign_owned:     { rate_per_quarter: 0.05, jobs: [150, 500], dorm_beds_per_job: 0.3, build_months: 12, ramp_months: 6,
                                  tax_holiday_months: 24 }
    investor.overseas_chinese:  { rate_per_quarter: 0.08, jobs: [60, 250], dorm_beds_per_job: 0.3, build_months: 9, ramp_months: 3,
                                  tax_holiday_months: 12 }

# ---- M4 (§5.6): fiscal, projects, construction capacity and GDP. Every number is a placeholder design guess ----
# Money is nominal yuan per month unless named per year. The slice's ledger is the city's books for the slice's
# economy plus the county's existing taxes and administration (the county_base lines), flat in Phase 1.
fiscal:
  start_regime: regime.county_1979       # content/slice/fiscal_regimes.yaml; M5 switches it at the SEZ event
  start_balances: { general: 300000, land: 0, debt: 0, forex_usd: 50000 }   # general is the reserve
  # Tuned, not sourced (fiscal §4.2): at the start, county_base_revenue plus the grant covers the baselines with a
  # surplus, so the grant cliff of 1983–84 (the regime content's schedule) opens the first recurring gap.
  provincial_base_grant_per_year: 1380000
  county_base_revenue_per_month: 168000  # the town's and county's existing taxes and fees
  county_base_obligations_per_month: 100000   # county administration beyond the per-head baselines
  admin_per_resident_month: 1            # per resident (stayed six months)
  police_per_present_month: 0.3          # per person present
  sanitation_per_m2_month: 0.01          # per m² of completed floor
  collection_efficiency: 0.9
  reserve_months: 1                      # projects never draw general below this many months of obligations due
  forex: { retention_share: 0.1, yuan_per_usd: 1.5 }   # share of exports retained as quota; conversion for it
  short_loan: { revenue_multiple: 0.5, rate_month: 0.006, term_months: 24 }   # the deficit card's borrowing
  austerity_max_cut: 0.3                 # share of baselines, payroll and service a month may leave unpaid
  loan: { principal: 3000000, rate_month: 0.004, grace_months: 24, term_months: 60, offer_months: 6 }   # the state-bank project loan; the offer outlives a quarter
  cancel_penalty: 0.1                    # share of a cancelled project's unspent budget, owed in the month it is cancelled
  # R8c (phase1-slice §5.5): purchased power joins the city pool after lead_months, each kW a permanent monthly
  # service obligation from then; max_kw is the line's limit. Placeholders (design_note), to be replaced when the source
  # (Hong Kong or Guangdong) and its terms have claims: data/evidence/claims/phase1_power_supply.yaml holds only leads.
  power_import: { yuan_per_kw_month: 8, lead_months: 3, max_kw: 4500 }   # R9.1: max_kw was 3000; the line bridges the 1982 station

capacity:                                # the construction-capacity pool (§5.6), in crew units (organised worker-months)
  local_crew: 600                        # R9 (§5.6): the county's core; arrivals add to it. A placeholder set against the 1979 spending floor
  crew_per_m2: 0.02                      # a firm cohort's crew at full pace, per m²

power:                                   # R9.2 (§5.5): the consumption series, for calibration only. Placeholders.
  consumption:
    hours_month: 730                     # hours in a month
    firm_load_factor: 0.35               # average firm load as a share of connected kW (one to two shifts)
    kwh_person_month: 8                  # households, per person present
    kwh_job_month: 60                    # the base economy: state, farming, services and existing industry, per filled job

construction:
  cost_per_m2: { standard_factory: 120, dormitory: 100, state_flats: 110, shop_market: 110 }   # value of the work, for GDP

projects:                                # by template id (content/slice/projects.yaml)
  project.road_link:        { budget: 1100000, crew: 40, work_months: 6, maint_rate_year: 0.02, road_km: 2 }
  project.water_main:       { budget: 400000, crew: 30, work_months: 5, maint_rate_year: 0.02, water_m3_day: 200 }
  project.power_line:       { budget: 500000, crew: 25, work_months: 6, maint_rate_year: 0.02, power_kw: 500, forex_usd: 20000 }
  project.site_preparation: { budget_per_cell: 130000, crew_per_cell: 10, work_months: 4, maint_rate_year: 0.01 }
  project.school:           { budget: 300000, crew: 20, work_months: 8, maint_rate_year: 0.03,
                              school_places: 400, staff: 12, service_per_place_month: 0.5 }
  # R22 (§5.6): water, drains, fire lanes and checked structures for village floor above the legal storeys. Placeholders
  project.village_upgrade:  { budget_per_m2: 60, m2_max: 15000, m2_min: 1000, crew: 40, work_months: 4, maint_rate_year: 0.05 }

teams:                                   # by team id (content/slice/teams.yaml). Not any historical headcount
  team.county_crew:       { crew: 60, mobilization_months: 1, duration_months: 12, cost_per_month: 0 }
  team.engineering_corps: { crew: 900, mobilization_months: 2, duration_months: 12, cost_per_month: 20000 }   # R9: the 1982 arrival
  team.outside_soe:       { crew: 120, mobilization_months: 2, duration_months: 12, cost_per_month: 30000 }
  team.corps_advance:     { crew: 100, mobilization_months: 0, duration_months: 9, cost_per_month: 0 }   # R9: a permanent arrival
  team.investment_corps:  { crew: 400, mobilization_months: 0, duration_months: 12, cost_per_month: 0 }   # R9.2: the 1982 programme's crews
  team.sez_builders:      { crew: 150, mobilization_months: 0, duration_months: 12, cost_per_month: 0 }   # R9: with the SEZ
  team.municipal_construction: { crew: 500, mobilization_months: 0, duration_months: 12, cost_per_month: 0 }   # R13 C2: the 1983 conversion

works:                                   # R2 municipal works orders (buildings-and-construction §13.2). Placeholders taken
                                         # from the M4 templates' rates above, not sourced. Units are crew units (worker-months)
  crew_per_cell: 20                      # R13 B2 (§5.6): monthly crews per reachable unfinished cell of a service order
  crew_per_front: 40                     # R13 B2: monthly crews for a road's active front, or a structure's site
  maint_rate_year: 0.02                  # R4 (phase1-slice §5.11): a done order's maintenance a year, on its spending (project.road_link's rate)
  # R9 (phase1-slice §5.6, revision plan §4.6): works pace. A step's crew units per unit of work and its money per unit,
  # times the normal rate: a rushed order takes fewer crew-months and more yuan. Placeholders (design_note), not figures
  pace:
    normal:  { units: 1,    money: 1 }
    push:    { units: 0.75, money: 1.25 }
    all_out: { units: 0.55, money: 1.6 }
  service: { units_per_cell: 40, yuan_per_cell: 18000 }   # project.site_preparation: 10 crew × 4 months; budget_per_cell
  road:    { units_per_cell: 12, yuan_per_cell: 30000 }    # project.road_link over its 2 km (20 cells): 40 × 6 ÷ 20; 600,000 ÷ 20
  bridge:  { units_per_cell: 48, yuan_per_cell: 120000 }   # a guess: four road cells, at a road's yuan per unit
  # R8d (phase1-slice §5.12): road tiers. A class costs its units at the road's yuan per unit (street = works.road);
  # capacity is freight tonnes a month along a path. Placeholders (design_note): design settings, not historical figures
  roads:
    classes:
      track:  { units_per_cell: 6,  capacity_t_month: 2000 }
      street: { units_per_cell: 12, capacity_t_month: 8000 }
      avenue: { units_per_cell: 18, capacity_t_month: 30000 }
  structures:
    water_source: { units: 150, yuan: 150000, capacity: 500 }                     # project.water_main: 30 × 5; m³/day
    power_source: { units: 150, yuan: 200000, capacity: 1000, forex_usd: 10000 }   # project.power_line: 25 × 6; kW
    # R8c (phase1-slice §5.5): water and the one-quarter power source are no longer offered. Placeholders, not sourced
    power_substation: { units: 60, yuan: 100000, capacity: 2000, forex_usd: 10000 }   # distribution only: kW it can deliver along the roads
    power_station: { units: 720, yuan: 1500000, capacity: 6000, build_months: 24 }   # generation for the pool; 30 crew a month
  facilities:
    school: { units: 160, yuan: 300000, capacity: 400, staff: 12, service_per_place_month: 0.5 }   # project.school: 20 × 8; places, staff and service


# R8d (phase1-slice §5.12): freight through the gateways (content/slice/gateways.yaml). Placeholders (design_note): no
# number here is a historical volume. Exports are tonnes per yuan of a firm's exports; inputs come from Hong Kong at
# input_ratio of the export tonnes; materials come from the mainland by rail, per crew unit at work.
freight:
  yard_cells: 6                          # a gateway's yard: road cells within this many cells (Manhattan) of its cell
  t_per_crew_month: 2
  by_archetype:
    investor.hk_processing:     { t_per_yuan: 0.003, mode: rail, input_ratio: 0.3 }
    organic.small_processing:   { t_per_yuan: 0.003, mode: rail, input_ratio: 0.3 }
    investor.inland_state_unit: { t_per_yuan: 0.004, mode: rail, input_ratio: 0.3 }
    investor.joint_venture:     { t_per_yuan: 0.002, mode: rail, input_ratio: 0.3 }
    investor.foreign_owned:     { t_per_yuan: 0.002, mode: rail, input_ratio: 0.3 }
    investor.overseas_chinese:  { t_per_yuan: 0.003, mode: road, input_ratio: 0.3 }   # fresh food and light goods by lorry
    organic.trading_company:    { t_per_yuan: 0.001, mode: road, input_ratio: 0 }     # R10c: imports for resale by lorry

growth:                                  # R3 organic growth (buildings-and-construction §13.3). Placeholder design guesses,
                                         # not sourced. None of these is a growth multiplier; R6 measures what they give
  pool_priority: low                     # private and work-unit builds take the pool after the city's normal work
  response: 0.5                          # share of a floor gap started in a month
  build_months: 6                        # a shop or dormitory cohort's months of work
  spend_share: 0.4                       # share of wages spent in the slice
  far: { industrial: 1.0, commercial: 1.5, residential: 1.5 }   # floor m² per m² of developable land
  intensity:                             # R8b (phase1-slice §5.3): a zone tier's multiples. Placeholders, design_note:
                                         # set so no tier is cheapest per m² of floor in money, work and power at once
    low:      { far: 0.6, formation_cost: 0.7, formation_work: 0.5, power: 0.8 }
    standard: { far: 1.0, formation_cost: 1.0, formation_work: 1.0, power: 1.0 }
    high:     { far: 1.8, formation_cost: 1.6, formation_work: 1.5, power: 1.3 }
  industrial:                            # small Hong Kong processing firms that build and occupy their own premises
    archetype: organic.small_processing  # the firms' archetype id; not an investor card
    firm: { dorm_beds_per_job: 0.3, build_months: 5, ramp_months: 2 }   # as an investors.archetypes entry; R9.1: 6/3
    ownership: hk_processing
    firm_jobs: 120                       # one organic firm: 1,200 m² of factory and 180 m² of dormitory; R10b: was 500
    floor_m2_per_month: 4500             # m² of demand a month at order index 1 and regime factor 1; R9.1: 6000 → 8000; R10b: 4500
    min_utility_share: 0.3               # no firm builds where its area's supply would fall below this share
    regime_factor: { default: 1, regime.county_1979: 0.4 }   # by fiscal regime id: the SEZ's regime favours firms (R9.1)
    max_backlog_m2: 40000                # R9 (b&c §13.3): no new organic firm in a zone with more floor under construction (placeholder)
  collective:                            # R10b (phase1-slice §5.13): local collectives (集体), workshop-sized, domestic sales
    archetype: organic.local_collective  # no freight entry: they sell at home by the old ways
    firm: { dorm_beds_per_job: 0.1, build_months: 4, ramp_months: 2 }
    ownership: local_collective
    firm_jobs: 60                        # 720 m² of workshop and 30 m² of dormitory
    floor_m2_per_month: 1500             # placeholder
    min_utility_share: 0.3
    regime_factor: { default: 0.6, regime.county_1979: 1 }   # strongest before the SEZ's contracting regime
    max_backlog_m2: 12000                # about 16 workshops building in one zone (placeholder)
  commercial:                            # R10c (phase1-slice §5.13): trading companies on commercial zones within reach
    archetype: organic.trading_company   # of a Hong Kong gateway by road
    firm: { dorm_beds_per_job: 0, build_months: 4, ramp_months: 2 }
    ownership: trading_company
    zone_use: commercial
    gateway_reach: true
    firm_jobs: 40                        # 600 m² of shop and office floor (placeholder)
    floor_m2_per_month: 2500             # placeholder
    min_utility_share: 0.3
    regime_factor: { default: 1, regime.county_1979: 0 }   # the SEZ's trade; commercial zones open with it anyway
    priority_factor: { default: 1, priority.trade: 1.5, priority.commerce: 1.25 }   # the SEZ's first priority steers it
    max_backlog_m2: 12000
  services:
    spend_per_job_month: 25              # local spending that supports one service job (yuan a month); R10b: was 60
    formal_share: 0.5                    # share of new service jobs that want shop floor; the rest is informal
    m2_per_job: 15                       # shop floor per formal service job
    tax_rate: 0.05                       # R4 placeholder, not sourced: tax on a staffed formal post's value added
  residential:
    min_crowding: 1.0                    # work units build dormitories only where rental crowding is at least this
  village_shops:
    m2_per_job: 10                       # village shop floor per informal service job
  land_cover:                            # R8a (phase1-slice §5.5): per formable class, placeholders, not sourced. \`cost\` scales
                                         # a cell's site-formation units (so its money); \`compensation\` is a one-off multiple of
                                         # works.service.yuan_per_cell, owed on commit. Villages, water, tidal flats, hills: not formable.
                                         # Compensation is half the revision plan's first table (R8a tuning: m6-tuning-log.md)
    upland:       { cost: 1.6, compensation: 0.25 }  # cut and fill; scrub, orchards, lychee and bamboo
    lowland_farm: { cost: 1.2, compensation: 1.0 }   # villagers' fields; drain first
    pond:         { cost: 1.8, compensation: 1.25 }  # fishponds; fill and drain
    town:         { cost: 1.2, compensation: 1.5 }   # the town fringe; existing users move

gdp:                                     # nominal value added (fiscal §8.2)
  base_va_per_job_month: { farming_fishing: 30, factory: 50, construction: 50, services: 50, state: 50 }   # R10b: services 40, state 45
  construction_va_ratio: 0.35            # fiscal §12's starting guess

# ---- M5a (§5.7): events, readiness, the SEZ's priorities, Shekou and the shortcut. Placeholder design guesses ----
events:                                  # by event id (content/slice/events.yaml)
  event.first_processing_contract: { jobs: 120 }   # fits one area's existing premises (premises_jobs_per_area)
  # M5b (§5.8). cost: yuan, a one-month transfer; scrutiny and standing: points on 0..100; orders: factor and months
  event.typhoon: { cost: 120000, scrutiny: 6 }       # repair now, or leave the damage to be seen
  event.corps_advance: { cost: 60000, scrutiny: 4 }  # build quarters, or the crews live in tents
  event.cofinancing: { jobs: 150, tax_holiday_months: 24, land_fee_factor: 0.5 }   # the investor's concession
  event.readiness_check: { cost: 100000 }            # the rush: overtime and imported parts
  event.first_zone: { standing: 5 }
  event.mandate_met: { standing: 5 }
  event.orders_surge: { jobs: 150 }                  # a Hong Kong firm wants capacity now: an extra offer
  event.orders_slump: { factor: 0.7, months: 6 }     # Hong Kong orders x 0.7 for six months
  event.fire: { cost: 80000, scrutiny: 8 }
  event.escapes: { cost: 40000, scrutiny: 6 }        # patrols, or the province hears of it
  event.petition: { cost: 100000, scrutiny: 6 }      # top up the compensation, or let it go up the line
  event.review_budget: { service_budget: 0.8, trim_months: 10, standing: -6, reserve_months: 6, scrutiny: -12, months: 4 }   # R20 (§5.9): trim or protect before the annual review
  # R9 (§5.8, revision plan §4.4): timed modifiers. Placeholders (design_note): the record's text states the political
  # fact, never these numbers. A factor field is named by its target (or the effect's factor:), the length by months:
  news.1981q4.chenyun: { investor_rate: 0.9, months: 6 }
  news.1982q1.concession_material: { investor_rate: 0.75, scrutiny_gain: 1.5, months: 9 }
  event.1982q1.concession_storm: { shift_honest: -3, shift_numbers: 3, scrutiny: 5 }   # the public answer's cost
  news.1982q4.storm_passes: { investor_rate: 1.2, months: 12 }
  news.1983q3.strike_hard: { scrutiny_gain: 1.25, months: 12 }
  event.1983q4.rectification: { follow: 1.1, strict: 0.8, transmit: 1.3, months: 6 }   # scrutiny_gain by option
  event.1981q1.slogan: { cohort_crew: 0.9, months: 9, standing: 2 }   # endorsing: the private builders work faster
  event.investment_programme: { investor_rate: 1.2, months: 12, cost: 150000, credit: 300000 }   # R9.2 / R13 C2: the 1982 push and an optional bank draw
  # R13 C2 (§5.8): the historical-flavour cards' placeholders. Design guesses, not claims.
  event.bamboo_garden: { standing: 3, investor_rate: 1.05, months: 12 }         # the hotel's trade makes the city known
  event.bamboo_garden.spine: { spine: 1.08, months: 9, standing: 1 }            # the commercial-spine directive
  event.municipal_compound: { cost: 150000, standing: 4, scrutiny_gain: 0.85, months: 24 }   # Lizhi Park: civic cost, standing, scrutiny relief
  event.second_line: { order: 0.85, trade: 1.06, months: 9 }                    # the line's posture
  event.power_relief: { kw: 500 }                                              # the purchased-power option
  event.corps_transfer: { cost: 200000, standing: 4, market_pace: 0.9, market_rate: 1.05, months: 18 }   # organize / market
  news.1982q3.wage_reform: { wage_drift: 1.006, months: 12 }   # R11b (§5.14): the dated wage-policy step
  news.1979q1.wage_growth: { wage_drift: 1.012, months: 60 }   # R11b: the nominal-wage path the claims describe

readiness:                               # one bar of three parts over the readiness cells (§7.1)
  areas: [1, 2, 3, 7]                    # the market town, Luohu, Caiwuwei and Shangbu
  weights: { roads: 0.3, serviced_land: 0.35, water_power: 0.35 }
  road_reach_cells: 5                    # a km of road reaches (2 × 5 + 1) × 10 cells of its area
  # the parts are full at these shares of the 1,519 readiness cells: about 456 cells by road (two road links)
  # and about 15 serviced cells (one site-preparation project the size of a small zone)
  full_at: { roads: 0.3, serviced_land: 0.01 }
  standard_wave: { ownership: joint_venture, jobs: 2000 }   # its power need is above the start's spare power
  first_wave: { min_cards: 1, max_cards: 4 }

trade:                                   # R10c (phase1-slice §5.13): customs, step 11. Placeholders, design_note
  customs:
    input_rate: 0.02                     # duty on processing firms' imported inputs (mostly bonded, so low)
    import_rate: 0.45                    # duty on imports for resale; R11: was 0.35, still a placeholder
    local_share: 0.5                     # share kept by the city; design_note until a retention claim is found
  import_quota:                          # R10d (§5.13): the standing setting, from the 1982-02 beat. Placeholders, design_note:
                                         # demand_factor × the trading stream's demand; turnover_factor × an importer's turnover;
                                         # forex_share: the share of the quota a month's imports may use; scrutiny_gain: points
                                         # a month while the quota is falling
    strict:   { demand_factor: 0.6, turnover_factor: 0.6, forex_share: 0.2, scrutiny_gain: 0 }
    balanced: { demand_factor: 1,   turnover_factor: 1,   forex_share: 0.5, scrutiny_gain: 0 }
    open:     { demand_factor: 1.4, turnover_factor: 1.5, forex_share: 1,   scrutiny_gain: 1.5 }

sez:
  priorities:                            # the first wave's archetype weights by first priority (§7.1 step 2)
    # every investor is a factory; trade and commerce also speed the trading companies (growth.commercial, R10c)
    priority.industry: { investor.hk_processing: 2, investor.joint_venture: 2, investor.foreign_owned: 1,
                         investor.overseas_chinese: 1, investor.inland_state_unit: 1 }
    priority.trade:    { investor.hk_processing: 3, investor.joint_venture: 1, investor.foreign_owned: 1,
                         investor.overseas_chinese: 2 }
    priority.commerce: { investor.hk_processing: 1, investor.joint_venture: 1, investor.foreign_owned: 1,
                         investor.overseas_chinese: 3 }

shekou:
  capture_share: 0.5                     # share of the investors the player loses that Shekou takes

shortcut:                                # the deal-maker's shortcut card (leadership §2.4-§2.5)
  discipline_weight: 10                  # disciplineRisk per accepted shortcut
  rapport_on_decline: 5                  # the Mayor's rapport lost when the player declines
  land_fee_factor: 0.5                   # the sweetheart price: share of the land-use fee the firm pays
  extra_tax_holiday_months: 24           # added to the archetype's tax holiday

# ---- M5b (§5.8): the climate, the sweep, the annual review and the fall from grace. Placeholder design guesses ----
climate:
  reform_wind: 0                         # §5's exogenous series in -1..1 (§6.9); flat and neutral in the slice
  scrutiny_decay: 0.05                   # share of scrutiny that fades each month
  failure_threshold: 80                  # quarters ending above this count toward the failure state
  failure_quarters: 4
  permit_factor: { loose: 1.5, standard: 1, strict: 0.7 }   # how hard the province looks under each permit regime
  gain:                                  # scrutiny points a month, before the permit factor
    loose_permit: 1                      # a month under the loose regime
    illegal_share: 4                     # × the real illegal-floor share
    grey_land_per_100k: 2                # per ¥100,000 of land money spent on recurring lines when it is not sanctioned
    shortcut: 5                          # per accepted shortcut
    shed_per_1000: 0.5                   # R11c (§5.14): per 1,000 worksite shed beds

sweep:                                   # the pre-inspection sweep (§6.8, leadership §4.4)
  cash_cost: 50000
  mood_penalty: 0.1                      # off every migrant group's mood
  campaign_months: 3
  visible_cut: 0.5                       # share of illegal floor hidden from the review while it lasts
  base_p: 2                              # p_caught = min(1, base_p × (real − visible share))

review:                                  # the annual review (leadership §3)
  pass_mark: 0.6
  standing_pass: 10
  standing_fail: 20                      # R22: was 10, and nothing read it. Three straight failures from the start lose the post
  scrutiny_relief: 10
  scrutiny_fail: 10
  recall_at: 0                           # R22: a failed review that leaves the Secretary's standing here ends the run
  fail_year: { investor_rate: 0.75, grant: 0.75, months: 12 }   # R22: the year after a failed review (placeholders)

fall:                                    # the fall from grace (leadership §2.6)
  base: 0.05                             # the monthly trip chance at a high risk
  k: 0.3
  threshold: 20                          # disciplineRisk at which the chance is half of base (two shortcuts)
  freeze_months: 6
  scrutiny: 15
`,Rg=`{"format":1,"generated_by":"pipeline/m1_areas.py","areas_sha256":"fc9003de49cb0d274f25b2b21ac1028c4dd8cb0c51f334af2e4caa9ad70212a6","grid":{"width":931,"height":686,"cell_m":100.0,"origin_top_left":[164400.0,2533900.0],"crs":"EPSG:32650"},"areas":[{"id":1,"key":"market_town","name":{"zh":"深圳墟","en":"Shenzhen market town"},"access":"playable","proxy_subdistricts":["东门","翠竹"],"cell_count":544,"runs":[[343,400,406],[344,391,406],[345,392,406],[346,392,405],[347,392,405],[348,392,405],[349,392,406],[350,392,408],[351,392,409],[352,392,411],[353,392,411],[354,392,410],[355,392,409],[356,392,409],[357,393,408],[358,393,407],[359,393,406],[360,393,405],[361,394,405],[362,394,404],[363,392,403],[364,385,403],[365,384,402],[366,384,401],[367,383,401],[368,383,400],[369,383,400],[370,383,399],[371,383,399],[372,384,399],[373,384,399],[374,384,399],[375,384,399],[376,384,395],[377,384,388]]},{"id":2,"key":"luohu_crossing","name":{"zh":"罗湖口岸与渔民村","en":"Luohu crossing and Yumin"},"access":"playable","proxy_subdistricts":["南湖"],"cell_count":278,"runs":[[376,396,399],[377,389,399],[378,383,399],[379,382,399],[380,381,399],[381,381,399],[382,381,399],[383,381,400],[384,381,400],[385,380,397],[386,379,396],[387,378,394],[388,377,394],[389,377,393],[390,379,390],[391,381,389],[392,382,389],[393,382,388],[394,383,387],[395,384,385]]},{"id":3,"key":"caiwuwei","name":{"zh":"蔡屋围","en":"Caiwuwei"},"access":"playable","proxy_subdistricts":["桂园"],"cell_count":236,"runs":[[363,373,373],[364,373,384],[365,373,383],[366,373,383],[367,373,382],[368,373,382],[369,373,382],[370,373,382],[371,373,382],[372,373,383],[373,373,383],[374,373,383],[375,373,383],[376,373,383],[377,373,383],[378,373,382],[379,373,381],[380,373,380],[381,373,380],[382,373,380],[383,373,380],[384,373,380],[385,373,379],[386,373,378],[387,372,377],[388,373,376],[389,373,375]]},{"id":4,"key":"huangbeiling","name":{"zh":"黄贝岭与文锦渡","en":"Huangbeiling and Wenjindu"},"access":"playable","proxy_subdistricts":["黄贝"],"cell_count":729,"runs":[[342,415,415],[343,415,416],[344,414,415],[345,414,416],[346,414,417],[347,413,418],[348,413,418],[349,413,418],[350,413,419],[351,413,422],[352,413,424],[353,412,428],[354,411,428],[355,410,427],[356,410,427],[357,409,427],[358,408,426],[359,407,425],[360,406,425],[361,406,425],[362,405,425],[363,404,424],[364,404,423],[365,403,423],[366,402,424],[367,402,425],[368,401,426],[369,401,426],[370,400,426],[371,400,426],[372,400,425],[373,400,424],[374,400,423],[375,400,423],[376,400,426],[377,400,426],[378,400,424],[379,400,423],[380,400,422],[381,400,410],[381,414,422],[382,400,404],[382,406,408],[382,417,422],[383,401,403],[383,419,420],[384,401,402]]},{"id":5,"key":"sungang","name":{"zh":"笋岗","en":"Sungang"},"access":"playable","proxy_subdistricts":["笋岗","清水河"],"cell_count":1712,"runs":[[313,350,353],[314,348,355],[314,361,362],[315,346,357],[315,359,363],[316,344,364],[317,344,366],[318,344,366],[319,345,367],[320,345,368],[321,343,368],[322,340,368],[323,339,371],[324,338,372],[325,336,373],[326,336,374],[326,381,382],[327,335,374],[327,377,382],[328,334,382],[329,334,382],[330,334,383],[331,335,383],[332,336,383],[333,336,384],[334,337,384],[335,338,385],[336,340,385],[337,341,385],[338,341,385],[339,341,385],[340,342,385],[341,342,385],[342,343,385],[343,343,385],[344,344,390],[345,344,391],[346,345,391],[347,345,350],[347,353,391],[348,346,347],[348,356,391],[349,357,391],[350,358,391],[351,359,370],[351,373,391],[352,359,368],[352,373,391],[353,360,363],[353,373,391],[354,373,391],[355,373,391],[356,373,391],[357,373,392],[358,373,392],[359,373,392],[360,373,392],[361,373,393],[362,373,393],[363,374,391]]},{"id":6,"key":"donghu_liantang","name":{"zh":"东湖–莲塘","en":"Donghu–Liantang"},"access":"playable","proxy_subdistricts":["东湖","东晓","莲塘"],"cell_count":4401,"runs":[[299,450,454],[299,463,465],[300,448,466],[301,448,468],[302,447,469],[303,447,470],[304,446,470],[305,440,471],[306,439,472],[307,439,472],[308,436,472],[309,434,472],[310,433,471],[311,433,471],[312,432,470],[313,432,471],[314,426,429],[314,431,472],[315,424,474],[315,477,479],[316,421,480],[317,420,481],[317,485,485],[318,419,486],[319,418,486],[320,417,486],[321,417,486],[322,417,487],[323,417,488],[324,417,488],[325,383,387],[325,390,390],[325,415,489],[326,383,391],[326,411,489],[327,383,392],[327,403,403],[327,410,490],[328,383,392],[328,394,399],[328,402,404],[328,407,490],[329,383,399],[329,401,491],[330,384,491],[331,384,491],[332,384,491],[333,385,492],[334,385,491],[335,386,491],[336,386,491],[337,386,491],[338,386,491],[339,386,491],[340,386,491],[341,386,492],[342,386,414],[342,416,491],[343,386,399],[343,407,414],[343,417,490],[344,407,413],[344,416,489],[345,407,413],[345,417,483],[346,406,413],[346,418,480],[347,406,412],[347,419,479],[348,406,412],[348,419,477],[349,407,412],[349,419,476],[350,409,412],[350,420,475],[351,410,412],[351,423,474],[352,412,412],[352,425,475],[353,429,475],[354,429,476],[355,428,476],[356,428,477],[357,428,478],[358,427,478],[359,426,478],[360,426,478],[361,426,435],[361,438,478],[362,426,434],[362,438,441],[362,445,478],[363,425,433],[363,438,440],[363,446,449],[363,452,477],[364,424,432],[364,453,476],[365,424,432],[365,453,475],[366,425,432],[366,453,474],[367,426,431],[367,454,471],[368,427,431],[368,454,462],[368,464,467],[368,469,471],[369,456,456],[369,462,462],[369,465,466]]},{"id":7,"key":"shangbu","name":{"zh":"上步","en":"Shangbu"},"access":"playable","proxy_subdistricts":["华强北","园岭"],"cell_count":539,"runs":[[351,371,372],[352,369,372],[353,364,372],[354,360,372],[355,360,372],[356,359,372],[357,358,372],[358,358,372],[359,357,372],[360,356,372],[361,356,372],[362,355,372],[363,354,372],[364,354,372],[365,353,372],[366,352,372],[367,351,372],[368,351,372],[369,350,372],[370,349,372],[371,349,372],[372,349,372],[373,349,372],[374,349,372],[375,349,372],[376,349,372],[377,349,372],[378,349,372],[379,349,372]]},{"id":8,"key":"shekou","name":{"zh":"蛇口工业区","en":"Shekou Industrial Zone"},"access":"card_only","flag":"shekou_enclave","proxy_subdistricts":["蛇口","招商"],"cell_count":2793,"runs":[[401,104,104],[402,103,105],[403,103,106],[404,103,107],[405,103,107],[405,110,110],[406,104,111],[407,104,113],[408,105,114],[409,106,116],[410,107,116],[411,108,116],[412,109,116],[413,110,116],[414,111,116],[415,113,116],[416,103,103],[416,177,216],[416,218,218],[417,102,104],[417,175,215],[418,101,105],[418,174,216],[419,100,106],[419,173,215],[420,100,107],[420,173,216],[421,101,108],[421,173,210],[421,214,216],[422,102,109],[422,171,210],[422,214,216],[423,103,110],[423,170,211],[423,214,216],[424,104,110],[424,168,212],[424,214,216],[425,105,109],[425,168,215],[426,106,108],[426,168,214],[427,107,107],[427,168,214],[428,168,214],[429,167,212],[429,214,214],[430,166,210],[430,214,215],[431,166,207],[431,214,215],[432,166,207],[432,214,215],[433,166,207],[433,214,214],[434,160,160],[434,165,207],[434,214,214],[435,152,157],[435,159,207],[435,213,214],[436,151,212],[437,143,211],[438,142,183],[438,185,205],[439,141,183],[439,187,187],[439,190,204],[440,140,183],[440,191,205],[441,140,183],[441,192,205],[442,140,183],[442,188,189],[442,192,199],[442,202,204],[443,140,184],[443,188,199],[444,140,177],[444,181,182],[444,188,197],[445,140,177],[445,192,197],[446,140,177],[446,194,197],[447,140,143],[447,145,177],[448,139,143],[448,147,176],[448,178,178],[449,140,142],[449,149,176],[450,140,142],[450,151,175],[451,140,141],[451,151,175],[452,138,142],[452,150,168],[452,170,177],[453,137,143],[453,148,167],[453,171,178],[454,138,144],[454,148,166],[454,171,175],[454,178,178],[455,138,144],[455,148,167],[455,172,175],[456,139,145],[456,148,168],[456,173,174],[456,176,176],[457,139,145],[457,148,168],[458,140,145],[458,148,168],[459,140,145],[459,149,167],[460,140,145],[460,152,160],[460,163,166],[461,141,145],[461,153,159],[461,164,164],[462,141,145],[462,153,159],[463,142,145],[463,153,159],[464,142,145],[464,153,159],[465,143,145],[465,153,159],[466,143,145],[466,151,160],[467,144,146],[467,152,160],[468,144,146],[468,152,160],[469,145,146],[469,152,160],[470,145,145],[470,152,160],[471,152,160],[472,151,159],[473,150,158],[474,150,158],[475,150,157],[476,150,156],[477,150,155],[478,150,154],[479,150,154],[480,150,153],[481,150,152],[482,151,151],[504,57,59],[505,56,60],[506,56,60],[507,56,59],[508,56,59],[508,68,69],[509,47,48],[509,56,60],[509,67,70],[510,46,49],[510,55,71],[511,43,49],[511,54,71],[512,43,72],[513,43,73],[514,43,73],[515,48,74],[516,50,74],[517,52,73],[518,54,74],[519,56,74],[520,57,74],[521,58,75],[522,59,76],[523,59,78],[524,59,78],[525,59,79],[526,61,79],[527,62,79],[528,64,79],[529,65,79],[530,67,79],[531,73,79],[532,76,79]]},{"id":9,"key":"nantou","name":{"zh":"南头","en":"Nantou"},"access":"card_only","proxy_subdistricts":["南头"],"cell_count":1008,"runs":[[342,187,189],[343,184,190],[344,183,190],[345,182,190],[346,181,190],[347,180,190],[348,179,190],[349,179,191],[350,179,193],[351,179,195],[352,179,197],[353,179,197],[354,179,197],[355,179,197],[356,179,197],[357,179,197],[358,178,197],[359,177,197],[360,176,197],[361,174,196],[362,173,196],[363,172,196],[364,171,196],[365,170,196],[366,169,196],[367,167,196],[368,166,196],[369,167,196],[370,168,196],[371,169,196],[372,169,195],[373,170,195],[374,171,194],[375,172,194],[376,172,194],[377,172,194],[378,172,194],[379,172,194],[380,172,194],[381,172,194],[382,172,194],[383,172,194],[384,172,194],[385,172,194],[386,172,194],[387,172,193],[388,172,193],[389,173,192],[390,186,191],[391,190,191]]}]}
`,Lg=`{"format":1,"generated_by":"pipeline/m3b_buildable.py","areas_sha256":"fc9003de49cb0d274f25b2b21ac1028c4dd8cb0c51f334af2e4caa9ad70212a6","placeholder":true,"rule":"land on the present-day DEM, not water in the 1979 Landsat mask, slope <= slope_max_pct","slope_max_pct":15.0,"caveats":["The DEM is present-day: cut, fill and reclamation since 1979 are not undone.","The 1979 water mask is an automatic Landsat threshold (lead), with no hand check.","Slope is taken on the 100 m grid, which smooths small terraces and cuttings."],"grid":{"width":931,"height":686,"cell_m":100.0},"areas":[{"id":1,"key":"market_town","cell_count":544,"buildable_count":484,"runs":[[343,400,406],[344,391,406],[345,392,406],[346,392,393],[346,396,405],[347,392,405],[348,392,405],[349,392,406],[350,392,403],[350,407,408],[351,392,402],[351,405,405],[351,407,409],[352,392,400],[352,405,411],[353,392,399],[353,406,411],[354,392,399],[354,407,410],[355,392,399],[355,406,409],[356,392,399],[356,403,403],[356,407,409],[357,393,398],[357,408,408],[358,393,398],[359,393,401],[360,393,405],[361,394,405],[362,394,404],[363,392,403],[364,385,403],[365,384,402],[366,384,401],[367,383,401],[368,383,400],[369,383,400],[370,383,399],[371,383,399],[372,384,399],[373,384,399],[374,384,399],[375,384,399],[376,384,395],[377,384,388]]},{"id":2,"key":"luohu_crossing","cell_count":278,"buildable_count":266,"runs":[[376,396,399],[377,389,399],[378,383,399],[379,382,399],[380,381,399],[381,381,399],[382,381,399],[383,381,400],[384,381,400],[385,380,397],[386,379,396],[387,378,378],[387,381,394],[388,377,377],[388,381,394],[389,377,377],[389,379,383],[389,385,393],[390,379,380],[390,383,383],[390,385,390],[391,382,384],[391,386,389],[392,382,389],[393,382,388],[394,383,387],[395,384,385]]},{"id":3,"key":"caiwuwei","cell_count":236,"buildable_count":230,"runs":[[363,373,373],[364,373,384],[365,373,383],[366,373,383],[367,373,382],[368,373,382],[369,373,382],[370,373,382],[371,373,382],[372,373,383],[373,373,383],[374,373,383],[375,373,383],[376,373,383],[377,373,383],[378,373,380],[378,382,382],[379,373,381],[380,373,380],[381,373,375],[381,377,380],[382,373,374],[382,377,380],[383,373,375],[383,377,380],[384,373,375],[384,377,380],[385,373,379],[386,373,378],[387,372,377],[388,373,376],[389,373,375]]},{"id":4,"key":"huangbeiling","cell_count":729,"buildable_count":607,"runs":[[342,415,415],[343,415,416],[344,414,415],[345,414,416],[346,414,417],[347,413,413],[347,416,418],[348,416,418],[349,414,414],[349,416,418],[350,416,419],[351,413,414],[351,417,422],[352,417,424],[353,412,412],[353,418,423],[354,411,413],[354,417,422],[355,410,422],[355,425,425],[356,410,422],[356,425,426],[357,409,425],[358,408,424],[359,407,422],[360,406,423],[361,406,422],[362,405,422],[363,404,423],[364,404,423],[365,403,421],[365,423,423],[366,402,422],[366,424,424],[367,402,425],[368,401,421],[368,426,426],[369,401,406],[369,408,421],[369,423,424],[369,426,426],[370,400,405],[370,407,407],[370,409,421],[370,423,423],[370,426,426],[371,400,404],[371,406,406],[371,409,421],[371,423,423],[371,426,426],[372,400,405],[372,409,420],[372,422,422],[372,425,425],[373,400,405],[373,407,420],[373,422,422],[374,400,417],[374,421,421],[375,400,416],[375,420,420],[376,400,416],[376,419,419],[376,422,426],[377,400,414],[377,422,426],[378,400,413],[378,416,417],[378,420,424],[379,400,413],[379,415,415],[379,419,423],[380,400,413],[380,417,422],[381,400,410],[381,414,414],[381,416,422],[382,400,404],[382,406,408],[382,417,422],[383,401,403],[383,419,420],[384,401,402]]},{"id":5,"key":"sungang","cell_count":1712,"buildable_count":864,"runs":[[314,348,348],[314,361,362],[316,344,344],[316,358,358],[317,348,350],[318,347,348],[318,350,351],[319,348,349],[319,351,351],[319,367,367],[320,352,352],[320,365,365],[320,368,368],[321,343,343],[321,353,353],[322,341,341],[322,351,351],[322,353,354],[322,366,366],[323,344,344],[323,351,351],[323,355,358],[323,366,366],[323,369,369],[324,343,343],[324,355,360],[324,366,366],[325,336,336],[325,340,340],[325,342,344],[325,355,363],[325,366,366],[326,340,341],[326,343,343],[326,355,361],[326,363,363],[326,381,382],[327,341,341],[327,353,353],[327,360,361],[327,367,367],[327,370,372],[327,377,382],[328,361,361],[328,364,364],[328,369,370],[328,375,378],[328,380,382],[329,362,362],[329,365,365],[329,370,370],[329,374,382],[330,340,340],[330,344,344],[330,357,357],[330,370,373],[330,375,383],[331,341,341],[331,344,344],[331,357,357],[331,363,365],[331,369,372],[331,374,383],[332,342,342],[332,344,345],[332,350,350],[332,366,366],[332,372,383],[333,336,336],[333,343,345],[333,349,351],[333,374,384],[334,349,351],[334,365,368],[334,373,373],[334,375,384],[335,359,359],[335,370,370],[335,376,385],[336,340,340],[336,351,352],[336,366,368],[336,374,385],[337,351,352],[337,360,360],[337,364,369],[337,371,371],[337,374,385],[338,341,344],[338,351,353],[338,355,355],[338,360,360],[338,367,371],[338,374,385],[339,351,353],[339,355,355],[339,366,367],[339,370,385],[340,349,355],[340,371,371],[340,373,385],[341,347,347],[341,350,354],[341,362,362],[341,370,370],[341,373,381],[341,383,384],[342,345,345],[342,348,348],[342,351,356],[342,363,363],[342,372,374],[342,376,380],[342,382,385],[343,343,343],[343,345,346],[343,353,354],[343,364,364],[343,371,373],[343,377,381],[343,383,385],[344,346,346],[344,351,352],[344,354,355],[344,372,376],[344,378,390],[345,345,345],[345,347,347],[345,350,350],[345,352,356],[345,372,372],[345,375,375],[345,378,391],[346,345,345],[346,347,357],[346,372,373],[346,377,391],[347,346,346],[347,349,350],[347,353,358],[347,361,361],[347,370,391],[348,356,363],[348,366,391],[349,357,391],[350,358,391],[351,359,370],[351,373,391],[352,359,368],[352,373,391],[353,360,363],[353,373,391],[354,373,391],[355,373,391],[356,373,391],[357,373,378],[357,380,392],[358,373,392],[359,373,392],[360,373,392],[361,373,393],[362,373,393],[363,374,391]]},{"id":6,"key":"donghu_liantang","cell_count":4401,"buildable_count":1627,"runs":[[299,450,452],[300,448,451],[300,453,454],[300,456,458],[300,461,462],[300,465,466],[301,448,453],[301,456,457],[301,459,466],[301,468,468],[302,449,450],[302,452,452],[302,455,455],[302,457,466],[303,448,451],[303,454,468],[303,470,470],[304,446,446],[304,448,448],[304,453,469],[305,451,468],[305,471,471],[306,443,443],[306,449,465],[306,467,467],[307,448,452],[307,454,465],[308,446,447],[308,449,451],[308,453,462],[308,464,465],[309,434,436],[309,445,450],[309,452,461],[309,463,464],[309,468,468],[309,471,471],[310,433,434],[310,436,436],[310,439,440],[310,443,463],[310,467,468],[311,434,434],[311,439,456],[311,459,463],[312,439,462],[313,436,436],[313,439,441],[313,445,454],[313,456,461],[313,465,465],[314,429,429],[314,431,431],[314,437,437],[314,439,440],[314,445,454],[314,456,460],[315,440,440],[315,445,453],[315,455,458],[315,464,471],[316,444,453],[316,455,456],[316,459,461],[316,463,463],[316,465,465],[316,467,471],[317,423,426],[317,444,454],[317,462,462],[317,464,468],[317,470,470],[317,477,477],[318,425,431],[318,442,449],[318,451,456],[318,463,466],[318,468,469],[318,473,473],[318,482,482],[319,425,425],[319,427,430],[319,432,433],[319,442,448],[319,452,457],[319,460,460],[319,467,467],[319,469,472],[319,475,475],[319,480,481],[320,420,420],[320,427,429],[320,431,434],[320,442,448],[320,450,450],[320,454,460],[320,464,465],[320,469,469],[320,472,472],[320,474,474],[321,426,426],[321,428,432],[321,442,448],[321,455,466],[321,469,470],[321,477,477],[322,418,418],[322,425,425],[322,427,431],[322,439,448],[322,455,460],[322,462,471],[322,476,476],[322,478,479],[323,422,422],[323,426,428],[323,430,430],[323,439,445],[323,451,451],[323,455,462],[323,464,472],[323,477,477],[323,483,483],[324,419,420],[324,423,423],[324,425,426],[324,428,428],[324,438,445],[324,448,448],[324,455,469],[324,472,472],[324,474,474],[325,383,384],[325,386,387],[325,420,421],[325,423,423],[325,438,439],[325,442,445],[325,447,450],[325,452,452],[325,455,456],[325,458,468],[325,472,472],[326,383,384],[326,387,388],[326,417,417],[326,421,421],[326,426,427],[326,432,432],[326,436,438],[326,441,441],[326,443,444],[326,448,449],[326,455,457],[326,459,468],[326,473,473],[327,383,385],[327,392,392],[327,417,417],[327,420,421],[327,424,424],[327,426,426],[327,432,432],[327,436,438],[327,443,443],[327,452,452],[327,456,457],[327,460,467],[327,474,474],[328,383,389],[328,394,397],[328,399,399],[328,404,404],[328,413,414],[328,421,422],[328,424,424],[328,433,433],[328,436,437],[328,439,439],[328,442,443],[328,447,447],[328,451,452],[328,461,467],[328,474,474],[329,383,394],[329,402,405],[329,413,415],[329,421,422],[329,431,434],[329,436,440],[329,442,445],[329,450,450],[329,455,455],[329,457,458],[329,462,463],[329,465,467],[330,384,393],[330,398,398],[330,400,406],[330,410,410],[330,414,414],[330,422,422],[330,430,430],[330,433,433],[330,435,441],[330,449,449],[330,454,454],[330,464,467],[330,469,469],[331,384,392],[331,401,406],[331,414,414],[331,422,424],[331,430,430],[331,435,441],[331,445,447],[331,451,451],[331,464,464],[331,466,466],[331,470,470],[331,474,474],[332,384,391],[332,402,406],[332,413,415],[332,420,422],[332,424,426],[332,434,440],[332,444,444],[332,452,452],[332,454,454],[332,482,482],[333,385,391],[333,396,396],[333,399,400],[333,403,407],[333,412,413],[333,415,415],[333,419,422],[333,425,425],[333,434,435],[333,437,437],[333,440,440],[333,450,450],[333,452,452],[334,385,392],[334,399,399],[334,404,408],[334,412,412],[334,414,414],[334,416,416],[334,418,422],[334,425,425],[334,434,437],[334,439,440],[334,445,448],[334,454,455],[334,475,475],[335,386,392],[335,401,401],[335,405,412],[335,417,422],[335,426,426],[335,433,437],[335,442,443],[335,445,449],[335,451,451],[335,453,453],[335,456,456],[336,386,390],[336,397,397],[336,401,401],[336,403,403],[336,406,412],[336,417,422],[336,426,426],[336,432,434],[336,436,437],[336,440,441],[336,445,448],[336,452,452],[336,454,454],[336,491,491],[337,386,389],[337,393,393],[337,406,412],[337,414,414],[337,417,419],[337,421,423],[337,438,440],[337,443,443],[337,446,449],[337,451,451],[337,455,455],[337,468,468],[337,491,491],[338,386,388],[338,390,391],[338,394,394],[338,404,414],[338,416,416],[338,418,418],[338,421,423],[338,438,439],[338,444,450],[338,453,454],[338,468,468],[338,471,471],[339,386,389],[339,391,395],[339,398,398],[339,402,416],[339,422,422],[339,440,440],[339,445,446],[339,449,449],[339,452,452],[339,468,468],[340,386,399],[340,402,417],[340,440,442],[340,445,445],[340,448,448],[340,468,468],[341,386,417],[341,441,443],[341,447,448],[342,386,414],[342,441,442],[342,446,448],[343,386,399],[343,407,414],[343,431,431],[343,433,433],[343,440,442],[343,446,446],[344,407,413],[344,416,416],[344,431,431],[344,436,436],[344,441,441],[344,462,462],[345,407,413],[345,417,417],[345,431,432],[345,436,436],[345,445,447],[345,482,482],[346,406,413],[346,479,479],[347,406,412],[347,435,435],[347,441,441],[348,406,412],[348,429,429],[348,435,435],[348,446,446],[348,462,462],[349,407,412],[349,430,430],[349,442,442],[349,445,446],[349,475,475],[350,409,412],[350,431,432],[350,439,439],[350,441,446],[351,410,412],[351,429,429],[351,431,432],[351,438,444],[351,448,448],[351,466,467],[352,412,412],[352,430,430],[352,432,432],[352,436,445],[352,469,469],[352,471,471],[353,430,430],[353,432,432],[353,435,446],[353,449,450],[354,432,452],[355,432,452],[356,429,429],[356,432,450],[356,454,454],[357,429,429],[357,432,448],[357,452,454],[358,433,447],[358,455,456],[359,428,428],[359,432,447],[359,455,456],[360,427,427],[360,432,448],[360,452,452],[360,456,456],[361,431,435],[361,438,453],[361,478,478],[362,426,426],[362,430,434],[362,438,441],[362,445,454],[362,458,458],[362,477,477],[363,426,426],[363,429,433],[363,438,440],[363,446,449],[363,452,454],[363,456,456],[363,460,461],[363,476,476],[364,424,424],[364,428,432],[364,453,455],[364,457,457],[364,459,459],[364,465,465],[364,472,472],[364,475,475],[365,424,424],[365,428,432],[365,453,457],[365,463,463],[365,468,468],[365,470,470],[365,474,474],[366,427,432],[366,453,457],[366,467,467],[366,469,469],[366,471,471],[366,474,474],[367,426,431],[367,454,458],[368,427,431],[368,454,460],[368,466,467],[368,469,469],[368,471,471],[369,456,456],[369,465,465]]},{"id":7,"key":"shangbu","cell_count":539,"buildable_count":539,"runs":[[351,371,372],[352,369,372],[353,364,372],[354,360,372],[355,360,372],[356,359,372],[357,358,372],[358,358,372],[359,357,372],[360,356,372],[361,356,372],[362,355,372],[363,354,372],[364,354,372],[365,353,372],[366,352,372],[367,351,372],[368,351,372],[369,350,372],[370,349,372],[371,349,372],[372,349,372],[373,349,372],[374,349,372],[375,349,372],[376,349,372],[377,349,372],[378,349,372],[379,349,372]]}]}
`,Ig=`{"format":1,"source":"osm_shenzhen_admin","source_url":"https://www.openstreetmap.org/relation/3464353","license":"ODbL-1.0","reference":"present-day administrative boundary; not a historical boundary","grid":{"width":931,"height":686,"cell_m":100.0,"origin_top_left":[164400.0,2533900.0],"crs":"EPSG:32650"},"rings":[[[378.19,172.04],[379.43,178.33],[385.82,180.84],[389.89,178.32],[395.91,187.37],[402.03,185.72],[407.95,191.1],[410.24,186.23],[417.13,189.39],[417.42,202.77],[422.93,205.61],[424.52,215.65],[441.42,227.77],[436.79,243.28],[428.03,238.97],[425.51,247.91],[431.69,241.17],[429.31,246.93],[433.3,243.52],[433.26,252.8],[440.33,246.3],[438.13,251.86],[442.45,249.43],[442.6,253.94],[444.74,251.19],[444.5,255.13],[451.28,256.43],[455.27,245.86],[460.7,242.87],[458.47,237.37],[471.14,225.11],[466.39,223.49],[464.9,218.71],[471.14,218.7],[470.52,214.28],[473.66,211.55],[471.03,193.13],[485.78,186.28],[483.97,173.29],[491.45,166.41],[491.44,162.08],[484.08,155.36],[485.91,149.48],[479.79,149.13],[478.74,144.8],[482.51,141.91],[475.5,138.66],[476.29,132.92],[457.75,133.51],[457.79,129.42],[460.82,131.03],[463.37,127.64],[456.91,120.63],[457.61,125.37],[455.19,124.79],[454.83,117.58],[465.75,110.43],[484.13,106.32],[492.89,86.48],[498.06,85.99],[503.55,80.17],[509.71,87.81],[511.79,102.94],[523.35,105.71],[529.82,116.55],[543.08,113.19],[547.69,108.58],[547.13,104.91],[553.48,102.85],[561.9,93.78],[564.21,87.39],[571.15,87.2],[577.28,94.29],[588.68,92.9],[593.99,96.58],[599.0,89.28],[607.03,91.57],[611.24,87.12],[628.95,87.62],[634.4,90.45],[630.6,98.71],[632.04,108.86],[625.66,110.88],[623.06,115.42],[625.53,121.06],[634.67,122.12],[637.89,129.31],[636.4,136.32],[640.66,137.91],[648.28,134.71],[669.76,145.79],[676.43,141.59],[677.82,125.98],[686.66,119.54],[693.29,124.12],[701.26,142.52],[704.95,142.21],[699.63,145.63],[702.59,149.78],[695.99,151.54],[695.89,169.01],[686.83,176.23],[683.86,183.98],[688.62,196.96],[701.23,194.44],[708.08,211.34],[715.7,209.7],[723.19,212.81],[725.99,218.43],[722.21,230.65],[708.46,236.43],[711.93,253.83],[730.74,249.03],[734.79,243.76],[759.17,251.98],[763.8,245.88],[785.49,245.57],[802.29,257.14],[864.11,246.82],[880.43,256.28],[892.02,275.49],[895.68,349.79],[907.75,376.04],[930.42,397.83],[931.0,429.06],[923.75,440.94],[889.2,457.85],[863.87,479.13],[840.54,516.85],[841.74,529.83],[913.45,686.0],[782.41,686.0],[784.07,585.22],[737.02,469.67],[738.72,385.21],[717.26,365.97],[613.47,357.13],[554.83,359.21],[514.43,374.85],[510.76,382.6],[503.26,382.46],[503.93,377.66],[494.83,368.58],[477.05,366.62],[456.79,370.01],[452.87,363.63],[443.43,361.8],[438.95,364.08],[436.88,360.94],[431.83,368.47],[426.99,368.82],[424.35,375.44],[426.72,377.4],[422.94,382.99],[404.45,382.62],[385.49,395.84],[377.31,389.56],[361.75,387.74],[350.39,394.92],[345.85,406.62],[330.92,412.79],[327.49,422.34],[323.61,424.52],[295.65,419.37],[280.85,425.76],[264.65,414.98],[214.98,455.88],[132.93,502.47],[130.73,608.26],[106.94,674.53],[98.16,680.32],[95.68,686.0],[86.7,686.0],[65.41,668.96],[29.88,674.2],[0.0,650.97],[0.0,492.23],[10.89,478.94],[11.22,439.38],[0.0,402.99],[0.0,333.67],[10.98,312.46],[0.0,300.55],[0.0,167.46],[17.35,166.65],[24.08,157.18],[37.18,147.13],[53.66,139.18],[58.26,131.16],[56.55,120.22],[66.64,112.02],[65.96,103.97],[76.76,105.64],[80.76,95.81],[93.01,95.18],[103.74,86.09],[107.07,76.38],[105.58,65.53],[101.65,62.24],[108.46,50.22],[118.95,45.93],[124.96,51.44],[129.81,51.01],[132.3,47.06],[141.01,47.01],[139.31,37.67],[142.95,38.83],[147.29,27.06],[147.69,30.16],[153.21,31.59],[154.19,26.99],[158.05,26.94],[155.08,23.05],[160.61,20.14],[158.61,24.53],[164.27,28.15],[170.77,25.92],[165.54,30.55],[160.58,29.26],[163.76,32.97],[161.78,35.52],[167.85,37.86],[167.34,40.97],[169.88,37.3],[174.71,38.6],[174.12,44.08],[183.69,45.15],[183.62,43.29],[184.15,42.4],[184.24,45.36],[182.03,45.64],[183.19,46.89],[192.0,40.84],[198.41,41.26],[204.86,43.58],[188.94,43.38],[187.39,46.76],[192.57,50.39],[189.13,50.54],[186.16,46.46],[182.95,47.55],[175.2,46.44],[171.02,43.41],[173.62,52.64],[185.08,56.79],[208.0,53.21],[209.7,57.36],[226.02,66.56],[227.17,74.4],[235.12,72.53],[236.42,76.36],[247.19,79.41],[248.93,83.17],[242.49,87.74],[245.36,93.13],[245.57,88.48],[247.82,91.54],[251.36,88.56],[251.12,90.82],[261.77,90.54],[264.56,110.22],[269.27,118.85],[265.59,123.44],[273.09,131.31],[288.36,135.18],[298.23,128.4],[311.02,131.28],[320.19,122.97],[323.9,132.87],[320.96,140.26],[327.94,139.88],[330.48,143.15],[335.5,140.63],[334.29,148.06],[340.5,148.71],[346.43,158.51],[356.54,147.34],[362.21,148.59],[364.31,152.35],[370.99,151.54],[373.41,161.78],[371.48,164.57],[378.19,172.04]],[[338.31,402.33],[338.35,402.4],[338.34,402.34],[338.31,402.33]],[[338.36,401.92],[338.36,401.97],[338.37,401.93],[338.36,401.92]],[[338.45,401.93],[338.46,402.0],[338.51,401.96],[338.45,401.93]],[[338.48,402.49],[338.38,402.42],[338.37,402.48],[338.48,402.49]],[[338.51,401.32],[338.53,401.36],[338.54,401.33],[338.51,401.32]],[[338.53,401.99],[338.63,402.06],[338.65,402.02],[338.53,401.99]],[[338.67,401.31],[338.8,401.45],[338.64,401.4],[338.67,401.31]],[[338.75,400.96],[338.99,400.91],[338.99,401.04],[338.75,400.96]],[[338.77,400.99],[338.79,401.03],[338.8,401.0],[338.77,400.99]],[[338.8,401.45],[338.67,401.31],[338.64,401.4],[338.8,401.45]],[[338.85,401.44],[338.88,401.44],[338.85,401.43],[338.85,401.44]],[[338.94,402.45],[338.82,402.57],[338.86,402.58],[338.94,402.45]],[[338.99,400.91],[338.75,400.96],[338.99,401.04],[338.99,400.91]],[[338.99,402.47],[339.02,402.49],[339.02,402.49],[338.99,402.47]],[[339.04,402.59],[339.07,402.63],[339.08,402.6],[339.04,402.59]],[[339.08,402.5],[339.09,402.58],[339.11,402.51],[339.08,402.5]],[[339.13,402.22],[339.26,402.29],[339.27,402.27],[339.13,402.22]],[[339.15,402.15],[339.25,402.22],[339.27,402.19],[339.15,402.15]],[[339.34,402.25],[339.29,402.29],[339.32,402.31],[339.34,402.25]],[[339.35,401.07],[339.36,401.27],[339.29,401.24],[339.35,401.07]],[[339.36,401.55],[339.53,401.71],[339.34,401.6],[339.36,401.55]],[[339.41,401.28],[339.56,401.24],[339.53,401.33],[339.41,401.28]],[[339.42,401.09],[339.29,401.24],[339.36,401.27],[339.42,401.09]],[[339.47,401.11],[339.53,401.33],[339.5,401.13],[339.47,401.11]],[[339.55,401.14],[339.55,401.18],[339.57,401.15],[339.55,401.14]],[[339.56,401.62],[339.37,401.66],[339.53,401.71],[339.56,401.62]],[[339.69,401.72],[339.71,401.77],[339.73,401.73],[339.69,401.72]]]}
`,Pg=`{
  "format": 2,
  "generated_by": "pipeline/m3d_historical_zones.py",
  "source": "docs/spikes/scene-review/zoning/core-basin-design-grid.json",
  "proposal": "docs/spikes/scene-review/zoning/core-basin-proposals.json",
  "date": "1984-01-24",
  "evidence_status": "design_note",
  "grid": {
    "crs": "EPSG:32650",
    "cell_m": 100,
    "origin_top_left": [
      164400,
      2533900
    ],
    "box": [
      344,
      343,
      419,
      398
    ]
  },
  "box": [
    344,
    343,
    419,
    398
  ],
  "zones": [
    {
      "id": "luohu-works",
      "name": {
        "zh": "国贸及罗湖在建核心",
        "en": "Guomao & Luohu works"
      },
      "use": "commercial",
      "intensity": "high",
      "stage": "works",
      "ground_state": "graded_works",
      "cellCount": 6,
      "runs": [
        [
          378,
          389,
          390
        ],
        [
          379,
          389,
          390
        ],
        [
          380,
          390,
          390
        ],
        [
          381,
          390,
          390
        ]
      ],
      "label": [
        395.4,
        379.0
      ],
      "claims": [
        "core_basin.guomao.site",
        "phase1.guomao.construction_visible_january_visit",
        "phase1.guomao.standard_floors_started",
        "atlas.photo.szlzp.1520"
      ]
    },
    {
      "id": "luohu-high",
      "name": {
        "zh": "罗湖干道商业核心",
        "en": "Luohu commercial core"
      },
      "use": "commercial",
      "intensity": "high",
      "stage": "proposal",
      "ground_state": "built_1984",
      "cellCount": 12,
      "runs": [
        [
          378,
          392,
          392
        ],
        [
          379,
          391,
          392
        ],
        [
          380,
          391,
          392
        ],
        [
          382,
          389,
          392
        ],
        [
          383,
          389,
          390
        ],
        [
          383,
          392,
          392
        ]
      ],
      "label": [
        395.2,
        382.2
      ],
      "claims": [
        "phase1.fiscal.luohu.site_servicing_estimate.1980",
        "phase1.shennan.east_reach_1983",
        "core_basin.guoshang.site",
        "phase1.guoshang.commercial_building_completed",
        "atlas.photo.szlzp.1554"
      ]
    },
    {
      "id": "luohu-support",
      "name": {
        "zh": "罗湖商业街块",
        "en": "Luohu commercial blocks"
      },
      "use": "commercial",
      "intensity": "standard",
      "stage": "proposal",
      "ground_state": "built_1984",
      "cellCount": 12,
      "runs": [
        [
          379,
          387,
          387
        ],
        [
          380,
          387,
          387
        ],
        [
          380,
          393,
          394
        ],
        [
          381,
          387,
          387
        ],
        [
          381,
          394,
          394
        ],
        [
          382,
          387,
          387
        ],
        [
          382,
          393,
          393
        ],
        [
          383,
          387,
          387
        ],
        [
          384,
          387,
          387
        ],
        [
          385,
          387,
          387
        ],
        [
          386,
          387,
          387
        ]
      ],
      "label": [
        389.67,
        382.42
      ],
      "claims": [
        "phase1.fiscal.luohu.site_servicing_estimate.1980",
        "phase1.video.1984.aerial_urban_fabric",
        "atlas.photo.szlzp.1554"
      ]
    },
    {
      "id": "luohu-housing",
      "name": {
        "zh": "罗湖住宅组团",
        "en": "Luohu housing"
      },
      "use": "residential",
      "intensity": "standard",
      "stage": "proposal",
      "ground_state": "built_1984",
      "cellCount": 24,
      "runs": [
        [
          384,
          388,
          388
        ],
        [
          384,
          390,
          394
        ],
        [
          385,
          388,
          388
        ],
        [
          385,
          390,
          394
        ],
        [
          386,
          388,
          388
        ],
        [
          386,
          390,
          394
        ],
        [
          387,
          388,
          388
        ],
        [
          387,
          390,
          394
        ]
      ],
      "label": [
        391.2,
        389.6
      ],
      "claims": [
        "phase1.video.1984.aerial_urban_fabric",
        "atlas.photo.szlzp.1523"
      ]
    },
    {
      "id": "shangbu-factories",
      "name": {
        "zh": "上步工业与电子片区",
        "en": "Shangbu industrial & electronics"
      },
      "use": "industrial",
      "intensity": "standard",
      "stage": "proposal",
      "ground_state": "built_1984",
      "cellCount": 70,
      "runs": [
        [
          375,
          349,
          353
        ],
        [
          375,
          355,
          363
        ],
        [
          376,
          349,
          353
        ],
        [
          376,
          355,
          363
        ],
        [
          377,
          349,
          353
        ],
        [
          377,
          355,
          363
        ],
        [
          378,
          349,
          353
        ],
        [
          378,
          355,
          363
        ],
        [
          379,
          349,
          353
        ],
        [
          379,
          355,
          363
        ]
      ],
      "label": [
        346.5,
        383.2
      ],
      "claims": [
        "phase1.zoning.shangbu.factory_1_completed",
        "phase1.housing.shangbu_bagualing.completed_industrial_floor.1984",
        "phase1.zoning.electronics_building.completed",
        "atlas.photo.electronics_section.caption_1983",
        "atlas.photo.szlzp.1561"
      ]
    },
    {
      "id": "shangbu-housing",
      "name": {
        "zh": "上步住宅组团",
        "en": "Shangbu housing"
      },
      "use": "residential",
      "intensity": "standard",
      "stage": "proposal",
      "ground_state": "built_1984",
      "cellCount": 37,
      "runs": [
        [
          372,
          355,
          363
        ],
        [
          373,
          349,
          353
        ],
        [
          373,
          355,
          363
        ],
        [
          374,
          349,
          353
        ],
        [
          374,
          355,
          363
        ]
      ],
      "label": [
        364.8,
        369.5
      ],
      "claims": [
        "phase1.map.1982.shangbu_industrial",
        "atlas.photo.szlzp.1559",
        "atlas.photo.szlzp.1558"
      ]
    },
    {
      "id": "shangbu-works",
      "name": {
        "zh": "上步平整施工区",
        "en": "Shangbu active works"
      },
      "use": "industrial",
      "intensity": "low",
      "stage": "works",
      "ground_state": "graded_works",
      "cellCount": 27,
      "runs": [
        [
          369,
          355,
          363
        ],
        [
          370,
          355,
          363
        ],
        [
          371,
          355,
          363
        ]
      ],
      "label": [
        355.0,
        366.8
      ],
      "claims": [
        "atlas.photo.szlzp.1561",
        "atlas.photo.szlzp.1558",
        "atlas.photo.szlzp.1559"
      ]
    },
    {
      "id": "shangbu-edge",
      "name": {
        "zh": "上步西北预留地",
        "en": "Shangbu reserve"
      },
      "use": "reserve",
      "intensity": "low",
      "stage": "proposal",
      "ground_state": "retained_farm",
      "cellCount": 18,
      "runs": [
        [
          369,
          350,
          352
        ],
        [
          370,
          349,
          353
        ],
        [
          371,
          349,
          353
        ],
        [
          372,
          349,
          353
        ]
      ],
      "label": [
        345.0,
        367.8
      ],
      "claims": [
        "site.shangbu_land.exists_1979"
      ]
    },
    {
      "id": "bagualing",
      "name": {
        "zh": "八卦岭土方工地",
        "en": "Bagualing earthworks"
      },
      "use": "industrial",
      "intensity": "low",
      "stage": "works",
      "ground_state": "graded_works",
      "cellCount": 39,
      "runs": [
        [
          361,
          363,
          375
        ],
        [
          362,
          363,
          375
        ],
        [
          363,
          363,
          375
        ]
      ],
      "label": [
        359.0,
        359.2
      ],
      "claims": [
        "phase1.zoning.bagualing.first_works",
        "phase1.zoning.bagualing.road_envelope_gazetteer"
      ]
    },
    {
      "id": "shuibei",
      "name": {
        "zh": "水贝工业候选区",
        "en": "Shuibei candidate"
      },
      "use": "industrial",
      "intensity": "low",
      "stage": "proposal",
      "ground_state": "retained_farm",
      "cellCount": 17,
      "runs": [
        [
          348,
          396,
          398
        ],
        [
          349,
          396,
          398
        ],
        [
          350,
          395,
          398
        ],
        [
          351,
          395,
          396
        ],
        [
          351,
          398,
          398
        ],
        [
          352,
          395,
          398
        ]
      ],
      "label": [
        400.5,
        348.5
      ],
      "claims": [
        "phase1.zoning.shuibei.industrial_development_proposal",
        "phase1.zoning.shuibei.road_envelope_gazetteer"
      ]
    },
    {
      "id": "hubei-housing",
      "name": {
        "zh": "湖贝—黄贝岭路侧住宅",
        "en": "Hubei–Huangbeiling housing"
      },
      "use": "residential",
      "intensity": "standard",
      "stage": "proposal",
      "ground_state": "built_1984",
      "cellCount": 33,
      "runs": [
        [
          371,
          410,
          413
        ],
        [
          372,
          398,
          404
        ],
        [
          372,
          409,
          413
        ],
        [
          373,
          398,
          404
        ],
        [
          373,
          408,
          409
        ],
        [
          373,
          411,
          411
        ],
        [
          374,
          398,
          403
        ],
        [
          374,
          405,
          405
        ]
      ],
      "label": [
        400.0,
        365.8
      ],
      "claims": [
        "atlas.photo.szlzp.1552",
        "atlas.photo.szlzp.1553"
      ]
    },
    {
      "id": "huangbeiling-works",
      "name": {
        "zh": "黄贝岭路侧工地",
        "en": "Huangbeiling roadside works"
      },
      "use": "industrial",
      "intensity": "low",
      "stage": "works",
      "ground_state": "graded_works",
      "cellCount": 33,
      "runs": [
        [
          375,
          406,
          416
        ],
        [
          376,
          405,
          416
        ],
        [
          377,
          405,
          414
        ]
      ],
      "label": [
        406.5,
        381.4
      ],
      "claims": [
        "atlas.photo.szlzp.1552"
      ]
    }
  ],
  "context": [
    {
      "id": "municipal-civic",
      "name": {
        "zh": "市政府院落",
        "en": "Municipal compound"
      },
      "kind": "civic",
      "ground_state": "civic_park",
      "cellCount": 20,
      "runs": [
        [
          376,
          364,
          368
        ],
        [
          377,
          364,
          368
        ],
        [
          378,
          364,
          368
        ],
        [
          379,
          364,
          368
        ]
      ],
      "label": [
        366.5,
        378.0
      ],
      "claims": [
        "phase1.site.municipal_government.1981_location",
        "phase1.map.1982.municipal_government_compound",
        "phase1.photo.1984.municipal_government_form"
      ]
    },
    {
      "id": "lizhi-park",
      "name": {
        "zh": "荔枝公园",
        "en": "Lizhi Park"
      },
      "kind": "park",
      "ground_state": "civic_park",
      "cellCount": 24,
      "runs": [
        [
          374,
          369,
          373
        ],
        [
          375,
          369,
          373
        ],
        [
          376,
          369,
          373
        ],
        [
          377,
          369,
          372
        ],
        [
          378,
          369,
          369
        ],
        [
          378,
          371,
          373
        ],
        [
          379,
          369,
          369
        ]
      ],
      "label": [
        367.2,
        372.4
      ],
      "claims": [
        "atlas.photo.szlzp.1557",
        "atlas.photo.szlzp.1558"
      ]
    },
    {
      "id": "luohu-station-yard",
      "name": {
        "zh": "罗湖车站站场",
        "en": "Luohu station yard"
      },
      "kind": "yard",
      "ground_state": "transport_yard",
      "cellCount": 13,
      "runs": [
        [
          388,
          385,
          386
        ],
        [
          389,
          385,
          386
        ],
        [
          390,
          385,
          386
        ],
        [
          391,
          386,
          386
        ],
        [
          392,
          385,
          386
        ],
        [
          393,
          385,
          386
        ],
        [
          394,
          385,
          386
        ]
      ],
      "label": [
        386.04,
        391.5
      ],
      "claims": [
        "site.shenzhen_station.exists_1979",
        "site.luohu_crossing.exists_1979",
        "phase1.map.1982.luohu_station_crossing"
      ]
    },
    {
      "id": "sungang-yard",
      "name": {
        "zh": "笋岗货场",
        "en": "Sungang freight yard"
      },
      "kind": "yard",
      "ground_state": "transport_yard",
      "cellCount": 8,
      "runs": [
        [
          354,
          383,
          384
        ],
        [
          355,
          383,
          384
        ],
        [
          356,
          383,
          384
        ],
        [
          357,
          383,
          384
        ]
      ],
      "label": [
        384.0,
        356.0
      ],
      "claims": [
        "phase1.rail.sungang.opened_1962",
        "phase1.rail.sungang.renamed_1977"
      ]
    },
    {
      "id": "wenjindu-port",
      "name": {
        "zh": "文锦渡口岸",
        "en": "Wenjindu port"
      },
      "kind": "yard",
      "ground_state": "transport_yard",
      "cellCount": 9,
      "runs": [
        [
          380,
          399,
          401
        ],
        [
          381,
          399,
          401
        ],
        [
          382,
          399,
          401
        ]
      ],
      "label": [
        400.5,
        381.5
      ],
      "claims": [
        "site.wenjindu_crossing.exists_1979",
        "atlas.photo.szlzp.971"
      ]
    }
  ],
  "roads": [
    {
      "id": "town-west-approach",
      "class": "street",
      "basis": "dated",
      "points": [
        [
          375.44,
          379.14
        ],
        [
          376.52,
          378.46
        ],
        [
          377.68,
          377.84
        ],
        [
          378.66,
          377.44
        ],
        [
          379.46,
          377.08
        ],
        [
          380.28,
          376.78
        ],
        [
          381.42,
          376.4
        ],
        [
          381.708,
          376.302
        ]
      ]
    },
    {
      "id": "town-west-approach",
      "class": "street",
      "basis": "dated",
      "points": [
        [
          382.24,
          376.121
        ],
        [
          382.48,
          376.04
        ],
        [
          383.412,
          375.871
        ]
      ]
    },
    {
      "id": "town-west-approach",
      "class": "street",
      "basis": "dated",
      "points": [
        [
          383.753,
          375.863
        ],
        [
          384.64,
          375.98
        ]
      ]
    },
    {
      "id": "town-cross-east-west",
      "class": "street",
      "basis": "dated",
      "points": [
        [
          384.64,
          375.98
        ],
        [
          384.92,
          375.68
        ],
        [
          385.36,
          375.52
        ],
        [
          385.7,
          375.4
        ],
        [
          385.96,
          375.26
        ],
        [
          386.12,
          375.2
        ],
        [
          386.2,
          375.18
        ],
        [
          386.5,
          375.08
        ],
        [
          387.0,
          375.1
        ],
        [
          387.4,
          375.08
        ],
        [
          387.64,
          375.16
        ],
        [
          387.78,
          375.28
        ],
        [
          388.78,
          375.48
        ],
        [
          389.54,
          375.44
        ],
        [
          390.24,
          375.32
        ],
        [
          390.92,
          375.24
        ]
      ]
    },
    {
      "id": "town-cross-north-south",
      "class": "street",
      "basis": "dated",
      "points": [
        [
          388.02,
          374.08
        ],
        [
          387.94,
          374.6
        ],
        [
          387.88,
          375.02
        ],
        [
          387.78,
          375.28
        ],
        [
          387.72,
          375.7
        ],
        [
          387.68,
          376.06
        ]
      ]
    },
    {
      "id": "jiefang-bend",
      "class": "street",
      "basis": "proxy",
      "points": [
        [
          386.745,
          374.976
        ],
        [
          387.804,
          374.505
        ],
        [
          388.843,
          374.199
        ],
        [
          389.711,
          374.275
        ],
        [
          390.612,
          374.327
        ],
        [
          391.442,
          374.158
        ],
        [
          391.543,
          373.683
        ],
        [
          391.468,
          372.952
        ],
        [
          391.533,
          372.545
        ],
        [
          391.791,
          371.949
        ]
      ]
    },
    {
      "id": "jianshe",
      "class": "street",
      "basis": "proxy",
      "points": [
        [
          385.617,
          376.547
        ],
        [
          385.987,
          380.935
        ],
        [
          386.1,
          384.399
        ],
        [
          386.378,
          388.584
        ],
        [
          386.435,
          391.211
        ]
      ]
    },
    {
      "id": "town-north-frontage",
      "class": "track",
      "basis": "proxy",
      "points": [
        [
          386.52,
          373.76
        ],
        [
          387.18,
          373.8
        ],
        [
          388.02,
          374.08
        ],
        [
          388.84,
          374.22
        ],
        [
          389.74,
          374.34
        ],
        [
          390.46,
          374.6
        ]
      ]
    },
    {
      "id": "town-south-frontage",
      "class": "track",
      "basis": "proxy",
      "points": [
        [
          386.0,
          375.98
        ],
        [
          386.92,
          376.04
        ],
        [
          387.68,
          376.06
        ],
        [
          388.54,
          376.28
        ],
        [
          389.4,
          376.54
        ],
        [
          390.14,
          376.72
        ]
      ]
    },
    {
      "id": "town-west-link",
      "class": "track",
      "basis": "proxy",
      "points": [
        [
          384.64,
          375.98
        ],
        [
          385.4,
          375.96
        ],
        [
          386.0,
          375.98
        ],
        [
          386.08,
          375.36
        ],
        [
          386.12,
          375.2
        ],
        [
          386.2,
          374.82
        ],
        [
          386.52,
          373.76
        ]
      ]
    },
    {
      "id": "hubei-north-link",
      "class": "track",
      "basis": "proxy",
      "points": [
        [
          391.06,
          371.12
        ],
        [
          391.46,
          370.14
        ],
        [
          392.34,
          368.88
        ],
        [
          393.06,
          367.72
        ],
        [
          393.98,
          366.38
        ],
        [
          394.6,
          365.58
        ],
        [
          395.28,
          365.0
        ]
      ]
    },
    {
      "id": "east-crossing-approach",
      "class": "track",
      "basis": "proxy",
      "points": [
        [
          394.64,
          383.64
        ],
        [
          395.42,
          383.86
        ],
        [
          396.26,
          384.0
        ],
        [
          397.12,
          384.3
        ],
        [
          398.04,
          384.48
        ],
        [
          398.58,
          384.76
        ],
        [
          398.681,
          384.842
        ]
      ]
    },
    {
      "id": "east-crossing-approach",
      "class": "track",
      "basis": "proxy",
      "points": [
        [
          399.341,
          385.441
        ],
        [
          399.46,
          385.56
        ],
        [
          399.82,
          385.86
        ]
      ]
    },
    {
      "id": "shangbu-east-west-corridor",
      "class": "avenue",
      "basis": "dated",
      "points": [
        [
          344.0,
          380.36
        ],
        [
          347.04,
          380.34
        ],
        [
          350.22,
          380.34
        ],
        [
          353.46,
          380.28
        ],
        [
          356.7,
          380.3
        ],
        [
          359.94,
          380.3
        ],
        [
          362.88,
          380.3
        ],
        [
          365.68,
          380.28
        ],
        [
          368.08,
          380.22
        ],
        [
          369.86,
          380.06
        ],
        [
          371.5,
          379.76
        ],
        [
          373.2,
          379.52
        ],
        [
          374.76,
          379.28
        ],
        [
          375.44,
          379.14
        ]
      ]
    },
    {
      "id": "market-south-road",
      "class": "avenue",
      "basis": "dated",
      "points": [
        [
          385.7,
          378.58
        ],
        [
          386.82,
          378.44
        ],
        [
          388.14,
          378.04
        ],
        [
          389.36,
          377.8
        ],
        [
          390.66,
          377.5
        ],
        [
          391.84,
          377.34
        ],
        [
          392.95,
          377.35
        ],
        [
          393.99,
          377.43
        ],
        [
          394.92,
          377.42
        ],
        [
          395.7,
          377.09
        ],
        [
          396.67,
          376.7
        ],
        [
          397.76,
          376.3
        ],
        [
          400.4,
          375.88
        ],
        [
          403.08,
          375.48
        ],
        [
          405.92,
          375.0
        ],
        [
          409.36,
          374.5
        ],
        [
          410.75,
          374.26
        ],
        [
          412.0,
          374.0
        ]
      ]
    },
    {
      "id": "shennan-huangbeiling",
      "class": "avenue",
      "basis": "proxy",
      "points": [
        [
          412.0,
          374.0
        ],
        [
          413.8,
          373.69
        ],
        [
          415.79,
          373.56
        ],
        [
          417.53,
          373.41
        ]
      ]
    },
    {
      "id": "huaqiang-north",
      "class": "avenue",
      "basis": "proxy",
      "points": [
        [
          354.47,
          382.2
        ],
        [
          354.53,
          380.3
        ],
        [
          354.41,
          376.7
        ],
        [
          354.18,
          372.43
        ],
        [
          353.8,
          368.2
        ],
        [
          353.425,
          364.916
        ]
      ]
    },
    {
      "id": "renmin-south",
      "class": "avenue",
      "basis": "proxy",
      "points": [
        [
          390.13,
          375.2
        ],
        [
          389.62,
          376.9
        ],
        [
          388.68,
          378.14
        ],
        [
          388.66,
          379.7
        ],
        [
          388.58,
          381.54
        ],
        [
          388.7,
          381.91
        ],
        [
          389.39,
          385.86
        ]
      ]
    },
    {
      "id": "shangbu-southern-link",
      "class": "street",
      "basis": "proxy",
      "points": [
        [
          344.0,
          384.12
        ],
        [
          345.84,
          383.74
        ],
        [
          347.32,
          383.4
        ],
        [
          348.8,
          383.3
        ],
        [
          350.2,
          383.08
        ],
        [
          351.82,
          382.9
        ],
        [
          353.32,
          382.76
        ],
        [
          354.7,
          382.82
        ],
        [
          356.34,
          382.4
        ],
        [
          357.82,
          381.84
        ],
        [
          359.24,
          381.48
        ],
        [
          360.48,
          381.36
        ]
      ]
    },
    {
      "id": "south-transverse-road",
      "class": "street",
      "basis": "proxy",
      "points": [
        [
          378.44,
          381.7
        ],
        [
          379.5,
          381.9
        ],
        [
          380.36,
          382.12
        ],
        [
          380.964,
          382.244
        ]
      ]
    },
    {
      "id": "south-transverse-road",
      "class": "street",
      "basis": "proxy",
      "points": [
        [
          381.319,
          382.301
        ],
        [
          382.18,
          382.4
        ],
        [
          383.3,
          382.4
        ],
        [
          384.309,
          382.349
        ]
      ]
    },
    {
      "id": "south-transverse-road",
      "class": "street",
      "basis": "proxy",
      "points": [
        [
          384.65,
          382.328
        ],
        [
          385.86,
          382.24
        ],
        [
          387.22,
          382.02
        ],
        [
          388.76,
          381.72
        ],
        [
          390.22,
          381.46
        ],
        [
          392.0,
          381.04
        ]
      ]
    },
    {
      "id": "east-lowland-link",
      "class": "street",
      "basis": "proxy",
      "points": [
        [
          395.64,
          384.16
        ],
        [
          396.8,
          383.32
        ],
        [
          398.38,
          382.26
        ],
        [
          399.84,
          381.3
        ],
        [
          401.5,
          380.2
        ],
        [
          402.68,
          379.56
        ],
        [
          404.0,
          379.16
        ],
        [
          405.32,
          379.02
        ],
        [
          406.64,
          379.18
        ],
        [
          407.94,
          379.34
        ],
        [
          409.12,
          379.24
        ],
        [
          409.94,
          379.04
        ],
        [
          410.9,
          379.6
        ],
        [
          412.0,
          380.1
        ]
      ]
    },
    {
      "id": "south-east-grid",
      "class": "street",
      "basis": "proxy",
      "points": [
        [
          388.163,
          382.641
        ],
        [
          391.937,
          381.683
        ],
        [
          395.21,
          380.452
        ],
        [
          398.263,
          379.451
        ],
        [
          401.933,
          378.502
        ]
      ]
    },
    {
      "id": "wenjin-link",
      "class": "street",
      "basis": "proxy",
      "points": [
        [
          401.85,
          367.247
        ],
        [
          401.861,
          372.509
        ],
        [
          402.097,
          377.435
        ],
        [
          401.367,
          381.182
        ]
      ]
    },
    {
      "id": "hubei-link",
      "class": "street",
      "basis": "proxy",
      "points": [
        [
          393.386,
          368.928
        ],
        [
          398.113,
          367.571
        ],
        [
          401.85,
          367.247
        ]
      ]
    },
    {
      "id": "dongmen-northeast",
      "class": "street",
      "basis": "proxy",
      "points": [
        [
          391.96,
          372.209
        ],
        [
          394.051,
          368.133
        ],
        [
          396.986,
          363.774
        ],
        [
          398.853,
          361.824
        ],
        [
          402.614,
          359.288
        ],
        [
          408.597,
          355.823
        ]
      ]
    },
    {
      "id": "shangbu-grid-south",
      "class": "street",
      "basis": "proxy",
      "points": [
        [
          348.421,
          378.4
        ],
        [
          352.678,
          378.031
        ],
        [
          356.104,
          377.734
        ],
        [
          360.258,
          377.375
        ],
        [
          363.372,
          377.105
        ]
      ]
    },
    {
      "id": "shangbu-grid-middle",
      "class": "street",
      "basis": "proxy",
      "points": [
        [
          348.578,
          375.65
        ],
        [
          352.835,
          375.281
        ],
        [
          356.261,
          374.984
        ],
        [
          360.414,
          374.625
        ],
        [
          363.737,
          374.337
        ]
      ]
    },
    {
      "id": "shangbu-grid-north",
      "class": "street",
      "basis": "proxy",
      "points": [
        [
          348.643,
          372.697
        ],
        [
          353.003,
          372.319
        ],
        [
          356.43,
          372.023
        ],
        [
          360.583,
          371.663
        ],
        [
          363.905,
          371.375
        ],
        [
          366.189,
          371.178
        ],
        [
          373.146,
          370.575
        ]
      ]
    },
    {
      "id": "shangbu-north",
      "class": "street",
      "basis": "proxy",
      "points": [
        [
          373.142,
          370.65
        ],
        [
          373.152,
          370.469
        ],
        [
          373.567,
          363.171
        ],
        [
          374.278,
          350.69
        ]
      ]
    },
    {
      "id": "sungang-west",
      "class": "street",
      "basis": "proxy",
      "points": [
        [
          353.425,
          364.916
        ],
        [
          364.223,
          363.98
        ],
        [
          373.567,
          363.171
        ],
        [
          382.497,
          362.398
        ]
      ]
    },
    {
      "id": "sungang-east",
      "class": "street",
      "basis": "proxy",
      "points": [
        [
          386.546,
          362.047
        ],
        [
          390.803,
          361.679
        ],
        [
          396.513,
          361.184
        ]
      ]
    },
    {
      "id": "hongling-link",
      "class": "street",
      "basis": "proxy",
      "points": [
        [
          379.113,
          354.692
        ],
        [
          378.655,
          362.731
        ],
        [
          378.184,
          369.192
        ],
        [
          378.506,
          374.426
        ]
      ]
    },
    {
      "id": "hongling-approach",
      "class": "street",
      "basis": "proxy",
      "points": [
        [
          375.53,
          379.45
        ],
        [
          375.74,
          377.55
        ],
        [
          376.48,
          375.65
        ],
        [
          378.506,
          374.426
        ]
      ]
    },
    {
      "id": "yannan-lane",
      "class": "street",
      "basis": "proxy",
      "points": [
        [
          360.9,
          380.3
        ],
        [
          360.88,
          378.54
        ],
        [
          360.8,
          377.0
        ]
      ]
    },
    {
      "id": "yanhe-approach",
      "class": "street",
      "basis": "proxy",
      "points": [
        [
          417.0,
          374.1
        ],
        [
          417.53,
          373.41
        ],
        [
          417.76,
          372.2
        ]
      ]
    },
    {
      "id": "west-riverbank-lane",
      "class": "track",
      "basis": "proxy",
      "points": [
        [
          358.74,
          385.88
        ],
        [
          360.06,
          386.18
        ],
        [
          361.86,
          386.42
        ],
        [
          363.192,
          386.541
        ]
      ]
    },
    {
      "id": "west-riverbank-lane",
      "class": "track",
      "basis": "proxy",
      "points": [
        [
          365.565,
          386.79
        ],
        [
          366.46,
          386.96
        ],
        [
          367.9,
          387.0
        ],
        [
          369.32,
          386.8
        ],
        [
          370.84,
          387.04
        ],
        [
          372.64,
          387.3
        ],
        [
          374.44,
          387.38
        ]
      ]
    },
    {
      "id": "guomao-service",
      "class": "track",
      "basis": "proxy",
      "points": [
        [
          387.65,
          379.92
        ],
        [
          389.27,
          379.6
        ],
        [
          390.7,
          379.36
        ],
        [
          391.59,
          379.12
        ]
      ]
    },
    {
      "id": "shangbu-service",
      "class": "track",
      "basis": "proxy",
      "points": [
        [
          354.45,
          377.71
        ],
        [
          356.3,
          377.7
        ],
        [
          358.35,
          377.7
        ]
      ]
    }
  ]
}
`,qg=`{"format":1,"generated_by":"pipeline/m3c_landcover.py","areas_sha256":"fc9003de49cb0d274f25b2b21ac1028c4dd8cb0c51f334af2e4caa9ad70212a6","placeholder":true,"evidence_status":"lead","classes":["water","tidal_flat","pond","hill","village","town","upland","lowland_farm","transport_yard"],"rule":["water: DEM water, or a 1979 water body of >= reservoir_min_cells cells","tidal_flat: coast_change 2 within two cells of 1979 water, or elevation < 3 m within two cells of DEM water","pond: coast_change 3 in a smaller 1979 water body, at or below pond_max_elev_m","hill: slope > hill_slope_pct","village: within village_radius cells of a village point, and KH-9 built texture","town: within town_radius cells of a town, state-unit or railway point, and KH-9 built texture","upland: slope > upland_slope_pct","lowland_farm: everything else","transport_yard: a cell of the 1979 design map's transport_yard areas that rules 1-3 left dry"],"thresholds":{"reservoir_min_cells":50,"pond_max_elev_m":50,"hill_slope_pct":15.0,"upland_slope_pct":6.0,"village_radius":5,"town_radius":6,"built_texture":40.0,"kh9_min_cover":0.5},"caveats":["The DEM is present-day: cut, fill and reclamation since 1979 are not undone.","Water and ponds come from one automatic Landsat MSS threshold (60 m, October 1979); small fishponds below its resolution are missed and read as lowland_farm.","Built texture is from KH-9 of 1980-09-11, after the first works began: evidence for that date, not 1979.","Village and town anchoring uses low-confidence modern or registered period-image proxies. The points supply locality only; the built-texture and terrain rules still classify the cells.","Cells without KH-9 coverage (about a sixth of Donghu-Liantang) can never be village or town.","The 1977 street sheet and county map are not georeferenced: they audit and label, they do not classify.","Transport yards are drawn on the core-basin 1979 design map from the station, crossing and freight-yard sites; their extents are design notes, not surveyed boundaries."],"claims":[{"id":"phase1.map.landsat_1979","use":"design_note"},{"id":"phase1.map.kh9_1980","use":"design_note"},{"id":"phase1.map.shenzhenxu_refs","use":"design_note"},{"id":"site.shenzhen_station.exists_1979","use":"design_note"},{"id":"site.luohu_crossing.exists_1979","use":"design_note"},{"id":"phase1.rail.sungang.opened_1962","use":"design_note"},{"id":"phase1.rail.sungang.renamed_1977","use":"design_note"},{"id":"site.wenjindu_crossing.exists_1979","use":"design_note"}],"grid":{"width":931,"height":686,"cell_m":100.0},"areas":[{"id":1,"key":"market_town","cell_count":544,"counts":{"water":0,"tidal_flat":0,"pond":2,"hill":58,"village":55,"town":70,"upland":78,"lowland_farm":281,"transport_yard":0},"runs":{"pond":[[346,394,395]],"hill":[[350,404,406],[351,403,404],[351,406,406],[352,401,404],[353,400,405],[354,400,406],[355,400,405],[356,400,402],[356,404,406],[357,399,407],[358,399,407],[359,402,406]],"village":[[344,392,392],[344,398,398],[345,393,393],[346,393,393],[347,393,395],[347,398,398],[348,392,395],[349,392,395],[350,392,393],[350,400,400],[351,392,392],[351,394,394],[351,397,397],[352,394,394],[355,392,394],[355,396,396],[356,392,393],[358,393,394],[359,394,394],[360,393,394],[360,398,398],[360,400,400],[369,388,391],[370,388,388],[370,390,390],[370,395,395],[371,395,395],[372,394,394],[372,396,396],[373,391,392],[373,394,394],[375,392,392],[375,395,395],[376,392,395]],"town":[[360,402,402],[361,395,399],[361,401,403],[362,394,402],[363,394,396],[363,402,402],[364,385,385],[364,387,387],[364,396,398],[364,401,403],[365,387,388],[365,390,392],[365,395,395],[365,398,398],[365,400,402],[366,386,391],[367,389,391],[367,393,393],[368,388,391],[368,393,393],[370,383,384],[370,387,387],[371,384,385],[371,387,387],[372,384,384],[372,386,387],[373,384,384],[373,386,386],[374,384,385],[375,384,385]],"upland":[[345,405,405],[346,403,403],[347,392,392],[349,400,400],[349,404,406],[350,403,403],[350,407,407],[351,402,402],[351,407,407],[352,400,400],[352,405,409],[353,406,409],[354,407,409],[355,397,397],[355,406,406],[355,408,409],[356,399,399],[356,403,403],[356,407,409],[357,408,408],[359,399,401],[360,401,401],[360,403,403],[360,405,405],[361,405,405],[362,404,404],[365,385,385],[365,397,397],[366,395,395],[366,398,398],[367,397,398],[368,394,394],[369,392,392],[369,395,395],[370,391,391],[370,393,393],[371,391,392],[371,397,399],[372,391,392],[372,397,397],[372,399,399],[373,390,390],[373,393,393],[373,395,395],[373,397,398],[374,386,386],[374,393,394],[375,386,386],[375,389,390],[376,385,389]],"lowland_farm":[[343,400,406],[344,391,391],[344,393,397],[344,399,406],[345,392,392],[345,394,404],[345,406,406],[346,392,392],[346,396,402],[346,404,405],[347,396,397],[347,399,405],[348,396,405],[349,396,399],[349,401,403],[350,394,399],[350,401,402],[350,408,408],[351,393,393],[351,395,396],[351,398,401],[351,405,405],[351,408,409],[352,392,393],[352,395,399],[352,410,411],[353,392,399],[353,410,411],[354,392,399],[354,410,410],[355,395,395],[355,398,399],[355,407,407],[356,394,398],[357,393,398],[358,395,398],[359,393,393],[359,395,398],[360,395,397],[360,399,399],[360,404,404],[361,394,394],[361,400,400],[361,404,404],[362,403,403],[363,392,393],[363,397,401],[363,403,403],[364,386,386],[364,388,395],[364,399,400],[365,384,384],[365,386,386],[365,389,389],[365,393,394],[365,396,396],[365,399,399],[366,384,385],[366,392,394],[366,396,397],[366,399,401],[367,383,388],[367,392,392],[367,394,396],[367,399,401],[368,383,387],[368,392,392],[368,395,400],[369,383,387],[369,393,394],[369,396,400],[370,385,386],[370,389,389],[370,392,392],[370,394,394],[370,396,399],[371,383,383],[371,386,386],[371,388,390],[371,393,394],[371,396,396],[372,385,385],[372,388,390],[372,393,393],[372,395,395],[372,398,398],[373,385,385],[373,387,389],[373,396,396],[373,399,399],[374,387,392],[374,395,399],[375,387,388],[375,391,391],[375,393,394],[375,396,399],[376,384,384],[376,390,391],[377,384,388]]}},{"id":2,"key":"luohu_crossing","cell_count":278,"counts":{"water":0,"tidal_flat":0,"pond":12,"hill":0,"village":32,"town":20,"upland":25,"lowland_farm":173,"transport_yard":16},"runs":{"pond":[[387,379,380],[388,378,380],[389,378,378],[389,384,384],[390,381,382],[390,384,384],[391,381,381],[391,385,385]],"village":[[377,389,391],[378,391,391],[378,395,395],[379,395,396],[380,389,389],[380,395,395],[381,389,389],[381,391,393],[381,395,395],[382,394,395],[383,384,384],[383,391,391],[384,383,384],[385,381,381],[385,383,384],[386,384,384],[387,381,381],[387,384,384],[388,382,384],[389,383,383],[391,384,384],[393,384,384]],"town":[[378,383,383],[379,382,383],[380,382,382],[381,383,383],[382,383,384],[385,389,389],[386,389,389],[387,389,389],[388,389,390],[389,387,389],[390,387,387],[391,387,387],[394,384,384],[394,387,387],[395,385,385]],"upland":[[377,393,395],[378,388,388],[378,390,390],[378,392,393],[379,389,389],[380,388,388],[380,392,393],[381,394,394],[382,398,398],[383,393,394],[384,395,395],[385,394,394],[387,394,394],[388,393,394],[389,379,379],[389,391,393],[390,380,380]],"lowland_farm":[[376,396,399],[377,392,392],[377,396,399],[378,384,387],[378,389,389],[378,394,394],[378,396,399],[379,384,388],[379,390,394],[379,397,399],[380,381,381],[380,383,387],[380,390,391],[380,394,394],[380,396,398],[381,381,382],[381,384,388],[381,390,390],[381,396,398],[382,381,382],[382,385,393],[382,396,397],[383,381,383],[383,385,390],[383,392,392],[383,395,400],[384,381,382],[384,385,394],[384,396,400],[385,380,380],[385,382,382],[385,385,388],[385,390,393],[385,395,397],[386,379,383],[386,385,388],[386,390,396],[387,378,378],[387,382,383],[387,385,388],[387,390,393],[388,377,377],[388,381,381],[388,387,388],[388,391,392],[389,377,377],[389,380,382],[389,390,390],[390,379,379],[390,383,383],[390,388,390],[391,382,383],[391,388,389],[392,382,384],[392,387,389],[393,382,383],[393,387,388],[394,383,383],[395,384,384]],"transport_yard":[[380,399,399],[381,399,399],[382,399,399],[388,385,386],[389,385,386],[390,385,386],[391,386,386],[392,385,386],[393,385,386],[394,385,386]]}},{"id":3,"key":"caiwuwei","cell_count":236,"counts":{"water":0,"tidal_flat":0,"pond":6,"hill":0,"village":14,"town":50,"upland":25,"lowland_farm":141,"transport_yard":0},"runs":{"pond":[[378,381,381],[381,376,376],[382,375,376],[383,376,376],[384,376,376]],"village":[[378,374,374],[378,376,380],[379,376,379],[380,378,378],[381,378,378],[384,375,375],[385,375,375]],"town":[[370,374,381],[371,373,373],[371,375,378],[371,382,382],[372,373,378],[372,382,383],[373,375,378],[373,382,383],[374,374,375],[374,377,377],[374,379,381],[375,376,378],[375,383,383],[376,376,379],[376,383,383],[377,373,373],[377,376,379],[377,383,383],[378,382,382]],"upland":[[367,376,376],[369,374,374],[371,374,374],[373,373,374],[374,373,373],[375,373,374],[376,374,374],[377,374,375],[380,373,376],[380,379,379],[381,377,377],[381,379,380],[382,378,379],[388,373,376]],"lowland_farm":[[363,373,373],[364,373,384],[365,373,383],[366,373,383],[367,373,375],[367,377,382],[368,373,382],[369,373,373],[369,375,382],[370,373,373],[370,382,382],[371,379,381],[372,379,381],[373,379,381],[374,376,376],[374,378,378],[374,382,383],[375,375,375],[375,379,382],[376,373,373],[376,375,375],[376,380,382],[377,380,382],[378,373,373],[378,375,375],[379,373,375],[379,380,381],[380,377,377],[380,380,380],[381,373,375],[382,373,374],[382,377,377],[382,380,380],[383,373,375],[383,377,380],[384,373,374],[384,377,380],[385,373,374],[385,376,379],[386,373,378],[387,372,377],[389,373,375]]}},{"id":4,"key":"huangbeiling","cell_count":729,"counts":{"water":1,"tidal_flat":0,"pond":0,"hill":121,"village":17,"town":1,"upland":144,"lowland_farm":439,"transport_yard":6},"runs":{"water":[[353,426,426]],"hill":[[347,414,415],[348,413,415],[349,413,413],[349,415,415],[350,413,415],[351,415,416],[352,413,416],[353,413,417],[353,424,425],[353,427,428],[354,414,416],[354,423,428],[355,423,424],[355,426,427],[356,423,424],[356,427,427],[357,426,427],[358,425,426],[359,423,425],[360,424,425],[361,423,425],[362,423,425],[363,424,424],[365,422,422],[366,423,423],[368,422,425],[369,407,407],[369,422,422],[369,425,425],[370,406,406],[370,408,408],[370,422,422],[370,424,425],[371,405,405],[371,407,408],[371,422,422],[371,424,425],[372,406,408],[372,421,421],[372,423,424],[373,406,406],[373,421,421],[373,423,424],[374,418,420],[374,422,423],[375,417,419],[375,421,423],[376,417,418],[376,420,421],[377,415,421],[378,414,415],[378,418,419],[379,414,414],[379,416,418],[380,414,416],[381,415,415]],"village":[[368,402,403],[369,402,402],[369,408,409],[370,402,402],[370,409,409],[371,402,402],[371,409,409],[372,405,405],[373,405,405],[373,407,407],[373,410,410],[374,404,404],[374,406,408]],"town":[[365,403,403]],"upland":[[344,415,415],[346,414,416],[347,413,413],[347,418,418],[348,416,417],[349,414,414],[349,416,417],[350,417,419],[351,414,414],[351,418,422],[352,417,418],[352,423,424],[353,412,412],[353,423,423],[354,413,413],[354,422,422],[355,414,415],[355,422,422],[355,425,425],[356,422,422],[356,425,426],[357,422,425],[358,416,416],[358,422,424],[359,422,422],[360,406,406],[360,421,423],[361,421,422],[362,417,422],[363,418,418],[363,420,422],[364,418,418],[364,421,423],[365,404,404],[365,420,421],[366,419,422],[366,424,424],[367,422,422],[367,424,425],[368,401,401],[368,409,409],[368,421,421],[368,426,426],[369,401,401],[369,405,406],[369,410,410],[369,421,421],[369,423,424],[369,426,426],[370,401,401],[370,403,404],[370,407,407],[370,410,410],[370,415,415],[370,421,421],[370,423,423],[370,426,426],[371,404,404],[371,406,406],[371,410,410],[371,421,421],[371,426,426],[372,404,404],[372,410,410],[372,420,420],[372,422,422],[372,425,425],[373,409,409],[373,420,420],[374,401,401],[374,403,403],[374,405,405],[374,417,417],[374,421,421],[375,416,416],[376,414,414],[376,416,416],[376,419,419],[376,422,424],[376,426,426],[377,414,414],[377,422,422],[378,413,413],[378,417,417],[378,420,422],[379,412,413],[379,419,421],[379,423,423],[380,413,413],[380,417,418],[380,420,422],[381,405,405],[381,409,409],[381,416,416],[383,402,402]],"lowland_farm":[[342,415,415],[343,415,416],[344,414,414],[345,414,416],[346,417,417],[347,416,417],[348,418,418],[349,418,418],[350,416,416],[351,413,413],[351,417,417],[352,419,422],[353,418,422],[354,411,412],[354,417,421],[355,410,413],[355,416,421],[356,410,421],[357,409,421],[358,408,415],[358,417,421],[359,407,421],[360,407,420],[361,406,420],[362,405,416],[363,404,417],[363,419,419],[363,423,423],[364,404,417],[364,419,420],[365,405,419],[365,423,423],[366,402,418],[367,402,421],[367,423,423],[368,404,408],[368,410,420],[369,403,404],[369,411,420],[370,400,400],[370,405,405],[370,411,414],[370,416,420],[371,400,401],[371,403,403],[371,411,420],[371,423,423],[372,400,403],[372,409,409],[372,411,419],[373,400,404],[373,408,408],[373,411,419],[373,422,422],[374,400,400],[374,402,402],[374,409,416],[375,400,415],[375,420,420],[376,400,413],[376,415,415],[376,425,425],[377,400,413],[377,423,426],[378,400,412],[378,416,416],[378,423,424],[379,400,411],[379,415,415],[379,422,422],[380,402,412],[380,419,419],[381,402,404],[381,406,408],[381,410,410],[381,414,414],[381,417,422],[382,402,404],[382,406,408],[382,417,422],[383,401,401],[383,403,403],[383,419,420],[384,401,402]],"transport_yard":[[380,400,401],[381,400,401],[382,400,401]]}},{"id":5,"key":"sungang","cell_count":1712,"counts":{"water":0,"tidal_flat":0,"pond":1,"hill":836,"village":38,"town":20,"upland":346,"lowland_farm":463,"transport_yard":8},"runs":{"pond":[[357,379,379]],"hill":[[313,350,353],[314,349,355],[315,346,357],[315,359,363],[316,345,357],[316,359,364],[317,344,347],[317,351,366],[318,344,346],[318,349,349],[318,352,366],[319,345,347],[319,350,350],[319,352,366],[320,345,351],[320,353,364],[320,366,367],[321,344,352],[321,354,368],[322,340,340],[322,342,350],[322,352,352],[322,355,365],[322,367,368],[323,339,343],[323,345,350],[323,352,354],[323,359,365],[323,367,368],[323,370,371],[324,338,342],[324,344,354],[324,361,365],[324,367,372],[325,337,339],[325,341,341],[325,345,354],[325,364,365],[325,367,373],[326,336,339],[326,342,342],[326,344,354],[326,362,362],[326,364,374],[327,335,340],[327,342,352],[327,354,359],[327,362,366],[327,368,369],[327,373,374],[328,334,360],[328,362,363],[328,365,368],[328,373,374],[328,379,379],[329,334,361],[329,363,364],[329,366,369],[329,373,373],[330,334,339],[330,341,343],[330,345,356],[330,358,369],[330,374,374],[331,335,340],[331,342,343],[331,345,356],[331,358,362],[331,366,368],[331,373,373],[332,336,341],[332,343,343],[332,346,349],[332,351,365],[332,367,371],[333,337,342],[333,346,348],[333,352,373],[334,337,344],[334,352,364],[334,369,372],[334,374,374],[335,338,348],[335,351,358],[335,360,369],[335,371,375],[336,341,349],[336,353,365],[336,369,373],[337,341,350],[337,353,359],[337,361,363],[337,370,370],[337,372,373],[338,345,350],[338,354,354],[338,356,359],[338,361,366],[338,372,373],[339,341,350],[339,354,354],[339,356,365],[339,368,369],[340,342,348],[340,356,370],[340,372,372],[341,342,346],[341,348,349],[341,355,361],[341,363,369],[341,371,372],[341,382,382],[341,385,385],[342,343,344],[342,346,347],[342,349,350],[342,357,362],[342,364,371],[342,375,375],[342,381,381],[343,344,344],[343,347,352],[343,355,363],[343,365,370],[343,374,376],[343,382,382],[344,344,345],[344,347,350],[344,353,353],[344,356,371],[344,377,377],[345,344,344],[345,346,346],[345,348,349],[345,351,351],[345,357,371],[345,373,374],[345,376,377],[346,346,346],[346,358,371],[346,374,376],[347,345,345],[347,347,348],[347,359,360],[347,362,369],[348,346,347],[348,364,365]],"village":[[344,389,389],[345,378,378],[346,385,385],[347,371,371],[348,381,381],[349,367,367],[349,369,369],[349,378,378],[349,380,382],[350,366,368],[350,380,381],[350,385,385],[351,366,366],[351,379,382],[351,385,385],[352,366,367],[352,384,385],[352,388,388],[353,380,380],[353,384,384],[354,391,391],[355,391,391],[357,392,392],[358,387,387],[358,390,392],[360,391,391]],"town":[[356,385,385],[357,385,385],[358,381,382],[358,384,384],[359,379,379],[359,381,382],[359,385,385],[360,378,378],[360,382,382],[361,384,386],[361,390,391],[362,389,390],[363,388,388],[363,390,390]],"upland":[[314,348,348],[314,361,362],[316,344,344],[317,348,350],[318,348,348],[318,350,351],[319,348,349],[319,351,351],[320,352,352],[320,365,365],[320,368,368],[321,343,343],[321,353,353],[322,341,341],[322,351,351],[322,353,353],[322,366,366],[323,344,344],[323,351,351],[323,355,358],[323,369,369],[324,343,343],[324,355,357],[324,360,360],[324,366,366],[325,336,336],[325,340,340],[325,342,344],[325,355,363],[325,366,366],[326,340,341],[326,343,343],[326,355,356],[326,358,361],[326,363,363],[326,381,382],[327,341,341],[327,353,353],[327,360,361],[327,367,367],[327,370,370],[327,372,372],[327,377,382],[328,361,361],[328,364,364],[328,370,370],[328,375,378],[328,380,382],[329,362,362],[329,365,365],[329,370,370],[329,372,372],[329,374,375],[329,377,379],[329,381,382],[330,340,340],[330,344,344],[330,357,357],[330,370,373],[330,375,375],[330,377,378],[330,382,383],[331,341,341],[331,344,344],[331,357,357],[331,363,365],[331,369,370],[331,372,372],[331,374,375],[331,380,380],[331,383,383],[332,342,342],[332,344,345],[332,350,350],[332,366,366],[332,372,374],[333,336,336],[333,343,343],[333,345,345],[333,349,351],[333,374,374],[333,384,384],[334,345,345],[334,347,351],[334,365,368],[334,373,373],[334,375,375],[335,350,350],[335,359,359],[335,370,370],[336,340,340],[336,350,352],[336,366,368],[336,374,375],[336,384,384],[337,351,352],[337,360,360],[337,364,369],[337,371,371],[337,374,375],[337,384,384],[338,341,344],[338,351,351],[338,353,353],[338,355,355],[338,360,360],[338,367,371],[338,374,375],[338,384,384],[339,351,351],[339,353,353],[339,355,355],[339,366,367],[339,370,374],[339,385,385],[340,349,351],[340,353,355],[340,371,371],[340,373,373],[340,383,385],[341,347,347],[341,350,351],[341,354,354],[341,362,362],[341,370,370],[341,381,381],[341,383,383],[342,345,345],[342,351,356],[342,372,372],[342,374,374],[342,376,378],[342,380,380],[342,383,385],[343,346,346],[343,354,354],[343,364,364],[343,371,371],[343,373,373],[343,377,379],[343,381,381],[343,383,385],[344,351,352],[344,354,355],[344,373,376],[344,378,384],[345,345,345],[345,347,347],[345,350,350],[345,352,354],[345,356,356],[345,375,375],[345,379,380],[345,390,390],[346,345,345],[346,347,350],[346,352,353],[346,356,357],[346,373,373],[346,377,379],[347,349,350],[347,353,353],[347,357,358],[347,361,361],[347,370,370],[347,374,377],[347,391,391],[348,358,363],[348,366,369],[349,359,365],[349,370,370],[349,384,384],[350,360,362],[350,378,379],[351,370,370],[352,379,380],[352,382,383],[353,377,377],[353,379,379],[353,381,383],[354,377,377],[354,381,382],[355,381,381],[355,389,389],[356,375,375],[356,389,389],[357,373,373],[357,382,382],[358,375,375],[361,388,388],[362,386,386]],"lowland_farm":[[316,358,358],[318,347,347],[319,367,367],[322,354,354],[323,366,366],[324,358,359],[326,357,357],[327,371,371],[328,369,369],[328,371,372],[329,371,371],[329,376,376],[329,380,380],[330,376,376],[330,379,381],[331,371,371],[331,376,379],[331,381,382],[332,375,383],[333,344,344],[333,375,383],[334,346,346],[334,376,384],[335,349,349],[335,376,385],[336,376,383],[336,385,385],[337,376,383],[337,385,385],[338,352,352],[338,376,383],[338,385,385],[339,352,352],[339,375,384],[340,352,352],[340,374,382],[341,352,353],[341,373,380],[341,384,384],[342,348,348],[342,363,363],[342,373,373],[342,379,379],[342,382,382],[343,343,343],[343,345,345],[343,353,353],[343,372,372],[343,380,380],[344,346,346],[344,372,372],[344,385,388],[344,390,390],[345,355,355],[345,372,372],[345,381,389],[345,391,391],[346,351,351],[346,354,355],[346,372,372],[346,380,384],[346,386,391],[347,346,346],[347,354,356],[347,372,373],[347,378,390],[348,356,357],[348,370,380],[348,382,391],[349,357,358],[349,366,366],[349,368,368],[349,371,377],[349,379,379],[349,383,383],[349,385,391],[350,358,359],[350,363,365],[350,369,377],[350,382,384],[350,386,391],[351,359,365],[351,367,369],[351,373,378],[351,383,384],[351,386,391],[352,359,365],[352,368,368],[352,373,378],[352,381,381],[352,386,387],[352,389,391],[353,360,363],[353,373,376],[353,378,378],[353,385,391],[354,373,376],[354,378,380],[354,385,390],[355,373,380],[355,382,382],[355,385,388],[355,390,390],[356,373,374],[356,376,382],[356,386,388],[356,390,391],[357,374,378],[357,380,381],[357,386,391],[358,373,374],[358,376,380],[358,383,383],[358,385,386],[358,388,389],[359,373,378],[359,380,380],[359,383,384],[359,386,392],[360,373,377],[360,379,381],[360,383,390],[360,392,392],[361,373,383],[361,387,387],[361,389,389],[361,392,393],[362,373,385],[362,387,388],[362,391,393],[363,374,387],[363,389,389],[363,391,391]],"transport_yard":[[354,383,384],[355,383,384],[356,383,384],[357,383,384]]}},{"id":6,"key":"donghu_liantang","cell_count":4401,"counts":{"water":377,"tidal_flat":0,"pond":0,"hill":2397,"village":4,"town":0,"upland":925,"lowland_farm":698,"transport_yard":0},"runs":{"water":[[308,436,437],[309,437,438],[310,437,438],[311,437,438],[312,437,438],[313,437,438],[313,442,444],[314,438,438],[314,441,444],[315,437,439],[315,441,444],[316,437,443],[317,436,443],[318,436,441],[319,435,441],[320,435,441],[321,433,441],[322,432,438],[323,429,429],[323,431,438],[324,429,437],[325,428,437],[326,428,431],[326,433,435],[327,427,430],[327,434,435],[328,427,430],[329,427,430],[330,427,429],[331,426,429],[332,423,423],[332,427,430],[333,423,424],[333,426,433],[334,423,424],[334,426,433],[335,423,425],[335,427,432],[336,423,425],[336,427,431],[336,435,435],[337,420,420],[337,424,437],[338,417,417],[338,419,420],[338,424,437],[339,417,421],[339,423,439],[340,418,439],[341,418,432],[342,416,429],[343,417,429],[344,417,428],[345,418,428],[346,418,428],[347,419,429],[348,419,428],[349,419,429],[350,420,427],[351,423,427],[352,425,427]],"hill":[[299,453,454],[299,463,465],[300,452,452],[300,455,455],[300,459,460],[300,463,464],[301,454,455],[301,458,458],[301,467,467],[302,447,448],[302,451,451],[302,453,454],[302,456,456],[302,467,469],[303,447,447],[303,452,453],[303,469,469],[304,447,447],[304,449,452],[304,470,470],[305,440,450],[305,469,470],[306,439,442],[306,444,448],[306,466,466],[306,468,472],[307,439,447],[307,453,453],[307,466,472],[308,438,445],[308,448,448],[308,452,452],[308,463,463],[308,466,472],[309,439,444],[309,451,451],[309,462,462],[309,465,467],[309,469,470],[309,472,472],[310,435,435],[310,441,442],[310,464,466],[310,469,471],[311,433,433],[311,435,436],[311,457,458],[311,464,471],[312,432,436],[312,463,470],[313,432,435],[313,455,455],[313,462,464],[313,466,471],[314,426,428],[314,432,436],[314,455,455],[314,461,472],[315,424,436],[315,454,454],[315,459,463],[315,472,474],[315,477,479],[316,421,436],[316,454,454],[316,457,458],[316,462,462],[316,464,464],[316,466,466],[316,472,480],[317,420,422],[317,427,435],[317,455,461],[317,463,463],[317,469,469],[317,471,476],[317,478,481],[317,485,485],[318,419,424],[318,432,435],[318,450,450],[318,457,462],[318,467,467],[318,470,472],[318,474,481],[318,483,486],[319,418,424],[319,426,426],[319,431,431],[319,434,434],[319,449,451],[319,458,459],[319,461,466],[319,468,468],[319,473,474],[319,476,479],[319,482,486],[320,417,419],[320,421,426],[320,430,430],[320,449,449],[320,451,453],[320,461,463],[320,466,468],[320,470,471],[320,473,473],[320,475,486],[321,417,425],[321,427,427],[321,449,454],[321,467,468],[321,471,476],[321,478,486],[322,417,417],[322,419,424],[322,426,426],[322,449,454],[322,461,461],[322,472,475],[322,477,477],[322,480,487],[323,417,421],[323,423,425],[323,446,450],[323,452,454],[323,463,463],[323,473,476],[323,478,482],[323,484,488],[324,417,418],[324,421,422],[324,424,424],[324,427,427],[324,446,447],[324,449,454],[324,470,471],[324,473,473],[324,475,488],[325,385,385],[325,390,390],[325,415,419],[325,422,422],[325,424,427],[325,440,441],[325,446,446],[325,451,451],[325,453,454],[325,457,457],[325,469,471],[325,473,489],[326,385,386],[326,389,391],[326,411,416],[326,418,420],[326,422,425],[326,439,440],[326,442,442],[326,445,447],[326,450,454],[326,458,458],[326,469,472],[326,474,489],[327,386,391],[327,403,403],[327,410,416],[327,418,419],[327,422,423],[327,425,425],[327,431,431],[327,433,433],[327,439,442],[327,444,451],[327,453,455],[327,458,459],[327,468,473],[327,475,490],[328,390,392],[328,398,398],[328,402,403],[328,407,412],[328,415,420],[328,423,423],[328,425,426],[328,431,432],[328,434,435],[328,438,438],[328,440,441],[328,444,446],[328,448,450],[328,453,460],[328,468,473],[328,475,490],[329,395,399],[329,401,401],[329,406,412],[329,416,420],[329,423,426],[329,435,435],[329,441,441],[329,446,449],[329,451,454],[329,456,456],[329,459,461],[329,464,464],[329,468,491],[330,394,397],[330,399,399],[330,407,409],[330,411,413],[330,415,421],[330,423,426],[330,431,432],[330,434,434],[330,442,448],[330,450,453],[330,455,463],[330,468,468],[330,470,491],[331,393,400],[331,407,413],[331,415,421],[331,425,425],[331,431,434],[331,442,444],[331,448,450],[331,452,463],[331,465,465],[331,467,469],[331,471,473],[331,475,491],[332,392,401],[332,407,412],[332,416,419],[332,431,433],[332,441,443],[332,445,451],[332,453,453],[332,455,481],[332,483,491],[333,392,395],[333,397,398],[333,401,402],[333,408,411],[333,414,414],[333,416,418],[333,436,436],[333,438,439],[333,441,449],[333,451,451],[333,453,492],[334,393,398],[334,400,403],[334,409,411],[334,413,413],[334,415,415],[334,417,417],[334,438,438],[334,441,444],[334,449,453],[334,456,474],[334,476,491],[335,393,400],[335,402,404],[335,413,416],[335,438,441],[335,444,444],[335,450,450],[335,452,452],[335,454,455],[335,457,491],[336,391,396],[336,398,400],[336,402,402],[336,404,405],[336,413,416],[336,438,439],[336,442,444],[336,449,451],[336,453,453],[336,455,490],[337,390,392],[337,394,405],[337,413,413],[337,415,416],[337,441,442],[337,444,445],[337,450,450],[337,452,454],[337,456,467],[337,469,490],[338,389,389],[338,392,393],[338,395,403],[338,415,415],[338,440,443],[338,451,452],[338,455,467],[338,469,470],[338,472,491],[339,390,390],[339,396,397],[339,399,401],[339,441,444],[339,447,448],[339,450,451],[339,453,467],[339,469,491],[340,400,401],[340,443,444],[340,446,447],[340,449,467],[340,469,491],[341,433,440],[341,444,446],[341,449,492],[342,430,440],[342,443,445],[342,449,491],[343,430,430],[343,432,432],[343,434,439],[343,443,445],[343,447,490],[344,429,430],[344,432,435],[344,437,440],[344,442,461],[344,463,489],[345,429,430],[345,433,435],[345,437,444],[345,448,481],[345,483,483],[346,429,478],[346,480,480],[347,430,434],[347,436,440],[347,442,479],[348,430,434],[348,436,445],[348,447,461],[348,463,477],[349,431,441],[349,443,444],[349,447,474],[349,476,476],[350,428,430],[350,433,438],[350,440,440],[350,447,475],[351,428,428],[351,430,430],[351,433,437],[351,445,447],[351,449,465],[351,468,474],[352,428,429],[352,431,431],[352,433,435],[352,446,468],[352,470,470],[352,472,475],[353,429,429],[353,431,431],[353,433,434],[353,447,448],[353,451,475],[354,429,431],[354,453,476],[355,428,431],[355,453,476],[356,428,428],[356,430,431],[356,451,453],[356,455,477],[357,428,428],[357,430,431],[357,449,451],[357,455,478],[358,427,432],[358,448,454],[358,457,478],[359,426,427],[359,429,431],[359,448,454],[359,457,478],[360,426,426],[360,428,431],[360,449,451],[360,453,455],[360,457,478],[361,426,430],[361,454,477],[362,427,429],[362,455,457],[362,459,476],[362,478,478],[363,425,425],[363,427,428],[363,455,455],[363,457,459],[363,462,475],[363,477,477],[364,425,427],[364,456,456],[364,458,458],[364,460,464],[364,466,471],[364,473,474],[364,476,476],[365,425,427],[365,458,462],[365,464,467],[365,469,469],[365,471,473],[365,475,475],[366,425,426],[366,458,466],[366,468,468],[366,470,470],[366,472,473],[367,459,471],[368,461,462],[368,464,465],[368,470,470],[369,462,462],[369,466,466]],"village":[[341,391,392],[343,390,390],[343,392,392]],"upland":[[299,451,452],[300,448,449],[300,451,451],[300,453,454],[300,456,458],[300,461,462],[300,465,465],[301,448,453],[301,456,457],[301,459,461],[301,463,466],[301,468,468],[302,449,450],[302,452,452],[302,457,462],[302,464,466],[303,448,451],[303,454,457],[303,459,460],[303,463,464],[303,466,468],[303,470,470],[304,446,446],[304,448,448],[304,454,457],[304,460,467],[304,469,469],[305,451,451],[305,454,454],[305,457,457],[305,459,468],[305,471,471],[306,443,443],[306,449,451],[306,453,456],[306,458,465],[306,467,467],[307,448,449],[307,451,452],[307,454,454],[307,456,456],[307,460,465],[308,446,446],[308,449,451],[308,453,453],[308,460,461],[308,464,465],[309,434,435],[309,445,450],[309,452,452],[309,456,461],[309,463,464],[309,468,468],[309,471,471],[310,433,434],[310,436,436],[310,439,440],[310,443,447],[310,449,451],[310,454,457],[310,462,462],[310,467,468],[311,434,434],[311,439,446],[311,449,451],[311,454,456],[311,459,460],[311,462,462],[312,439,446],[312,450,461],[313,436,436],[313,451,454],[313,456,461],[313,465,465],[314,429,429],[314,431,431],[314,437,437],[314,451,454],[314,456,459],[315,450,451],[315,453,453],[315,455,458],[315,464,465],[315,470,471],[316,451,452],[316,455,456],[316,460,461],[316,463,463],[316,465,465],[316,467,468],[316,470,470],[317,423,426],[317,447,447],[317,452,454],[317,462,462],[317,464,468],[317,477,477],[318,425,426],[318,428,429],[318,431,431],[318,449,449],[318,456,456],[318,463,466],[318,468,469],[318,473,473],[318,482,482],[319,425,425],[319,429,430],[319,432,433],[319,447,448],[319,452,452],[319,460,460],[319,470,472],[319,475,475],[319,480,481],[320,420,420],[320,428,429],[320,432,433],[320,447,448],[320,450,450],[320,458,460],[320,464,465],[320,469,469],[320,472,472],[320,474,474],[321,426,426],[321,428,429],[321,431,432],[321,447,448],[321,459,462],[321,464,466],[321,469,470],[321,477,477],[322,418,418],[322,425,425],[322,427,427],[322,429,429],[322,431,431],[322,441,443],[322,446,448],[322,455,455],[322,460,460],[322,462,468],[322,471,471],[322,476,476],[322,478,479],[323,422,422],[323,426,426],[323,428,428],[323,430,430],[323,440,441],[323,443,445],[323,451,451],[323,455,456],[323,461,462],[323,464,465],[323,467,467],[323,472,472],[323,477,477],[323,483,483],[324,419,420],[324,423,423],[324,425,426],[324,428,428],[324,441,441],[324,443,444],[324,448,448],[324,455,457],[324,463,467],[324,472,472],[324,474,474],[325,384,384],[325,386,386],[325,420,420],[325,423,423],[325,442,442],[325,444,445],[325,447,450],[325,452,452],[325,455,456],[325,458,458],[325,465,466],[325,472,472],[326,387,388],[326,426,427],[326,432,432],[326,438,438],[326,441,441],[326,444,444],[326,448,449],[326,455,457],[326,468,468],[326,473,473],[327,385,385],[327,392,392],[327,420,421],[327,424,424],[327,426,426],[327,432,432],[327,436,436],[327,438,438],[327,443,443],[327,452,452],[327,456,457],[327,460,460],[327,467,467],[327,474,474],[328,387,389],[328,394,397],[328,399,399],[328,404,404],[328,413,414],[328,421,422],[328,424,424],[328,433,433],[328,437,437],[328,439,439],[328,442,443],[328,447,447],[328,451,452],[328,461,461],[328,464,467],[328,474,474],[329,387,387],[329,389,392],[329,394,394],[329,402,402],[329,405,405],[329,415,415],[329,421,422],[329,431,434],[329,436,440],[329,443,445],[329,450,450],[329,455,455],[329,457,458],[329,462,463],[329,465,467],[330,387,389],[330,392,393],[330,398,398],[330,400,406],[330,410,410],[330,414,414],[330,430,430],[330,433,433],[330,435,439],[330,441,441],[330,449,449],[330,454,454],[330,464,467],[330,469,469],[331,388,388],[331,391,392],[331,401,406],[331,414,414],[331,422,424],[331,430,430],[331,435,435],[331,438,438],[331,441,441],[331,445,447],[331,451,451],[331,464,464],[331,466,466],[331,470,470],[332,391,391],[332,402,406],[332,413,415],[332,420,422],[332,424,425],[332,435,435],[332,437,437],[332,439,440],[332,444,444],[332,452,452],[332,454,454],[332,482,482],[333,389,389],[333,396,396],[333,399,399],[333,404,407],[333,412,412],[333,415,415],[333,419,422],[333,434,435],[333,440,440],[333,450,450],[333,452,452],[334,389,389],[334,392,392],[334,399,399],[334,406,408],[334,412,412],[334,414,414],[334,416,416],[334,418,421],[334,434,435],[334,437,437],[334,439,440],[334,445,447],[334,455,455],[334,475,475],[335,388,388],[335,392,392],[335,407,407],[335,409,412],[335,417,420],[335,422,422],[335,433,437],[335,442,443],[335,446,449],[335,453,453],[335,456,456],[336,389,389],[336,397,397],[336,403,403],[336,407,407],[336,411,412],[336,417,417],[336,420,422],[336,433,433],[336,436,437],[336,440,441],[336,445,448],[336,452,452],[336,454,454],[336,491,491],[337,389,389],[337,393,393],[337,408,408],[337,410,410],[337,412,412],[337,414,414],[337,421,421],[337,423,423],[337,438,440],[337,443,443],[337,447,449],[337,451,451],[337,455,455],[337,468,468],[337,491,491],[338,390,391],[338,394,394],[338,404,404],[338,413,414],[338,416,416],[338,421,423],[338,438,438],[338,445,448],[338,450,450],[338,453,454],[338,468,468],[338,471,471],[339,389,389],[339,391,395],[339,398,398],[339,402,402],[339,413,416],[339,422,422],[339,440,440],[339,445,446],[339,449,449],[339,452,452],[339,468,468],[340,386,386],[340,390,390],[340,393,395],[340,397,399],[340,409,409],[340,413,415],[340,441,442],[340,445,445],[340,448,448],[340,468,468],[341,386,386],[341,393,395],[341,398,398],[341,413,415],[341,441,441],[341,443,443],[341,447,447],[342,386,386],[342,392,396],[342,414,414],[342,441,442],[342,447,448],[343,414,414],[343,431,431],[343,433,433],[343,440,442],[343,446,446],[344,416,416],[344,436,436],[344,441,441],[345,431,432],[345,436,436],[345,445,447],[345,482,482],[346,479,479],[347,435,435],[347,441,441],[348,412,412],[348,429,429],[348,435,435],[348,446,446],[348,462,462],[349,412,412],[349,430,430],[349,442,442],[349,445,446],[349,475,475],[350,410,410],[350,412,412],[350,431,432],[350,439,439],[350,441,441],[350,444,446],[351,429,429],[351,432,432],[351,440,441],[351,448,448],[351,466,466],[352,430,430],[352,432,432],[352,436,436],[352,439,440],[352,445,445],[352,469,469],[352,471,471],[353,432,432],[353,435,435],[353,439,439],[353,446,446],[353,449,450],[354,432,435],[354,437,439],[354,446,452],[355,432,433],[355,447,450],[355,452,452],[356,429,429],[356,432,432],[356,441,441],[356,443,444],[356,447,448],[356,450,450],[356,454,454],[357,429,429],[357,432,432],[357,442,442],[357,448,448],[357,452,452],[357,454,454],[358,442,444],[358,455,455],[359,428,428],[359,432,432],[359,443,447],[359,455,456],[360,448,448],[360,452,452],[360,456,456],[361,431,431],[361,450,453],[361,478,478],[362,426,426],[362,430,430],[362,438,438],[362,452,452],[362,454,454],[362,458,458],[362,477,477],[363,426,426],[363,429,429],[363,438,438],[363,454,454],[363,456,456],[363,461,461],[364,424,424],[364,428,429],[364,453,455],[364,457,457],[364,459,459],[364,465,465],[364,472,472],[365,428,428],[365,453,457],[365,463,463],[365,468,468],[365,470,470],[365,474,474],[366,427,427],[366,456,457],[366,467,467],[366,469,469],[366,471,471],[367,426,426],[367,457,458],[368,460,460],[368,466,467],[368,469,469],[368,471,471],[369,456,456],[369,465,465]],"lowland_farm":[[299,450,450],[300,450,450],[300,466,466],[301,462,462],[302,455,455],[302,463,463],[303,458,458],[303,461,462],[303,465,465],[304,453,453],[304,458,459],[304,468,468],[305,452,453],[305,455,456],[305,458,458],[306,452,452],[306,457,457],[307,450,450],[307,455,455],[307,457,459],[308,447,447],[308,454,459],[308,462,462],[309,436,436],[309,453,455],[310,448,448],[310,452,453],[310,458,461],[310,463,463],[311,447,448],[311,452,453],[311,461,461],[311,463,463],[312,447,449],[312,462,462],[313,439,441],[313,445,450],[314,439,440],[314,445,450],[314,460,460],[315,440,440],[315,445,449],[315,452,452],[315,466,469],[316,444,450],[316,453,453],[316,459,459],[316,469,469],[316,471,471],[317,444,446],[317,448,451],[317,470,470],[318,427,427],[318,430,430],[318,442,448],[318,451,455],[319,427,428],[319,442,446],[319,453,457],[319,467,467],[319,469,469],[320,427,427],[320,431,431],[320,434,434],[320,442,446],[320,454,457],[321,430,430],[321,442,446],[321,455,458],[321,463,463],[322,428,428],[322,430,430],[322,439,440],[322,444,445],[322,456,459],[322,469,470],[323,427,427],[323,439,439],[323,442,442],[323,457,460],[323,466,466],[323,468,471],[324,438,440],[324,442,442],[324,445,445],[324,458,462],[324,468,469],[325,383,383],[325,387,387],[325,421,421],[325,438,439],[325,443,443],[325,459,464],[325,467,468],[326,383,384],[326,417,417],[326,421,421],[326,436,437],[326,443,443],[326,459,467],[327,383,384],[327,417,417],[327,437,437],[327,461,466],[328,383,386],[328,436,436],[328,462,463],[329,383,386],[329,388,388],[329,393,393],[329,403,404],[329,413,414],[329,442,442],[330,384,386],[330,390,391],[330,422,422],[330,440,440],[331,384,387],[331,389,390],[331,436,437],[331,439,440],[331,474,474],[332,384,390],[332,426,426],[332,434,434],[332,436,436],[332,438,438],[333,385,388],[333,390,391],[333,400,400],[333,403,403],[333,413,413],[333,425,425],[333,437,437],[334,385,388],[334,390,391],[334,404,405],[334,422,422],[334,425,425],[334,436,436],[334,448,448],[334,454,454],[335,386,387],[335,389,391],[335,401,401],[335,405,406],[335,408,408],[335,421,421],[335,426,426],[335,445,445],[335,451,451],[336,386,388],[336,390,390],[336,401,401],[336,406,406],[336,408,410],[336,418,419],[336,426,426],[336,432,432],[336,434,434],[337,386,388],[337,406,407],[337,409,409],[337,411,411],[337,417,419],[337,422,422],[337,446,446],[338,386,388],[338,405,412],[338,418,418],[338,439,439],[338,444,444],[338,449,449],[339,386,388],[339,403,412],[340,387,389],[340,391,392],[340,396,396],[340,402,408],[340,410,412],[340,416,417],[340,440,440],[341,387,390],[341,396,397],[341,399,412],[341,416,417],[341,442,442],[341,448,448],[342,387,391],[342,397,413],[342,446,446],[343,386,389],[343,391,391],[343,393,399],[343,407,413],[344,407,413],[344,431,431],[344,462,462],[345,407,413],[345,417,417],[346,406,413],[347,406,412],[348,406,411],[349,407,411],[350,409,409],[350,411,411],[350,442,443],[351,410,412],[351,431,431],[351,438,439],[351,442,444],[351,467,467],[352,412,412],[352,437,438],[352,441,444],[353,430,430],[353,436,438],[353,440,445],[354,436,436],[354,440,445],[355,434,446],[355,451,451],[356,433,440],[356,442,442],[356,445,446],[356,449,449],[357,433,441],[357,443,447],[357,453,453],[358,433,441],[358,445,447],[358,456,456],[359,433,442],[360,427,427],[360,432,447],[361,432,435],[361,438,449],[362,431,434],[362,439,441],[362,445,451],[362,453,453],[363,430,433],[363,439,440],[363,446,449],[363,452,453],[363,460,460],[363,476,476],[364,430,432],[364,475,475],[365,424,424],[365,429,432],[366,428,432],[366,453,455],[366,474,474],[367,427,431],[367,454,456],[368,427,431],[368,454,459]]}},{"id":7,"key":"shangbu","cell_count":539,"counts":{"water":0,"tidal_flat":0,"pond":0,"hill":0,"village":3,"town":0,"upland":13,"lowland_farm":523,"transport_yard":0},"runs":{"village":[[353,369,369],[378,370,370],[379,372,372]],"upland":[[352,371,371],[357,358,358],[368,358,358],[369,357,358],[371,358,358],[371,364,364],[372,366,366],[373,367,367],[375,370,370],[376,369,369],[377,370,370],[379,371,371]],"lowland_farm":[[351,371,372],[352,369,370],[352,372,372],[353,364,368],[353,370,372],[354,360,372],[355,360,372],[356,359,372],[357,359,372],[358,358,372],[359,357,372],[360,356,372],[361,356,372],[362,355,372],[363,354,372],[364,354,372],[365,353,372],[366,352,372],[367,351,372],[368,351,357],[368,359,372],[369,350,356],[369,359,372],[370,349,372],[371,349,357],[371,359,363],[371,365,372],[372,349,365],[372,367,372],[373,349,366],[373,368,372],[374,349,372],[375,349,369],[375,371,372],[376,349,368],[376,370,372],[377,349,369],[377,371,372],[378,349,369],[378,371,372],[379,349,370]]}}]}
`,Dg=`{
  "format": 1,
  "register_sha256": "38824fc5c9e6f3f46b265840f88b594ce0c9aa85feb4891d865ff823a1ddde46",
  "grid": {
    "width": 931,
    "height": 686,
    "cell_m": 100.0,
    "origin_top_left": [
      164400.0,
      2533900.0
    ],
    "crs": "EPSG:32650"
  },
  "placements": {
    "site.shenzhen_market_town": {
      "cell": [
        387,
        377
      ],
      "landCell": [
        387,
        377
      ]
    },
    "site.county_offices": {
      "cell": [
        378,
        376
      ],
      "landCell": [
        378,
        376
      ]
    },
    "site.shenzhen_theatre": {
      "cell": [
        385,
        375
      ],
      "landCell": [
        385,
        375
      ]
    },
    "site.luohu_crossing": {
      "cell": [
        386,
        395
      ],
      "landCell": [
        385,
        395
      ]
    },
    "site.shenzhen_station": {
      "cell": [
        385,
        390
      ],
      "landCell": [
        385,
        390
      ]
    },
    "site.wenjindu_crossing": {
      "cell": [
        400,
        381
      ],
      "landCell": [
        400,
        381
      ]
    },
    "site.caiwuwei": {
      "cell": [
        375,
        383
      ],
      "landCell": [
        375,
        383
      ]
    },
    "site.yumin": {
      "cell": [
        380,
        388
      ],
      "landCell": [
        380,
        388
      ]
    },
    "site.huangbeiling": {
      "cell": [
        407,
        373
      ],
      "landCell": [
        407,
        373
      ]
    },
    "site.hubei": {
      "cell": [
        393,
        374
      ],
      "landCell": [
        393,
        374
      ]
    },
    "site.shuibei": {
      "cell": [
        393,
        346
      ],
      "landCell": [
        393,
        346
      ]
    },
    "site.tianbei_upper": {
      "cell": [
        396,
        355
      ],
      "landCell": [
        396,
        355
      ]
    },
    "site.tianbei_lower": {
      "cell": [
        392,
        354
      ],
      "landCell": [
        392,
        354
      ]
    },
    "site.shenzhen_middle_school": {
      "cell": [
        391,
        367
      ],
      "landCell": [
        391,
        367
      ]
    },
    "site.peoples_hospital_inpatient": {
      "cell": [
        397,
        360
      ],
      "landCell": [
        397,
        360
      ]
    },
    "site.xiangxi": {
      "cell": [
        394,
        378
      ],
      "landCell": [
        394,
        378
      ]
    },
    "site.sungang": {
      "cell": [
        383,
        350
      ],
      "landCell": [
        383,
        350
      ]
    },
    "site.nigang": {
      "cell": [
        369,
        349
      ],
      "landCell": [
        369,
        349
      ]
    },
    "site.sungang_freight": {
      "cell": [
        384,
        355
      ],
      "landCell": [
        384,
        355
      ]
    },
    "site.shenzhen_reservoir": {
      "cell": [
        428,
        335
      ],
      "landCell": [
        428,
        335
      ]
    },
    "site.shangbu_land": {
      "cell": [
        351,
        373
      ],
      "landCell": [
        351,
        373
      ]
    },
    "site.nantou_old_town": {
      "cell": [
        183,
        373
      ],
      "landCell": [
        183,
        373
      ]
    },
    "site.shekou_fishing_harbour": {
      "cell": [
        191,
        439
      ],
      "landCell": [
        191,
        439
      ]
    },
    "site.chiwan": {
      "cell": [
        146,
        450
      ],
      "landCell": [
        147,
        448
      ]
    }
  }
}
`,ga=Symbol.for("yaml.alias"),di=Symbol.for("yaml.document"),jt=Symbol.for("yaml.map"),e3=Symbol.for("yaml.pair"),st=Symbol.for("yaml.scalar"),xn=Symbol.for("yaml.seq"),De=Symbol.for("yaml.node.type"),Tn=e=>!!e&&typeof e=="object"&&e[De]===ga,no=e=>!!e&&typeof e=="object"&&e[De]===di,xr=e=>!!e&&typeof e=="object"&&e[De]===jt,le=e=>!!e&&typeof e=="object"&&e[De]===e3,ee=e=>!!e&&typeof e=="object"&&e[De]===st,Tr=e=>!!e&&typeof e=="object"&&e[De]===xn;function ie(e){if(e&&typeof e=="object")switch(e[De]){case jt:case xn:return!0}return!1}function ce(e){if(e&&typeof e=="object")switch(e[De]){case ga:case jt:case st:case xn:return!0}return!1}const t3=e=>(ee(e)||ie(e))&&!!e.anchor,qt=Symbol("break visit"),Fg=Symbol("skip children"),Xn=Symbol("remove node");function jn(e,t){const n=Bg(t);no(e)?on(null,e.contents,n,Object.freeze([e]))===Xn&&(e.contents=null):on(null,e,n,Object.freeze([]))}jn.BREAK=qt;jn.SKIP=Fg;jn.REMOVE=Xn;function on(e,t,n,r){const s=Ug(e,t,n,r);if(ce(s)||le(s))return Wg(e,r,s),on(e,s,n,r);if(typeof s!="symbol"){if(ie(t)){r=Object.freeze(r.concat(t));for(let o=0;o<t.items.length;++o){const i=on(o,t.items[o],n,r);if(typeof i=="number")o=i-1;else{if(i===qt)return qt;i===Xn&&(t.items.splice(o,1),o-=1)}}}else if(le(t)){r=Object.freeze(r.concat(t));const o=on("key",t.key,n,r);if(o===qt)return qt;o===Xn&&(t.key=null);const i=on("value",t.value,n,r);if(i===qt)return qt;i===Xn&&(t.value=null)}}return s}function Bg(e){return typeof e=="object"&&(e.Collection||e.Node||e.Value)?Object.assign({Alias:e.Node,Map:e.Node,Scalar:e.Node,Seq:e.Node},e.Value&&{Map:e.Value,Scalar:e.Value,Seq:e.Value},e.Collection&&{Map:e.Collection,Seq:e.Collection},e):e}function Ug(e,t,n,r){if(typeof n=="function")return n(e,t,r);if(xr(t))return n.Map?.(e,t,r);if(Tr(t))return n.Seq?.(e,t,r);if(le(t))return n.Pair?.(e,t,r);if(ee(t))return n.Scalar?.(e,t,r);if(Tn(t))return n.Alias?.(e,t,r)}function Wg(e,t,n){const r=t[t.length-1];if(ie(r))r.items[e]=n;else if(le(r))e==="key"?r.key=n:r.value=n;else if(no(r))r.contents=n;else{const s=Tn(r)?"alias":"scalar";throw new Error(`Cannot replace node with ${s} parent`)}}const Kg={"!":"%21",",":"%2C","[":"%5B","]":"%5D","{":"%7B","}":"%7D"},Hg=e=>e.replace(/[!,[\]{}]/g,t=>Kg[t]);class ve{constructor(t,n){this.docStart=null,this.docEnd=!1,this.yaml=Object.assign({},ve.defaultYaml,t),this.tags=Object.assign({},ve.defaultTags,n)}clone(){const t=new ve(this.yaml,this.tags);return t.docStart=this.docStart,t}atDocument(){const t=new ve(this.yaml,this.tags);switch(this.yaml.version){case"1.1":this.atNextDocument=!0;break;case"1.2":this.atNextDocument=!1,this.yaml={explicit:ve.defaultYaml.explicit,version:"1.2"},this.tags=Object.assign({},ve.defaultTags);break}return t}add(t,n){this.atNextDocument&&(this.yaml={explicit:ve.defaultYaml.explicit,version:"1.1"},this.tags=Object.assign({},ve.defaultTags),this.atNextDocument=!1);const r=t.trim().split(/[ \t]+/),s=r.shift();switch(s){case"%TAG":{if(r.length!==2&&(n(0,"%TAG directive should contain exactly two parts"),r.length<2))return!1;const[o,i]=r;return this.tags[o]=i,!0}case"%YAML":{if(this.yaml.explicit=!0,r.length!==1)return n(0,"%YAML directive should contain exactly one part"),!1;const[o]=r;if(o==="1.1"||o==="1.2")return this.yaml.version=o,!0;{const i=/^\d+\.\d+$/.test(o);return n(6,`Unsupported YAML version ${o}`,i),!1}}default:return n(0,`Unknown directive ${s}`,!0),!1}}tagName(t,n){if(t==="!")return"!";if(t[0]!=="!")return n(`Not a valid tag: ${t}`),null;if(t[1]==="<"){const i=t.slice(2,-1);return i==="!"||i==="!!"?(n(`Verbatim tags aren't resolved, so ${t} is invalid.`),null):(t[t.length-1]!==">"&&n("Verbatim tags must end with a >"),i)}const[,r,s]=t.match(/^(.*!)([^!]*)$/s);s||n(`The ${t} tag has no suffix`);const o=this.tags[r];if(o)try{return o+decodeURIComponent(s)}catch(i){return n(String(i)),null}return r==="!"?t:(n(`Could not resolve tag: ${t}`),null)}tagString(t){for(const[n,r]of Object.entries(this.tags))if(t.startsWith(r))return n+Hg(t.substring(r.length));return t[0]==="!"?t:`!<${t}>`}toString(t){const n=this.yaml.explicit?[`%YAML ${this.yaml.version||"1.2"}`]:[],r=Object.entries(this.tags);let s;if(t&&r.length>0&&ce(t.contents)){const o={};jn(t.contents,(i,a)=>{ce(a)&&a.tag&&(o[a.tag]=!0)}),s=Object.keys(o)}else s=[];for(const[o,i]of r)o==="!!"&&i==="tag:yaml.org,2002:"||(!t||s.some(a=>a.startsWith(i)))&&n.push(`%TAG ${o} ${i}`);return n.join(`
`)}}ve.defaultYaml={explicit:!1,version:"1.2"};ve.defaultTags={"!!":"tag:yaml.org,2002:"};function n3(e){if(/[\x00-\x19\s,[\]{}]/.test(e)){const n=`Anchor must not contain whitespace or control characters: ${JSON.stringify(e)}`;throw new Error(n)}return!0}function r3(e){const t=new Set;return jn(e,{Value(n,r){r.anchor&&t.add(r.anchor)}}),t}function s3(e,t){for(let n=1;;++n){const r=`${e}${n}`;if(!t.has(r))return r}}function Gg(e,t){const n=[],r=new Map;let s=null;return{onAnchor:o=>{n.push(o),s??(s=r3(e));const i=s3(t,s);return s.add(i),i},setAnchors:()=>{for(const o of n){const i=r.get(o);if(typeof i=="object"&&i.anchor&&(ee(i.node)||ie(i.node)))i.node.anchor=i.anchor;else{const a=new Error("Failed to resolve repeated object (this should not happen)");throw a.source=o,a}}},sourceObjects:r}}function an(e,t,n,r){if(r&&typeof r=="object")if(Array.isArray(r))for(let s=0,o=r.length;s<o;++s){const i=r[s],a=an(e,r,String(s),i);a===void 0?delete r[s]:a!==i&&(r[s]=a)}else if(r instanceof Map)for(const s of Array.from(r.keys())){const o=r.get(s),i=an(e,r,s,o);i===void 0?r.delete(s):i!==o&&r.set(s,i)}else if(r instanceof Set)for(const s of Array.from(r)){const o=an(e,r,s,s);o===void 0?r.delete(s):o!==s&&(r.delete(s),r.add(o))}else for(const[s,o]of Object.entries(r)){const i=an(e,r,s,o);i===void 0?delete r[s]:i!==o&&(r[s]=i)}return e.call(t,n,r)}function qe(e,t,n){if(Array.isArray(e))return e.map((r,s)=>qe(r,String(s),n));if(e&&typeof e.toJSON=="function"){if(!n||!t3(e))return e.toJSON(t,n);const r={aliasCount:0,count:1,res:void 0};n.anchors.set(e,r),n.onCreate=o=>{r.res=o,delete n.onCreate};const s=e.toJSON(t,n);return n.onCreate&&n.onCreate(s),s}return typeof e=="bigint"&&!n?.keep?Number(e):e}class wa{constructor(t){Object.defineProperty(this,De,{value:t})}clone(){const t=Object.create(Object.getPrototypeOf(this),Object.getOwnPropertyDescriptors(this));return this.range&&(t.range=this.range.slice()),t}toJS(t,{mapAsMap:n,maxAliasCount:r,onAnchor:s,reviver:o}={}){if(!no(t))throw new TypeError("A document argument is required");const i={anchors:new Map,doc:t,keep:!0,mapAsMap:n===!0,mapKeyWarned:!1,maxAliasCount:typeof r=="number"?r:100},a=qe(this,"",i);if(typeof s=="function")for(const{count:c,res:l}of i.anchors.values())s(l,c);return typeof o=="function"?an(o,{"":a},"",a):a}}class _a extends wa{constructor(t){super(ga),this.source=t,Object.defineProperty(this,"tag",{set(){throw new Error("Alias nodes cannot have tags")}})}resolve(t,n){if(n?.maxAliasCount===0)throw new ReferenceError("Alias resolution is disabled");let r;n?.aliasResolveCache?r=n.aliasResolveCache:(r=[],jn(t,{Node:(o,i)=>{(Tn(i)||t3(i))&&r.push(i)}}),n&&(n.aliasResolveCache=r));let s;for(const o of r){if(o===this)break;o.anchor===this.source&&(s=o)}if(s&&n){const{anchors:o,doc:i,maxAliasCount:a}=n;let c=o.get(s);if(c||(qe(s,null,n),c=o.get(s)),c?.res===void 0){const l="This should not happen: Alias anchor was not resolved?";throw new ReferenceError(l)}if(a>=0&&(c.count+=1,c.aliasCount===0&&(c.aliasCount=Qr(i,s,o)),c.count*c.aliasCount>a)){const l="Excessive alias count indicates a resource exhaustion attack";throw new ReferenceError(l)}}return s}toJSON(t,n){if(!n)return{source:this.source};const r=this.resolve(n.doc,n);if(!r){const s=`Unresolved alias (the anchor must be set before the alias): ${this.source}`;throw new ReferenceError(s)}return n.anchors.get(r).res}toString(t,n,r){const s=`*${this.source}`;if(t){if(n3(this.source),t.options.verifyAliasOrder&&!t.anchors.has(this.source)){const o=`Unresolved alias (the anchor must be set before the alias): ${this.source}`;throw new Error(o)}if(t.implicitKey)return`${s} `}return s}}function Qr(e,t,n){if(Tn(t)){const r=t.resolve(e),s=n&&r&&n.get(r);return s?s.count*s.aliasCount:0}else if(ie(t)){let r=0;for(const s of t.items){const o=Qr(e,s,n);o>r&&(r=o)}return r}else if(le(t)){const r=Qr(e,t.key,n),s=Qr(e,t.value,n);return Math.max(r,s)}return 1}const o3=e=>!e||typeof e!="function"&&typeof e!="object";class B extends wa{constructor(t){super(st),this.value=t}toJSON(t,n){return n?.keep?this.value:qe(this.value,t,n)}toString(){return String(this.value)}}B.BLOCK_FOLDED="BLOCK_FOLDED";B.BLOCK_LITERAL="BLOCK_LITERAL";B.PLAIN="PLAIN";B.QUOTE_DOUBLE="QUOTE_DOUBLE";B.QUOTE_SINGLE="QUOTE_SINGLE";const Vg="tag:yaml.org,2002:";function Yg(e,t,n){if(t){const r=n.filter(o=>o.tag===t),s=r.find(o=>!o.format)??r[0];if(!s)throw new Error(`Tag ${t} not found`);return s}return n.find(r=>r.identify?.(e)&&!r.format)}function pr(e,t,n){if(no(e)&&(e=e.contents),ce(e))return e;if(le(e)){const u=n.schema[jt].createNode?.(n.schema,null,n);return u.items.push(e),u}(e instanceof String||e instanceof Number||e instanceof Boolean||typeof BigInt<"u"&&e instanceof BigInt)&&(e=e.valueOf());const{aliasDuplicateObjects:r,onAnchor:s,onTagObj:o,schema:i,sourceObjects:a}=n;let c;if(r&&e&&typeof e=="object"){if(c=a.get(e),c)return c.anchor??(c.anchor=s(e)),new _a(c.anchor);c={anchor:null,node:null},a.set(e,c)}t?.startsWith("!!")&&(t=Vg+t.slice(2));let l=Yg(e,t,i.tags);if(!l){if(e&&typeof e.toJSON=="function"&&(e=e.toJSON()),!e||typeof e!="object"){const u=new B(e);return c&&(c.node=u),u}l=e instanceof Map?i[jt]:Symbol.iterator in Object(e)?i[xn]:i[jt]}o&&(o(l),delete n.onTagObj);const d=l?.createNode?l.createNode(n.schema,e,n):typeof l?.nodeClass?.from=="function"?l.nodeClass.from(n.schema,e,n):new B(e);return t?d.tag=t:l.default||(d.tag=l.tag),c&&(c.node=d),d}function ws(e,t,n){let r=n;for(let s=t.length-1;s>=0;--s){const o=t[s];if(typeof o=="number"&&Number.isInteger(o)&&o>=0){const i=[];i[o]=r,r=i}else r=new Map([[o,r]])}return pr(r,void 0,{aliasDuplicateObjects:!1,keepUndefined:!1,onAnchor:()=>{throw new Error("This should not happen, please report a bug.")},schema:e,sourceObjects:new Map})}const Hn=e=>e==null||typeof e=="object"&&!!e[Symbol.iterator]().next().done;class i3 extends wa{constructor(t,n){super(t),Object.defineProperty(this,"schema",{value:n,configurable:!0,enumerable:!1,writable:!0})}clone(t){const n=Object.create(Object.getPrototypeOf(this),Object.getOwnPropertyDescriptors(this));return t&&(n.schema=t),n.items=n.items.map(r=>ce(r)||le(r)?r.clone(t):r),this.range&&(n.range=this.range.slice()),n}addIn(t,n){if(Hn(t))this.add(n);else{const[r,...s]=t,o=this.get(r,!0);if(ie(o))o.addIn(s,n);else if(o===void 0&&this.schema)this.set(r,ws(this.schema,s,n));else throw new Error(`Expected YAML collection at ${r}. Remaining path: ${s}`)}}deleteIn(t){const[n,...r]=t;if(r.length===0)return this.delete(n);const s=this.get(n,!0);if(ie(s))return s.deleteIn(r);throw new Error(`Expected YAML collection at ${n}. Remaining path: ${r}`)}getIn(t,n){const[r,...s]=t,o=this.get(r,!0);return s.length===0?!n&&ee(o)?o.value:o:ie(o)?o.getIn(s,n):void 0}hasAllNullValues(t){return this.items.every(n=>{if(!le(n))return!1;const r=n.value;return r==null||t&&ee(r)&&r.value==null&&!r.commentBefore&&!r.comment&&!r.tag})}hasIn(t){const[n,...r]=t;if(r.length===0)return this.has(n);const s=this.get(n,!0);return ie(s)?s.hasIn(r):!1}setIn(t,n){const[r,...s]=t;if(s.length===0)this.set(r,n);else{const o=this.get(r,!0);if(ie(o))o.setIn(s,n);else if(o===void 0&&this.schema)this.set(r,ws(this.schema,s,n));else throw new Error(`Expected YAML collection at ${r}. Remaining path: ${s}`)}}}const Zg=e=>e.replace(/^(?!$)(?: $)?/gm,"#");function lt(e,t){return/^\n+$/.test(e)?e.substring(1):t?e.replace(/^(?! *$)/gm,t):e}const Wt=(e,t,n)=>e.endsWith(`
`)?lt(n,t):n.includes(`
`)?`
`+lt(n,t):(e.endsWith(" ")?"":" ")+n,a3="flow",ui="block",Xr="quoted";function ro(e,t,n="flow",{indentAtStart:r,lineWidth:s=80,minContentWidth:o=20,onFold:i,onOverflow:a}={}){if(!s||s<0)return e;s<o&&(o=0);const c=Math.max(1+o,1+s-t.length);if(e.length<=c)return e;const l=[],d={};let u=s-t.length;typeof r=="number"&&(r>s-Math.max(2,o)?l.push(0):u=s-r);let h,p,g=!1,w=-1,_=-1,$=-1;n===ui&&(w=Zc(e,w,t.length),w!==-1&&(u=w+c));for(let k;k=e[w+=1];){if(n===Xr&&k==="\\"){switch(_=w,e[w+1]){case"x":w+=3;break;case"u":w+=5;break;case"U":w+=9;break;default:w+=1}$=w}if(k===`
`)n===ui&&(w=Zc(e,w,t.length)),u=w+t.length+c,h=void 0;else{if(k===" "&&p&&p!==" "&&p!==`
`&&p!=="	"){const S=e[w+1];S&&S!==" "&&S!==`
`&&S!=="	"&&(h=w)}if(w>=u)if(h)l.push(h),u=h+c,h=void 0;else if(n===Xr){for(;p===" "||p==="	";)p=k,k=e[w+=1],g=!0;const S=w>$+1?w-2:_-1;if(d[S])return e;l.push(S),d[S]=!0,u=S+c,h=void 0}else g=!0}p=k}if(g&&a&&a(),l.length===0)return e;i&&i();let b=e.slice(0,l[0]);for(let k=0;k<l.length;++k){const S=l[k],y=l[k+1]||e.length;S===0?b=`
${t}${e.slice(0,y)}`:(n===Xr&&d[S]&&(b+=`${e[S]}\\`),b+=`
${t}${e.slice(S+1,y)}`)}return b}function Zc(e,t,n){let r=t,s=t+1,o=e[s];for(;o===" "||o==="	";)if(t<s+n)o=e[++t];else{do o=e[++t];while(o&&o!==`
`);r=t,s=t+1,o=e[s]}return r}const so=(e,t)=>({indentAtStart:t?e.indent.length:e.indentAtStart,lineWidth:e.options.lineWidth,minContentWidth:e.options.minContentWidth}),oo=e=>/^(%|---|\.\.\.)/m.test(e);function Jg(e,t,n){if(!t||t<0)return!1;const r=t-n,s=e.length;if(s<=r)return!1;for(let o=0,i=0;o<s;++o)if(e[o]===`
`){if(o-i>r)return!0;if(i=o+1,s-i<=r)return!1}return!0}function er(e,t){const n=JSON.stringify(e);if(t.options.doubleQuotedAsJSON)return n;const{implicitKey:r}=t,s=t.options.doubleQuotedMinMultiLineLength,o=t.indent||(oo(e)?"  ":"");let i="",a=0;for(let c=0,l=n[c];l;l=n[++c])if(l===" "&&n[c+1]==="\\"&&n[c+2]==="n"&&(i+=n.slice(a,c)+"\\ ",c+=1,a=c,l="\\"),l==="\\")switch(n[c+1]){case"u":{i+=n.slice(a,c);const d=n.substr(c+2,4);switch(d){case"0000":i+="\\0";break;case"0007":i+="\\a";break;case"000b":i+="\\v";break;case"001b":i+="\\e";break;case"0085":i+="\\N";break;case"00a0":i+="\\_";break;case"2028":i+="\\L";break;case"2029":i+="\\P";break;default:d.substr(0,2)==="00"?i+="\\x"+d.substr(2):i+=n.substr(c,6)}c+=5,a=c+1}break;case"n":if(r||n[c+2]==='"'||n.length<s)c+=1;else{for(i+=n.slice(a,c)+`

`;n[c+2]==="\\"&&n[c+3]==="n"&&n[c+4]!=='"';)i+=`
`,c+=2;i+=o,n[c+2]===" "&&(i+="\\"),c+=1,a=c+1}break;default:c+=1}return i=a?i+n.slice(a):n,r?i:ro(i,o,Xr,so(t,!1))}function fi(e,t){if(t.options.singleQuote===!1||t.implicitKey&&e.includes(`
`)||/[ \t]\n|\n[ \t]/.test(e))return er(e,t);const n=t.indent||(oo(e)?"  ":""),r="'"+e.replace(/'/g,"''").replace(/\n+/g,`$&
${n}`)+"'";return t.implicitKey?r:ro(r,n,a3,so(t,!1))}function cn(e,t){const{singleQuote:n}=t.options;let r;if(n===!1)r=er;else{const s=e.includes('"'),o=e.includes("'");s&&!o?r=fi:o&&!s?r=er:r=n?fi:er}return r(e,t)}let hi;try{hi=new RegExp(`(^|(?<!
))
+(?!
|$)`,"g")}catch{hi=/\n+(?!\n|$)/g}function es({comment:e,type:t,value:n},r,s,o){const{blockQuote:i,commentString:a,lineWidth:c}=r.options;if(!i||/\n[\t ]+$/.test(n))return cn(n,r);const l=r.indent||(r.forceBlockIndent||oo(n)?"  ":""),d=i==="literal"?!0:i==="folded"||t===B.BLOCK_FOLDED?!1:t===B.BLOCK_LITERAL?!0:!Jg(n,c,l.length);if(!n)return d?`|
`:`>
`;let u,h;for(h=n.length;h>0;--h){const y=n[h-1];if(y!==`
`&&y!=="	"&&y!==" ")break}let p=n.substring(h);const g=p.indexOf(`
`);g===-1?u="-":n===p||g!==p.length-1?(u="+",o&&o()):u="",p&&(n=n.slice(0,-p.length),p[p.length-1]===`
`&&(p=p.slice(0,-1)),p=p.replace(hi,`$&${l}`));let w=!1,_,$=-1;for(_=0;_<n.length;++_){const y=n[_];if(y===" ")w=!0;else if(y===`
`)$=_;else break}let b=n.substring(0,$<_?$+1:_);b&&(n=n.substring(b.length),b=b.replace(/\n+/g,`$&${l}`));let S=(w?l?"2":"1":"")+u;if(e&&(S+=" "+a(e.replace(/ ?[\r\n]+/g," ")),s&&s()),!d){const y=n.replace(/\n+/g,`
$&`).replace(/(?:^|\n)([\t ].*)(?:([\n\t ]*)\n(?![\n\t ]))?/g,"$1$2").replace(/\n+/g,`$&${l}`);let v=!1;const M=so(r,!0);i!=="folded"&&t!==B.BLOCK_FOLDED&&(M.onOverflow=()=>{v=!0});const E=ro(`${b}${y}${p}`,l,ui,M);if(!v)return`>${S}
${l}${E}`}return n=n.replace(/\n+/g,`$&${l}`),`|${S}
${l}${b}${n}${p}`}function Qg(e,t,n,r){const{type:s,value:o}=e,{actualString:i,implicitKey:a,indent:c,indentStep:l,inFlow:d}=t;if(a&&o.includes(`
`)||d&&/[[\]{},]/.test(o))return cn(o,t);if(/^[\n\t ,[\]{}#&*!|>'"%@`]|^[?-]$|^[?-][ \t]|[\n:][ \t]|[ \t]\n|[\n\t ]#|[\n\t :]$/.test(o))return a||d||!o.includes(`
`)?cn(o,t):es(e,t,n,r);if(!a&&!d&&s!==B.PLAIN&&o.includes(`
`))return es(e,t,n,r);if(oo(o)){if(c==="")return t.forceBlockIndent=!0,es(e,t,n,r);if(a&&c===l)return cn(o,t)}const u=o.replace(/\n+/g,`$&
${c}`);if(i){const h=w=>w.default&&w.tag!=="tag:yaml.org,2002:str"&&w.test?.test(u),{compat:p,tags:g}=t.doc.schema;if(g.some(h)||p?.some(h))return cn(o,t)}return a?u:ro(u,c,a3,so(t,!1))}function ya(e,t,n,r){const{implicitKey:s,inFlow:o}=t,i=typeof e.value=="string"?e:Object.assign({},e,{value:String(e.value)});let{type:a}=e;a!==B.QUOTE_DOUBLE&&/[\x00-\x08\x0b-\x1f\x7f-\x9f\u{D800}-\u{DFFF}]/u.test(i.value)&&(a=B.QUOTE_DOUBLE);const c=d=>{switch(d){case B.BLOCK_FOLDED:case B.BLOCK_LITERAL:return s||o?cn(i.value,t):es(i,t,n,r);case B.QUOTE_DOUBLE:return er(i.value,t);case B.QUOTE_SINGLE:return fi(i.value,t);case B.PLAIN:return Qg(i,t,n,r);default:return null}};let l=c(a);if(l===null){const{defaultKeyType:d,defaultStringType:u}=t.options,h=s&&d||u;if(l=c(h),l===null)throw new Error(`Unsupported default string type ${h}`)}return l}function c3(e,t){const n=Object.assign({blockQuote:!0,commentString:Zg,defaultKeyType:null,defaultStringType:"PLAIN",directives:null,doubleQuotedAsJSON:!1,doubleQuotedMinMultiLineLength:40,falseStr:"false",flowCollectionPadding:!0,indentSeq:!0,lineWidth:80,minContentWidth:20,nullStr:"null",simpleKeys:!1,singleQuote:null,trailingComma:!1,trueStr:"true",verifyAliasOrder:!0},e.schema.toStringOptions,t);let r;switch(n.collectionStyle){case"block":r=!1;break;case"flow":r=!0;break;default:r=null}return{anchors:new Set,doc:e,flowCollectionPadding:n.flowCollectionPadding?" ":"",indent:"",indentStep:typeof n.indent=="number"?" ".repeat(n.indent):"  ",inFlow:r,options:n}}function Xg(e,t){if(t.tag){const s=e.filter(o=>o.tag===t.tag);if(s.length>0)return s.find(o=>o.format===t.format)??s[0]}let n,r;if(ee(t)){r=t.value;let s=e.filter(o=>o.identify?.(r));if(s.length>1){const o=s.filter(i=>i.test);o.length>0&&(s=o)}n=s.find(o=>o.format===t.format)??s.find(o=>!o.format)}else r=t,n=e.find(s=>s.nodeClass&&r instanceof s.nodeClass);if(!n){const s=r?.constructor?.name??(r===null?"null":typeof r);throw new Error(`Tag not resolved for ${s} value`)}return n}function e1(e,t,{anchors:n,doc:r}){if(!r.directives)return"";const s=[],o=(ee(e)||ie(e))&&e.anchor;o&&n3(o)&&(n.add(o),s.push(`&${o}`));const i=e.tag??(t.default?null:t.tag);return i&&s.push(r.directives.tagString(i)),s.join(" ")}function vn(e,t,n,r){if(le(e))return e.toString(t,n,r);if(Tn(e)){if(t.doc.directives)return e.toString(t);if(t.resolvedAliases?.has(e))throw new TypeError("Cannot stringify circular structure without alias nodes");t.resolvedAliases?t.resolvedAliases.add(e):t.resolvedAliases=new Set([e]),e=e.resolve(t.doc)}let s;const o=ce(e)?e:t.doc.createNode(e,{onTagObj:c=>s=c});s??(s=Xg(t.doc.schema.tags,o));const i=e1(o,s,t);i.length>0&&(t.indentAtStart=(t.indentAtStart??0)+i.length+1);const a=typeof s.stringify=="function"?s.stringify(o,t,n,r):ee(o)?ya(o,t,n,r):o.toString(t,n,r);return i?ee(o)||a[0]==="{"||a[0]==="["?`${i} ${a}`:`${i}
${t.indent}${a}`:a}function t1({key:e,value:t},n,r,s){const{allNullValues:o,doc:i,indent:a,indentStep:c,options:{commentString:l,indentSeq:d,simpleKeys:u}}=n;let h=ce(e)&&e.comment||null;if(u){if(h)throw new Error("With simple keys, key nodes cannot have comments");if(ie(e)||!ce(e)&&typeof e=="object"){const M="With simple keys, collection cannot be used as a key value";throw new Error(M)}}let p=!u&&(!e||h&&t==null&&!n.inFlow||ie(e)||(ee(e)?e.type===B.BLOCK_FOLDED||e.type===B.BLOCK_LITERAL:typeof e=="object"));n=Object.assign({},n,{allNullValues:!1,implicitKey:!p&&(u||!o),indent:a+c});let g=!1,w=!1,_=vn(e,n,()=>g=!0,()=>w=!0);if(!p&&!n.inFlow&&_.length>1024){if(u)throw new Error("With simple keys, single line scalar must not span more than 1024 characters");p=!0}if(n.inFlow){if(o||t==null)return g&&r&&r(),_===""?"?":p?`? ${_}`:_}else if(o&&!u||t==null&&p)return _=`? ${_}`,h&&!g?_+=Wt(_,n.indent,l(h)):w&&s&&s(),_;g&&(h=null),p?(h&&(_+=Wt(_,n.indent,l(h))),_=`? ${_}
${a}:`):(_=`${_}:`,h&&(_+=Wt(_,n.indent,l(h))));let $,b,k;ce(t)?($=!!t.spaceBefore,b=t.commentBefore,k=t.comment):($=!1,b=null,k=null,t&&typeof t=="object"&&(t=i.createNode(t))),n.implicitKey=!1,!p&&!h&&ee(t)&&(n.indentAtStart=_.length+1),w=!1,!d&&c.length>=2&&!n.inFlow&&!p&&Tr(t)&&!t.flow&&!t.tag&&!t.anchor&&(n.indent=n.indent.substring(2));let S=!1;const y=vn(t,n,()=>S=!0,()=>w=!0);let v=" ";if(h||$||b){if(v=$?`
`:"",b){const M=l(b);v+=`
${lt(M,n.indent)}`}y===""&&!n.inFlow?v===`
`&&k&&(v=`

`):v+=`
${n.indent}`}else if(!p&&ie(t)){const M=y[0],E=y.indexOf(`
`),C=E!==-1,j=n.inFlow??t.flow??t.items.length===0;if(C||!j){let L=!1;if(C&&(M==="&"||M==="!")){let I=y.indexOf(" ");M==="&"&&I!==-1&&I<E&&y[I+1]==="!"&&(I=y.indexOf(" ",I+1)),(I===-1||E<I)&&(L=!0)}L||(v=`
${n.indent}`)}}else(y===""||y[0]===`
`)&&(v="");return _+=v+y,n.inFlow?S&&r&&r():k&&!S?_+=Wt(_,n.indent,l(k)):w&&s&&s(),_}function l3(e,t){(e==="debug"||e==="warn")&&console.warn(t)}const Ir="<<",ft={identify:e=>e===Ir||typeof e=="symbol"&&e.description===Ir,default:"key",tag:"tag:yaml.org,2002:merge",test:/^<<$/,resolve:()=>Object.assign(new B(Symbol(Ir)),{addToJSMap:d3}),stringify:()=>Ir},n1=(e,t)=>(ft.identify(t)||ee(t)&&(!t.type||t.type===B.PLAIN)&&ft.identify(t.value))&&e?.doc.schema.tags.some(n=>n.tag===ft.tag&&n.default);function d3(e,t,n){const r=u3(e,n);if(Tr(r))for(const s of r.items)Oo(e,t,s);else if(Array.isArray(r))for(const s of r)Oo(e,t,s);else Oo(e,t,r)}function Oo(e,t,n){const r=u3(e,n);if(!xr(r))throw new Error("Merge sources must be maps or map aliases");const s=r.toJSON(null,e,Map);for(const[o,i]of s)t instanceof Map?t.has(o)||t.set(o,i):t instanceof Set?t.add(o):Object.prototype.hasOwnProperty.call(t,o)||Object.defineProperty(t,o,{value:i,writable:!0,enumerable:!0,configurable:!0});return t}function u3(e,t){return e&&Tn(t)?t.resolve(e.doc,e):t}function f3(e,t,{key:n,value:r}){if(ce(n)&&n.addToJSMap)n.addToJSMap(e,t,r);else if(n1(e,n))d3(e,t,r);else{const s=qe(n,"",e);if(t instanceof Map)t.set(s,qe(r,s,e));else if(t instanceof Set)t.add(s);else{const o=r1(n,s,e),i=qe(r,o,e);o in t?Object.defineProperty(t,o,{value:i,writable:!0,enumerable:!0,configurable:!0}):t[o]=i}}return t}function r1(e,t,n){if(t===null)return"";if(typeof t!="object")return String(t);if(ce(e)&&n?.doc){const r=c3(n.doc,{});r.anchors=new Set;for(const o of n.anchors.keys())r.anchors.add(o.anchor);r.inFlow=!0,r.inStringifyKey=!0;const s=e.toString(r);if(!n.mapKeyWarned){let o=JSON.stringify(s);o.length>40&&(o=o.substring(0,36)+'..."'),l3(n.doc.options.logLevel,`Keys with collection values will be stringified due to JS Object restrictions: ${o}. Set mapAsMap: true to use object keys.`),n.mapKeyWarned=!0}return s}return JSON.stringify(t)}function ba(e,t,n){const r=pr(e,void 0,n),s=pr(t,void 0,n);return new Se(r,s)}class Se{constructor(t,n=null){Object.defineProperty(this,De,{value:e3}),this.key=t,this.value=n}clone(t){let{key:n,value:r}=this;return ce(n)&&(n=n.clone(t)),ce(r)&&(r=r.clone(t)),new Se(n,r)}toJSON(t,n){const r=n?.mapAsMap?new Map:{};return f3(n,r,this)}toString(t,n,r){return t?.doc?t1(this,t,n,r):JSON.stringify(this)}}function h3(e,t,n){return(t.inFlow??e.flow?o1:s1)(e,t,n)}function s1({comment:e,items:t},n,{blockItemPrefix:r,flowChars:s,itemIndent:o,onChompKeep:i,onComment:a}){const{indent:c,options:{commentString:l}}=n,d=Object.assign({},n,{indent:o,type:null});let u=!1;const h=[];for(let g=0;g<t.length;++g){const w=t[g];let _=null;if(ce(w))!u&&w.spaceBefore&&h.push(""),_s(n,h,w.commentBefore,u),w.comment&&(_=w.comment);else if(le(w)){const b=ce(w.key)?w.key:null;b&&(!u&&b.spaceBefore&&h.push(""),_s(n,h,b.commentBefore,u))}u=!1;let $=vn(w,d,()=>_=null,()=>u=!0);_&&($+=Wt($,o,l(_))),u&&_&&(u=!1),h.push(r+$)}let p;if(h.length===0)p=s.start+s.end;else{p=h[0];for(let g=1;g<h.length;++g){const w=h[g];p+=w?`
${c}${w}`:`
`}}return e?(p+=`
`+lt(l(e),c),a&&a()):u&&i&&i(),p}function o1({items:e},t,{flowChars:n,itemIndent:r}){const{indent:s,indentStep:o,flowCollectionPadding:i,options:{commentString:a}}=t;r+=o;const c=Object.assign({},t,{indent:r,inFlow:!0,type:null});let l=!1,d=0;const u=[];for(let g=0;g<e.length;++g){const w=e[g];let _=null;if(ce(w))w.spaceBefore&&u.push(""),_s(t,u,w.commentBefore,!1),w.comment&&(_=w.comment);else if(le(w)){const b=ce(w.key)?w.key:null;b&&(b.spaceBefore&&u.push(""),_s(t,u,b.commentBefore,!1),b.comment&&(l=!0));const k=ce(w.value)?w.value:null;k?(k.comment&&(_=k.comment),k.commentBefore&&(l=!0)):w.value==null&&b?.comment&&(_=b.comment)}_&&(l=!0);let $=vn(w,c,()=>_=null);l||(l=u.length>d||$.includes(`
`)),g<e.length-1?$+=",":t.options.trailingComma&&(t.options.lineWidth>0&&(l||(l=u.reduce((b,k)=>b+k.length+2,2)+($.length+2)>t.options.lineWidth)),l&&($+=",")),_&&($+=Wt($,r,a(_))),u.push($),d=u.length}const{start:h,end:p}=n;if(u.length===0)return h+p;if(!l){const g=u.reduce((w,_)=>w+_.length+2,2);l=t.options.lineWidth>0&&g>t.options.lineWidth}if(l){let g=h;for(const w of u)g+=w?`
${o}${s}${w}`:`
`;return`${g}
${s}${p}`}else return`${h}${i}${u.join(" ")}${i}${p}`}function _s({indent:e,options:{commentString:t}},n,r,s){if(r&&s&&(r=r.replace(/^\n+/,"")),r){const o=lt(t(r),e);n.push(o.trimStart())}}function Kt(e,t){const n=ee(t)?t.value:t;for(const r of e)if(le(r)&&(r.key===t||r.key===n||ee(r.key)&&r.key.value===n))return r}class Pe extends i3{static get tagName(){return"tag:yaml.org,2002:map"}constructor(t){super(jt,t),this.items=[]}static from(t,n,r){const{keepUndefined:s,replacer:o}=r,i=new this(t),a=(c,l)=>{if(typeof o=="function")l=o.call(n,c,l);else if(Array.isArray(o)&&!o.includes(c))return;(l!==void 0||s)&&i.items.push(ba(c,l,r))};if(n instanceof Map)for(const[c,l]of n)a(c,l);else if(n&&typeof n=="object")for(const c of Object.keys(n))a(c,n[c]);return typeof t.sortMapEntries=="function"&&i.items.sort(t.sortMapEntries),i}add(t,n){let r;le(t)?r=t:!t||typeof t!="object"||!("key"in t)?r=new Se(t,t?.value):r=new Se(t.key,t.value);const s=Kt(this.items,r.key),o=this.schema?.sortMapEntries;if(s){if(!n)throw new Error(`Key ${r.key} already set`);ee(s.value)&&o3(r.value)?s.value.value=r.value:s.value=r.value}else if(o){const i=this.items.findIndex(a=>o(r,a)<0);i===-1?this.items.push(r):this.items.splice(i,0,r)}else this.items.push(r)}delete(t){const n=Kt(this.items,t);return n?this.items.splice(this.items.indexOf(n),1).length>0:!1}get(t,n){const s=Kt(this.items,t)?.value;return(!n&&ee(s)?s.value:s)??void 0}has(t){return!!Kt(this.items,t)}set(t,n){this.add(new Se(t,n),!0)}toJSON(t,n,r){const s=r?new r:n?.mapAsMap?new Map:{};n?.onCreate&&n.onCreate(s);for(const o of this.items)f3(n,s,o);return s}toString(t,n,r){if(!t)return JSON.stringify(this);for(const s of this.items)if(!le(s))throw new Error(`Map items must all be pairs; found ${JSON.stringify(s)} instead`);return!t.allNullValues&&this.hasAllNullValues(!1)&&(t=Object.assign({},t,{allNullValues:!0})),h3(this,t,{blockItemPrefix:"",flowChars:{start:"{",end:"}"},itemIndent:t.indent||"",onChompKeep:r,onComment:n})}}const Cn={collection:"map",default:!0,nodeClass:Pe,tag:"tag:yaml.org,2002:map",resolve(e,t){return xr(e)||t("Expected a mapping for this tag"),e},createNode:(e,t,n)=>Pe.from(e,t,n)};class Jt extends i3{static get tagName(){return"tag:yaml.org,2002:seq"}constructor(t){super(xn,t),this.items=[]}add(t){this.items.push(t)}delete(t){const n=Pr(t);return typeof n!="number"?!1:this.items.splice(n,1).length>0}get(t,n){const r=Pr(t);if(typeof r!="number")return;const s=this.items[r];return!n&&ee(s)?s.value:s}has(t){const n=Pr(t);return typeof n=="number"&&n<this.items.length}set(t,n){const r=Pr(t);if(typeof r!="number")throw new Error(`Expected a valid index, not ${t}.`);const s=this.items[r];ee(s)&&o3(n)?s.value=n:this.items[r]=n}toJSON(t,n){const r=[];n?.onCreate&&n.onCreate(r);let s=0;for(const o of this.items)r.push(qe(o,String(s++),n));return r}toString(t,n,r){return t?h3(this,t,{blockItemPrefix:"- ",flowChars:{start:"[",end:"]"},itemIndent:(t.indent||"")+"  ",onChompKeep:r,onComment:n}):JSON.stringify(this)}static from(t,n,r){const{replacer:s}=r,o=new this(t);if(n&&Symbol.iterator in Object(n)){let i=0;for(let a of n){if(typeof s=="function"){const c=n instanceof Set?a:String(i++);a=s.call(n,c,a)}o.items.push(pr(a,void 0,r))}}return o}}function Pr(e){let t=ee(e)?e.value:e;return t&&typeof t=="string"&&(t=Number(t)),typeof t=="number"&&Number.isInteger(t)&&t>=0?t:null}const On={collection:"seq",default:!0,nodeClass:Jt,tag:"tag:yaml.org,2002:seq",resolve(e,t){return Tr(e)||t("Expected a sequence for this tag"),e},createNode:(e,t,n)=>Jt.from(e,t,n)},io={identify:e=>typeof e=="string",default:!0,tag:"tag:yaml.org,2002:str",resolve:e=>e,stringify(e,t,n,r){return t=Object.assign({actualString:!0},t),ya(e,t,n,r)}},ao={identify:e=>e==null,createNode:()=>new B(null),default:!0,tag:"tag:yaml.org,2002:null",test:/^(?:~|[Nn]ull|NULL)?$/,resolve:()=>new B(null),stringify:({source:e},t)=>typeof e=="string"&&ao.test.test(e)?e:t.options.nullStr},va={identify:e=>typeof e=="boolean",default:!0,tag:"tag:yaml.org,2002:bool",test:/^(?:[Tt]rue|TRUE|[Ff]alse|FALSE)$/,resolve:e=>new B(e[0]==="t"||e[0]==="T"),stringify({source:e,value:t},n){if(e&&va.test.test(e)){const r=e[0]==="t"||e[0]==="T";if(t===r)return e}return t?n.options.trueStr:n.options.falseStr}};function Ze({format:e,minFractionDigits:t,tag:n,value:r}){if(typeof r=="bigint")return String(r);const s=typeof r=="number"?r:Number(r);if(!isFinite(s))return isNaN(s)?".nan":s<0?"-.inf":".inf";let o=Object.is(r,-0)?"-0":JSON.stringify(r);if(!e&&t&&(!n||n==="tag:yaml.org,2002:float")&&/^-?\d/.test(o)&&!o.includes("e")){let i=o.indexOf(".");i<0&&(i=o.length,o+=".");let a=t-(o.length-i-1);for(;a-- >0;)o+="0"}return o}const p3={identify:e=>typeof e=="number",default:!0,tag:"tag:yaml.org,2002:float",test:/^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,resolve:e=>e.slice(-3).toLowerCase()==="nan"?NaN:e[0]==="-"?Number.NEGATIVE_INFINITY:Number.POSITIVE_INFINITY,stringify:Ze},m3={identify:e=>typeof e=="number",default:!0,tag:"tag:yaml.org,2002:float",format:"EXP",test:/^[-+]?(?:\.[0-9]+|[0-9]+(?:\.[0-9]*)?)[eE][-+]?[0-9]+$/,resolve:e=>parseFloat(e),stringify(e){const t=Number(e.value);return isFinite(t)?t.toExponential():Ze(e)}},g3={identify:e=>typeof e=="number",default:!0,tag:"tag:yaml.org,2002:float",test:/^[-+]?(?:\.[0-9]+|[0-9]+\.[0-9]*)$/,resolve(e){const t=new B(parseFloat(e)),n=e.indexOf(".");return n!==-1&&e[e.length-1]==="0"&&(t.minFractionDigits=e.length-n-1),t},stringify:Ze},co=e=>typeof e=="bigint"||Number.isInteger(e),ka=(e,t,n,{intAsBigInt:r})=>r?BigInt(e):parseInt(e.substring(t),n);function w3(e,t,n){const{value:r}=e;return co(r)&&r>=0?n+r.toString(t):Ze(e)}const _3={identify:e=>co(e)&&e>=0,default:!0,tag:"tag:yaml.org,2002:int",format:"OCT",test:/^0o[0-7]+$/,resolve:(e,t,n)=>ka(e,2,8,n),stringify:e=>w3(e,8,"0o")},y3={identify:co,default:!0,tag:"tag:yaml.org,2002:int",test:/^[-+]?[0-9]+$/,resolve:(e,t,n)=>ka(e,0,10,n),stringify:Ze},b3={identify:e=>co(e)&&e>=0,default:!0,tag:"tag:yaml.org,2002:int",format:"HEX",test:/^0x[0-9a-fA-F]+$/,resolve:(e,t,n)=>ka(e,2,16,n),stringify:e=>w3(e,16,"0x")},i1=[Cn,On,io,ao,va,_3,y3,b3,p3,m3,g3];function Jc(e){return typeof e=="bigint"||Number.isInteger(e)}const qr=({value:e})=>JSON.stringify(e),a1=[{identify:e=>typeof e=="string",default:!0,tag:"tag:yaml.org,2002:str",resolve:e=>e,stringify:qr},{identify:e=>e==null,createNode:()=>new B(null),default:!0,tag:"tag:yaml.org,2002:null",test:/^null$/,resolve:()=>null,stringify:qr},{identify:e=>typeof e=="boolean",default:!0,tag:"tag:yaml.org,2002:bool",test:/^true$|^false$/,resolve:e=>e==="true",stringify:qr},{identify:Jc,default:!0,tag:"tag:yaml.org,2002:int",test:/^-?(?:0|[1-9][0-9]*)$/,resolve:(e,t,{intAsBigInt:n})=>n?BigInt(e):parseInt(e,10),stringify:({value:e})=>Jc(e)?e.toString():JSON.stringify(e)},{identify:e=>typeof e=="number",default:!0,tag:"tag:yaml.org,2002:float",test:/^-?(?:0|[1-9][0-9]*)(?:\.[0-9]*)?(?:[eE][-+]?[0-9]+)?$/,resolve:e=>parseFloat(e),stringify:qr}],c1={default:!0,tag:"",test:/^/,resolve(e,t){return t(`Unresolved plain scalar ${JSON.stringify(e)}`),e}},l1=[Cn,On].concat(a1,c1),$a={identify:e=>e instanceof Uint8Array,default:!1,tag:"tag:yaml.org,2002:binary",resolve(e,t){if(typeof atob=="function"){const n=atob(e.replace(/[\n\r]/g,"")),r=new Uint8Array(n.length);for(let s=0;s<n.length;++s)r[s]=n.charCodeAt(s);return r}else return t("This environment does not support reading binary tags; either Buffer or atob is required"),e},stringify({comment:e,type:t,value:n},r,s,o){if(!n)return"";const i=n;let a;if(typeof btoa=="function"){let c="";for(let l=0;l<i.length;++l)c+=String.fromCharCode(i[l]);a=btoa(c)}else throw new Error("This environment does not support writing binary tags; either Buffer or btoa is required");if(t??(t=B.BLOCK_LITERAL),t!==B.QUOTE_DOUBLE){const c=Math.max(r.options.lineWidth-r.indent.length,r.options.minContentWidth),l=Math.ceil(a.length/c),d=new Array(l);for(let u=0,h=0;u<l;++u,h+=c)d[u]=a.substr(h,c);a=d.join(t===B.BLOCK_LITERAL?`
`:" ")}return ya({comment:e,type:t,value:a},r,s,o)}};function v3(e,t){if(Tr(e))for(let n=0;n<e.items.length;++n){let r=e.items[n];if(!le(r)){if(xr(r)){r.items.length>1&&t("Each pair must have its own sequence indicator");const s=r.items[0]||new Se(new B(null));if(r.commentBefore&&(s.key.commentBefore=s.key.commentBefore?`${r.commentBefore}
${s.key.commentBefore}`:r.commentBefore),r.comment){const o=s.value??s.key;o.comment=o.comment?`${r.comment}
${o.comment}`:r.comment}r=s}e.items[n]=le(r)?r:new Se(r)}}else t("Expected a sequence for this tag");return e}function k3(e,t,n){const{replacer:r}=n,s=new Jt(e);s.tag="tag:yaml.org,2002:pairs";let o=0;if(t&&Symbol.iterator in Object(t))for(let i of t){typeof r=="function"&&(i=r.call(t,String(o++),i));let a,c;if(Array.isArray(i))if(i.length===2)a=i[0],c=i[1];else throw new TypeError(`Expected [key, value] tuple: ${i}`);else if(i&&i instanceof Object){const l=Object.keys(i);if(l.length===1)a=l[0],c=i[a];else throw new TypeError(`Expected tuple with one key, not ${l.length} keys`)}else a=i;s.items.push(ba(a,c,n))}return s}const Sa={collection:"seq",default:!1,tag:"tag:yaml.org,2002:pairs",resolve:v3,createNode:k3};class un extends Jt{constructor(){super(),this.add=Pe.prototype.add.bind(this),this.delete=Pe.prototype.delete.bind(this),this.get=Pe.prototype.get.bind(this),this.has=Pe.prototype.has.bind(this),this.set=Pe.prototype.set.bind(this),this.tag=un.tag}toJSON(t,n){if(!n)return super.toJSON(t);const r=new Map;n?.onCreate&&n.onCreate(r);for(const s of this.items){let o,i;if(le(s)?(o=qe(s.key,"",n),i=qe(s.value,o,n)):o=qe(s,"",n),r.has(o))throw new Error("Ordered maps must not include duplicate keys");r.set(o,i)}return r}static from(t,n,r){const s=k3(t,n,r),o=new this;return o.items=s.items,o}}un.tag="tag:yaml.org,2002:omap";const za={collection:"seq",identify:e=>e instanceof Map,nodeClass:un,default:!1,tag:"tag:yaml.org,2002:omap",resolve(e,t){const n=v3(e,t),r=[];for(const{key:s}of n.items)ee(s)&&(r.includes(s.value)?t(`Ordered maps must not include duplicate keys: ${s.value}`):r.push(s.value));return Object.assign(new un,n)},createNode:(e,t,n)=>un.from(e,t,n)};function $3({value:e,source:t},n){return t&&(e?S3:z3).test.test(t)?t:e?n.options.trueStr:n.options.falseStr}const S3={identify:e=>e===!0,default:!0,tag:"tag:yaml.org,2002:bool",test:/^(?:Y|y|[Yy]es|YES|[Tt]rue|TRUE|[Oo]n|ON)$/,resolve:()=>new B(!0),stringify:$3},z3={identify:e=>e===!1,default:!0,tag:"tag:yaml.org,2002:bool",test:/^(?:N|n|[Nn]o|NO|[Ff]alse|FALSE|[Oo]ff|OFF)$/,resolve:()=>new B(!1),stringify:$3},d1={identify:e=>typeof e=="number",default:!0,tag:"tag:yaml.org,2002:float",test:/^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,resolve:e=>e.slice(-3).toLowerCase()==="nan"?NaN:e[0]==="-"?Number.NEGATIVE_INFINITY:Number.POSITIVE_INFINITY,stringify:Ze},u1={identify:e=>typeof e=="number",default:!0,tag:"tag:yaml.org,2002:float",format:"EXP",test:/^[-+]?(?:[0-9][0-9_]*)?(?:\.[0-9_]*)?[eE][-+]?[0-9]+$/,resolve:e=>parseFloat(e.replace(/_/g,"")),stringify(e){const t=Number(e.value);return isFinite(t)?t.toExponential():Ze(e)}},f1={identify:e=>typeof e=="number",default:!0,tag:"tag:yaml.org,2002:float",test:/^[-+]?(?:[0-9][0-9_]*)?\.[0-9_]*$/,resolve(e){const t=new B(parseFloat(e.replace(/_/g,""))),n=e.indexOf(".");if(n!==-1){const r=e.substring(n+1).replace(/_/g,"");r[r.length-1]==="0"&&(t.minFractionDigits=r.length)}return t},stringify:Ze},jr=e=>typeof e=="bigint"||Number.isInteger(e);function lo(e,t,n,{intAsBigInt:r}){const s=e[0];if((s==="-"||s==="+")&&(t+=1),e=e.substring(t).replace(/_/g,""),r){switch(n){case 2:e=`0b${e}`;break;case 8:e=`0o${e}`;break;case 16:e=`0x${e}`;break}const i=BigInt(e);return s==="-"?BigInt(-1)*i:i}const o=parseInt(e,n);return s==="-"?-1*o:o}function Ma(e,t,n){const{value:r}=e;if(jr(r)){const s=r.toString(t);return r<0?"-"+n+s.substr(1):n+s}return Ze(e)}const h1={identify:jr,default:!0,tag:"tag:yaml.org,2002:int",format:"BIN",test:/^[-+]?0b[0-1_]+$/,resolve:(e,t,n)=>lo(e,2,2,n),stringify:e=>Ma(e,2,"0b")},p1={identify:jr,default:!0,tag:"tag:yaml.org,2002:int",format:"OCT",test:/^[-+]?0[0-7_]+$/,resolve:(e,t,n)=>lo(e,1,8,n),stringify:e=>Ma(e,8,"0")},m1={identify:jr,default:!0,tag:"tag:yaml.org,2002:int",test:/^[-+]?[0-9][0-9_]*$/,resolve:(e,t,n)=>lo(e,0,10,n),stringify:Ze},g1={identify:jr,default:!0,tag:"tag:yaml.org,2002:int",format:"HEX",test:/^[-+]?0x[0-9a-fA-F_]+$/,resolve:(e,t,n)=>lo(e,2,16,n),stringify:e=>Ma(e,16,"0x")};class fn extends Pe{constructor(t){super(t),this.tag=fn.tag}add(t){let n;le(t)?n=t:t&&typeof t=="object"&&"key"in t&&"value"in t&&t.value===null?n=new Se(t.key,null):n=new Se(t,null),Kt(this.items,n.key)||this.items.push(n)}get(t,n){const r=Kt(this.items,t);return!n&&le(r)?ee(r.key)?r.key.value:r.key:r}set(t,n){if(typeof n!="boolean")throw new Error(`Expected boolean value for set(key, value) in a YAML set, not ${typeof n}`);const r=Kt(this.items,t);r&&!n?this.items.splice(this.items.indexOf(r),1):!r&&n&&this.items.push(new Se(t))}toJSON(t,n){return super.toJSON(t,n,Set)}toString(t,n,r){if(!t)return JSON.stringify(this);if(this.hasAllNullValues(!0))return super.toString(Object.assign({},t,{allNullValues:!0}),n,r);throw new Error("Set items must all have null values")}static from(t,n,r){const{replacer:s}=r,o=new this(t);if(n&&Symbol.iterator in Object(n))for(let i of n)typeof s=="function"&&(i=s.call(n,i,i)),o.items.push(ba(i,null,r));return o}}fn.tag="tag:yaml.org,2002:set";const Ea={collection:"map",identify:e=>e instanceof Set,nodeClass:fn,default:!1,tag:"tag:yaml.org,2002:set",createNode:(e,t,n)=>fn.from(e,t,n),resolve(e,t){if(xr(e)){if(e.hasAllNullValues(!0))return Object.assign(new fn,e);t("Set items must all have null values")}else t("Expected a mapping for this tag");return e}};function xa(e,t){const n=e[0],r=n==="-"||n==="+"?e.substring(1):e,s=i=>t?BigInt(i):Number(i),o=r.replace(/_/g,"").split(":").reduce((i,a)=>i*s(60)+s(a),s(0));return n==="-"?s(-1)*o:o}function M3(e){let{value:t}=e,n=i=>i;if(typeof t=="bigint")n=i=>BigInt(i);else if(isNaN(t)||!isFinite(t))return Ze(e);let r="";t<0&&(r="-",t*=n(-1));const s=n(60),o=[t%s];return t<60?o.unshift(0):(t=(t-o[0])/s,o.unshift(t%s),t>=60&&(t=(t-o[0])/s,o.unshift(t))),r+o.map(i=>String(i).padStart(2,"0")).join(":").replace(/000000\d*$/,"")}const E3={identify:e=>typeof e=="bigint"||Number.isInteger(e),default:!0,tag:"tag:yaml.org,2002:int",format:"TIME",test:/^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+$/,resolve:(e,t,{intAsBigInt:n})=>xa(e,n),stringify:M3},x3={identify:e=>typeof e=="number",default:!0,tag:"tag:yaml.org,2002:float",format:"TIME",test:/^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+\.[0-9_]*$/,resolve:e=>xa(e,!1),stringify:M3},uo={identify:e=>e instanceof Date,default:!0,tag:"tag:yaml.org,2002:timestamp",test:RegExp("^([0-9]{4})-([0-9]{1,2})-([0-9]{1,2})(?:(?:t|T|[ \\t]+)([0-9]{1,2}):([0-9]{1,2}):([0-9]{1,2}(\\.[0-9]+)?)(?:[ \\t]*(Z|[-+][012]?[0-9](?::[0-9]{2})?))?)?$"),resolve(e){const t=e.match(uo.test);if(!t)throw new Error("!!timestamp expects a date, starting with yyyy-mm-dd");const[,n,r,s,o,i,a]=t.map(Number),c=t[7]?Number((t[7]+"00").substr(1,3)):0;let l=Date.UTC(n,r-1,s,o||0,i||0,a||0,c);const d=t[8];if(d&&d!=="Z"){let u=xa(d,!1);Math.abs(u)<30&&(u*=60),l-=6e4*u}return new Date(l)},stringify:({value:e})=>e?.toISOString().replace(/(T00:00:00)?\.000Z$/,"")??""},Qc=[Cn,On,io,ao,S3,z3,h1,p1,m1,g1,d1,u1,f1,$a,ft,za,Sa,Ea,E3,x3,uo],Xc=new Map([["core",i1],["failsafe",[Cn,On,io]],["json",l1],["yaml11",Qc],["yaml-1.1",Qc]]),el={binary:$a,bool:va,float:g3,floatExp:m3,floatNaN:p3,floatTime:x3,int:y3,intHex:b3,intOct:_3,intTime:E3,map:Cn,merge:ft,null:ao,omap:za,pairs:Sa,seq:On,set:Ea,timestamp:uo},w1={"tag:yaml.org,2002:binary":$a,"tag:yaml.org,2002:merge":ft,"tag:yaml.org,2002:omap":za,"tag:yaml.org,2002:pairs":Sa,"tag:yaml.org,2002:set":Ea,"tag:yaml.org,2002:timestamp":uo};function Ao(e,t,n){const r=Xc.get(t);if(r&&!e)return n&&!r.includes(ft)?r.concat(ft):r.slice();let s=r;if(!s)if(Array.isArray(e))s=[];else{const o=Array.from(Xc.keys()).filter(i=>i!=="yaml11").map(i=>JSON.stringify(i)).join(", ");throw new Error(`Unknown schema "${t}"; use one of ${o} or define customTags array`)}if(Array.isArray(e))for(const o of e)s=s.concat(o);else typeof e=="function"&&(s=e(s.slice()));return n&&(s=s.concat(ft)),s.reduce((o,i)=>{const a=typeof i=="string"?el[i]:i;if(!a){const c=JSON.stringify(i),l=Object.keys(el).map(d=>JSON.stringify(d)).join(", ");throw new Error(`Unknown custom tag ${c}; use one of ${l}`)}return o.includes(a)||o.push(a),o},[])}const _1=(e,t)=>e.key<t.key?-1:e.key>t.key?1:0;class Ta{constructor({compat:t,customTags:n,merge:r,resolveKnownTags:s,schema:o,sortMapEntries:i,toStringDefaults:a}){this.compat=Array.isArray(t)?Ao(t,"compat"):t?Ao(null,t):null,this.name=typeof o=="string"&&o||"core",this.knownTags=s?w1:{},this.tags=Ao(n,this.name,r),this.toStringOptions=a??null,Object.defineProperty(this,jt,{value:Cn}),Object.defineProperty(this,st,{value:io}),Object.defineProperty(this,xn,{value:On}),this.sortMapEntries=typeof i=="function"?i:i===!0?_1:null}clone(){const t=Object.create(Ta.prototype,Object.getOwnPropertyDescriptors(this));return t.tags=this.tags.slice(),t}}function y1(e,t){const n=[];let r=t.directives===!0;if(t.directives!==!1&&e.directives){const c=e.directives.toString(e);c?(n.push(c),r=!0):e.directives.docStart&&(r=!0)}r&&n.push("---");const s=c3(e,t),{commentString:o}=s.options;if(e.commentBefore){n.length!==1&&n.unshift("");const c=o(e.commentBefore);n.unshift(lt(c,""))}let i=!1,a=null;if(e.contents){if(ce(e.contents)){if(e.contents.spaceBefore&&r&&n.push(""),e.contents.commentBefore){const d=o(e.contents.commentBefore);n.push(lt(d,""))}s.forceBlockIndent=!!e.comment,a=e.contents.comment}const c=a?void 0:()=>i=!0;let l=vn(e.contents,s,()=>a=null,c);a&&(l+=Wt(l,"",o(a))),(l[0]==="|"||l[0]===">")&&n[n.length-1]==="---"?n[n.length-1]=`--- ${l}`:n.push(l)}else n.push(vn(e.contents,s));if(e.directives?.docEnd)if(e.comment){const c=o(e.comment);c.includes(`
`)?(n.push("..."),n.push(lt(c,""))):n.push(`... ${c}`)}else n.push("...");else{let c=e.comment;c&&i&&(c=c.replace(/^\n+/,"")),c&&((!i||a)&&n[n.length-1]!==""&&n.push(""),n.push(lt(o(c),"")))}return n.join(`
`)+`
`}class fo{constructor(t,n,r){this.commentBefore=null,this.comment=null,this.errors=[],this.warnings=[],Object.defineProperty(this,De,{value:di});let s=null;typeof n=="function"||Array.isArray(n)?s=n:r===void 0&&n&&(r=n,n=void 0);const o=Object.assign({intAsBigInt:!1,keepSourceTokens:!1,logLevel:"warn",prettyErrors:!0,strict:!0,stringKeys:!1,uniqueKeys:!0,version:"1.2"},r);this.options=o;let{version:i}=o;r?._directives?(this.directives=r._directives.atDocument(),this.directives.yaml.explicit&&(i=this.directives.yaml.version)):this.directives=new ve({version:i}),this.setSchema(i,r),this.contents=t===void 0?null:this.createNode(t,s,r)}clone(){const t=Object.create(fo.prototype,{[De]:{value:di}});return t.commentBefore=this.commentBefore,t.comment=this.comment,t.errors=this.errors.slice(),t.warnings=this.warnings.slice(),t.options=Object.assign({},this.options),this.directives&&(t.directives=this.directives.clone()),t.schema=this.schema.clone(),t.contents=ce(this.contents)?this.contents.clone(t.schema):this.contents,this.range&&(t.range=this.range.slice()),t}add(t){tn(this.contents)&&this.contents.add(t)}addIn(t,n){tn(this.contents)&&this.contents.addIn(t,n)}createAlias(t,n){if(!t.anchor){const r=r3(this);t.anchor=!n||r.has(n)?s3(n||"a",r):n}return new _a(t.anchor)}createNode(t,n,r){let s;if(typeof n=="function")t=n.call({"":t},"",t),s=n;else if(Array.isArray(n)){const _=b=>typeof b=="number"||b instanceof String||b instanceof Number,$=n.filter(_).map(String);$.length>0&&(n=n.concat($)),s=n}else r===void 0&&n&&(r=n,n=void 0);const{aliasDuplicateObjects:o,anchorPrefix:i,flow:a,keepUndefined:c,onTagObj:l,tag:d}=r??{},{onAnchor:u,setAnchors:h,sourceObjects:p}=Gg(this,i||"a"),g={aliasDuplicateObjects:o??!0,keepUndefined:c??!1,onAnchor:u,onTagObj:l,replacer:s,schema:this.schema,sourceObjects:p},w=pr(t,d,g);return a&&ie(w)&&(w.flow=!0),h(),w}createPair(t,n,r={}){const s=this.createNode(t,null,r),o=this.createNode(n,null,r);return new Se(s,o)}delete(t){return tn(this.contents)?this.contents.delete(t):!1}deleteIn(t){return Hn(t)?this.contents==null?!1:(this.contents=null,!0):tn(this.contents)?this.contents.deleteIn(t):!1}get(t,n){return ie(this.contents)?this.contents.get(t,n):void 0}getIn(t,n){return Hn(t)?!n&&ee(this.contents)?this.contents.value:this.contents:ie(this.contents)?this.contents.getIn(t,n):void 0}has(t){return ie(this.contents)?this.contents.has(t):!1}hasIn(t){return Hn(t)?this.contents!==void 0:ie(this.contents)?this.contents.hasIn(t):!1}set(t,n){this.contents==null?this.contents=ws(this.schema,[t],n):tn(this.contents)&&this.contents.set(t,n)}setIn(t,n){Hn(t)?this.contents=n:this.contents==null?this.contents=ws(this.schema,Array.from(t),n):tn(this.contents)&&this.contents.setIn(t,n)}setSchema(t,n={}){typeof t=="number"&&(t=String(t));let r;switch(t){case"1.1":this.directives?this.directives.yaml.version="1.1":this.directives=new ve({version:"1.1"}),r={resolveKnownTags:!1,schema:"yaml-1.1"};break;case"1.2":case"next":this.directives?this.directives.yaml.version=t:this.directives=new ve({version:t}),r={resolveKnownTags:!0,schema:"core"};break;case null:this.directives&&delete this.directives,r=null;break;default:{const s=JSON.stringify(t);throw new Error(`Expected '1.1', '1.2' or null as first argument, but found: ${s}`)}}if(n.schema instanceof Object)this.schema=n.schema;else if(r)this.schema=new Ta(Object.assign(r,n));else throw new Error("With a null YAML version, the { schema: Schema } option is required")}toJS({json:t,jsonArg:n,mapAsMap:r,maxAliasCount:s,onAnchor:o,reviver:i}={}){const a={anchors:new Map,doc:this,keep:!t,mapAsMap:r===!0,mapKeyWarned:!1,maxAliasCount:typeof s=="number"?s:100},c=qe(this.contents,n??"",a);if(typeof o=="function")for(const{count:l,res:d}of a.anchors.values())o(d,l);return typeof i=="function"?an(i,{"":c},"",c):c}toJSON(t,n){return this.toJS({json:!0,jsonArg:t,mapAsMap:!1,onAnchor:n})}toString(t={}){if(this.errors.length>0)throw new Error("Document with errors cannot be stringified");if("indent"in t&&(!Number.isInteger(t.indent)||Number(t.indent)<=0)){const n=JSON.stringify(t.indent);throw new Error(`"indent" option must be a positive integer, not ${n}`)}return y1(this,t)}}function tn(e){if(ie(e))return!0;throw new Error("Expected a YAML collection as document contents")}class T3 extends Error{constructor(t,n,r,s){super(),this.name=t,this.code=r,this.message=s,this.pos=n}}class Gn extends T3{constructor(t,n,r){super("YAMLParseError",t,n,r)}}class b1 extends T3{constructor(t,n,r){super("YAMLWarning",t,n,r)}}const tl=(e,t)=>n=>{if(n.pos[0]===-1)return;n.linePos=n.pos.map(a=>t.linePos(a));const{line:r,col:s}=n.linePos[0];n.message+=` at line ${r}, column ${s}`;let o=s-1,i=e.substring(t.lineStarts[r-1],t.lineStarts[r]).replace(/[\n\r]+$/,"");if(o>=60&&i.length>80){const a=Math.min(o-39,i.length-79);i="…"+i.substring(a),o-=a-1}if(i.length>80&&(i=i.substring(0,79)+"…"),r>1&&/^ *$/.test(i.substring(0,o))){let a=e.substring(t.lineStarts[r-2],t.lineStarts[r-1]);a.length>80&&(a=a.substring(0,79)+`…
`),i=a+i}if(/[^ ]/.test(i)){let a=1;const c=n.linePos[1];c?.line===r&&c.col>s&&(a=Math.max(1,Math.min(c.col-s,80-o)));const l=" ".repeat(o)+"^".repeat(a);n.message+=`:

${i}
${l}
`}};function kn(e,{flow:t,indicator:n,next:r,offset:s,onError:o,parentIndent:i,startOnNewline:a}){let c=!1,l=a,d=a,u="",h="",p=!1,g=!1,w=null,_=null,$=null,b=null,k=null,S=null,y=null;for(const E of e)switch(g&&(E.type!=="space"&&E.type!=="newline"&&E.type!=="comma"&&o(E.offset,"MISSING_CHAR","Tags and anchors must be separated from the next token by white space"),g=!1),w&&(l&&E.type!=="comment"&&E.type!=="newline"&&o(w,"TAB_AS_INDENT","Tabs are not allowed as indentation"),w=null),E.type){case"space":!t&&(n!=="doc-start"||r?.type!=="flow-collection")&&E.source.includes("	")&&(w=E),d=!0;break;case"comment":{d||o(E,"MISSING_CHAR","Comments must be separated from other tokens by white space characters");const C=E.source.substring(1)||" ";u?u+=h+C:u=C,h="",l=!1;break}case"newline":l?u?u+=E.source:(!S||n!=="seq-item-ind")&&(c=!0):h+=E.source,l=!0,p=!0,(_||$)&&(b=E),d=!0;break;case"anchor":_&&o(E,"MULTIPLE_ANCHORS","A node can have at most one anchor"),E.source.endsWith(":")&&o(E.offset+E.source.length-1,"BAD_ALIAS","Anchor ending in : is ambiguous",!0),_=E,y??(y=E.offset),l=!1,d=!1,g=!0;break;case"tag":{$&&o(E,"MULTIPLE_TAGS","A node can have at most one tag"),$=E,y??(y=E.offset),l=!1,d=!1,g=!0;break}case n:(_||$)&&o(E,"BAD_PROP_ORDER",`Anchors and tags must be after the ${E.source} indicator`),S&&o(E,"UNEXPECTED_TOKEN",`Unexpected ${E.source} in ${t??"collection"}`),S=E,l=n==="seq-item-ind"||n==="explicit-key-ind",d=!1;break;case"comma":if(t){k&&o(E,"UNEXPECTED_TOKEN",`Unexpected , in ${t}`),k=E,l=!1,d=!1;break}default:o(E,"UNEXPECTED_TOKEN",`Unexpected ${E.type} token`),l=!1,d=!1}const v=e[e.length-1],M=v?v.offset+v.source.length:s;return g&&r&&r.type!=="space"&&r.type!=="newline"&&r.type!=="comma"&&(r.type!=="scalar"||r.source!=="")&&o(r.offset,"MISSING_CHAR","Tags and anchors must be separated from the next token by white space"),w&&(l&&w.indent<=i||r?.type==="block-map"||r?.type==="block-seq")&&o(w,"TAB_AS_INDENT","Tabs are not allowed as indentation"),{comma:k,found:S,spaceBefore:c,comment:u,hasNewline:p,anchor:_,tag:$,newlineAfterProp:b,end:M,start:y??M}}function mr(e){if(!e)return null;switch(e.type){case"alias":case"scalar":case"double-quoted-scalar":case"single-quoted-scalar":if(e.source.includes(`
`))return!0;if(e.end){for(const t of e.end)if(t.type==="newline")return!0}return!1;case"flow-collection":for(const t of e.items){for(const n of t.start)if(n.type==="newline")return!0;if(t.sep){for(const n of t.sep)if(n.type==="newline")return!0}if(mr(t.key)||mr(t.value))return!0}return!1;default:return!0}}function pi(e,t,n){if(t?.type==="flow-collection"){const r=t.end[0];r.indent===e&&(r.source==="]"||r.source==="}")&&mr(t)&&n(r,"BAD_INDENT","Flow end indicator should be more indented than parent",!0)}}function j3(e,t,n){const{uniqueKeys:r}=e.options;if(r===!1)return!1;const s=typeof r=="function"?r:(o,i)=>o===i||ee(o)&&ee(i)&&o.value===i.value;return t.some(o=>s(o.key,n))}const nl="All mapping items must start at the same column";function v1({composeNode:e,composeEmptyNode:t},n,r,s,o){const i=o?.nodeClass??Pe,a=new i(n.schema);n.atRoot&&(n.atRoot=!1);let c=r.offset,l=null;for(const d of r.items){const{start:u,key:h,sep:p,value:g}=d,w=kn(u,{indicator:"explicit-key-ind",next:h??p?.[0],offset:c,onError:s,parentIndent:r.indent,startOnNewline:!0}),_=!w.found;if(_){if(h&&(h.type==="block-seq"?s(c,"BLOCK_AS_IMPLICIT_KEY","A block sequence may not be used as an implicit map key"):"indent"in h&&h.indent!==r.indent&&s(c,"BAD_INDENT",nl)),!w.anchor&&!w.tag&&!p){l=w.end,w.comment&&(a.comment?a.comment+=`
`+w.comment:a.comment=w.comment);continue}(w.newlineAfterProp||mr(h))&&s(h??u[u.length-1],"MULTILINE_IMPLICIT_KEY","Implicit keys need to be on a single line")}else w.found?.indent!==r.indent&&s(c,"BAD_INDENT",nl);n.atKey=!0;const $=w.end,b=h?e(n,h,w,s):t(n,$,u,null,w,s);n.schema.compat&&pi(r.indent,h,s),n.atKey=!1,j3(n,a.items,b)&&s($,"DUPLICATE_KEY","Map keys must be unique");const k=kn(p??[],{indicator:"map-value-ind",next:g,offset:b.range[2],onError:s,parentIndent:r.indent,startOnNewline:!h||h.type==="block-scalar"});if(c=k.end,k.found){_&&(g?.type==="block-map"&&!k.hasNewline&&s(c,"BLOCK_AS_IMPLICIT_KEY","Nested mappings are not allowed in compact mappings"),n.options.strict&&w.start<k.found.offset-1024&&s(b.range,"KEY_OVER_1024_CHARS","The : indicator must be at most 1024 chars after the start of an implicit block mapping key"));const S=g?e(n,g,k,s):t(n,c,p,null,k,s);n.schema.compat&&pi(r.indent,g,s),c=S.range[2];const y=new Se(b,S);n.options.keepSourceTokens&&(y.srcToken=d),a.items.push(y)}else{_&&s(b.range,"MISSING_CHAR","Implicit map keys need to be followed by map values"),k.comment&&(b.comment?b.comment+=`
`+k.comment:b.comment=k.comment);const S=new Se(b);n.options.keepSourceTokens&&(S.srcToken=d),a.items.push(S)}}return l&&l<c&&s(l,"IMPOSSIBLE","Map comment with trailing content"),a.range=[r.offset,c,l??c],a}function k1({composeNode:e,composeEmptyNode:t},n,r,s,o){const i=o?.nodeClass??Jt,a=new i(n.schema);n.atRoot&&(n.atRoot=!1),n.atKey&&(n.atKey=!1);let c=r.offset,l=null;for(const{start:d,value:u}of r.items){const h=kn(d,{indicator:"seq-item-ind",next:u,offset:c,onError:s,parentIndent:r.indent,startOnNewline:!0});if(!h.found)if(h.anchor||h.tag||u)u?.type==="block-seq"?s(h.end,"BAD_INDENT","All sequence items must start at the same column"):s(c,"MISSING_CHAR","Sequence item without - indicator");else{l=h.end,h.comment&&(a.comment=h.comment);continue}const p=u?e(n,u,h,s):t(n,h.end,d,null,h,s);n.schema.compat&&pi(r.indent,u,s),c=p.range[2],a.items.push(p)}return a.range=[r.offset,c,l??c],a}function Cr(e,t,n,r){let s="";if(e){let o=!1,i="";for(const a of e){const{source:c,type:l}=a;switch(l){case"space":o=!0;break;case"comment":{n&&!o&&r(a,"MISSING_CHAR","Comments must be separated from other tokens by white space characters");const d=c.substring(1)||" ";s?s+=i+d:s=d,i="";break}case"newline":s&&(i+=c),o=!0;break;default:r(a,"UNEXPECTED_TOKEN",`Unexpected ${l} at node end`)}t+=c.length}}return{comment:s,offset:t}}const No="Block collections are not allowed within flow collections",Ro=e=>e&&(e.type==="block-map"||e.type==="block-seq");function $1({composeNode:e,composeEmptyNode:t},n,r,s,o){const i=r.start.source==="{",a=i?"flow map":"flow sequence",c=o?.nodeClass??(i?Pe:Jt),l=new c(n.schema);l.flow=!0;const d=n.atRoot;d&&(n.atRoot=!1),n.atKey&&(n.atKey=!1);let u=r.offset+r.start.source.length;for(let _=0;_<r.items.length;++_){const $=r.items[_],{start:b,key:k,sep:S,value:y}=$,v=kn(b,{flow:a,indicator:"explicit-key-ind",next:k??S?.[0],offset:u,onError:s,parentIndent:r.indent,startOnNewline:!1});if(!v.found){if(!v.anchor&&!v.tag&&!S&&!y){_===0&&v.comma?s(v.comma,"UNEXPECTED_TOKEN",`Unexpected , in ${a}`):_<r.items.length-1&&s(v.start,"UNEXPECTED_TOKEN",`Unexpected empty item in ${a}`),v.comment&&(l.comment?l.comment+=`
`+v.comment:l.comment=v.comment),u=v.end;continue}!i&&n.options.strict&&mr(k)&&s(k,"MULTILINE_IMPLICIT_KEY","Implicit keys of flow sequence pairs need to be on a single line")}if(_===0)v.comma&&s(v.comma,"UNEXPECTED_TOKEN",`Unexpected , in ${a}`);else if(v.comma||s(v.start,"MISSING_CHAR",`Missing , between ${a} items`),v.comment){let M="";e:for(const E of b)switch(E.type){case"comma":case"space":break;case"comment":M=E.source.substring(1);break e;default:break e}if(M){let E=l.items[l.items.length-1];le(E)&&(E=E.value??E.key),E.comment?E.comment+=`
`+M:E.comment=M,v.comment=v.comment.substring(M.length+1)}}if(!i&&!S&&!v.found){const M=y?e(n,y,v,s):t(n,v.end,S,null,v,s);l.items.push(M),u=M.range[2],Ro(y)&&s(M.range,"BLOCK_IN_FLOW",No)}else{n.atKey=!0;const M=v.end,E=k?e(n,k,v,s):t(n,M,b,null,v,s);Ro(k)&&s(E.range,"BLOCK_IN_FLOW",No),n.atKey=!1;const C=kn(S??[],{flow:a,indicator:"map-value-ind",next:y,offset:E.range[2],onError:s,parentIndent:r.indent,startOnNewline:!1});if(C.found){if(!i&&!v.found&&n.options.strict){if(S)for(const I of S){if(I===C.found)break;if(I.type==="newline"){s(I,"MULTILINE_IMPLICIT_KEY","Implicit keys of flow sequence pairs need to be on a single line");break}}v.start<C.found.offset-1024&&s(C.found,"KEY_OVER_1024_CHARS","The : indicator must be at most 1024 chars after the start of an implicit flow sequence key")}}else y&&("source"in y&&y.source?.[0]===":"?s(y,"MISSING_CHAR",`Missing space after : in ${a}`):s(C.start,"MISSING_CHAR",`Missing , or : between ${a} items`));const j=y?e(n,y,C,s):C.found?t(n,C.end,S,null,C,s):null;j?Ro(y)&&s(j.range,"BLOCK_IN_FLOW",No):C.comment&&(E.comment?E.comment+=`
`+C.comment:E.comment=C.comment);const L=new Se(E,j);if(n.options.keepSourceTokens&&(L.srcToken=$),i){const I=l;j3(n,I.items,E)&&s(M,"DUPLICATE_KEY","Map keys must be unique"),I.items.push(L)}else{const I=new Pe(n.schema);I.flow=!0,I.items.push(L);const O=(j??E).range;I.range=[E.range[0],O[1],O[2]],l.items.push(I)}u=j?j.range[2]:C.end}}const h=i?"}":"]",[p,...g]=r.end;let w=u;if(p?.source===h)w=p.offset+p.source.length;else{const _=a[0].toUpperCase()+a.substring(1),$=d?`${_} must end with a ${h}`:`${_} in block collection must be sufficiently indented and end with a ${h}`;s(u,d?"MISSING_CHAR":"BAD_INDENT",$),p&&p.source.length!==1&&g.unshift(p)}if(g.length>0){const _=Cr(g,w,n.options.strict,s);_.comment&&(l.comment?l.comment+=`
`+_.comment:l.comment=_.comment),l.range=[r.offset,w,_.offset]}else l.range=[r.offset,w,w];return l}function Lo(e,t,n,r,s,o){const i=n.type==="block-map"?v1(e,t,n,r,o):n.type==="block-seq"?k1(e,t,n,r,o):$1(e,t,n,r,o),a=i.constructor;return s==="!"||s===a.tagName?(i.tag=a.tagName,i):(s&&(i.tag=s),i)}function S1(e,t,n,r,s){const o=r.tag,i=o?t.directives.tagName(o.source,h=>s(o,"TAG_RESOLVE_FAILED",h)):null;if(n.type==="block-seq"){const{anchor:h,newlineAfterProp:p}=r,g=h&&o?h.offset>o.offset?h:o:h??o;g&&(!p||p.offset<g.offset)&&s(g,"MISSING_CHAR","Missing newline after block sequence props")}const a=n.type==="block-map"?"map":n.type==="block-seq"?"seq":n.start.source==="{"?"map":"seq";if(!o||!i||i==="!"||i===Pe.tagName&&a==="map"||i===Jt.tagName&&a==="seq")return Lo(e,t,n,s,i);let c=t.schema.tags.find(h=>h.tag===i&&h.collection===a);if(!c){const h=t.schema.knownTags[i];if(h?.collection===a)t.schema.tags.push(Object.assign({},h,{default:!1})),c=h;else return h?s(o,"BAD_COLLECTION_TYPE",`${h.tag} used for ${a} collection, but expects ${h.collection??"scalar"}`,!0):s(o,"TAG_RESOLVE_FAILED",`Unresolved tag: ${i}`,!0),Lo(e,t,n,s,i)}const l=Lo(e,t,n,s,i,c),d=c.resolve?.(l,h=>s(o,"TAG_RESOLVE_FAILED",h),t.options)??l,u=ce(d)?d:new B(d);return u.range=l.range,u.tag=i,c?.format&&(u.format=c.format),u}function z1(e,t,n){const r=t.offset,s=M1(t,e.options.strict,n);if(!s)return{value:"",type:null,comment:"",range:[r,r,r]};const o=s.mode===">"?B.BLOCK_FOLDED:B.BLOCK_LITERAL,i=t.source?E1(t.source):[];let a=i.length;for(let w=i.length-1;w>=0;--w){const _=i[w][1];if(_===""||_==="\r")a=w;else break}if(a===0){const w=s.chomp==="+"&&i.length>0?`
`.repeat(Math.max(1,i.length-1)):"";let _=r+s.length;return t.source&&(_+=t.source.length),{value:w,type:o,comment:s.comment,range:[r,_,_]}}let c=t.indent+s.indent,l=t.offset+s.length,d=0;for(let w=0;w<a;++w){const[_,$]=i[w];if($===""||$==="\r")s.indent===0&&_.length>c&&(c=_.length);else{_.length<c&&n(l+_.length,"MISSING_CHAR","Block scalars with more-indented leading empty lines must use an explicit indentation indicator"),s.indent===0&&(c=_.length),d=w,c===0&&!e.atRoot&&n(l,"BAD_INDENT","Block scalar values in collections must be indented");break}l+=_.length+$.length+1}for(let w=i.length-1;w>=a;--w)i[w][0].length>c&&(a=w+1);let u="",h="",p=!1;for(let w=0;w<d;++w)u+=i[w][0].slice(c)+`
`;for(let w=d;w<a;++w){let[_,$]=i[w];l+=_.length+$.length+1;const b=$[$.length-1]==="\r";if(b&&($=$.slice(0,-1)),$&&_.length<c){const S=`Block scalar lines must not be less indented than their ${s.indent?"explicit indentation indicator":"first line"}`;n(l-$.length-(b?2:1),"BAD_INDENT",S),_=""}o===B.BLOCK_LITERAL?(u+=h+_.slice(c)+$,h=`
`):_.length>c||$[0]==="	"?(h===" "?h=`
`:!p&&h===`
`&&(h=`

`),u+=h+_.slice(c)+$,h=`
`,p=!0):$===""?h===`
`?u+=`
`:h=`
`:(u+=h+$,h=" ",p=!1)}switch(s.chomp){case"-":break;case"+":for(let w=a;w<i.length;++w)u+=`
`+i[w][0].slice(c);u[u.length-1]!==`
`&&(u+=`
`);break;default:u+=`
`}const g=r+s.length+t.source.length;return{value:u,type:o,comment:s.comment,range:[r,g,g]}}function M1({offset:e,props:t},n,r){if(t[0].type!=="block-scalar-header")return r(t[0],"IMPOSSIBLE","Block scalar header not found"),null;const{source:s}=t[0],o=s[0];let i=0,a="",c=-1;for(let h=1;h<s.length;++h){const p=s[h];if(!a&&(p==="-"||p==="+"))a=p;else{const g=Number(p);!i&&g?i=g:c===-1&&(c=e+h)}}c!==-1&&r(c,"UNEXPECTED_TOKEN",`Block scalar header includes extra characters: ${s}`);let l=!1,d="",u=s.length;for(let h=1;h<t.length;++h){const p=t[h];switch(p.type){case"space":l=!0;case"newline":u+=p.source.length;break;case"comment":n&&!l&&r(p,"MISSING_CHAR","Comments must be separated from other tokens by white space characters"),u+=p.source.length,d=p.source.substring(1);break;case"error":r(p,"UNEXPECTED_TOKEN",p.message),u+=p.source.length;break;default:{const g=`Unexpected token in block scalar header: ${p.type}`;r(p,"UNEXPECTED_TOKEN",g);const w=p.source;w&&typeof w=="string"&&(u+=w.length)}}}return{mode:o,indent:i,chomp:a,comment:d,length:u}}function E1(e){const t=e.split(/\n( *)/),n=t[0],r=n.match(/^( *)/),o=[r?.[1]?[r[1],n.slice(r[1].length)]:["",n]];for(let i=1;i<t.length;i+=2)o.push([t[i],t[i+1]]);return o}function x1(e,t,n){const{offset:r,type:s,source:o,end:i}=e;let a,c;const l=(h,p,g)=>n(r+h,p,g);switch(s){case"scalar":a=B.PLAIN,c=T1(o,l);break;case"single-quoted-scalar":a=B.QUOTE_SINGLE,c=j1(o,l);break;case"double-quoted-scalar":a=B.QUOTE_DOUBLE,c=C1(o,l);break;default:return n(e,"UNEXPECTED_TOKEN",`Expected a flow scalar value, but found: ${s}`),{value:"",type:null,comment:"",range:[r,r+o.length,r+o.length]}}const d=r+o.length,u=Cr(i,d,t,n);return{value:c,type:a,comment:u.comment,range:[r,d,u.offset]}}function T1(e,t){let n="";switch(e[0]){case"	":n="a tab character";break;case",":n="flow indicator character ,";break;case"%":n="directive indicator character %";break;case"|":case">":{n=`block scalar indicator ${e[0]}`;break}case"@":case"`":{n=`reserved character ${e[0]}`;break}}return n&&t(0,"BAD_SCALAR_START",`Plain value cannot start with ${n}`),C3(e)}function j1(e,t){return(e[e.length-1]!=="'"||e.length===1)&&t(e.length,"MISSING_CHAR","Missing closing 'quote"),C3(e.slice(1,-1)).replace(/''/g,"'")}function C3(e){const t=/(.*?)\r?\n/sy;let n=t.exec(e);if(!n)return e;let r,s;try{r=new RegExp("(?<![ 	])[ 	]+$"),s=new RegExp("^[ 	]+|(?<![ 	])[ 	]+$","g")}catch{r=/[ \t]+$/,s=/^[ \t]+|[ \t]+$/g}let o=n[1].replace(r,""),i=" ",a=t.lastIndex;for(;n=t.exec(e);){const l=n[1].replace(s,"");l===""?i===`
`?o+=i:i=`
`:(o+=i+l,i=" "),a=t.lastIndex}const c=/[ \t]*(.*)/sy;return c.lastIndex=a,n=c.exec(e),o+i+(n?.[1]??"")}function C1(e,t){let n="";for(let r=1;r<e.length-1;++r){const s=e[r];if(!(s==="\r"&&e[r+1]===`
`))if(s===`
`){const{fold:o,offset:i}=O1(e,r);n+=o,r=i}else if(s==="\\"){let o=e[++r];const i=A1[o];if(i)n+=i;else if(o===`
`)for(o=e[r+1];o===" "||o==="	";)o=e[++r+1];else if(o==="\r"&&e[r+1]===`
`)for(o=e[++r+1];o===" "||o==="	";)o=e[++r+1];else if(o==="x"||o==="u"||o==="U"){const a=o==="x"?2:o==="u"?4:8;n+=N1(e,r+1,a,t),r+=a}else{const a=e.substr(r-1,2);t(r-1,"BAD_DQ_ESCAPE",`Invalid escape sequence ${a}`),n+=a}}else if(s===" "||s==="	"){const o=r;let i=e[r+1];for(;i===" "||i==="	";)i=e[++r+1];i!==`
`&&!(i==="\r"&&e[r+2]===`
`)&&(n+=r>o?e.slice(o,r+1):s)}else n+=s}return(e[e.length-1]!=='"'||e.length===1)&&t(e.length,"MISSING_CHAR",'Missing closing "quote'),n}function O1(e,t){let n="",r=e[t+1];for(;(r===" "||r==="	"||r===`
`||r==="\r")&&!(r==="\r"&&e[t+2]!==`
`);)r===`
`&&(n+=`
`),t+=1,r=e[t+1];return n||(n=" "),{fold:n,offset:t}}const A1={0:"\0",a:"\x07",b:"\b",e:"\x1B",f:"\f",n:`
`,r:"\r",t:"	",v:"\v",N:"",_:" ",L:"\u2028",P:"\u2029"," ":" ",'"':'"',"/":"/","\\":"\\","	":"	"};function N1(e,t,n,r){const s=e.substr(t,n),i=s.length===n&&/^[0-9a-fA-F]+$/.test(s)?parseInt(s,16):NaN;try{return String.fromCodePoint(i)}catch{const a=e.substr(t-2,n+2);return r(t-2,"BAD_DQ_ESCAPE",`Invalid escape sequence ${a}`),a}}function O3(e,t,n,r){const{value:s,type:o,comment:i,range:a}=t.type==="block-scalar"?z1(e,t,r):x1(t,e.options.strict,r),c=n?e.directives.tagName(n.source,u=>r(n,"TAG_RESOLVE_FAILED",u)):null;let l;e.options.stringKeys&&e.atKey?l=e.schema[st]:c?l=R1(e.schema,s,c,n,r):t.type==="scalar"?l=L1(e,s,t,r):l=e.schema[st];let d;try{const u=l.resolve(s,h=>r(n??t,"TAG_RESOLVE_FAILED",h),e.options);d=ee(u)?u:new B(u)}catch(u){const h=u instanceof Error?u.message:String(u);r(n??t,"TAG_RESOLVE_FAILED",h),d=new B(s)}return d.range=a,d.source=s,o&&(d.type=o),c&&(d.tag=c),l.format&&(d.format=l.format),i&&(d.comment=i),d}function R1(e,t,n,r,s){if(n==="!")return e[st];const o=[];for(const a of e.tags)if(!a.collection&&a.tag===n)if(a.default&&a.test)o.push(a);else return a;for(const a of o)if(a.test?.test(t))return a;const i=e.knownTags[n];return i&&!i.collection?(e.tags.push(Object.assign({},i,{default:!1,test:void 0})),i):(s(r,"TAG_RESOLVE_FAILED",`Unresolved tag: ${n}`,n!=="tag:yaml.org,2002:str"),e[st])}function L1({atKey:e,directives:t,schema:n},r,s,o){const i=n.tags.find(a=>(a.default===!0||e&&a.default==="key")&&a.test?.test(r))||n[st];if(n.compat){const a=n.compat.find(c=>c.default&&c.test?.test(r))??n[st];if(i.tag!==a.tag){const c=t.tagString(i.tag),l=t.tagString(a.tag),d=`Value may be parsed as either ${c} or ${l}`;o(s,"TAG_RESOLVE_FAILED",d,!0)}}return i}function I1(e,t,n){if(t){n??(n=t.length);for(let r=n-1;r>=0;--r){let s=t[r];switch(s.type){case"space":case"comment":case"newline":e-=s.source.length;continue}for(s=t[++r];s?.type==="space";)e+=s.source.length,s=t[++r];break}}return e}const P1={composeNode:A3,composeEmptyNode:ja};function A3(e,t,n,r){const s=e.atKey,{spaceBefore:o,comment:i,anchor:a,tag:c}=n;let l,d=!0;switch(t.type){case"alias":l=q1(e,t,r),(a||c)&&r(t,"ALIAS_PROPS","An alias node must not specify any properties");break;case"scalar":case"single-quoted-scalar":case"double-quoted-scalar":case"block-scalar":l=O3(e,t,c,r),a&&(l.anchor=a.source.substring(1));break;case"block-map":case"block-seq":case"flow-collection":try{l=S1(P1,e,t,n,r),a&&(l.anchor=a.source.substring(1))}catch(u){const h=u instanceof Error?u.message:String(u);r(t,"RESOURCE_EXHAUSTION",h)}break;default:{const u=t.type==="error"?t.message:`Unsupported token (type: ${t.type})`;r(t,"UNEXPECTED_TOKEN",u),d=!1}}return l??(l=ja(e,t.offset,void 0,null,n,r)),a&&l.anchor===""&&r(a,"BAD_ALIAS","Anchor cannot be an empty string"),s&&e.options.stringKeys&&(!ee(l)||typeof l.value!="string"||l.tag&&l.tag!=="tag:yaml.org,2002:str")&&r(c??t,"NON_STRING_KEY","With stringKeys, all keys must be strings"),o&&(l.spaceBefore=!0),i&&(t.type==="scalar"&&t.source===""?l.comment=i:l.commentBefore=i),e.options.keepSourceTokens&&d&&(l.srcToken=t),l}function ja(e,t,n,r,{spaceBefore:s,comment:o,anchor:i,tag:a,end:c},l){const d={type:"scalar",offset:I1(t,n,r),indent:-1,source:""},u=O3(e,d,a,l);return i&&(u.anchor=i.source.substring(1),u.anchor===""&&l(i,"BAD_ALIAS","Anchor cannot be an empty string")),s&&(u.spaceBefore=!0),o&&(u.comment=o,u.range[2]=c),u}function q1({options:e},{offset:t,source:n,end:r},s){const o=new _a(n.substring(1));o.source===""&&s(t,"BAD_ALIAS","Alias cannot be an empty string"),o.source.endsWith(":")&&s(t+n.length-1,"BAD_ALIAS","Alias ending in : is ambiguous",!0);const i=t+n.length,a=Cr(r,i,e.strict,s);return o.range=[t,i,a.offset],a.comment&&(o.comment=a.comment),o}function D1(e,t,{offset:n,start:r,value:s,end:o},i){const a=Object.assign({_directives:t},e),c=new fo(void 0,a),l={atKey:!1,atRoot:!0,directives:c.directives,options:c.options,schema:c.schema},d=kn(r,{indicator:"doc-start",next:s??o?.[0],offset:n,onError:i,parentIndent:0,startOnNewline:!0});d.found&&(c.directives.docStart=!0,s&&(s.type==="block-map"||s.type==="block-seq")&&!d.hasNewline&&i(d.end,"MISSING_CHAR","Block collection cannot start on same line with directives-end marker")),c.contents=s?A3(l,s,d,i):ja(l,d.end,r,null,d,i);const u=c.contents.range[2],h=Cr(o,u,!1,i);return h.comment&&(c.comment=h.comment),c.range=[n,u,h.offset],c}function Pn(e){if(typeof e=="number")return[e,e+1];if(Array.isArray(e))return e.length===2?e:[e[0],e[1]];const{offset:t,source:n}=e;return[t,t+(typeof n=="string"?n.length:1)]}function rl(e){let t="",n=!1,r=!1;for(let s=0;s<e.length;++s){const o=e[s];switch(o[0]){case"#":t+=(t===""?"":r?`

`:`
`)+(o.substring(1)||" "),n=!0,r=!1;break;case"%":e[s+1]?.[0]!=="#"&&(s+=1),n=!1;break;default:n||(r=!0),n=!1}}return{comment:t,afterEmptyLine:r}}class F1{constructor(t={}){this.doc=null,this.atDirectives=!1,this.prelude=[],this.errors=[],this.warnings=[],this.onError=(n,r,s,o)=>{const i=Pn(n);o?this.warnings.push(new b1(i,r,s)):this.errors.push(new Gn(i,r,s))},this.directives=new ve({version:t.version||"1.2"}),this.options=t}decorate(t,n){const{comment:r,afterEmptyLine:s}=rl(this.prelude);if(r){const o=t.contents;if(n)t.comment=t.comment?`${t.comment}
${r}`:r;else if(s||t.directives.docStart||!o)t.commentBefore=r;else if(ie(o)&&!o.flow&&o.items.length>0){let i=o.items[0];le(i)&&(i=i.key);const a=i.commentBefore;i.commentBefore=a?`${r}
${a}`:r}else{const i=o.commentBefore;o.commentBefore=i?`${r}
${i}`:r}}if(n){for(let o=0;o<this.errors.length;++o)t.errors.push(this.errors[o]);for(let o=0;o<this.warnings.length;++o)t.warnings.push(this.warnings[o])}else t.errors=this.errors,t.warnings=this.warnings;this.prelude=[],this.errors=[],this.warnings=[]}streamInfo(){return{comment:rl(this.prelude).comment,directives:this.directives,errors:this.errors,warnings:this.warnings}}*compose(t,n=!1,r=-1){for(const s of t)yield*this.next(s);yield*this.end(n,r)}*next(t){switch(t.type){case"directive":this.directives.add(t.source,(n,r,s)=>{const o=Pn(t);o[0]+=n,this.onError(o,"BAD_DIRECTIVE",r,s)}),this.prelude.push(t.source),this.atDirectives=!0;break;case"document":{const n=D1(this.options,this.directives,t,this.onError);this.atDirectives&&!n.directives.docStart&&this.onError(t,"MISSING_CHAR","Missing directives-end/doc-start indicator line"),this.decorate(n,!1),this.doc&&(yield this.doc),this.doc=n,this.atDirectives=!1;break}case"byte-order-mark":case"space":break;case"comment":case"newline":this.prelude.push(t.source);break;case"error":{const n=t.source?`${t.message}: ${JSON.stringify(t.source)}`:t.message,r=new Gn(Pn(t),"UNEXPECTED_TOKEN",n);this.atDirectives||!this.doc?this.errors.push(r):this.doc.errors.push(r);break}case"doc-end":{if(!this.doc){const r="Unexpected doc-end without preceding document";this.errors.push(new Gn(Pn(t),"UNEXPECTED_TOKEN",r));break}this.doc.directives.docEnd=!0;const n=Cr(t.end,t.offset+t.source.length,this.doc.options.strict,this.onError);if(this.decorate(this.doc,!0),n.comment){const r=this.doc.comment;this.doc.comment=r?`${r}
${n.comment}`:n.comment}this.doc.range[2]=n.offset;break}default:this.errors.push(new Gn(Pn(t),"UNEXPECTED_TOKEN",`Unsupported token ${t.type}`))}}*end(t=!1,n=-1){if(this.doc)this.decorate(this.doc,!0),yield this.doc,this.doc=null;else if(t){const r=Object.assign({_directives:this.directives},this.options),s=new fo(void 0,r);this.atDirectives&&this.onError(n,"MISSING_CHAR","Missing directives-end indicator line"),s.range=[0,n,n],this.decorate(s,!1),yield s}}}const N3="\uFEFF",R3="",L3="",mi="";function B1(e){switch(e){case N3:return"byte-order-mark";case R3:return"doc-mode";case L3:return"flow-error-end";case mi:return"scalar";case"---":return"doc-start";case"...":return"doc-end";case"":case`
`:case`\r
`:return"newline";case"-":return"seq-item-ind";case"?":return"explicit-key-ind";case":":return"map-value-ind";case"{":return"flow-map-start";case"}":return"flow-map-end";case"[":return"flow-seq-start";case"]":return"flow-seq-end";case",":return"comma"}switch(e[0]){case" ":case"	":return"space";case"#":return"comment";case"%":return"directive-line";case"*":return"alias";case"&":return"anchor";case"!":return"tag";case"'":return"single-quoted-scalar";case'"':return"double-quoted-scalar";case"|":case">":return"block-scalar-header"}return null}function We(e){switch(e){case void 0:case" ":case`
`:case"\r":case"	":return!0;default:return!1}}const sl=new Set("0123456789ABCDEFabcdef"),U1=new Set("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-#;/?:@&=+$_.!~*'()"),Dr=new Set(",[]{}"),W1=new Set(` ,[]{}
\r	`),Io=e=>!e||W1.has(e);class K1{constructor(){this.atEnd=!1,this.blockScalarIndent=-1,this.blockScalarKeep=!1,this.buffer="",this.flowKey=!1,this.flowLevel=0,this.indentNext=0,this.indentValue=0,this.lineEndPos=null,this.next=null,this.pos=0}*lex(t,n=!1){if(t){if(typeof t!="string")throw TypeError("source is not a string");this.buffer=this.buffer?this.buffer+t:t,this.lineEndPos=null}this.atEnd=!n;let r=this.next??"stream";for(;r&&(n||this.hasChars(1));)r=yield*this.parseNext(r)}atLineEnd(){let t=this.pos,n=this.buffer[t];for(;n===" "||n==="	";)n=this.buffer[++t];return!n||n==="#"||n===`
`?!0:n==="\r"?this.buffer[t+1]===`
`:!1}charAt(t){return this.buffer[this.pos+t]}continueScalar(t){let n=this.buffer[t];if(this.indentNext>0){let r=0;for(;n===" ";)n=this.buffer[++r+t];if(n==="\r"){const s=this.buffer[r+t+1];if(s===`
`||!s&&!this.atEnd)return t+r+1}return n===`
`||r>=this.indentNext||!n&&!this.atEnd?t+r:-1}if(n==="-"||n==="."){const r=this.buffer.substr(t,3);if((r==="---"||r==="...")&&We(this.buffer[t+3]))return-1}return t}getLine(){let t=this.lineEndPos;return(typeof t!="number"||t!==-1&&t<this.pos)&&(t=this.buffer.indexOf(`
`,this.pos),this.lineEndPos=t),t===-1?this.atEnd?this.buffer.substring(this.pos):null:(this.buffer[t-1]==="\r"&&(t-=1),this.buffer.substring(this.pos,t))}hasChars(t){return this.pos+t<=this.buffer.length}setNext(t){return this.buffer=this.buffer.substring(this.pos),this.pos=0,this.lineEndPos=null,this.next=t,null}peek(t){return this.buffer.substr(this.pos,t)}*parseNext(t){switch(t){case"stream":return yield*this.parseStream();case"line-start":return yield*this.parseLineStart();case"block-start":return yield*this.parseBlockStart();case"doc":return yield*this.parseDocument();case"flow":return yield*this.parseFlowCollection();case"quoted-scalar":return yield*this.parseQuotedScalar();case"block-scalar":return yield*this.parseBlockScalar();case"plain-scalar":return yield*this.parsePlainScalar()}}*parseStream(){let t=this.getLine();if(t===null)return this.setNext("stream");if(t[0]===N3&&(yield*this.pushCount(1),t=t.substring(1)),t[0]==="%"){let n=t.length,r=t.indexOf("#");for(;r!==-1;){const o=t[r-1];if(o===" "||o==="	"){n=r-1;break}else r=t.indexOf("#",r+1)}for(;;){const o=t[n-1];if(o===" "||o==="	")n-=1;else break}const s=(yield*this.pushCount(n))+(yield*this.pushSpaces(!0));return yield*this.pushCount(t.length-s),this.pushNewline(),"stream"}if(this.atLineEnd()){const n=yield*this.pushSpaces(!0);return yield*this.pushCount(t.length-n),yield*this.pushNewline(),"stream"}return yield R3,yield*this.parseLineStart()}*parseLineStart(){const t=this.charAt(0);if(!t&&!this.atEnd)return this.setNext("line-start");if(t==="-"||t==="."){if(!this.atEnd&&!this.hasChars(4))return this.setNext("line-start");const n=this.peek(3);if((n==="---"||n==="...")&&We(this.charAt(3)))return yield*this.pushCount(3),this.indentValue=0,this.indentNext=0,n==="---"?"doc":"stream"}return this.indentValue=yield*this.pushSpaces(!1),this.indentNext>this.indentValue&&!We(this.charAt(1))&&(this.indentNext=this.indentValue),yield*this.parseBlockStart()}*parseBlockStart(){const[t,n]=this.peek(2);if(!n&&!this.atEnd)return this.setNext("block-start");if((t==="-"||t==="?"||t===":")&&We(n)){const r=(yield*this.pushCount(1))+(yield*this.pushSpaces(!0));return this.indentNext=this.indentValue+1,this.indentValue+=r,"block-start"}return"doc"}*parseDocument(){yield*this.pushSpaces(!0);const t=this.getLine();if(t===null)return this.setNext("doc");let n=yield*this.pushIndicators();switch(t[n]){case"#":yield*this.pushCount(t.length-n);case void 0:return yield*this.pushNewline(),yield*this.parseLineStart();case"{":case"[":return yield*this.pushCount(1),this.flowKey=!1,this.flowLevel=1,"flow";case"}":case"]":return yield*this.pushCount(1),"doc";case"*":return yield*this.pushUntil(Io),"doc";case'"':case"'":return yield*this.parseQuotedScalar();case"|":case">":return n+=yield*this.parseBlockScalarHeader(),n+=yield*this.pushSpaces(!0),yield*this.pushCount(t.length-n),yield*this.pushNewline(),yield*this.parseBlockScalar();default:return yield*this.parsePlainScalar()}}*parseFlowCollection(){let t,n,r=-1;do t=yield*this.pushNewline(),t>0?(n=yield*this.pushSpaces(!1),this.indentValue=r=n):n=0,n+=yield*this.pushSpaces(!0);while(t+n>0);const s=this.getLine();if(s===null)return this.setNext("flow");if((r!==-1&&r<this.indentNext&&s[0]!=="#"||r===0&&(s.startsWith("---")||s.startsWith("..."))&&We(s[3]))&&!(r===this.indentNext-1&&this.flowLevel===1&&(s[0]==="]"||s[0]==="}")))return this.flowLevel=0,yield L3,yield*this.parseLineStart();let o=0;for(;s[o]===",";)o+=yield*this.pushCount(1),o+=yield*this.pushSpaces(!0),this.flowKey=!1;switch(o+=yield*this.pushIndicators(),s[o]){case void 0:return"flow";case"#":return yield*this.pushCount(s.length-o),"flow";case"{":case"[":return yield*this.pushCount(1),this.flowKey=!1,this.flowLevel+=1,"flow";case"}":case"]":return yield*this.pushCount(1),this.flowKey=!0,this.flowLevel-=1,this.flowLevel?"flow":"doc";case"*":return yield*this.pushUntil(Io),"flow";case'"':case"'":return this.flowKey=!0,yield*this.parseQuotedScalar();case":":{const i=this.charAt(1);if(this.flowKey||We(i)||i===",")return this.flowKey=!1,yield*this.pushCount(1),yield*this.pushSpaces(!0),"flow"}default:return this.flowKey=!1,yield*this.parsePlainScalar()}}*parseQuotedScalar(){const t=this.charAt(0);let n=this.buffer.indexOf(t,this.pos+1);if(t==="'")for(;n!==-1&&this.buffer[n+1]==="'";)n=this.buffer.indexOf("'",n+2);else for(;n!==-1;){let o=0;for(;this.buffer[n-1-o]==="\\";)o+=1;if(o%2===0)break;n=this.buffer.indexOf('"',n+1)}const r=this.buffer.substring(0,n);let s=r.indexOf(`
`,this.pos);if(s!==-1){for(;s!==-1;){const o=this.continueScalar(s+1);if(o===-1)break;s=r.indexOf(`
`,o)}s!==-1&&(n=s-(r[s-1]==="\r"?2:1))}if(n===-1){if(!this.atEnd)return this.setNext("quoted-scalar");n=this.buffer.length}return yield*this.pushToIndex(n+1,!1),this.flowLevel?"flow":"doc"}*parseBlockScalarHeader(){this.blockScalarIndent=-1,this.blockScalarKeep=!1;let t=this.pos;for(;;){const n=this.buffer[++t];if(n==="+")this.blockScalarKeep=!0;else if(n>"0"&&n<="9")this.blockScalarIndent=Number(n)-1;else if(n!=="-")break}return yield*this.pushUntil(n=>We(n)||n==="#")}*parseBlockScalar(){let t=this.pos-1,n=0,r;e:for(let o=this.pos;r=this.buffer[o];++o)switch(r){case" ":n+=1;break;case`
`:t=o,n=0;break;case"\r":{const i=this.buffer[o+1];if(!i&&!this.atEnd)return this.setNext("block-scalar");if(i===`
`)break}default:break e}if(!r&&!this.atEnd)return this.setNext("block-scalar");if(n>=this.indentNext){this.blockScalarIndent===-1?this.indentNext=n:this.indentNext=this.blockScalarIndent+(this.indentNext===0?1:this.indentNext);do{const o=this.continueScalar(t+1);if(o===-1)break;t=this.buffer.indexOf(`
`,o)}while(t!==-1);if(t===-1){if(!this.atEnd)return this.setNext("block-scalar");t=this.buffer.length}}let s=t+1;for(r=this.buffer[s];r===" ";)r=this.buffer[++s];if(r==="	"){for(;r==="	"||r===" "||r==="\r"||r===`
`;)r=this.buffer[++s];t=s-1}else if(!this.blockScalarKeep)do{let o=t-1,i=this.buffer[o];i==="\r"&&(i=this.buffer[--o]);const a=o;for(;i===" ";)i=this.buffer[--o];if(i===`
`&&o>=this.pos&&o+1+n>a)t=o;else break}while(!0);return yield mi,yield*this.pushToIndex(t+1,!0),yield*this.parseLineStart()}*parsePlainScalar(){const t=this.flowLevel>0;let n=this.pos-1,r=this.pos-1,s;for(;s=this.buffer[++r];)if(s===":"){const o=this.buffer[r+1];if(We(o)||t&&Dr.has(o))break;n=r}else if(We(s)){let o=this.buffer[r+1];if(s==="\r"&&(o===`
`?(r+=1,s=`
`,o=this.buffer[r+1]):n=r),o==="#"||t&&Dr.has(o))break;if(s===`
`){const i=this.continueScalar(r+1);if(i===-1)break;r=Math.max(r,i-2)}}else{if(t&&Dr.has(s))break;n=r}return!s&&!this.atEnd?this.setNext("plain-scalar"):(yield mi,yield*this.pushToIndex(n+1,!0),t?"flow":"doc")}*pushCount(t){return t>0?(yield this.buffer.substr(this.pos,t),this.pos+=t,t):0}*pushToIndex(t,n){const r=this.buffer.slice(this.pos,t);return r?(yield r,this.pos+=r.length,r.length):(n&&(yield""),0)}*pushIndicators(){let t=0;e:for(;;){switch(this.charAt(0)){case"!":t+=yield*this.pushTag(),t+=yield*this.pushSpaces(!0);continue e;case"&":t+=yield*this.pushUntil(Io),t+=yield*this.pushSpaces(!0);continue e;case"-":case"?":case":":{const n=this.flowLevel>0,r=this.charAt(1);if(We(r)||n&&Dr.has(r)){n?this.flowKey&&(this.flowKey=!1):this.indentNext=this.indentValue+1,t+=yield*this.pushCount(1),t+=yield*this.pushSpaces(!0);continue e}}}break e}return t}*pushTag(){if(this.charAt(1)==="<"){let t=this.pos+2,n=this.buffer[t];for(;!We(n)&&n!==">";)n=this.buffer[++t];return yield*this.pushToIndex(n===">"?t+1:t,!1)}else{let t=this.pos+1,n=this.buffer[t];for(;n;)if(U1.has(n))n=this.buffer[++t];else if(n==="%"&&sl.has(this.buffer[t+1])&&sl.has(this.buffer[t+2]))n=this.buffer[t+=3];else break;return yield*this.pushToIndex(t,!1)}}*pushNewline(){const t=this.buffer[this.pos];return t===`
`?yield*this.pushCount(1):t==="\r"&&this.charAt(1)===`
`?yield*this.pushCount(2):0}*pushSpaces(t){let n=this.pos-1,r;do r=this.buffer[++n];while(r===" "||t&&r==="	");const s=n-this.pos;return s>0&&(yield this.buffer.substr(this.pos,s),this.pos=n),s}*pushUntil(t){let n=this.pos,r=this.buffer[n];for(;!t(r);)r=this.buffer[++n];return yield*this.pushToIndex(n,!1)}}class H1{constructor(){this.lineStarts=[],this.addNewLine=t=>this.lineStarts.push(t),this.linePos=t=>{let n=0,r=this.lineStarts.length;for(;n<r;){const o=n+r>>1;this.lineStarts[o]<t?n=o+1:r=o}if(this.lineStarts[n]===t)return{line:n+1,col:1};if(n===0)return{line:0,col:t};const s=this.lineStarts[n-1];return{line:n,col:t-s+1}}}}function kt(e,t){for(let n=0;n<e.length;++n)if(e[n].type===t)return!0;return!1}function ol(e){for(let t=0;t<e.length;++t)switch(e[t].type){case"space":case"comment":case"newline":break;default:return t}return-1}function I3(e){switch(e?.type){case"alias":case"scalar":case"single-quoted-scalar":case"double-quoted-scalar":case"flow-collection":return!0;default:return!1}}function Fr(e){switch(e.type){case"document":return e.start;case"block-map":{const t=e.items[e.items.length-1];return t.sep??t.start}case"block-seq":return e.items[e.items.length-1].start;default:return[]}}function nn(e){if(e.length===0)return[];let t=e.length;e:for(;--t>=0;)switch(e[t].type){case"doc-start":case"explicit-key-ind":case"map-value-ind":case"seq-item-ind":case"newline":break e}for(;e[++t]?.type==="space";);return e.splice(t,e.length)}function ys(e,t){if(t.length<1e5)Array.prototype.push.apply(e,t);else for(let n=0;n<t.length;++n)e.push(t[n])}function il(e){if(e.start.type==="flow-seq-start")for(const t of e.items)t.sep&&!t.value&&!kt(t.start,"explicit-key-ind")&&!kt(t.sep,"map-value-ind")&&(t.key&&(t.value=t.key),delete t.key,I3(t.value)?t.value.end?ys(t.value.end,t.sep):t.value.end=t.sep:ys(t.start,t.sep),delete t.sep)}class G1{constructor(t){this.atNewLine=!0,this.atScalar=!1,this.indent=0,this.offset=0,this.onKeyLine=!1,this.stack=[],this.source="",this.type="",this.lexer=new K1,this.onNewLine=t}*parse(t,n=!1){this.onNewLine&&this.offset===0&&this.onNewLine(0);for(const r of this.lexer.lex(t,n))yield*this.next(r);n||(yield*this.end())}*next(t){if(this.source=t,this.atScalar){this.atScalar=!1,yield*this.step(),this.offset+=t.length;return}const n=B1(t);if(n)if(n==="scalar")this.atNewLine=!1,this.atScalar=!0,this.type="scalar";else{switch(this.type=n,yield*this.step(),n){case"newline":this.atNewLine=!0,this.indent=0,this.onNewLine&&this.onNewLine(this.offset+t.length);break;case"space":this.atNewLine&&t[0]===" "&&(this.indent+=t.length);break;case"explicit-key-ind":case"map-value-ind":case"seq-item-ind":this.atNewLine&&(this.indent+=t.length);break;case"doc-mode":case"flow-error-end":return;default:this.atNewLine=!1}this.offset+=t.length}else{const r=`Not a YAML token: ${t}`;yield*this.pop({type:"error",offset:this.offset,message:r,source:t}),this.offset+=t.length}}*end(){for(;this.stack.length>0;)yield*this.pop()}get sourceToken(){return{type:this.type,offset:this.offset,indent:this.indent,source:this.source}}*step(){const t=this.peek(1);if(this.type==="doc-end"&&t?.type!=="doc-end"){for(;this.stack.length>0;)yield*this.pop();this.stack.push({type:"doc-end",offset:this.offset,source:this.source});return}if(!t)return yield*this.stream();switch(t.type){case"document":return yield*this.document(t);case"alias":case"scalar":case"single-quoted-scalar":case"double-quoted-scalar":return yield*this.scalar(t);case"block-scalar":return yield*this.blockScalar(t);case"block-map":return yield*this.blockMap(t);case"block-seq":return yield*this.blockSequence(t);case"flow-collection":return yield*this.flowCollection(t);case"doc-end":return yield*this.documentEnd(t)}yield*this.pop()}peek(t){return this.stack[this.stack.length-t]}*pop(t){const n=t??this.stack.pop();if(!n)yield{type:"error",offset:this.offset,source:"",message:"Tried to pop an empty stack"};else if(this.stack.length===0)yield n;else{const r=this.peek(1);switch(n.type==="block-scalar"?n.indent="indent"in r?r.indent:0:n.type==="flow-collection"&&r.type==="document"&&(n.indent=0),n.type==="flow-collection"&&il(n),r.type){case"document":r.value=n;break;case"block-scalar":r.props.push(n);break;case"block-map":{const s=r.items[r.items.length-1];if(s.value){r.items.push({start:[],key:n,sep:[]}),this.onKeyLine=!0;return}else if(s.sep)s.value=n;else{Object.assign(s,{key:n,sep:[]}),this.onKeyLine=!s.explicitKey;return}break}case"block-seq":{const s=r.items[r.items.length-1];s.value?r.items.push({start:[],value:n}):s.value=n;break}case"flow-collection":{const s=r.items[r.items.length-1];!s||s.value?r.items.push({start:[],key:n,sep:[]}):s.sep?s.value=n:Object.assign(s,{key:n,sep:[]});return}default:yield*this.pop(),yield*this.pop(n)}if((r.type==="document"||r.type==="block-map"||r.type==="block-seq")&&(n.type==="block-map"||n.type==="block-seq")){const s=n.items[n.items.length-1];s&&!s.sep&&!s.value&&s.start.length>0&&ol(s.start)===-1&&(n.indent===0||s.start.every(o=>o.type!=="comment"||o.indent<n.indent))&&(r.type==="document"?r.end=s.start:r.items.push({start:s.start}),n.items.splice(-1,1))}}}*stream(){switch(this.type){case"directive-line":yield{type:"directive",offset:this.offset,source:this.source};return;case"byte-order-mark":case"space":case"comment":case"newline":yield this.sourceToken;return;case"doc-mode":case"doc-start":{const t={type:"document",offset:this.offset,start:[]};this.type==="doc-start"&&t.start.push(this.sourceToken),this.stack.push(t);return}}yield{type:"error",offset:this.offset,message:`Unexpected ${this.type} token in YAML stream`,source:this.source}}*document(t){if(t.value)return yield*this.lineEnd(t);switch(this.type){case"doc-start":{ol(t.start)!==-1?(yield*this.pop(),yield*this.step()):t.start.push(this.sourceToken);return}case"anchor":case"tag":case"space":case"comment":case"newline":t.start.push(this.sourceToken);return}const n=this.startBlockValue(t);n?this.stack.push(n):yield{type:"error",offset:this.offset,message:`Unexpected ${this.type} token in YAML document`,source:this.source}}*scalar(t){if(this.type==="map-value-ind"){const n=Fr(this.peek(2)),r=nn(n);let s;t.end?(s=t.end,s.push(this.sourceToken),delete t.end):s=[this.sourceToken];const o={type:"block-map",offset:t.offset,indent:t.indent,items:[{start:r,key:t,sep:s}]};this.onKeyLine=!0,this.stack[this.stack.length-1]=o}else yield*this.lineEnd(t)}*blockScalar(t){switch(this.type){case"space":case"comment":case"newline":t.props.push(this.sourceToken);return;case"scalar":if(t.source=this.source,this.atNewLine=!0,this.indent=0,this.onNewLine){let n=this.source.indexOf(`
`)+1;for(;n!==0;)this.onNewLine(this.offset+n),n=this.source.indexOf(`
`,n)+1}yield*this.pop();break;default:yield*this.pop(),yield*this.step()}}*blockMap(t){const n=t.items[t.items.length-1];switch(this.type){case"newline":if(this.onKeyLine=!1,n.value){const r="end"in n.value?n.value.end:void 0;(Array.isArray(r)?r[r.length-1]:void 0)?.type==="comment"?r?.push(this.sourceToken):t.items.push({start:[this.sourceToken]})}else n.sep?n.sep.push(this.sourceToken):n.start.push(this.sourceToken);return;case"space":case"comment":if(n.value)t.items.push({start:[this.sourceToken]});else if(n.sep)n.sep.push(this.sourceToken);else{if(this.atIndentedComment(n.start,t.indent)){const s=t.items[t.items.length-2]?.value?.end;if(Array.isArray(s)){ys(s,n.start),s.push(this.sourceToken),t.items.pop();return}}n.start.push(this.sourceToken)}return}if(this.indent>=t.indent){const r=!this.onKeyLine&&this.indent===t.indent,s=r&&(n.sep||n.explicitKey)&&this.type!=="seq-item-ind";let o=[];if(s&&n.sep&&!n.value){const i=[];for(let a=0;a<n.sep.length;++a){const c=n.sep[a];switch(c.type){case"newline":i.push(a);break;case"space":break;case"comment":c.indent>t.indent&&(i.length=0);break;default:i.length=0}}i.length>=2&&(o=n.sep.splice(i[1]))}switch(this.type){case"anchor":case"tag":s||n.value?(o.push(this.sourceToken),t.items.push({start:o}),this.onKeyLine=!0):n.sep?n.sep.push(this.sourceToken):n.start.push(this.sourceToken);return;case"explicit-key-ind":!n.sep&&!n.explicitKey?(n.start.push(this.sourceToken),n.explicitKey=!0):s||n.value?(o.push(this.sourceToken),t.items.push({start:o,explicitKey:!0})):this.stack.push({type:"block-map",offset:this.offset,indent:this.indent,items:[{start:[this.sourceToken],explicitKey:!0}]}),this.onKeyLine=!0;return;case"map-value-ind":if(n.explicitKey)if(n.sep)if(n.value)t.items.push({start:[],key:null,sep:[this.sourceToken]});else if(kt(n.sep,"map-value-ind"))this.stack.push({type:"block-map",offset:this.offset,indent:this.indent,items:[{start:o,key:null,sep:[this.sourceToken]}]});else if(I3(n.key)&&!kt(n.sep,"newline")){const i=nn(n.start),a=n.key,c=n.sep;c.push(this.sourceToken),delete n.key,delete n.sep,this.stack.push({type:"block-map",offset:this.offset,indent:this.indent,items:[{start:i,key:a,sep:c}]})}else o.length>0?n.sep=n.sep.concat(o,this.sourceToken):n.sep.push(this.sourceToken);else if(kt(n.start,"newline"))Object.assign(n,{key:null,sep:[this.sourceToken]});else{const i=nn(n.start);this.stack.push({type:"block-map",offset:this.offset,indent:this.indent,items:[{start:i,key:null,sep:[this.sourceToken]}]})}else n.sep?n.value||s?t.items.push({start:o,key:null,sep:[this.sourceToken]}):kt(n.sep,"map-value-ind")?this.stack.push({type:"block-map",offset:this.offset,indent:this.indent,items:[{start:[],key:null,sep:[this.sourceToken]}]}):n.sep.push(this.sourceToken):Object.assign(n,{key:null,sep:[this.sourceToken]});this.onKeyLine=!0;return;case"alias":case"scalar":case"single-quoted-scalar":case"double-quoted-scalar":{const i=this.flowScalar(this.type);s||n.value?(t.items.push({start:o,key:i,sep:[]}),this.onKeyLine=!0):n.sep?this.stack.push(i):(Object.assign(n,{key:i,sep:[]}),this.onKeyLine=!0);return}default:{const i=this.startBlockValue(t);if(i){if(i.type==="block-seq"){if(!n.explicitKey&&n.sep&&!kt(n.sep,"newline")){yield*this.pop({type:"error",offset:this.offset,message:"Unexpected block-seq-ind on same line with key",source:this.source});return}}else r&&t.items.push({start:o});this.stack.push(i);return}}}}yield*this.pop(),yield*this.step()}*blockSequence(t){const n=t.items[t.items.length-1];switch(this.type){case"newline":if(n.value){const r="end"in n.value?n.value.end:void 0;(Array.isArray(r)?r[r.length-1]:void 0)?.type==="comment"?r?.push(this.sourceToken):t.items.push({start:[this.sourceToken]})}else n.start.push(this.sourceToken);return;case"space":case"comment":if(n.value)t.items.push({start:[this.sourceToken]});else{if(this.atIndentedComment(n.start,t.indent)){const s=t.items[t.items.length-2]?.value?.end;if(Array.isArray(s)){ys(s,n.start),s.push(this.sourceToken),t.items.pop();return}}n.start.push(this.sourceToken)}return;case"anchor":case"tag":if(n.value||this.indent<=t.indent)break;n.start.push(this.sourceToken);return;case"seq-item-ind":if(this.indent!==t.indent)break;n.value||kt(n.start,"seq-item-ind")?t.items.push({start:[this.sourceToken]}):n.start.push(this.sourceToken);return}if(this.indent>t.indent){const r=this.startBlockValue(t);if(r){this.stack.push(r);return}}yield*this.pop(),yield*this.step()}*flowCollection(t){const n=t.items[t.items.length-1];if(this.type==="flow-error-end"){let r;do yield*this.pop(),r=this.peek(1);while(r?.type==="flow-collection")}else if(t.end.length===0){switch(this.type){case"comma":case"explicit-key-ind":!n||n.sep?t.items.push({start:[this.sourceToken]}):n.start.push(this.sourceToken);return;case"map-value-ind":!n||n.value?t.items.push({start:[],key:null,sep:[this.sourceToken]}):n.sep?n.sep.push(this.sourceToken):Object.assign(n,{key:null,sep:[this.sourceToken]});return;case"space":case"comment":case"newline":case"anchor":case"tag":!n||n.value?t.items.push({start:[this.sourceToken]}):n.sep?n.sep.push(this.sourceToken):n.start.push(this.sourceToken);return;case"alias":case"scalar":case"single-quoted-scalar":case"double-quoted-scalar":{const s=this.flowScalar(this.type);!n||n.value?t.items.push({start:[],key:s,sep:[]}):n.sep?this.stack.push(s):Object.assign(n,{key:s,sep:[]});return}case"flow-map-end":case"flow-seq-end":t.end.push(this.sourceToken);return}const r=this.startBlockValue(t);r?this.stack.push(r):(yield*this.pop(),yield*this.step())}else{const r=this.peek(2);if(r.type==="block-map"&&(this.type==="map-value-ind"&&r.indent===t.indent||this.type==="newline"&&!r.items[r.items.length-1].sep))yield*this.pop(),yield*this.step();else if(this.type==="map-value-ind"&&r.type!=="flow-collection"){const s=Fr(r),o=nn(s);il(t);const i=t.end.splice(1,t.end.length);i.push(this.sourceToken);const a={type:"block-map",offset:t.offset,indent:t.indent,items:[{start:o,key:t,sep:i}]};this.onKeyLine=!0,this.stack[this.stack.length-1]=a}else yield*this.lineEnd(t)}}flowScalar(t){if(this.onNewLine){let n=this.source.indexOf(`
`)+1;for(;n!==0;)this.onNewLine(this.offset+n),n=this.source.indexOf(`
`,n)+1}return{type:t,offset:this.offset,indent:this.indent,source:this.source}}startBlockValue(t){switch(this.type){case"alias":case"scalar":case"single-quoted-scalar":case"double-quoted-scalar":return this.flowScalar(this.type);case"block-scalar-header":return{type:"block-scalar",offset:this.offset,indent:this.indent,props:[this.sourceToken],source:""};case"flow-map-start":case"flow-seq-start":return{type:"flow-collection",offset:this.offset,indent:this.indent,start:this.sourceToken,items:[],end:[]};case"seq-item-ind":return{type:"block-seq",offset:this.offset,indent:this.indent,items:[{start:[this.sourceToken]}]};case"explicit-key-ind":{this.onKeyLine=!0;const n=Fr(t),r=nn(n);return r.push(this.sourceToken),{type:"block-map",offset:this.offset,indent:this.indent,items:[{start:r,explicitKey:!0}]}}case"map-value-ind":{this.onKeyLine=!0;const n=Fr(t),r=nn(n);return{type:"block-map",offset:this.offset,indent:this.indent,items:[{start:r,key:null,sep:[this.sourceToken]}]}}}return null}atIndentedComment(t,n){return this.type!=="comment"||this.indent<=n?!1:t.every(r=>r.type==="newline"||r.type==="space")}*documentEnd(t){this.type!=="doc-mode"&&(t.end?t.end.push(this.sourceToken):t.end=[this.sourceToken],this.type==="newline"&&(yield*this.pop()))}*lineEnd(t){switch(this.type){case"comma":case"doc-start":case"doc-end":case"flow-seq-end":case"flow-map-end":case"map-value-ind":yield*this.pop(),yield*this.step();break;case"newline":this.onKeyLine=!1;case"space":case"comment":default:t.end?t.end.push(this.sourceToken):t.end=[this.sourceToken],this.type==="newline"&&(yield*this.pop())}}}function V1(e){const t=e.prettyErrors!==!1;return{lineCounter:e.lineCounter||t&&new H1||null,prettyErrors:t}}function Y1(e,t={}){const{lineCounter:n,prettyErrors:r}=V1(t),s=new G1(n?.addNewLine),o=new F1(t);let i=null;for(const a of o.compose(s.parse(e),!0,e.length))if(!i)i=a;else if(i.options.logLevel!=="silent"){i.errors.push(new Gn(a.range.slice(0,2),"MULTIPLE_DOCS","Source contains multiple documents; please use YAML.parseAllDocuments()"));break}return r&&n&&(i.errors.forEach(tl(e,n)),i.warnings.forEach(tl(e,n))),i}function Z1(e,t,n){let r;typeof t=="function"?r=t:n===void 0&&t&&typeof t=="object"&&(n=t);const s=Y1(e,n);if(!s)return null;if(s.warnings.forEach(o=>l3(s.options.logLevel,o)),s.errors.length>0){if(s.options.logLevel!=="silent")throw s.errors[0];s.errors=[]}return s.toJS(Object.assign({reviver:r},n))}function J1(e){return mu(new TextEncoder().encode(e))}const al="../../../",Q1={...Object.assign({"../../../content/slice/areas.yaml":wg,"../../../content/slice/checkpoint_1983q4.yaml":_g,"../../../content/slice/events.yaml":yg,"../../../content/slice/fiscal_regimes.yaml":bg,"../../../content/slice/gateways.yaml":vg,"../../../content/slice/investors.yaml":kg,"../../../content/slice/leaders.yaml":$g,"../../../content/slice/precedents.yaml":Sg,"../../../content/slice/projects.yaml":zg,"../../../content/slice/scenario.yaml":Mg,"../../../content/slice/sites_1979.yaml":Eg,"../../../content/slice/snapshot_1980q2.yaml":xg,"../../../content/slice/start_1979.yaml":Tg,"../../../content/slice/start_network.yaml":jg,"../../../content/slice/targets.yaml":Cg,"../../../content/slice/teams.yaml":Og,"../../../content/slice/tools.yaml":Ag}),...Object.assign({"../../../params/slice.yaml":Ng}),...Object.assign({"../../../data/starts/slice_areas.json":Rg,"../../../data/starts/slice_buildable.json":Lg,"../../../data/starts/slice_city_border.json":Ig,"../../../data/starts/slice_historical_zones.json":Pg,"../../../data/starts/slice_landcover.json":qg,"../../../data/starts/slice_site_cells.json":Dg})},X1=Object.freeze(Object.fromEntries(Object.entries(Q1).map(([e,t])=>[e.startsWith(al)?e.slice(al.length):e,t])));function Ca(e){const t=X1[e];if(t===void 0)throw new Error(`the bundle has no ${e}`);return t}const ew=()=>r4(Ca,Z1,J1);Object.values(ru);const Oa=(e,t)=>{const{width:n,height:r}=e.grid;return[t-n,t-1,t+1,t+n].filter(s=>s>=0&&s<n*r&&(s%n===t%n||Math.floor(s/n)===Math.floor(t/n)))};function ho(e,t){const{works:n}=e.slice.params,r=e.slice.startNetwork,s=new Map,o=new Map,i=new Map,a=new Map;let c=e.state,l=0;const d=n?Vp(c,n,t,(p,g)=>{c=p;const w=p.nextOrderId;$d(p,g,e.steps);for(let _=w;_<p.nextOrderId;_++)a.set(_,l);l++},e.slice.tick.landcover,r):{ok:!1,error:"no works params"};if(!d.ok&&t.length)return{...ho(e,t.slice(0,l)),result:d,invalid:l};for(const p of c.worksOrders){if(!J(p)||!p.path)continue;const g=a.get(p.id);for(const{cell:w}of p.path)i.set(w,g===void 0?{source:"unfinished",order:p.id,paused:p.paused}:{source:"queued",queueIndex:g})}for(const p of r.routes)if(p.kind==="road")for(const g of p.cells)i.set(g,{source:"built"});for(const p of c.roads)i.set(p,{source:"built"});if(!d.ok||!n||!c.worksOrders.some(p=>J(p)&&(p.path||p.placement)))return{result:d,feedback:s,live:o,roads:i};const u=Nd(c,{params:e.slice.params,works:n,network:r}),h=p=>[p%c.grid.width,Math.floor(p/c.grid.width)];for(const p of c.worksOrders){const g=a.get(p.id);if(!J(p)||!p.path&&!p.placement)continue;let w=p.unitsDone,_=0;for(;p.path&&_<p.path.length&&w>=p.path[_].units;)w-=p.path[_++].units;const $=p.path?.slice(_),b=p.placement,k=$?.[0];if(!b&&!k)continue;const S=b?.cell??k.cell,y=Oa(c,S).filter(N=>{const F=i.get(N);return F&&F.order!==p.id&&(b||g===void 0||(F.queueIndex??-1)<g)}),v=y.find(N=>i.get(N)?.source==="built"),M=b?.attach??(k?.upgrade?S:v??y[0]??S),E=b||k?.upgrade||M!==S?i.get(M):void 0,C=b?{...p,placement:{...b}}:p,j=u.usable(C)>0,L=C.placement?.attach??M,I=j?k?.upgrade?"upgrade":b&&i.get(L)?.source!=="built"?"frontage":"road":"waiting",O={kind:b?"structure":"road",start:h(S),attach:h(M),access:I,...E??{source:"missing"},...$?{path:$.map(N=>h(N.cell)),bridges:$.filter(N=>N.bridge).map(N=>h(N.cell)),upgrades:$.filter(N=>N.upgrade).map(N=>h(N.cell))}:{},...i.get(L)?.source==="built"?{effective:h(L)}:{}};if(b&&!E&&v===void 0&&y.length){const N=i.get(y[0]);O.alternative=h(y[0]),N.order!==void 0&&(O.order=N.order),N.paused!==void 0&&(O.paused=N.paused),N.queueIndex!==void 0&&(O.queueIndex=N.queueIndex)}if(g===void 0)o.set(p.id,O);else{const N=s.get(g)??[];N.push(O),s.set(g,N)}}return{result:d,feedback:s,live:o,roads:i}}const cl=new WeakMap;function An(e){const t=cl.get(e.queue);if(t?.state===e.state)return t.value;const n=ho(e,e.queue);return cl.set(e.queue,{state:e.state,value:n}),n}const P3=e=>An(e).feedback,tw=e=>An(e).live,Aa=e=>An(e).result;function nw(e,[t,n]){const{width:r,height:s}=e.state.grid;if(t<0||n<0||t>=r||n>=s)return;const o=An(e).roads.get(n*r+t);return o&&{...o}}function Na(e,[t,n]){return[[t,n-1],[t+1,n],[t,n+1],[t-1,n]].filter(s=>nw(e,s))}function q3(e,t){const n=Aa(e);if(!n.ok)return n;const{result:r,feedback:s}=ho(e,[...e.queue,...t]);return r.ok?{ok:!0,orders:r.orders.slice(n.orders.length),placements:t.flatMap((o,i)=>s.get(e.queue.length+i)??[])}:r}function D3(e,[t,n]){const r=e.state.grid.width,{roads:s}=An(e),o=Oa(e.state,n*r+t).find(i=>s.has(i));return o===void 0?{attach:[t,n],source:"missing"}:{attach:[o%r,Math.floor(o/r)],source:s.get(o).source}}function F3(e,t){const n={lost:[]};if(e.queue[t]?.type!=="build_road")return n;const r=An(e),s=ho(e,e.queue.filter((c,l)=>l!==t));if(s.invalid!==void 0){const c=s.invalid<t?s.invalid:s.invalid+1;(r.invalid===void 0||c<r.invalid)&&(n.invalid=c)}const o=e.state.grid.width,i=new Set(r.feedback.get(t)?.flatMap(c=>c.path?.map(([l,d])=>d*o+l)??[])),a=c=>{if(c.kind!=="structure")return!1;const[l,d]=c.start,u=Oa(e.state,d*o+l);return u.some(h=>i.has(h))&&!u.some(h=>s.roads.has(h)||s.invalid!==void 0&&r.roads.has(h)&&!i.has(h))};for(const[c,l]of r.feedback)l.some(a)&&n.lost.push(c);for(const[c,l]of r.live)a(l)&&(n.lostLive??=[]).push(c);return n}const ll=new WeakMap;function dl(e,t,n){let r=ll.get(e);r||(r=new Map,ll.set(e,r));let s=r.get(t);return s||(s=n(),r.set(t,s)),s}function rw(e,t){const{width:n,height:r}=e.grid,s=new Uint8ClampedArray(n*r*4),o=Fe(e,t);for(const[i,a]of o.zoneAt){const c=Er[a.use]??[255,255,255,180],l=o.works.get(i),d=a.protected?210:o.served.has(i)?215:l?l.stage==="planned"?120:120+Math.round(80*l.workDone/Math.max(1,l.workTotal)):70;s.set([c[0],c[1],c[2],d],i*4)}return s}function ul(e,t,n,r){const s=new Map(e.zones.map(a=>[a.id,a.runs]));let o=e.nextZoneId;for(const a of t)a.type==="create_zone"&&s.set(o++,a.runs);const i=r.flatMap(a=>a.path?.map(c=>Te(...c,e.grid))??[]);for(const a of n)if(a.type==="create_zone")i.push(...q(a.runs,e.grid)),t.includes(a)||s.set(o++,a.runs);else if(a.type==="place_structure")i.push(Te(...a.cell,e.grid));else if(a.type==="commit_works"){const c=a.cells??s.get(a.zone);c&&i.push(...q(c,e.grid))}else if(a.type==="cancel_works")if(a.cells)i.push(...q(a.cells,e.grid));else{const c=e.worksOrders.find(l=>l.id===a.order);c?.placement&&i.push(c.placement.cell)}else if(a.type==="remove_zone"){const c=s.get(a.zone);c&&i.push(...q(c,e.grid))}return[...new Set(i)]}function sw(e,t,n,r){const s="#152937",o="#fff9d9",i=p=>!r||r.has(Te(...p,e.grid));function a(p,g,w,_=o){n(p,g,w+.08,s),n(p,g,w,_)}function c([p,g],w,_){const $=[[p-w,g-w],[p+w,g-w],[p+w,g+w],[p-w,g+w]];$.forEach((b,k)=>a(b,$[(k+1)%4],.07,_))}const l=p=>Mt(...p),d=p=>Ms(p,e.grid);for(const p of t.stripped)if(i(d(p))){const[g,w]=l(d(p));a([g-.23,w],[g+.23,w],.09)}for(const p of t.placements){for(const g of p.bridges??[])if(i(g)){const[w,_]=l(g);for(const $ of[-.32,.32])a([w-.35,_+$],[w+.35,_+$],.08,"#ffdb63")}for(const g of p.upgrades??[])if(i(g)){const[w,_]=l(g);a([w-.35,_+.35],[w+.35,_-.35],.11,"#ff97ee")}}const u=new Set(t.points.map(p=>Te(...p,e.grid)));for(const p of t.path)i(p)&&!u.has(Te(...p,e.grid))&&c(l(p),.14,o);for(const p of t.points)i(p)&&c(l(p),.29,o);function h(p,g,w){if(!i(p)&&!i(g))return;const _=l(p),$=l(g);(_[0]!==$[0]||_[1]!==$[1])&&(a(_,$,.13,w),c($,.18,w))}t.suggestion&&h(t.suggestion.start,t.suggestion.attach,"#8affbc");for(const p of t.placements){const g=p.source==="built"?"#8affbc":"#ffce53";if(h(p.start,p.attach,g),p.kind!=="road"||!i(p.start))continue;const[w,_]=l(p.start),$=p.path?.[1];if(!$){c([w,_],.16,g);continue}const b=$[0]-p.start[0],k=$[1]-p.start[1];for(const S of[-.22,.22])a([w+k*S,_-b*S],[w+.38*b,_+.38*k],.1,g)}if(!t.placements.length&&t.attach&&t.points[0]&&h(t.points[0],t.attach,"#ff8574"),t.hoverPath.length){const p=t.hoverPath.at(-1);for(const g of Vs(e,t.hoverPath))if(i(d(g))){const[w,_]=l(d(g));a([w-.12,_],[w+.12,_],.17,"#afabff")}i(p)&&c(l(p),.4,"#afabff")}if(t.blocker!==void 0&&i(d(t.blocker))){const[p,g]=l(d(t.blocker));c([p,g],.46,"#ff4b29");for(const w of[-.33,.33])a([p-w,g-.33],[p+w,g+.33],.14,"#ff4b29")}}function ow(e,t,n){const r=e.state,s=Fe(r,t),o=B0(r,t),i=new Map;for(const k of o.keys()){const S=s.zoneAt.get(k);S&&i.set(k,S.use)}const a=[],c=r.structures.map(k=>({cell:k.cell,kind:k.kind,built:!0})),l=new Set(r.roads);for(const k of r.worksOrders)if(J(k)){if(k.path)for(const S of k.path)l.has(S.cell)||a.push({cell:S.cell,bridge:S.bridge});k.placement&&c.push({cell:k.placement.cell,kind:k.placement.kind,built:!1})}const d=n.plan,u=d?.kind==="actions"?d.preview.placements??[]:[],h=n.review?.path.length?Vs(r,n.review.path):[],p=d?.kind==="actions"?ul(r,e.queue,d.actions,u):n.review?h:n.previewCells??[],g=n.review&&d?.kind==="actions"?new Set(p):null,w=n.review||n.suggestion?{...n.review??{points:[],path:[],hoverPath:[]},suggestion:n.suggestion,placements:n.review?u:[],stripped:g?h.filter(k=>!g.has(k)):[],blocker:d?.kind==="refused"?d.blocker:void 0}:null,_=n.layer==="plan_1984"||n.guide?n.historical??null:null,$=n.guide&&!_?(t.tick.precedents??[]).flatMap(k=>[...k.cells]):null,b=r.zones.filter(k=>k.protected).map(k=>{const S=q(k.runs,r.grid);let y=0,v=0;for(const C of S){const[j,L]=Mt(...Ms(C,r.grid));y+=j,v+=L}const[M,E]=S.length?[y/S.length,v/S.length]:Mt(0,0);return{name:At(r,t,k.id),x:M,y:E}});return{state:r,overlay:dl(r,n.layer,()=>k0(r,t,n.layer)),zones:dl(r,"#zones",()=>rw(r,t)),planned:r.cellWorks.filter(k=>k.stage==="planned").map(k=>k.cell),roads:r.roads,building:a,bridges:new Set(r.roads.filter(k=>t.tick.landcover?Md(t.tick.landcover,k):!qu(t,k))),structures:c,queued:ul(r,e.queue,e.queue,e.queue.some(k=>k.type==="build_road")?[...P3(e).values()].flat():[]),review:w,preview:d&&d.kind!=="none"?{cells:p,ok:d.kind!=="refused"}:null,guide:$,historical:_?.zones??null,historicalRoads:_?.roads??null,selected:n.selected,tutorial:n.tutorial??null,floor:o,floorUse:i,zoneLabels:b,villages:U0(r)}}class iw{constructor(t){this.handlers=t}enabled=!1;frame=Symbol();press=null;setMode(t){this.enabled!==t&&(this.invalidate(),this.enabled=t)}invalidate(){this.frame=Symbol(),this.press=null,this.enabled&&this.handlers.interrupt?.()}begin(t,n){return this.enabled?(t.button||t.isPrimary===!1||!n?this.invalidate():this.press={cell:n,x:t.clientX,y:t.clientY,pointerType:t.pointerType},!t.button):!1}move(t){const n=this.press;if(!n)return;const r=s=>Math.hypot(s.clientX-n.x,s.clientY-n.y)>=4;(r(t)||t.getCoalescedEvents?.().some(r))&&this.invalidate()}finish(t,n){this.move(t);const r=this.press;if(this.press=null,!!r){if(t.button||t.isPrimary===!1||t.pointerType!==r.pointerType||!n||r.cell.x!==n.x||r.cell.y!==n.y)return this.invalidate();this.handlers.point?.(n,{x:t.clientX,y:t.clientY,time:t.timeStamp,frame:this.frame,pointerType:t.pointerType})}}}function aw(e,t,n){const r=new Uint8ClampedArray(e*t*4),s=(o,i)=>n[o*4]===n[i*4]&&n[o*4+1]===n[i*4+1]&&n[o*4+2]===n[i*4+2];for(let o=0;o<e*t;o++){if(n[o*4+3]===0)continue;const i=o%e;[i>0?o-1:-1,i<e-1?o+1:-1,o-e,o+e].some(c=>c<0||c>=e*t||n[c*4+3]===0||!s(o,c))&&r.set([92,31,36,190],o*4)}return Qt(e,t,r)}const Qt=(e,t,n)=>{const r=document.createElement("canvas");return r.width=e,r.height=t,r.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(n),e,t),0,0),r};async function cw(e,t){try{const n=await(await fetch("/grid/meta.json")).json();if(n.width!==e||n.height!==t)return null;const r=await fetch("/grid/grid.bin");if(!r.ok)return null;const s=await r.arrayBuffer(),o=e*t,i=new Int16Array(s,0,o),a=new Uint8Array(s,2*o,o),c=new Uint8ClampedArray(o*4);for(let l=0;l<o;l++){const d=l%e,u=i[l+(d<e-1?1:0)]-i[l-(d>0?1:0)],h=Math.max(.6,Math.min(1.3,1-u/160)),p=Math.min(1,Math.max(0,i[l]/400)),g=a[l]?[44,78,104]:[(120+60*p)*h,(140+20*p)*h,(100+10*p)*h];c.set([...g,255],l*4)}return Qt(e,t,c)}catch{return null}}function lw(e){const{width:t,height:n}=e.grid,r=new Uint8Array(t*n);for(const o of e.areas)for(const i of o.cells)r[i]=o.id;const s=new Uint8ClampedArray(t*n*4);for(let o=0;o<t*n;o++){const a=o%t<t-1?r[o+1]:r[o],c=o+t<t*n?r[o+t]:r[o];(r[o]!==a||r[o]!==c)&&(r[o]||a||c)&&s.set([168,50,45,170],o*4)}return Qt(t,n,s)}function dw(e){const{width:t,height:n}=e.grid,r=new Set;for(const i of e.areas)if(i.access==="playable")for(const a of i.cells)r.add(a);const s=new Set;for(const i of r)for(const a of[i-1,i+1,i-t,i+t])a>=0&&a<t*n&&!r.has(a)&&s.add(a);const o=new Uint8ClampedArray(t*n*4);for(let i=0;i<t*n;i++){if(r.has(i))continue;const a=s.has(i)?78:132;o.set([31,26,21,a],i*4)}return Qt(t,n,o)}function uw(e){const{width:t,height:n}=e.grid,r=new Set;for(const o of e.areas)if(o.access==="playable")for(const i of o.cells)r.add(i);const s=new Uint8ClampedArray(t*n*4);for(const o of r){const i=o%t,a=d=>d<0||d>=t*n||!r.has(d),c=i>0?o-1:-1,l=i<t-1?o+1:-1;(a(o-t)||a(o+t)||a(c)||a(l))&&s.set([92,31,36,235],o*4)}return Qt(t,n,s)}function qn(e,t){let n=e*374761393+t*668265263|0;return n=Math.imul(n^n>>>13,1274126177),((n^n>>>16)>>>0)/4294967296}const fw={industrial:"#8f6ab0",commercial:"#4f79b8",residential:"#d8c49a"},fl=14;function hw([e,t],{scale:n,ox:r,oy:s},o){return[(e*o-r)/n,(t*o-s)/n]}function Br(e,t){return Mt(...Ms(e,t))}class pw{constructor(t,n,r,s,o){this.canvas=t,this.slice=n,this.border=s,this.h=o,this.points=new iw(o),this.ctx=t.getContext("2d"),this.lines=lw(r),this.shadow=dw(r),this.playableEdge=uw(r);const i=n.tick.landcover;if(i)for(let a=0;a<i.classOf.length;a++){const c=Ae(i,a);c==="lowland_farm"?this.farms.add(a):c!==void 0&&!Gi(i,a)&&this.nonFormable.set(a,c==="village"?"village":c==="hill"?"hill":"other")}cw(r.grid.width,r.grid.height).then(a=>{this.ground=a,this.request()}),this.resize(),this.fitPlayable(r),addEventListener("resize",()=>{this.resize(),this.request()}),this.bind()}ctx;view={scale:1,ox:0,oy:0};active=!0;dpr=devicePixelRatio;ground=null;lines;shadow;playableEdge;farms=new Set;nonFormable=new Map;overlay=null;zones=null;zoneEdges=null;scene=null;pending=!1;ghost=null;drawMode=!1;zoneMode=!1;points;down=null;from=null;pan=null;last=null;pointerId=null;setScene(t){const{width:n,height:r}=t.state.grid;t.overlay!==this.scene?.overlay&&(this.overlay=t.overlay?Qt(n,r,t.overlay):null),t.zones!==this.scene?.zones&&(this.zones=Qt(n,r,t.zones),this.zoneEdges=aw(n,r,t.zones)),this.scene=t,this.request()}setDrawMode(t){this.drawMode=t,this.canvas.classList.toggle("drawing",t)}setPointMode(t){this.points.setMode(t)}setGhost(t){this.ghost=t,this.request()}setZoneMode(t){this.zoneMode=t,this.request()}get cellPx(){return this.view.scale/devicePixelRatio}setActive(t){this.active!==t&&(this.active=t,t?this.request():(this.ghost=null,this.cancelDrag()))}resize(){this.points.invalidate();const{width:t,height:n}=this.canvas,r=devicePixelRatio/this.dpr;this.dpr=devicePixelRatio,this.canvas.width=innerWidth*this.dpr,this.canvas.height=innerHeight*this.dpr,this.view.scale*=r,this.view.ox=this.canvas.width/2+(this.view.ox-t/2)*r,this.view.oy=this.canvas.height/2+(this.view.oy-n/2)*r}fitBox([t,n,r,s],o=.9){this.points.invalidate();const i=this.canvas.width,a=this.canvas.height;this.view.scale=Math.max(.001,Math.min(i/(r-t+1),a/(s-n+1))*o),this.view.ox=(i-(r-t+1)*this.view.scale)/2-t*this.view.scale,this.view.oy=(a-(s-n+1)*this.view.scale)/2-n*this.view.scale,this.request()}fitPlayable(t=this.scene?.state){t&&this.fitBox(O0(t))}fitAll(t=this.scene?.state){t&&this.fitBox(Ru(t))}focusArea(t){const n=this.scene?.state,r=n?A0(n,t):void 0;r&&this.fitBox(r,.78)}zoomBy(t){this.points.invalidate();const n=this.canvas.width/2,r=this.canvas.height/2,s=Math.min(90*devicePixelRatio,Math.max(.5,this.view.scale*t));this.view.ox=n-(n-this.view.ox)*s/this.view.scale,this.view.oy=r-(r-this.view.oy)*s/this.view.scale,this.view.scale=s,this.request()}ensureBuildView(){const t=this.scene?.state;t&&this.cellPx<9&&(this.fitPlayable(t),this.panBy(Math.min(140,innerWidth*.14),0))}panBy(t,n){this.points.invalidate(),this.view.ox+=t*devicePixelRatio,this.view.oy+=n*devicePixelRatio,this.request()}centerOn(t,n=innerWidth*.66,r=innerHeight*.58,s=10){if(!t.length)return;this.points.invalidate();let o=0,i=0;for(const a of t){const[c,l]=Mt(...a);o+=c,i+=l}this.cellPx<s&&(this.view.scale=s*devicePixelRatio),this.view.ox=n*devicePixelRatio-o/t.length*this.view.scale,this.view.oy=r*devicePixelRatio-i/t.length*this.view.scale,this.request()}request(){!this.active||this.pending||(this.pending=!0,requestAnimationFrame(()=>{this.pending=!1,this.active&&this.draw()}))}draw(){const t=this.scene;if(!t)return;const{ctx:n,view:r}=this,{width:s,height:o}=t.state.grid,i=devicePixelRatio/r.scale;n.setTransform(1,0,0,1,0,0),n.fillStyle="#cfc3a5",n.fillRect(0,0,this.canvas.width,this.canvas.height),n.setTransform(r.scale,0,0,r.scale,r.ox,r.oy),n.imageSmoothingEnabled=!1,this.ground?n.drawImage(this.ground,0,0):(n.fillStyle="#b9ae90",n.fillRect(0,0,s,o)),n.drawImage(this.lines,0,0),this.zones&&n.drawImage(this.zones,0,0),this.overlay&&n.drawImage(this.overlay,0,0),this.zoneEdges&&this.cellPx>=2&&n.drawImage(this.zoneEdges,0,0),this.drawFarms(),this.drawNonFormable(),n.drawImage(this.shadow,0,0),n.drawImage(this.playableEdge,0,0),this.drawCityBorder(),this.drawAreaLabels(t),this.drawMode&&this.drawBuildGrid(t);const a=l=>Ms(l,t.state.grid);if(this.cellPx>=5){n.strokeStyle="rgba(20,30,60,.7)",n.lineWidth=Math.max(i,.06),n.beginPath();for(const l of t.planned){const[d,u]=a(l);n.moveTo(d,u+1),n.lineTo(d+1,u),n.moveTo(d,u+.5),n.lineTo(d+.5,u),n.moveTo(d+.5,u+1),n.lineTo(d+1,u+.5)}n.stroke()}this.cellPx>=fl&&this.drawCore(t),this.drawRoutes(t.state.grid),this.drawRoads(t),this.drawStructures(t),this.drawSites(t),this.drawZoneLabels(t);const c=(l,d,u)=>{n.save(),n.strokeStyle=d,n.lineWidth=Math.max(i*1.5,.08),n.setLineDash(u.map(h=>h*i));for(const h of l){const[p,g]=a(h);n.strokeRect(p+.08,g+.08,.84,.84)}n.restore()};if(t.guide){n.fillStyle="rgba(255,120,220,.25)";for(const l of t.guide){const[d,u]=a(l);n.fillRect(d,u,1,1)}}if(t.historical&&this.drawHistorical(t,t.historical,t.historicalRoads),c(t.queued,"rgba(120,230,255,.95)",[4,3]),t.preview){n.fillStyle=t.preview.ok?"rgba(120,230,255,.55)":"rgba(255,90,80,.55)";for(const l of t.preview.cells){const[d,u]=a(l);n.fillRect(d,u,1,1)}if(!t.preview.ok){n.save(),n.strokeStyle="rgba(92,20,20,.9)",n.lineWidth=Math.max(1.5*i,.07),n.setLineDash([]),n.beginPath();for(const l of t.preview.cells){const[d,u]=a(l);n.moveTo(d+.2,u+.2),n.lineTo(d+.8,u+.8),n.moveTo(d+.8,u+.2),n.lineTo(d+.2,u+.8)}n.stroke(),n.restore()}}if(t.selected&&(n.setLineDash([]),n.strokeStyle="#f3ecd8",n.lineWidth=Math.max(4*i,.18),n.strokeRect(t.selected.x,t.selected.y,1,1),n.strokeStyle="#5c1f24",n.lineWidth=Math.max(2*i,.08),n.strokeRect(t.selected.x,t.selected.y,1,1)),this.ghost){const l=this.ghost,[d,u]=a(l.cell);if(n.save(),n.fillStyle=l.ok?"rgba(120,200,120,.42)":"rgba(220,70,60,.42)",n.fillRect(d,u,1,1),n.strokeStyle=l.ok?"#2f5d34":"#8f2622",n.lineWidth=Math.max(3*i,.1),n.setLineDash([3*i,2*i]),n.strokeRect(d+.06,u+.06,.88,.88),l.attach){n.setLineDash([]),n.lineWidth=Math.max(3*i,.1);const[h,p]=Mt(...l.attach);n.beginPath(),n.moveTo(...Mt(d,u)),n.lineTo(h,p),n.stroke(),n.fillStyle=l.ok?"#2f5d34":"#8f2622",n.fillRect(h-.28,p-.28,.56,.56)}n.restore()}if(t.tutorial){n.save(),n.setLineDash([4*i,2.5*i]),n.strokeStyle="#e2c07a",n.lineWidth=Math.max(4*i,.2);for(const d of t.tutorial.cells){const[u,h]=a(d);n.strokeRect(u+.06,h+.06,.88,.88)}n.setLineDash([]),n.fillStyle="rgba(226,192,122,.18)";for(const d of t.tutorial.cells){const[u,h]=a(d);n.fillRect(u,h,1,1)}const l=t.tutorial.cells[0];if(l!==void 0){const[d,u]=a(l);n.font=`bold ${11*i}px "Courier New", Courier, ui-monospace, SimHei, "Heiti SC", "Microsoft YaHei", sans-serif`,n.textAlign="center",n.lineWidth=3.5*i,n.strokeStyle="rgba(243,236,216,.95)",n.lineJoin="round",n.strokeText(t.tutorial.label,d+1,u+1.5),n.fillStyle="#5c1f24",n.fillText(t.tutorial.label,d+1,u+1.5)}n.restore()}t.review&&(n.save(),n.setLineDash([]),n.lineCap="round",sw(t.state,t.review,(l,d,u,h)=>{n.strokeStyle=h,n.lineWidth=Math.max(u,i*(u>=.15?2:1)),n.beginPath(),n.moveTo(...l),n.lineTo(...d),n.stroke()}),n.restore())}drawFarms(){if(!this.farms.size)return;const{ctx:t}=this,n=this.scene?.state.grid.width??1,r=devicePixelRatio/this.view.scale;t.save(),t.fillStyle=this.drawMode?"rgba(232,190,80,.42)":"rgba(232,190,80,.18)";for(const s of this.farms)t.fillRect(s%n,Math.floor(s/n),1,1);if(this.drawMode){t.strokeStyle="rgba(120,80,20,.55)",t.lineWidth=Math.max(r,.025),t.beginPath();for(const s of this.farms){const o=s%n,i=Math.floor(s/n);t.moveTo(o+.12,i+.88),t.lineTo(o+.88,i+.12),t.moveTo(o+.5,i+.95),t.lineTo(o+.95,i+.5)}t.stroke()}t.restore()}drawNonFormable(){if(!this.zoneMode||!this.nonFormable.size)return;const{ctx:t}=this,n=this.scene?.state.grid.width??1,r=devicePixelRatio/this.view.scale;t.save(),t.fillStyle="rgba(224,206,166,.58)";for(const[s,o]of this.nonFormable)o==="village"&&t.fillRect(s%n,Math.floor(s/n),1,1);t.strokeStyle="rgba(166,34,30,.72)",t.lineWidth=Math.max(r*1.1,.035),t.beginPath();for(const s of this.nonFormable.keys()){const o=s%n,i=Math.floor(s/n);t.moveTo(o+.1,i+.9),t.lineTo(o+.9,i+.1),t.moveTo(o+.5,i+.95),t.lineTo(o+.95,i+.5)}t.stroke(),t.restore()}drawHistorical(t,n,r){const{ctx:s}=this,o=t.state.grid.width,i=devicePixelRatio/this.view.scale,a=new Set;for(const c of t.state.areas)if(c.access==="playable")for(const l of c.cells)a.add(l);s.save(),s.lineJoin="round";for(const c of n){if(c.stage==="reference"){const d=W4[c.use]??[140,120,100];s.fillStyle=`rgba(${d[0]},${d[1]},${d[2]},.4)`;for(const u of c.cells)a.has(u)&&s.fillRect(u%o,Math.floor(u/o),1,1);s.strokeStyle=`rgba(${d[0]*.6|0},${d[1]*.6|0},${d[2]*.6|0},.85)`,s.lineWidth=Math.max(i,.05),s.beginPath();for(const u of c.cells){if(!a.has(u))continue;const h=u%o,p=Math.floor(u/o);c.use==="park"?(s.moveTo(h+.5,p+.2),s.lineTo(h+.5,p+.8),s.moveTo(h+.2,p+.5),s.lineTo(h+.8,p+.5)):c.use==="yard"?(s.moveTo(h+.15,p+.85),s.lineTo(h+.85,p+.15)):s.rect(h+.2,p+.2,.6,.6)}s.stroke();continue}const l=Er[c.use]??[140,120,100,180];s.fillStyle=`rgba(${l[0]},${l[1]},${l[2]},${c.stage==="works"?.35:.45})`;for(const d of c.cells)a.has(d)&&s.fillRect(d%o,Math.floor(d/o),1,1);s.strokeStyle=c.stage==="works"?"rgba(92,31,36,.9)":"rgba(36,71,107,.85)",s.lineWidth=Math.max(i,.06),s.setLineDash(c.stage==="works"?[2*i,1.5*i]:[4*i,2*i]),s.beginPath();for(const d of c.cells){if(!a.has(d))continue;const u=d%o,h=Math.floor(d/o);s.rect(u+.08,h+.08,.84,.84),c.stage==="works"&&(s.moveTo(u+.15,h+.85),s.lineTo(u+.85,h+.15))}s.stroke(),s.setLineDash([])}if(r)for(const c of r){const l=c.class==="avenue"?"#24476b":c.class==="street"?"#4a6f8f":c.class==="rail"?"#2b1d17":"#7a8b70";s.strokeStyle=l,s.lineWidth=Math.max(c.class==="avenue"?.2:c.class==="rail"?.16:.12,i*1.2),s.setLineDash(c.class==="track"?[3*i,2*i]:c.class==="rail"?[5*i,2*i]:[]),s.beginPath(),c.points.forEach(([d,u],h)=>{h===0?s.moveTo(d,u):s.lineTo(d,u)}),s.stroke()}s.setLineDash([]);for(const c of n)if(this.cellPx>=8&&!this.drawMode){const[l,d]=c.label;this.drawBiLabel(c.name,l+.4,d+.3,i,{size:10,fill:"#5c1f24",stroke:"rgba(243,236,216,.95)",align:"left"})}s.restore()}drawBiLabel(t,n,r,s,o){const{ctx:i}=this,a='"Courier New", Courier, ui-monospace, SimHei, "Heiti SC", "Microsoft YaHei", sans-serif';if(i.save(),i.textAlign=o.align??"center",i.textBaseline="middle",i.lineJoin="round",i.globalAlpha=o.alpha??1,i.strokeStyle=o.stroke,i.fillStyle=o.fill,i.font=`bold ${o.size*s}px ${a}`,i.lineWidth=3.5*s,i.strokeText(t.zh,n,r),i.fillText(t.zh,n,r),t.en&&t.en!==t.zh){const c=o.size*.76,l=o.size*.98*s;i.font=`${c*s}px ${a}`,i.lineWidth=2.8*s,i.strokeText(t.en,n,r+l),i.fillText(t.en,n,r+l)}i.restore()}drawCityBorder(){if(!this.border.rings.length)return;const{ctx:t}=this,n=devicePixelRatio/this.view.scale;t.save(),t.lineJoin="round",t.lineCap="round";for(const s of this.border.rings)s.length<4||(t.beginPath(),s.forEach(([o,i],a)=>{a===0?t.moveTo(o,i):t.lineTo(o,i)}),t.closePath(),t.setLineDash([]),t.lineWidth=Math.max(3.4*n,.18),t.strokeStyle="rgba(243,236,216,.72)",t.stroke(),t.setLineDash([7*n,4*n]),t.lineWidth=Math.max(1.7*n,.09),t.strokeStyle="rgba(36,71,107,.9)",t.stroke());const r=this.border.rings[0];if(r&&this.cellPx>=3){const s=r.reduce((i,a)=>a[1]<i[1]?a:i,r[0]),o="深圳市界 Shenzhen city limit";t.setLineDash([]),t.font=`italic ${10*n}px "Courier New", Courier, ui-monospace, SimHei, "Heiti SC", "Microsoft YaHei", sans-serif`,t.textAlign="center",t.lineWidth=3*n,t.strokeStyle="rgba(243,236,216,.9)",t.lineJoin="round",t.strokeText(o,s[0],s[1]-.8),t.fillStyle="rgba(36,71,107,.9)",t.fillText(o,s[0],s[1]-.8)}t.restore()}drawAreaLabels(t){const{ctx:n}=this,r=devicePixelRatio/this.view.scale;if(this.cellPx<2.2)return;const s={1:[2,-1],2:[0,2],3:[-3,-1],4:[3,0],5:[-2,-2],6:[4,-1],7:[-2,2],8:[0,0],9:[0,0]};n.save(),n.textAlign="center",n.textBaseline="middle";for(const o of t.state.areas){if(!o.cells.length)continue;let i=0,a=0;for(const h of o.cells)i+=h%t.state.grid.width,a+=Math.floor(h/t.state.grid.width);const c=i/o.cells.length+(s[o.id]?.[0]??0),l=a/o.cells.length+(s[o.id]?.[1]??0),d=o.access==="playable",u=ii[o.id]??o.name??{zh:`片区 ${o.id}`,en:`Area ${o.id}`};this.drawBiLabel(u,c,l,r,{size:d?11.5:9.5,fill:d?"#2b1d17":"#f0e3c4",stroke:d?"rgba(243,236,216,.92)":"rgba(31,26,21,.85)",align:"center",alpha:d?1:.72})}n.restore()}drawZoneLabels(t){if(this.cellPx<3||this.drawMode)return;const n=devicePixelRatio/this.view.scale;for(const r of t.zoneLabels)this.drawBiLabel(r.name,r.x,r.y,n,{size:10,fill:"#173d1b",stroke:"rgba(243,236,216,.95)",align:"center"})}drawBuildGrid(t){if(this.cellPx<4)return;const{ctx:n}=this,r=devicePixelRatio/this.view.scale;n.save(),n.beginPath();for(const s of t.state.areas)if(s.access==="playable")for(const o of s.cells){const i=o%t.state.grid.width,a=Math.floor(o/t.state.grid.width);n.moveTo(i,a),n.lineTo(i+1,a),n.moveTo(i,a),n.lineTo(i,a+1)}n.lineWidth=Math.max(r,.03),n.strokeStyle="rgba(243,236,216,.26)",n.stroke(),n.restore()}drawRoutes(t){const{ctx:n,view:r}=this,s=devicePixelRatio/r.scale;n.save(),n.lineJoin="round";for(const o of this.slice.startNetwork.routes){const i=o.kind==="railway",a=Math.max(.28,2*s);n.beginPath(),o.cells.forEach((c,l)=>{const[d,u]=Br(c,t);l===0?n.moveTo(d,u):n.lineTo(d,u)}),n.setLineDash([]),n.lineWidth=a+s,n.strokeStyle="#312e31",n.stroke(),n.setLineDash(i?[a*2,a]:[a*3,a*.8]),n.lineWidth=a,n.strokeStyle=i?"#c6d9ef":"#eab977",n.stroke()}n.restore()}drawRoads(t){const{ctx:n}=this,r=t.state.grid.width,s=devicePixelRatio/this.view.scale,o=new Set(this.slice.startNetwork.routes.filter(c=>c.kind==="road").flatMap(c=>c.cells)),i=new Set([...t.roads,...o]),a=Math.max(.22,1.8*s);n.save();for(const c of[!0,!1]){const l=c?a*1.35:a;c||(n.fillStyle="#f7edd6");for(const d of t.roads){const[u,h]=Br(d,t.state.grid);c&&(n.fillStyle=t.bridges.has(d)?"#5a4a3a":"#4d3c31"),n.fillRect(u-l,h-l,2*l,2*l),u>.5&&i.has(d-1)&&n.fillRect(u-.5,h-l,.5,2*l),u<r-.5&&i.has(d+1)&&n.fillRect(u,h-l,.5,2*l),i.has(d-r)&&n.fillRect(u-l,h-.5,2*l,.5),i.has(d+r)&&n.fillRect(u-l,h,2*l,.5)}}n.strokeStyle="rgba(77,60,49,.9)",n.lineWidth=Math.max(s,.05),n.setLineDash([3*s,2*s]);for(const c of t.building){const[l,d]=Br(c.cell,t.state.grid);n.strokeRect(l-a,d-a,2*a,2*a),c.bridge&&n.strokeRect(l-.3,d-.3,.6,.6)}n.restore()}drawStructures(t){const{ctx:n}=this,r=devicePixelRatio/this.view.scale,s={power_source:"#ffd83c",power_substation:"#ffd83c",power_station:"#ff963c",water_source:"#50aaff",facility:"#c878ff"};n.save();for(const o of t.structures){const[i,a]=Br(o.cell,t.state.grid),c=Math.max(.7,5*r);n.fillStyle=s[o.kind]??"#fff",o.built?n.fillRect(i-c/2,a-c/2,c,c):(n.strokeStyle=s[o.kind]??"#fff",n.lineWidth=Math.max(r,.05),n.strokeRect(i-c/2,a-c/2,c,c))}n.restore()}drawCore(t){const{ctx:n}=this,r=t.state.grid.width;n.save();for(const[s,o]of t.floor){const i=s%r,a=Math.floor(s/r),c=Math.max(1,Math.round(o*6));n.fillStyle=fw[t.floorUse.get(s)??""]??"#ddd";for(let l=0;l<c;l++){const d=l%3,u=Math.floor(l/3),h=.22+.08*qn(s,l),p=.3+.1*qn(s,l+7);n.fillRect(i+.06+d*.31,a+.08+u*.45,h,p)}n.fillStyle="rgba(40,40,40,.35)",n.fillRect(i,a+.47,1,.04)}for(const s of this.slice.startSites){if(s.layer!=="settlement")continue;const o=t.villages.get(s.area)??0,i=Math.min(8,Math.floor(o*2)),a=[[0,0],[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]].slice(0,1+i);for(const[c,l]of a){const d=s.cell[0]+c,u=s.cell[1]+l,h=u*r+d;n.fillStyle="#57473d",n.fillRect(d,u,1,1),n.fillStyle="#ffc78e";const p=3+Math.floor(qn(h,1)*3);for(let g=0;g<p;g++)n.fillRect(d+.05+qn(h,10+g)*.6,u+.05+qn(h,20+g)*.6,.26,.24)}}n.restore()}drawSites(t){const{ctx:n,view:r}=this,s=devicePixelRatio/r.scale;n.save();for(const o of this.slice.startSites){const[i,a]=Mt(...o.cell),c=Math.max(.9,3*s);n.fillStyle=o.layer==="settlement"?"#ffc78e":o.layer==="landmark"?"#a3e7ff":"#c3df92",o.layer==="settlement"&&this.cellPx>=fl||n.fillRect(i-c/2,a-c/2,c,c),s<=1/20&&this.drawBiLabel(Eu(o),i+.6,a-.1,s,{size:11,fill:"#2b1d17",stroke:"rgba(243,236,216,.92)",align:"left"})}n.restore()}cellAt(t){const n=this.scene?.state;if(!n)return null;const r=hw([t.offsetX,t.offsetY],this.view,devicePixelRatio),s=zl(r,n.grid);return s&&{x:s.x,y:s.y,area:Nu(n,s.index)}}bind(){const t=this.canvas,n=o=>this.active&&this.pointerId===o.pointerId&&this.down!==null&&o.timeStamp>=this.down.time,r=o=>this.pointerId===null?this.active&&!o.buttons:n(o);t.addEventListener("wheel",o=>{if(!this.active)return;this.points.invalidate(),o.preventDefault();const i=Math.exp(-o.deltaY*.0015),a=o.offsetX*devicePixelRatio,c=o.offsetY*devicePixelRatio,l=Math.min(90*devicePixelRatio,Math.max(.5,this.view.scale*i));this.view.ox=a-(a-this.view.ox)*l/this.view.scale,this.view.oy=c-(c-this.view.oy)*l/this.view.scale,this.view.scale=l,this.request()},{passive:!1}),t.addEventListener("contextmenu",o=>{this.active&&o.preventDefault()}),t.addEventListener("pointerdown",o=>{if(!this.active||this.pointerId!==null)return;t.setPointerCapture(o.pointerId);const i=this.cellAt(o),a=this.drawMode&&this.points.begin(o,i);if(this.down={x:o.clientX,y:o.clientY,button:o.button,time:o.timeStamp,point:a},this.pointerId=o.pointerId,!a){if(this.drawMode&&o.button===0&&i){this.from=i,this.last=i,this.h.drag(i,i,!1);return}this.pan={x:o.clientX,y:o.clientY},t.classList.add("dragging")}}),t.addEventListener("pointermove",o=>{if(!r(o))return;this.down?.point&&this.points.move(o);const i=this.cellAt(o);if(this.h.hover(i,{x:o.clientX,y:o.clientY}),this.from&&i&&(i.x!==this.last?.x||i.y!==this.last?.y)){this.last=i,this.h.drag(this.from,i,!1);return}this.pan&&(this.view.ox+=(o.clientX-this.pan.x)*devicePixelRatio,this.view.oy+=(o.clientY-this.pan.y)*devicePixelRatio,this.pan={x:o.clientX,y:o.clientY},this.request())}),t.addEventListener("pointerup",o=>{if(!n(o))return;const i=this.from,a=this.cellAt(o)??this.last,c=this.down;if(this.release(),c?.point)return this.points.finish(o,a);if(i&&a){this.h.drag(i,a,!0);return}c?.button===0&&a&&Math.hypot(o.clientX-c.x,o.clientY-c.y)<4&&this.h.click(a)});const s=o=>{if(!n(o))return;const i=this.down?.point;this.cancelDrag(),i||this.h.cancel?.()};t.addEventListener("pointercancel",s),t.addEventListener("lostpointercapture",o=>{n(o)&&!t.hasPointerCapture(o.pointerId)&&s(o)}),t.addEventListener("pointerleave",o=>{r(o)&&this.h.hover(null,{x:0,y:0})})}isDragging(){return this.pointerId!==null}cancelDrag(){this.points.invalidate(),this.release()}release(){const t=this.pointerId;if(this.pointerId=null,this.from=null,this.pan=null,this.last=null,this.down=null,this.canvas.classList.remove("dragging"),t!==null)try{this.canvas.releasePointerCapture(t)}catch{}}}function mw(e,t,n,r,s,o){const i=(h,p)=>e==="zh"?p:h,a=n?i("Cancel loading","取消加载"):t?i("2D plan","二维规划"):i("3D city","三维城市"),c=s?`<button data-act="jump">${i("Locate","定位")} ${s.join(",")}</button>`:"",l=t?`<span class="zoom"><button data-act="mapZoomOut" aria-label="${i("Zoom out","缩小")}">−</button>
    <button data-act="mapZoomIn" aria-label="${i("Zoom in","放大")}">+</button></span>`:"",d=n?i("Opening city…","正在打开城市…"):r?i("3D unavailable. Continue on the plan or retry.","三维视图不可用。请继续使用规划图或重试。"):t?i("Scenery, buildings and activity are illustrative. Select a cell for records.","地貌、建筑和活动均为示意。点选网格查看记录。"):s?"":i("Select a cell or press V while drawing.","点选网格，或在绘制时按 V。"),u=t?`<div class="street-key">
    <span>${i("Built","已建")}</span><span>${i("In progress","在建")}</span><span>${i("Queued","待提交")}</span></div>
    <div class="city-note">${i("Right-drag to pan · Scroll to zoom","右键拖动平移 · 滚轮缩放")}</div>
    <div class="city-note credit">${i("Relief: modern heights, low hills raised","地形：现代高程，低丘已夸张")}. Produced using Copernicus WorldDEM-30 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.</div>`:"";return`<div class="viewbar">
    <button data-act="switchView" aria-keyshortcuts="V" ${!t&&!s&&!n?"disabled":""}>${a} · V</button>${c}${l}</div>
    ${d?`<div role="status" class="${r?"err":"city-note"}">${d}</div>`:""}
    ${o===null?u:""}
    ${o===null?"":`<section class="city-draft"><header><b>${i("Draft on hold","草案已暂停")}</b>
      <div><button class="go" data-act="finishDraft">${i("Finish","完成")}</button>
      <button data-act="cancelDraft">${i("Cancel","取消")} · Esc</button></div></header>${o}</section>`}`}const gw=["select","road","zone","service","erase","power","station","facility"],Ra=["road","zone","service","erase","power","station","facility"],oe=(e,t)=>t===void 0?{kind:"refused",what:e}:{kind:"refused",what:e,detail:t},zt=(e,[t,n])=>n*e.grid.width+t,hl=(e,[t,n])=>t>=0&&n>=0&&t<e.grid.width&&n<e.grid.height,bs=(e,t,n)=>e.some(([r,s,o])=>r===n&&t>=s&&t<=o);function ww(e){let t=0;for(const n of e.state.pendingCards){const r=e.answers[n.id];if(r===void 0)continue;const s=e.slice.tick.events.find(i=>i.id===n.card);if(!s)continue;const o=e.slice.params.events[s.id]??{};for(const i of s.onAnswer)i.option!==void 0&&i.option!==r||(i.kind==="cost"?t+=o.cost??0:i.kind==="sweep"?t+=e.slice.params.sweep.cash_cost:i.kind==="commit_choice"&&e.slice.tick.fiscal?.projects.some(a=>a.id===r)&&(t+=e.slice.params.projects[r]?.budget??0))}return t}function La(e){const t=e.queue.length?Aa(e):void 0,n=t?.ok?t.orders.reduce((s,o)=>s+o.budget+o.compensation,0):0,r=e.queue.reduce((s,o)=>s+(o.type==="repay_loans"?o.amount:o.type==="commit_project"&&o.area!==void 0?Ou(e.slice,o.template,0,Cu(e.state,e.slice,o.area)).yuan:0),0);return n+r+ww(e)}function B3(e,t,n,r){return{area:t,cells:n||e.reduce((s,o)=>s+o.cells,0),orders:e.length,bridges:e.reduce((s,o)=>s+o.bridges,0),units:e.reduce((s,o)=>s+o.units,0),budget:e.reduce((s,o)=>s+o.budget,0),forexUsd:e.reduce((s,o)=>s+o.forexUsd,0),crewPerMonth:e.reduce((s,o)=>s+o.crewPerMonth,0),months:e.reduce((s,o)=>Math.max(s,o.months),0),compensation:e.reduce((s,o)=>s+o.compensation,0),byClass:e.reduce((s,o)=>{for(const[i,a]of Object.entries(o.byClass??{}))s[i]=(s[i]??0)+a;return s},{}),...r?{note:r}:{}}}function xt(e,t,n,r=0,s){const o=q3(e,t);if(!o.ok)return o.code!==void 0?{kind:"refused",what:ia(e.state,o.code,o.meta),...o.meta?.cell!==void 0?{blocker:o.meta.cell}:{}}:oe(m.refused,o.error);const i=B3(o.orders,n,r,s);return o.placements.length&&(i.placements=o.placements),{kind:"actions",actions:t,preview:i}}const _w=e=>e.state.nextZoneId+e.queue.filter(t=>t.type==="create_zone").length;function yw(e,t,n){if(!n.runs.length)return oe(m.noLandToZone);const r=_w(e),s=[n,...t.planOnly?[]:[{type:"commit_works",zone:r}]],o=q(n.runs,e.state.grid)[0],i=xt(e,s,X(e.state,o),q(n.runs,e.state.grid).length);return i.kind==="actions"&&(i.preview.zone=bw(e,n.runs)),i}function bw(e,t){const n=e.state,r=e.slice.tick.landcover,s=q(t,n.grid),o=ot(n,e.slice.startNetwork).roads,i=s.filter(c=>(!r||Gi(r,c))&&!o.component.has(c)),a=Ps(o,i,e.slice.startNetwork.maxFrontageDepth);return{total:s.length,formable:i.length,excluded:s.length-i.length,roadAccess:a.size}}function vw(e,t,n,r){for(const s of D0(e.state,e.slice,r).slice(0,12)){const o=Or(e,t,{tool:n,from:s,to:s}),i=o.kind==="actions"&&o.preview.placements?.[0];if(i&&i.source==="built"&&i.access==="road"&&X(e.state,zt(e.state,i.attach)))return i}}function U3(e,t){const n=[[e[0],e[1]]],r=[t[0],e[1]];return r[0]!==e[0]&&n.push(r),t[1]!==r[1]&&n.push([t[0],t[1]]),n}function W3(e){const t=ca(e.state,e.queue);return[...e.state.zones.map(n=>({id:n.id,runs:n.runs})),...e.queue.flatMap((n,r)=>n.type==="create_zone"?[{id:t.get(r),runs:n.runs}]:[])]}function kw(e,t){const n=e.state,r=W3(e);for(let s=e.queue.length-1;s>=0;s--){const o=e.queue[s];if(o.type==="create_zone"&&bs(o.runs,t[0],t[1])||o.type==="place_structure"&&o.cell[0]===t[0]&&o.cell[1]===t[1])return s;if(o.type==="build_road")try{if(Vs(n,o.path).includes(zt(n,t)))return s}catch{}if(o.type==="commit_works"){const i=r.find(a=>a.id===o.zone);if(i&&bs(o.cells??i.runs,t[0],t[1]))return s}}}function $w(e,t){const n=e.state,r=zt(n,t),s=kw(e,t);if(s!==void 0)return{kind:"dequeue",index:s,label:la(n,e.slice,e.queue,s),...e.queue[s]?.type==="build_road"?{impact:F3(e,s)}:{}};const o=[[t[1],t[0],t[0]]],i=X(n,r),a=n.cellWorks.find(d=>d.cell===r),c=a?.order!==void 0?n.worksOrders.find(d=>d.id===a.order):void 0;if(a&&c&&J(c))return a.workDone>0?oe(m.startedWork):xt(e,[{type:"cancel_works",order:c.id,cells:o}],i,1);for(const d of n.worksOrders)if(J(d)){if(d.path){let u=0;for(const h of d.path){if(h.cell===r)return u<d.unitsDone?oe(m.startedWork):xt(e,[{type:"cancel_works",order:d.id,cells:o}],i);u+=h.units}}if(d.placement?.cell===r)return d.unitsDone>0?oe(m.startedWork):xt(e,[{type:"cancel_works",order:d.id}],i,1)}if(n.roads.includes(r))return oe(m.builtRoad);if(e.slice.startNetwork.routes.some(d=>d.kind==="road"&&d.cells.includes(r)))return oe(m.startRoad);if(n.structures.some(d=>d.cell===r))return oe(m.builtStructure);const l=n.zones.find(d=>bs(d.runs,t[0],t[1]));return l?n.cellWorks.some(u=>u.zone===l.id)||n.fiscal.projects.some(u=>u.zone===l.id&&u.cells)?oe(m.zoneHasWorks):{kind:"actions",actions:[{type:"remove_zone",zone:l.id}],preview:{area:i,cells:l.cellCount,orders:0,bridges:0,units:0,budget:0,forexUsd:0,crewPerMonth:0,months:0,compensation:0,byClass:{}}}:e.slice.startSites.some(d=>d.layer==="settlement"&&d.cell[0]===t[0]&&d.cell[1]===t[1])?oe(m.existingStock):oe(m.nothingToErase)}function Sw(e,t,n){const r=e.state;if(n.tool==="select")return{kind:"none"};if(e.mode!=="turn")return oe(m.turnStartOnly);if(!hl(r,n.from)||!hl(r,n.to))return oe(m.offMap);const s=X(r,zt(r,n.from)),o=X(r,zt(r,n.to));if(n.tool==="zone"&&!s&&!o||n.tool==="road"&&!s&&!o||(n.tool==="power"||n.tool==="station"||n.tool==="facility")&&!o)return oe(m.outsidePlayable);switch(n.tool){case"zone":return yw(e,t,{type:"create_zone",use:t.use,runs:g0(r,e.queue,n.from[0],n.from[1],n.to[0],n.to[1]),...t.intensity&&t.intensity!=="standard"?{intensity:t.intensity}:{}});case"road":{const i=n.path?.map(([c,l])=>[c,l])??U3(n.from,n.to),a=t.roadClass&&t.roadClass!=="street"?{class:t.roadClass}:{};return xt(e,[{type:"build_road",path:i,...a}],X(r,zt(r,n.from)))}case"power":case"station":case"facility":{const i=n.attach?[...n.attach]:D3(e,n.to).attach;if(n.attach){const l=Na(e,n.to);if(!(l.length?l:[n.to]).some(([d,u])=>d===i[0]&&u===i[1]))return oe({en:"Road access changed. Pin the station again to choose a connection.",zh:"道路连接已变更。请重新选定电站位置并选择连接道路。"})}const a=n.tool==="facility"?{type:"place_structure",kind:"facility",facility:t.facility,cell:[n.to[0],n.to[1]],attach:i}:{type:"place_structure",kind:n.tool==="station"?"power_station":"power_substation",cell:[n.to[0],n.to[1]],attach:i},c=xt(e,[a],X(r,zt(r,n.to)),1);if(c.kind==="actions"&&r.grid){const l=e.slice.params.works,d=n.tool==="facility"?l?.facilities[t.facility]:n.tool==="station"?l?.structures.power_station:l?.structures.power_substation;if(d){const u=n.tool==="facility"?{zh:`${x(d.capacity)} ${m.places.zh}`,en:`${x(d.capacity)} ${m.places.en}`}:{zh:`${x(d.capacity)} kW`,en:`${x(d.capacity)} kW`};c.preview.structure={capacity:u,attach:i,attached:c.preview.placements?.[0]?.source==="built",months:c.preview.months}}}return c}case"service":{const i=W3(e).find(p=>bs(p.runs,n.from[0],n.from[1]));if(!i)return oe(m.notZoned);if(n.from[0]===n.to[0]&&n.from[1]===n.to[1])return xt(e,[{type:"commit_works",zone:i.id}],X(r,zt(r,n.from)));const[c,l]=[Math.min(n.from[0],n.to[0]),Math.max(n.from[0],n.to[0])],[d,u]=[Math.min(n.from[1],n.to[1]),Math.max(n.from[1],n.to[1])],h=q(i.runs,r.grid).filter(p=>{const g=p%r.grid.width,w=Math.floor(p/r.grid.width);return g>=c&&g<=l&&w>=d&&w<=u});return h.length?xt(e,[{type:"commit_works",zone:i.id,cells:mt(h,r.grid.width)}],X(r,h[0])):oe(m.nothingToService)}case"erase":return $w(e,n.to)}}function Ia(e,t){if(t.kind==="actions"){let n=e;for(const r of t.actions)n=Yu(n,r);return n}return t.kind==="dequeue"?Zu(e,t.index):t.kind==="refused"?{...e,error:t.detail===void 0?{what:t.what}:{what:t.what,detail:t.detail}}:e}function pl(e){return e.type==="place_structure"&&e.kind==="power_station"?!1:e.type==="commit_works"||e.type==="build_road"||e.type==="place_structure"}function Or(e,t,n){const r=Sw(e,t,n);if(r.kind!=="actions"||!t.pace||t.pace==="normal"||!r.actions.some(pl))return r;const s=r.actions.map(c=>pl(c)?{...c,pace:t.pace}:c),o=q3(e,s);if(!o.ok)return o.code!==void 0?oe(ia(e.state,o.code,o.meta)):oe(m.refused,o.error);const i=r.preview,a=B3(o.orders,i.area,i.cells,i.note);return o.placements.length&&(a.placements=o.placements),i.structure&&(a.structure={...i.structure,months:a.months}),{kind:"actions",actions:s,preview:{...i,...a,pace:{monthsSaved:i.months-a.months,extraYuan:a.budget-i.budget}}}}function K3(e){return{tool:e,points:[],history:[]}}const ts=(e,t)=>e?.[0]===t[0]&&e[1]===t[1];function gi({tool:e,history:t,...n},r){return{tool:e,history:[...t,n],...r}}function zw(e,t,n){if(t.tool==="road")return ts(t.points.at(-1),n)?t:gi(t,{points:[...t.points,[...n]]});const{attach:r}=D3(e,n);return ts(t.points[0],n)&&ts(t.attach,r)?t:gi(t,{points:[[...n]],attach:r})}function Mw(e){const t=e.history.at(-1);return t?{tool:e.tool,history:e.history.slice(0,-1),...t}:e}function Ew(e,t){const n=t.points[0];if(t.tool!=="station"||!n)return t;const r=Na(e,n),s=r.findIndex(o=>ts(t.attach,o));return r.length<2||s<0?t:gi(t,{points:t.points,attach:r[(s+1)%r.length]})}function Pa(e){const t=e.slice(0,1);for(let n=1;n<e.length;n++)t.push(...U3(e[n-1],e[n]).slice(1));return t}function H3(e,t,n){const{tool:r,points:s,attach:o}=n,i=s[0];return i?Or(e,t,r==="road"?{tool:r,from:i,to:s.at(-1),path:Pa(s)}:{tool:r,from:i,to:i,attach:o??i}):{kind:"none"}}function xw(e,t,n){return{gesture:{tool:e,from:[...t],to:[...n]},suspended:!1}}function Tw(e){return e.suspended?e:{...e,suspended:!0}}function po(e,t,n){return Or(e,t,n.gesture)}function G3(e,t){if(t.kind!=="dequeue")return null;const n=e.queue[t.index];return n?{index:t.index,action:n}:null}function V3(e,t,n,r){const s=po(e,t,n),o=G3(e,s);return r?.index!==o?.index||r?.action!==o?.action?{kind:"refused",what:{en:"The queued order changed. Select it again.",zh:"队列中的指令已变更，请重新选择。"}}:s}class jw{last;clear(){delete this.last}confirm(t,n){const r=this.last;if(this.last={at:t,sample:n},!r||r.at[0]!==t[0]||r.at[1]!==t[1])return!1;const s=r.sample;return s.frame!==n.frame||s.pointerType!==n.pointerType||s.x!==n.x||s.y!==n.y||n.time<s.time||n.time-s.time>500?!1:(this.clear(),!0)}}const Cw=[[386,376],[387,376]],wi=[386,376],Ow=[387,376],ml=[{title:m.tut0Title,body:m.tut0Body},{title:m.tut1Title,body:m.tut1Body},{title:m.tut2Title,body:m.tut2Body},{title:m.tut3Title,body:m.tut3Body},{title:m.tut4Title,body:m.tut4Body},{title:m.tut5Title,body:m.tut5Body}],Aw=e=>{const t=ct(e,"power.purchase"),n=ct(e,"power.substations");return t&&n?m.tipPowerBody:t?m.tipPowerBuyOnlyBody:n?m.tipPowerSubOnlyBody:m.tipPowerBody},ct=(e,t)=>e.events.unlocked.includes(t),qa=[{id:"corps",historical:!0,helper:"population",title:m.tipCorpsTitle,body:m.tipCorpsBody,when:e=>ct(e,"tools.corps")},{id:"power-unlock",historical:!0,helper:"economy",title:m.tipPowerTitle,body:Aw,when:e=>ct(e,"power.purchase")||ct(e,"power.substations")},{id:"power-deficit",helper:"economy",title:m.tipDeficitTitle,body:m.tipDeficitBody,when:(e,t)=>{const n=fa(e,t);return n.sited>0&&n.spare<=0}},{id:"stalled",helper:"building",title:m.tipStalledTitle,body:m.tipStalledBody,when:e=>eo(e).stalled>0},{id:"credit",historical:!0,helper:"budget",title:m.tipCreditTitle,body:m.tipCreditBody,when:(e,t)=>ct(e,"finance.credit")||(Gu(e,t)?.open??!1)||e.fiscal.loans.length>0},{id:"quota",historical:!0,helper:"politics",title:m.tipQuotaTitle,body:m.tipQuotaBody,when:e=>ct(e,"tools.import_quota")},{id:"intensity",historical:!0,helper:"economy",title:m.tipIntensityTitle,body:m.tipIntensityBody,when:e=>ct(e,"intensity.high")},{id:"review",helper:"politics",title:m.tipReviewTitle,body:m.tipReviewBody,when:(e,t)=>{if(e.reviews.held.some(o=>!o.pass))return!0;const n=Mn(e);if(n>0&&n>pa(e,t))return!0;const r=Nt(e,t).next,s=(11-e.date%12+12)%12;return r!==void 0&&s<=3&&r.score<.85&&e.history.months.length>=6}}];function Nw(e,t,n){return qa.find(r=>!t.includes(r.id)&&r.when(e,n))}function Rw(e,t){return qa.filter(n=>n.historical&&n.when(e,t)).map(n=>n.id)}function Lw(e){return qa.filter(t=>e.includes(t.id)).map(t=>t.id)}const gr=[{key:"tools.corps",label:m.unlockCorps,drawer:"population",tip:"corps"},{key:"power.purchase",label:m.unlockPower,drawer:"economy",tip:"power-unlock"},{key:"power.substations",label:m.unlockSubstation,drawer:"economy",tip:"power-unlock"},{key:"investors.sez",label:m.unlockSez,drawer:"economy"},{key:"finance.credit",label:m.unlockCredit,drawer:"budget",tip:"credit"},{key:"tools.import_quota",label:m.unlockQuota,drawer:"politics",tip:"quota"},{key:"intensity.high",label:m.unlockIntensity,drawer:"economy",tip:"intensity"}];function Iw(e,t){return gr.filter(n=>ct(e,n.key)&&!t.includes(n.key))}function gl(e){return gr.find(t=>t.key===e)?.tip}function Da(e,t,n){if(t.guidanceMode==="low")return;if(n&&e.state.sez.opened!==void 0&&!t.sezReported){const i=Qs(e.state,n),c=i.bar>=i.targetBar?m.sezResultMet:m.sezResultMissed,l=e.state.sez.waveCards??i.forecast,d={zh:`${c.zh}特区成立时准备程度 ${K(i.bar)}，目标 ${K(i.targetBar)}；首批投资 ${l} 张。商业区、大道、电厂、基建贷款和投资者意向都开了。右下角的准备程度条到这里收尾，往后看城市瓶颈条和年度考核。`,en:`${c.en} Readiness when the zone opened: ${K(i.bar)}; target ${K(i.targetBar)}; first wave ${l} cards. Commercial zones, avenues, power stations, construction credit and investor offers are open. The readiness bar retires here; the city bottleneck strip and the annual review carry on from now.`};return{step:0,kind:"sez",title:m.sezResultTitle,body:d,waiting:!1,action:"sez",helper:"economy"}}if(!t.tutorial){if(!t.scrutinySeen&&e.state.climate.scrutiny>0)return{step:0,kind:"scrutiny",title:m.tutScrutinyTitle,body:m.tutScrutinyBody,waiting:!1,action:"scrutiny",helper:"politics"};if(n){const i=Nw(e.state,t.seenTips,n);if(i)return{step:0,tip:i.id,title:i.title,body:typeof i.body=="function"?i.body(e.state):i.body,waiting:!1,action:"tip",...i.helper?{helper:i.helper}:{}}}return}let r=t.tutorialStep;const s=e.state.pendingCards.some(i=>i.card==="event.first_project"&&e.answers[i.id]===void 0);r===1&&!s&&(r=2),r===2&&t.tool==="zone"&&(r=3),r===3&&e.queue.some(i=>i.type==="create_zone")&&(r=4),r===4&&(e.state.turn>0||e.mode==="paused")&&(r=5);const o=ml[Math.min(r,ml.length-1)];return r===0?{step:r,...o,waiting:!1,action:"start"}:r===1?{step:r,...o,waiting:!0,target:"[data-act=decisions]"}:r===2?{step:r,...o,waiting:!0,target:"[data-tool=zone]"}:r===3?{step:r,...o,waiting:!0,cells:Cw,action:"block"}:r===4?{step:r,...o,waiting:!0,target:"[data-act=submit]"}:{step:r,...o,waiting:!1,target:"[data-drawer=readiness]",action:"done"}}const Y3="sz-slice-ui-save",_i=2,Z3=["auto","1","2","3"],Fa="sz-slice-saves-v1",J3="sz.slice-ui.guidance";function Q3(e=()=>localStorage){try{return e().getItem(J3)==="low"?"low":"full"}catch{return"full"}}function Pw(e,t=()=>localStorage){try{t().setItem(J3,e)}catch{}}const Ar=e=>e.mode==="turn";function X3(e,t){if(!Ar(e))throw new Error("a game can be saved only at the start of a turn");const n={format:Y3,version:_i,seed:e.seed,sim:Ep(vp(e.state,e.rng,e.slice.content)),answers:{...e.answers},queue:[...e.queue],...t?{guidanceMode:t.guidanceMode,seenTips:[...t.seenTips],seenUnlocks:[...t.seenUnlocks]}:{}};return JSON.stringify(n)}const ef=(e,t)=>Object.keys(t).every(n=>e[n]===t[n]);function qw(e,t){let n;try{n=JSON.parse(t)}catch{throw new Error("not a save file")}if(n?.format!==Y3)throw new Error("not a save file");if(n.version>_i)throw new Error(`save file version ${n.version} is newer than ${_i}`);const r=xp(n.sim),{state:s,rng:o}=kp(r,{events:e.tick.events}),i=new Set(s.pendingCards.map(g=>g.id)),a=Object.fromEntries(Object.entries(n.answers??{}).filter(([g])=>i.has(g))),c=ma(s),l={slice:e,steps:tu(e.params,e.tick),seed:n.seed,rng:o,state:s,mode:c,turnStart:s,answers:a,queue:n.queue??[]},d=!Array.isArray(n.seenTips),u=n.guidanceMode==="low"?"low":n.guidanceMode==="full"?"full":Q3(),h=d?Rw(s,e):Lw(n.seenTips??[]),p=Array.isArray(n.seenUnlocks)?n.seenUnlocks.filter(g=>gr.some(w=>w.key===g)):gr.filter(g=>s.events.unlocked.includes(g.key)).map(g=>g.key);return{session:l,contentMatches:ef(r.header.content,e.content),ui:{guidanceMode:u,seenTips:h,seenUnlocks:p}}}function mo(e){try{return JSON.parse(e().getItem(Fa)??"{}")}catch{return{}}}function tf(e,t=()=>localStorage){const n=mo(t);return Z3.flatMap(r=>{const s=n[r];return s?[{slot:r,date:s.date,turn:s.turn,savedAt:s.savedAt,contentMatches:ef(s.content,e.content)}]:[]})}function nf(e,t,n,r=()=>localStorage,s){const o=X3(e,s),i=mo(r);i[t]={savedAt:n,date:e.state.date,turn:e.state.turn,content:{...e.slice.content},text:o};try{return r().setItem(Fa,JSON.stringify(i)),!0}catch{return!1}}function Dw(e,t=()=>localStorage){return mo(t)[e]?.text}function Fw(e,t=()=>localStorage){const n=mo(t);delete n[e];try{t().setItem(Fa,JSON.stringify(n))}catch{}}function Bw(e,t=()=>localStorage){return[...tf(e,t)].sort((n,r)=>n.savedAt<r.savedAt?1:n.savedAt>r.savedAt?-1:0)[0]}const Uw=e=>`shenzhen-${Math.floor(e.date/12)}-${String(e.date%12+1).padStart(2,"0")}-turn${e.turn+1}.json`,Ww=e=>({layer:"areas",tool:"select",guide:!1,drawer:null,decisions:!1,briefing:!0,selected:null,area:1,tutorial:!0,tutorialStep:0,guidanceMode:Q3(),seenTips:[],seenUnlocks:[],scrutinySeen:!1,sezReported:!1,details:!1,inspectVerdict:!1,opts:{use:"industrial",planOnly:!1,facility:Object.keys(e.params.works?.facilities??{})[0]??"school"}}),Kw={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},D=e=>e.replace(/[&<>"']/g,t=>Kw[t]),Hw=new URL(""+new URL("laoliang-DdeQF-Hz.webp",import.meta.url).href,import.meta.url).href,Y=e=>t=>D(re(t,e)),Q=e=>e==="zh"?"：":": ",Gw=(e,t)=>e==="zh"?`（${t}）`:`(${t})`,Vw=e=>re(m.title,e),Yw=e=>Qu[e],rf=e=>`<span class="diag" lang="en">${D(e)}</span>`;function vs(e){return`<div class="lang" role="group" aria-label="${D(re(m.language,e))}">${ug.map(t=>`<button data-act="lang" data-lang="${t}" lang="${Qu[t]}" class="${t===e?"sel":""}">${D(hg[t])}</button>`).join("")}</div>`}const $n=e=>`<div class="bar"><i style="width:${Math.round(100*Math.max(0,Math.min(1,e)))}%"></i></div>`,Be=e=>(t,n)=>`<tr><td>${Y(e)(t)}</td><td class="n">${D(n)}</td></tr>`,go=(e,t)=>`<button class="x" data-act="${t}" aria-label="${D(re(m.close,e))}">✕</button>`,xe=e=>e.x.mode!=="turn"?"disabled":"",sf=(e,t)=>e===void 0||e===0?"":`<span class="${e>0?"up":"down"}">${e>0?"+":"−"}${t?R(Math.abs(e)):x(Math.abs(e))}</span>`;function Zw(e){const{x:t}=e,n=t.state,r=Y(e.lang),s=Math.min(n.turn+1,n.scenario.turns),o=e.ui.guidanceMode==="full";return`${vs(e.lang)}<div class="when">${D(pe(n.date))}</div>
    <div class="muted">${r(m.turn)} ${s} / ${n.scenario.turns}${t.mode==="paused"?` · ${r(m.paused)}`:""}</div>
    <span class="quarteracts">
      <button class="guidebtn" data-act="guidance" title="${D(r(o?m.guidanceFullTitle:m.guidanceLowTitle))}">${r(m.guidance)} · ${r(o?m.guidanceFull:m.guidanceLow)}</button>
      <button class="gamebtn" data-act="gameMenu">${r(G.game)}</button>
    </span>`}function Jw(e){const t=Y(e.lang),n=ua(e.x.state,e.slice);return`<span class="muted">${t(m.demandCue)}</span>`+["i","c","r"].map(r=>{const s=n[r];return`<div class="cue${s.low?" low":""}"><b>${t(D4[r])}</b>${$n(s.level)}
      <span class="tip">${s.inputs.map(o=>t(o.label)).join("<br>")}${s.low?`<br><em>${t(m.low)}</em>`:""}</span></div>`}).join("")}function Qw(e){const t=Y(e.lang),n=e.x.state,r=J0(n,e.slice),s=r.map(i=>`<div class="arearow"><button data-act="focusArea" data-id="${i.id}"
    title="${D(t(m.focusArea))}" aria-label="${D(`${t(i.name)} · ${t(m.focusArea)}`)}">${i.id}</button>
    <span class="areastat"><b>${D(t(i.name))}</b>${i.held?` <i class="abadge">${t(m.areaHeld)}</i>`:""}
      <small>${t(m.residents)} ${x(i.residents)} · ${t(m.jobsShort)} ${x(i.jobs.filled)}/${x(i.jobs.posted)}${i.serviceGap>0?` · ${t(m.serviceGap)} ${K(i.serviceGap)}`:""}</small>
      ${i.held?`<small class="heldline">${t(i.held.label)} (${x(i.held.cells)} ${t(m.cells)})</small>`:""}</span></div>`).join(""),o=n.areas.filter(i=>i.access!=="playable").map(i=>`<div class="arearow"><button data-act="focusArea" data-id="${i.id}"
    title="${D(t(m.focusArea))}" aria-label="${D(`${t(ae(n,i.id))} · ${t(m.focusArea)}`)}">${i.id}</button>
    <span class="muted">${D(t(ae(n,i.id)))} · ${t(m.cardsOnly)}</span></div>`).join("");return`<label class="muted">${t(m.overlay)} <select data-ui="layer">${w0.map(i=>`<option value="${i}" ${e.ui.layer===i?"selected":""}>${t(Bc[i])}</option>`).join("")}</select></label>
    <div class="mapctl"><button data-act="mapFitPlayable">${t(m.fitPlayable)}</button><button data-act="mapFitAll">${t(m.fitAll)}</button>
      <span class="zoom"><button data-act="mapZoomOut" aria-label="${D(t(m.zoomOut))}" title="${D(t(m.zoomOut))}">−</button>
      <button data-act="mapZoomIn" aria-label="${D(t(m.zoomIn))}" title="${D(t(m.zoomIn))}">+</button></span></div>
    <details class="key" open><summary>${t(m.mapKey)}</summary>
      <div><i class="sw playable"></i>${t(m.playableArea)}</div>
      <div><i class="sw card"></i>${t(m.cardOnlyArea)}</div>
      <div><i class="sw border"></i>${t(m.cityBorder)}</div>
      <div><i class="sw farm"></i>${t(m.farmlandBuildable)}</div>
      ${e.ui.tool==="zone"?`<div class="muted">${t(m.notFormable)}</div>
        <div><i class="sw villageNoform"></i>${t(m.notFormableVillage)}</div>
        <div><i class="sw hillNoform"></i>${t(m.notFormableHill)}</div>`:""}
      <div class="muted">${t(m.zoneKey)}</div>
      ${["industrial","residential","commercial"].map(i=>`<div><i class="sw" style="background:rgba(${Er[i].slice(0,3).join(",")},.7)"></i>${t(Vt[i])}</div>`).join("")}
      ${e.historical?`<div><i class="sw" style="border:1px dashed #24476b"></i>${t(m.historicalProposal)}</div>
        <div><i class="sw" style="border:1px dashed #5c1f24;background:rgba(196,120,60,.25)"></i>${t(m.historicalWorks)}</div>
        <div><i class="sw" style="border:1px solid #3a5a32;background:rgba(96,150,84,.4)"></i>${t(m.historicalReference)}</div>
        <div><i class="sw" style="border:0;border-top:3px solid #24476b"></i>${t(m.historicalRoadAvenue)}</div>
        <div><i class="sw" style="border:0;border-top:2px solid #4a6f8f"></i>${t(m.historicalRoadStreet)}</div>
        <div><i class="sw" style="border:0;border-top:2px dashed #7a8b70"></i>${t(m.historicalRoadTrack)}</div>`:""}
      <div><i class="sw road"></i>${t(m.startRoutes)}</div>
    </details>
    <details class="key"><summary>${t(m.areasLegend)} (${r.length+n.areas.filter(i=>i.access!=="playable").length})</summary>${s}${o}</details>
    <details class="key"><summary>${t(m.temporaryAlignments)}</summary><div class="hint">${t(m.temporaryAlignmentHint)}</div>${e.slice.startNetwork.routes.map(i=>`<div><i class="${i.kind}"></i>${D(Tt(i.name))}</div>`).join("")}</details>
    ${e.ui.layer==="land_cover"?`<details class="key" open><summary>${t(Bc.land_cover)}</summary>${Object.entries(Au).map(([i,a])=>`<div style="border-left:10px solid rgba(${a.slice(0,3).join(",")})">&nbsp;${t(Ot[i])}</div>`).join("")}</details>`:""}`}function Xw(e){const t=Y(e.lang),n=(r,s)=>`<span><small>${t(r.captions[s])}</small><span class="tip">${t(r.hints[s])}</span>${D(r.values[s])}</span>`;return Q0(e.x.state,e.slice,La(e.x)).map(r=>`<button class="chip${e.ui.drawer===r.id?" sel":""}" data-act="drawer" data-drawer="${r.id}">
    <b>${t(r.label)}</b>${n(r,0)}${n(r,1)}</button>`).join("")}function e_(e){const{x:t,slice:n}=e,r=Y(e.lang);if(t.state.sez.opened||t.mode==="over")return"";const s=Qs(t.state,n),o=s.weakest==="servicedLand"?m.readyLand:s.weakest==="waterPower"?m.readyWaterPower:m.readyRoads;return`<button class="readystrip${e.ui.drawer==="readiness"?" sel":""}" data-act="drawer" data-drawer="readiness">
    <span class="readyrow"><b>${r(m.bar)}</b><span>${K(s.bar)}</span><small>${r(m.readinessTarget)} ${K(s.targetBar)}</small></span>
    <span class="bar readibar"><i style="width:${Math.round(100*Math.max(0,Math.min(1,s.bar)))}%"></i><b class="mark" style="left:${Math.round(100*s.targetBar)}%"></b></span>
    <small class="readyweak">${r(m.weakestPart)}${Q(e.lang)}${r(o)}</small>
  </button>`}function t_(e){if(e.ui.guidanceMode!=="low")return"";const t=Iw(e.x.state,e.ui.seenUnlocks).slice(0,4);if(!t.length)return"";const n=Y(e.lang),r=t.map(s=>`<div class="unlock">
    <button class="ub" data-act="unlock" data-key="${D(s.key)}" data-drawer="${s.drawer}"><b>${n(m.unlockNew)}</b> ${n(s.label)}</button>
    <button class="ux" data-act="dismissUnlock" data-key="${D(s.key)}" aria-label="${D(n(m.unlockDismiss))}">✕</button></div>`).join("");return`<div class="unlocks" role="group" aria-label="${D(n(m.unlockNew))}">${r}</div>`}function n_(e){const t=Y(e.lang),r=K0(e.x.state,e.slice).map(s=>`<button class="bn ${s.id}" data-act="bottleneck" data-drawer="${s.drawer}"
      ${s.overlay?`data-overlay="${s.overlay}"`:""} title="${D(t(s.detail))}" aria-label="${D(`${t(s.label)}: ${t(s.value)}`)}">
      <b>${t(s.label)}</b><span>${t(s.value)}</span><small>${t(s.detail)}</small></button>`).join("");return`<div class="bottlenecks" role="group" aria-label="${D(t(m.cityBottlenecks))}">
    <div class="bhead">${t(m.cityBottlenecks)}</div>
    ${r||`<div class="bnclear">${t(m.noBottleneck)}</div>`}</div>`}function r_(e){const{x:t,slice:n}=e,r=t.state,s=Y(e.lang),o=t.queue.length?P3(t):void 0,i=t.mode==="turn"&&t.queue.length?t.queue.map((y,v)=>`<div class="q"><span>${v+1}. ${s(la(r,n,t.queue,v))}${Ba(o?.get(v),e.lang)}</span><button data-act="dequeue" data-k="${v}" aria-label="${D(re(m.remove,e.lang))}">✕</button></div>`).join(""):"",a=ai(r,n).filter(y=>t.answers[y.id]!==void 0),c=a.map(y=>{const v=t.answers[y.id],M=aa(r,n,y.card,v)??{zh:v,en:v};return`<div class="q"><span>${s(y.title)} · ${s(M)}${y.count>1?` ×${y.count}`:""}</span><button data-act="clearAnswer" data-ids="${D(y.ids.join(","))}" aria-label="${D(re(m.remove,e.lang))}">✕</button></div>`}).join(""),l=i?Aa(t):void 0,d=l&&!l.ok&&l.code==="road_needs_connection"?`<div class="down">${s(ke.invalid)}</div>`:"",u=i||c?`<div class="queue"><div class="muted">${s(m.queue)}</div>${d}${i}${c}</div>`:"",h=ai(r,n).length,p=wt(t).length,g=t.error?`<div class="err" role="alert">${t.error.what===m.error?"":`${s(m.error)}${Q(e.lang)}`}${s(t.error.what)}${t.error.detail!==void 0?`${Q(e.lang)}${rf(t.error.detail)}`:""}</div>`:"",w=to(r,n,La(t)),_=w.projected<0?`<div class="warn">${s(m.overspend)}${Q(e.lang)}${R(-w.projected)}</div>`:"",$=t.mode==="over"?"":`<button class="go" data-act="submit" ${p?"disabled":""}>${s(t.mode==="paused"?m.continue:m.endQuarter)}</button>`,b=t.mode==="over"&&e.ui.inspectVerdict?`<button class="go" data-act="showVerdict">${s(m.showVerdict)}</button>`:"",k=a.length?`${s(m.pendingDecisions)} ${h} · ${a.length} ${s(m.chosenCount)} · ${p} ${s(m.toAnswer)}`:`${s(m.pendingDecisions)} ${h} · ${p} ${s(m.toAnswer)}`;return`${e.ui.toast?`<div class="toast" role="status">${s(e.ui.toast)}</div>`:""}${g}${_}${e_(e)}${t_(e)}${n_(e)}${u}
    <button data-act="briefing" ${t.mode!=="turn"?"disabled":""}>${s(m.briefing)}</button>
    <button data-act="decisions" class="${p?"must":h?"answered":""}">${k}</button>
    ${$}${b}`}function s_(e){const t=Da(e.x,e.ui,e.slice);if(!t)return"";const n=Y(e.lang),r=t.kind==="scrutiny",s=t.kind==="sez",o=t.tip!==void 0,i=t.helper?n(St[t.helper]):"",a=t.helper?`<button data-act="tipDrawer" data-drawer="${t.helper}"${t.tip?` data-tip="${D(t.tip)}"`:""}>${e.lang==="zh"?`${n(m.tipOpen)}${i}`:`${n(m.tipOpen)} ${i}`}</button>`:"",c=t.action==="start"?`<button class="go" data-act="tutorialNext">${n(m.tutorialStart)}</button>`:t.action==="block"?`<button data-act="tutorialBlock">${n(m.tutorialUseBlock)}</button>`:t.action==="done"?`<button class="go" data-act="tutorialDone">${n(m.tutorialDone)}</button>`:t.action==="scrutiny"?`<button class="go" data-act="scrutinyDone">${n(m.tutScrutinyDone)}</button>`:t.action==="sez"?`<button class="go" data-act="sezDone">${n(m.sezResultDone)}</button>`:t.action==="tip"?`<button class="go" data-act="tipDone" data-tip="${D(t.tip)}">${n(m.tipGotIt)}</button>`:"",l=s?n(m.sezResult):r?n(m.scrutiny):o?n(m.guidance):`${t.step+1} / 6`;return`<div class="tuthead"><span class="grip" aria-hidden="true">⠿</span><b>${n(m.tutorialSpeaker)}</b>
      <small>${n(m.tutorialRole)}</small><span class="tutstep">${l}</span>
      <button class="tutmode" data-act="guidance" title="${D(n(m.guidanceToLow))}">${n(m.guidanceToLow)}</button></div>
    <div class="tutbody"><img class="tutportrait" src="${D(Hw)}" alt="" width="76" height="96">
      <div class="tutsay"><h3>${n(t.title)}</h3><p>“${n(t.body)}”</p>
      <div class="opts">${c}${a}</div>
      ${t.waiting?`<div class="muted">${n(m.tutorialWait)}</div>`:""}</div></div>`}const o_={select:"◎",road:"═",zone:"▦",service:"⚒",erase:"⌫",power:"ϟ",station:"⌁",facility:"⌂"},wl={power:"structure.power_substation",station:"structure.power_station",facility:"structure.facility"},ht=(e,t,n)=>{const r=re(e,t);return`<button class="lockedchoice" disabled aria-disabled="true" title="${D(r)}" aria-label="${D(`${n} — ${r}`)}">${n}</button>`},Ct=(e,t)=>{const n=[...new Map(e.filter(r=>r!==void 0).map(r=>[re(r,t),r])).values()];return n.length?`<div class="locknote">${n.map(r=>D(re(r,t))).join(" · ")}</div>`:""};function i_(e){const t=Y(e.lang),n=e.x.state;return gw.map(r=>{const s=wl[r]?Ke(n,e.slice,wl[r]):void 0,o=Ra.includes(r)&&e.x.mode!=="turn"||s?"disabled":"",i=s?re(s,e.lang):"";return`<button class="tool${e.ui.tool===r?" sel":""}${s?" locked":""}" data-act="tool" data-tool="${r}" ${o}
    ${s?`title="${D(i)}"`:""}><i>${o_[r]}</i><span>${t(zu[r])}</span></button>`}).join("")}function Dn(e){const t=Y(e.lang),n=e.ui.opts.pace??"normal",r=Ke(e.x.state,e.slice,"works.priority"),s=[],o=["normal","push","all_out"].map(i=>{const a=i!=="normal"?r:void 0;return s.push(a),a?ht(a,e.lang,t(oi[i])):`<button data-act="pace" data-pace="${i}" class="${n===i?"sel":""}" title="${D(t(Dc[i]))}">${t(oi[i])}</button>`}).join("");return`<div class="muted">${t(m.pace)}</div><div class="opts">${o}</div>${Ct(s,e.lang)}
    <div class="hint">${t(e.ui.details?m.paceHint:Dc[n])}</div>`}function _l(e,t,n){const r=Y(e.lang),s=Be(e.lang),o=e.slice.params.works,i=t.build_months??Math.ceil(t.units/Math.max(1,o?.crew_per_front??1)),a=n==="facility"?`${x(t.capacity)} ${r(m.places)}`:`${x(t.capacity)} kW`;return`<div class="muted">${r(m.toolNumbers)}</div><table class="params">
    ${s(m.cost,`${R(t.yuan)} · $${x(t.forex_usd??0)}`)}${s(m.capacityCol,a)}
    ${s(m.months,x(i))}</table>`}function a_(e){const t=Y(e.lang),n=Be(e.lang),{ui:r,slice:s}=e,o=r.tool,i=s.params.works;let a=`<div class="muted">${t(Fc[o])}</div>`;if(o==="road"||o==="station"){const l=sa,d=!!r.reviewMode,u=o==="road"?d?l.draw:l.quickRoad:d?l.pin:l.quickStation;a=`<div class="opts build-mode">
      <button data-act="quickMode" aria-pressed="${!d}" class="${d?"":"sel"}">${t(l.quick)}</button>
      <button data-act="reviewMode" aria-pressed="${d}" class="${d?"sel":""}">${t(l[o])}</button>
      </div><div class="hint gesture">${t(u)}</div>
      <button data-act="findRoadAccess">${t(Lr.find)}</button>
      ${r.accessStart===void 0?"":`<div class="hint" role="status">${r.accessStart?`${t(Lr[o])} · ${r.accessStart.start.join(",")}<br>${t(m.attachedRoad)} · ${r.accessStart.attach.join(",")}`:t(Lr.none)}</div>`}
      <div class="muted">${t(Lr.wait)}</div>
      <div class="muted">${t(d&&o==="road"?l.bend:Fc[o])}</div>
      <div class="hint gesture">${t(m.mapNavigationHint)}</div>`}else Ra.includes(o)&&(a+=`<div class="hint gesture">${t(o==="zone"||o==="service"?m.mapGestureHint:m.mapNavigationHint)}</div>`);a+=`<label class="switch"><input type="checkbox" data-ui="details" ${r.details?"checked":""}> ${t(m.showDetails)}</label>`;const c=`<div class="hint"><b>${t(m.siteFormation)}:</b> ${t(m.formationHint)}</div>`;if(o==="service"&&(a+=(e.ui.details?c:`<div class="hint"><b>${t(m.siteFormation)}:</b> ${t(m.formationBrief)}</div>`)+Dn(e)),o==="power"&&(a+=Dn(e)),o==="zone"){const l=[],d=_r.filter(M=>M!=="reserve"&&M!=="park").map(M=>{const E=Ke(e.x.state,s,`zone.${M}`);return l.push(E),E?ht(E,e.lang,t(Vt[M])):`<button data-act="use" data-use="${M}" class="${r.opts.use===M?"sel":""}"
      style="border-left:6px solid rgba(${Er[M].slice(0,3).join(",")})">${t(Vt[M])}</button>`}).join(""),u=r.opts.intensity??"standard",h=e.x.state.events.unlocked.includes(Tl),p=[],g=Es.map(M=>{const E=Ke(e.x.state,s,`zone.intensity.${M}`)??(M==="high"&&!h&&!s.tick.gates?.length?m.highLocked:void 0);return p.push(E),E?ht(E,e.lang,t(qc[M])):`<button data-act="intensity" data-tier="${M}" class="${u===M?"sel":""}" title="${D(t(q4[M]))}">${t(qc[M])}</button>`}).join(""),w=e.historical?.zones.length?e.historical.zones:(s.tick.precedents??[]).filter(M=>M.cells.length),_=s.params.growth,$=_?.intensity?.[u],b=i?.service,k=(b?.yuan_per_cell??0)*($?.formation_cost??1),S=(b?.units_per_cell??0)*($?.formation_work??1),y=Math.ceil(S/Math.max(1,i?.crew_per_cell??1)),v=_?1e4*(r.opts.use==="reserve"||r.opts.use==="park"?0:_.far[r.opts.use])*($?.far??1):0;a+=`<div class="opts">${d}</div>${Ct(l,e.lang)}
      <div class="muted">${t(m.intensity)}</div><div class="opts">${g}</div>${Ct(p,e.lang)}
      <div class="hint">${t(r.details?m.intensityHint:P4[u])}</div>
      <div class="muted">${t(m.toolNumbers)}</div><table class="params">
        ${n(m.costPerCell,`${R(k)} · $0`)}${n(m.floorCap,`${x(v)} m²`)}
        ${n(m.buildMonthsCol,x(y))}</table>
      ${r.opts.use==="commercial"||Ke(e.x.state,s,"zone.commercial")?`<div class="hint">${t(m.commercialUpside)}</div>`:""}
      <div class="hint">${t(m.temporaryAlignmentHint)}</div>
      ${r.opts.planOnly?"":(r.details?c:`<div class="hint"><b>${t(m.siteFormation)}:</b> ${t(m.formationBrief)}</div>`)+Dn(e)}
      <label><input type="checkbox" data-ui="planOnly" ${r.opts.planOnly?"checked":""}> ${t(m.planOnly)}</label>
      <label><input type="checkbox" data-ui="guide" ${r.guide?"checked":""}> ${t(m.showGuide)}</label>
      <div class="hint">${t(m.guideReference)}</div>
      ${e.historical?`<div class="muted">${t(m.historicalPlan)} · ${D(e.historical.date)}</div>`:""}
      <details class="key historical"><summary>${t(m.historicalPlanZones)} (${w.length})</summary>
        ${w.map(M=>`<div class="q"><span>${D(Tt(M.name))}</span></div>`).join("")}</details>`}else if(o==="road"){const l=r.opts.roadClass??"street",d=[];a+=`<div class="muted">${t(m.roadTier)}</div><div class="opts">${["track","street","avenue"].map(u=>{const h=Ke(e.x.state,s,`road.${u}`);return d.push(h),h?ht(h,e.lang,t(Co[u])):`<button data-act="roadClass" data-cls="${u}" class="${l===u?"sel":""}">${t(Co[u])}</button>`}).join("")}</div>${Ct(d,e.lang)}
      <div class="hint">${t(e.ui.details?m.roadTierHint:m.roadTierBrief)}</div>
      <div class="muted">${t(m.toolNumbers)}</div><table class="params multi">
        <tr><td></td><td class="n">${t(m.costPerCell)}</td><td class="n">${t(m.capacityCol)}</td><td class="n">${t(m.buildMonthsCol)}</td></tr>
        ${["track","street","avenue"].map(u=>{const h=i?.roads?.classes[u],p=h?.units_per_cell??i?.road.units_per_cell??0,g=Math.ceil(p/Math.max(1,i?.crew_per_front??1));return`<tr><td>${t(Co[u])}</td><td class="n">${R(p*(i?.road.yuan_per_cell??0)/Math.max(1,i?.road.units_per_cell??1))}</td>
            <td class="n">${x(h?.capacity_t_month??0)} ${t(m.tonMonth)}</td><td class="n">${x(g)}</td></tr>`}).join("")}</table>
      <div class="hint">${t(m.temporaryAlignmentHint)}</div>${Dn(e)}`}else if(o==="power"||o==="station"||o==="facility"){const l=i?.structures;if(o==="facility"){const d=Object.keys(i?.facilities??{}),u=i?.facilities[r.opts.facility]??Object.values(i?.facilities??{})[0];a+=`<label>${t(m.facilityType)} <select data-ui="facility">${d.map(h=>`<option value="${D(h)}" ${r.opts.facility===h?"selected":""}>${t(Zs[h]??{zh:h,en:h})}</option>`).join("")}</select></label>`,u&&(a+=_l(e,u,"facility")),a+=Dn(e)}else l&&(a+=_l(e,l[o==="power"?"power_substation":"power_station"],o))}return`<h3>${t(zu[o])}</h3>${a}`}function c_(e,t){const n=Y(t),r=ke,s=e.kind==="road"?`${n(r.start)} ${e.start} · `:"",o=e.kind==="structure"&&e.source!=="missing"?`${n(m.attachedRoad)} ${e.attach} · `:"";if(e.effective)return`${s}${o}${n(r.built)}${o&&e.source==="built"?"":` ${e.effective}`}`;if(e.access==="frontage")return o+n(r.frontage);const i=e.alternative??e.attach;return e.order!==void 0?`${s}${n(r.unfinished)} #${e.order} · ${i}${e.paused?` · ${n(m.resume)} #${e.order}`:""}`:e.source==="queued"||e.alternative?`${s}${n(r.queued)} ${i}${e.queueIndex===void 0?"":` (${e.queueIndex+1})`}`:`${s}${n(r.missing)}`}function Ba(e,t){return e?.map(n=>`<span class="connection ${n.effective?"muted":"down"}">${c_(n,t)}</span>`).join("")??""}function of(e,t,n){const r=o=>re(la(e.state,e.slice,e.queue,o),n),s=[...t.lost.map(r),...(t.lostLive??[]).map(o=>`#${o}`)];return[t.invalid!==void 0?`${r(t.invalid)} · ${re(ke.invalid,n)}`:"",s.length?`${re(ke.lost,n)} ${s.join(" · ")}`:""].filter(Boolean).join(`
`)}function af(e,t){const n=Y(t.lang),r=Be(t.lang),s=zr(t.x.state,t.slice.params);if(e.kind==="none")return"";if(e.kind==="refused")return`<div class="refused">${n(e.what)}${e.detail?`<div class="muted">${rf(e.detail)}</div>`:""}</div>`;if(e.kind==="dequeue")return`<div>${n(m.remove)}${Q(t.lang)}${n(e.label)}</div>
    ${e.impact?`<div class="down">${D(of(t.x,e.impact,t.lang))}</div>`:""}`;const o=e.preview,i=e.actions.find(p=>p.type==="create_zone"),a=i?.type==="create_zone"?Vt[i.use]:void 0,c=o.zone?`<div class="preflight"><b>${n(m.preflight)}</b>
    <table>${r(m.cells,x(o.zone.total))}${r(m.formableCount,x(o.zone.formable))}
      ${r(m.excludedCount,x(o.zone.excluded))}${r(m.accessCount,`${x(o.zone.roadAccess)} / ${x(o.zone.formable)}`)}</table>
    ${o.zone.roadAccess===0?`<div class="down">${n(m.noAccessWarn)}</div>`:""}</div>`:"",l=e.actions.find(p=>p.type==="place_structure")?.kind,d=l==="power_station"?ke.generation:l==="power_substation"?ke.delivery:m.capacityCol,u=o.structure?r(d,n(o.structure.capacity)):"";return`${o.placements?`<b>${n(ke.allowed)}</b>${o.structure?` · ${o.placements[0].start}`:""}`:""}${o.area?`<div>${n(ae(t.x.state,o.area))}</div>`:""}${Ba(o.placements,t.lang)}${a?`<div class="muted">${n(m.zoneTypeActive)}${Q(t.lang)}${n(a)}</div>`:""}<table>
    ${r(m.cells,x(o.cells))}${o.bridges?r(m.bridges,x(o.bridges)):""}
    ${r(m.cost,`${R(o.budget)}${o.forexUsd||o.structure?` + $${x(o.forexUsd)}`:""}`)}
    ${o.compensation?r(Su.compensation,R(o.compensation)):""}
    ${Object.keys(o.byClass).length>0?r(m.landCover,Object.entries(o.byClass).map(([p,g])=>`${n(Ot[p])} ${x(g)}`).join(", ")):""}
    ${o.orders?`${r(m.units,x(o.units))}${r(m.crewPerMonth,`${x(o.crewPerMonth)} / ${x(s)}`)}${r(m.months,x(o.months))}`:""}
    ${u}
    ${o.pace?`${r(m.monthsSaved,x(o.pace.monthsSaved))}${r(m.extraYuan,R(o.pace.extraYuan))}`:""}</table>
    ${o.placements?`<div class="muted">${n(ke.estimate)}</div>`:""}${c}
    ${o.note?`<div class="down">${n(o.note)}</div>`:""}`}function l_(e,t){const n=Y(t),r=sa,[s,o]=e.start,[i,a]=e.attach,c=i<s?r.west:i>s?r.east:a<o?r.north:a>o?r.south:void 0,l=e.kind==="road"?`${n(ke.start)} ${e.start} · `:"",d=c?`${n(c)} ${e.attach} · `:"",u=e.order!==void 0?` #${e.order}`:e.queueIndex!==void 0?` (${e.queueIndex+1})`:"",h=e.access==="waiting"?n(r.waiting):e.access==="frontage"?n(ke.frontage):`${n(e.access==="upgrade"?r.upgrade:ke.built)} ${e.effective??e.attach}`;return`<div class="review-support">${l}${d}${n(r[e.source])}${u}${e.paused?` · ${n(Ht.paused)}`:""}
    <div class="${e.access==="waiting"?"down":"muted"}">${h}</div></div>`}function d_(e,t,n){const r=Y(t.lang),s=sa,o=n.tool==="road",i=n.points.at(-1),a=(h,p,g,w,_=!1)=>`<button data-act="${h}" aria-keyshortcuts="${g}"${_?" disabled":""}>${r(p)} <kbd>${w}</kbd></button>`,c=`<div class="review-actions">
    ${a("reviewUndo",s.undo,"Backspace",r(s.backspace),!i)}
    ${a("reviewQueue",s.queue,"Enter",r(s.enter),!i||e.kind!=="actions")}
    ${a("reviewCancel",m.cancel,"Escape",r(s.escape))}</div>`,l=o?`${r(s.fixed)} (${n.points.length})`:r(s.site),d=!o&&i?`<div class="review-cycle">
    ${a("reviewCycle",s.cycle,"R","R",n.choices<2)}
    ${n.choices===1?r(s.only):n.choices===0?`${r(s.placeholder)} ${r(ke.missing)}`:r(s.choose)}</div>`:"";let u="";if(!i)u=r(o?s.draw:s.pin);else if(e.kind!=="actions")u=`<div class="down" role="alert">${r(e.kind==="refused"?e.what:m.refused)}</div>
      ${!o&&n.attach?`${r(m.attachedRoad)} ${n.attach} · `:""}${r(o?s.fixRoad:s.fixStation)}`;else{const h=e.preview,p=Be(t.lang);u=`<b>${r(s.total)} · ${R(h.budget)} + $${x(h.forexUsd)}</b>
      <div>${r(s.orders)} ${x(h.orders)} · ${r(s.cells)} ${x(h.cells)} · ${x(h.bridges)} ${r(m.bridges)}</div>
      ${h.placements?.map(g=>l_(g,t.lang)).join("")??""}
      <table>${p(m.units,x(h.units))}${p(m.crewPerMonth,`${x(h.crewPerMonth)} / ${x(zr(t.x.state,t.slice.params))}`)}
      ${p(s.duration,x(h.months))}${h.structure?p(ke.generation,r(h.structure.capacity)):""}</table>
      <div class="muted">${r(ke.estimate)}${o?"":` ${r(s.generation)}`}</div>`}return`<section class="city-draft campaign-review"><header><b>${l}</b> ${i??""}${c}</header>
    ${n.changed?`<div class="down" role="alert">${r(s.changed)}</div>`:""}${d}${u}</section>`}function u_(e){const{ui:t,x:n,slice:r}=e,s=Y(e.lang),o=Be(e.lang);if(!t.selected)return"";const i=F0(n.state,r,t.selected.x,t.selected.y),a=i.share?K(i.share.power):re(m.noDemand,e.lang);return`${go(e.lang,"unselect")}<h3>${s(m.cell)} ${i.x},${i.y}</h3>
    ${i.area?`<div>${s(i.area)}</div>`:""}${i.site?`<div>${s(i.site)}</div>`:""}
    ${i.route?`<div>${s(i.route)} · ${s(m.temporaryAlignment)}</div>`:""}
    ${i.landCover?`<div class="muted">${s(m.landCover)}${Q(e.lang)}${s(i.landCover)}</div>`:""}
    <div class="muted">${s(m.perCell)}</div><table>
      ${i.zone?o(ku,re(i.zone,e.lang)):""}${i.use?o(m.use,re(i.use,e.lang)):""}
      ${i.protected?o(m.protectedPark,"✓"):""}
      ${o(m.stage,re(i.stage,e.lang))}
      ${i.structure?`<tr><td>${s(m.structure)}</td><td class="n">${s(i.structure.kind)}</td></tr>
        ${i.structure.capacity?o(m.structCapacity,re(i.structure.capacity,e.lang)):""}
        <tr><td>${s(m.attachedRoad)}</td><td class="n">${i.structure.attach[0]},${i.structure.attach[1]} · ${s(i.structure.attachedToRoad?m.roadAccess:m.noRoadAccess)}</td></tr>`:""}
      ${i.progress?`<tr><td>${s(m.progress)}${$n(i.progress.done/i.progress.total)}</td><td class="n">${x(i.progress.done)} / ${x(i.progress.total)}</td></tr>`:""}
      ${o(m.roadAccess,i.roadOnCell?s(i.roadOnCell):i.frontage?`${s(m.depth)} ${i.frontage.depth} / ${i.frontage.max}`:i.prospectiveFrontage?`${s(m.frontageIfZoned)} · ${s(m.depth)} ${i.prospectiveFrontage.depth} / ${i.prospectiveFrontage.max}`:`${s(m.noFrontageNear)} (${r.startNetwork.maxFrontageDepth})`)}
      ${o(m.supplied,a)}</table>
    <div class="muted">${s(m.stocks)}</div><table>
      ${i.zoneFloorM2!==void 0?o(m.zoneFloor,`${x(i.zoneFloorM2)} m²`):""}
      ${i.villageFloorM2!==void 0?o(m.villageFloor,`${x(i.villageFloorM2)} m²`):""}
      ${i.areaShare!==void 0?o(m.areaShare,K(i.areaShare)):""}
      ${o(m.jobs,`${x(i.jobs.filled)} / ${x(i.jobs.posted)}`)}${o(m.beds,`${x(i.beds.occupants)} / ${x(i.beds.beds)}`)}</table>
    <div class="held"><b>${s(m.heldBackBy)}:</b> ${s(ha(i.constraint))}</div>`}function cf({x:e,slice:t}){return new Set(e.state.pendingCards.filter(n=>e.answers[n.id]===void 0&&t.tick.investors?.some(r=>r.id===n.card)&&n.options.some(r=>r.startsWith("accept:"))).map(n=>n.id))}function f_(e){const{x:t,slice:n}=e,r=t.state,s=Y(e.lang),o=n0(r,n,t.lastTurnStart),i=o.rows.map(v=>`<tr><td>${s(v.label)}</td><td class="n">${v.money?R(v.value):x(v.value)}</td><td class="n">${sf(v.delta,v.money)}</td></tr>`).join(""),a=tg(r,t.lastTurnStart).map(v=>{const M=[[v.serviced,m.servicedCells],[v.roads,m.roadCells],[v.sources,m.sourcesPlaced],[v.facilities,m.facilitiesPlaced],[v.orders,m.ordersDone],[v.firms,m.firmsOpened]];return`<div>${s(v.name)}${Q(e.lang)}${M.filter(([E])=>E>0).map(([E,C])=>`${x(E)}${e.lang==="zh"?"":" "}${s(C)}`).join(e.lang==="zh"?"，":", ")}</div>`}).join("")||`<div class="muted">${s(m.noWorkFinished)}</div>`,c=eo(r),l=s0(r,n,t.lastTurnStart),d=l.map(v=>{const M=v.veto?`<div class="review-veto" data-review-veto="${D(v.veto.code)}"><b>${s(m.vetoed)}</b>${Q(e.lang)}${s(v.veto.label)}</div>`:"",E=v.missed.length?`<div class="muted">${s(m.missedIndicators)}</div><ul class="review-missed-list">${v.missed.map(C=>`<li class="review-missed" data-indicator="${D(C.indicator)}" data-actual="${C.actualValue}"${C.targetValue!==void 0?` data-target="${C.targetValue}"`:""}>
          <b>${s(C.label)}</b>
          <span class="review-miss-values">${s(m.actual)} ${D(C.actual)}${C.target!==void 0?` / ${s(m.target)} ${D(C.target)}`:""}</span>
          ${C.gap?`<span class="review-miss-gap">${s(C.gap)}</span>`:""}
        </li>`).join("")}</ul>`:v.detailMissing?`<div class="muted">${s(m.reviewDetailMissing)}</div>`:v.veto?`<div class="muted">${s(m.reviewVetoOnly)}</div>`:"";return`<article class="review-failed-card" data-review-date="${v.date}" data-veto="${v.veto?"1":"0"}">
      <div class="review-failed-head"><b>${D(v.at)}</b> · ${s(m.score)}${Q(e.lang)}${v.score.toFixed(2)} / ${s(m.reviewPassMark)}${Q(e.lang)}${v.passMark.toFixed(2)}${v.veto?` <span class="tag">${s(m.vetoed)}</span>`:""}</div>
      ${M}${E}
    </article>`}).join(""),u=l.length?`<section class="review-failed" data-review-failed="${l.length}">
    <h3>${s(m.failedReview)}</h3>${d}${y_(e)}</section>`:"",h=Js(r,n).last&&Nt(r,n).next?`<div class="err" data-last-warning="1">${s(m.lastWarning)}</div>`:"",p=t.lastTurnStart?`<h3>${s(m.workFinished)}</h3>${a}
    <div>${s(m.worksRunning)}${Q(e.lang)}${c.running} / ${c.stalled}
    <button data-act="drawer" data-drawer="building">${s(St.building)}</button></div>`:"",g=n.tick.events.find(v=>v.id==="event.first_processing_contract"),w=g&&"prologueTurn"in g.trigger&&r.turn===g.trigger.prologueTurn&&!r.events.fired.some(v=>v.id===g.id),_=cf(e).size,$=_?`<button data-act="decisions">${s(m.reviewOffers)} (${_})</button>`:"",b=q0(r,n),k=Ku(r,n,t.lastTurnStart),S=e0(r,n,t.lastTurnStart).map(v=>`<div class="desk"><h4>${s(B4[v.desk]??{zh:v.desk,en:v.desk})}</h4>${v.items.map(M=>M.text?M.letter?`<article class="news letter"><div class="letterhead">${s(M.name)}</div><p>${s(M.text)}</p></article>`:`<div class="news"><b>${s(M.name)}</b><p>${s(M.text)}</p></div>`:`<div class="news headline">${s(M.name)}</div>`).join("")}</div>`).join("")||`<div class="muted">${s(m.noNews)}</div>`,y=t0(r,n).map(v=>`<div>${s(v.target)} ×${String(Math.round(v.factor*100)/100)} · ${x(v.quartersLeft)} ${s(m.quartersLeft)} · ${s(v.source)}</div>`).join("")||`<div class="muted">${s(m.noModifiers)}</div>`;return`${go(e.lang,"toMap")}<h2>${s(m.briefing)} · ${D(o.when)}</h2>
    <div class="modal-body">${h}${u}${p}${w?`<div class="hint">${s(m.processingDue)}</div>`:""}${$}
    <h3>${s(m.news)}</h3>${S}<h3>${s(m.liveModifiers)}</h3>${y}<table>${i}</table>
    ${k?`<div class="hint">${s(k)}</div>`:""}
    <h3>${s(m.heldBackArea)}</h3>${b?`<div>${s(b.name)}${Q(e.lang)}${s(ha(b.constraint))} ${Gw(e.lang,`${x(b.cells)}${e.lang==="zh"?"":" "}${s(m.cellsHeld)}`)}</div>`:`<div class="muted">${s(m.nothingHeld)}</div>`}</div>
    <div class="modal-foot"><button class="go" data-act="toMap">${s(m.toMap)}</button></div>`}function h_(e){const{x:t,slice:n}=e,r=Y(e.lang),s=ai(t.state,n),o=p=>p.card===$t||(n.tick.investors??[]).some(g=>g.id===p.card),i=s.filter(p=>!o(p)||p.interrupting),a=s.filter(p=>o(p)&&!p.interrupting),c=cf(e),l=p=>{const g=t.answers[p.id]!==void 0,w=v=>`<div class="opt"><button data-act="choose" data-card="${D(p.id)}" data-opt="${D(v.id)}" data-group="${p.count>1?"1":"0"}"
        class="${t.answers[p.id]===v.id?"sel":""}">${r(v.label)}</button>${v.note?`<div class="muted">${r(v.note)}</div>`:""}${v.badges.length?`<ul class="badges">${v.badges.map(M=>`<li>${r(M)}</li>`).join("")}</ul>`:""}</div>`,_=(v,M)=>M.length?`<div class="opt-group"><div class="opt-group-title">${r(v)}</div><div class="opts">${M.map(w).join("")}</div></div>`:"",$=p.options.filter(v=>v.siteKind==="new_factory"),b=p.options.filter(v=>v.siteKind==="existing"),k=p.options.filter(v=>v.siteKind===void 0),S=!($.length||b.length)&&p.options.length<=3&&p.options.some(v=>v.badges.length>0),y=$.length||b.length?`${_(m.offerZonesGroup,$)}${_(m.offerPremisesGroup,b)}${k.length?`<div class="opts">${k.map(w).join("")}</div>`:""}`:`<div class="opts${S?" framed":""}">${p.options.map(w).join("")}</div>`;return`<div class="card ${p.interrupting?"int":""}${g?" answered":""}"${c.has(p.id)?" data-open-offer":""}>
      <h3>${r(p.title)}${p.count>1?` ×${p.count}`:""}${g?` <span class="tag chosen">${r(m.chosenApplies)}</span>`:""}</h3>
      <div class="muted">${r(p.interrupting?m.mustAnswer:m.optional)}${p.raised?` · ${r(m.raised)} ${p.raised}`:""}${p.expires?` · ${r(m.expires)} ${p.expires}`:""}${p.count>1?` · ${r(m.stacked)} ${p.count}`:""}</div>
      ${p.description?`<p class="desc">${r(p.description)}</p>`:""}
      ${p.lines.map(v=>`<div class="line">${r(v.label)}${Q(e.lang)}${r(v.value)}</div>`).join("")}
      ${y}</div>`},d=a.length?`<details class="more"${!i.length||a.some(p=>c.has(p.id))?" open":""}><summary>${r(m.moreOffers)} (${a.length})</summary>${a.map(l).join("")}</details>`:"",u=wt(t).length,h=t.mode==="paused"?`<div class="modal-foot"><button class="go" data-act="submit" ${u?"disabled":""}>${r(m.confirmContinue)}</button><button data-act="closeDecisions">${r(m.close)}</button></div>`:`<div class="modal-foot">${s.length?`<button class="go" data-act="closeDecisions" ${u?"disabled":""}>${r(m.confirmClose)}</button>`:""}<button data-act="closeDecisions">${r(m.close)}</button></div>`;return`${go(e.lang,"closeDecisions")}<h2>${r(m.pendingDecisions)}</h2><div class="modal-body">${i.map(l).join("")}${d||(i.length?"":`<div class="muted">${r(m.noCards)}</div>`)}</div>
    ${h}`}function p_(e,t){const n=Y(e.lang);if(!t.crewDefault)return"";const r=t.crewPerCell,s=r?`${x(r)} ${n(m.crewPerCell)} × ${x(t.crewReachable??0)}`:n(m.crewPerFront),o=r?[1,2,3,4].map(a=>({crews:r*a*(t.crewReachable??0),label:`${x(r*a)} ${n(m.crewPerCell)}`})):[1,2,3,4].map(a=>({crews:t.crewDefault*a,label:x(t.crewDefault*a)})),i=[...new Map(o.map(a=>[a.crews,a])).values()].filter(a=>a.crews>0&&a.crews<=t.crewMax);return`<div class="muted">${n(m.crews)}${Q(e.lang)}${x(t.crew)} / ${x(zr(e.x.state,e.slice.params))} · ${s}${t.crewPending?` · ${n(m.queue)}`:""}</div>
    <div class="opts">${i.map(a=>`<button data-act="orderCrews" data-id="${t.id}" data-crews="${a.crews}"
      class="${t.crew===a.crews?"sel":""}" ${xe(e)||t.cancelling?"disabled":""}>${a.label}</button>`).join("")}</div>`}function m_(e){const t=Y(e.lang),{x:n,slice:r}=e,s=Ke(n.state,r,"team.contract"),o=tw(n),i=eg(n.state,r,n.queue).map(l=>`<div class="card"><b>#${l.id}</b> ${t(l.kind)} · ${t(l.where)}
      ${l.priority==="high"?`<span class="tag">${t(m.highPriority)}</span>`:""}
      ${o.has(l.id)?Ba([o.get(l.id)],e.lang):""}
      <div class="muted">${t(l.stage)}${l.waiting?` · ${t(l.waiting)}`:""}${l.cancelling?` · ${t(m.cancelPending)}`:""} · ${R(l.spent)} / ${R(l.budget)} · ${t(m.remaining)} ${R(l.budget-l.spent)}</div>
      ${l.compensation?`<div class="line">${t(m.compensation)}${Q(e.lang)}${R(l.compensation)}</div>`:""}
      ${l.byClass?`<div class="line">${t(m.landCover)}${Q(e.lang)}${Object.entries(l.byClass).map(([d,u])=>`${t(Ot[d]??{zh:d,en:d})} ${x(u)}`).join(" · ")}</div>`:""}
      ${$n(l.total?l.done/l.total:0)}
      ${p_(e,l)}
      ${l.cells?`<div class="cells">${l.cells.map(d=>`<span title="${d.x},${d.y}">${d.x},${d.y} ${t(d.stage)}</span>`).join(" · ")}</div>`:""}
      ${l.gap?`<button data-act="showGap" data-x="${l.gap.x}" data-y="${l.gap.y}" ${xe(e)}>${t(m.showGap)}</button>`:""}
      <button data-act="pauseOrder" data-id="${l.id}" data-paused="${l.paused?"0":"1"}" ${xe(e)||l.cancelling?"disabled":""}>${t(l.paused?m.resume:m.pause)}</button>
      <button data-act="cancelOrder" data-id="${l.id}" ${xe(e)||l.cancelling?"disabled":""}>${t(l.cancelling?m.cancelPending:m.cancel)}</button></div>`).join("")||`<div class="muted">${t(m.none)}</div>`,a=`<div class="muted">${t(m.crewHint)}</div>`,c=h0(n.state,r).map(l=>`<div class="card"><b>#${l.id}</b> ${t(l.name)} · ${t(l.where)}
      <div class="muted">${t(l.stage)}${l.waiting?` · ${t(l.waiting)}`:""} · ${R(l.spent)} / ${R(l.budget)}</div>${$n(l.progress)}
      <button data-act="cancel" data-id="${l.id}" ${xe(e)}>${t(m.cancel)}</button></div>`).join("");return`<h2>${t(m.worksQueue)}</h2>${a}${i}
    ${c?`<h2>${t(m.projectsList)}</h2>${c}`:""}
    <h2>${t(m.teams)}</h2>${p0(n.state,r).map(l=>`<div class="q"><span>${t(l.name)} <span class="muted">${x(l.crew)} · ${R(l.costPerMonth)}/${t(m.month)}</span></span>
      ${l.live?`<span class="muted">${t(m.live)}</span>`:s?ht(s,e.lang,t(m.contract)):`<button data-act="team" data-id="${D(l.id)}" ${xe(e)}>${t(m.contract)}</button>`}</div>`).join("")}`}function g_(e){const{x:t,slice:n}=e,r=Y(e.lang),s=Qs(t.state,n,t.lastTurnStart),o=[["roads",s.roads],["land",s.servicedLand],["power",s.waterPower]],i={roads:m.readyRoads,land:m.readyLand,power:m.readyWaterPower},a={roads:"roads",land:"servicedLand",power:"waterPower"},c=u=>s.delta?.[a[u]],l=s.weakest==="servicedLand"?"land":s.weakest==="waterPower"?"power":"roads",d=`${r(m.readinessTarget)}${Q(e.lang)}${K(s.targetBar)} · ${s.targetCards} ${r(m.readinessCards)}`;return`<div class="readihead"><span class="readipct">${K(s.bar)}</span><span class="muted">· ${r(m.readinessForecast)} ${s.forecast}</span></div>
    <div class="bar readibar"><i style="width:${Math.round(100*Math.max(0,Math.min(1,s.bar)))}%"></i><b class="mark" style="left:${Math.round(100*s.targetBar)}%"></b></div>
    <div class="readitarget">${d}</div>
    <div class="readiparts">${o.map(([u,h])=>{const p=c(u);return`<div class="${u===l?"weak":""}"><span>${r(i[u])}</span>${$n(h)}<b>${K(h)}</b>${p===void 0||Math.abs(p)<5e-4?"":`<span class="${p>0?"up":"down"}">${p>0?"+":"-"}${(100*Math.abs(p)).toFixed(1)} ${r(m.points)}</span>`}</div>`}).join("")}</div>
    <div class="muted">${r(m.weakestPart)}${Q(e.lang)}${r(i[l])}${s.newFirms?` · ${x(s.newFirms)} ${r(m.newFirms)}`:""}</div>
    ${(()=>{const u=Ku(t.state,n,t.lastTurnStart);return u?`<div class="hint">${r(u)}</div>`:""})()}
    <div class="hint">${r(m.readinessExplainer)}</div>`}function w_(e){const t=Y(e.lang),n=Be(e.lang),r=o0(e.x.state,e.slice),s=to(e.x.state,e.slice,La(e.x)),o=Z0(e.x.state,e.slice),i=Gu(e.x.state,e.slice),a=e.x.queue.reduce((w,_)=>w+(_.type==="draw_credit"?_.amount:0),0),c=i&&i.room>0?[...new Set([i.room,Math.floor(i.room/2/1e4)*1e4,Math.floor(i.room/4/1e4)*1e4])].filter(w=>w>0):[],l=Vl(e.x.state),d=e.x.queue.reduce((w,_)=>w+(_.type==="repay_loans"?_.amount:0),0),u=Math.floor(Math.min(l-d,s.projected)),h=[...new Set([u,...[2,4].map(w=>Math.floor(u/w/1e4)*1e4)])].filter(w=>w>0),p=l>0?`<table>${n(m.outstanding,R(l))}</table>
    ${h.length?`<div class="opts">${h.map(w=>`<button data-act="repayLoan" data-amount="${w}" ${xe(e)}>${t(m.repayLoan)} ${R(w)}</button>`).join("")}</div>`:""}
    ${d>0?`<div class="hint up" role="status">${t(m.repayQueued)}${Q(e.lang)}${R(d)}</div>`:""}
    <div class="hint">${t(m.repayHint)}</div>`:"",g=i?`
    <table>${n(m.creditRoom,R(i.room))}${n(m.rate,K(i.rate))}${n(m.grace,x(i.grace))}${n(m.term,x(i.term))}
      ${n(m.creditBankShareMax,K(i.shareMax))}${n(m.creditCeiling,`×${x(i.ceiling)}`)}
      ${i.open?"":n(m.creditLine,`${t(m.opensAt)} ${pe(i.from)}`)}</table>
    ${i.locked?ht(i.locked,e.lang,t(m.drawCredit))+Ct([i.locked],e.lang):c.length?`<div class="opts">${c.map(w=>`<button data-act="drawCredit" data-amount="${w}" ${xe(e)}>${t(m.drawCredit)} ${R(w)}</button>`).join("")}</div>`:`<div class="muted">${t(m.creditNoRoom)}</div>`}
    ${a>0?`<div class="hint up" role="status">${t(m.creditQueued)}${Q(e.lang)}${R(a)}</div>`:""}
    <div class="hint">${t(m.creditHint)}</div>`:`<div class="muted">${t(m.unlockLater)}</div>`;return`<div class="muted">${t(r.regime)}</div>
    <h2>${t(m.recurring)}</h2><table>${n(m.revenue,R(r.recurring.revenue))}${n(m.due,R(r.recurring.due))}
      ${n(m.available,R(r.recurring.available))}${n(m.perYear,R(r.recurring.perYear))}</table>
    <h2>${t(m.fiscalExGrant)}</h2><table>${n(m.revenueLastMonth,R(o.revenue))}${n(m.grantOfRevenue,R(o.grant))}
      ${n(m.due,R(o.due))}${n(m.balanceExGrant,R(o.exGrant))}</table>
    <h2>${t(m.grantSchedule)}</h2><table>${n(m.grantFactor,K(o.grantFactor))}${n(m.grantMonthly,R(o.grantBase*o.grantFactor))}
      ${o.scheduled.map(w=>n({zh:w.at,en:w.at},`×${w.factor}`)).join("")}</table>
    <h2>${t(m.projectsView)}</h2><table>${n(m.funds,R(r.projects.funds))}${n(m.unspent,R(r.projects.unspent))}
      ${n(m.available,R(r.projects.available))}${n(m.borrowing,R(r.borrowing))}${n(m.forex,`$${x(r.forexUsd)}`)}</table>
    <h2>${t(m.committed)}</h2><table>${n(m.unspent,R(s.live))}${n(m.queuedThisTurn,R(s.queued))}${n(m.oneOffDue,R(s.oneOff))}
      ${n(m.committed,R(s.committed))}${n(m.afterCommitments,R(s.projected))}</table>
    <h2>${t(m.creditLine)}</h2>${g}
    <h2>${t(m.obligations)}</h2><table>${r.obligations.map(w=>n(w.label,R(w.value))).join("")}</table>
    <h2>${t(m.loans)}</h2><table>${n(m.debtService,R(o.next12))}</table>${p}
    ${r.loans.map(w=>`<div>#${w.id} ${t(w.kind)} · ${t(m.outstanding)} ${R(w.outstanding)}
      <div class="muted">${w.next.map(_=>`${_.at}: ${R(_.principal)} + ${R(_.interest)}`).join(" · ")}</div></div>`).join("")||`<div class="muted">${t(m.noLoans)}</div>`}`}function __(e){const t=Y(e.lang),n=Be(e.lang),r=e.x.state,s=ju(r,e.ui.area),o=`<select data-ui="area">${r.areas.filter(a=>a.access==="playable").map(a=>`<option value="${a.id}" ${a.id===e.ui.area?"selected":""}>${t(ae(r,a.id))}</option>`).join("")}</select>`;if(!s)return o;const i=s.housing;return`${o}
    <h2>${t(m.pops)}</h2><table class="multi"><tr><td></td><td class="n">${t(m.size)}</td><td class="n">${t(m.present)}</td></tr>
      ${s.pops.map(a=>`<tr><td>${t(a.label)}</td><td class="n">${x(a.size)}</td><td class="n">${x(a.present)}</td></tr>`).join("")}</table>
    ${i?`<h2>${t(m.beds)}</h2><table>${n(m.localBeds,`${x(i.occupants.local)} / ${x(i.beds.local)}`)}
      ${n(m.rentalBeds,`${x(i.occupants.rental)} / ${x(i.beds.rental)}`)}${n(m.crowding,i.crowding.toFixed(2))}${n(m.rent,R(i.rent))}
      ${n(m.turnedAway,x(r.housing.find(a=>a.area===e.ui.area)?.turnedAway??0))}</table>`:""}
    <h2>${t(m.facilities)}</h2><table>${n(m.schoolPlaces,x(s.facilities.schoolPlaces))}${n(m.clinicVisits,x(s.facilities.clinicVisits))}
      ${n(m.policePosts,x(s.facilities.policePosts))}${n(m.illegalShare,K(s.illegalFloorShare))}</table>${b_(e)}`}function y_(e){const t=Y(e.lang),{x:n,slice:r}=e,s=Js(n.state,r),o=(n.state.events.modifiers??[]).filter(i=>i.source===dn&&xs(n.state,i));return o.length?`<div class="review-cost">${o.map(i=>`${t(hr[i.target])} ×${i.factor}`).join(" · ")} → ${pe(Math.max(...o.map(i=>i.until)))}
    · ${t(m.provinceTrust)} ${x(s.trust)} / 100</div>`:""}function b_(e){const t=Y(e.lang),n=Be(e.lang),r=e.ui.area,s=d0(e.x.state,e.slice,r),o=e.x.queue.some(a=>a.type==="commit_project"&&a.template===Qn&&a.area===r),i=s.live?`<div>${t(m.upgradeLive)} · ${x(s.live.m2??0)} m² · ${K(s.live.workTotal?s.live.workDone/s.live.workTotal:0)}</div>`:o?`<div class="hint up" role="status">${t(m.upgradeQueued)}</div>`:s.enough?`<button data-act="villageUpgrade" data-area="${r}" ${xe(e)}>${t(m.villageUpgrade)} ${x(s.m2)} m² · ${R(s.cost)}</button>`:`<div class="muted">${t(m.upgradeTooLittle)}</div>`;return`<h2>${t(m.villageUpgrade)}</h2><table>${n(m.villageUncoded,`${x(s.all)} m²`)}</table>${i}<div class="hint">${t(m.upgradeHint)}</div>`}function v_(e){const t=Y(e.lang),n=Be(e.lang),r=e.x.state,s=Ke(r,e.slice,"power.buy"),o=new Map;for(const w of r.labour.jobs){const _=o.get(w.sector)??{jobs:0,filled:0};o.set(w.sector,{jobs:_.jobs+w.jobs,filled:_.filled+w.filled})}const a=r.history.exports.slice(-3).reduce((w,_)=>w+_,0)/(e.slice.params.fiscal.forex.yuan_per_usd||1),c=r.areas.filter(w=>w.access==="playable").map(w=>ju(r,w.id)),l=fa(r,e.slice),d=e.x.queue.filter(w=>w.type==="buy_power").reduce((w,_)=>w+_.kw,0),u=Hu(r),h=H0(r,e.slice),p=G0(r,e.slice),g=u.map(w=>`<tr><td>${t(w.label)}${w.share!==void 0?` <span class="muted">${K(w.share)}</span>`:""}</td>
    <td class="n">${R(w.value)}</td><td class="n">${sf(w.delta,!0)}</td></tr>`).join("");return`<h2>${t(m.powerPool)}</h2><table>${n(m.powerLocal,x(l.local))}${n(m.powerBought,x(l.imported))}
      ${n(m.powerOnOrder,x(l.onOrder))}${n(m.powerStations,x(l.stations))}${n(m.powerSited,x(l.sited))}${n(m.powerSpare,x(l.spare))}
      ${n(m.powerUnmet,l.unmet.length?l.unmet.map(w=>t(ae(r,w))).join(" · "):t(m.none))}</table>
    <div class="muted">${t(m.buyPowerHint)}</div>
    ${s?ht(s,e.lang,`${t(m.buyPower)} ${x(l.step)} kW`)+Ct([s],e.lang):`<button data-act="buyPower" data-kw="${l.step}" ${l.step>0?xe(e):"disabled"}>${t(m.buyPower)} ${x(l.step)} kW</button>`}
    ${d>0?`<div class="hint up" role="status">+${x(d)} kW · ${t(m.powerBuyQueued)}</div>`:""}
    <h2>${t(m.jobs)}</h2><table>${[...o].map(([w,_])=>n($u[w]??{zh:w,en:w},`${x(_.filled)} / ${x(_.jobs)}`)).join("")}
      ${n(m.firms,String(r.firms.length))}${n(m.exports,`$${x(a)}`)}</table>
    <h2>${t(m.gdpBySector)}</h2><table class="multi"><tr><td></td><td class="n">${t(m.value)}</td><td class="n">${t(m.gdpDeltaPrev)}</td></tr>
      ${g}</table>
    <h2>${t(m.whatMovedGdp)}</h2><table>
      ${n(m.powerFactorLine,`${K(h.powerFactor)}${h.powerFactor<.999?` · ${t(m.powerThrottled)}`:""}`)}
      ${n(m.vacancies,x(h.vacancies))}
      ${n(m.importQuota,t(fr[h.quotaLevel]??{zh:h.quotaLevel,en:h.quotaLevel}))}</table>
    <h2>${t(m.commercialDemand)}</h2><table>
      ${n(m.commercialDemand,`${p.low?t(m.low):t(m.demandOk)} · ${K(p.level)}`)}
      ${n(m.tertiaryShare,`${K(p.tertiaryShare)} · ${R(p.tertiary)}`)}
      ${n(m.tradingFirms,x(p.trading))}${n(m.forexCue,`$${x(p.forex)}`)}
      ${n(m.importQuota,t(fr[p.quota]??{zh:p.quota,en:p.quota}))}</table>
    <div class="hint">${t(m.commercialUpside)}</div>
    <h2>${t(m.powerByArea)}</h2><table class="multi"><tr><td></td><td class="n">${t(m.areaNeed)}</td><td class="n">${t(m.areaLocalPlant)}</td>
      <td class="n">${t(m.areaDelivered)}</td><td class="n">${t(m.areaSupplied)}</td></tr>
      ${l.areas.map(w=>`<tr><td>${t(ae(r,w.id))}</td><td class="n">${x(w.need)}</td><td class="n">${x(w.local)}</td>
        <td class="n">${x(w.delivered)}</td><td class="n">${K(w.share)}</td></tr>`).join("")}</table>
    <h2>${t(m.stationsBuilding)}</h2>${l.stationsBuilding.length?l.stationsBuilding.map(w=>`<div>#${w.id} ${t(ae(r,w.area))} · ${x(w.done)} / ${x(w.total)}${w.monthsLeft!==void 0?` · ${t(m.monthsLeft)} ${x(w.monthsLeft)}`:""}</div>`).join(""):`<div class="muted">${t(m.none)}</div>`}
    <h2>${t(m.utilities)}</h2><table>${c.map(w=>n(w.name,`${x(w.utilities.powerCap)} kW`)).join("")}</table>${k_(e)}`}function k_(e){const t=P0(e.x.state,e.slice);if(!t)return"";const n=Y(e.lang),r=Be(e.lang),s=e.x.state;return`<h2>${n(m.freight)}</h2><div class="muted">${n(m.freightHint)}</div><table>
      ${t.gateways.map(o=>r({zh:Tt(o.name),en:Tt(o.name)},`${x(o.capacity.in)} / ${x(o.capacity.out)}${o.unmet.in+o.unmet.out>0?` · ${n(m.freightUnmet)} ${x(o.unmet.in)} / ${x(o.unmet.out)}`:""}`)).join("")}</table>
    ${t.areas.length&&t.hk?`<div class="muted">${n(m.freightRoute)}${Q(e.lang)}${D(Tt(t.hk))}</div><table>${t.areas.map(o=>r(ae(s,o.area),`${x(o.capacity)}${o.weakest?` · ${o.weakest[0]},${o.weakest[1]}`:""}`)).join("")}</table>`:""}`}function $_(e){const t=Y(e.lang),n=Be(e.lang),{x:r}=e,s=r.state.policy,o=u0(r.state,e.slice),i=o.mandate,a=Nt(r.state,e.slice),c=Js(r.state,e.slice),l=V0(r.state,e.slice),d=Y0(r.state),u=(b,k,S)=>b?K(k):S==="projects_completed"?k.toFixed(1):x(k),h=a.next?`<h2>${t(m.thisYear)}</h2><div class="muted">${t(m.reviewTargetsAll)}</div><div>${t(m.projected)}${Q(e.lang)}${a.next.score.toFixed(2)}</div>
      <table class="multi"><tr><td></td><td class="n">${t(m.value)}</td><td class="n">${t(m.target)}</td></tr>
      ${a.next.items.map(b=>`<tr><td>${t(b.label)}${$n(b.score)}</td><td class="n">${u(b.share,b.value,b.indicator)}</td><td class="n">${u(b.share,b.target,b.indicator)}</td></tr>`).join("")}</table>
      <div class="muted">${t(m.projectsCompletedHint)}</div>`:`<div class="muted">${t(m.noReviewLeft)}</div>`,p=ir.map(b=>b!==s.enforcement?Ke(e.x.state,e.slice,"policy.enforcement"):void 0),g=ir.map((b,k)=>p[k]?ht(p[k],e.lang,t(si[b])):`<button data-act="enforce" data-v="${b}" class="${s.enforcement===b?"sel":""}" ${xe(e)}>${t(si[b])}</button>`).join(""),w=s.importQuota??"balanced",_=ss.map(b=>b!==w?Ke(e.x.state,e.slice,"policy.import_quota"):void 0),$=ss.map((b,k)=>_[k]?ht(_[k],e.lang,t(fr[b])):`<button data-act="quota" data-v="${b}" class="${w===b?"sel":""}" ${xe(e)}>${t(fr[b])}</button>`).join("");return`<h2>${t(m.enforcement)}</h2><div class="opts">${g}</div>${Ct(p,e.lang)}
    <div class="hint">${t(m.enforceHint)}</div><div class="hint">${t(m.upgradePointer)}</div>
    <h2>${t(m.importQuota)}</h2><div class="opts">${$}</div>${Ct(_,e.lang)}
    <div class="hint">${t(m.quotaHint)}</div>
    <h2>${t(m.permits)}</h2><div class="opts">${mn.map(b=>`<button data-act="permit" data-v="${b}" class="${s.permitRegime===b?"sel":""}" ${xe(e)}>${t(oa[b])}</button>`).join("")}</div>
    <div class="hint">${t(m.permitHint)}</div><h2>${t(m.provinceTrust)}</h2>${c.last?`<div class="err">${t(m.lastWarning)}</div>`:""}
      <table>${n(m.provinceTrust,`${x(c.trust)} / 100`)}${n(m.trustPassFail,`+${c.pass} / −${c.fail}`)}</table>
      <div class="hint">${t(m.trustRule)}</div>`+h+`<h2>${t(m.scrutinySources)}</h2><table>${l.drivers.map(b=>n(b.label,`${b.value>=0?"+":"−"}${Math.abs(b.value).toFixed(1)}`)).join("")}
      ${n(m.margin,`${l.total>=0?"+":"−"}${Math.abs(l.total).toFixed(1)}`)}</table>
      <div class="muted">${t(m.scrutinyEventsNote)}</div>
      ${Xi(r.state)?`<div class="hint down">${t(m.sweepInForce)}</div>`:""}
    <h2>${t(m.scrutinyRiskLine)}</h2><table>${n(m.riskLine,`${x(l.threshold)} · ${x(l.quarters)} ${t(m.quarters)}`)}
      ${n(m.reviewPassMark,l.passMark.toFixed(2))}</table>
    ${d?`<div class="line">${t(m.migrantsMood)}${Q(e.lang)}${K(d.mood)} · ${t(C4[d.band])}</div>`:""}<h2>${t(m.mandate)}</h2><div>${i.priority?`${t(i.priority)} · ${t(i.met?m.mandateMet:m.mandateOpen)}`:`<span class="muted">${t(m.noMandate)}</span>`}</div>`+o.leaders.map(b=>`<div class="card"><div class="portrait">${D([...re(b.name,e.lang)][0]??"?")}</div><h3>${t(b.role)} · ${t(b.name)}</h3>
      <div class="muted">${b.traits.map(t).join(" · ")}</div>
      <table>${n(m.rapport,String(Math.round(b.rapport)))}${n(m.standing,String(Math.round(b.standing)))}
      ${n(m.disciplineRisk,re(b.risk,e.lang))}${n(m.shortcuts,String(b.shortcuts))}</table></div>`).join("")+(o.falls.length?`<h2>${t(m.falls)}</h2>${o.falls.map(b=>`<div class="muted">${b.at}${Q(e.lang)}${t(b.leader)} → ${t(b.replacedBy)}</div>`).join("")}`:"")+`<h2>${t(m.held)}</h2>`+a.held.map(b=>`<div>${b.at}${Q(e.lang)}${b.score.toFixed(2)} ${t(b.pass?m.pass:m.fail)}${b.vetoed?` · ${t(m.vetoed)}`:""}</div>`).join("")}const S_={building:m_,budget:w_,population:__,economy:v_,politics:$_};function z_(e){const t=e.ui.drawer;if(!t)return"";const n=t==="readiness"?Y(e.lang)(m.bar):Y(e.lang)(St[t]),r=t==="readiness"?g_(e):S_[t](e);return`<div class="drawer-head"><h2>${n}</h2>${go(e.lang,"closeDrawer")}</div><div class="drawer-body">${r}</div>`}function M_(e){const{x:t,slice:n}=e,r=Y(e.lang),s=Be(e.lang);if(t.mode!=="over")return;const o=f0(t.state,n),i=t.state.ended?.reason,a=!!o&&(o.growth.residents>=1.5||o.growth.gdp>=2),c=Nt(t.state,n).held,l=o?`<div class="verdict-summary">
    <p>${r(a?m.verdictGrew:m.verdictStagnant)}</p>
    <p>${r(o.fiscalTest.balance>=0?m.verdictFiscalGood:a&&o.ledger.debtOutstanding>0?m.verdictFiscalBad:m.verdictFiscalDeficit)}</p>
    <p>${r(c.length&&c.every(d=>d.pass)?m.verdictReviewsGood:m.verdictReviewsMixed)}</p></div>`:"";return`${vs(e.lang)}<h1>${r(m.verdict)}</h1>
    ${i==="failure"||i==="recalled"?`<div class="err">${r(i==="failure"?m.failure:m.recalled)}</div>`:l}
    ${o?`<h2>${r(m.growth)}</h2><table>${s(m.residents,`×${o.growth.residents.toFixed(2)}`)}${s(m.gdpYear,`×${o.growth.gdp.toFixed(2)}`)}
      ${s(m.reserve,R(o.ledger.reserve))}${s(m.debt,R(o.ledger.debtOutstanding))}${s(m.arrears,R(o.ledger.arrears))}
      ${s(m.scrutiny,x(o.scrutiny))}${s(m.illegalShare,K(o.illegalShare))}
      ${s(m.fiscalTest,R(o.fiscalTest.balance))}${s(m.debtService,R(o.fiscalTest.debtService))}
      ${s(m.bankShare,K(o.bankShare))}${s(m.debtToRevenue,o.debtToRevenue.toFixed(2))}
      ${s(m.briefingLoan,R(o.briefingLoan))}
      ${s(m.wage,R(o.wageMonth))}${s(m.sheds,x(o.shedBeds))}
      ${s(m.forexBurned,`$${x(o.forex.burnedUsd)} · $${x(o.forex.earnedUsd)} · $${x(o.forex.quotaUsd)}`)}</table>`:`<div class="muted">${r(m.ended)} · ${pe(t.state.date)}</div>`}
    ${o?(()=>{const d=n.params.climate.failure_threshold,u=pa(t.state,n),h=(p,g,w)=>{const _=w?(100*Math.abs(g-p)).toFixed(1):x(Math.abs(g-p));return p<=g?e.lang==="zh"?`未超线 · 余量 ${_}${w?` ${r(m.points)}`:""}`:`within · ${_}${w?" pts":""} below limit`:e.lang==="zh"?`超线 · +${_}${w?` ${r(m.points)}`:""}`:`over · +${_}${w?" pts":""}`};return`<h2>${r(m.verdictMargins)}</h2><table>
        ${s(m.riskLine,x(d))}
        ${s(m.scrutiny,`${x(o.scrutiny)} / ${x(d)} · ${r(o.scrutiny<=d?m.within:m.over)}`)}
        ${s(m.margin,h(o.scrutiny,d,!1))}
        ${s(m.illegalShare,`${K(o.illegalShare)} / ${K(u)} · ${r(o.illegalShare<=u?m.within:m.over)}`)}
        ${s(m.margin,h(o.illegalShare,u,!0))}</table>`})():""}
    <h2>${r(m.held)}</h2>${Nt(t.state,n).held.map(d=>`<div>${d.at}${Q(e.lang)}${d.score.toFixed(2)} ${r(d.pass?m.pass:m.fail)}</div>`).join("")}
    <div class="opts"><button data-act="inspectMap">${r(m.inspectMap)}</button><button class="go" data-act="restart">${r(m.restart)}</button></div>`}function E_(e,t){const{x:n,slice:r,lang:s}=e,o=n.state,i=_=>re(_,s),a=o.zones.find(_=>_.runs.some(([$,b,k])=>$===t.y&&t.x>=b&&t.x<=k)),c=t.area?ae(o,t.area):void 0;let l=`${t.x},${t.y}${c?` · ${i(c)}`:""}${a?` · ${i(At(o,r,a.id))}`:""}`;if(e.ui.tool==="zone"){const _=a?a.use:e.ui.opts.use;l+=` · ${i(m.zoneTypeActive)}${Q(s)}${i(Vt[_]??{zh:_,en:_})}`}const d=r.startSites.find(_=>_.cell[0]===t.x&&_.cell[1]===t.y),u=d&&xu(d,c);u&&(l+=` · ${i(u)}`);const h=t.y*o.grid.width+t.x,p=r.tick.landcover?Ae(r.tick.landcover,h):void 0;p&&(l+=` · ${i(m.landCover)}${Q(s)}${i(Ot[p]??{zh:p,en:p})}`);for(const _ of r.startNetwork.routes)_.cells.includes(h)&&(l+=` · ${Tt(_.name)} · ${i(m.temporaryAlignment)}`);if(e.ui.tool==="power"||e.ui.tool==="station"||e.ui.tool==="facility")return l;const g=Fe(o,r).spatial,w=Fu(o,r,h);if(w)return`${l} · ${i(w)}`;if(a){const _=g.frontage.get(h);l+=_?` · ${i(m.roadAccess)}${Q(s)}${_.depth}/${r.startNetwork.maxFrontageDepth}`:` · ${i(m.noRoadAccess)}`}else{const _=Ps(g.roads,[h],r.startNetwork.maxFrontageDepth).get(h);l+=_?` · ${i(m.frontageIfZoned)}${Q(s)}${i(m.depth)} ${_.depth}/${r.startNetwork.maxFrontageDepth}`:` · ${i(m.noFrontageNear)} (${r.startNetwork.maxFrontageDepth})`}return l}const Ce=e=>t=>D(re(t,e)),lf=(e,t)=>`<div class="menu-guide" role="group" aria-label="${Ce(e)(m.guidance)}">
  <button data-act="guidanceSet" data-mode="full" class="${t==="full"?"sel":""}">${Ce(e)(m.guidanceFullOption)}</button>
  <button data-act="guidanceSet" data-mode="low" class="${t==="low"?"sel":""}">${Ce(e)(m.guidanceLowOption)}</button>
</div>`;function yi(e,t){return t?`<div class="${t.warn?"err":"muted"} menu-note">${Ce(e)(t.what)}${t.detail?` · ${D(t.detail)}`:""}</div>`:""}const df=(e,t)=>t==="auto"?Ce(e)(G.auto):`${Ce(e)(G.slot)} ${t}`,uf=(e,t)=>`${pe(t.date)} · ${Ce(e)(G.turnShort)}${t.turn+1}${Ce(e)(G.turnSuffix)}`;function ff(e,t,n,r){const s=Ce(e);return`<table class="slots">${Z3.map(o=>{const i=t.find(u=>u.slot===o),a=n&&o!=="auto"?`<button data-act="menuSave" data-slot="${o}" ${r?"":"disabled"}>${s(G.save)}</button>`:"",c=i?`<button data-act="menuLoad" data-slot="${o}">${s(G.load)}</button>`:"",l=i&&o!=="auto"?`<button class="minor" data-act="menuDelete" data-slot="${o}" title="${s(G.delete)}">×</button>`:"",d=i?`${uf(e,i)}${i.contentMatches?"":' <span class="err">*</span>'}`:`<span class="muted">${s(G.empty)}</span>`;return`<tr><th>${df(e,o)}</th><td>${d}</td><td class="slot-acts">${a}${c}${l}</td></tr>`}).join("")}</table>`}const hf=(e,t,n)=>`<div class="menu-files">
  ${t?`<button data-act="menuExport" ${n?"":"disabled"}>${Ce(e)(G.exportFile)}</button>`:""}
  <button data-act="menuImport">${Ce(e)(G.importFile)}</button></div>`;function x_(e,t,n,r,s,o="full"){const i=Ce(e);return t==="load"?`${vs(e)}<h1>${i(G.load)}</h1>${ff(e,n,!1,!1)}
      ${hf(e,!1,!1)}${yi(e,s)}
      <button class="menu-back" data-act="menuHome">${i(G.back)}</button>`:`${vs(e)}<h1 class="menu-title">${i(G.title)}</h1><div class="menu-sub">${i(G.subtitle)}</div>
    <div class="menu-buttons">
      <button class="go" data-act="menuNew">${i(G.newGame)}</button>
      ${r?`<button data-act="menuLoad" data-slot="${r.slot}">${i(G.continue)} · ${df(e,r.slot)} · ${uf(e,r)}</button>`:""}
      <button data-act="menuLoadPage">${i(G.load)}</button>
      <button data-act="menuPilot">${i(G.pilot)}</button>
    </div>${lf(e,o)}${yi(e,s)}`}function T_(e,t,n,r,s="full"){const o=Ce(e),i=Ar(t);return`<h1>${o(G.game)}</h1>
    ${i?"":`<div class="muted">${o(G.saveOnlyAtTurnStart)}</div>`}
    ${ff(e,n,!0,i)}${hf(e,!0,i)}
    <div class="muted">${o(G.autosaveNote)}</div>${lf(e,s)}${yi(e,r)}
    <div class="menu-foot"><button class="go" data-act="gameMenuClose">${o(G.resume)}</button>
    <button data-act="menuHome" title="${o(G.leaveWarning)}">${o(G.mainMenu)}</button></div>`}const Z=e=>document.getElementById(e),be=ew(),j_=JSON.parse(Ca("data/starts/slice_city_border.json")),pf=Number(new URLSearchParams(location.search).get("seed")??1)||1;let ge=pg(location.search,mg());Xu(ge);let A=ci(be,pf);const mf=K4(Ca("data/starts/slice_historical_zones.json"),A.state.grid.width),z=Ww(be);let H=null,U=null,tr=null,hn,ks=!1;const Sn=new jw;let wo=null,Rt,He=!1,ze=!1,Ua=!1,Ft=0;const Ye=()=>He&&Rt?Rt:Xe,Wa=()=>U?.points.at(-1)??H?.gesture.to??(z.selected&&[z.selected.x,z.selected.y]);let Ie=null,Bt=null,Dt={x:0,y:0},nr=!1,rr=!1,yl=null,sr=-1,$e="home",Oe=!1,me;const C_=e=>be.startSites.find(t=>t.cell[0]===e.x&&t.cell[1]===e.y),gf=()=>({slice:be,x:A,ui:z,lang:ge,historical:mf??void 0,selectedSite:z.selected?C_(z.selected):void 0}),$s=e=>Ra.includes(e),O_=e=>e==="power"||e==="station"||e==="facility";function wf(){if(!(O_(z.tool)&&A.mode==="turn"&&!z.briefing&&!z.decisions&&!z.drawer&&Ie!==null)||!Ie||H||U){Bt=null,Ye().setGhost(null);return}Bt=Or(A,z.opts,{tool:z.tool,from:[Ie.x,Ie.y],to:[Ie.x,Ie.y]});const t=Bt.kind==="actions"?Bt.preview.placements?.[0]:void 0,n=t?.source==="missing"?void 0:t?.attach,r=Te(Ie.x,Ie.y,A.state.grid);Ye().setGhost({cell:r,ok:Bt.kind==="actions",...n?{attach:n}:{}})}function _f(e,t=F3(A,e)){const n=of(A,t,ge);(!n||window.confirm(`${n}

${ke.confirm[ge]}`))&&(A=Zu(A,e))}function yf(e){H=null,e.kind==="dequeue"?_f(e.index,e.impact):A=Ia(A,e),ne()}function Ut(){if(!A.error||z.tool!=="road"&&z.tool!=="station")return;const{error:e,...t}=A;A=t}function bl(e,t,n){H?.suspended||ze||U||(H||Ut(),delete z.accessStart,H=xw(z.tool,[e.x,e.y],[t.x,t.y]),n?yf(po(A,z.opts,H)):ne())}function tt(e){U=e,z.reviewMode=!!e,hn=void 0,ks=!1,Sn.clear(),tr=null}function Ka(e){if(!(!U||ze||$e||Oe||z.decisions||z.briefing||z.drawer)){if(Ye().cancelDrag(),Sn.clear(),e==="reviewCancel")tt(null);else if(e==="reviewUndo")tt(Mw(U));else if(e==="reviewCycle"){const t=Ew(A,U);if(t===U)return;tt(t)}else if(e==="reviewQueue"&&U.points.length){const t=H3(A,z.opts,U);t.kind==="actions"&&JSON.stringify(t)===hn&&(A=Ia(A,t),tt(K3(U.tool)))}ne()}}function A_(e){if(!U||!tr?.review)return;const t=U.points.at(-1),n=e&&[e.x,e.y],r=!n||t&&t[0]===n[0]&&t[1]===n[1]?[]:t&&U.tool==="road"?Pa([t,n]):[n];Ye().setScene({...tr,review:{...tr.review,hoverPath:r}})}function Ss(){z.briefing=!1,wt(A).length&&!z.tutorial&&(z.decisions=!0,z.drawer=null)}const bf={interrupt:()=>Sn.clear(),point:(e,t)=>{if(!U||ze||$e||Oe||z.decisions||z.briefing||z.drawer||A.mode!=="turn")return;const n=[e.x,e.y];if(U.tool==="road"&&Sn.confirm(n,t))return Ka("reviewQueue");const r=zw(A,U,n);r!==U&&(Ut(),delete z.accessStart,U=r,hn=void 0,ks=!1,ne())},hover:(e,t)=>{Dt=t;const n=Ie?.x!==e?.x||Ie?.y!==e?.y;if(Ie=e?{x:e.x,y:e.y}:null,!(U&&!n)){if(Z("hover").textContent=e?E_(gf(),e):"",U){A_(e);return}wf(),$f()}},click:e=>{if(!(H?.suspended||ze||U)){if(z.briefing){Ss(),ne();return}if($s(z.tool)&&A.mode==="turn"){bl(e,e,!0);return}z.selected={x:e.x,y:e.y},e.area&&(z.area=e.area),ne()}},drag:(e,t,n)=>{z.briefing&&Ss(),A.mode==="turn"&&bl(e,t,n)},cancel:()=>{H&&!H.suspended&&(H=null,ne())}},Xe=new pw(Z("map"),be,A.state,j_,bf);function vf(){Sn.clear(),H&&!H.suspended&&(wo=G3(A,po(A,z.opts,H)),H=Tw(H)),Ye().cancelDrag(),Ye().setGhost(null),Ie=null,Bt=null,Z("hover").textContent=""}function bi(e){He=e,Z("map").hidden=e,Z("city").hidden=!e,Xe.setActive(!e),Rt?.setActive(e)}function zs(e=!1){Ft++,ze=!1,Ua=e,e||(H=null,wo=null,tt(null),z.tool="select"),vf(),bi(!1),Rt?.dispose(),Rt=void 0;const t=Z("city");t.replaceWith(t.cloneNode(!1))}async function kf(){if($e||Oe||z.decisions||z.briefing&&A.mode==="turn"||Z("verdict").style.display==="flex")return;if(ze){Ft++,ze=!1,ne();return}const e=Wa();if(!(!He&&!e)){if(vf(),He){bi(!1),ne();return}if(!Rt&&e){const t=++Ft;ze=!0,ne();const n=()=>{t===Ft&&(zs(!0),ne())};try{const{createLiveView:r}=await $l(async()=>{const{createLiveView:o}=await import("./campaign-three-f4JeJG6m.js");return{createLiveView:o}},__vite__mapDeps([0,1,2]),import.meta.url);if(t!==Ft)return;const s=r(Z("city"),be,bf,e,n);if(t!==Ft){s.dispose();return}Rt=s,ze=!1,Ua=!1}catch(r){console.warn("Campaign 3D",r),n();return}}bi(!0),ne()}}function ns(e){He?Rt.jump(e):Xe.centerOn([e],innerWidth/2,innerHeight/2,18)}function N_(){const e=Z("tutorial");e.addEventListener("pointerdown",t=>{if(!t.target.closest(".tuthead")||t.target.closest("button"))return;t.preventDefault();const n=e.getBoundingClientRect(),r=t.clientX,s=t.clientY;e.setPointerCapture(t.pointerId);const o=a=>{const c=Math.max(8,Math.min(innerWidth-n.width-8,n.left+a.clientX-r)),l=Math.max(8,Math.min(innerHeight-n.height-8,n.top+a.clientY-s));e.style.setProperty("--guide-left",`${c}px`),e.style.top=`${l}px`},i=a=>{e.removeEventListener("pointermove",o),e.removeEventListener("pointerup",i);try{e.releasePointerCapture(a.pointerId)}catch{}};e.addEventListener("pointermove",o),e.addEventListener("pointerup",i)})}N_();function $f(e=null){const t=Z("preview"),n=H?.suspended?null:e??Bt;if(H&&!H.suspended&&!e)return;if(!n||n.kind==="none"){t.style.display="none";return}t.innerHTML=af(n,{x:A,lang:ge,slice:be}),t.style.display="block";const r=t.offsetWidth||240,s=t.offsetHeight||120,o=Dt.x+16+r>innerWidth-8?Dt.x-r-16:Dt.x+16,i=Dt.y+16+s>innerHeight-8?Dt.y-s-16:Dt.y+16;t.style.left=`${Math.max(8,Math.min(innerWidth-r-8,o))}px`,t.style.top=`${Math.max(8,Math.min(innerHeight-s-8,i))}px`}function vl(e){ge=e,Xu(e);try{history.replaceState(history.state,"",`${location.pathname}${gg(location.search,e)}${location.hash}`)}catch{}ne()}const Ne=(e,t)=>{const n=Z(e);n.innerHTML=t,n.style.display=t?"":"none"};function R_(e){document.querySelectorAll(".tut-focus").forEach(t=>t.classList.remove("tut-focus")),e&&document.querySelectorAll(e).forEach(t=>t.classList.add("tut-focus"))}function Sf(){const e=Math.round(Z("chips").getBoundingClientRect().top-8);document.documentElement.style.setProperty("--panel-bottom",`${Math.max(180,e)}px`)}window.addEventListener("resize",Sf);function ne(){U&&A.mode!=="turn"&&tt(null),A.mode!=="turn"&&$s(z.tool)&&(z.tool="select"),A.mode==="paused"&&wt(A).length&&(z.decisions=!0,z.drawer=null),(z.decisions||z.briefing&&A.mode==="turn")&&(z.drawer=null);const e=gf(),t=!U&&A.mode==="turn"&&!z.briefing&&!z.decisions&&!z.drawer?Da(A,z,be):void 0;t&&(z.tutorialStep=t.step),document.documentElement.lang=Yw(ge),document.title=Vw(ge),Ne("quarter",Zw(e)),Ne("cue",Jw(e));const n=U?.points.length?U:null,r=n?H3(A,z.opts,n):H&&(H.suspended?V3(A,z.opts,H,wo):po(A,z.opts,H));if(n){const _=JSON.stringify(r);hn!==void 0&&hn!==_&&(ks=!0),hn=_}const s=H?.suspended&&r?af(r,e):null;Ne("overlay",mw(ge,He,ze,Ua,Wa(),s)+(He||s!==null||n?"":Qw(e))),z.selected&&Z("overlay").querySelector("details")?.removeAttribute("open");const o=document.activeElement?.closest("#inspector [data-act]")?.dataset.act;if(Ne("inspector",n&&r?d_(r,e,{tool:n.tool,points:n.points,...n.attach?{attach:n.attach}:{},choices:n.tool==="station"?Na(A,n.points[0]).length:0,changed:ks}):s===null&&!U?u_(e):""),o&&n&&Z("inspector").querySelector(`[data-act="${o}"]`)?.focus({preventScroll:!0}),Ne("rail",i_(e)),Ne("flyout",s!==null||n||z.tool==="select"||z.drawer?"":a_(e)),He){const _=Z("flyout").querySelector('[data-ui="guide"]');_&&(_.disabled=!0,_.parentElement?.append(ge==="zh"?"（仅二维）":" (2D only)"))}Ne("chips",Xw(e)),Sf(),Ne("stack",r_(e));const i=Z("drawer").querySelector(".drawer-body"),a=z.drawer&&z.drawer===yl?i?.scrollTop:void 0;if(Ne("drawer",z_(e)),z.drawer&&a!==void 0){const _=Z("drawer").querySelector(".drawer-body");_&&(_.scrollTop=a)}yl=z.drawer,Ne("tutorial",t?s_(e):""),R_(t?.target);const c=Z("decisions"),l=c.querySelector("details.more")?.open,d=c.querySelector(".modal-body")?.scrollTop;Ne("decisions",z.decisions?h_(e):"");const u=z.briefing&&A.mode==="turn"&&!z.decisions;if(Ne("briefing",u?f_(e):""),u&&!nr){const _=Z("briefing").querySelector(".modal-body");_&&(_.scrollTop=0)}if(z.decisions&&!rr){const _=c.querySelector(".modal-body");_&&(_.scrollTop=0),nr&&!wt(A).length&&c.querySelector("[data-open-offer]")?.scrollIntoView({block:"start"})}else if(z.decisions&&rr){const _=Z("decisions").querySelector(".modal-body"),$=Z("decisions").querySelector("details.more");$&&l!==void 0&&($.open=l),_&&d!==void 0&&(_.scrollTop=d)}nr=u,rr=z.decisions,Z("dim").style.display=u||z.decisions?"block":"none";const h=t?.cells?.map(([_,$])=>Te(_,$,A.state.grid))??null,p=ow(A,be,{layer:z.layer,guide:z.guide,historical:mf,plan:r,selected:z.accessStart||s===null&&!U?z.selected:null,suggestion:z.accessStart,...U?{review:{points:U.points,path:U.tool==="road"?Pa(U.points):U.points,hoverPath:[],...U.attach?{attach:U.attach}:{}}}:{},previewCells:H?[Te(...H.gesture.to,A.state.grid)]:void 0,tutorial:h?{cells:h,label:ge==="zh"?m.startHere.zh:m.startHere.en}:null}),g=Ye();tr=U?p:null,g.setScene(p),g.setPointMode(!!U),g.setDrawMode(!H?.suspended&&!ze&&$s(z.tool)&&A.mode==="turn"),g.setZoneMode(z.tool==="zone"&&A.mode==="turn"),(H?.suspended||ze||n)&&document.querySelectorAll('#rail button, #flyout button, #flyout select, #flyout input, [data-act="submit"], [data-act="showGap"], [data-act="tutorialBlock"]').forEach(_=>_.disabled=!0),wf(),t?.step===3&&sr!==3?(He?ns(wi):Xe.centerOn(t.cells??[]),sr=3):t?.step!==3&&(sr=-1),$f(U?null:r);const w=M_(e);w===void 0||$e||Oe||z.inspectVerdict?Z("verdict").style.display="none":(Z("verdictBody").innerHTML=w,Z("verdict").style.display="flex"),L_()}function L_(){const e=tf(be);$e?(Z("mainmenuBody").innerHTML=x_(ge,$e,e,Bw(be),me,z.guidanceMode),Z("mainmenu").style.display="flex"):Z("mainmenu").style.display="none",Oe&&!$e?(Z("gamemenuBody").innerHTML=T_(ge,A,e,me,z.guidanceMode),Z("gamemenu").style.display="flex"):Z("gamemenu").style.display="none"}function kl(e){if(z.guidanceMode=e,e==="low"){const t=new Set(z.seenUnlocks);for(const n of gr)A.state.events.unlocked.includes(n.key)&&t.add(n.key);z.seenUnlocks=[...t]}Pw(e)}const Ha=()=>({guidanceMode:z.guidanceMode,seenTips:z.seenTips,seenUnlocks:z.seenUnlocks});function Vn(e){z.seenTips.includes(e)||(z.seenTips=[...z.seenTips,e])}function zf(e,t,n){zs(),A=e,z.briefing=!0,z.selected=null,z.drawer=null,z.inspectVerdict=!1,t?(z.seenTips=[],z.seenUnlocks=[],z.tutorial=z.guidanceMode==="full"):(n&&(z.guidanceMode=n.guidanceMode,z.seenTips=[...n.seenTips],z.seenUnlocks=[...n.seenUnlocks]),z.tutorial=!1),z.tutorialStep=0,z.scrutinySeen=!t&&A.state.climate.scrutiny>0,z.sezReported=!t&&A.state.sez.opened!==void 0,nr=!1,rr=!1,sr=-1}function Mf(e,t){if(e===void 0){me={what:G.badFile,detail:t,warn:!0};return}try{const{session:n,contentMatches:r,ui:s}=qw(be,e);zf(n,!1,s),$e=null,Oe=!1,me=r?void 0:{what:G.otherContent,warn:!0},r||(Oe=!0)}catch(n){me={what:G.badFile,detail:n instanceof Error?n.message:String(n),warn:!0}}}function I_(){Ar(A)&&nf(A,"auto",new Date().toISOString(),void 0,Ha())}function P_(){if(!Ar(A)){me={what:G.saveOnlyAtTurnStart,warn:!0};return}const e=URL.createObjectURL(new Blob([X3(A,Ha())],{type:"application/json"})),t=document.createElement("a");t.href=e,t.download=Uw(A.state),document.body.appendChild(t),t.click(),t.remove(),setTimeout(()=>URL.revokeObjectURL(e),0),me={what:G.saved,detail:t.download}}Z("importFile").addEventListener("change",async e=>{const t=e.target,n=t.files?.[0];t.value="",n&&(Mf(await n.text(),n.name),ne())});const Re=e=>{A=Yu(A,e),ne()};document.addEventListener("click",e=>{const t=e.target.closest("[data-act]");if(!t)return;const n=t.dataset;switch(Sn.clear(),delete z.toast,["quickMode","reviewMode","switchView","jump","lang"].includes(n.act)||delete z.accessStart,n.act){case"findRoadAccess":{if(H||U?.points.length||z.tool!=="road"&&z.tool!=="station")return;if(Ut(),z.accessStart=vw(A,z.opts,z.tool,z.selected?[z.selected.x,z.selected.y]:wi)??null,z.accessStart){const[r,s]=z.accessStart.start;z.selected={x:r,y:s},ns(z.accessStart.start)}break}case"reviewMode":Ut(),!H&&(z.tool==="road"||z.tool==="station")&&tt(K3(z.tool));break;case"quickMode":Ut(),tt(null);break;case"reviewQueue":case"reviewUndo":case"reviewCancel":case"reviewCycle":Ka(n.act);return;case"switchView":kf();return;case"jump":{const r=Wa();r&&ns(r);return}case"finishDraft":H?.suspended&&yf(V3(A,z.opts,H,wo));return;case"cancelDraft":H=null;break;case"menuPilot":t.setAttribute("disabled",""),$l(async()=>{const{mountPilot:r}=await import("./mount-4Jrjua68.js");return{mountPilot:r}},__vite__mapDeps([3,2,4]),import.meta.url).then(({mountPilot:r})=>{t.isConnected&&r(be,ge,vl)}).catch(r=>{console.error(r),me={what:G.pilotError,warn:!0},ne()}).finally(()=>t.removeAttribute("disabled"));return;case"menuNew":zf(ci(be,pf),!0),$e=null,me=void 0;break;case"menuLoadPage":$e="load",me=void 0;break;case"menuHome":zs(),$e="home",Oe=!1,me=void 0;break;case"menuLoad":Mf(Dw(n.slot),n.slot??"");break;case"menuDelete":Fw(n.slot),me=void 0;break;case"menuSave":me=Ar(A)?nf(A,n.slot,new Date().toISOString(),void 0,Ha())?{what:G.saved,detail:`${q_(n.slot)}`}:{what:G.storageFull,warn:!0}:{what:G.saveOnlyAtTurnStart,warn:!0};break;case"menuExport":P_();break;case"menuImport":Z("importFile").click();return;case"gameMenu":ze&&(Ft++,ze=!1),Oe=!0,me=void 0;break;case"gameMenuClose":Oe=!1,me=void 0;break;case"lang":li(n.lang)&&n.lang!==ge&&vl(n.lang);return;case"tool":tt(null),z.tool=n.tool,H=null,z.drawer=null,Ut(),delete z.opts.pace,z.briefing=!1,z.decisions=!1,!He&&$s(z.tool)&&A.mode==="turn"&&Xe.ensureBuildView();break;case"showGap":{tt(null);const r=Number(n.x),s=Number(n.y);if(z.tool="road",H=null,z.drawer=null,z.decisions=!1,z.briefing=!1,Ut(),He){ns([r,s]);break}Xe.ensureBuildView(),Xe.centerOn([[r,s]],innerWidth*.66,innerHeight*.56,12);break}case"mapFitPlayable":Xe.fitPlayable();return;case"mapFitAll":Xe.fitAll();return;case"mapZoomIn":Ye().zoomBy(1.25);return;case"mapZoomOut":Ye().zoomBy(1/1.25);return;case"focusArea":z.selected=null,Xe.focusArea(Number(n.id));break;case"use":z.opts.use=n.use;break;case"roadClass":z.opts.roadClass=n.cls;break;case"intensity":z.opts.intensity=n.tier;break;case"pace":n.pace==="normal"?delete z.opts.pace:z.opts.pace=n.pace;break;case"drawer":if(z.decisions&&wt(A).length)return;z.drawer=z.drawer===n.drawer?null:n.drawer,z.drawer!==null&&(z.briefing=!1,z.decisions=!1);break;case"closeDrawer":z.drawer=null;break;case"bottleneck":{if(z.decisions&&wt(A).length)return;n.overlay&&(z.layer=n.overlay),z.drawer=n.drawer??null,z.decisions=!1,z.briefing=!1;break}case"decisions":z.decisions=!z.decisions,z.briefing=!1,z.decisions&&(z.drawer=null);break;case"closeDecisions":z.decisions=!1;break;case"briefing":z.briefing=!0,z.decisions=!1,z.drawer=null;break;case"toMap":Ss();break;case"inspectMap":z.inspectVerdict=!0,z.drawer=null,z.decisions=!1,z.briefing=!1;break;case"showVerdict":z.inspectVerdict=!1;break;case"unselect":z.selected=null;break;case"tutorialNext":z.tutorial=!0,z.tutorialStep=1;break;case"tutorialBlock":A=Ia(A,Or(A,z.opts,{tool:"zone",from:wi,to:Ow}));break;case"tutorialDone":z.tutorial=!1;break;case"scrutinyDone":z.scrutinySeen=!0;break;case"sezDone":z.sezReported=!0;break;case"guidance":kl(z.guidanceMode==="full"?"low":"full");break;case"guidanceSet":(n.mode==="full"||n.mode==="low")&&kl(n.mode);break;case"tipDone":n.tip&&Vn(n.tip);break;case"tipDrawer":n.tip&&Vn(n.tip),z.drawer=n.drawer??null,z.briefing=!1,z.decisions=!1;break;case"dismissUnlock":{const r=n.key;z.seenUnlocks.includes(r)||(z.seenUnlocks=[...z.seenUnlocks,r]);const s=gl(r);s&&Vn(s);break}case"unlock":{const r=n.key;z.seenUnlocks.includes(r)||(z.seenUnlocks=[...z.seenUnlocks,r]);const s=gl(r);s&&Vn(s),z.drawer=n.drawer??null,z.decisions=!1,z.briefing=!1;break}case"choose":A=ig(A,n.card,n.opt,n.group==="1");break;case"clearAnswer":A=ag(A,(n.ids??"").split(",").filter(Boolean));break;case"dequeue":_f(Number(n.k));break;case"submit":{const r=A.turnStart;A=lg(A),A.turnStart!==r&&A.mode==="turn"&&(z.briefing=!0,z.decisions=!1,z.drawer=null,I_()),A.mode==="paused"&&(z.decisions=!0,z.drawer=null),A.mode==="over"&&(z.decisions=!1,z.drawer=null);break}case"enforce":return Re({type:"set_enforcement",level:n.v});case"quota":return Re({type:"set_import_quota",level:n.v});case"permit":return Re({type:"set_permit_regime",regime:n.v});case"cancel":return Re({type:"cancel_project",project:Number(n.id)});case"team":return Re({type:"contract_team",team:n.id,mode:"pool"});case"buyPower":{const r=Number(n.kw);return z.toast={zh:`+${r} kW · ${m.powerBuyQueued.zh}`,en:`+${r} kW · ${m.powerBuyQueued.en}`},Re({type:"buy_power",kw:r})}case"drawCredit":{const r=Number(n.amount);return z.toast={zh:`+¥${r.toLocaleString("en-US")} · ${m.creditQueued.zh}`,en:`+¥${r.toLocaleString("en-US")} · ${m.creditQueued.en}`},Re({type:"draw_credit",amount:r})}case"repayLoan":return Re({type:"repay_loans",amount:Number(n.amount)});case"villageUpgrade":return Re({type:"commit_project",template:"project.village_upgrade",area:Number(n.area)});case"pauseOrder":return Re({type:"set_works_paused",order:Number(n.id),paused:n.paused==="1"});case"orderCrews":{const r=Number(n.id),s=Number(n.crews);return A={...A,queue:A.queue.filter(o=>!(o.type==="set_works_crews"&&o.order===r))},Re({type:"set_works_crews",order:r,crews:s})}case"cancelOrder":return Re({type:"cancel_works",order:Number(n.id)});case"restart":zs(),A=ci(be,A.seed),z.briefing=!0,z.selected=null,z.drawer=null,z.inspectVerdict=!1,z.tutorial=z.guidanceMode==="full",z.tutorialStep=0,z.scrutinySeen=!1,z.sezReported=!1,z.seenTips=[],z.seenUnlocks=[],nr=!1,rr=!1,sr=-1;break}ne()});document.addEventListener("change",e=>{const t=e.target;switch(t.dataset.ui){case"layer":{const n=z.layer==="plan_1984";z.layer=t.value,z.layer==="plan_1984"?z.guide=!0:n&&(z.guide=!1);break}case"facility":z.opts.facility=t.value;break;case"planOnly":z.opts.planOnly=t.checked;break;case"guide":z.guide=t.checked,t.checked?z.layer="plan_1984":z.layer==="plan_1984"&&(z.layer="areas");break;case"details":z.details=t.checked;break;case"area":z.area=Number(t.value);break;default:return}ne()});document.addEventListener("keydown",e=>{if(U&&!$e&&!Oe&&!z.decisions&&!z.briefing&&!z.drawer){const t=e.target;if(e.repeat||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||t.closest?.("input, textarea, select, [contenteditable]"))return;const n=e.key.toLowerCase(),r=n==="escape"?"reviewCancel":n==="backspace"?"reviewUndo":n==="r"&&U.tool==="station"?"reviewCycle":n==="enter"&&!t.closest?.("button, a, summary")?"reviewQueue":null;if(r){e.preventDefault(),Ka(r);return}}if(e.key.toLowerCase()==="v"&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.repeat&&!e.isComposing&&!e.target.closest?.("input, textarea, select, [contenteditable]")){kf();return}if(e.key==="Escape"){if($e){$e==="load"&&($e="home",me=void 0,ne());return}if(Oe){Oe=!1,me=void 0,ne();return}if(H||Ye().isDragging()){H=null,Ye().cancelDrag(),ne();return}if(A.mode==="turn"&&!z.decisions&&!z.briefing&&!z.drawer){const t=Da(A,z,be);if(t?.tip){Vn(t.tip),ne();return}}if(z.decisions)if(!wt(A).length)z.decisions=!1;else return;else z.drawer?z.drawer=null:z.briefing?Ss():z.selected?(z.selected=null,delete z.accessStart):z.tool="select";ne()}});const q_=e=>e==="auto"?ge==="zh"?G.auto.zh:G.auto.en:`${ge==="zh"?G.slot.zh:G.slot.en} ${e??""}`;ne();export{iw as P,Yn as S,$l as _,Ms as a,q as b,Te as c,Bi as d,D_ as e,Mt as f,J as g,sw as h,Gi as i,fa as j,Ml as k,Ae as l,Nu as m,he as n,U_ as o,X as p,p4 as q,g4 as r,W_ as s,y4 as t,F_ as u,_4 as v,w4 as w,B_ as x,K_ as y,Bs as z};
