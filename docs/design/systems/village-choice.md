# The village choice

Status: built 2026-12-25. This spec owns the village projects, the ban on rebuilding and what the player sees of them. It is the first part of `PLAN.md` §10's playable neighbourhood test; §6 lists what is missing.

## 1. What it is for

Villagers add cheap rooms as rents rise ([phase1-slice §5.2](phase1-slice.md)). The rooms house the workers, and most of the later ones are illegal, which the annual review and scrutiny count against the city. The player decides what to do about it, village by village.

**Old villages stay.** On 24 December 2026 the project owner decided that villages stay and grow taller by themselves, and that paying to rebuild them waits for evidence. So every choice below touches only floor that is not up to code. The villagers' own houses and permitted floor are never pulled down, and no village land is freed for zoning.

## 2. The four choices

| Choice | Template | What happens |
|---|---|---|
| Leave it | none | Villagers keep adding rooms. The illegal share grows |
| Improve it | `project.village_upgrade` (R22, unchanged) | The floor becomes legal. Nobody moves. Upkeep every year |
| Clear it now | `project.village_clearance` | The floor comes down. Tenants crowd into what is left or look elsewhere, and petition |
| Rehouse first, then clear | `project.village_rehousing` | The floor stays until its tenants have rooms, then they move and it comes down |

## 3. Rules

- **Project kind** `village_clearance`, target `area`, priced per m² like an upgrade: up to `m2_max` of completed village floor that is not permitted, refused below `m2_min`, frozen at commit. An area has one village project at a time, of any kind. It adds no floor, so it owes no upkeep.
- **Pulled down** in the blocks' cohort order, village shops included, logged as `demolish`.
- **Who loses a room.** The tenants who no longer fit at the crowding of that month, or at a bed each if it was less crowded. Then:
  - *Clear now:* nobody arranges anything. The housing step's ordinary rules follow: people crowd in, those above the crowding cap look for a room in reach they can afford, and the rest leave the city ([needs-and-mood §16](needs-and-mood.md)). Scrutiny rises by `scrutiny_per_100` for each 100 people.
  - *Rehouse first:* each must have a room in another area joined by road, at a rent within `rent_share` of pay, no more crowded than the one lost. If any would find none, nothing is pulled down, and the project shows `waiting: 'rooms'` and tries again next month. When all fit, they move with their jobs and savings, and the floor comes down the same month.
- **No rebuilding.** For `no_build_months` after a clearance, the area's villagers start no floor (`villagePlots[].noBuildUntil`). Floor already under construction is finished.
- **Recorded on the project:** `people` (left without a room) and `moved` (rehoused first).
- The new state fields are optional, so the save version stays 14. A run that orders no clearance plays exactly as before.

## 4. What the player sees

The Population panel has the four choices for the picked area: price, how many people would lose their room, and how many have nowhere to go yet. Selecting any cell in an area with a village offers a button that opens it. The figures come from the sim's own trial (`clearanceTrial`), not an estimate in the UI.

## 5. Evidence, and what is a guess

| What | Basis |
|---|---|
| The city limited private and village building in this period | Sourced, unverified: a pause on private building in July 1980 (`phase1.land.private_building_pause_1980`), rules for villagers' houses in 1982 (`phase1.land.village_house_rule_1982`), a stop to illegal private houses at Qingshuihe in 1984 (`phase1.land.qingshuihe_unauthorized_1984`), a ban in 1985 (`phase1.land.illegal_building_ban_1985`) and measures for illegal buildings in 1987 (`phase1.land.illegal_building_rules_1987`). Most are known by title only |
| Rooms were actually pulled down before 1984 | **Not found.** Clearing is a game choice |
| Tenants were rehoused first | **Not found.** Rehousing is a game choice |
| Every price, length of work, the ban's 24 months, the petitions | **Guesses**, in `params/slice.yaml` |

To look for: the operative text of the 1982 rules and the 1987 measures; any dated demolition of village rooms or sheds.

## 6. Not built yet

- Following the same families for eight quarters on screen, and their school places.
- Compensation paid to the villagers for lost rent.
- Freed land, and rebuilding a village.
- (Built since: people and vehicles on the streets, `street-life.md`.)
