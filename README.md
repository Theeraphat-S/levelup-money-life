<p align="center">
  <img src="app-icon.svg" alt="" width="96" height="96" />
</p>

<h1 align="center">LevelUp Money Life</h1>

<p align="center">
  A local-first desktop ledger for personal finance in Thailand, with a light game layer to keep the habit going.<br/>
  แอปจดรายรับรายจ่ายบนเดสก์ท็อป ข้อมูลอยู่ในเครื่อง ออกแบบตามบริบทการเงินไทย มีระบบเควสต์และเลเวลช่วยให้จดได้ทุกวัน
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Tauri-2-24C8D8?style=flat-square" alt="Tauri 2" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square" alt="React 19" />
  <img src="https://img.shields.io/badge/SQLite-local-003B57?style=flat-square" alt="SQLite, local" />
  <img src="https://img.shields.io/badge/version-0.2.0-2B3A8F?style=flat-square" alt="Version 0.2.0" />
</p>

---

## Contents

- [What it is](#what-it-is)
- [Features](#features)
- [Getting started](#getting-started)
- [Development](#development)
- [Architecture](#architecture)
- [Data and privacy](#data-and-privacy)
- [Project layout](#project-layout)
- [Design system and brand](#design-system-and-brand)
- [Further reading](#further-reading)

## What it is

LevelUp Money Life answers one question quickly: *where did my money go this month, and how much can I still spend today?*

Three decisions shape the product:

1. **Finance first, game second.** The ledger, balances and budgets are the product. XP, levels and quests sit on top, use gold only, and never change a money figure.
2. **Local-first.** Everything lives in a SQLite file on your machine. There is no account, no server and no sync.
3. **Built for Thai money habits.** Thai and English UI, Thai bank slips, PromptPay, the Thai personal income tax schedule, and the passbook look people already know from their bank.

## Features

**Logging**
- One-line input in Thai or English: `กะเพรา 65`, `25*3`, `+เงินเดือน 45000`, `ข้าว 70 @kb #อาหาร`. Arithmetic is evaluated, `@alias` picks the account, `#name` picks the category.
- One-tap presets, autocomplete from history, and a 5-second undo.
- Slip scanning for Thai bank transfer slips (KBank, SCB, BBL, KTB, TTB, PromptPay) that fills amount, date, counterparty and reference.

**Money**
- Accounts for cash, bank, e-wallet and credit card. Balances come from entries and transfers, and transfers are never counted as income or spending.
- Credit cards with a statement day and due day. Paying the card is a transfer, so a purchase is counted once, when it is swiped.
- Recurring monthly and yearly bills. Confirming a payment writes the real amount to the ledger.
- Balance check: enter the real balance and split the difference into remembered spending or *Unaccounted*.
- Daily safe-to-spend that takes unpaid bills and savings into account.

**Planning**
- 50/30/20 budget with editable shares, plus monthly limits per category, with notices at 80% and 100%.
- Savings goals with pace per month and per day, an emergency-fund estimate, and an optional link to a real account.
- Thai personal income tax planner: progressive brackets and common deductions (SSO, PVD, RMF, SSF, ThaiESG, Easy E-Receipt, insurance, home loan interest).
- Analytics: spending by category and month-over-month flow.

**Habit layer**
- XP, levels, streaks and daily quests, plus money-habit quests checked against real data: a weekly balance check, and a month within limits.

**Desktop**
- Runs as one instance. Closing the window sends it to the tray, start at sign-in is optional, and an evening reminder appears only on days with nothing logged.

### Keyboard

| Key | Action |
|---|---|
| <kbd>/</kbd> or <kbd>N</kbd> | Focus the quick input from anywhere |
| <kbd>↑</kbd> <kbd>↓</kbd> <kbd>Enter</kbd> | Pick a suggestion and save |
| <kbd>Esc</kbd> | Clear the input or close a dialog |

## Getting started

### Prerequisites

| Tool | Version | Notes |
|---|---|---|
| Node.js | 20.19 or later | Set in `package.json` `engines` |
| Rust | stable | Install with [rustup](https://rustup.rs/) |
| Platform deps | | [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/): MSVC Build Tools on Windows, Xcode CLT on macOS, WebKitGTK on Linux |

### Run

```bash
git clone https://github.com/Theeraphat-S/levelup-money-life.git
cd levelup-money-life
npm install
npm run tauri dev      # desktop app with SQLite
```

`npm run dev` starts the web UI alone at `http://localhost:1420`. Without Tauri, data goes to `localStorage` instead of SQLite, and the tray, notifications and autostart do nothing. That is fine for UI work, but it is not a supported way to use the app.

### Build an installer

```bash
npm run tauri build
```

Installers are written to `src-tauri/target/release/bundle/` (`msi`/`nsis` on Windows, `dmg`/`app` on macOS, `deb`/`appimage` on Linux).

## Development

| Script | What it does |
|---|---|
| `npm run tauri dev` | Desktop app with hot reload |
| `npm run dev` | Web UI only (localStorage storage) |
| `npm test` | Vitest, once (jsdom) |
| `npm run lint` | oxlint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run check` | Lint, typecheck and test. Run it before every commit. |
| `npm run build` | Typecheck and production web build into `dist/` |

Conventions that are easy to miss:

- **Money logic is pure and tested.** Calculations live in `src/utils/` and `src/services/` as plain functions with a `*.test.ts` next to each one. Components only render the results. New logic for balances, bills, budgets, tax or XP needs a test.
- **Strings go through i18n.** Add every user-facing string to both `src/locales/th.ts` and `src/locales/en.ts`. `locales/types.ts` makes TypeScript fail when the two drift apart.
- **Icons come from one place.** Import icons from `src/components/icons` only. Static icons are IconMCP SVGs in `glyphData.ts`. Icons saved in user data are stored as library-free keys (`src/utils/iconKeys.ts`), so you can change the icon set without migrating data.
- **The CSP is strict.** `src-tauri/tauri.conf.json` allows only the remote hosts the app actually uses. Adding a network call means updating `connect-src` there on purpose.

## Architecture

```
┌──────────────────────────── WebView (React 19) ────────────────────────────┐
│  components/views/*      screens: dashboard, ledger, budget, goals, ...    │
│          │                                                                  │
│  hooks/use*.ts           state per domain (transactions, accounts, quests)  │
│          │                                                                  │
│  utils/*  services/*     pure money logic, tax, XP, parsing, OCR            │
│          │                                                                  │
│  services/db.ts          persistence: SQLite in Tauri, localStorage in web  │
└──────────┼─────────────────────────────────────────────────────────────────┘
           │ @tauri-apps/plugin-sql
┌──────────┴───────────── Tauri 2 shell (src-tauri) ─────────────────────────┐
│  SQLite (levelup_money.db) · single instance · tray · autostart · notify   │
└────────────────────────────────────────────────────────────────────────────┘
```

- **The Rust side stays thin.** `src-tauri/src/lib.rs` only wires plugins and owns the window lifecycle: tray, close-to-tray, and focusing the existing window on a second launch. All domain logic lives in TypeScript, so it runs and is tested in jsdom without a native build.
- **Persistence is snapshot-based.** Each table is saved as a whole list. `db.ts` upserts every row in one `INSERT OR REPLACE … FROM json_each(...)` statement, then deletes the rows that are no longer in the list, so a bad row can't empty a table. Schema changes are additive `ALTER TABLE` migrations at load, and older JSON backups still restore.
- **Startup fails loudly.** If data can't be loaded, the app shows an error screen instead of an empty ledger that the next save would write over the real data.
- **Tables:** `transactions`, `allocations`, `quests`, `savings_goals` and `settings`. Accounts, transfers, categories, bills and presets live in `settings` as JSON documents.

Architecture decisions are recorded in [`docs/adr/`](docs/adr/).

## Data and privacy

| What | Where it goes |
|---|---|
| Ledger, accounts, goals, settings | `levelup_money.db` in the Tauri app config folder for `com.levelup.moneylife` (on Windows, `%APPDATA%\com.levelup.moneylife`). Nothing is uploaded. |
| Backups | JSON or CSV files that you export and import yourself, from **Tools → Data & Backup** |
| Slip scan, default | Tesseract.js runs on your device. On the first scan it downloads its engine and Thai and English language data from `cdn.jsdelivr.net`. Your slip image never leaves the machine. |
| Slip scan, with a Gemini key | Only if you add a Google Gemini API key in slip settings: the slip image is sent to `generativelanguage.googleapis.com`. Remove the key to stop this. |

There is no telemetry and no analytics.

## Project layout

```
src/
  App.tsx                 root state and global shortcuts
  components/
    views/                one file per main tab
    common/               shared UI primitives (BentoCard, Guilloche, CustomSelect, ...)
    icons/                IconMCP icon set and stored-icon registry
    savings/  slipScan/   feature-specific parts
  hooks/                  domain state hooks
  services/               db, export and import, gamification, slip scanner, tax
  utils/                  pure logic: parser, safe-to-spend, bills, cards, accounts, quests
  locales/                th.ts, en.ts, and the shared key type
  index.css               design tokens for light and dark themes
src-tauri/                Rust shell, capabilities, icons, tauri.conf.json (CSP lives here)
docs/                     ADRs and roadmap
design.md                 design system: tokens, type, motion, icon rules
PRODUCT.md  CONTEXT.md    product brief and domain glossary (Thai tax terms)
app-icon.svg              source for every app icon and the favicon
```

## Design system and brand

The UI looks like a bank passbook: blue-grey paper, navy stamp ink, red ink for spending and green ink for income. Gold is reserved for the game layer. The full spec is in [`design.md`](design.md).

The mark is a banknote guilloche rosette around a gold level-up seal. `app-icon.svg` is the single source for it. After editing that file, regenerate the platform icons with:

```bash
npx tauri icon app-icon.svg
```

Then copy `app-icon.svg` to `public/favicon.svg` and `src/assets/logo.svg`, and `src-tauri/icons/icon.ico` to `public/favicon.ico`.

## Further reading

- [`design.md`](design.md): design tokens, typography, motion and icon rules
- [`PRODUCT.md`](PRODUCT.md): who the app is for and what it must never become
- [`CONTEXT.md`](CONTEXT.md): domain glossary, mostly Thai tax terms
- [`docs/roadmap.md`](docs/roadmap.md): what is shipped and what comes next
