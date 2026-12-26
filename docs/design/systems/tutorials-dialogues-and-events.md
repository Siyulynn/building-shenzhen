# In-Game Tutorials, Advisor Dialogues, Generic Events and Portraits

Status: v1, design spec and PR 72 audit (`origin/main` `fed7d5d`). Extends [chapters.md](chapters.md) §9 and [main-menu-and-themes.md](main-menu-and-themes.md).

**Boundary:** Pure presentation and content data (`apps/slice-ui/`, `content/slice/`). No simulation logic changes, no calendar-year branches in `packages/sim-core`, no save-format version bump, and zero golden-run drift.

---

## 1. Audit Findings (against `origin/main` PR #72)

Since PR #55, the game has added wetland and shallow-sea reclamation (PRs 58, 61), real school sizing and land-sale funding (PR 62), 1987/1992 plan overlays (PR 65), Overseas Chinese Town self-building zones (PR 67), the real railway corridor and 1987 viaduct (PR 69), 1984 worker dormitories (PR 70), and factory estates / estate companies preparing their own ground (PRs 71–72). Auditing `tutorial.ts`, `strings.ts`, `chapters.yaml`, `events.yaml`, `render.ts`, `bureau.css`, and `assets/` shows five clear gaps:

1. **Inconsistent advisor portraits:** `laoliang.webp` (`480×600`) is a warm hand-inked editorial/ligne-claire portrait inside a stepped dark-brown archival frame over pale banknote guilloché. By contrast, `fang.svg` and `su.svg` (`2.4 KB` raw SVG primitives) look like placeholder geometric cartoons.
2. **Stagnant advisor metadata and flat tutorial tone:**
   - Old Liang's role stays `市革委会办公室` (*Committee office*) all the way to his 1986 retirement, even after the revolutionary committee transitions into the municipal government (`市政府办公室`).
   - `#tutorial .tuthead small` is hidden (`display: none` in `bureau.css`), so players never see Director Fang's or Engineer Su's institutional role when they appear.
   - `chapter.first.page` in `chapters.yaml` still uses the old poetic-fragment line (*"A small border town, a few dirt roads, and a city seal not yet cut."*), conflicting with the anti-blank-slate pillar in [PLAN.md](../../../PLAN.md) §1.
   - Several tips (`tut5Body`, `sezResult`, `tipPowerBuyOnlyBody`, `tipStalledBody`, `tipReviewBody`) read like patch notes (*"The readiness bar retires here"*, *"Substations wait for their own milestone"*) instead of period voices.
3. **Missing advisor beats for PR 67–72 era features & Chapter III:**
   - **Chapter III (1988 `土地与物价`)** has no opening advisor dialogue (`CHAPTER_TIPS` only handles Chapter II).
   - **Factory estates & estate companies (PRs 71–72)** have no advisor beat explaining the historical shift from municipal-only land clearing to development companies building standard factory halls (`标准厂房`) and preparing their own ground.
   - **Overseas Chinese Town (PR 67)** has no Engineer Su beat explaining semi-independent zones where the city supplies arterial roads and power while the zone plans internally.
   - **Worker dormitories vs. family flats (PR 70)** and the **1987 railway viaduct (PR 69)** have no brief contextual advisor beats.
4. **Generic / recurring events freeze in 1979 wording:**
   - `event.budget` fires every January through 1991 still warning *"once the province's grant shrinks"* and referencing *"the Budget drawer"* (`预算抽屉`) even in 1988–91 when the city runs on tens of millions in local tax, customs, and land sales.
   - `event.typhoon`, `event.review_budget`, `event.sweep`, `event.orders_surge` (currently missing a description altogether), `event.orders_slump`, `event.fire`, and `event.petition` repeat identical 1979–80 phrasing across all three chapters.
5. **Cards and dialogues do not visually evolve across eras:**
   - Every decision card (`.card`) and advisor box (`#tutorial`) uses the exact same plain frame whether it is a 1979 red-header directive, a 1985 planning-office technical memo, or a 1989 municipal press/finance dispatch.

