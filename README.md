# LevelUp Money Life

<p align="center">
  <img src="app-icon.png" alt="LevelUp Money Life Logo" width="100" style="border-radius: 20px; margin-bottom: 12px;" />
</p>

<p align="center">
  <b>Modern Gamified Personal Finance & Life Tracker Desktop App</b><br/>
  <i>Finance First, Game Layer Second • 100% Local-First, Private & High-Performance</i>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Tauri-v2-24C8D8?logo=tauri&logoColor=white&style=flat-square" alt="Tauri v2" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black&style=flat-square" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.0+-3178C6?logo=typescript&logoColor=white&style=flat-square" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white&style=flat-square" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/SQLite-Local--First-003B57?logo=sqlite&logoColor=white&style=flat-square" alt="SQLite" />
  <img src="https://img.shields.io/badge/Vitest-199%20Passed-brightgreen?logo=vitest&logoColor=white&style=flat-square" alt="Vitest Tests" />
  <img src="https://img.shields.io/badge/OCR-Tesseract.js-5C6BC0?style=flat-square" alt="Tesseract.js OCR" />
  <img src="https://img.shields.io/badge/i18n-TH%20%7C%20EN-orange?style=flat-square" alt="i18n TH/EN" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=flat-square" alt="MIT License" />
</p>

---

<p align="center">
  <a href="#english"><b>English</b></a> •
  <a href="#thai"><b>ภาษาไทย</b></a> •
  <a href="#keyboard-shortcuts"><b>Shortcuts</b></a> •
  <a href="#tech-stack"><b>Tech Stack</b></a> •
  <a href="#project-structure"><b>Project Structure</b></a> •
  <a href="#getting-started"><b>Getting Started</b></a>
</p>

---

<a id="english"></a>

## <img src="https://api.iconify.design/tabler/language.svg?color=%232B3A8F" width="20" height="20" alt="" /> English

### <img src="https://api.iconify.design/tabler/star.svg?color=%232B3A8F" width="20" height="20" alt="" /> Overview

**LevelUp Money Life** is an ultra-fast, privacy-first desktop application designed to make personal financial management effortless, clear, and engaging. By pairing a **bank-passbook ledger** with an **RPG gamification layer (XP, Streaks, Daily Quests & Level Progression)**, **1-Click Smart Logging**, and **tactile dynamic micro-interactions**, it transforms daily expense tracking into an enjoyable discipline.

> **Design Philosophy:** *Finance first, game layer second.* Your money data is always clean, clear, and accurate. The game mechanics and fluid micro-interactions motivate consistent habits without visual clutter or getting in the way of serious financial decisions.

---

### <img src="https://api.iconify.design/tabler/sparkles.svg?color=%232B3A8F" width="20" height="20" alt="" /> Core Features

```
┌────────────────────────────────────────────────────────────────────────┐
│                        LEVELUP MONEY LIFE ARCHITECTURE                 │
├──────────────────┬───────────────────┬─────────────────────────────────┤
│  QUICK INPUT     │  ANALYTICS        │  GAMIFICATION & MOTION          │
│  • 1-Tap Presets │  • Safe-to-Spend  │  • RPG Leveling (Lv 1 - 50)     │
│  • Smart Parser  │  • 50/30/20 Budget│  • Daily Habit Quests           │
│  • Autocomplete  │  • Thai Tax Engine│  • Banknote Guilloche Hero      │
│  • Slip OCR Scan │  • Donut Charts   │  • Spring Numeric Tickers       │
│  • Undo Toast    │  • Cash Flow Trend│  • Tactile Micro-Spring Buttons │
└──────────────────┴───────────────────┴─────────────────────────────────┘
```

#### 1. <img src="https://api.iconify.design/tabler/bolt.svg?color=%232B3A8F" width="20" height="20" alt="" /> Quick Command Bar & One-Tap Presets
- **One-Tap Quick Logging**: Click preconfigured buttons (<img src="https://api.iconify.design/tabler/coffee.svg?color=%232B3A8F" width="16" height="16" alt="" /> Coffee 60฿, <img src="https://api.iconify.design/tabler/bowl-chopsticks.svg?color=%232B3A8F" width="16" height="16" alt="" /> Lunch 70฿, <img src="https://api.iconify.design/tabler/train.svg?color=%232B3A8F" width="16" height="16" alt="" /> Transit 45฿, <img src="https://api.iconify.design/tabler/shopping-cart.svg?color=%232B3A8F" width="16" height="16" alt="" /> 7-11 100฿, <img src="https://api.iconify.design/tabler/gas-station.svg?color=%232B3A8F" width="16" height="16" alt="" /> Fuel 500฿) to log expenses in under 1 second.
- **Smart Frequent Suggestion**: Automatically analyzes recent transaction frequency to suggest your most common expenses.
- **Natural Language Single-Line Input**: Type naturally in Thai or English (e.g. `กะเพรา 65`, `BTS 45`, `25*3`, `+salary 45000`) with auto arithmetic evaluation and automatic category inference.
- **WAI-ARIA Combobox Autocomplete**: Live suggestions of historical transactions with instant keyboard selection (`↑` / `↓` / `Enter`).
- **Interactive Undo Toast**: 5-second countdown notification with instant 1-click rollback in case of accidental entries.
- **Custom Preset Manager**: Full CRUD dialog to create, edit, reorder, and personalize custom preset chips.

