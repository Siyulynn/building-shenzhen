# Statistics check and calibration targets, 1979 to 1992

**Date:** 2026-12-24, extended 2026-12-25. **Status:** 147 figures for prices, pay and people, 1979 to 1990, are `verified`: Siyulynn compared them with the pages on 2026-12-25. Every other figure is `sourced`, read by AI from page images and not yet checked by a person.

The first two books are the statistical bureau's compilations for [1979–1985](../../data/evidence/sources/sz_stats_1979_1985.yaml) and [1986–1990](../../data/evidence/sources/sz_stats_1986_1990.yaml). The second round read the yearbooks of [1991](../../data/evidence/sources/sz_yearbook_1991.yaml), [1992](../../data/evidence/sources/sz_yearbook_1992.yaml) and [1993](../../data/evidence/sources/sz_yearbook_1993.yaml), and a [history of planning in Futian](../../data/evidence/sources/chen_2012_futian_planning_1980_2010.yaml). The scans are reference only and are not in this repository.

## What the first check found, 1979 to 1990

Every figure in Gemini's [research pack](phase2-1985-1992-statistics-and-facts.md) matched the page. These notes around the figures were wrong or incomplete, and are corrected there:

- **Later population figures were not revised upward for 1990.** The books and the later series agree to 1986, then part: 201.94万 against 167.78万 in 1990. By 1992 the later series is the higher one. Joining one series' 1990 to the other's 1991 would invent growth.
- **Clothing, daily goods and service prices for 1981 to 1985 were left blank**, though the 1979–1985 book prints them.
- **Motorcycles are counted beside motor vehicles**, not inside them.
- **Nanshan's subdistricts** are on book page 7, not 15. January 1990 has official support; September has none yet.
- **Mawan's start** is disputed: December 1987 in a search summary, April 1985 in a photograph caption.
- **Port cargo in 1990:** the smaller figure, 1,210万吨, is an estimate made as the year ended. The book's 1,292.49万吨 is the counted figure.

Read these with care: 1990 budget revenue leaves out customs money; housing floor and village labour jump in ways that suggest a change of scope (1987 to 1988, 1988 to 1989); the household survey covers settled worker families, not migrants; rural income for 1989 prints as "16 622", a misprint.

The 1979–1985 book also covers the years the game already plays, so its tables of schools, health, building costs, housing, roads and taxis are now claims too, with a 1,000-household survey from the second quarter of 1984.

## What the second check found, 1991 and 1992

Again the digits matched and some notes did not. Corrected:

- **Budget revenue for 1987 to 1989 has two values.** The 1993 yearbook prints more than the 1986–1990 book, so 1987 spending is 0.80 or 0.91 of revenue. The reason first given, special funds, cannot be right: in 1987 and 1988 the whole gap is in one tax. The targets use the 1993 yearbook for every year.
- **The service-industry census changed 1990 and 1991 only.** Joining the revised 1990 to the old 1989 invents growth, so there are two pairs of targets and they are never mixed.
- **Futian's dates.** The Hopewell agreement is dated 23 November 1981, not 26. The 1986 plan was printed that February and approved by the province in June 1990; the cited pages have no State Council approval in September 1986. In December 1988 the district plan was reviewed, not approved.
- **Nanshan.** The 1991 yearbook dates the approval to 4 February 1990, while two later official pages say January. The draft called this resolved and kept September as the opening; it is an open conflict, and September has no source. The draft's quotation was a paraphrase.
- **Electricity.** The draft joined electricity used to the older series, which is electricity sold. For 1992 the yearbook also contradicts itself: 30.16 or 33.19亿 kWh used in the SEZ.
- **SEZ villagers in 1992.** The farming column is blank, not zero.
- **Combined claims were split.** Several draft claims held two years or two figures under one quotation. Each year is now its own claim with the number as printed.

New from the 1993 yearbook: bus figures from 1981, price changes for 1980, SEZ output for 1980, construction apart from industry, and floor area for 1986 to 1991. Its titles also confirm that the 1979–1985 tables of roads and taxis cover the SEZ.

Two misprints: 234 clinics in 1986 should be 243, and 1991 income in the living-standard score prints as "42 544".