---

## 2. Advisor Voices, Roles and Portrait Spec

All advisors remain strictly fictional composites ([PLAN.md](../../../PLAN.md) §11).

### 2.1 Distinct institutional voices & dynamic titles

| Advisor | Active span | Role title (evolves by state) | Period register & vocabulary |
|---|---|---|---|
| **Old Liang (`老梁`)** | Ch. 1 → mid-Ch. 2 (retires 6 months after western land opens) | Before `investors.sez`: `市革委会办公室` / `Committee Office`<br>After `investors.sez`: `市政府办公室` / `Municipal Office` | 1979–85 Guangdong county-to-SEZ pioneer. Direct, earthy, cautious about Beijing's wind. Speaks in `摸底`, `三通一平`, `工棚`, `批文`, `粮票/饭票`, `口岸`. |
| **Director Fang (`方主任`)** | Joins Ch. 2 (`1984`) → Ch. 3 (`1988+`) | `计划与财政办公室` / `Plan & Finance` | Mid-to-late 1980s reform economist & municipal budget cadre. Crisp, quantitative, unsentimental. Speaks in `财政盘子`, `经常性收支`, `外汇留成`, `信贷额度`, `土地有偿出让`, `物价指数`, `开发公司`. |
| **Engineer Su (`苏工`)** | Joins Ch. 2 (`1984`) → Ch. 3 (`1988+`) | `规划与市政工程处` / `Urban Planning & Transit` | Design-institute urban planner & civil engineer transferred south in the mid-80s. Map-minded, citizen- and infrastructure-focused. Speaks in `干道断面`, `公交廊道`, `公共配套`, `红线`, `软基沉降`, `标高`, `跨线桥`. |

### 2.2 Portrait art-direction standard (consistent set)

Replace `fang.svg` and `su.svg` with `fang.webp` and `su.webp` matching `laoliang.webp` exactly:

- **Dimensions & format:** `480 × 600` (`4:5`), `.webp` (`~45–65 KB`), cropped cleanly to the outer cream margin.
- **Shared frame & ground:** Identical stepped notched dark-brown double border (`#412515`) on warm cream margin (`#f6eedb`), pale warm cream interior (`#f6eedc`) with delicate tan banknote guilloché oval-lattice (`#dfd0b2`).
- **Shared rendering grammar:** Hand-inked Chinese editorial / ligne-claire portrait illustration — confident dark-brown/black ink linework, flat muted gouache color fills, expressive natural facial lines, zero photorealism, zero 3D gradients, zero anime stylization, zero embedded text.
- **Character details:**
  - **Old Liang (`laoliang.webp`, kept unchanged):** Late 50s, greying hair, grey knitted cardigan over dark maroon shirt, hands folded on desk.
  - **Director Fang (`fang.webp`, redrawn):** Early-to-mid 40s, neat side-parted dark hair with faint temple grey, classic 1980s dark-rimmed rectangular spectacles, muted slate-grey structured jacket over off-white collared shirt and muted brick-maroon tie, fountain pen clipped in pocket, hand resting on edge of a small ledger.
  - **Engineer Su (`su.webp`, redrawn):** Mid-30s woman, practical chin-to-shoulder dark hair tucked cleanly behind one ear, muted blueprint-teal collared work jacket (`#496f7b`) over off-white collared blouse, holding a neatly rolled paper architectural blueprint scroll in the foreground.
- **Display fix (`bureau.css`):** Restore `#tutorial .tuthead small` so the advisor's name **and** period office role always display (`老梁 · 市革委会办公室` → `老梁 · 市政府办公室` → `方主任 · 计划与财政` → `苏工 · 规划与市政`), and raise portrait display size to `68 × 85 px` on desktop (`52 × 65 px` on narrow screens).

---

## 3. Period-Appropriate Rewrites: Chapter Pages & Tutorials

### 3.1 Chapter opening pages (`content/slice/chapters.yaml`)

Replace the remaining poetic-fragment copy in `chapter.first.page` and give all three playable chapters grounded archival headers (`dispatch_no` / `bureau_stamp` optional fields for period stationery styling):