#### 2. <img src="https://api.iconify.design/tabler/sparkles.svg?color=%232B3A8F" width="20" height="20" alt="" /> Purposeful Motion
- **One Signature Moment (`Guilloche`)**: A banknote-style engraving draws in once behind the safe-to-spend figure; every other surface stays flat and still.
- **Spring Numeric Tickers (`AnimatedCounter`)**: Smooth 300–400ms spring-interpolated roll on financial values, net balance, savings rate, and EXP changes, accompanied by brief subtle semantic pulses (Soft Jade on increase, Soft Rose on decrease).
- **Tactile Micro-Spring Buttons (`TactileButton`)**: Responsive `scale: 0.97` tap compression and subtle hover elevation.
- **Clean Floating XP Rewards (`FloatingReward`)**: Non-intrusive floating `+XX XP Completed!` milestone pops on quest completion.
- **Full Accessibility Guard**: Strictly adheres to `prefers-reduced-motion` for instant static rendering when reduced motion is requested.

#### 3. <img src="https://api.iconify.design/tabler/target.svg?color=%232B3A8F" width="20" height="20" alt="" /> Real-Time Daily Safe-to-Spend Indicator
- **Daily Financial Compass**: Real-time calculated daily spending allowance based on monthly disposable income, current day of month, and total spending to date.
- **Visual Comfort States**: Color-coded indicators (`comfortable`, `caution`, `critical`) showing whether your daily pace is on track.
- **Instant Reactive Updates**: Automatically recalculates immediately upon transaction creation or undo.

#### 4. <img src="https://api.iconify.design/tabler/home.svg?color=%232B3A8F" width="20" height="20" alt="" /> Finance Command Deck (Dashboard)
- **High-Altitude Overview**: Real-time KPI tiles for Total Income, Total Expenses, Net Balance, and Savings Rate with animated counters.
- **Level & XP Gauge**: Dynamic level badge (Novice to Grandmaster) and active streak tracker.
- **Active Quests Widget**: Check off daily financial habits directly from the overview.

#### 5. <img src="https://api.iconify.design/tabler/notebook.svg?color=%232B3A8F" width="20" height="20" alt="" /> Passbook-Style Transaction Ledger
- **Passbook Rows**: A printed-ink header rule, dashed row lines, red ink for spending and green ink for income, editable in place.
- **Multi-Field Sorting & Filtering**: Sort by date, amount, category, or description with a single click.
- **Instant Search & Category Filtering**: Filter by Food, Transport, Home, Health, Learning, Fun, Savings, Income, or Debt.
- **Cleared Reconciliation Tracking**: Toggle verified status for reconciling bank accounts.

#### 6. <img src="https://api.iconify.design/tabler/chart-pie.svg?color=%232B3A8F" width="20" height="20" alt="" /> Dynamic 50/30/20 Budget Planner
- **Flexible Budget Allocations**: Set custom target percentages for **Needs**, **Wants**, and **Savings**.
- **Live Target vs. Actuals**: Real-time comparison progress bars with semantic warnings against overspending.

#### 7. <img src="https://api.iconify.design/tabler/pig-money.svg?color=%232B3A8F" width="20" height="20" alt="" /> Gamified Savings Goals & Sinking Funds *(New)*
- **Smart Target Buckets**: Create custom savings buckets (Emergency Fund, Travel, Gadgets, Investment, General Sinking Funds).
- **Auto-Sync to Ledger & Budget**: Depositing to a goal records a verified `Savings` entry in your ledger and feeds into 50/30/20 Savings allocations.
- **Smart Pace Calculator**: Automatically calculates required monthly and daily savings pace based on your target date.
- **Emergency Fund Assistant**: One-click calculator estimating 3 or 6 months safety reserves from your actual spending history.
- **Milestone XP Rewards**: Gain +15 XP per deposit, plus massive milestone bonus XP at 25% (+50 XP), 50% (+100 XP), 75% (+150 XP), and 100% (+300 XP), unlocking new achievement medals.

#### 8. <img src="https://api.iconify.design/tabler/calculator.svg?color=%232B3A8F" width="20" height="20" alt="" /> Thai Tax Planner (Personal Income Tax Calculator)
- **Revenue Department Tier Engine**: Full progressive tax bracket calculation (0% to 35%).
- **Comprehensive Thai Deductions**: Personal allowance, Social Security (SSO), Provident Fund (PVD), RMF, SSF, ThaiESG, Easy E-Receipt, Life/Health insurance, and Home loan interest deductions.
- **Tax Optimization Insights**: Real-time estimation of net taxable income and tax savings.

