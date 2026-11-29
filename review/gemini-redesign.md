# Junior Music Rooms — Gemini modern UI redesign (raw output)

Generated: Sunday 29 November 2026, 21:36 GMT (Europe/London, UTC+0)

## How this was run

- Tool: `/home/box/t3code/bin/gemini-ask` (official one-shot wrapper)
- Model: `gemini-4-neon`
- Provider: T3 Code Antigravity (Google AI Pro) at `127.0.0.1:3666`. No re-auth, restart or reconfiguration.
- Input: post-`visual-fixes` UI source (no env files, codes or secrets). Screenshots were described, not attached (the wrapper has no image attachments).
- A first stdin-pipe attempt failed immediately with `EAGAIN` on `readFileSync(0)`. Retry used file redirection (`< prompt.md`), which worked.
- The RPC `plan` + `approval-required` path again exceeded the wrapper's 180s poll and fell back to `t3 thread start`. Both completed with the same model. The plan-mode reply is longer and slightly different on typography (Inter + Newsreader vs Plus Jakarta Sans + Inter). Both raw replies are below.

Thread A (plan + approval-required): `thread:project:9fa63df4-5702-48df-97c4-df9f5de27725:ebaacf45-9603-4227-a35c-1a25106da7aa` — started 21:32:40 GMT.

Thread B (`gemini-ask` stdout / CLI fallback): `mcp:f17f4c1e-e2d4-473d-b886-2b82bc7cecf1` — default + full-access, `thought_level=low`, completed 21:36:49 GMT.

---

## Raw reply — Thread A (plan mode)

## 1. Design Direction

**Junior Music Teaching Rooms** should feel like a calm, modern British conservatoire studio tool — crisp, architectural, and effortless to scan between 30-minute lessons rather than a pastel intranet table. Visually, the redesign replaces uniform sage-tinted boxes and heavy 1px gridlines with warm alabaster surfaces (`#F6F5F0` canvas, `#FFFFFF` sheets), whisper-thin stone hairlines (`#E3E0D8`), deep botanical spruce (`#1B4D45`) as the sole primary brand accent, and warm ochre (`#B45309`) strictly for weekly overrides and focus.

For typography, we pair **Inter** (self-hosted via `next/font/google`) for all schedules, controls, and tabular time slots with **Newsreader** (optional single-weight optical serif via `next/font/google`, falling back to `Georgia, serif`) for page `<h1>` titles only; Inter earns its bytes through superior small-size legibility (`11–13px` room cells), disambiguated characters, and true `tabular-nums`, while Newsreader lends quiet, trustworthy school-institution character without decoration.

What makes the product feel 2026 rather than 2018:
- **Inset cell tiles** inside a low-noise grid so every slot (`Own`, `Free`, `Note`, `Changed`) reads as a discrete, tappable object instead of flat spreadsheet cells.
- **Restrained day identity** using crisp tonal date badges and 4px accent pips instead of loud full-width pastel Excel bars.
- **Slim, translucent sticky context** (`backdrop-filter`) that stops duplicating the H1 in a chunky solid banner and collapses cleanly into a segmented day-pill rail on phones.
- **Sheet-style dialogs** (bottom sheets on mobile, layered cards on desktop) with structured `You give ⇄ You get` swap comparisons and a single cohesive surface hierarchy across week, rota, login, and admin.

---

## 2. Design System

### Colour Tokens & WCAG 2.1 AA Contrast

All ratios are calculated against their intended backgrounds (text ≥ 4.5:1, interactive UI boundaries/focus ≥ 3:1).

| Token | Hex | Role | Contrast Check |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#F6F5F0` | Page background (warm alabaster) | — |
| `--bg-surface` | `#FFFFFF` | Cards, day sheets, dialogs, inputs | — |
| `--bg-subtle` | `#EFEDE7` | Recessed wells, table headers, hover fills | — |
| `--bg-lunch` | `#E7E4DC` | Lunch row band | — |
| `--ink-primary` | `#17211F` | Primary headings, teacher names, values | **16.5:1** on `#FFF`, **15.1:1** on `#F6F5F0` |
| `--ink-secondary` | `#485451` | Subtitles, nav links, lunch label, helper copy | **7.9:1** on `#FFF`, **7.2:1** on `#F6F5F0`, **6.2:1** on `#E7E4DC` |
| `--ink-subtle` | `#5A6662` | Eyebrows, table headers, timestamps, metadata | **6.0:1** on `#FFF`, **5.5:1** on `#F6F5F0`, **5.1:1** on `#EFEDE7` |
| `--border-subtle` | `#E3E0D8` | Decorative card dividers & grid hairlines | Non-text structural divider |
| `--border-control` | `#838C88` | Input, select, checkbox & secondary button borders | **3.4:1** on `#FFF`, **3.1:1** on `#F6F5F0` (AA UI) |
| `--accent` | `#1B4D45` | Primary buttons, active mobile day tab, nav badge | **9.6:1** with `#FFFFFF` text; **8.8:1** on `#F6F5F0` |
| `--accent-hover` | `#133A34` | Primary button hover | **12.5:1** with `#FFFFFF` text |
| `--accent-tint` | `#E4F0EC` | Active nav pill, week label pill, brand mark well | — |
| `--accent-ink` | `#143D36` | Text on `--accent-tint` | **10.2:1** on `#E4F0EC` |
| `--focus-ring` | `#B45309` | Global `:focus-visible` outline (`2px solid`, `2px` offset) | **5.0:1** on `#FFF`, **4.6:1** on `#F6F5F0` (AA UI) |
| `--cell-own-bg` / `-hover` | `#D4EAE0` / `#C2E0D2` | Own booking tile surface / hover | — |
| `--cell-own-ink` | `#123B32` | Own booking text | **9.8:1** on `#D4EAE0`, **8.8:1** on `#C2E0D2` |
| `--cell-free-ink` | `#2E5C52` | Free slot label | **7.6:1** on `#FFF`, **6.8:1** on `#EAF4F0` hover |
| `--cell-free-border` | `#739389` | Dashed border on Free slot tile | **3.35:1** on `#FFF` (AA UI) |
| `--cell-label-bg` / `-hover` | `#FEF5DC` / `#FBE9B8` | Room note / label tile surface / hover | — |
| `--cell-label-ink` | `#573C0A` | Room note / label text | **9.4:1** on `#FEF5DC`, **8.5:1** on `#FBE9B8` |
| `--changed-accent` | `#B45309` | Weekly override 3px inset edge & 6px dot | **5.0:1** on `#FFF`, **4.0:1** on `#D4EAE0`, **4.6:1** on `#FEF5DC` |
| `--danger` / `-hover` | `#B02A22` / `#8E2019` | Destructive primary buttons | **6.6:1** / **8.9:1** with `#FFFFFF` text |
| `--danger-bg` / `-ink` | `#FDF2F1` / `#96221B` | Error banners & danger confirm well | **7.6:1** on `#FDF2F1` |
| `--danger-border` | `#C86D66` | `danger-outline` button border & error left rule | **3.6:1** on `#FFF` (AA UI) |
| `--warning-bg` / `-ink` | `#FCF4E6` / `#663C0C` | Warning banners (archived / past week) | **8.7:1** on `#FCF4E6` |
| `--stale-bg` / `--stale-pill` | `#F3EFE8` / `#F2DFC0` | Stale swap card & status pill | **8.3:1** / **7.4:1** with `--warning-ink` |
| `--success-bg` / `-ink` | `#E8F4EE` / `#16463B` | Action confirmation toasts & swap preview | **9.6:1** on `#E8F4EE` |
| `--pill-inactive-bg` / `-ink` | `#E8E6E0` / `#4A5451` | Inactive teacher pill | **6.3:1** on `#E8E6E0` |

