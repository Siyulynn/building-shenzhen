# Phase 2 Research Pack: Shenzhen Statistics (1979–1992) & Historical Facts (1984–1992)

**Date:** 2026-12-25 · **Status:** `sourced` (Tier-A official statistical compilations & yearbooks visually transcribed from scanned pages, awaiting human sign-off to `verified`) + residual `lead` event dates.

**Primary Tier-A Sources Opened:**
- `sz_stats_1979_1985` — *深圳市国民经济和社会统计资料 1979—1985* (深圳市统计局编, 283 pp.; SHA-256 `3382fd76…9c72c87`).
- `sz_stats_1986_1990` — *深圳市“七五”时期国民经济和社会统计资料 1986—1990* (深圳市统计局编, 1991-08, 513 pp.; SHA-256 `2dea549e…4689ea3`).
- `sz_yearbook_1991` — *深圳统计年鉴 1991* (深圳市统计局编, 中国统计出版社, 1991-10; SHA-256 `fe2f6d64…df90618`).
- `sz_yearbook_1992` — *深圳统计年鉴 1992* (深圳市统计局编, 中国统计出版社, 1992, 494 pp.; SHA-256 `68b05e2f…59cfe7c751`).
- `sz_yearbook_1993` — *深圳统计年鉴 1993* (深圳市统计局编, 中国统计出版社, 1993-08, 539 pp.; SHA-256 `fe61d646…0f47428`).

**Tier-B Institutional Reference Opened:**
- `chen_2012_futian_planning_1980_2010` — *规划探索：深圳市中心区城市规划实施历程（1980—2010）* (陈一新著, 中国建筑工业出版社, 312 pp.; SHA-256 `0e1e4294…639c3c4b`).

> **Checked 2026-12-24 and 2026-12-25.** A person has checked the living-cost, food, grain, clothing, goods and service prices, average pay, and the city and SEZ population totals up to 1990; those are `verified`, the rest `sourced`. Every table was compared again with the page images. The digits matched; the notes that were wrong are corrected in place, and what changed is listed in [phase2-statistics-check.md](phase2-statistics-check.md).

The figures are registered in `data/evidence/claims/phase2_gemini_statistics.yaml`, `phase2_statistics_1979_1985.yaml`, `phase2_statistics_1986_1990.yaml`, `phase2_statistics_1991_1992.yaml` and `phase2_1984_1992_leads.yaml`, with the disagreements in `data/evidence/conflicts/phase2.*.yaml`.

---

## 1. Population 1985–1992 & 1990 Fourth Census Demographics (Tier-A, `sourced`)

> **Statistical vintage note (critical for `PLAN.md` §3.2):** Throughout the 1985–1993 yearbooks (Public Security annual report vintage), **`常住人口` / `户籍人口`** denotes **registered hukou population**, **`暂住人口`** denotes **temporary/non-hukou population**, and **`年末总人口`** is their sum. A later series, read only from an aggregator, agrees to 1986, is lower from 1987 to 1991 (1990: 167.78万 against 201.94万) and higher in 1992 (268.02万 against 260.90万): `conflict.phase2.pop.city.1987_1990`. Always declare the vintage and never average across vintages.

### 1.1 Citywide & SEZ Year-End Population (万人, 1985–1992)
Sources: `sz_stats_1979_1985` p.25; `sz_stats_1986_1990` p.17; `sz_yearbook_1992` pp.177–178; `sz_yearbook_1993` pp.59–61.

| Year | Citywide Total | City Hukou (`常住/户籍`) | City Temporary (`暂住`) | SEZ Total (`特区`) | SEZ Hukou | SEZ Temporary | SEZ Agric. Hukou |
|---|---:|---:|---:|---:|---:|---:|---:|
| **1985** | **88.15** | 47.86 | 40.29 | **46.98** | 23.19 | 23.79 | — |
| **1986** | **93.56** | 51.45 | 42.11 | **48.87** | 25.74 | 23.13 | 4.18 |
| **1987** | **115.44** | 55.60 | 59.84 | **59.96** | 28.69 | 31.27 | 4.17 |
| **1988** | **153.14** | 60.14 | 93.00 | **78.40** | 32.19 | 46.21 | 4.19 |
| **1989** | **191.60** | 64.82 | 126.78 | **102.69** | 36.20 | 66.49 | 4.34 |
| **1990** | **201.94** | 68.65 | 133.29 | **100.98** | 39.53 | 61.45 | 4.46 |
| **1991** | **238.53** | 73.22 | 165.31 | **119.80** | 43.21 | 76.59 | 4.55 |
| **1992** | **260.90** | 80.22 | 180.68 | **122.01** | 47.28 | 74.73 | blank* |