#### 9. <img src="https://api.iconify.design/tabler/chart-bar.svg?color=%232B3A8F" width="20" height="20" alt="" /> Analytics Hub
- **Interactive Visualizations**: Powered by Recharts with custom curated accessible palettes.
- **Category Spending Distribution**: Interactive donut charts revealing exactly where your money went.
- **Monthly In/Out Flow**: Month-over-month financial trend comparisons.

#### 10. <img src="https://api.iconify.design/tabler/swords.svg?color=%232B3A8F" width="20" height="20" alt="" /> Quests & Growth (Gamification Engine)
- **Daily Quests**: Complete daily financial actions to earn XP and level up.
- **Streak Multipliers**: Maintain consecutive active days to boost XP gains.
- **Achievements & Badges**: Unlock milestone medals (First Log, 7-Day Streak, Budget Master, Savings Champion).

#### 11. <img src="https://api.iconify.design/tabler/receipt.svg?color=%232B3A8F" width="20" height="20" alt="" /> AI & OCR Bank Slip Scanner
- **Thai Bank Recognition**: Pre-trained regex & OCR for major Thai banks (KBank, SCB, PromptPay, BBL, KTB, TTB).
- **Auto Data Extraction**: Automatically extracts transfer amount, date/time, sender, receiver, and reference number.
- **Canvas Image Preprocessing**: Grayscale & contrast enhancement for maximum OCR accuracy.

#### 12. <img src="https://api.iconify.design/tabler/lock.svg?color=%232B3A8F" width="20" height="20" alt="" /> 100% Local-First & Private Data Management
- **Zero Cloud Dependence**: Data stays strictly on your local machine in an embedded SQLite database (`@tauri-apps/plugin-sql`).
- **JSON Backup & Snapshot Restore**: Export and import complete snapshots including custom presets, quest history, recurring bills, and payment links.
- **CSV Data Export**: Export clean transaction history for Excel, Google Sheets, or tax filings.

#### 13. <img src="https://api.iconify.design/tabler/rocket.svg?color=%232B3A8F" width="20" height="20" alt="" /> First-Run Onboarding Wizard (`GettingStarted`)
- **Guided Setup**: Step-by-step guidance for new users (welcome, interactive demo preview with sample ledger data, setting initial baseline income, reviewing 50/30/20 budget allocations, and logging first transaction).
- **Persistent Dismissal**: One-click skip or completion with automatic persistent state in local settings.

#### 14. <img src="https://api.iconify.design/tabler/accessible.svg?color=%232B3A8F" width="20" height="20" alt="" /> High-Agency Accessibility & Enterprise Resilience
- **Complete Focus Trapping (`useDialogFocus`)**: Accessible modal dialog focus management, trapping keyboard navigation and restoring active elements upon close.
- **WCAG AA Compliance**: High-contrast ratios, legible tabular numbers (`font-variant-numeric: tabular-nums`), and explicit keyboard focus rings (`outline: 2px solid var(--primary)`).
- **Atomic Database Operations**: Every snapshot save writes the full list in one `INSERT OR REPLACE … FROM json_each` statement before deleting missing rows, so a bad row never empties a table.
- **One App Instance**: A second launch focuses the running window instead of starting a process that could overwrite the first one's saves; a failed data load shows an error screen rather than an empty ledger.

#### 15. <img src="https://api.iconify.design/tabler/calendar-repeat.svg?color=%232B3A8F" width="20" height="20" alt="" /> Recurring Bills & Monthly Planning
- **Monthly and Yearly Bills**: Add, edit, and remove recurring bills with due dates and estimated amounts.
- **Payment Confirmation**: Confirm or adjust the actual amount when a bill is paid; the payment is recorded in the ledger and linked to its bill occurrence.
- **Due-Date Overview**: Review bills due in the selected month from the Dashboard and manage them in Budget. Unpaid bills are included in the safe-to-spend calculation for that month.
- **Backup Support**: Recurring bills and payment links are included in JSON backups and restored with the rest of the local data.

#### 16. <img src="https://api.iconify.design/tabler/world.svg?color=%232B3A8F" width="20" height="20" alt="" /> Thai and English Layout Consistency
- **Stable Navigation**: Section tabs sit on one ruled line with the open tab underlined, and header controls wrap instead of clipping when Thai labels run longer.
- **Compact Thai Labels**: Thai navigation and rank names use concise localized labels instead of mixing Thai and English in the same button.
- **Responsive Actions**: Tool actions show their icons on narrower screens and full labels on wide desktop screens; icon buttons retain localized accessible names.