**Restrained Day Accent Tokens** (used as a 4px left pip + date pill in `.day-heading`, never full-width pastel headers on screen):
- **Mon**: pip `#3B6B82`, badge `#E8F1F5`, ink `#1D4355` (9.1:1)
- **Tue**: pip `#3D6E52`, badge `#E7F2EC`, ink `#1E4630` (9.1:1)
- **Wed**: pip `#2F6E73`, badge `#E6F2F3`, ink `#174347` (9.5:1)
- **Thu**: pip `#596B37`, badge `#EEF2E6`, ink `#34421B` (9.1:1)
- **Fri**: pip `#9C5432`, badge `#F8ECE6`, ink `#612F17` (9.7:1)

### Typography

- **Webfonts** (loaded via `next/font/google` in `app/layout.tsx`, self-hosted at build time with `display: 'swap'`, zero external runtime requests):
  - `--font-sans`: `Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` (variable weight 400–700, `font-feature-settings: "cv11" 1, "ss01" 1`). Earns the request by keeping 11.5–13px timetable cells and tabular times uniformly crisp across Windows school PCs, Chromebooks, and iPhones.
  - `--font-display`: `Newsreader, Georgia, "Iowan Old Style", serif` (optical-size variable, weight 500–600, used **only** on `h1` and login title). Earns the request by establishing an understated British school/conservatoire identity without adding visual clutter. *(If you want a single-font budget, drop Newsreader and set `--font-display: var(--font-sans)` at weight `650` and `-0.03em` tracking.)*

| Role | Size (Desktop → Mobile) | Weight | Line-height | Tracking | Font |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Page H1 | `clamp(26px, 2.8vw, 36px)` | `500` (Newsreader) | `1.14` | `-0.02em` | `--font-display` |
| Section H2 | `19px` → `17px` | `600` | `1.25` | `-0.015em` | `--font-sans` |
| Card / Day H2 | `15px` | `600` | `1.3` | `-0.01em` | `--font-sans` |
| Eyebrow | `11px` | `600` | `1.2` | `0.11em` (uppercase) | `--font-sans` |
| Body / Controls | `14px` (inputs `16px` on `<760px` to prevent iOS zoom) | `400` / `500` | `1.5` | `0` | `--font-sans` |
| Table Cell | `12.5px` (labels `11.5px`) | `500` (`600` for own) | `1.25` | `0` | `--font-sans`, `tabular-nums` |
| Table Header / Time | `11.5px` | `600` | `1.2` | `0.02em` | `--font-sans`, `tabular-nums` |
| Micro Pill / Badge | `11px` | `600` | `1.1` | `0.02em` | `--font-sans`, `tabular-nums` |

### Spacing Scale (4px base)
`--sp-1: 4px`, `--sp-2: 8px`, `--sp-3: 12px`, `--sp-4: 16px`, `--sp-5: 20px`, `--sp-6: 24px`, `--sp-8: 32px`, `--sp-10: 40px`, `--sp-12: 48px`.

### Radii
- `--radius-xs: 6px` (inset timetable cell tiles, small badges)
- `--radius-sm: 8px` (buttons, inputs, nav pills, day tabs)
- `--radius-md: 12px` (cards, day blocks, fieldsets, banners)
- `--radius-lg: 16px` (modals, login card)
- `--radius-pill: 999px` (status pills, counts, filter anchors)

### Elevation / Shadows
- `--shadow-xs: 0 1px 2px rgba(23, 33, 31, 0.05)` (cards, primary controls, active segmented pills)
- `--shadow-sm: 0 4px 12px -2px rgba(23, 33, 31, 0.07), 0 1px 2px rgba(23, 33, 31, 0.04)` (sticky bars when scrolled, login card)
- `--shadow-lg: 0 24px 48px -12px rgba(23, 33, 31, 0.22), 0 4px 12px -2px rgba(23, 33, 31, 0.08)` (dialogs / modals)

### Dark Mode Decision
**Skip dark mode for this redesign.** Teachers primarily consult this app in sunlit rooms, corridors, and beside white paper timetables, and printing is always black-on-white. Tuning four overlapping semantic cell states (`own`, `free`, `label`, `changed`), five day tints, lunch rows, and stale-swap states to pass WCAG AA in dark mode risks muddy yellows and low-contrast dashed borders for minimal user gain. Keeping all colours strictly behind semantic CSS custom properties preserves a clean path to dark mode later if staff request it.

---

## 3. Surface-by-Surface Layout & Composition

### 3.1 Login (`app/login/page.tsx`)
- **Canvas**: Calm warm alabaster with a subtle top radial mist (`radial-gradient(60% 45% at 50% 0%, #E7EFEA 0%, #F6F5F0 70%)`).
- **Card**: Centred `min(100%, 440px)`, `36px` padding (`24px` mobile), `16px` radius, `--shadow-sm`, `1px solid var(--border-subtle)`.
- **Brand lockup**: Replace raw unicode `♫` with a crisp `44×44` inline SVG monogram (clean treble/beamed-quaver geometry on `--accent-tint`, stroke `--accent`).
- **Heading**: Eyebrow `JUNIOR MUSIC DEPARTMENT`, Newsreader `<h1>` (`Welcome to the music rooms` — drop the forced `<br/>` so it wraps naturally), concise 1-line subtitle.
- **Role accordions**: Keep native exclusive `<details name="login-role">` (zero JS added) but style each `<details>` as a tactile rounded panel (`border-radius: 12px`, `border: 1px solid var(--border-subtle)`, `background: var(--bg-canvas)` when closed, `#FFFFFF` + `border-color: var(--accent)` when `[open]`). Hide the native marker and place a right-aligned rotating SVG chevron in `<summary>`. Full-width `44px` primary submit buttons.

### 3.2 Weekly Booking Sheet (`app/week/[start]/page.tsx`, `Nav`, `WeekSelect`, `WeekContext`, `Grid`)
- **Top Header (`Nav`)**: Slimmer `64px` bar (down from `82px`) with translucent white fill (`rgba(255,255,255,0.92)`, `backdrop-filter: blur(8px)`), `1px solid var(--border-subtle)` bottom edge. Brand left, pill-based nav links (`Booking sheet`, `Regular rota`, `Help`, `Admin`) in the middle, user initials avatar + name + quiet `Log out` ghost button on the right.
- **Page Header & Unified Toolbar**:
  - Top row (`.page-top`): Eyebrow `WEEKLY BOOKING SHEET`, Newsreader H1 (`Monday 30 November – Friday 4 December 2026`), inline `label-pill` (`--accent-tint`), right-aligned secondary `Print` button with a clean inline printer SVG icon (replacing `↗ Print`).
  - Control strip (`.week-bar`):
    - Left: **Joined segmented week control** — `←`, `<WeekSelect>`, and `→` united inside a single `1px solid var(--border-control)` pill-edged group (`border-radius: 10px`, `#FFFFFF`, internal hairline dividers, `40px` height) instead of three loose boxes.
    - Right: **Compact legend strip** using miniature replicas of the real cell tiles (rounded `12×12` sage square, dashed free square, cream note square, ochre `3px` bar/dot) on subtle horizontal spacing.
