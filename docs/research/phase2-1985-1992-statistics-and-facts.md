# Phase 2 Research Pack: Shenzhen Statistics (1985–1990) & Missing/Disputed Facts (1984–1992)

**Date:** 2026-12-24 · **Status:** `sourced` (Tier-A PDF extractions, AI-transcribed from scanned page images, awaiting human sign-off to `verified`) + `lead` (web-researched 1991–1992 & event dates).  
**Primary Tier-A Sources Opened:**
- `sz_stats_1986_1990` — *深圳市“七五”时期国民经济和社会统计资料 1986—1990* (深圳市统计局编, 1991-08, 513 pp.; SHA-256 `2dea549e…4689ea3`).
- `sz_stats_1979_1985` — *深圳市国民经济和社会统计资料 1979—1985* (深圳市统计局编, 283 pp.; SHA-256 `3382fd76…9c72c87`).

> **Checked 2026-12-24.** Every table was compared again with the page images and every digit matched. The notes that were wrong are corrected in place; what changed is listed in [phase2-statistics-check.md](phase2-statistics-check.md).

The figures below are registered in `data/evidence/claims/phase2_gemini_statistics.yaml`, `phase2_statistics_1986_1990.yaml`, `phase2_statistics_1979_1985.yaml`, `data/evidence/claims/phase2_1984_1992_leads.yaml`, and `data/evidence/conflicts/phase2.port_throughput.1990.yaml`.

---

## 1. Population 1985–1990 (Tier-A, `sourced`)

> **Statistical vintage note (critical for `PLAN.md` §3.2):** In both 1980s statistical compilations, **`常住人口`** denotes **registered hukou population (`户籍`)**, **`暂住人口`** denotes **temporary/non-hukou population**, and **`年末总人口`** is their sum. A later official series agrees to 1986 and is **lower** from 1987 (1990: 167.78万 against 201.94万 here). Keep vintages separated and never average across them.

### 1.1 Citywide & SEZ Totals (万人, Year-End)
Sources: `sz_stats_1979_1985` Book p.25 (1985); `sz_stats_1986_1990` Book p.17 (1986–1990).

| Year | Citywide Total | City Registered (`常住`) | City Temporary (`暂住`) | SEZ Total (`特区`) | SEZ Registered | SEZ Temporary |
|---|---:|---:|---:|---:|---:|---:|
| **1985** | **88.15** | 47.86 | 40.29 | **46.98** | 23.19 | 23.79 |
| **1986** | **93.56** | 51.45 | 42.11 | **48.87** | 25.74 | 23.13 |
| **1987** | **115.44** | 55.60 | 59.84 | **59.96** | 28.69 | 31.27 |
| **1988** | **153.14** | 60.14 | 93.00 | **78.40** | 32.19 | 46.21 |
| **1989** | **191.60** | 64.82 | 126.78 | **102.69** | 36.20 | 66.49 |
| **1990** | **201.94** | 68.65 | 133.29 | **100.98** | 39.53 | 61.45 |

### 1.2 District Breakdown (万人, Year-End, 1986–1990)
Source: `sz_stats_1986_1990` Book p.17 (1990 administrative boundaries applied retroactively: 福田区, 罗湖区, 南山区, 宝安县).

| District | 1986 Reg | 1987 Reg / Temp | 1988 Reg / Temp | 1989 Reg / Temp | 1990 Reg / Temp (Total) |
|---|---:|---:|---:|---:|---:|
| **罗湖区 Luohu** | 13.30 | 14.87 / 14.79 | 16.78 / 20.08 | 18.89 / 27.62 | 20.72 / 26.47 (**47.19**) |
| **福田区 Futian** | 8.52 | 9.45 / 9.43 | 10.60 / 14.33 | 11.84 / 22.23 | 12.85 / 18.52 (**31.37**) |
| **南山区 Nanshan** | 3.92 | 4.37 / 7.05 | 4.81 / 11.80 | 5.47 / 16.64 | 5.96 / 16.46 (**22.42**) |
| **宝安县 Bao'an** | 25.71 | 26.91 / 28.57 | 27.95 / 46.79 | 28.62 / 60.29 | 29.13 / 71.84 (**100.97**) |