#### 17. <img src="https://api.iconify.design/tabler/building-bank.svg?color=%232B3A8F" width="20" height="20" alt="" /> Accounts & Transfers
- **Multiple Accounts**: Track cash, bank accounts, e-wallets and credit cards, each with an opening balance; balances are derived from entries and transfers.
- **Transfers**: Move money between your own accounts without counting it as income or spending. Net worth stays unchanged.
- **Safe Migration**: Existing entries move into a default "Main account", and backups from before accounts still restore.
- **Credit Card Bills**: Set a statement day and due day; a "Pay card" bill appears with the statement balance. Paying it records a transfer, so card purchases are counted once — when swiped.
- **Account-Aware Input**: Type `@alias` in the quick bar (`ข้าว 70 @kb`), give presets their own account, and let slip scans pick the paying bank account automatically.
- **Linked Savings Goals**: Optionally keep a goal's money in a real account; deposits move money there and still count as savings.

#### 18. <img src="https://api.iconify.design/tabler/tag.svg?color=%232B3A8F" width="20" height="20" alt="" /> Custom Categories & Category Budgets
- **Your Own Categories**: Add, edit and hide categories, each with an icon, a distinct colour and a Needs / Wants / Savings group. Built-ins stay as defaults; Income and Savings are always available.
- **Never Colour Alone**: Every category shows its icon next to its name; the palette keeps ≥ 3:1 contrast in light and dark themes.
- **Monthly Limits**: Cap any category per month. Budget shows spending against the limit, limits roll up into their 50/30/20 group, and a notice appears once when a category reaches 80% and again at 100%.
- **Quick Tags**: Tag a custom category in the quick bar by name, e.g. `อาหารแมว 120 #สัตว์เลี้ยง`.

#### 19. <img src="https://api.iconify.design/tabler/scale.svg?color=%232B3A8F" width="20" height="20" alt="" /> Balance Check & Evening Reminder
- **Balance Check**: Enter an account's real balance; the app shows what is missing or extra. A shortfall can be split into remembered spending, and the rest is recorded as **Unaccounted** (shown separately in Analytics). A surplus becomes a "Balance adjustment" income. Each account remembers when it was last checked.
- **Tray & Reminder (desktop)**: Closing the window keeps the app in the system tray (Quit from the tray menu), optional start at sign-in (off by default), and a notification at 20:00 by default — only on days with nothing logged. All of it is in Settings (gear icon).

#### 20. <img src="https://api.iconify.design/tabler/compass.svg?color=%232B3A8F" width="20" height="20" alt="" /> Focused Navigation & Dashboard
- **Six Daily Tabs + Tools**: Tax planner, categories, data & backup and settings live in one Tools menu; the main tabs hold what you use every day or week.
- **Dashboard Order**: Safe-to-Spend → account balances → *Needs attention* (overdue bills, budget and category overages, stale balance checks) → month KPIs → budget and quests.
- **Account-Aware Ledger**: Account column and filter, transfers shown as one neutral row, and a running balance when one account is selected — ready to compare with a bank statement.

#### 21. <img src="https://api.iconify.design/tabler/list-check.svg?color=%232B3A8F" width="20" height="20" alt="" /> Money-Habit Quests
- **Weekly Balance Check (+30 XP)**: Completes on its own when any account is compared with its real balance during the week.
- **Month Within Limits (+100 XP)**: Rewarded at the start of the next month when no category went over its limit (at least one limited category must have had spending).
- Each period is rewarded once; starter quests now show in the selected language.

---

<a id="thai"></a>

## <img src="https://api.iconify.design/tabler/language.svg?color=%232B3A8F" width="20" height="20" alt="" /> ภาษาไทย

### <img src="https://api.iconify.design/tabler/star.svg?color=%232B3A8F" width="20" height="20" alt="" /> ภาพรวมโครงการ

**LevelUp Money Life** คือแอปพลิเคชันเดสก์ท็อปสำหรับการบริหารจัดการการเงินส่วนบุคคลที่ผสมผสานความเรียบง่าย รวดเร็ว และเป็นส่วนตัว ด้วยการนำ **สมุดบัญชีแบบสมุดธนาคาร** มาผสานเข้ากับระบบ **RPG Gamification (XP, เลเวล, เควสต์ประจำวัน, เหรียญความสำเร็จ)**, ระบบ **จดด่วน 1-Click**, และ **Dynamic Micro-Interactions สไตล์ Minimalist** ช่วยเปลี่ยนการจดบันทึกรายรับ-รายจ่ายให้กลายเป็นนิสัยที่สนุกและทำได้ทุกวันอย่างง่ายดาย

> **หลักการออกแบบ:** *การเงินต้องมาก่อน เกมเป็นตัวเสริม (Finance first, game layer second)* ข้อมูลตัวเลขการเงินต้องถูกต้อง แม่นยำ อ่านง่าย ตอบคำถาม *"เงินหายไปกับอะไร?"* ได้ทันทีในคลิกเดียว

---

