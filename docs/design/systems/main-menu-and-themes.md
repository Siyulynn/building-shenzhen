# Main Menu, Chapters, Themes and Slogans

Status: v1, approved and built 2026-12-25; [§9](#9-as-built) lists where the build differs. Extends [chapters.md](chapters.md) §9 and replaces the R12 flat modal title screen in [r12-core-basin.md](../r12-core-basin.md). Visual reference: [planning-desk-menu-mockup.html](../mockups/planning-desk-menu-mockup.html).

**Boundary:** Pure UI and presentation (`apps/slice-ui/`, `content/slice/chapters.yaml`). No changes to `packages/sim-core`, save-format versions, or golden-run numbers.

---

## 1. Goals and Retirements

As the playable horizon extends past 1984 and 1987 toward January 1992 and later eras, the old R12 modal list of buttons (`New game`, `1984 checkpoint`, `1987 checkpoint`, `Road to power`, `Modern Vector`, `Modern Raster`) no longer scales. This rework establishes:

1. **A permanent bilingual title** that holds across any campaign horizon and respects the anti-blank-slate pillar ([PLAN.md](../../../PLAN.md) §1).
2. **A Planning Desk main menu** anchored on **1979 Full Campaign** as the default start, with structured chapter selection for later starts and upcoming chapters.
3. **Clean separation between historical context and game mechanics** in all menu and chapter copy.
4. **Retirement of the Road to Power exercise** (`menuPilot`) from the menu, while elevating the **2025 Core Basin Vector 3D** view into a dedicated, view-only entry point.
5. **Era-progressing UI themes** that automatically advance with the campaign's chapter by default, with an optional manual lock in Settings.
6. **Evidence-backed period slogans** integrated into the top letterhead strip and toggleable from both the main menu and in-game Game menu.

### Retirements and entry-point changes

| Old entry (`menu.ts`) | Decision | Notes |
|---|---|---|
| `menuPilot` (`3D exercise · Road to power`) | **Retire** | Remove button, `main.ts` handler, and `MENU.pilot*` strings. Remove `src/pilot/` in a follow-up cleanup once confirmed unused by tests. |
| `menuModernVector` (`Modern Core Basin · Vector 3D stress test`) | **Keep & promote** | Re-frame as a detached lower-right **2025 · Core Basin 3D** plate on the main menu. Launches directly into `mountModernStress` (Vector 3D). |
| `menuModernRaster` (`Modern Core Basin · 100m engine comparison`) | **Remove from menus** | Remains accessible from the 2025 Vector 3D top bar (`Compare same spot in 100m Engine` in `modern-mount.ts`). |
| `checkpointRow` / `stressRow` inside Load & Game menus | **Remove from Load/Save** | Chapter starts belong in the Main Menu chapter selector; Load/Save screens show only save slots (`auto`, `1`, `2`, `3`) and file import/export. |

---

## 2. Game Title and Framing

Locked to **Option B** (concise archival stamp):

| Field | Simplified Chinese (`zh`) | English (`en`) |
|---|---|---|
| **Main title** | **特区：深圳** | **Special Zone: Shenzhen** *(masthead lockup: tracked kicker `SPECIAL ZONE` over serif `Shenzhen`)* |
| **Subtitle** | **在南海之滨打造改革** | **The Making of China's Reform on the Southern Frontier** |
| **Archival tag** | `深特档` | `SEZ FILE` |
| **Browser `<title>`** | `特区：深圳` | `Special Zone: Shenzhen` |

### Framing rule (anti-blank-slate)
- **Never use `1979 起` or `From 1979`** as a game subtitle, masthead tag, or origin label. Shenzhenxu (深圳墟), Bao'an County's market town, the Kowloon–Canton Railway, Lo Wu crossing, and surrounding villages all predate 1979 ([PLAN.md](../../../PLAN.md) §1).
- Dates belong only to specific chapter starts (`1979`, `1984`, `1988`, `1992`) and in-game turn headers.

---

## 3. Main Menu Layout: The Planning Desk

The title screen replaces the dimmed centered `#mainmenu` modal with a full-bleed viewport (`100vw × 100vh`) composed of four elements over the live map/city canvas:

1. **Top Letterhead Strip (`#menu-bar`, height `44px`)**
   - Matches the visual weight and tokens of the in-game `#quarter` bar.
   - Left: office badge (`★ 深圳 · 规划建设局` / `★ Shenzhen · Planning`) + active chapter's **period slogan** (hidden cleanly when slogans are toggled off or on narrow viewports `< 960px`).
   - Right: current theme indicator pill (e.g., `Auto · Red Bureau` / `随年代 · 红色机关`, opens Settings), language toggle (`中文` / `EN`), and `Settings` (`设置`).

2. **Left Planning Dossier (`#dossier`, `clamp(360px, 31vw, 438px)`)**
   - Floating archival file card styled with `--guilloche`, `--paper-glass`, double-ruled masthead, and `--lift`.
   - Must fit comfortably above the fold at `1440×900` without vertical scrolling (internal scroll fallback only on shorter viewports).
   - Sections in vertical order:
     1. **Masthead**: archival document header (`深圳市城市规划档案 · 深特档` / `MUNICIPAL PLANNING ARCHIVE · SEZ FILE`), Title (`特区：深圳` / `SPECIAL ZONE` + `Shenzhen`), Subtitle.
     2. **Resume Strip**: shown when at least one save slot exists. One compact row pairing `Continue · <slot> · <date> · <turn>` with a `Load…` button. (When no saves exist, collapses to a single subtle `Load from file…` link in the footer.)
     3. **Campaign Start (`选择战役开局` / `Campaign Start`)**: vertical table of contents, **defaulting to `1979` (Full Campaign)** with an explicit `Default` / `默认` badge. Later playable chapters show `Chapter` / `章节`; unbuilt future chapters show a dashed `Soon` / `开发中` badge and remain selectable to inspect their historical context and theme preview.
     4. **Selected Chapter Briefing**: strictly separates **historical context** from **game mechanics** (see §4), followed by concise starting figures (`residents`, `budget`, `entry / campaign span`). No duplicate slogan inside the briefing card (it already appears in the top letterhead).
     5. **Primary Action Footer**: full-width stamped CTA (`Start Full Campaign (Jan 1979)` / `开始完整战役（1979年1月）`, or `Start in January <YYYY>` for later chapters; disabled with clear label for `upcoming` chapters), plus a one-line footer showing active advisor mode (`Advisors: Full guidance`) and a `Settings & Theme` link.

3. **Top-Right Map Caption Plate (`#map-caption`)**
   - Shows the bilingual place and date of the backdrop currently framed on screen, plus coordinates (`22°32′N · 114°07′E`). Hidden on narrow viewports (`< 960px`).

4. **Detached Lower-Right Plate: 2025 Vector 3D Panorama (`#plate-2025`, width `296px`)**
   - Visually separated from the campaign dossier so view-only exploration is never confused with a playable campaign chapter.
   - Displays a static preview thumbnail of the modern core basin, a `View Only · Vector 3D` / `只看不建 · 矢量三维` pill, a 1-sentence factual description (`8,312` buildings, OSM street network), and a single CTA button **`Launch Vector 3D ↗`** (`进入矢量三维全景 ↗`) that calls `mountModernStress` directly.

### Live backdrop behaviour
- On initial load, the `#map` canvas renders the 1979 core basin behind the Planning Desk (no dark dim overlay hiding the map; only a soft left-edge gradient vignette so the dossier lifts cleanly).
- Selecting another chapter in the dossier crossfades the preview (or pans/re-renders a lightweight preview snapshot) without mutating the underlying live session until the player clicks Start or Continue.
- When `themePreference === 'auto'`, selecting a chapter on the main menu immediately previews that chapter's theme on `document.documentElement.dataset.chapter`.

---

## 4. Separating Historical Context from Game Mechanics

Every chapter entry in the menu briefing **must** separate historical setting from gameplay staging into two distinct fields:

1. **`context` (`历史背景` / `Context`):** Strictly what was happening historically at that date, grounded in `data/evidence/claims/`. Never describe a game-slice map unlock (e.g., Futian/Shahe opening in Feb 1986 via `event.western_land_opens` in [new-land.md](new-land.md)) as if that district did not historically exist or only began in 1984. Never state an event as already past when the chapter opens on its arrival (e.g., the January 1984 visit fires on the first turn of the 1984 save, per [chapters.md](chapters.md) §2).
2. **`scope` (`开局起点` / `In this start`):** Explicitly framed in a tinted inset callout (`border-left: 2px solid var(--cta)`) describing what the player receives in the simulation (e.g., full campaign from Jan 1979; taking over an end-1983 checkpoint with the 1984 visit arriving on turn one; taking over an end-1987 checkpoint).

### Approved initial chapter copy

| Chapter | `context` (Historical setting) | `scope` (Game start) |
|---|---|---|
| **1979 · Full Campaign** *(default)* | **ZH:** 1979年1月，宝安县改设深圳市。深圳墟已是广九铁路与罗湖口岸旁繁盛的县城墟市，周边分布着村落、农田与跨境通道；经济特区体制此时尚未落地。<br>**EN:** January 1979. Bao'an County is reorganized as Shenzhen Municipality. Its county seat at Shenzhenxu is already a busy market town beside the Kowloon–Canton Railway and Lo Wu crossing, surrounded by farms and villages; the Special Economic Zone has yet to be established. | **ZH:** 从1979年完整起步，在罗湖—上步核心片区铺设首批道路、水电与工业用地。<br>**EN:** Play the full campaign from January 1979, laying initial roads, utilities, and workshops across the Luohu–Shangbu core. |
| **1984 · Chapter II** *(The Pioneering Ox)* | **ZH:** 1984年1月，特区争议未息，邓小平即将首次前来视察。罗湖、上步一带已连片成市，工资与外来务工人口同步快速上升，物价也将随之抬头。<br>**EN:** January 1984. The zone is still argued over, and Deng Xiaoping is about to inspect it for the first time. Built districts have taken shape across Luohu and Shangbu; wages and inward migration are climbing rapidly, and living costs are about to follow. | **ZH:** 接手已建设至1983年底的城市存档，首回合即迎1984年视察，并统筹后续公共配套与西向新开放片区。<br>**EN:** Take over an end-1983 city with the 1984 inspection arriving on turn one; expand schools, clinics, transit, and western districts as they open in play. |
| **1988 · Chapter III** *(Land & Prices)* | **ZH:** 1988年1月，距离深圳首次公开拍卖土地使用权仅过去一个月，土地有偿出让刚刚起步，宪法要到四月才写明土地使用权可以转让；与此同时，物价正在加速上涨。<br>**EN:** January 1988. One month after Shenzhen's first public auction of land-use rights, paid land transfer has barely begun, and the constitution will not allow for it until April. Meanwhile prices are rising faster and faster. | **ZH:** 接手1987年底城市存档，在更高的建造成本与通胀环境下平衡城市财政、公交网络与后续向西拓展。<br>**EN:** Take over an end-1987 city and balance its budget, rising build costs, transit, and services through the end of 1991. |
| **1992 · Chapter IV** *(Southern Tour · Upcoming)* | **ZH:** 1992年1月，邓小平再到深圳。他沿途发表的“南方谈话”，回应了改革开放中的一系列重大问题，也将为特区的下一轮发展定调。<br>**EN:** January 1992. Deng Xiaoping is back in Shenzhen. The talks he gives along his southern tour take up the big questions of reform and opening, and will set the tone for the zone's next round of growth. | **ZH:** 本章尚未开放；当前完整战役可连续游玩至1991年底。<br>**EN:** Not yet playable; the campaign currently runs through December 1991. |

*(Chapter III starts from a true January 1988 save, `data/saves/shenzhen-1988-01-checkpoint.json`, written by `npm run save:checkpoints`.)*

---

## 5. Schemas Owned by This Spec

### 5.1 TypeScript interfaces (`apps/slice-ui/src/chapters.ts` & `menu.ts`)

```ts
export const THEME_IDS = ['founding', 'drafting', 'auction', 'spring', 'glass'] as const;
export type ThemeId = (typeof THEME_IDS)[number];

/** 'auto' progresses with the active chapter; a ThemeId locks that theme across all eras. */
export type ThemePreference = 'auto' | ThemeId;

export type ChapterEntryKind =
  | { kind: 'new' }
  | { kind: 'checkpoint'; checkpointId: string }
  | { kind: 'upcoming' };

export interface ChapterMenuMeta {
  readonly yearLabel: string;           // e.g. '1979', '1984', '1988', '1992' (display only; never branched on in sim)
  readonly rowTitle: L;
  readonly rowSubtitle: L;
  readonly isDefault?: boolean;         // true for 1979 full campaign
  readonly entry: ChapterEntryKind;
  readonly context: L;                  // historical setting only
  readonly scope: L;                    // explicit in-game start scope
  readonly placeCaption: L;             // map caption plate label
}

export interface ChapterLook {
  readonly id: string;
  readonly theme: ThemeId;
  readonly title: L;
  readonly page: L;
  readonly focus: readonly L[];
  readonly slogans: readonly Slogan[];
  readonly menu?: ChapterMenuMeta;      // optional so existing chapter tests stay valid
}
```

### 5.2 Content schema (`content/slice/chapters.yaml`)

- Playable chapter ids (`chapter.first`, `chapter.second`, and future `chapter.third`, ...) continue to match `content/slice/scenario.yaml`.
- Optional `upcoming_chapters` list in `chapters.yaml` (UI-only, ignored by `sim-core`) holds preview entries for chapters not yet in `scenario.yaml` (such as `chapter.fourth` / 1992) so no upcoming chapter strings or dates are hardcoded in TypeScript.
- Every `menu` entry in `chapters.yaml` keeps bilingual `{ zh, en }` fields and cites claim IDs in `claims:` for any historical statement in `context`.

### 5.3 LocalStorage keys (UI preferences)

| Key | Values | Default | Owner |
|---|---|---|---|
| `sz.slice-ui.theme` | `'auto'` \| `'founding'` \| `'drafting'` \| `'auction'` \| `'spring'` \| `'glass'` | `'auto'` | `chapters.ts` |
| `sz.slice-ui.slogans` | `'on'` \| `'off'` | `'on'` | `chapters.ts` (existing) |
| `sz.slice-ui.guidance` | `'full'` \| `'low'` | `'full'` | `saves.ts` (existing) |
| `sz.slice-ui.lang` | `'en'` \| `'zh'` | browser / `'en'` | `lang.ts` (existing) |

All reads/writes are wrapped in `try/catch` so private browsing or blocked storage degrades gracefully to in-memory defaults.

---

## 6. Era-Progression Theme System

All themes are implemented strictly via CSS custom properties on `:root[data-chapter="<ThemeId>"]` in `apps/slice-ui/src/chapters.css` using system fonts only (zero web fonts, zero CDN calls). Each theme coordinates **four material layers** (paper/surface texture, header bar + accent rule, interactive accent, and circular municipal seal `#stamp`) so every era feels like a period print/architectural artifact rather than a hue swap:

| ThemeId | Era | Name (`zh` / `en`) | Surface & Texture | Header & Bottom Rule | Primary CTA / Seal |
|---|---|---|---|---|---|
| `founding` | 1979–83 | 红色机关 / Red Bureau | Warm cream `#f9efd6`, banknote guilloché | Maroon `#6e2024 → #4e1316`, gold inner rule | Vermilion `#a33227` / seal `#a33b28` |
| `drafting` | 1984–87 | 青铜图纸 / Bronze Drafting | Ivory drafting stock `#f5f1e4`, blueprint-blue micro-grid | Oxidized bronze `#7c4822 → #59300f`, `3px` blueprint bottom rule `#2f7f95` | Rust-bronze `#9e4822` / seal `#94501f` |
| `auction` | 1988–91 | 土地与报刊 / Auction & Press | Warm newsprint `#f2ede2`, hairline broadsheet column rules | Charcoal slate `#323a40 → #21272b`, `3px` cinnabar bottom rule `#a8322d` | Cinnabar `#a12f26` / seal `#9b2c25` |
| `spring` | 1992–99 | 春潮画册 / Spring Celadon | Warm alabaster `#f7f3e8`, fine elevation grid | Muted architectural jade-slate `#25574e → #173b34`, `3px` brushed gold rule `#cfa248` | Deep jade `#245b4f` / seal `#1f594d` |
| `glass` | 2000s / 2025 | 现代规划馆 / Civic Glass | Translucent frost `rgba(246, 249, 252, .90)` + `backdrop-filter: blur(10px)` | Harbor navy `#163042 → #0e212e`, `3px` steel-cyan rule `#3898b0`, `3px` border radius | Harbor teal `#1c627a` / seal `#1c627a` |

### Theme resolution rule

```ts
export function resolveTheme(pref: ThemePreference, chapterTheme: ThemeId): ThemeId {
  return pref === 'auto' ? chapterTheme : pref;
}
```

- **Default (`auto`):** `main.ts` sets `document.documentElement.dataset.chapter = resolveTheme(themePref, activeTheme)`.
  - On the **Main Menu**, `activeTheme` is the currently highlighted chapter's theme (starting on `founding` for 1979).
  - In **active play**, `activeTheme` is `chapterLook(x.state, slice).theme` — so crossing a chapter boundary transitions the UI automatically, and loading an earlier or later save restores that save's era look.
- **Manual override:** selecting any of the 5 themes in **Settings** persists `sz.slice-ui.theme = <ThemeId>` and locks that look across both the Main Menu and in-game HUD until the user switches back to `Follow the Era (Default)`.

### Settings modal (shared between Main Menu & Game Menu)
- **Interface Theme**: full-width `Follow the Era (Default)` button (displaying the 5-era progression swatches) above a 5-column row of **miniature UI preview cards** (each rendering a tiny top bar, paper surface, rail/chips block, and circular seal icon—never raw color stripes).
- **View** offers Auto / Day / Overcast / Rain / Evening (自动 / 白天 / 阴天 / 雨天 / 傍晚) for the 3D picture only. Day is the default and the fallback for unavailable or invalid preferences. [Auto](campaign-b3a-weather.md#one-choice-in-settings) follows the turn only when selected. Store the chosen mode in `sz.slice-ui.time-of-day`.
- **Historical Slogans**: `Show` / `Hide` segmented toggle.
- **Advisor Guidance**: `Full guidance` / `Brief notes` segmented toggle.
- **Language**: `简体中文` / `English` segmented toggle.

### 2025 Vector 3D Explorer HUD alignment
- Launching **2025 · Core Basin 3D** opens `mountModernStress` directly (`apps/slice-ui/src/stress/modern-mount.ts`), styled with `glass` design tokens (`rgba(18, 39, 54, .92)` frosted top bar, frosted landmark pin list, `← Main menu`, `⇄ Compare same spot in 100m Engine`, `Camera`, `Relief`, and `中文 / EN`).
- Campaign-only HUD plates (`Turn`, `Budget`, `Population`, `Decisions`, `#stamp` / `SHOW VERDICT`) must never appear inside the 2025 Vector 3D Explorer.

---

## 7. Historical Slogans and Evidence Gating

All slogans are read from `content/slice/chapters.yaml` and must follow `docs/research/evidence-protocol.md` (no hardcoded slogan strings in UI code; every slogan cites claim IDs).

### Placement and behaviour
- **In-game:** `#quarter .slogan` (existing top letterhead strip in `chapters.css`), driven by `sloganOf(state, slice)` and hidden when `sz.slice-ui.slogans === 'off'` or viewport width `< 1380px`.
- **Main menu:** `#menu-bar .slogan-strip`, showing the highlighted chapter's opening slogan using the same hairline gold styling and obeying the same `sz.slice-ui.slogans` toggle. No hanging cloth banners or duplicate slogan lines inside the dossier body.

### Current evidence status

| Era / Trigger | Slogan (`zh` / `en`) | Evidence Status |
|---|---|---|
| 1979 start | 解放思想，实事求是 / Emancipate the mind, seek truth from facts | **Sourced** (`phase1.slogan.emancipate_the_mind`) |
| After `news.1981q1.shekou_slogan` / 1984 start | 时间就是金钱，效率就是生命 / Time is money, efficiency is life | **Sourced** (`phase1.local.shekou_slogan_1981`) |
| From `1987-01` / 1988 start | 开拓、创新、献身 / Pioneer, innovate, give of yourself | **Sourced** (`phase2.slogan.shenzhen_spirit.1987`) |
| 1990 (8-character Shenzhen Spirit) | 开拓、创新、团结、奉献 | **Lead** — needs claim in `data/evidence/claims/` before shipping |
| 1992 (Southern Tour) | 发展才是硬道理 *(or 空谈误国，实干兴邦)* | **Lead** — needs primary claim before Chapter IV ships |
| 2025 Explorer (optional) | 来了就是深圳人 | **Lead** — omit from 2025 view until sourced |

---

## 8. Implementation Plan and Verification

Implement in small, self-contained commits inside `apps/slice-ui/` and `content/slice/`:

1. **Theme tokens & storage (`chapters.css`, `chapters.ts`)**: add `auction`, `spring`, and `glass` CSS custom property blocks; add `THEME_IDS`, `ThemePreference`, `readStoredTheme`, `storeTheme`, and `resolveTheme`.
2. **Chapter menu metadata (`content/slice/chapters.yaml`, `chapters.ts`)**: extend `compileLooks` with optional `menu` and `upcoming_chapters` parsing; add unit tests checking `chapters.yaml` against `scenario.yaml` and validating claim references.
3. **Title strings & retirements (`strings.ts`, `menu.ts`, `main.ts`)**: update `MENU.title` / subtitle / `pageTitle` to **特区：深圳 / Special Zone: Shenzhen**; remove `menuPilot` and `menuModernRaster` from menus; add clean `Load` and `Settings` modal renderers.
4. **Planning Desk main menu (`menu.ts`, `bureau.css` / `menu.css`, `main.ts`, `index.html`)**: replace the `#mainmenu` centered box with the full-bleed Planning Desk layout (top letterhead, left dossier, map caption, lower-right 2025 Vector 3D plate) over the live map canvas.
5. **2025 Vector 3D styling pass (`stress/modern.css`, `stress/modern-mount.ts`)**: harmonize the Vector 3D top bar and landmark pin panel with `glass` tokens and keep `Compare same spot in 100m Engine` inside its header.

### Verification checklist before merge
- `npm run check` passes (typecheck, Vitest, `evidence:validate`, and `drift` with **zero drift** on all golden runs).
- Unit tests cover:
  - `resolveTheme('auto', chapterTheme)` follows chapter transitions and loaded saves; manual `ThemeId` overrides all chapters; invalid/blocked storage falls back to `'auto'`.
  - `chapters.yaml` menu entries parse cleanly in both `zh` and `en` and match `scenario.yaml` ids.
  - Main menu defaults to `1979` full campaign, renders no `menuPilot` or `menuModernRaster` buttons, and exposes `menuModernVector` via the 2025 plate.
- Visual check in both `zh` and `en` at `1440×900` and `1024×768`: zero dossier overflow/clipping, all 5 themes legible on both Main Menu and in-game HUD, slogans toggle cleanly on/off.

---

## 9. As built

Built as specified, with these differences.

| What | Why |
|---|---|
| The approved copy for 1984, 1988 and 1992 was reworded (§4 holds the new text; the mock-up keeps the old) | **1984:** it was not the first central visit, because Hu Yaobang came in February 1983 (`phase1.politics.hu_yaobang_1983`); it was Deng Xiaoping's first. Living costs rose 2% in 1983 and took off in 1984-85. **1988:** no claim supports tighter credit in January, and land sales bring the player no money yet. **1992:** the results of the tour came later than January; the tour itself now has a claim, `phase2.politics.southern_tour.1992` |
| The English subtitle is "The Making of China's Reform on the Southern Frontier"; the mock-up keeps the earlier wording | the user's choice, 2026-12-25 |
| Residents, budget and turn are read from each chapter's city, not written in `chapters.yaml` | a rebuilt save cannot leave a stale figure behind |
| The 1992 entry shows the city the scripted player has in January 1992 | the chapter can't be started yet, so the save is only looked at |
| `ChapterMenuMeta` is `ChapterMenu`, with the row, heading, era, button and place lines beside `context` and `scope`; an upcoming chapter names the `backdrop` it borrows | every line on the page is content, in both languages |
| Browser saves are stored gzipped (`saves.ts`) | a 1988 city is a 4 MB save and a page gets about 5 MB: saving and autosave were refused from about 1987. Save text, exported files and save versions are unchanged, and older slots still load |
| The game asks for a file copy: after two turns, then a year after each export or "Later" (`saves.ts` `FileCopy`, kept in the save). Load and the Game menu say that saves stay in this browser, and the Game menu shows the last file copy | browser saves go when the browser's data is cleared, and players who only pressed Save would not know |
| Starting the third chapter from the menu shows its opening page | a loaded save does not count as a new chapter, so it was never seen |
| The 100 m comparison city hides the turn, budget, seal and slogan | it is for looking at |
| The 2025 view is now the whole city from Luohu to Shekou, with no engine figures; [city-2025](city-2025.md) replaces what this page says about the Core Basin 3D explorer | the user's choice, 2026-12-26 |

Starting in January 1984 shows the bronze look on the title screen and the red one for the first quarter, because the second chapter begins when the visit has come ([chapters.md](chapters.md) §9).

**Not built:** removing `src/pilot/`. Its button is gone, but the live city, the campaign streets and their tests still import from it.