- **Banners**: Archived / past-week / hidden-week notices sit directly beneath the toolbar with a `3px` semantic left rule, subtle tinted surface (`--warning-bg`), and inline underlined links (`Admin › Archive`).
- **Swap Request Banners**: Rendered above `My week` (details in 3.5).
- **My Week (`<details className="my-week">`)**:
  - Restyled as a clean expandable utility bar (`background: #FFFFFF`, `border: 1px solid var(--border-subtle)`, `border-radius: 12px`, `padding: 14px 18px` collapsed).
  - Summary row displays a spruce calendar/check SVG icon, **My week**, a tabular count pill (`4 bookings`), and a muted right-aligned cue (`Release slots`) + rotating chevron.
  - Expanded body renders selectable **slot tiles** (`grid-template-columns: repeat(auto-fill, minmax(230px, 1fr))`, `gap: 8px`) with crisp native checkboxes (`accent-color: var(--accent)`), `:has(input:checked)` tinting to `--accent-tint` + `1.5px solid var(--accent)`, and a clean bottom bar holding the `Release selected` button.
- **Sticky Behaviour**:
  - **Desktop**: Replace the chunky dark-green `.week-context.dated` bar with a **slim `40px` frosted-alabaster pinned bar** (`rgba(246, 245, 240, 0.92)`, `backdrop-filter: blur(10px)`, `border-bottom: 1px solid var(--border-subtle)`): a small spruce dot + bold `week.range` (`14px`) + inline label pill. Keep `Grid.tsx`'s `ResizeObserver` writing `--sticky-offset`. Total sticky chrome (`WeekContext` 40px + `.day-heading` 44px + `thead` 34px = `118px`) saves ~70px of vertical height compared to the current stack.
  - **Mobile (`<= 760px`)**: `.timetable-sticky` holds a single-line compact week pill (`13px` bold, `white-space: nowrap; overflow: hidden; text-overflow: ellipsis`) directly above a **segmented 5-day tab rail** (`background: var(--bg-subtle); padding: 4px; border-radius: 10px`). Each tab shows `Mon` (`11px`, muted) above `30` (`14px` bold tabular); active tab lifts to `#FFFFFF` (or `--accent` with white text for unmistakable contrast) with `--shadow-xs` and a `3px` bottom day-colour pip. Total mobile sticky height drops from `168px` to `~96px`.
- **Day Grid (`.day-block` & `.booking-table`)**:
  - Each day is a crisp `#FFFFFF` sheet (`border-radius: 12px`, `border: 1px solid var(--border-subtle)`, `--shadow-xs`).
  - **Day heading**: Crisp `#FAF9F6` bar (`height: 44px`), a `4px × 20px` vertical day-colour pip on the left, `Monday` (`font-weight: 650`) + `30 November` in a soft day-tinted pill badge, and muted right-aligned slot/room metadata (`TEACHING ROOMS` dropped or toned down to `10.5px` subtle).
  - **Table**: `border-collapse: separate; border-spacing: 0` so sticky `Time` column borders never flicker in Safari. Header row (`--bg-subtle`, `34px`, sticky under `.day-heading`), sticky `Time` column (`96px` desktop, `76px` mobile with compact `08:30–09:00` tabular text and subtle right shadow only while horizontally scrolled).
  - **Inset Cell Tiles**: Each `td` has `padding: 3px; border-right: 1px solid #ECEAE3; border-bottom: 1px solid #ECEAE3`. Inside, `<button>` fills the cell as a `border-radius: 6px` tile (`min-height: 36px` desktop, `44px` tablet/phone):
    - *Own*: `--cell-own-bg` (`#D4EAE0`), `--cell-own-ink` (`#123B32`), `font-weight: 600`, `1px solid #A8CEBC`.
    - *Other teacher*: `#FAF9F6` subtle fill, `#17211F` `500` weight, `1px solid transparent` (`hover: #EFEDE7`).
    - *Free*: `#FFFFFF`, `1px dashed #739389`, `--cell-free-ink` (`#2E5C52`); hover switches to `#EAF4F0` + solid `#1B4D45` border.
    - *Room note / label*: `--cell-label-bg` (`#FEF5DC`), `--cell-label-ink` (`#573C0A`), `1px solid #EBD499`, preserving `-webkit-line-clamp: 2`.
    - *Changed this week*: `box-shadow: inset 3px 0 0 #B45309` on the tile button + `6px` ochre dot aligned cleanly beside the text.
    - *Lunch*: `28px` calm `--bg-lunch` (`#E7E4DC`) row, uppercase `10.5px` `LUNCH` (`letter-spacing: 0.14em`, `--ink-secondary`), no inner vertical borders (`border-right: 0`) so it reads as a clean mid-day break band.

### 3.3 Booking Modal (`components/Grid.tsx`)
- **Desktop**: `460px` card (`border-radius: 16px`, `padding: 24px 28px`, `--shadow-lg`) over `rgba(20, 32, 30, 0.48)` blurred backdrop (`backdrop-filter: blur(4px)`).
- **Mobile (`<= 640px`)**: Docks as a **bottom sheet** (`align-items: end; padding: 0`, `border-radius: 20px 20px 0 0`, `width: 100%`, `max-height: 88dvh`) with a purely decorative `36×4px` stone pill grabber at top and `padding-bottom: max(20px, env(safe-area-inset-bottom))`.
- **Internal Anatomy**:
  - **Header**: Eyebrow (`WEEKLY BOOKING` / `REGULAR ROTA`), title (`Monday 30 Nov · Room 1`), top-right circular `36×36` close icon button (`×` replaced by crisp SVG), and a **slot summary bar** (`background: var(--bg-canvas); border-radius: 8px; padding: 10px 12px`) pairing the tabular time (`09:00–09:30`) with a colour-coded status pill (`Your booking`, `Free`, `Booked by …`, or `Archived`).
  - **Form body**: Clean `16px` vertical rhythm, `42px`-tall inputs/selects (`44px` on mobile).
  - **Footer**: Primary action button visually dominant; secondary actions (`Propose swap`, `Restore regular booking`) rendered as clean outlined controls.
  - **Whole-day release**: Separated below a hairline divider as a calm danger link (`Release my whole day`); clicking reveals a soft `--danger-bg` confirmation box with explicit `Confirm` (`danger`) and `Cancel` buttons.

### 3.4 Swap Compose Dialog (`components/Grid.tsx` — `OfferPicker` & Swap Views)
- Uses the same modal/bottom-sheet shell, expanded gently to `500px` max-width on desktop.
- **Two clear card fieldsets**:
  - `You receive` (`fieldset.fieldset-block`): `#FFFFFF` surface with `1px solid var(--border-subtle)` and a muted eyebrow legend (`YOU RECEIVE`), showing target teacher/slot and `Swap through` select.
  - `You offer`: Soft spruce-tinted inset (`#F4F9F6`, `1px solid #C8DFD4`) with legend `YOU OFFER`, booking picker, and side-by-side `Offer from` / `Offer through` 2-column grid (stacks at `<520px`).