*\*The 1992 cell is blank, not a printed zero. The same row counts all `47.28万` registered people in the SEZ as non-agricultural (`sz_yearbook_1993` p.60), which fits the conversion of SEZ villagers to urban status that year; the policy itself still needs a source.*

### 1.2 District Breakdown (万人, Year-End, 1986–1991)
Sources: `sz_stats_1986_1990` p.17 (1986–1990); `sz_yearbook_1992` pp.177–178 (1990–1991). Boundaries: 1990 three SEZ county-level districts + Bao'an County.

| District | 1986 Reg | 1987 Reg / Temp | 1988 Reg / Temp | 1989 Reg / Temp | 1990 Reg / Temp (Total) | 1991 Reg / Temp (Total) |
|---|---:|---:|---:|---:|---:|---:|
| **罗湖区 Luohu** | 13.30 | 14.87 / 14.79 | 16.78 / 20.08 | 18.89 / 27.62 | 20.72 / 26.47 (**47.19**) | 22.31 / 29.34 (**51.65**) |
| **福田区 Futian** | 8.52 | 9.45 / 9.43 | 10.60 / 14.33 | 11.84 / 22.23 | 12.85 / 18.52 (**31.37**) | 14.39 / 22.01 (**36.40**) |
| **南山区 Nanshan** | 3.92 | 4.37 / 7.05 | 4.81 / 11.80 | 5.47 / 16.64 | 5.96 / 16.46 (**22.42**) | 6.51 / 25.24 (**31.75**) |
| **宝安县 Bao'an** | 25.71 | 26.91 / 28.57 | 27.95 / 46.79 | 28.62 / 60.29 | 29.13 / 71.84 (**100.97**) | 30.01 / 88.72 (**118.73**) |