*Key insight for Stage 2–5 calibration:* Notice the **1989–1990 retrenchment pause inside the SEZ** (SEZ temporary population actually dipped from 66.49万 in 1989 to 61.45万 in 1990 during 治理整顿, while Bao'an County outside the line kept surging from 60.29万 to 71.84万!).

---

## 2. Prices & Split CPI 1981–1990 (Tier-A, `sourced`)

Sources: `sz_stats_1979_1985` Book pp.162–164 (1981–1986); `sz_stats_1986_1990` Book pp.378–381 (1986–1990). Both volumes match identically on the 1986 overlap (`106.1` overall, `108.1` food). All values are **previous year = 100**.

| Year | Living Cost CPI (`职工生活费用`) | Food (`食品类`) | Grain (`粮食`) | Clothing (`衣着类`) | Daily Goods (`日用品类`) | Services (`服务项目`) | Cumulative Living CPI (`1980=1.00`) |
|---|---:|---:|---:|---:|---:|---:|---:|
| **1981** | 110.7 | 117.9 | 120.6 | 99.2 | 101.3 | 101.6 | 1.11 |
| **1982** | 107.8 | 116.6 | 99.2 | 98.8 | 99.1 | 108.7 | 1.19 |
| **1983** | 102.0 | 105.9 | 100.0 | 96.6 | 98.3 | 100.9 | 1.22 |
| **1984** | 106.8 | 106.6 | 99.8 | 100.9 | 100.1 | 119.3 | 1.30 |
| **1985** | **122.5** | **128.5** | **158.1** | 106.2 | 105.9 | 117.2 | 1.59 |
| **1986** | 106.1 | 108.1 | 117.0 | 99.3 | 103.2 | 106.9 | 1.69 |
| **1987** | 114.4 | 118.7 | 113.7 | 106.0 | 113.1 | 107.4 | 1.93 |
| **1988** | **128.1** | **133.7** | 129.4 | 117.8 | 122.2 | 112.2 | 2.48 |
| **1989** | **125.4** | **126.6** | **156.9** | 120.6 | 121.6 | **125.7** | 3.11 |
| **1990** | **101.6** | **95.4** | 83.5 | 110.4 | 99.8 | **127.7** | 3.16 |

*Key insight for the SoL 6-category basket:*
1. Shenzhen experienced **two major price waves**, not one: **1985 (+22.5%)** and **1988–1989 (+28.1%, then +25.4%)**, tripling consumer prices over the decade (`3.16×`).
2. **Services CPI lagged Food CPI:** In 1990, food prices fell `−4.6%` while services jumped `+27.7%` (utilities `+29.2%`, transit `+42.0%`, medical `+57.0%`, school tuition `+37.3%`). Splitting `cpi.food`, `cpi.goods` and `cpi.services` in `population-and-needs.md` captures this directly.

---

## 3. Household Living Standards, Engel Share & Durables 1985–1990 (Tier-A, `sourced`)

Sources: `sz_stats_1979_1985` Book pp.226, 229, 232 (1985); `sz_stats_1986_1990` Book pp.503–505 (1986–1990). Survey: 100 urban worker households (`100户职工家庭抽样调查`).

| Metric (per person per month, nominal ¥) | 1985 | 1986 | 1987 | 1988 | 1989 | 1990 |
|---|---:|---:|---:|---:|---:|---:|
| Household size (persons / earners) | 4.07 / 2.28 | 4.01 / 2.20 | 3.94 / 2.16 | 3.90 / 2.17 | 3.92* / 2.16 | 3.81 / 2.16 |
| **Total actual income** (`实际收入`) | ¥161.26 | ¥153.39 | ¥176.28 | ¥216.75 | ¥307.21 | ¥346.89 |
| **Living income** (`生活费收入`) | ¥147.78 | ¥140.23 | ¥160.57 | ¥198.56 | ¥286.17 | ¥319.23 |
| **Living expenditure** (`生活费支出`) | ¥149.19 | ¥134.82 | ¥159.30 | ¥195.45 | ¥256.59 | ¥305.92 |
| — Food (`食品`) | ¥70.88 | ¥72.69 | ¥86.42 | ¥109.79 | ¥139.10 | ¥144.24 |
| **Engel coefficient** (`Food / Living exp`) | **47.5%** | **53.9%** | **54.3%** | **56.2%** | **54.2%** | **47.1%** |
| — Clothing (`衣着`) | ¥12.27 | ¥11.88 | ¥12.51 | ¥14.45 | ¥23.42 | ¥31.11 |
| — Daily goods & appliances (`日用品类`) | ¥25.90 | ¥19.78 | ¥22.79 | ¥26.93 | ¥30.16 | ¥41.20 |
| — Culture & entertainment goods (`文娱用品`) | ¥11.51 | ¥7.53 | ¥8.10 | ¥11.95 | ¥12.02 | ¥12.20 |
| — **Allocated housing rent** (`房租`) | **¥1.15** | **¥1.33** | **¥1.69** | **¥1.25** | **¥2.82** | **¥2.11** |
| — Electricity bill (`电费`) | ¥2.30 | ¥3.08 | ¥3.62 | ¥4.40 | ¥6.45 | ¥8.84 |
| — School tuition & fees (`学杂费`) | ¥1.80 | ¥1.96 | ¥2.82 | ¥3.12 | ¥6.08 | ¥6.24 |
| **Annual avg staff wage** (Citywide / SEZ, Book pp.446–447; 1985 book p.36) | ¥2,418 / ¥2,524 | ¥2,452 / ¥2,568 | ¥2,677 / ¥2,798 | ¥3,388 / ¥3,543 | ¥3,858 / ¥3,919 | ¥4,304 / ¥4,397 |
| **Rural net income per capita** (`农民人均纯收入`, ¥/yr) | — | ¥894 | ¥1,097 | ¥1,317 | `16 622`† | ¥1,954 |

*\*1989 household size printed as `392` (missing decimal point for `3.92`). †1989 rural net income printed as `16 622` (apparent typesetter typo for `1,622`); transcribed verbatim per evidence protocol.*

### Durables per 100 Urban Worker Households (1985–1990)
| Durable | 1985 | 1986 | 1987 | 1988 | 1989 | 1990 |
|---|---:|---:|---:|---:|---:|---:|
| Bicycles (`自行车`) | 168 | 172 | 182 | 184 | 194 | **220** |
| Electric fans (`电风扇`) | 213 | 245 | 259 | 300 | 313 | **330** |
| Colour TVs (`彩电`) | 80 | 83 | 86 | 99 | 102 | **109** |
| Refrigerators (`电冰箱`) | 69 | 77 | 87 | 93 | 96 | **97** |
| Washing machines (`洗衣机`) | 69 | 73 | 83 | 84 | 87 | **88** |
| **Air conditioners (`空调机`)** | — | — | — | **9** | **18** | **26** |
| Motorcycles (`摩托车`) | 1 | — | — | 4 | 3 | 4 |

---

## 4. Transit (Buses), Roads, Ports, Freight & Utilities 1986–1990 (Tier-A, `sourced`)

Sources: `sz_stats_1986_1990` Book pp.251, 253, 499–500.

| Indicator | Unit | 1986 | 1987 | 1988 | 1989 | 1990 |
|---|---|---:|---:|---:|---:|---:|
| **SEZ Public buses (`公共汽车`)** | vehicles | **210** | **239** | **280** | **395** | **406** |
| **SEZ Bus routes (`营运线路`)** | lines | 24 | 24 | 24 | 27 | **30** |
| **SEZ Bus ridership** | 万人次 | 5,695 | 9,068 | 16,336 | 16,747 | **20,905** |
| SEZ Taxis (`的士`) | vehicles | 1,794 | 1,896 | 2,306 | 2,305 | 2,385 |
| SEZ Minibuses/Coaches (`大中小巴`) | vehicles | 1,163 | 1,620 | 1,487 | 1,500 | 1,319 |
| SEZ Built-up area (`建成区面积`) | km² | — | 48 | 61 | 61 | **69** |
| SEZ Paved roads (`道路长度`) | km | 202 | 208 | 247 | 257 | **275** |
| SEZ Bridges (`桥梁`) | count | 16 | 16 | 19 | 30 | **30** |
| Civilian motor vehicles (citywide) | vehicles | 24,011 | 26,723 | 33,238 | 37,085 | **49,920** |
| — Trucks (`普通载货汽车`) | vehicles | 12,250 | 13,635 | 16,325 | 19,050 | **26,022** |
| Motorcycles, counted separately (`摩托车`) | vehicles | 17,110 | 20,147 | 23,804 | 29,860 | **38,914** |
| **Total Port Cargo Throughput** | 万吨 | **305.97** | **485.40** | **733.80** | **956.02** | **1,292.49** |
| — Shekou Port (`蛇口港`) | 万吨 | 115.97 | 140.00 | 296.54 | 366.00 | **480.30** |
| — Chiwan Port (`赤湾港`) | 万吨 | 92.00 | 220.00 | 226.28 | 269.00 | **357.99** |
| **Rail passengers (`铁路客运量`)** | 万人 | 491 | 604 | 768 | 757 | **803** |
| **Road passengers (`公路客运量`)** | 万人 | 3,435 | 3,592 | 4,958 | 5,442 | **7,845** |
| SEZ Electricity (Total / Residential) | 亿 kWh | 5.54 / — | 9.23 / 1.35 | 13.36 / 1.93 | 17.28 / 1.91 | **19.73 / 2.43** |
| SEZ Per-capita living floor area | m² | 10.27 | 10.30 | 10.35 | 10.70 | **10.91** |

---

## 5. Macro, Fiscal, University & Social Services 1986–1990 (Tier-A, `sourced`)

Sources: `sz_stats_1986_1990` Book pp.10–11, 390–391, 493–495.

| Indicator | Unit | 1986 | 1987 | 1988 | 1989 | 1990 |
|---|---|---:|---:|---:|---:|---:|
| **Nominal GDP** (Citywide / SEZ) | 亿元 | 35.50 / 27.56 | 47.49 / 35.89 | 73.75 / 57.09 | 97.81 / 75.43 | **135.86 / 107.20** |
| — Primary / Secondary / Tertiary (City) | 亿元 | 3.29 / 15.48 / 16.73 | 4.65 / 20.74 / 22.10 | 5.70 / 33.74 / 34.31 | 6.86 / 47.35 / 43.60 | **7.02 / 71.81 / 57.03** |
| **Local Budget Revenue** (Citywide) | 万元 | 74,160 | 76,921 | 124,429 | 187,696 | **216,963*** |
| **Local Budget Expenditure** (Citywide) | 万元 | 68,073 | 69,688 | 110,992 | 173,007 | **197,993** |
| **Higher Ed (`高等学校`)** Enrollment / Graduates | persons | 3,478 / — | 4,330 / **1,028** | 4,710 / **828** | 4,419 / **1,491** | 3,964 / **1,334** |
| Ordinary middle schools (City / SEZ) | schools | 40 / 18 | 43 / 21 | 47 / 23 | 47 / 25 | 49 / 24 |
| Primary schools (City / SEZ) | schools | 257 / 66 | 255 / 69 | 257 / 72 | 264 / 84 | 263 / 80 |
| Cinemas & theatres (City / SEZ) | venues | 15 / 9 | 21 / 9 | 23 / 10 | 31 / 15 | **53 / 32** |
| Public libraries (City / SEZ) | venues | 2 / 2 | 4 / 3 | 3 / 2 | 4 / 3 | 4 / 3 |
| Hospitals (City / SEZ) & Clinics (`门诊部、所`) | count | 32(13) / 243 | 34(14) / 253 | 35(15) / 249 | 35(16) / 271 | **38(19) / 291** |

*\*Note on Book p.391: 1990 budgetary revenue excludes customs-collected retention (`海关代征留用部分`, which had been ¥3.94亿 in 1988 and ¥4.34亿 in 1989).*

---

## 6. Post-1990 Statistical Yearbooks (1991–1992 Leads)

No local PDF for *深圳统计年鉴 1992 / 1993* (which report 1991 and 1992 data) is in `Downloads` yet. From secondary/web yearbook tables (`lead`, pending local PDF intake):
- **Later population series:** 1990 167.78万, 1991 226.76万, 1992 268.02万 ([aggregator](https://population.gotohui.com/show-25739), `lead`). It is lower than the 1991 book, not higher, and no support was found for figures near 303.7万 to 311.6万. Conflict: `conflict.phase2.pop.city.1987_1990`. Never join the book's 1990 to this series' 1991.
- **1992 Transit milestone (`lead`):** Dec 1992 municipal franchising regulation for public buses (`城市公共大巴专营管理规定`) and Pengxiang minibus company founded Dec 1992.

---

## 7. Resolution Status of Missing & Disputed Facts (Roadmap to 1992 + SoL Draft)

| Roadmap / SoL Question | Resolution / Current Finding | Status | Next Step |
|---|---|---|---|
| **Yearly population 1985–1989** | **Resolved (Tier-A):** Citywide `88.15 → 93.56 → 115.44 → 153.14 → 191.60 → 201.94万`; SEZ `46.98 → 48.87 → 59.96 → 78.40 → 102.69 → 100.98万` (with district & registered/temporary splits). | `sourced` | Human sign-off to `verified` |
| **Bus numbers (1986–1990)** | **Resolved (Tier-A):** SEZ public buses `210 → 239 → 280 → 395 → 406`; lines `24 → 30`; ridership `5,695万 → 20,905万人次`; minibuses/coaches `1,163 → 1,319`. | `sourced` | Human sign-off; check 1991–92 yearbook |
| **Prices & 1988 inflation jump** | **Resolved (Tier-A):** Full 1981–1990 Shenzhen CPI + Food/Goods/Services splits (`1985: +22.5%`, `1988: +28.1%`, `1989: +25.4%`, `1990: +1.6%` with services `+27.7%`). | `sourced` | Acquire 1991–92 CPI |
| **Household spending, Engel & appliances** | **Resolved (Tier-A):** Full 1985–1990 100-household survey confirms 1985 Engel `47.5%` → 1988 `56.2%` → 1990 `47.1%`, nominal rent `¥1.25–2.82/mo`, colour TVs `80→109`, fridges `69→97`, AC `9→26` per 100 HH. | `sourced` | Human sign-off |
| **Shekou merger (Jan vs Sep 1990)** | **January supported, September not:** **Jan 1990** = State Council approval (`国务院批准`); two official pages say the district was established that month. **Sep 1990** as the formal opening has no source found. `sz_stats_1986_1990` book p.7 (PDF p.15) confirms Nanshan District with 7 subdistricts (incl. Shekou & Nantou) by end-1990. | `lead` (dates) / `sourced` (end-1990 structure) | Cite primary State Council `国函` approval document |
| **Opening dates: OCT, Chiwan, Mawan** | **OCT (华侨城):** State Council approved Aug 1985; HQ founded **1985-11-11**. **Chiwan Port (赤湾港):** started 1982 (August by the port authority, November by an earlier summary), first 10k-tonne berth **October 1983** (handled 92万t by 1986 in Tier-A table). **Mawan Port (妈湾港):** Haixing Co. Sep 1986, broke ground Dec 1987 (a photograph caption says April 1985: `conflict.phase2.mawan.start`), berths 1–4 opened **Oct 1990** (some summaries say Jul 1990). | `lead` | Check `深圳市志` / port gazette for exact Mawan month |
| **1990 Port throughput (`12.1m` vs `12.92m` t)** | **Conflict opened** (`conflict.phase2.port_throughput.1990`): Tier-A `sz_stats_1986_1990` p.251 gives **1,292.49万吨** vs. `1,210万吨` in the [government work report](https://www.sz.gov.cn/zfgb/1900/gb12/content/post_10034189.html), written at the end of 1990 before the year was counted. | `disputed` (`open` conflict) | Prefer Tier-A `1,292.49万吨` once verified |
| **First overpass & traffic circle** | Secondary chronicles cite **Sungang Overpass (笋岗立交桥, 1984)** and **Honghu Overpass (洪湖立交桥, mid-1980s)** as earliest overpasses (Yayuan opened Jul 1993); the 1979–1985 book (p.6) names Sungang and Nigang as open by about 1985; early 1980s junctions used traffic circles (`环岛`) later replaced by interchanges. | `lead` (open) | Check *深圳市交通志* for exact overpass & first circle dates |
| **Village rental prices & migrant remittances** | Urban worker allocated rent is now sourced (`¥1.25–2.82/mo`), but **private urban-village room rents** and **migrant remittance shares** are not in the 100-urban-household survey. | Open gap | Search 1985–1992 migrant surveys / village studies (e.g., Yumin/Huangbeiling monographs) |