- **Live Exchange Preview (`.exchange-preview`)**: Upgraded from a plain green text block into a **2-column comparison card** (`You give` | `⇄` | `You get`) on `--success-bg` with tabular range pills, so teachers can verify the swap at a single glance before pressing `Send swap request`.

### 3.5 Swap Request Banners (`components/SwapRequests.tsx`)
- **Incoming vs Outgoing Hierarchy**:
  - Incoming (`Waiting for your answer`): White elevated card (`border-radius: 12px`, `border: 1px solid var(--border-subtle)`, `border-left: 4px solid var(--accent)`, `--shadow-xs`). Section heading displays an inline count badge.
  - Outgoing (`Your requests`): Quiet recessed stone card (`background: #FAF9F6`, `border-left: 4px solid var(--border-control)`).
- **Row Layout (`.swap-item`)**:
  - Header line: Week pill (`Week of 30 Nov`) + teacher sentence (`Sarah Jones would like to swap`) + optional stale amber pill.
  - Structured **Give / Get comparison strip** (two compact labelled columns on desktop, neatly stacked on mobile) using tabular slot ranges, plus an optional note styled as a subtle quoted callout (`border-left: 2px solid var(--border-subtle)`).
  - Actions pinned cleanly on the right (full-width equal-split row on mobile): `Accept` (`primary`) + `Decline`/`Dismiss` (secondary).
- **Stale State**: `--stale-bg` (`#F3EFE8`), amber pill (`Bookings changed — no longer available`), struck-through ranges at `0.78` opacity (maintaining >5.5:1 contrast), and only `Dismiss` shown.

### 3.6 Regular Rota (`app/rota/page.tsx`)
- Shares the exact same `Nav`, page header (`THE STANDARD SCHEDULE` + Newsreader `Regular rota` + right-aligned `Print` button), and `Grid` styling.
- **`WeekContext` in template mode**: Visually distinct from dated weeks — warm white frosted strip with a `1px dashed var(--border-control)` border and a neutral template icon + `Standard template — no calendar dates`, preventing staff or admin from ever mistaking the master rota for a dated week.

### 3.7 Admin (`app/admin/page.tsx` & `ConfirmDelete.tsx`)
- **Layout**: Preserve the single-route `/admin` structure and `max-width: 1040px` container, adding a **sticky anchor jump-bar** beneath the H1 (`Weeks`, `Archive`, `Swap requests`, `Teachers`, `Activity`, each with a live numeric pill count) so admins jump directly to Archive or Teachers without scrolling past long lists.
- **Create & Available Weeks**: Top inline form inside a subtle `--bg-canvas` well (`Date` + `Label` + `Create week` primary button), followed by clean list rows showing bold week title, muted numeric override pill (`3 changes`), and right-aligned `Archive` button.
- **Archive**: Rows highlight title + compact archived metadata (`Archived by … on …` or `Past week` badge), with grouped actions (`View`, `Restore`, `Delete permanently` in `danger-outline`).
- **Swap Requests**: Clean embedded list (`swap-list`) using the same structured Give/Get strip + `Cancel` button.
- **Teachers**: Top `Add a teacher` form well; below it, compact single-line rows (`grid` on desktop, flex-wrap on mobile) with a clean name input, Active/Inactive status pill (with 6px indicator dot), and quiet `Rename` / `Deactivate` buttons. Inactive teachers drop to `0.72` opacity on the name field only (keeping status pill and buttons at full AA contrast).
- **Recent Activity (Audit)**: Clean bordered table container (`border-radius: 10px`, horizontal scroll shadows preserved), sticky uppercase `11px` header (`--bg-subtle`), crisp tabular timestamps, colour-coded semantic `.action-pill` variants (spruce tint for create/claim, amber tint for swaps/overrides, neutral stone for release/archive), and subtle zebra striping (`#FAF9F6`).
- **ConfirmDelete Dialog**: Uses the upgraded modal shell (`role="alertdialog"`), clear `Archive` vs `Delete permanently` eyebrow, body copy, and right-aligned `Cancel` + `danger` button pair.

### 3.8 Help (`app/help/page.tsx`)
- **Layout**: `max-width: 960px`. Two-column responsive card grid (`For teachers` and `For music admin` side by side on `>= 760px`, stacked on mobile) with scannable short step bullets instead of dense prose blocks.
- **Reading the Booking Sheet card**: Full-width card underneath displaying actual miniature replicas of the redesigned cell tiles (`Your booking`, `Free`, `Room note`, `Changed this week`, `Lunch`) with 1-line explanations — turning the legend into a true visual key.

### 3.9 Print (`components/PrintSheet.tsx`, `components/PrintButton.tsx`, `@media print`)
- **Explicitly preserve** the entire A4 landscape print layout:
  - `@page { size: A4 landscape; margin: 8mm; }`
  - Two-column `.print-columns` (`days.slice(0, 3)` left, `days.slice(3)` right)
  - Exact compact metrics: `h1` `13px`, `.print-day h2` `9px`, `table` `7px`, cell height `10px` (`11px` on screen preview), `th:first-child { width: 52px; }`, `.print-day.MON/.TUE/.WED/.THU/.FRI` header colours decoupled into dedicated `.print-day.*` rules so screen day-heading changes never affect print.
  - Pin `.print-sheet { font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; line-height: 1.2; }` so switching body to `Inter` cannot alter print line metrics or push content onto a second page.
- **Screen-only print preview wrapper (`.print-page`, `.print-toolbar`)**: Gently polish the `.no-print` toolbar (clean white bar with `Back` link + `primary` `Print this page` button) and frame `.print-sheet` on screen as an A4 paper preview card (`box-shadow: var(--shadow-sm); border-radius: 8px; padding: 16px`), stripped back to `padding: 0; box-shadow: none; border-radius: 0` inside `@media print`.

---

## 4. Component Notes

- **Navigation (`Nav` / `NavLinks`)**:
  - `64px` height desktop; `min-height: 40px` tap targets on links.
  - Pill active state (`--accent-tint` bg, `--accent-ink` text, `font-weight: 600`) instead of bottom border shadow.
  - Mobile (`<= 760px`): 2-row compact header (brand + account on row 1; horizontally scrollable pill strip on row 2 with hidden scrollbar and clean `16px` horizontal padding).
  - Swap badge: `#1B4D45` pill with `#FFFFFF` `11px` tabular numeral.
- **Buttons**:
  - Base height `40px` desktop (`44px` on mobile/touch), `padding: 0 14px`, `border-radius: 8px`, `font-size: 13.5px`, `font-weight: 600`, `display: inline-flex; align-items: center; justify-content: center; gap: 6px`.
  - Variants: `.primary` (`--accent`), default secondary (`#FFFFFF` + `1px solid var(--border-control)` + `--shadow-xs`), `.ghost` / `.link-button` (transparent, hover `--bg-subtle`), `.danger` (`--danger`), `.danger-outline` (`#FFFFFF` + `1px solid var(--danger-border)` + `--danger`).
  - Subtle active press feedback (`transform: translateY(0.5px)`).
  - Disabled/pending state: `opacity: 0.58; cursor: not-allowed`, preserving inline pending copy (`Saving…`, `Sending…`) from `SubmitButton` and `useTransition`.