### <img src="https://api.iconify.design/tabler/sparkles.svg?color=%232B3A8F" width="20" height="20" alt="" /> ฟังก์ชันเด่นในระบบ

| หมวดหมู่ | รายละเอียดฟีเจอร์ |
|---|---|
| <img src="https://api.iconify.design/tabler/bolt.svg?color=%232B3A8F" width="16" height="16" alt="" /> **แถบจดด่วน & One-Tap Presets** | ปุ่มลัดจดรายจ่าย 1-Click (กาแฟ, ข้าวเที่ยง, เดินทาง, 7-11, น้ำมัน) + Auto-suggest รายการยอดฮิต + ช่องพิมพ์ภาษาธรรมชาติ (`กะเพรา 65`, `25*3`, `+เงินเดือน 45000`) รู้หมวดหมู่อัตโนมัติ + Dropdown แนะนำรายการเดิม |
| <img src="https://api.iconify.design/tabler/sparkles.svg?color=%232B3A8F" width="16" height="16" alt="" /> **Motion ที่มีหน้าที่** | ลายเส้นธนบัตรวาดเข้ามาครั้งเดียวหลังตัวเลข "ใช้ได้ต่อวัน" + ตัวเลขยอดเงิน/XP วิ่งนับแบบ Spring + ปุ่มยุบตัวเมื่อกด + ป้าย `+XP` เมื่อทำเควสต์สำเร็จ ส่วนอื่นนิ่งและเรียบ รองรับ `prefers-reduced-motion` |
| <img src="https://api.iconify.design/tabler/target.svg?color=%232B3A8F" width="16" height="16" alt="" /> **Safe-to-Spend รายวัน** | ตัวชี้วัดยอดเงินที่ "ปลอดภัยต่อการใช้จ่ายในแต่ละวัน" แบบเรียลไทม์ พร้อมไฟสถานะความสบายใจ (`comfortable`, `caution`, `critical`) |
| <img src="https://api.iconify.design/tabler/arrow-back-up.svg?color=%232B3A8F" width="16" height="16" alt="" /> **Undo Toast 5 วินาที** | ป้องกันการกดผิด ด้วยแถบแจ้งเตือนนับถอยหลัง 5 วินาที พร้อมปุ่มกดยกเลิกรายการและคืนค่า XP ทันที |
| <img src="https://api.iconify.design/tabler/home.svg?color=%232B3A8F" width="16" height="16" alt="" /> **แดชบอร์ดศูนย์บัญชาการ (Dashboard)** | สรุปภาพรวม รายรับ, รายจ่าย, ยอดคงเหลือ, อัตราการออม, แถบเลเวล XP และ Streak การเข้าใช้งาน |
| <img src="https://api.iconify.design/tabler/notebook.svg?color=%232B3A8F" width="16" height="16" alt="" /> **สมุดรายการแบบสมุดบัญชี (Ledger)** | แถวคั่นเส้นประแบบสมุดธนาคาร รายจ่ายหมึกแดง รายรับหมึกเขียว รองรับการค้นหา, กรองหมวดหมู่, จัดเรียง (Sort), และติ๊กสถานะเคลียร์ยอด |
| <img src="https://api.iconify.design/tabler/chart-pie.svg?color=%232B3A8F" width="16" height="16" alt="" /> **วางแผนงบประมาณ 50/30/20 (Budget)** | จัดสรรสัดส่วน Needs / Wants / Savings เทียบยอดใช้จริงกับเป้าหมายแบบเรียลไทม์ |
| <img src="https://api.iconify.design/tabler/pig-money.svg?color=%232B3A8F" width="16" height="16" alt="" /> **เป้าหมายเงินออม & Sinking Funds (ใหม่)** | ระบบกระปุกออมเงินจัดสรรเป้าหมาย (ฉุกเฉิน, ท่องเที่ยว, ซื้อของ, ลงทุน) + คำนวณ Smart Pace ต่อเดือน + คำนวณเงินสำรองฉุกเฉิน 3-6 เดือนอัตโนมัติ + โบนัส Milestone XP (25, 50, 75, 100%) พร้อมซิงก์ลงสมุดบัญชีจริง |
| <img src="https://api.iconify.design/tabler/calendar-repeat.svg?color=%232B3A8F" width="16" height="16" alt="" /> **วางแผนบิลประจำ** | เพิ่มบิลรายเดือน/รายปี ดูกำหนดชำระในเดือนที่เลือก และยืนยันยอดจ่ายจริงเพื่อบันทึกลงสมุดบัญชี พร้อมกันยอดบิลที่ยังไม่ชำระออกจาก Safe-to-Spend |
| <img src="https://api.iconify.design/tabler/building-bank.svg?color=%232B3A8F" width="16" height="16" alt="" /> **บัญชีและการโอน** | แยกเงินสด บัญชีธนาคาร e-Wallet และบัตรเครดิต พร้อมยอดตั้งต้นและยอดคงเหลือ โอนระหว่างบัญชีโดยไม่นับเป็นรายรับหรือรายจ่าย ย้ายรายการเดิมเข้า "บัญชีหลัก" อัตโนมัติ + บิลบัตรเครดิตจากวันตัดรอบ (จ่ายเป็นการโอน ไม่นับรายจ่ายซ้ำ) + พิมพ์ `@ชื่อย่อ` ในช่องจดด่วน, preset ผูกบัญชีได้, สลิปเดาบัญชีจากธนาคาร และผูกเป้าออมกับบัญชีจริงได้ |
| <img src="https://api.iconify.design/tabler/tag.svg?color=%232B3A8F" width="16" height="16" alt="" /> **หมวดหมู่และงบรายหมวด** | เพิ่ม/แก้/ซ่อนหมวดหมู่ได้เอง พร้อมไอคอนและสีที่ไม่ซ้ำกัน ตั้งงบต่อเดือนรายหมวด แจ้งเตือนเมื่อใช้ถึง 80% และ 100% และพิมพ์ `#ชื่อหมวด` ในช่องจดด่วนได้ |
| <img src="https://api.iconify.design/tabler/scale.svg?color=%232B3A8F" width="16" height="16" alt="" /> **เช็กยอดจริงและเตือนตอนเย็น** | กรอกยอดจริงของบัญชีเพื่อดูส่วนต่าง แตกเป็นรายการที่จำได้ ส่วนที่เหลือลงหมวด "ไม่ระบุ" (แสดงแยกในสถิติ) + ย่อแอปไปที่ tray, เปิดพร้อมเครื่อง (ปิดไว้เป็นค่าเริ่มต้น) และแจ้งเตือน 20:00 เฉพาะวันที่ยังไม่ได้จด |
| <img src="https://api.iconify.design/tabler/compass.svg?color=%232B3A8F" width="16" height="16" alt="" /> **เมนูเครื่องมือ & Dashboard ใหม่** | เหลือ 6 แท็บหลัก ภาษี/หมวดหมู่/ข้อมูล/ตั้งค่า อยู่ในเมนูเครื่องมือ Dashboard เรียง งบที่ใช้ได้ → ยอดบัญชี → สิ่งที่ต้องจัดการ → ตัวเลขเดือนนี้ และ Ledger มีคอลัมน์/ตัวกรองบัญชี แถวโอนแบบแถวเดียว และยอดคงเหลือสะสมเมื่อเลือกบัญชีเดียว |
| <img src="https://api.iconify.design/tabler/list-check.svg?color=%232B3A8F" width="16" height="16" alt="" /> **เควสต์นิสัยการเงิน** | เช็กยอดจริงสัปดาห์ละครั้ง (+30 XP) และจบเดือนโดยไม่มีหมวดเกินงบ (+100 XP) ตรวจจากข้อมูลจริง ได้รางวัลครั้งเดียวต่อรอบ |
| <img src="https://api.iconify.design/tabler/calculator.svg?color=%232B3A8F" width="16" height="16" alt="" /> **คำนวณภาษีเงินได้บุคคลธรรมดา (Tax Planner)** | คำนวณอัตราภาษีขั้นบันได 0%-35% พร้อมรองรับค่าลดหย่อนภาษีไทยครบวงจร (ประกันสังคม, กองทุน PVD, RMF, SSF, ThaiESG, Easy E-Receipt, ประกันชีวิต/สุขภาพ, ดอกเบี้ยบ้าน) |
| <img src="https://api.iconify.design/tabler/chart-bar.svg?color=%232B3A8F" width="16" height="16" alt="" /> **ศูนย์วิเคราะห์ข้อมูล (Analytics Hub)** | กราฟวงกลม Donut Chart และกราฟแท่งเปรียบเทียบสัดส่วนรายจ่ายแยกหมวดหมู่ |
| <img src="https://api.iconify.design/tabler/swords.svg?color=%232B3A8F" width="16" height="16" alt="" /> **ระบบเควสต์ & เลเวล (Quests & Growth)** | ภารกิจรายวันเก็บ XP เลื่อนระดับจาก Novice สู่ Grandmaster พร้อมเหรียญความสำเร็จ |
| <img src="https://api.iconify.design/tabler/receipt.svg?color=%232B3A8F" width="16" height="16" alt="" /> **สแกนสลิปโอนเงินอัจฉริยะ (Slip Scanner)** | ถอดข้อความจากภาพสลิปธนาคารไทย (KBank, SCB, PromptPay, BBL, KTB, TTB) ด้วย OCR ดึงยอดเงิน วันที่ และจัดหมวดหมู่อัตโนมัติ |
| <img src="https://api.iconify.design/tabler/device-floppy.svg?color=%232B3A8F" width="16" height="16" alt="" /> **จัดการข้อมูล & ความเป็นส่วนตัว (Data Manager)** | ข้อมูลเก็บในเครื่อง 100% ด้วย SQLite รองรับการ Backup/Restore ไฟล์ JSON, Export ตารางเป็น CSV |
| <img src="https://api.iconify.design/tabler/palette.svg?color=%232B3A8F" width="16" height="16" alt="" /> **ดีไซน์สมุดบัญชี & Bilingual** | กระดาษสมุดสีฟ้าเทา หมึกน้ำเงิน ฟอนต์ Sarabun กับ Bai Jamjuree XP เป็นสีทองแยกจากตัวเลขเงิน รองรับ Dark/Light Mode และสลับภาษาไทย-อังกฤษได้โดยโครงส่วนหัวไม่กระโดด |
| <img src="https://api.iconify.design/tabler/rocket.svg?color=%232B3A8F" width="16" height="16" alt="" /> **ระบบแนะนำการเริ่มต้นใช้งาน (Getting Started)** | แนะนำขั้นตอนสำหรับผู้ใช้ใหม่ (Welcome, ทดลองดูข้อมูลจำลองในตาราง, กำหนดรายได้เริ่มต้น, ตรวจสอบงบประมาณ 50/30/20, และจดรายการแรก) พร้อมจดจำสถานะปิดถาวร |
| <img src="https://api.iconify.design/tabler/accessible.svg?color=%232B3A8F" width="16" height="16" alt="" /> **การเข้าถึง & ความทนทานระดับสูง (Accessibility & Resilience)** | รองรับการควบคุมด้วยคีย์บอร์ดเต็มรูปแบบ (Focus Trap บนทุก Modal Dialog), เส้นโฟกัสชัดเจนตามเกณฑ์ WCAG AA, ฟอนต์ตัวเลขจัดแนว Tabular, ป้องกันข้อมูลสูญหายด้วย SQLite Atomic Snapshot |