| Chapter | Revised opening page (`zh` / `en`) |
|---|---|
| **Ch. 1 (`chapter.first`, 1979–83)** | **ZH:** 宝安县改设为深圳市，城区以广九铁路与罗湖口岸旁的深圳墟为起点。眼下财政底子薄、电力和道路都紧，先把首批场地平整出来，稳住出口加工和口岸通道。<br>**EN:** Bao'an County has been reorganized as Shenzhen Municipality around the existing market town beside the Kowloon–Canton Railway and Lo Wu crossing. Funds, roads and power are tight; prepare the first sites and keep export processing and border freight moving. |
| **Ch. 2 (`chapter.second`, 1984–87)** | **ZH:** 特区走过初创期，城区正从罗湖、上步向西铺开。今年7月，市委大院门前将立起“拓荒牛”铜像。往后不只是抢工期，物价、工资、公交与学校都要一并算清。<br>**EN:** The founding years have passed inspection, and construction is pushing west from Luohu and Shangbu. This July a bronze Pioneering Ox statue goes up outside the Party committee gate. From here, rising wages, prices, buses and schools matter as much as cleared sites. |
| **Ch. 3 (`chapter.third`, 1988–91)** | **ZH:** 去年十二月土地拍卖落槌，土地有偿出让步入轨道；与此同时，全国物价加速上涨、信贷趋紧。在更高成本下统筹土地收入、福田开发与口岸运力，守住城市的盘子。<br>**EN:** Following last December's land auction, paid land transfer is entering municipal finance even as nationwide inflation accelerates and credit tightens. Balance land receipts, Futian's expansion and border capacity under steeper costs. |

### 3.2 Cleaning up mechanical / patch-note phrasing in existing tips (`strings.ts`)

Keep every mechanical explanation crystal clear, but speak *in character* and avoid breaking the fourth wall (`"the readiness bar retires here"`, `"wait for their own milestone"`, `"the Budget drawer"`):

- **`sezResult` (Old Liang, 1980-08):** Frame around the State Council's SEZ regulations taking effect: *"特区条例正式公布，招牌挂出去了。……商业用地、干道、电厂、基建信贷和外商洽谈都已放开；筹备阶段的考核到此收口，往后省里按年度指标算总账。"* / *"The Special Zone regulations are in force and the signboard is up. ... Commercial land, avenues, power stations, construction credit and investor talks are now open. Preparation checks close here; from now on the province judges us on the annual review."*
- **`tut5Body` (Old Liang, 1979-Q2):** Keep the exact guidance on readiness, power dips, and road frontage, phrased as a municipal office memo rather than a UI manual.
- **`tipPowerBuyOnlyBody` / `tipPowerSubOnlyBody`:** Replace *"wait for their own milestone"* with *"变电站指标还要等下一批批复"* / *"substations still await their own approval"*.
- **`tipStalledBody` (Old Liang / Engineer Su):** Replace *"A temporary alignment gives frontage only to the cells beside it"* with concrete site phrasing (*"工地停工多半是路没修到地边，或工程款断了；原有土路只够照应路边一排，真要铺开还得把市政道路接进去"*).
- **`tipWenjinduRoadBody` (Old Liang):** Tie directly to cross-border trucks queuing out of Dongmen toward Wenjindu crossing (*"东门往文锦渡口岸还是条沙土路，装货卡车一多就压车"*).

### 3.3 Five new era-specific advisor beats (for PR 67–72 & Chapter III)

All triggered purely by sim state / unlock flags in `tutorial.ts` (zero calendar-year checks in code):