- **Forms (Inputs, Selects, Checkboxes)**:
  - `height: 40px` desktop (`44px` mobile, `font-size: 16px` on `<760px` to prevent iOS Safari auto-zoom).
  - `border: 1px solid var(--border-control)`, `border-radius: 8px`, `background: #FFFFFF`, custom clean SVG chevron on `<select>` via CSS `appearance: none` + inline data-URI arrow (`padding-right: 34px`).
  - Focus: `border-color: var(--accent)` + `outline: 2px solid var(--focus-ring); outline-offset: 2px`.
  - Checkboxes in `My week`: `width: 18px; height: 18px; accent-color: var(--accent)`.
- **Tables (`.booking-table`, `.audit`)**:
  - `font-variant-numeric: tabular-nums` throughout.
  - Scroll fade affordance (`.table-scroll`) updated to subtle stone shadows (`rgba(23, 33, 31, 0.09)`) matching the warm palette.
- **Dialogs (`.dialog`, `.modal-backdrop`)**:
  - Keep existing Escape, backdrop-click, body-scroll-lock, focus-trap, and trigger focus-restoration logic untouched.
  - Desktop centred modal (`460–500px`), mobile bottom sheet (`<= 640px`).
- **Toasts / Status Feedback (`.toast`, `.status-banner`)**:
  - Action toasts (`.toast`) upgraded to crisp floating/inline feedback pills (`--success-bg`, `--success-ink`, `1px solid #B8D9C8`, subtle check icon) with `role="status"`. Keep them in-flow at top of `.timetable` / `.swap-banner` (matching current behaviour) or gently elevated so they never obscure sticky day headers.
- **Empty / Pending / Error States**:
  - **Empty**: Calm recessed container (`border: 1px dashed var(--border-subtle); background: var(--bg-canvas); border-radius: 10px; padding: 16px`) with clear next-step guidance (`--ink-secondary`).
  - **Pending (`loading.tsx`)**: Update `.skeleton` gradient to match warm alabaster (`#EAE7DF` → `#F4F2EC` → `#EAE7DF`) and mirror the new slim header + toolbar + day card proportions.
  - **Error (`.error`)**: `--danger-bg` surface, `--danger-ink` text, `3px solid var(--danger)` left accent bar, `border-radius: 8px`, `role="alert"`.

---

## 5. Motion Principles

- **Philosophy**: Calm, physical, and fast — motion confirms state transitions (opening a sheet, expanding `My week`, hovering a slot) and never slows down a teacher booking rooms in a hurry.
- **Timing & Easing**:
  - Micro-interactions (hover, border/fill shifts, focus, checkbox check): `120ms cubic-bezier(0.2, 0, 0, 1)`.
  - Structural transitions (chevron rotation, button active press, tab indicator): `160ms cubic-bezier(0.2, 0, 0, 1)`.
  - Dialog / Sheet enter: `180ms cubic-bezier(0.16, 1, 0.3, 1)` (subtle `translateY(8px) scale(0.985)` + fade on desktop; `translateY(24px)` slide-up on mobile bottom sheet); backdrop fade `140ms ease-out`.
  - Skeleton shimmer: `1.4s ease-in-out infinite`.
- **Hover**: Cell tiles shift surface + crisp border only (no layout-shifting scale or bounce). Buttons darken cleanly without jumping.
- **Reduced Motion (`@media (prefers-reduced-motion: reduce)`)**:
  - Keep the global `0.01ms` duration/transition override already in `app/globals.css`, disable dialog translate/scale keyframes (instant opacity appear), replace `.skeleton` animated gradient with a static `#EAE7DF` fill, and force `scroll-behavior: auto`.

---

## 6. Mobile-First Implementation Plan

Build mobile-first from foundations upward, verifying print safety after Phase 1 and Phase 3.

| Step | Scope | Files / Classes | Effort |
| :--- | :--- | :--- | :--- |
| **1. Foundations & Print Isolation** | Load `Inter` + `Newsreader` via `next/font/google` (`--font-sans`, `--font-display`). Replace `:root` tokens in `app/globals.css`. Decouple `.print-day.*` colour rules and pin `.print-sheet` font/line-height so A4 landscape print metrics are hermetically sealed. Update base buttons, inputs, selects, focus rings, error/status banners, and skeleton colours. | `app/layout.tsx`, `app/globals.css` (`:root`, `body`, `button`, `input`, `select`, `.print-*`, `@media print`, `.skeleton`) | **M** |
| **2. Navigation & Page Chrome** | Replace `♫` with inline SVG brand mark component (`components/BrandMark.tsx` or inline in `Nav.tsx` & `login/page.tsx`). Restyle `.site-header`, pill `.site-header nav a[aria-current="page"]`, account initials pill, mobile 2-row nav, `.page-top`, and the joined `.week-picker` segmented bar + tile `.legend`. | `components/Nav.tsx`, `components/NavLinks.tsx`, `app/week/[start]/page.tsx`, `app/rota/page.tsx`, `app/globals.css` | **M** |
| **3. Sticky Stack, Mobile Day Rail & Inset Timetable Grid** | Restyle `WeekContext.tsx` into the slim translucent context strip (dated vs dashed template). Redesign `.day-tabs` as a 5-day segmented pill rail on mobile. Convert `.booking-table` to inset rounded cell tiles (`own`, `free`, `label-cell`, `changed`, `lunch`), editorial day-heading pips/date badges, and `border-collapse: separate` sticky column borders. | `components/WeekContext.tsx`, `components/Grid.tsx`, `app/globals.css` (`.timetable*`, `.week-context*`, `.day-tabs`, `.day-block`, `.day-heading`, `.booking-table*`) | **L** |
| **4. My Week & Swap Request Banners** | Upgrade `<details className="my-week">` with custom SVG chevron, count pill, and selectable slot tile cards. Restyle `SwapRequests.tsx` with incoming/outgoing accent cards, structured `You give / You get` two-column strips, quoted notes, and refined stale-swap treatment. | `components/Grid.tsx` (`.my-week`, `.booking-list`), `components/SwapRequests.tsx`, `app/globals.css` (`.swap-*`, `.status-pill`) | **M** |
| **5. Booking Modal, Swap Compose & ConfirmDelete** | Upgrade `.modal-backdrop` and `.dialog` to desktop modal / mobile bottom-sheet (`<= 640px`). Add slot status chip bar in `Grid.tsx` dialog header, styled `You receive` / `You offer` fieldsets, 2-column `.exchange-preview` (`You give ⇄ You get`), calm whole-day release confirm zone, and aligned `ConfirmDelete` alertdialog styling. | `components/Grid.tsx`, `components/ConfirmDelete.tsx`, `app/globals.css` (`.modal-backdrop`, `.dialog*`, `.fieldset-block`, `.exchange-preview`, `.text-action`) | **M** |
| **6. Login, Help & Admin Workspace** | Restyle `app/login/page.tsx` (ambient wash, SVG mark, bordered `<details>` role panels). Upgrade `app/help/page.tsx` to 2-column role cards + miniature cell-tile visual key. Add sticky anchor jump-bar with counts to `app/admin/page.tsx` and refine Weeks, Archive, Teachers, and Audit table styling. | `app/login/page.tsx`, `app/help/page.tsx`, `app/admin/page.tsx`, `app/globals.css` (`.login-*`, `.content-card`, `.admin-*`, `.teacher-form`, `.audit*`) | **M** |
| **7. QA Pass (Mobile, AA Contrast, Keyboard, Print)** | Test `375px` phone, `768px` tablet, `1280px` desktop: verify zero horizontal overflow outside `.table-scroll`, keyboard focus trap & visible amber focus rings, `prefers-reduced-motion`, and print preview of both `/week/[start]/print` and `/rota/print` confirming strictly 1 A4 landscape page. | All routes + print preview | **S** |