---

<a id="keyboard-shortcuts"></a>

## <img src="https://api.iconify.design/tabler/keyboard.svg?color=%232B3A8F" width="20" height="20" alt="" /> Keyboard Shortcuts

| Shortcut | Action | Scope |
|---|---|---|
| <kbd>/</kbd> หรือ <kbd>N</kbd> | โฟกัสช่องพิมพ์จดด่วน (Quick Command Bar) ทันที | ทุกหน้า (เมื่อไม่ได้พิมพ์ในช่องอื่น) |
| <kbd>Esc</kbd> | ล้างข้อความ / ยกเลิกการโฟกัสช่องพิมพ์ | Quick Command Bar / Modals |
| <kbd>↑</kbd> / <kbd>↓</kbd> | เลื่อนเลือกรายการใน Autocomplete Suggestions | Quick Command Bar |
| <kbd>Enter</kbd> | ยืนยันการบันทึกรายการด่วน | Quick Command Bar |

---

<a id="tech-stack"></a>

## <img src="https://api.iconify.design/tabler/tools.svg?color=%232B3A8F" width="20" height="20" alt="" /> Tech Stack

```
Frontend UI          React 19 + TypeScript + Vite
Styling              Tailwind CSS v4 (@tailwindcss/postcss)
Desktop Framework    Tauri v2 (Rust Native Core)
Database Layer       SQLite (@tauri-apps/plugin-sql) — 100% Local-First
Testing Engine       Vitest (199 Unit & Integration Tests Passing)
OCR Engine           Tesseract.js + HTML5 Canvas Preprocessing
Charts & Visuals     Recharts
Motion & Animations  Motion v12 — motion/react (Spring Physics & Micro-Interactions)
Iconography          Iconsax (static) + Lordicon (animated)
Typography           Sarabun (body) + Bai Jamjuree (amounts, headings)
Internationalization react-i18next (TH / EN)
```