| Tip ID | Advisor | State trigger | Period message summary (`zh` / `en`) |
|---|---|---|---|
| `third-chapter` | **Director Fang** | `chapterIndex(s, slice) >= 2` | **Ch. 3 opening (`物价涨，地价也开了` / `Prices climb, and land pays`):** Explains the 1988 shift—steep inflation and rising construction prices squeeze recurring accounts, while paid land sales and estate companies open new ways to fund roads and schools. |
| `factory-estates` | **Director Fang** | `unlocked(s, 'estates.open')` or first estate-company hall / self-prepared ground (PRs 71–72) | **Standard factory estates (`开发公司进场平地盖厂房` / `Estate companies build ahead`):** Notes that the city no longer has to clear every metre itself—development companies now grade land and put up standard factory halls ahead of investors; municipal crews can focus on arterials, power, and public works. |
| `oct-neighbour` | **Engineer Su** | `event.oct_plan` fired or first `self_run` area visible (PR 67) | **Semi-independent zone (`华侨城自己画图自己建` / `A zone that builds for itself`):** Explains that Overseas Chinese Town answers to its own headquarters and draws its own blocks; the city cannot zone inside, but running a public avenue and power to its edge accelerates its output and links the western corridor. |
| `worker-dorms` | **Engineer Su** | First `housingFor: 'workers'` / dormitory split active (PR 70) | **Dormitories vs. family flats (`宿舍与家属楼要分开算` / `Dormitories and family flats`):** Notes that single factory workers need dense dormitories near workshops, while technicians and long-stay families need flats plus schools and clinics—mixing them up leaves either beds empty or families leaving. |
| `rail-viaduct` | **Engineer Su** | `news.1987q4.rail_viaduct` fired (PR 69) | **Railway moves onto the viaduct (`铁路架空，东西路顺了` / `Trains rise onto the viaduct`):** Notes that raising the Kowloon–Canton tracks clears level-crossing bottlenecks between Luohu and Shangbu, letting east–west bus and freight routes run cleanly across the rail line. |

*(Each new tip follows the existing `historical: true` seeding rule in `seedSeenTips` so loading a later save never spams already-passed beats.)*

---

## 4. Chapter-Evolving Generic & Recurring Events

### 4.1 Architecture (zero sim-core impact)

Keep all simulation effects, option IDs, triggers, and probabilities untouched in `content/slice/events.yaml`. Add an optional, presentation-only `era_variants` map on recurring/emergent events (keyed by chapter id `chapter.first` | `chapter.second` | `chapter.third`, resolved in `apps/slice-ui/src/views.ts` / `render.ts` using `chapterIndex(state, slice)`):

```ts
export interface EventPresentationVariant {
  readonly dispatch?: L;        // period document header, e.g. '市财政局通知' / 'Municipal Finance Notice'
  readonly name?: L;            // optional chapter-specific title override
  readonly description?: L;     // chapter-specific period body
  readonly options?: Readonly<Record<string, L>>; // optional button label flavour
}
```

If a chapter has no variant entry, the event falls back to its base `name` and `description`. Because `sim-core` never reads `era_variants`, golden runs and determinism stay 100% unchanged.

### 4.2 Era progression table for recurring & emergent events