### 1.3 1990 Fourth National Population Census Demographics (as of 1990-07-01)
Source: `sz_yearbook_1991` pp.363–377 (direct Stage 1 calibration for `children`, `collective/dorm` housing, `skilled` share, and migration motives).
- **Present vs. Census-Resident:** Census-resident (registered + temp `>=1 yr`) = **`1,667,398`** (`644,671` registered [38.66%] + `1,022,727` temp `>=1 yr` [61.34%]); adding `281,768` temp `<1 yr` yields a total of **`1,949,166`** (SEZ `991,469`, Bao'an `957,697`).
- **Age & Children (`0–14`):** Share aged `0–14` plunged from **35.27% (1982) → 14.63% (1990)**; working-age share (M 16–59 / F 16–54) surged **51.34% → 80.11%**; median age **`21.59`**, mean age **`25.3`**, mean employed age **`26.71`**.
- **Family vs. Collective/Dormitory Households:** `257,488` (the text on p.363 prints `257 448`, which does not add up to its own total) family households (avg **`3.50`** persons citywide, **`3.27`** SEZ) plus `45,067` collective/dormitory households housing **`766,619` people (`45.98%`** of census total!). Collective households include dormitories; the census does not separate them.
- **Migration Motives (1985–1990, `1,057,234` movers):** `务工经商` (work/business) **78.38%** (SEZ 69.63%, Bao'an 87.47%), `工作调动` (job transfer) **7.08%** (SEZ 12.03%), `随迁家属` (accompanying family) **5.76%**, `分配录用` (assigned/recruited) **1.29%**.
- **Skills & Education:** College+ (`大学含大专`) **`74,456`** (`4,466` per 100,000; **91.28% inside SEZ**); technical/professional personnel (`专业技术人员`) rose from **`1.41万` (1982) → `9.71万` (1990)** (7.89% of employed; the text on p.364 prints `8.30万`, which does not match its own 7.89%).
- **1990 Employment Composition (`sz_yearbook_1991` pp.305–313):** Formal staff `55.41万` (`固定` 33.7%, `合同制` 13.3%, `临时工` 53.0%, avg monthly wage `¥359`; the SEZ yearly average of `¥4,397` is `¥366` a month); township/village enterprise workers `38.40万` (85% outsiders = `32.64万`, avg monthly wage `¥199`).

---

## 2. Prices & Split CPI 1980–1992 (Tier-A, `sourced`)

Sources: `sz_stats_1979_1985` p.162; `sz_stats_1986_1990` pp.378–381; `sz_yearbook_1992` pp.369, 371; `sz_yearbook_1993` pp.24–25, 302–309. All annual indices are **previous year = 100** (all-society `全社会`).

| Year | Living Cost CPI (`职工生活费用`) | Retail Goods (`零售物价`) | Food (`食品类`) | Grain (`粮食`) | Clothing (`衣着类`) | Daily Goods (`日用品类`) | Services (`服务项目`) | Cumulative Living CPI (`1979=1.00`) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **1980** | 105.0 | 105.5 | 108.3 | 101.9 | 100.0 | 100.3 | 100.7 | 1.05 |
| **1981** | 110.7 | 111.8 | 117.9 | 120.6 | 99.2 | 101.3 | 101.6 | 1.16 |
| **1982** | 107.8 | 107.8 | 116.6 | 99.2 | 98.8 | 99.1 | 108.7 | 1.25 |
| **1983** | 102.0 | 102.1 | 105.9 | 100.0 | 96.6 | 98.3 | 100.9 | 1.28 |
| **1984** | 106.8 | 105.2 | 106.6 | 99.8 | 100.9 | 100.1 | 119.3 | 1.36 |
| **1985** | **122.5** | 123.2 | **128.5** | **158.1** | 106.2 | 105.9 | 117.2 | 1.67 |
| **1986** | 106.1 | 106.0 | 108.1 | 117.0 | 99.3 | 103.2 | 106.9 | 1.77 |
| **1987** | 114.4 | 115.3 | 118.7 | 113.7 | 106.0 | 113.1 | 107.4 | 2.03 |
| **1988** | **128.1** | 130.3 | **133.7** | 129.4 | 117.8 | 122.2 | 112.2 | 2.60 |
| **1989** | **125.4** | 125.3 | **126.6** | **156.9** | 120.6 | 121.6 | **125.7** | 3.26 |
| **1990** | **101.6** | 97.7 | **95.4** | 83.5 | 110.4 | 99.8 | **127.7** | 3.31 |
| **1991** | **103.0** | 101.0 | **99.2** | 94.1 | 103.8 | 101.1 | **115.4** | 3.41 |
| **1992** | **107.3** | 106.9 | **109.2** | 103.4 | 104.0 | 99.6 | **109.4** | **3.66** |

*Key SoL insight:* Between 1979 and 1992 Shenzhen consumer prices rose **`3.66×`** (`3.49×` from 1980; both multiplied up from the yearly steps), driven by the 1985 (`+22.5%`) and 1988–89 (`+28.1%`, `+25.4%`) waves. In 1990–91, food fell (`-4.6%`, `-0.8%`) while **services surged (`+27.7%`, `+15.4%`)**—driven by utilities (`+29.2% / +12.3%`), transit (`+42.0% / +8.1%`), medical (`+57.0% / +5.5%`), and school tuition (`+37.3% / +42.8%`, `sz_yearbook_1993` p.309). In 1992, building materials jumped `+19.3%`.

---

## 3. Household Living Standards, Engel Share, Quintiles & National Benchmark (Tier-A, `sourced`)

Sources: `sz_stats_1979_1985` pp.226–232; `sz_stats_1986_1990` pp.503–505; `sz_yearbook_1991` pp.353–354; `sz_yearbook_1992` pp.458–460; `sz_yearbook_1993` pp.388, 434–436, 443–446.

### 3.1 SEZ 100-Household Urban Worker Survey (1985–1992)
| Metric (per person per month, nominal ¥) | 1985 | 1986 | 1987 | 1988 | 1989 | 1990 | 1991 | 1992 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Household size (persons / earners) | 4.07 / 2.28 | 4.01 / 2.20 | 3.94 / 2.16 | 3.90 / 2.17 | 3.92 / 2.16 | 3.81 / 2.16 | 3.78 / 2.21 | **3.73 / 2.23** |
| **Actual income** (`实际收入`) | ¥161.26 | ¥153.39 | ¥176.28 | ¥216.75 | ¥307.21 | ¥346.89 | ¥383.52 | **¥485.06** |
| **Living income** (`生活费收入`) | ¥147.78 | ¥140.23 | ¥160.57 | ¥198.56 | ¥286.17 | ¥319.23 | ¥350.40 | **¥448.73** |
| **Living expenditure** (`生活费支出`) | ¥149.20 | ¥134.82 | ¥159.30 | ¥195.45 | ¥256.59 | ¥305.92 | ¥347.99 | **¥419.54** |
| — Food (`食品`) | ¥70.88 | ¥72.69 | ¥86.42 | ¥109.79 | ¥139.10 | ¥144.24 | ¥152.69 | **¥177.51** |
| **Engel coefficient** (`Food / Living exp`) | **47.5%** | **53.9%** | **54.3%** | **56.2%** | **54.2%** | **47.1%** | **43.9%** | **42.3%** |
| — Dining out (`在外用餐`) | — | — | — | — | — | — | — | ¥26.19 |
| — Clothing (`衣着`) | ¥12.27 | ¥11.88 | ¥12.51 | ¥14.45 | ¥23.42 | ¥31.11 | ¥35.26 | ¥46.06 |
| — Daily goods & appliances (`日用品类`) | ¥25.90 | ¥19.78 | ¥22.79 | ¥26.93 | ¥30.16 | ¥41.20 | ¥48.30 | —† |
| — Culture & entertainment goods (`文娱用品`) | ¥11.51 | ¥7.53 | ¥8.10 | ¥11.95 | ¥12.02 | ¥12.20 | ¥17.62 | —† |
| — Allocated rent (`房租`) | ¥1.15 | ¥1.33 | ¥1.69 | ¥1.25 | ¥2.82 | ¥2.11 | ¥3.52 | ¥3.37 |
| — Electricity bill (`电费`) | ¥2.30 | ¥3.08 | ¥3.62 | ¥4.40 | ¥6.45 | ¥8.84 | ¥9.37 | ¥10.67 |
| — School tuition & fees (`学杂费`) | ¥1.80 | ¥1.96 | ¥2.82 | ¥3.12 | ¥6.08 | ¥6.24 | ¥8.69 | ¥9.29 |
| **Annual avg formal wage** (City / SEZ, ¥/yr) | ¥2,418 / ¥2,524 | ¥2,452 / ¥2,568 | ¥2,677 / ¥2,798 | ¥3,388 / ¥3,543 | ¥3,858 / ¥3,919 | ¥4,304 / ¥4,397 | ¥5,016 / ¥5,200 | **¥5,931 / ¥6,151** |
| **Rural net income per capita** (City, ¥/yr) | ¥750 | ¥894 | ¥1,097 | ¥1,317 | ¥1,622* | ¥1,954 | ¥2,270 | **¥2,833** |

*\*`sz_yearbook_1993` p.434 confirms `1,622` (resolving the `16 622` typesetter typo in `sz_stats_1986_1990` p.447). SEZ rural net income was much higher: `¥3,440` (1990) and `¥4,085` (1991). †The spending groups were redrawn in 1992 and eating out moved inside food, so 1991 to 1992 is not strictly like for like.*

### 3.2 Durables per 100 Urban Worker Households (1985–1992)
Source: `sz_yearbook_1993` p.436 (`表14-5`).

| Durable | 1985 | 1986 | 1987 | 1988 | 1989 | 1990 | 1991 | 1992 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Bicycles (`自行车`) | 168 | 172 | 182 | 184 | 194 | 220 | 207 | 211 |
| Electric fans (`电风扇`) | 213 | 245 | 259 | 300 | 313 | 330 | 303 | 331 |
| Colour TVs (`彩电`) | 80 | 83 | 86 | 99 | 102 | 109 | 117 | **121** |
| Refrigerators (`电冰箱`) | 69 | 77 | 87 | 93 | 96 | 97 | 96 | **97** |
| Washing machines (`洗衣机`) | 69 | 73 | 83 | 84 | 87 | 88 | 93 | **93** |
| **Air conditioners (`空调机`)** | — | — | — | **9** | **18** | **26** | **43** | **51** |
| **VCRs (`录像机`)** | — | — | — | — | **18** | **27** | **42** | **46** |
| Motorcycles (`摩托车`) | 1 | — | — | 4 | 3 | 4 | 5 | **7** |

### 3.3 Richest and Poorest Fifths in 1990, and the Xiaokang Score
- **1990 Urban Quintiles (`sz_yearbook_1991` pp.353–354):** Lowest 20% households had **Engel `62.2%`** (of its non-goods spending, rent, utilities and tuition are the largest parts: the page gives 36% and 21%); Highest 20% households earned `¥6,106.78/yr` (`2.65×` lowest quintile) with **Engel `35.1%`** (durables 23.7%, housing/materials 11.4%). Rural 50-HH survey spent **38.5% on food and 42.2% on housing construction**.
- **1990 xiaokang comparison (`sz_yearbook_1993` pp.443–446, `附表1 & 附表2`):** an article by the city's own statisticians, using weights supplied by the State Statistical Bureau's urban survey team. It is the source for a national urban baseline in `population-and-needs.md` §3.3, but not a national ranking:

| Xiaokang Indicator | National Urban Avg (1990) | Shenzhen SEZ (1990) | Shenzhen SEZ (1991) | 2000 Xiaokang Target |
|---|---:|---:|---:|---:|
| **Composite Xiaokang Score (0–100)** | **65.16** | **88.13** | **89.22** | 100.00 |
| Per-capita GDP (¥) | ¥3,580 | ¥10,706 | ¥12,274 | ¥5,000 |
| **Per-capita Real Income (¥/yr)** | **¥1,783** | **¥3,848** (`2.16×`) | ~¥4,254* | ¥2,380 |
| **Per-capita Living Floor Area (m²)** | **7.1 m²** | **10.9 m²** | **11.34 m²** | 9.0 m² |
| Housing Self-Contained Rate (`成套率`) | 46% | **85%** | **88%** | 60% |
| **Engel Coefficient** | **54%** | **47%** | **44%** | 45% |
| Life Expectancy / Secondary Enrollment | 70 yrs / 91.7% | **78 yrs / 95%** | **78 yrs / 97.9%** | 70 yrs / 90% |
| Green Space per Capita / Gini | 6.6 m² / 0.23 | **25.7 m² / 0.189** | 18.0 m² / 0.191 | 9.0 m² / 0.28 |

*\*Printed as `42 544` (a misprint; `4,254` is a guess, not a reading, so no claim records it).*

---

## 4. Transit (Buses), Roads, Ports, Freight & Utilities 1986–1992 (Tier-A, `sourced`)

Sources: `sz_stats_1986_1990` pp.251, 253, 499–500; `sz_yearbook_1992` pp.301, 303, 450–452; `sz_yearbook_1993` pp.24–25, 201, 203, 426–428.

**Buses before 1986** (`sz_yearbook_1993` p.427, missing from the 1979–1985 book): SEZ buses 20, 24, 55, 100, 153 for 1981 to 1985; routes 4, 5, 7, 14, 20; passengers 158, 536, 1,399, 2,974, 5,184万.

| Indicator | Unit | 1986 | 1987 | 1988 | 1989 | 1990 | 1991 | 1992 |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| **SEZ Public buses (`公共汽车`)** | vehicles | **210** | **239** | **280** | **395** | **406** | **713** | **792** |
| **SEZ Bus routes (`营运线路`)** | lines | 24 | 24 | 24 | 27 | 30 | **35** | **41** |
| **SEZ Bus ridership** | 万人次 | 5,695 | 9,068 | 16,336 | 16,747 | 20,905 | **24,165** | **26,209** |
| SEZ Taxis (`的士`) | vehicles | 1,794 | 1,896 | 2,306 | 2,305 | 2,385 | 3,143 | **6,083** |
| SEZ Minibuses/Coaches (`大中小巴`) | vehicles | 1,163 | 1,620 | 1,487 | 1,500 | 1,319 | 1,261 | 1,142 |
| SEZ Built-up area (`建成区面积`) | km² | — | 48 | 61 | 61 | 69 | **72** | **75** |
| SEZ Paved roads (`道路长度`) | km | 202 | 208 | 247 | 257 | 275 | **288** | **299** |
| SEZ Bridges (`桥梁`) | count | 16 | 16 | 19 | 30 | 30 | **37** | **39** |
| Civilian motor vehicles (citywide) | vehicles | 24,011 | 26,723 | 33,238 | 37,085 | 49,920 | 59,368 | **70,487** |
| — Trucks (`普通载货汽车`) | vehicles | 12,250 | 13,635 | 16,325 | 19,050 | 26,022 | 31,217 | **36,012** |
| Motorcycles, counted separately (`摩托车`) | vehicles | 17,110 | 20,147 | 23,804 | 29,860 | 38,914 | 48,494 | **60,409** |
| **Total Port Cargo Throughput** | 万吨 | **305.97** | **485.40** | **733.80** | **956.02** | **1,292.49** | **1,562.6** | **1,956** |
| — Shekou / Chiwan / Mawan Ports | 万吨 | 116 / 92 / — | 140 / 220 / — | 297 / 226 / — | 366 / 269 / — | 480 / 358 / 8 | **565 / 426 / 95** | **656 / 431 / 148** |
| **Total Freight (Rail / Road / Water)** | 万吨 | — | — | 1,704 (135/1504/65) | 1,383 (144/1160/79) | 1,349 (147/1055/147) | **1,486** (160/1179/147) | **1,801** (171/1415/215) |
| **Rail / Road Passengers** | 万人 | 491 / 3,435 | 604 / 3,592 | 768 / 4,958 | 757 / 5,442 | 803 / 7,845 | **977 / 5,206** | **1,160 / 6,716** |
| SEZ electricity sold (`售电总量`) | 亿 kWh | 5.54 | 9.23 | 13.36 | 17.28 | 19.73 | **24.51** | **26.80** |
| Electricity used, losses included (City / SEZ)* | 亿 kWh | — | — | — | — | 35.97 / 21.79 | **47.22 / 27.21** | **56.40 / 30.16** |
| SEZ Per-capita living floor area | m² | 10.27 | 10.30 | 10.35 | 10.70 | 10.91 | **11.34** | **11.48** |

*\*Never join the two electricity rows. For 1992 the year's communique (p.25) prints 33.19亿 used in the SEZ against 30.16亿 in the table: `conflict.phase2.sez_electricity.1992`. Road passengers fall by a third in 1991 with no reason printed, so the count may have changed. In 1992, border crossings reached `4,647.8万人次` (`+28.3%`; p.25).*

---

## 5. Macro, Fiscal, FDI, Trade, Higher Ed & Social Services 1986–1992 (Tier-A, `sourced`)

Sources: `sz_stats_1986_1990` pp.10–11, 390–391, 404–409, 493–495; `sz_yearbook_1992` pp.168–169, 384, 397, 400–401, 443–445; `sz_yearbook_1993` pp.44–45, 322–324, 350, 357–358, 413–417.

> **Two GDP series (`conflict.phase2.gdp_services_census.1990_1991`):** note ② of `sz_yearbook_1993` p.44 says services output for **1990 and 1991 only** was raised after the service-industry census (`第三产业普查`, begun September 1992). 1989 and earlier were not revised. Joining the revised 1990 to 1989 turns a wider count into growth, so use the old series to 1991 or the revised one from 1990.

| Indicator | Unit | 1986 | 1987 | 1988 | 1989 | 1990 | 1991 | 1992 |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| **Nominal GDP (before the census)** City / SEZ | 亿元 | 35.50 / 27.56 | 47.49 / 35.89 | 73.75 / 57.09 | 97.81 / 75.43 | **135.86 / 107.20** | **174.82 / 135.50** | — |
| **Nominal GDP (after the census)** City / SEZ | 亿元 | — | — | — | — | **144.82 / 116.56** | **206.34 / 161.18** | **284.96 / 222.86** |
| — Real GDP YoY Growth (City / SEZ, `yb93`) | % | +2.7% / -2.7% | +25.4% / +25.2% | +35.9% / +38.9% | +18.7% / +16.8% | +32.5% / +36.1% | +36.0% / +31.8% | **+33.2% / +34.0%** |
| **Local Budget Revenue** (City / SEZ, 1993 yearbook) | 亿元 | 7.42 / 6.99 | 8.75 / 8.23* | 14.65 / 13.40* | 22.87 / 20.85* | **21.70 / 19.50** | **27.33 / 24.64** | **42.96 / 38.06** |
| Local Budget Revenue (City, 1986–1990 book) | 亿元 | 7.42 | 7.69* | 12.44* | 18.77* | 21.70 | — | — |
| **Local Budget Expenditure** (City / SEZ, `yb93`) | 亿元 | 6.81 / 6.24 | 6.97 / 6.45 | 11.10 / 9.91 | 17.30 / 15.41 | **19.81 / 18.05** | **24.30 / 22.08** | **42.00 / 37.81** |
| **Actual Foreign Capital Utilized** (City / SEZ) | \$M USD | 489.3 / 484.0 | 404.5 / 393.8 | 444.3 / 414.4 | 458.1 / 434.1 | **518.6 / 476.5** | **579.9 / 512.5** | **715.4 / 585.8** |
| — Direct FDI Share (City) | \$M USD | 364.5 | 273.8 | 287.2 | 292.5 | 389.9 | 398.8 | 448.8 (62.7%) |
| **Exports — Trade Bureau (`贸发局` basis)** City / SEZ | \$M USD | 725.5 / 643.4 | 1,413.5 / 1,296.7 | 1,849.5 / 1,672.5 | 2,174.3 / 1,905.2 | **2,995.8 / 2,572.7** | **3,446.1 / 2,679.9** | **5,097.0 / 3,950.5** |
| **Exports — Kowloon Customs (full-value)** City / SEZ | \$M USD | — | — / 2,035.2 | — / 3,321.7 | — / 4,338.5 | **8,151.7 / 5,051.5** | **9,862.4 / 5,595.7** | **12,000.2 / 6,283.6** |
| **Higher Ed (`高等学校`)** Enrolled / Grads | persons | 3,478 / — | 4,330 / **1,028** | 4,710 / 828 | 4,419 / 1,491 | 3,964 / 1,334 | **3,779 / 1,191** | **3,653 / 1,187** |
| Primary / Ordinary Middle Students (City) | students | 77,884 / 40,208 | 84,601 / 44,910 | 96,474 / 43,267 | 104,041 / 45,056 | 111,711 / 46,473 | **118,460 / 50,625** | **127,978 / 55,857** |
| Hospitals (City / SEZ) & Clinics (`门诊部、所`) | count | 32(13) / 243† | 34(14) / 253 | 35(15) / 249 | 35(16) / 271 | 38(19) / 291 | **41(19) / 293** | **45(23) / 326** |
| Cinemas & Theatres / Libraries (City) | venues | 15 / 2 | 21 / 4 | 23 / 3 | 31 / 4 | 53 / 4 | **66 / 4** | **61 / 4** |

*\*The books disagree on 1987 to 1989 revenue: `conflict.phase2.budget_revenue.1987_1990`. In 1987 and 1988 the whole gap is in industrial and commercial tax, so the energy, transport and budget funds do not explain it. For 1990 they differ slightly (216,963 against 217,037万). On the 1993 yearbook, 1987 spending is 0.80 of revenue; on the older book, 0.91. 1990 leaves out customs-collected tax kept by the city. †The 1993 yearbook prints 234, but only the older book's 243 adds up to the total of 297 institutions.*

### 5.1 Financial & Institutional Milestones from `sz_yearbook_1991` & `规划探索`
- **Stock Market (`sz_yearbook_1991` pp.249–255):** Five listed Shenzhen stocks (`深发展`, `万科`, `金田`, `安达`, `原野`) surged from `¥4M` turnover (1988) → `¥23M` (1989) → **`¥1.76B` (1990)**, generating `¥8M` in H2 1990 stamp duty (`6‰` each side).
- **Village Shareholding Co-ops (`sz_yearbook_1991` p.168):** From the first 1983 pilot (Shatoujiao Qunli), the city counted **`1,209` rural shareholding firms** by 1990, with `¥472M` raised in all by pooled shares. These are firms, not village-wide companies.
- **Administrative & Planning Dates:**
  - `1981-11-23`: 30 km² Futian development agreement signed with Hopewell of Hong Kong (`chen_2012` p.28); taken back by the city in 1986 (p.45).
  - `1986-02`: the 1986 master plan (`86总规`) printed; approved by the province in `1990-06` (`chen_2012` p.43). No State Council approval in September 1986 is on the pages cited for it.
  - `1988-10-02`: the State Council listed Shenzhen separately in the national plan (`计划单列`; `sz_yearbook_1991` p.10).
  - `1988-12`: the city planning committee reviewed (`审议`) the Futian district plan (`chen_2012` p.55); the page does not say approved.
  - `1990-02-04`: the State Council approved merging five management districts into Luohu, Futian and Nanshan (`sz_yearbook_1991` p.10). Two later official pages say January: `conflict.phase2.nanshan.date`.

---

## 6. Resolution Status of Missing & Disputed Facts (Roadmap to 1992 + SoL Draft)

| Roadmap / SoL Question | Resolution / Current Finding | Status | Next Step |
|---|---|---|---|
| **Yearly population 1985–1992** | **Resolved (Tier-A):** Complete City/SEZ/district series (`88.15 → 238.53 → 260.90万`), plus 1990 census age, household and education figures. | `sourced` | Human sign-off to `verified` |
| **Bus numbers & transit (1981–1992)** | **Resolved (Tier-A):** SEZ buses `20 → 24 → 55 → 100 → 153 → 210 → 239 → 280 → 395 → 406 → 713 → 792`; routes `24 → 41`; ridership `5,695万 → 26,209万人次`; taxis `1,794 → 6,083`. | `sourced` | Human sign-off |
| **Prices & 1988 inflation jump (1980–1992)** | **Resolved (Tier-A):** Full 1980–1992 Living Cost, Retail, Food, Clothing, Daily Goods & Services CPI series (`1979=1.00 → 1992=3.66`). | `sourced` | Human sign-off |
| **Household spending, Engel & National SoL (1985–1992)** | **Resolved (Tier-A):** Complete 1985–1992 100-HH survey, 1990 low/high income quintiles (`62.2%` vs `35.1%` Engel), and the 1990 xiaokang comparison (`88.13` vs `65.16`; income `¥3,848` vs `¥1,783`). | `sourced` | Human sign-off |
| **Shekou/Nanshan merger (Jan vs Sep 1990)** | **September ruled out as far as sources go; the day is disputed:** `sz_yearbook_1991` p.10 dates State Council approval to **1990-02-04**; [two](https://eco.gov.cn/news_info/35814.html) [official pages](http://finance.people.com.cn/n1/2020/0819/c433434-31828328.html) say January. `conflict.phase2.nanshan.date` | `sourced` (approval) / `lead` (January) | Read the State Council document |
| **1990–1991 GDP revisions** | **Conflict opened** (`conflict.phase2.gdp_services_census.1990_1991`): `135.86亿` or `144.82亿` in 1990; `174.82亿` or `206.34亿` in 1991. | open conflict | State the series in the checkpoint file |
| **1987–1989 budget revenue** | **Conflict opened** (`conflict.phase2.budget_revenue.1987_1990`): 1987 is `7.69亿` or `8.75亿`. | open conflict | Use one book throughout |
| **1990 Port throughput (`12.1m` vs `12.92m` t)** | **Conflict opened** (`conflict.phase2.port_throughput.1990`): Tier-A `sz_stats_1986_1990` p.251 gives **1,292.49万吨** vs. `1,210万吨` in the [government work report](https://www.sz.gov.cn/zfgb/1900/gb12/content/post_10034189.html), written at the end of 1990 before the year was counted. | `disputed` (`open` conflict) | Prefer Tier-A `1,292.49万吨` once verified |
| **Opening dates: OCT, Chiwan, Mawan** | **OCT (华侨城):** State Council approved Aug 1985; HQ founded **1985-11-11**. **Chiwan Port (赤湾港):** started 1982 (August by the port authority, November by an earlier summary), first 10k-tonne berth **October 1983** (handled 92万t by 1986 in Tier-A table). **Mawan Port (妈湾港):** Haixing Co. Sep 1986, broke ground Dec 1987 (a photograph caption says April 1985: `conflict.phase2.mawan.start`), berths 1–4 opened **Oct 1990** (some summaries say Jul 1990). Mawan handled `8万t` in 1990, `95万t` in 1991 and `148万t` in 1992 (`sz_yearbook_1993` p.201). | `lead` (dates) / `sourced` (tonnage) | Check `深圳市志` / port gazette for exact Mawan month |
| **First overpass & traffic circle** | Secondary chronicles cite **Sungang Overpass (笋岗立交桥, 1984)** and **Honghu Overpass (洪湖立交桥, mid-1980s)** as earliest overpasses (Yayuan opened Jul 1993); the 1979–1985 book (p.6) names Sungang and Nigang as open by about 1985; `sz_yearbook_1991` p.157 has the Songgang flyover opened in 1990 and Buji and North Ring Road interchanges being built; early 1980s junctions used traffic circles (`环岛`) later replaced by interchanges. | `lead` (open) | Check *深圳市交通志* for exact overpass & first circle dates |
| **Private village room rents & migrant remittances** | Official 100-HH survey covers allocated worker rent (`¥1.25–3.52/mo`) and rural 50-HH spending; private village room rents and migrant remittance shares remain outside annual yearbooks. | Open gap | Check 1985–1992 migrant sociology surveys / village monographs |