---

<a id="project-structure"></a>

## <img src="https://api.iconify.design/tabler/folder.svg?color=%232B3A8F" width="20" height="20" alt="" /> Project Structure

```
LevelUp-Money-Life/
├── src/
│   ├── components/
│   │   ├── common/                  # Reusable UI primitives
│   │   │   ├── AnimatedCounter.tsx     # Smooth spring numeric ticker with semantic pulse
│   │   │   ├── BentoCard.tsx           # Flat "printed slip" card with ruled header/footer
│   │   │   ├── CustomDatePicker.tsx    # Accessible custom calendar picker
│   │   │   ├── CustomSelect.tsx        # Styled dropdown select box
│   │   │   ├── FloatingReward.tsx      # Floating +XP quest completion toasts
│   │   │   ├── MetricTile.tsx          # Financial KPI tile with animated counter
│   │   │   ├── Guilloche.tsx           # Banknote engraving behind the safe-to-spend figure
│   │   │   └── TactileButton.tsx       # Micro-spring tactile tap & hover button
│   │   ├── views/                   # Main application views
│   │   │   ├── DashboardOverview.tsx   # Financial overview, Safe-to-Spend & quick stats
│   │   │   ├── TransactionLedger.tsx   # Passbook-style editable ledger with running balance
│   │   │   ├── BudgetPlanner.tsx       # 50/30/20 allocation & budget limits
│   │   │   ├── TaxPlannerView.tsx      # Thai personal income tax planner & deductions
│   │   │   ├── AnalyticsHub.tsx        # Charts & category spending distribution
│   │   │   └── QuestsGrowth.tsx        # Gamified quests & achievement medals
│   │   ├── GettingStarted.tsx       # First-run onboarding wizard & guided checklist
│   │   ├── RecurringBills.tsx       # Monthly/yearly bill planning and payment confirmation
│   │   ├── QuickCommandBar.tsx      # Fast single-line natural language input & 1-tap presets
│   │   ├── PresetManagerModal.tsx   # Custom preset CRUD management dialog
│   │   ├── UndoToast.tsx            # 5-second countdown interactive undo notification
│   │   ├── AppLogo.tsx              # Bank-stamp brand mark (token-coloured, dark-mode aware)
│   │   ├── DataManagerModal.tsx     # JSON/CSV backup, restore, & demo seed
│   │   ├── HeaderCommandDeck.tsx    # XP bar, view tabs, language & action buttons
│   │   ├── LevelUpCelebration.tsx   # Level up particle & modal reward screen
│   │   ├── QuickAddModal.tsx        # Detailed transaction entry modal
│   │   └── SlipScanModal.tsx        # Thai bank slip OCR scanner & auto-parser
│   ├── hooks/                       # Domain custom hooks (useTransactions, useSavingsGoals, useDialogFocus, useQuests, ...)
│   ├── services/
│   │   ├── db.ts                    # SQLite database service & schema migrations
│   │   ├── exportImport.ts          # CSV and JSON backup/restore snapshot engine
│   │   ├── gamification.ts          # Leveling algorithms, XP calculation & achievements
│   │   ├── slipScanner.ts           # OCR image preprocessor & Thai bank slip parser
│   │   └── taxCalculator.ts         # Thai Revenue Dept tax bracket calculator
│   ├── utils/
│   │   ├── quickParser.ts           # Natural language expense & category parser
│   │   ├── presetManager.ts         # Preset CRUD & smart frequency suggestion engine
│   │   ├── recurringBills.ts        # Due bill occurrences and payment records
│   │   └── safeToSpend.ts           # Daily Safe-to-Spend calculation logic
│   ├── types.ts                     # TypeScript domain definitions & color palettes
│   ├── i18n.ts                      # Bilingual translations (TH / EN)
│   ├── index.css                    # Semantic color design tokens (Light & Dark)
│   ├── App.tsx                      # Root state coordinator & global shortcut listener
│   └── main.tsx                     # React DOM mount point
├── src-tauri/                       # Tauri v2 desktop configuration & Rust backend
├── design.md                        # Single-source-of-truth design system specifications
├── PRODUCT.md                       # Product vision, target users & design principles
└── package.json
```