---

## 7. Explicitly Left Alone

- **All routing, server actions, data layer, and auth flows**: `app/actions`, `lib/auth`, `lib/data`, `lib/weeks`, `lib/swaps`, `lib/requests`, `lib/single-flight`, cookie/session handling, and form field names/values (`operation`, `selected`, `offer`, `target`, etc.).
- **A4 Landscape Print Sheet geometry (`components/PrintSheet.tsx` & `@page` / `@media print`)**: Two-column Mon–Wed / Thu–Fri grid, `8mm` margin, `7px` table text, `10px` printed row height, `52px` time column, and exact printed day-header colours.
- **Native progressive-enhancement patterns**: `<details name="login-role">` on login, `<details>` on `My week`, `<noscript>` `Go` fallback in `WeekSelect`, and native `<datalist>` autocomplete for admin/rota editing.
- **Post-fix behavioural improvements**: Auto-submitting `WeekSelect`, `ResizeObserver`-driven `--sticky-offset`, `My week` placement above the grid, modal Escape/focus-trap/focus-restoration, `singleFlight` submission guard, `SubmitButton` pending labels, stale-swap explanations, and `aria-label` cell announcements.
- **Zero new dependencies or booking rules**: Single custom `app/globals.css`, no Tailwind/UI libraries, no dark mode toggle, no invented scheduling features.

---

## Raw reply — Thread B (`gemini-ask` stdout / CLI fallback)

### 1. Design Direction

**“Modern Conservatory”** — calm, editorial, and tactile, like a well-typeset concert programme paired with a crisp 2026 scheduling workspace. We keep the warm-paper and deep-pine heritage so returning teachers immediately recognise the tool, but replace the heavy boxed borders, saturated day headers, and generic system-UI chrome with quieter surfaces, sharper typographic hierarchy, and a tighter toolbar-first layout.

Typography does the heavy lifting: **Plus Jakarta Sans** (via `next/font/google`) for crisp, geometric-humanist headings and UI controls, paired with **Inter** (or system-ui fallback) with `font-variant-numeric: tabular-nums` for dense timetable times and room grids. Colour becomes more disciplined: a near-white warm alabaster canvas (`#F6F7F5`), pure white elevated cards with subtle hairline borders and soft shadows, a deeper conservatory pine (`#1F544C`) for primary actions, and muted tonal washes for room states instead of heavy pastel blocks. On desktop, the weekly sheet loses its redundant double-header feel by unifying the week picker, legend, and print action into a single sleek control bar, while day sections use clean typographic headers with a thin left accent bar rather than full-bleed coloured strips.

---

### 2. Design System

#### Colour Tokens (Light Mode — WCAG 2.1 AA Verified)

| Token | Hex | Role | Expected Contrast |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#F6F7F5` | Page background (warm alabaster) | — |
| `--bg-surface` | `#FFFFFF` | Cards, header, dialogs, table cells | — |
| `--bg-subtle` | `#EEF2EF` | Table headers, inset fieldsets, hover fills | — |
| `--ink-primary` | `#162220` | Headings, primary copy, active cell text | `16.1:1` on `#FFF`, `15.0:1` on `#F6F7F5` |
| `--ink-secondary` | `#4A5B57` | Subtitles, metadata, table headers, nav links | `7.0:1` on `#FFF`, `6.5:1` on `#F6F7F5` |
| `--border-subtle` | `#DCE3E0` | Card outlines, grid hairlines, dividers | Decorative / structural |
| `--border-control` | `#7A8E88` | Input, select, and secondary button borders | `3.3:1` on `#FFF` (passes 3:1 UI) |
| `--brand` | `#1F544C` | Primary buttons, active day tab, active nav indicator | `8.7:1` with `#FFF` text |
| `--brand-hover` | `#173F39` | Primary button hover | `11.6:1` with `#FFF` text |
| `--brand-soft` | `#E3F0EC` | Active pills, brand icon tile, checked row tint | `9.4:1` with `--brand-ink` (`#16423B`) |
| `--own-bg` | `#D6EDE3` | Teacher’s own booking cell | `9.7:1` with `--own-ink` (`#123D32`) |
| `--own-hover` | `#C3E3D5` | Own booking cell hover | `8.6:1` with `--own-ink` |
| `--free-ink` | `#3A6156` | “Free” slot text | `6.7:1` on `#FFF` |
| `--free-border` | `#B5C9C1` | Dashed inset border on free cells | Soft cue (hover `#EEF6F3`) |
| `--label-bg` | `#FDF4D7` | Room note / label cell | `9.1:1` with `--label-ink` (`#523B07`) |
| `--label-hover` | `#F7E8B8` | Room note hover | `8.0:1` with `--label-ink` |
| `--lunch-bg` | `#ECEFEA` | Lunch row fill | `6.7:1` with `--lunch-ink` (`#495450`) |
| `--changed-accent` | `#9A4B14` | Changed-this-week bar & dot (warm brass) | `5.9:1` on `#FFF`, `5.0:1` on `#D6EDE3` |
| `--focus-ring` | `#B85D19` | Keyboard focus outline (`2px` solid + `2px` offset) | `4.5:1` on `#FFF`, `4.2:1` on `#F6F7F5` |
| `--danger` | `#A62C22` | Destructive primary button, error border | `6.4:1` with `#FFF` text |
| `--danger-soft` | `#FDF0EE` | Error banner, danger-outline hover | `7.3:1` with `#8F231A` text |
| `--warning-bg` | `#FAF0DF` | Warning / archived / stale-swap pill | `8.2:1` with `--warning-ink` (`#66390D`) |
| `--day-mon` / `--day-wed` | `#3B7A8C` | Thin 4px day accent bar (Mon/Wed) | UI accent only |
| `--day-tue` / `--day-thu` | `#3D7A5A` | Thin 4px day accent bar (Tue/Thu) | UI accent only |
| `--day-fri` | `#B86B35` | Thin 4px day accent bar (Fri) | UI accent only |

**Dark Mode:** **Skip.** This is a daytime school scheduling tool used alongside printed A4 sheets and SOCS in bright classrooms and staff rooms. Maintaining AA contrast across six semantic cell states (own, free, label, lunch, changed, read-only) in dark mode adds CSS complexity without real user value.

#### Typography
- **Webfont:** `Plus Jakarta Sans` (weights `500`, `600`, `700`) loaded via `next/font/google` in `app/layout.tsx` (`--font-sans`), with fallback `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`.
  - *Why it earns the request:* Its slightly wider apertures and friendly geometric proportions feel distinctly contemporary compared to default system fonts, while remaining crisp at `12px–13px` in dense timetable cells.