## The targets

[targets_1979_1992.yaml](../../data/calibration/targets_1979_1992.yaml) names the claims, what to read in the game, and the traps. They don't pass or fail a run; those checks stay in `content/slice/`. Worked out from the claims:

| Target | 1979 | 1980 | 1981 | 1982 | 1983 | 1984 | 1985 | 1986 | 1987 | 1988 | 1989 | 1990 | 1991 | 1992 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Food prices (previous year = 100) | – | 108.3 | 117.9 | 116.6 | 105.9 | 106.6 | 128.5 | 108.1 | 118.7 | 133.7 | 126.6 | 95.4 | 99.2 | 109.2 |
| Clothing prices (previous year = 100) | – | 100.0 | 99.2 | 98.8 | 96.6 | 100.9 | 106.2 | 99.3 | 106.0 | 117.8 | 120.6 | 110.4 | 103.8 | 104.0 |
| Daily goods prices (previous year = 100) | – | 100.3 | 101.3 | 99.1 | 98.3 | 100.1 | 105.9 | 103.2 | 113.1 | 122.2 | 121.6 | 99.8 | 101.1 | 99.6 |
| Service prices (previous year = 100) | – | 100.7 | 101.6 | 108.7 | 100.9 | 119.3 | 117.2 | 106.9 | 107.4 | 112.2 | 125.7 | 127.7 | 115.4 | 109.4 |
| Average pay a month in the SEZ | 69.4 | 94.4 | 99.7 | 117.3 | 134.2 | 188.8 | 210.3 | 214.0 | 233.2 | 295.2 | 326.6 | 366.4 | 433.3 | 512.6 |
| Living income a person a month, urban worker families | – | – | – | – | – | – | 147.8 | 140.2 | 160.6 | 198.6 | 286.2 | 319.2 | 350.4 | 448.7 |
| Share of spending that goes on food | – | – | – | – | – | – | 0.48 | 0.54 | 0.54 | 0.56 | 0.54 | 0.47 | 0.44 | 0.42 |
| Temporary people as a share of everyone in the SEZ | 0.01 | 0.11 | 0.25 | 0.35 | 0.42 | 0.43 | 0.51 | 0.47 | 0.52 | 0.59 | 0.65 | 0.61 | 0.64 | 0.61 |
| People in the SEZ | 71,400 | 94,100 | 131,300 | 198,600 | 285,000 | 337,500 | 469,800 | 488,700 | 599,600 | 784,000 | 1,026,900 | 1,009,800 | 1,198,000 | 1,220,100 |
| Primary and middle pupils per 100 registered residents | 18.1 | 17.4 | 18.5 | 17.8 | 16.9 | 19.7 | 21.2 | 21.9 | 22.2 | 21.8 | 22.6 | 21.1 | 21.0 | 21.1 |
| Hospital beds per 1,000 people | 3.61 | 2.70 | 3.06 | 1.85 | 2.50 | 3.39 | 2.76 | 3.00 | 2.67 | 2.36 | 2.05 | 2.22 | 2.07 | 2.58 |
| Doctors per 1,000 people | 2.80 | 2.64 | 2.57 | 2.48 | 3.02 | 3.50 | 3.14 | 3.68 | 3.28 | 2.78 | 2.44 | 2.74 | 2.47 | 2.64 |
| Services as a share of SEZ output | – | 0.50 | 0.44 | 0.44 | 0.45 | 0.49 | 0.51 | 0.52 | 0.54 | 0.53 | 0.50 | 0.47 | 0.37 | – |
| Industry and construction as a share of SEZ output | – | 0.38 | 0.49 | 0.51 | 0.50 | 0.49 | 0.48 | 0.47 | 0.43 | 0.45 | 0.49 | 0.53 | 0.62 | – |
| Services as a share of SEZ output, after the census | – | – | – | – | – | – | – | – | – | – | – | 0.50 | 0.47 | 0.49 |
| Industry and construction as a share of SEZ output, after the census | – | – | – | – | – | – | – | – | – | – | – | 0.50 | 0.52 | 0.51 |
| City spending over city revenue | 1.73 | 1.32 | 0.96 | 0.96 | 0.96 | 0.95 | 0.93 | 0.92 | 0.80 | 0.76 | 0.76 | 0.91 | 0.89 | 0.98 |
| Electricity a year per person in the SEZ (kWh) | 252.1 | 308.2 | 411.3 | 538.8 | 631.6 | 918.5 | 925.9 | 1,134 | 1,539 | 1,704 | 1,683 | 1,954 | 2,046 | 2,197 |
| Cost of a square metre of housing | 85.0 | 137.0 | 185.0 | 217.0 | 241.0 | 302.0 | 275.0 | – | – | – | – | – | – | – |
| Cost of a square metre of factory | 98.0 | 149.0 | 149.0 | 231.0 | 233.0 | 242.0 | 287.0 | – | – | – | – | – | – | – |
| Building floor area in the SEZ | 1,220,000 | 1,560,000 | 2,190,000 | 3,120,000 | 4,590,000 | 6,890,000 | 9,810,000 | 12,500,000 | 14,610,000 | 25,990,000 | 30,450,000 | 33,020,000 | 36,010,000 | – |
| Bus trips a year per person in the SEZ | – | – | 12.0 | 27.0 | 49.1 | 88.1 | 110.3 | 116.5 | 151.2 | 208.4 | 163.1 | 207.0 | 201.7 | 214.8 |
| Buses per 10,000 people in the SEZ | – | – | 1.52 | 1.21 | 1.93 | 2.96 | 3.26 | 4.30 | 3.99 | 3.57 | 3.85 | 4.02 | 5.95 | 6.49 |
| Taxi and minibus trips a year per person | 8.12 | 25.7 | 22.7 | 35.9 | 40.8 | 48.7 | 40.5 | 42.5 | 46.9 | 38.7 | 31.4 | 35.3 | 31.7 | 48.2 |
| Metres of paved road per person in the SEZ | 0.11 | 0.50 | 0.37 | 0.28 | 0.25 | 0.32 | 0.34 | 0.41 | 0.35 | 0.32 | 0.25 | 0.27 | 0.24 | 0.25 |
| Port cargo a year | 103,000 | 296,000 | 700,000 | 910,000 | 1,405,000 | 2,103,000 | 3,268,000 | 3,059,700 | 4,854,000 | 7,338,000 | 9,560,200 | 12,924,900 | 15,626,000 | 19,560,000 |