---

<a id="getting-started"></a>

## <img src="https://api.iconify.design/tabler/rocket.svg?color=%232B3A8F" width="20" height="20" alt="" /> Getting Started

### Prerequisites

- **Node.js** (v18.0.0 or higher) & **npm**
- **Rust & Cargo** (Install via [rustup.rs](https://rustup.rs/))
- **Windows Users**: Visual Studio C++ Build Tools (Choose *"Desktop development with C++"*)
- **macOS Users**: Xcode Command Line Tools (`xcode-select --install`)
- **Linux Users**: WebKitGTK and standard Tauri dependencies

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Theeraphat-S/LevelUp-Money-Life.git
   cd LevelUp-Money-Life
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run Unit Tests:**
   ```bash
   npm test
   ```

4. **Start desktop development mode:**
   ```bash
   npm run tauri dev
   ```
   > *Tip:* You can also run `npm run dev` to preview the frontend interface in your default web browser.

---

### <img src="https://api.iconify.design/tabler/package.svg?color=%232B3A8F" width="20" height="20" alt="" /> Building for Production

To compile a native desktop executable/installer for your operating system:

```bash
npm run tauri build
```

The output standalone installer will be created in:
- **Windows**: `src-tauri/target/release/bundle/msi/` or `nsis/` (`.exe` / `.msi`)
- **macOS**: `src-tauri/target/release/bundle/dmg/` or `macos/` (`.dmg` / `.app`)
- **Linux**: `src-tauri/target/release/bundle/deb/` or `appimage/` (`.deb` / `.AppImage`)

---

## <img src="https://api.iconify.design/tabler/license.svg?color=%232B3A8F" width="20" height="20" alt="" /> License

Distributed under the **MIT License**.

<p align="center">
  Crafted with <img src="https://api.iconify.design/tabler/heart.svg?color=%232B3A8F" width="16" height="16" alt="" /> for smart personal finance & life leveling.
</p>