- **Type Scale:**
  - `--text-display`: `clamp(24px, 2.6vw, 32px)` / `1.15` line-height / `-0.03em` tracking / `700` (Page `h1` — calmer than the current 39px)
  - `--text-h2`: `18px` / `1.25` / `-0.02em` / `700` (Section & dialog headings)
  - `--text-h3`: `15px` / `1.3` / `-0.01em` / `600` (Subsections, day names)
  - `--text-body`: `14.5px` / `1.55` / `400` (Default body)
  - `--text-sm`: `13px` / `1.45` / `500` (Controls, labels, metadata)
  - `--text-xs`: `11.5px` / `1.25` / `600` (Table cells, badges, eyebrows with `+0.1em` tracking)

#### Spacing, Radii & Shadows
- **Spacing Scale:** `4px` base (`--sp-1: 4px`, `--sp-2: 8px`, `--sp-3: 12px`, `--sp-4: 16px`, `--sp-5: 20px`, `--sp-6: 24px`, `--sp-8: 32px`, `--sp-10: 40px`).
- **Radii:** `--r-sm: 6px` (cells, pills, inputs), `--r-md: 10px` (buttons, banners, day-tabs), `--r-lg: 14px` (cards, day blocks), `--r-xl: 18px` (modals, login card), `--r-full: 999px` (status pills, badges).
- **Shadows (layered, low-opacity):**
  - `--shadow-xs`: `0 1px 2px rgba(22, 34, 32, 0.05)` (buttons, inputs)
  - `--shadow-sm`: `0 1px 3px rgba(22, 34, 32, 0.06), 0 4px 12px rgba(22, 34, 32, 0.04)` (cards, sticky bar)
  - `--shadow-modal`: `0 12px 32px rgba(22, 34, 32, 0.14), 0 24px 64px rgba(22, 34, 32, 0.12)` (dialogs)

---

### 3. Layout & Composition by Surface

- **Login (`app/login/page.tsx`):**
  - Subtle radial gradient on `--bg-canvas` (`#F6F7F5` to `#EBF1EE`) with a centred `440px` elevated card (`--r-xl`, `--shadow-sm`, `36px` padding desktop / `24px` mobile).
  - Replace the raw `<details>` divider list with **segmented-style disclosure panels**: each `<details>` gets a bordered rounded card (`--r-md`), an active `--brand-soft` summary header when `[open]`, and a subtle rotating chevron (`::after`), keeping the native `<details name="login-role">` accordion behaviour intact.
  - Full-width primary submit buttons (`width: 100%`) for cleaner mobile ergonomics.

- **Weekly Booking Sheet (`app/week/[start]/page.tsx` + `components/Grid.tsx`):**
  - **Header (`Nav`):** Slimmer `64px` height on desktop, sticky top-0 or clean static bar with subtle bottom hairline. Nav links become pill-shaped hover targets (`padding: 6px 12px; border-radius: 8px`), with `aria-current="page"` using `--brand-soft` fill + `--brand-ink` text instead of a bottom underline.
  - **Page Top + Control Bar:** Tighten vertical spacing (`padding-top: 28px` instead of `48px`). Combine `.week-bar` into a single elevated white toolbar strip (`--r-lg`, `1px solid --border-subtle`, `10px 14px` padding) containing the segmented week picker (`←` | `<select>` | `→` joined with shared borders) on the left and the compact legend on the right.
  - **Sticky Behaviour:** Keep `.timetable-sticky` (`WeekContext` + mobile `.day-tabs`), but give it a translucent backdrop (`rgba(246, 247, 245, 0.92)` with `backdrop-filter: blur(8px)`) and a subtle bottom border so scrolling tables glide cleanly underneath. Make `.week-context.dated` a sleeker, single-line pill-bar (`padding: 8px 14px`) rather than a heavy dark banner.
  - **Banners & My Week:** Status/warning banners use a clean `4px` left accent border on their tinted surface. `My week` becomes a compact, collapsible utility card with a subtle header bar, count pill, and a clean 2–3 column checkbox grid where checked items highlight with `--brand-soft` and a crisp border.
  - **Day Grid (`.day-block` & `.booking-table`):**
    - Replace full-bleed pastel `.day-heading` backgrounds with a clean white/off-white header (`#FAFCFB`) featuring a **`4px` vertical colour accent pill** (`--day-mon`, etc.) beside the day name, keeping the day-of-week colour coding without the dated intranet look.
    - Give each cell inner breathing room: cells render as subtle rounded interactive tiles inside the grid (or clean `1px` hairline grid with `4px` inset hover/own pills) so `Own`, `Free`, and `Label` states feel crisp and scannable.
    - Keep the sticky `Time` column with a soft scroll-shadow, and keep `2-line` clamping on `.label-cell`.

- **Booking Modal & Swap Compose Dialog (`components/Grid.tsx`):**
  - Backdrop uses `rgba(22, 34, 32, 0.45)` + `backdrop-filter: blur(3px)`.
  - Dialog header has a clear metadata strip: eyebrow + `h2` (`Monday 30 Nov · Room 1`) + a structured pill showing time and current holder (`09:00–09:30 · Free`).
  - **Swap Compose:** Keep the `You receive` / `You offer` `<fieldset className="fieldset-block">` structure, restyled as quiet `--bg-subtle` inset cards (`--r-md`, `14px` padding) with uppercase `11px` legends. Style `.exchange-preview` as a two-column visual summary (`You give` → `You get`) with a subtle `--brand-soft` border.
  - Sticky/clear footer `.dialog-actions` with primary action right-aligned on desktop (or full-width stacked on mobile) and `Release my whole day` styled as a quiet danger-tinted disclosure row at the bottom.

- **Swap Request Banners (`components/SwapRequests.tsx`):**
  - Restyle `.swap-banner` from a flat light-green box to a crisp white card with a `4px` `--brand` left accent border and `--shadow-sm`.
  - Each `.swap-item` displays the exchange in a structured 2-row layout (week badge + teacher + `Give / Get` lines) with action buttons aligned right on desktop and full-width row on mobile.
  - Stale swaps (`.swap-item.stale`) use `--warning-bg` tint, a crisp amber `.status-pill`, and muted struck-through ranges.

- **Regular Rota (`app/rota/page.tsx`):**
  - Shares the exact weekly grid upgrade; `.week-context.template` uses a clean dashed `--border-control` outline on white with a subtle `TEMPLATE` badge so it is unmistakably distinct from dated weeks.

- **Admin (`app/admin/page.tsx`):**
  - Keep the single-column `1000px` `.narrow` flow, but upgrade each `.content-card` with tighter internal rhythm, a clear card header row, and subtle `1px` dividers between `.admin-row` items.
  - **Weeks & Archive:** Align metadata (`changes`, `archived by`) neatly beneath the week title; keep `.archive-actions` grouped (`View`, `Restore`, `Delete permanently` in `.danger-outline`).
  - **Teachers:** Clean inline row with input, status pill (`Active`/`Inactive`), and compact secondary buttons.
  - **Audit Table:** Sticky header inside `.table-scroll`, monospace or tabular-nums timestamp column, crisp `.action-pill` tags, and subtle zebra striping (`#FAFCFB`).

- **Help (`app/help/page.tsx`):**
  - Clean editorial card with a `68ch` measure for readable paragraphs, a visually distinct legend box, and clear `For teachers` / `For music admin` sub-sections separated by a hairline divider.