| Event ID | Ch. 1 (`1979–83` · Founding) | Ch. 2 (`1984–87` · Expansion) | Ch. 3 (`1988–91` · Land & Prices) |
|---|---|---|---|
| **`event.budget`** *(Jan, recurring)* | **《年度财政补助与收支核定》** — 省里核定今年基建与经常补助。补助逐年递减，今年排工程须先看经常性收支底账，留出补助退坡后的余地。 *(Fixes the bug where 1988–91 still talks about provincial grants and "the Budget drawer"!)* | **《年度市级财政预算案》** — 特区财政已主要依靠本地税收、外贸留成与银行信贷。工资与公用事业开支年年上涨，安排工程前先核对经常性结余与还本付息。 | **《年度预算与土地收支盘点》** — 物价高企推升市政与建材成本，经常性开支吃紧；土地有偿出让已成为重要工程资金来源，但不可用来垫付长期工资。 |
| **`event.typhoon`** *(Jun–Aug, emergent)* | **《三防办急电：台风袭境》** — 强风掀翻了工地竹棚，雨水冲毁多处土路与在建场地。立即调款抢修可保工期；若暂缓处置，省里会追问工地安全。 | **《防风救灾通报：台风过境》** — 台风迫使高楼塔吊停工，部分变电设施与上步主干道受淹。立即拨款抢通水电道路可稳住企业开工；拖延则会招致上级督查。 | **《三防应急通告：强台风登陆》** — 强台风冲击福田在建工地、口岸货场与新填海堤岸。立刻抢修保全工程与货运通道开销不菲；搁置则会引来严厉问责。 |
| **`event.review_budget`** *(Oct, recurring)* | **《四季度财政调度》** — 省里年底考核临近。压减经常支出能挤出基建资金，但会折损上级信任；保住基本公共服务能缓和审查，却要多留周转现金。 | **《年底考核前预算微调》** — 城区人口大增，学校、诊所与环卫开支刚性上升。削减服务开支可腾挪工程款但伤信任；适度节支留出储备最稳妥；全力保民生可缓和上级关注。 | **《通胀期四季度财政盘整》** — 物价上涨吞噬预算余地，考核在即。压减开支可保重点工程却降信任；保住公共服务与现金储备能稳住审查评分，但基建步子得放缓。 |
| **`event.sweep`** *(Oct, recurring)* | **《考核前市容与工棚整顿》** — 年底检查将近，未经审批的搭棚与村屋加建会被扣分。突击清理能暂时压低可见违建，但费钱且伤民工情绪，突击抽查仍可能露馅。 | **《迎检市容与违建专项整治》** — 城中村抢建出租屋与占道经营增多，年底考核要查秩序。突击整治可短期遮盖账面，但推高怨气，一旦遇上暗访反而扣分更重。 | **《全市违建与治安突击检查应对》** — 关内城中村违建已成规模，年底考核标准更严。突击清查虽可一时应付台面，却会震动租客与村集体情绪，且暗访风险仍在。 |
| **`event.orders_surge`** *(emergent; currently has NO description!)* | **《香港加工订单骤增》** — 港商节日急单涌入，罗湖与上步的“三来一补”厂房满负荷运转，出口与外汇随之走高。 | **《外贸接单回暖》** — 香港转口贸易走旺，特区电子装配与轻工工厂订单饱满，对电力和熟练工人的需求同步攀升。 | **《出口订单放量》** — 珠三角外向型订单大增，工业区厂房与口岸货运趋紧，出口创汇迎来窗口期。 |
| **`event.orders_slump`** *(emergent)* | **《香港来料订单回落》** — 港方来料加工一时转淡，本地装配厂减产缓招，需防外汇收入滑坡。 | **《外贸订单短期遇冷》** — 香港市场需求走弱，出口加工与合资工厂开工率下降，新增招工放缓。 | **《外需波动：出口接单下滑》** — 国际与港方订单阶段性收缩，工业区产能利用率走低，企业利润与税收承压。 |
| **`event.fire`** *(emergent)* | **《安全通报：厂房工棚火情》** — 一处“楼上住人、楼下开工”的加工厂房突发火灾，今年考核秩序一项将因此不达标。拨款抚恤整改需动用现金；低调压下会引来上级严查。 | **《安委会急报：三合一厂房失火》** — 一栋集生产、仓储与宿舍于一体的厂房发生火情，今年考核秩序项已难过关。公开抚恤并全区整改花钱不少；若试图淡化，审查压力会陡增。 | **《市政安全通报：工业区重大火险》** — 密集工业区内的“三合一”厂房突发火灾，今年秩序考核一票否决。全面整改赔偿代价高昂；压案不报将触发高层关注。 |
| **`event.petition`** *(emergent)* | **《社队征地青苗补偿反映》** — 正在平整农田的生产队村民就青苗与征地补偿联名反映。补足差额要立即出钱；坚持原标准，材料就会递到省里。 | **《村集体征地补偿交涉》** — 施工涉及村边用地，村民代表就拆迁与补偿标准提出异议。追加补偿可息事宁人；按原案强推，上访件会转至上级部门。 | **《村股份与征地安置上访》** — 地价看涨，福田及周边村集体要求提高征地补偿与留用地标准。妥协补款开销不小；僵持不下则会迅速惊动上级。 |