## The game beside the record

This table is a snapshot from 24 December 2026. `npm run drift` now makes a current one ([drift-report](../design/systems/drift-report.md)).

Measured on `470532f` with the `historical_prologue` policy, seeds 1 to 4. All 22 existing checks still pass for seed 1. Nothing in the simulation was changed here.

| What | Game | Record | Reading |
|---|---|---|---|
| Pay a month, 1983 | ¥128 in December | ¥134, year average | Fits. The record then jumps 41% in 1984. |
| Pupils per 100 residents, 1983 | 18 to 20 | 17 | Fits. |
| Food prices, 1980 to 1984 | +23% | +55% | Too slow. |
| Clothing and daily goods, 1980 to 1984 | +12% | -5% and -1% | Should be flat until 1985. |
| Services, 1980 to 1984 | +19% | +33% | Somewhat slow. |
| Services' share of output, 1983 | 54% | 45% | Too high. |
| Industry and construction, 1983 | 42% | 50% | Too low. |
| Electricity per person, 1983 | 712 kWh | 632 kWh | Close. |
| Income per townsperson | ¥73 in December 1983 | ¥98 to ¥104 in spring 1984 | Low, but the 1984 pay jump explains much of it. |
| Health care | need met falls to about 0.16 | beds and doctors per person roughly held | The scripted run builds far too little. |

The yearly price jumps of 1985 (+22.5%), 1988 (+28.1%) and 1989 (+25.4%) can't come from one steady monthly rate, so play beyond 1984 needs a yearly price series.

## Still open

- A person's check of the other pages, including every figure for 1991 and 1992, before any of them becomes a pass or fail check.
- Why the later population series parts from the books, and why the two books differ on budget revenue.
- Village rents and what migrants sent home. The books have neither: the 1984 survey's settled employees sent 6.9% of income to others, 16% for single people.
