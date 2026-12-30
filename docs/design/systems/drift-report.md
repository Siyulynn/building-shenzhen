# The drift report

Shows where the game drifts from the record. The user chose it on 2026-12-25, after checking 147 figures by hand: after each game change a report appears by itself, and nothing gets blocked.

- **Run it:** `npm run drift`, or `npm run check`, which ends with it. Add `-- --policy aggressive --seed 2` for another run. Add `-- --chapter chapter.second` to stop at the end of 1987. It takes about ten seconds and always exits 0, even if it breaks.
- **What it plays:** the scripted historical run, seed 1, to the content's last turn. Seeds 1 to 3 end within a few points of each other on nearly every row.
- **What it writes:** a short table in the console, and `build/drift/report.html` with a chart and every year for each target.
- **What it compares with:** `data/calibration/targets_1979_1992.yaml`, which names claims and holds no figures. Targets whose claims a person has verified come first; the rest are listed apart as unchecked. A claim that is verified later moves its target up without any change here.

## Reading it

- `level` targets compare the value itself. `growth` targets start both sides at 100 in the first year, because the game's land is smaller than the zone. `chain` targets multiply yearly price rises up from 100.
- A gap is the game over the record, less one, in the last year played. Within 10% reads "close", within 25% "off", beyond that "far off". The words pick a colour and nothing else.
- From 1984 the game takes its yearly price rises from the record (`content/slice/prices.yaml`), so a price gap in later years was made before 1984. Clothing and daily goods are one kind of goods in the game, so both can't fit.
- A share near zero gives a huge gap: 3% of people against 1% in 1979 is +156%. Look at the values, not the percentage.
- The run is one script, not a player. A gap can be the script's fault: floor space is low partly because the script stops ordering land.
- Two series are cut where the record changes how it counts, and the parts are never joined: output from 1990 (the service census) and floor space from 1988.
- Spending over revenue leaves out works paid with bank loans; the repayments stay in. This is our reading of the record, not something a source says. From 1982 to 1984 the banks lent more for construction each year than the whole budget spent (`docs/research/phase1-statistics-1979-1985.md` §4, read by OCR; the loans add up to 28% of construction, and `phase2.investment.city.bank_loan_share.1986` says 30%). The national series also leaves out state debt payments and foreign-loan works (`phase2.fiscal.national.spending_scope_before_2000`). For 1979 the figures can't settle it.
- Works paid with land-sale money are left out too, because the sales are not in the game's revenue. The city's own report on the 1990 budget names seven kinds of revenue, and land sales are not one of them (`phase2.fiscal.city.revenue_lines.1990`). A later report does count them in the 1994 budget (`fiscal.land_receipts_in_budget.1994`), so 1988 to 1991 is our reading. It matters little: with the sales in revenue and their works in spending, the four years come out within 0.05 of this count on seed 1. The land account's fees and opening money are spent first, and those works still count. Loan repayments stay in: the same report puts them under spending (`phase2.fiscal.city.loan_repayment_in_spending.1990`).
- The game's city also pays the bill for bought power, more than a fifth of its revenue in 1991. That report names no such line (`phase2.fiscal.city.spending_lines.1990`). The bill is still counted here, because the player's city really pays it.
- The checkpoint bands of 1979, 1980 and 1983 (`city.general.spending_over_revenue`) still count every work, however it is paid. In 1979 the real budget spent 1.7 times its revenue, and the game only reaches that with loans. Without them it spends 0.8.

## Adding a measure

Add the target's id to `TARGET_MEASURES` in `packages/sim-core/src/measures.ts`; the game's own screens can read the same ones. Targets without one are listed as not measured. Hard checks stay in `content/slice/`, and turning a row into one needs the user's decision and a verified claim.