*(All English versions follow the same three-chapter progression cleanly with concise, idiomatic archival prose—no `"Budget drawer"` meta-text.)*

---

## 5. Period Stationery & Visual Evolution for Dialogues and Cards

All cards (`#tutorial`, `#briefing`, `.chapter-page`, `#decisions .card`) stay inside the CSS custom property system of [main-menu-and-themes.md](main-menu-and-themes.md) (`:root[data-chapter=...]`) and gain lightweight **stationery structure** (zero extra JS layout cost, pure CSS + semantic class tags):

| Surface | Ch. 1 (`founding`, 1979–83) | Ch. 2 (`drafting`, 1984–87) | Ch. 3 (`auction`, 1988–91) | Ch. 4 (`spring`, 1992+) |
|---|---|---|---|---|
| **Advisor Box (`#tutorial`)** | **Red-Header Memo (`内部便笺`):** double vermilion top rule, cream guilloché paper, `68×85` stepped-frame portrait, visible office role (`老梁 · 市革委会办公室`). | **Drafting Office Note (`规划便笺`):** bronze header band with `2px` blueprint-blue accent rule, faint drafting grid, Director Fang / Engineer Su portraits + roles. | **Municipal Dispatch (`政务纪要`):** charcoal-slate header strip with cinnabar underline, warm newsprint column lines, tabular numbers highlighted. | **Reform Prospectus Card (`特区简报`):** desaturated jade-slate header with brushed gold rule, clean alabaster surface. |
| **Event Cards (`#decisions .card`)** | Optional `.card-dispatch` eyebrow tag by family (`省市指令` / `港商来函` / `三防急电` / `财政核定`) in monospace + red double-bar accent for interrupting cards. | Drafting-blue eyebrow stamps for infrastructure/planning cards; bronze left rules for fiscal/investor offers. | Broadsheet hairline header rule separating dispatch tag and date, cinnabar accent on urgent crises, ochre/brass tag on land/fiscal offers. | Clean architectural hairline header + jade/gold accent tags. |
| **Chapter Cover (`.chapter-page`)** | Archival red-header cover plate with chapter number, double outer hairline, period slogan, and grounded opening paragraph. | Blueprint-ruled cover plate with bronze crest rule, *"The Pioneering Ox"* heading, and optional focus checklist. | Financial broadsheet masthead box with thick-thin newspaper rules, *"Land & Prices"* heading, and focus checklist. | Celadon-and-gold prospectus cover plate. |

---

## 6. Implementation Order & Verification

Apply on a clean branch off `origin/main` (after PR #72, keeping `dev/campaign-3d` untouched):

1. **Advisor portraits:** Replace `apps/slice-ui/src/assets/fang.svg` and `su.svg` with consistent `480×600` `.webp` portraits (`fang.webp`, `su.webp`) matching `laoliang.webp`; update imports in `render.ts` and restore `#tutorial .tuthead small` + portrait sizing in `bureau.css`.
2. **Dynamic advisor role & period dialogue copy:** Update Old Liang's role post-SEZ in `chapters.ts` / `render.ts`; rewrite `chapter.first.page` in `chapters.yaml`; refine patch-note tips in `strings.ts`; add the 5 new PR 67–72 / Chapter III tips in `tutorial.ts` + `strings.ts`.
3. **Chapter-evolving generic events:** Add `era_variants` support to the UI event view layer (`views.ts`, `render.ts`, `content/slice/events.yaml` schema/loader) and populate the 8 recurring/emergent events across Chapters 1–3.
4. **Period stationery CSS:** Add `.card-dispatch` header eyebrows and chapter-specific `#tutorial` / `.chapter-page` / `.card` rules in `chapters.css` and `bureau.css`.
5. **Tests & check:** Add unit tests verifying `era_variants` resolution across chapters 1–3, `seedSeenTips` covering the 5 new historical tips, and portrait asset resolution; run `npm run check` and confirm **zero drift** on all golden runs.