- **Print (`components/PrintSheet.tsx` & `@media print`):**
  - **Keep completely intact.** Do not change `.print-sheet`, `.print-columns`, `.print-day` font sizes (`7px`), row heights (`10px–11px`), `@page { size: A4 landscape; margin: 8mm; }`, or print colour-adjust rules. Only the on-screen `.print-toolbar` (which has `.no-print`) inherits the new button styling.

---

### 4. Component Notes

- **Nav (`Nav.tsx`, `NavLinks.tsx`):** `64px` desktop height; brand mark in a `36px` `--brand-soft` rounded square; pill nav links with `--brand-soft` active state; swap count `.request-badge` in `--brand` with `#FFF` text; mobile wraps nav into a horizontally scrollable pill strip without cramping the account/logout controls.
- **Buttons:** Consistent `38px` height (`42px` on mobile touch targets), `--r-md` (`10px`), `13.5px` `600` weight, `--shadow-xs`. Variants: `.primary` (`--brand`), default secondary (`#FFF` + `--border-control`), `.danger` (`--danger`), `.danger-outline` (`#FFF` + `#E0B3AD` border + `--danger` ink), `.link-button` (ghost).
- **Forms:** `40px` height inputs/selects (`44px` mobile), `1px solid --border-control`, `--r-sm` (`6px`), `focus-visible` ring (`2px solid --focus-ring`, `2px` offset). Segmented `.week-picker` joins `←`, `<select>`, and `→` with `0` inner radii and `1px` shared border.
- **Tables:** `font-variant-numeric: tabular-nums` everywhere; `38px` desktop row height (`44px` mobile); sticky `Time` column with crisp right shadow only when scrolled; lunch row clearly differentiated with `--lunch-bg` and `11px` uppercase tracking.
- **Dialogs:** `480px` max-width, `24px` padding (`20px` mobile), `--r-xl`, `--shadow-modal`, `40×40px` close button with hover pill. On mobile (`<600px`), align dialog toward bottom-sheet feel (`align-items: end` or `margin-top: auto`) for easier thumb reach while keeping `max-height: 90vh` scrollable.
- **Toasts & Banners:** `.toast` renders as a crisp status bar with a subtle `--brand` left border and gentle entrance animation; `.error` uses `--danger-soft` + `3px` `--danger` left border.
- **Empty / Pending / Error States:** Empty states use `--ink-secondary` inside a subtle dashed or `--bg-subtle` inset box; pending buttons keep their width stable and show `opacity: 0.7` + `cursor: wait`; skeleton loaders use the new `--bg-subtle` to `#FFFFFF` shimmer.

---

### 5. Motion Principles

- **Calm & purposeful:** Fast, physical easing (`cubic-bezier(0.16, 1, 0.3, 1)`), never bouncy.
- **Enter / Exit:**
  - Modal backdrop: `opacity 0 → 1` (`140ms ease-out`).
  - Dialog card: `opacity 0 → 1` + `translateY(8px) scale(0.98) → none` (`180ms cubic-bezier(0.16, 1, 0.3, 1)`).
  - Toasts / status banners: `opacity 0 → 1` + `translateY(-4px) → 0` (`160ms ease-out`).
- **Hover / Press:** `120ms ease` on `background-color`, `border-color`, `color`, and `box-shadow`. Subtle `transform: translateY(0.5px)` on `:active` for primary buttons.
- **Reduced Motion (`@media (prefers-reduced-motion: reduce)`):** Keep the existing global override reducing all `animation-duration` and `transition-duration` to `0.01ms !important` and `scroll-behavior: auto !important`, and disable the skeleton shimmer animation (fall back to a static `--bg-subtle` fill).

---

### 6. Mobile-First Implementation Plan

| Step | Scope & Files | Effort | Details |
| :--- | :--- | :--- | :--- |
| **1. Typography & Tokens** | `app/layout.tsx`, `app/globals.css` (`:root`, `body`, `h1–h3`) | **S** | Load `Plus Jakarta Sans` via `next/font/google`, attach CSS variable to `<html>`, replace `:root` tokens with the new AA palette, type scale, radii, and shadows. |
| **2. Core Controls & Nav** | `app/globals.css` (`.site-header`, `button`, `input`, `select`, `.pill`, `.status-banner`, `.error`) | **S** | Restyle header to `64px` pill-nav, update button/input heights and `--border-control` contrast, refine mobile nav wrap and touch targets (`44px`). |
| **3. Weekly Toolbar & Sticky Stack** | `app/globals.css` (`.page-top`, `.week-bar`, `.week-picker`, `.timetable-sticky`, `.week-context`, `.day-tabs`) | **M** | Unify `.week-bar` into a white toolbar strip, join `.week-picker` into a segmented control, add translucent backdrop to `.timetable-sticky`, and refine mobile `.day-tabs`. |
| **4. Timetable Grid & Cells** | `app/globals.css` (`.day-block`, `.day-heading`, `.booking-table`, `.own`, `.free`, `.label-cell`, `.changed`, `.lunch`) | **M** | Replace pastel day headers with clean white headers + `4px` left day-accent bar; refine cell states, hover tints, and mobile `44px` row heights. |
| **5. Modals, Swaps & My Week** | `app/globals.css` (`.modal-backdrop`, `.dialog`, `.fieldset-block`, `.exchange-preview`, `.swap-banner`, `.my-week`) | **M** | Upgrade dialog elevation, backdrop blur, mobile bottom-aligned presentation, inset swap fieldsets, and `.swap-banner` card styling. |
| **6. Login, Admin & Help** | `app/globals.css` (`.login-wrap`, `.login-card`, `.login-forms`, `.content-card`, `.admin-row`, `.audit`) | **S** | Style `<details>` accordion cards on login, tighten admin cards/rows and audit table, and set readable `68ch` measure on Help. |
| **7. Verification Pass** | Browser check (mobile `390px`, tablet `768px`, desktop `1440px`, print preview) | **S** | Verify AA contrast, keyboard focus rings, sticky offsets, and confirm A4 landscape print still fits on 1 page. |

*Recommended sequence:* Execute **1 → 2 → 3 → 4 → 5 → 6 → 7** strictly in order. Almost all changes live in `app/globals.css` plus the single font import in `app/layout.tsx`, minimising risk to React logic.

---

### 7. What to Explicitly Leave Alone

- **Print layout (`components/PrintSheet.tsx` and `@media print` / `@page` rules in `app/globals.css`):** Already tuned to fit A4 landscape on a single page; touching font sizes, padding, or grid gaps risks spilling onto a second page.
- **All routing, server actions, auth, and data layer:** `app/actions.ts`, `lib/*`, `WeekSelect` auto-submit, `singleFlight`, `useTransition` pending states, and `ConfirmDelete` / `Grid` focus-trap & Escape-key logic.
- **Native HTML disclosure & form semantics:** Keep `<details name="login-role">` on Login, `<details className="my-week">` on the booking sheet, and `<fieldset>/<legend>` in the swap dialog — style them cleanly rather than replacing them with custom JS widgets.
- **Sticky offset `ResizeObserver` in `components/Grid.tsx`:** Keep `--sticky-offset` dynamically measured so mobile and desktop sticky headers never overlap regardless of text wrapping.
