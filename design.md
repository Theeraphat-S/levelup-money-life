# LevelUp Money Life — Design Reference

> **วัตถุประสงค์:** ไฟล์นี้คือ single source of truth สำหรับ AI agent หรือ developer ที่จะทำงานกับ project นี้ อ่านไฟล์เดียวแล้วเข้าใจ design system ทั้งหมดได้โดยไม่ต้องไล่อ่านทุก component

---

## 1. Product Context & Personality

**แอปคืออะไร:** Desktop finance tracker ที่มี gamification layer — ผู้ใช้คือ working adult ที่อยากจัดการ salary, expenses, savings, และ daily habits ในที่เดียว

**Brand Personality:** Finance Command Center ที่มี quest, XP, และ level — รู้สึก motivating และ clear ไม่ใช่ bank website หรือ fantasy game

**Design Principle ที่ต้องจำ:**
1. **Finance first, game layer second** — money data ต้องอ่านได้ก่อนเสมอ
2. **Month-end clarity** — ทุก screen ต้องตอบ "เงินหายไปกับอะไร?" ได้เร็ว
3. **Habit loop** — logging และ quest ต้อง low friction แต่ให้ความรู้สึก rewarding
4. **Planning over guilt** — summary ชี้ทางต่อ ไม่ตำหนิ

**Anti-references:** ห้ามดูเหมือน bank website (stiff, corporate, cold) และห้าม overloaded fantasy decoration ที่ทำให้ table อ่านยาก

**Visual identity: สมุดบัญชี (Passbook).** แอปหน้าตาเหมือนสมุดบัญชีธนาคารของผู้ใช้เอง: กระดาษสีฟ้าเทา หมึกน้ำเงินกรมท่า รายจ่ายหมึกแดง รายรับหมึกเขียว (ขนบการจดบัญชีแบบไทย) แถวรายการคั่นด้วยเส้นประเหมือนสมุด จุดเด่นที่ตั้งใจให้จำได้มีจุดเดียวคือ **ลายเส้นธนบัตร (guilloche)** หลังตัวเลข "ใช้ได้ต่อวัน" บน Dashboard ทุกอย่างรอบ ๆ ต้องเรียบและเป็นระเบียบ เกม (XP, เลเวล, เควสต์) ใช้ **สีทอง** เท่านั้น เพื่อแยกชั้นเกมออกจากเงินให้เห็นทันที

---

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Framework | React + Vite (TypeScript) |
| Desktop | Tauri v2 |
| Styling | Tailwind CSS **v4** (`@tailwindcss/postcss`) |
| Animation | Motion v12 (`motion/react`) |
| Icons (static) | IconMCP SVGs in `src/components/icons/glyphData.ts`, used via `src/components/icons` |
| Icons (animated) | Lordicon Wired Outline (free set) via `LordIcon` + `lottie-web` light player |
| Font (body) | `Sarabun` (`@fontsource/sarabun`, 400–800) |
| Font (amounts, headings, game layer) | `Bai Jamjuree` (`@fontsource/bai-jamjuree`, 500–700) |
| i18n | `react-i18next` (TH / EN) |
| Charts | `recharts` |
| OCR | `tesseract.js` |

> **Tailwind v4 Rule:** ห้ามใช้ `tailwindcss` plugin ใน `postcss.config.js` — ใช้ `@tailwindcss/postcss` เท่านั้น

---

## 3. Color Tokens

Tokens อยู่ใน `src/index.css` ทั้ง `:root` (light) และ `.dark` (dark) ทุก component อ้างผ่าน `var(--…)` เท่านั้น ห้าม hardcode hex ยกเว้น chart palette และ category colors (ข้อ 9) ที่ Recharts ต้องการค่าตรง

### 3.1 Surfaces and ink

| Token | Light | Dark | ใช้กับ |
|---|---|---|---|
| `--base` | `#E9EDF4` หน้าสมุด | `#10162B` | page background (ไม่มี gradient) |
| `--surface` | `#F8F9FC` สลิป | `#171F38` | card / panel |
| `--surface-subtle` | `#EEF1F7` | `#1E2744` | hover แถว, ช่อง input |
| `--ink` | `#1B2340` หมึกน้ำเงิน | `#E8ECF5` | ข้อความหลัก |
| `--ink-soft` | `#4A5372` | `#B5BDD3` | label, คำอธิบาย |
| `--ink-faint` | `#5F6886` | `#8F98B5` | hint (≥ 4.5:1 บนทุก surface) |
| `--line` | `#C9D0DE` | `#2E3958` | เส้นขอบ, เส้นประคั่นแถว |
| `--line-subtle` | `#DDE2EC` | `#253050` | เส้นที่จางมาก |

### 3.2 Accents (ความหมายตายตัว)

| Token | Light | Dark | ความหมาย |
|---|---|---|---|
| `--primary` | `#2B3A8F` หมึกตราประทับ | `#9DAAF0` | action, focus, tab ที่เปิดอยู่ |
| `--primary-contrast` | `#F8F9FC` | `#10162B` | ข้อความบนพื้น `--primary` / `--jade` / `--rose` แบบทึบ (ห้ามใช้ `text-white`) |
| `--jade` / `-ink` | `#1F7A55` / `#165C40` | `#6FC79C` / `#8ED6B1` | รายรับ, การเติบโต, สำเร็จ |
| `--rose` / `-ink` | `#B3261E` / `#8C1D17` | `#F08A80` / `#F5A39B` | รายจ่าย, หนี้, error |
| `--amber` / `-ink` | `#B07C12` / `#7A5408` | `#E0B656` / `#EBC876` | **XP, เลเวล, streak** และ pending |
| `--moss` / `-ink` | `#6B5CA5` / `#4B3F80` | `#B2A6E6` / `#C6BDF0` | หมวดรอง (ม่วงแบงก์ 500) |
| `--guilloche` | `#9AA6D6` | `#3B4A86` | เส้นลายธนบัตรบน Dashboard เท่านั้น |

ทุก `-soft` คือสีเดียวกันที่ความทึบ 9–16% สำหรับพื้น chip

### 3.3 Shadows

กระดาษพิมพ์ไม่ลอย: `--shadow-tile` / `--shadow-diffuse` เป็นเส้น 1px ใต้ขอบเท่านั้น ห้ามใส่ `shadow-xs`/`shadow-sm` บนการ์ดหรือปุ่ม เงาจริงใช้กับ modal ที่ลอยเหนือหน้าเท่านั้น scrim ใช้ `bg-[#10162B]/40` ไม่ใช่ `bg-black`

## 4. Typography

### 4.1 Font Stack

```
--font-sans:    "Sarabun", ui-sans-serif, system-ui, sans-serif;      /* เนื้อความ */
--font-display: "Bai Jamjuree", "Sarabun", ui-sans-serif, sans-serif; /* h1–h4, tab, wordmark */
--font-mono:    var(--font-sans);    /* .font-mono = ตัวเลขเงิน: Sarabun มีตัวเลขกว้างเท่ากันทุกตัว */
```

- **Sarabun** — ฟอนต์ของเอกสารราชการและเอกสารการเงินไทย ใช้กับเนื้อความและ **ตัวเลขเงินทุกตัว** (ตัวเลขกว้างเท่ากัน คอลัมน์จึงตรงหลัก)
- **Bai Jamjuree** — ไทยทรงเหลี่ยม ใช้กับหัวข้อ (`h1–h4` ได้อัตโนมัติจาก base style), tab และ wordmark ห้ามใช้กับตัวเลขเงิน เพราะตัวเลขกว้างไม่เท่ากันและไม่มี `tnum`
- ทั้งสองมีอักษรไทยในตัว ไม่ต้อง fallback ข้ามฟอนต์
- `html[lang="th"]` เพิ่ม line-height เป็น 1.6

### 4.2 Type Scale

| Role | Class | ใช้กับ |
|---|---|---|
| Section heading | `text-sm font-semibold tracking-tight` | Card title, section label |
| Micro label | `text-xs font-semibold` (sentence case, ห้าม uppercase) | MetricTile label, badge |
| Body text | `text-sm text-[var(--color-ink-soft)] leading-relaxed` | Description, notes |
| Hint / Caption | `text-[11px] text-[var(--color-ink-faint)]` | Subtext, helper |
| Metric value | `font-mono text-xl sm:text-2xl font-bold tracking-tight` | Financial numbers |
| Tab label | `text-xs font-semibold` | Nav tab |

> **Rule:** ใช้ Sarabun กับ Bai Jamjuree เท่านั้น ห้ามใช้ Inter หรือ monospace font จริงกับตัวเลข
> **Rule:** ตัวเลขการเงิน (บาท, XP, %) ต้องใช้ `font-mono` (tabular-nums) เสมอ

---

## 5. Spacing & Layout

### 5.1 Design Variance: Level 8 (Asymmetric)

ตาม design-taste-frontend-v1 skill — project นี้ตั้ง `DESIGN_VARIANCE: 8` หมายความว่า:
- Layout ต้อง **asymmetric** ไม่ centered-only
- ใช้ **CSS Grid** แทน flexbox math (`grid grid-cols-1 md:grid-cols-3 gap-6`)
- Desktop ใช้ layout หนาแน่น (dense) ได้ แต่ mobile ต้อง single-column เสมอ (`w-full px-4`)

### 5.2 Standard Spacing

| Context | Value |
|---|---|
| Card internal padding | `p-5 sm:p-6` |
| Card header/footer padding | `px-5 py-3.5 sm:px-6 sm:py-4` |
| MetricTile internal | `p-4 sm:p-4.5` |
| Gap ระหว่าง section | `gap-4` – `gap-6` |
| Gap ใน form block | `gap-2` |

### 5.3 Border Radius

| Context | Value |
|---|---|
| Card, panel, button, input, icon box | `rounded-md` (6px) |
| Modal / dialog | `rounded-lg` (8px) |
| Chip, badge, progress bar | `rounded-full` |

### 5.4 Page Layout Pattern

```tsx
// ห้ามใช้ h-screen — ใช้ min-h-[100dvh] เสมอ
<div className="min-h-[100dvh] bg-[var(--color-base)]">
  <div className="max-w-7xl mx-auto px-4 py-6">
    ...
  </div>
</div>
```

---

## 6. Component Patterns

### 6.1 BentoCard

ไฟล์: `src/components/common/BentoCard.tsx` — สลิปแผ่นเดียวบนหน้าสมุด

```tsx
<BentoCard header={<h2>…</h2>} footer={…} noPadding={false}>…</BentoCard>
```

- `rounded-md border border-line bg-surface` ไม่มีเงา ไม่มี hover lift ไม่มี spotlight
- Header คั่นด้วยเส้นทึบ, footer คั่นด้วยเส้นประ
- Fade in อย่างเดียว (`opacity`), ปิดเมื่อ reduced motion
- **ห้ามซ้อนกล่องในการ์ด:** รายการข้างใน (bucket, quest, เป้าหมาย) ใช้ `divide-y divide-dashed divide-[var(--color-line)]`

### 6.1.1 Safe-to-spend hero + Guilloche

ไฟล์: `src/components/views/DashboardOverview.tsx`, `src/components/common/Guilloche.tsx`

ตัวเลขใหญ่สุดในแอป (`font-mono text-5xl sm:text-6xl`) คือ "ใช้ได้ต่อวัน" ของเดือนปัจจุบัน วางทับลายเส้นธนบัตร `<Guilloche>` ซึ่งเป็น motion เดียวที่เล่นเองตอนเปิดหน้า (เส้นวาดเข้ามาครั้งเดียว) ห้ามใช้ Guilloche ที่อื่น

### 6.2 MetricTile

ไฟล์: `src/components/common/MetricTile.tsx`

```tsx
<MetricTile
  icon={<TrendUp size={16} weight="duotone" />}
  label="รายรับเดือนนี้"
  value="฿32,500"
  subtext="เพิ่มขึ้น 8% จากเดือนที่แล้ว"
  tone="jade"  // jade | teal | rose | amber | moss | neutral
  onClick={...}
/>
```

**Tone → Color mapping:**
| Tone | Icon bg | Value text |
|---|---|---|
| `jade` / `emerald` | `jade-soft` bg, `jade-ink` text | `jade-ink` |
| `teal` | `primary-soft` bg, `primary-ink` text | `primary-ink` |
| `rose` | `rose-soft` bg, `rose-ink` text | `rose-ink` |
| `amber` | `amber-soft` bg, `amber-ink` text | `amber-ink` |
| `moss` / `indigo` | `moss-soft` bg, `moss-ink` text | `moss-ink` |
| `neutral` | `surface-subtle` bg, `ink-soft` text | `ink` |

**Motion:** Hover ยก `y: -2` ด้วย spring `stiffness: 350, damping: 25`

### 6.3 Modal Pattern

```tsx
<div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10162B]/40">
  <motion.div
    initial={{ opacity: 0, scale: 0.96, y: 8 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    exit={{ opacity: 0, scale: 0.96, y: 8 }}
    transition={SPRING.overlay}
    className="relative w-full max-w-lg overflow-hidden rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] shadow-2xl"
  >…</motion.div>
</div>
```

Modal เป็นที่เดียวที่มีเงาจริง เพราะลอยเหนือหน้าสมุด

### 6.4 Game layer (XP, level, streak)

ทุกอย่างที่เป็นเกมใช้ทอง: `bg-[var(--amber-soft)] text-[var(--amber-ink)] rounded-full` สำหรับ chip และ `font-mono text-xs font-semibold text-[var(--amber-ink)]` สำหรับ "+15 XP" ในแถว ห้ามใช้เขียว (เขียวคือรายรับ)

### 6.5 Button Patterns

```tsx
// Primary (หนึ่งปุ่มต่อพื้นที่)
className="inline-flex items-center gap-1.5 rounded-md bg-[var(--color-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--color-primary-contrast)] transition hover:opacity-90 active:scale-[0.98]"

// Secondary
className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-line)] bg-[var(--color-surface-subtle)] px-3 py-2 text-xs font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface)] active:scale-[0.98]"

// Text link: ไม่มีลูกศร "→" ต่อท้าย
className="text-xs font-semibold text-[var(--primary-ink)] hover:underline"
```

### 6.6 Tab Navigation

ไฟล์: `src/components/HeaderCommandDeck.tsx` — tab พิมพ์เรียงบนเส้นหมึก 1.5px ตัวที่เปิดอยู่ขีดเส้นใต้ 3px สี `--primary`

```tsx
<nav className="flex gap-6 overflow-x-auto overflow-y-hidden border-b-[1.5px] border-[var(--color-ink)] no-scrollbar">
  <button className="-mb-[1.5px] border-b-[3px] border-[var(--color-primary)] pb-2.5 font-[family-name:var(--font-display)] text-sm font-semibold">…</button>
</nav>
```

Header ไม่มีการ์ดครอบ พิมพ์ตรงบนหน้า

### 6.7 Segmented Pill (Theme / Language switcher)

```tsx
<div className="inline-flex items-center rounded-xl border border-[var(--color-line)] bg-[var(--color-surface-subtle)] p-0.5 shadow-xs">
  {/* Active indicator via Motion layoutId */}
  <motion.div layoutId="pillIndicator" className="absolute inset-0 rounded-lg bg-[var(--color-surface)] shadow-xs border border-[var(--color-line)]" />
  <button className="relative z-10 ...">Option A</button>
</div>
```

### 6.8 Financial Table (สมุดรายการ)

- `border-collapse`, หัวตาราง `border-b-[1.5px] border-[var(--color-ink)]` ใน Bai Jamjuree
- แถวคั่นด้วย `divide-y divide-dashed divide-[var(--color-line)]`
- จำนวนเงิน `font-mono`: รายจ่าย `rose-ink`, รายรับ `jade-ink`
- กรองบัญชีเดียวแล้วแสดงคอลัมน์ "คงเหลือ" จาก `runningBalances`

### 6.9 Progress bars

`h-1.5 rounded-full bg-[var(--color-line)]` + แถบสีทึบ (ห้าม gradient) ใช้ `scaleX` + `origin-left`: XP = `--amber`, งบ = `--primary`, เป้าออม = `--jade`, เกินงบ = `--rose`

---

## 7. Motion & Animation

**Library:** `motion` (import จาก `"motion/react"`) — ไม่ใช้ `framer-motion` โดยตรงอีกต่อไป
**Tokens:** `src/constants/motion.ts` — ห้ามเขียน `stiffness`/`damping`/`ease` แบบ inline ใน component

หลักคิด (จาก Impeccable `animate`): motion ต้องมีหน้าที่ — ยืนยัน action, อธิบาย state/ความสัมพันธ์, รักษา continuity หรือเป็นโมเมนต์สำคัญหนึ่งเดียว (Level Up) ไม่ใช่ของตกแต่ง

### 7.1 Timing

| Token | ระยะเวลา | ใช้กับ |
|---|---|---|
| `DURATION.feedback` | 120ms | feedback ทันที (กด, toggle) |
| `DURATION.state` | 200ms | เปลี่ยน state ทั่วไป |
| `DURATION.overlay` | 300ms | modal, view transition, card mount |
| `DURATION.focal` | 600ms | โมเมนต์ที่ตั้งใจ (XP bar) |

Exit เร็วกว่า entrance เสมอ · Easing หลัก: `EASE_OUT_EXPO = [0.16, 1, 0.3, 1]` ผ่าน `easeOut(duration)`

### 7.2 Springs (Motion `visualDuration` + `bounce`)

```ts
SPRING.press     // { visualDuration: 0.15, bounce: 0 }  ปุ่ม, tile hover/tap
SPRING.state     // { visualDuration: 0.22, bounce: 0 }  pill indicator, popover, select
SPRING.overlay   // { visualDuration: 0.3,  bounce: 0 }  modal, toast
SPRING.celebrate // { visualDuration: 0.5,  bounce: 0.2 } Level Up เท่านั้น
```

งาน routine ใช้ `bounce: 0` (ไม่ overshoot) — bounce อนุญาตเฉพาะ celebration

### 7.3 Mount Animation Presets

```tsx
// BentoCard (ไม่มี hover lift — การ์ดที่คลิกไม่ได้ห้ามลอย)
initial={{ opacity: 0, y: 12 }}
animate={{ opacity: 1, y: 0 }}
transition={easeOut(DURATION.overlay)}

// Modal
transition={SPRING.overlay}
```

### 7.4 Staggered List

ใช้ `stagger()` ของ Motion เฉพาะเมื่อสิ่งที่ปรากฏเป็น list จริง และจำกัด delay รวม ≤ ~300ms

```tsx
import { stagger } from "motion/react";
const container = { animate: { transition: { delayChildren: stagger(0.04) } } };
```

### 7.5 Performance & Anti-patterns

| ห้าม | แทนด้วย |
|---|---|
| Animate `width`/`height`/`top`/`left` สำหรับ progress bar | `scaleX` + `origin-left` (w-full) |
| `animate-pulse` บน status ที่นิ่ง | จุดสีนิ่ง — pulse เฉพาะงานที่กำลังทำงานจริง (เช่น OCR scanning) |
| `whileHover` ยก/หมุน element ที่คลิกไม่ได้ หรือรูป/โลโก้ | hover feedback เฉพาะ element ที่ interactive |
| Spring stiffness/damping ที่ overshoot | `SPRING.*` tokens |
| `window.addEventListener('scroll')` | `useScroll` จาก `motion/react` |
| `useState` สำหรับ continuous animation | `useMotionValue` + `useTransform` |
| `z-50` ไม่มีเหตุผล | z-index เฉพาะ modal (50), overlay (30) |

ข้อยกเว้น: expand/collapse panel ใช้ `height: "auto"` ของ Motion ได้ (Motion วัดขนาดให้)

### 7.6 Reduced Motion (ห้ามลบ)

`<MotionConfig reducedMotion="user">` ครอบทั้งแอป (ตัด transform, คง opacity/สี) + CSS fallback:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 8. Icon Usage (IconMCP + Lordicon)

Import จาก `src/components/icons` เท่านั้น ห้ามใช้ `GLYPHS` ตรงๆ ใน component

- `glyphData.ts` — SVG markup จาก IconMCP (`get_icon` แบบ `duotone`, grid 16 หน่วย) ส่วน tint อ่านค่าความเข้มจาก `--icon-tint` ถ้าจะเพิ่มไอคอนให้ดึงจาก IconMCP แล้วเพิ่มในไฟล์นี้
- `index.tsx` — `fromGlyph` แปลง prop `weight` เป็นความหนาเส้นและความเข้ม tint และคงชื่อ export เดิม (`Plus`, `Trash`, `CheckCircle` …)
- `utils/iconKeys.ts` — รายการ key, alias ของค่าเก่า (emoji / ชื่อ Phosphor) และ `resolveIconKey` เป็น pure data ไม่ import React ชั้นข้อมูลใช้ไฟล์นี้
- `registry.tsx` — ไอคอนที่ **เก็บเป็นข้อมูล** (preset, หมวดหมู่, เป้าหมายออม) เก็บเป็น key เช่น `coffee`, `meal`, `transit` ไม่ผูกกับไลบรารี ค่าเก่าถูกแปลงตอนโหลดแล้วเขียนกลับ DB หนึ่งครั้ง ถ้าจะเพิ่มไอคอนให้เพิ่มใน `ICON_KEYS` (utils/iconKeys.ts) และ `ICONS` (registry.tsx) TypeScript จะบังคับให้ทั้งสองตรงกัน
- ใช้ `<AppIcon name={...} />` เมื่อแสดงค่าที่มาจากข้อมูล และ `<PresetIcon />` สำหรับ preset (สีตามหมวดหมู่)

### 8.1 Weight Convention

| Context | Weight | IconMCP render |
|---|---|---|
| UI ทั่วไป (nav, ปุ่ม, header) | `regular` / `bold` | outline (bold = เส้นหนาขึ้น) |
| Active, badge, status, เน้น | `fill` | outline หนา + tint เข้ม (IconMCP ไม่มีแบบทึบ) |
| Preset, หมวดหมู่, ไอคอนตกแต่ง | `duotone` | outline + tint อ่อน |

### 8.1.1 Animated icons (Lordicon)

ใช้ `LordIcon` ได้ไม่เกินจุดสำคัญ: level-up (`confetti`), quest สำเร็จ (`medal`), บันทึกรายการสำเร็จ (`check`), balance ตรงกัน (`scale`), empty state ของรายการ (`coins`) และเป้าหมายออม (`piggy-bank`)

- เล่นครั้งเดียว ไม่วนซ้ำ สีวาดใหม่ตามธีมตอนรันจึงใช้ได้ทั้ง light/dark
- ต้องส่ง `fallback` เป็นไอคอนจาก `src/components/icons` เสมอ จะแสดงแทนเมื่อผู้ใช้ตั้ง `prefers-reduced-motion`
- ไฟล์ JSON อยู่ใน `src/assets/lordicon` ไม่โหลดจาก CDN ตอนรัน ไอคอนฟรีต้องมีเครดิต (อยู่ท้ายหน้า Settings)

### 8.2 Size Convention

| Context | Size |
|---|---|
| Badge icon | `size={14}` |
| Button icon | `size={15}` |
| Form / input icon | `size={16}` |
| Header icon | `size={16}` – `size={18}` |
| Section icon | `size={20}` |
| Empty state | `size={48}` – `size={64}` |

### 8.3 Icon Color Rules

```tsx
// ถูก — icon ใช้ token ของ accent
<Trophy size={14} weight="fill" className="text-[var(--jade)]" />
<Fire size={14} weight="fill" className="text-[var(--amber)]" />

// ถูก — amount icon ใช้ special high-contrast token
<ArrowDown size={16} style={{ color: "var(--amount-icon-rose)" }} />
<ArrowUp size={16} style={{ color: "var(--amount-icon-jade)" }} />

// ผิด — hardcode hex
<Icon className="text-[#4D8E75]" />

// ผิด — emoji แทน icon
<Flame size={12} weight="fill" /><span>7 วัน</span>
```

> **ANTI-EMOJI POLICY:** ห้ามใช้ emoji ทุกกรณี ใช้ไอคอนจาก `src/components/icons` เท่านั้น

---

## 9. Category Color Mapping

สีหมวดเป็นข้อมูลของผู้ใช้ (เก็บใน setting, แก้ได้) ค่าเริ่มต้นอยู่ใน `src/utils/categories.ts` ทุกสีต้องมี contrast ≥ 3:1 บน `--surface` ทั้ง light (`#F8F9FC`) และ dark (`#171F38`)

### Budget Buckets (`src/types.ts`)

| Bucket | Hex | ที่มา |
|---|---|---|
| `Needs` | `#5A6DD8` | หมึกตราประทับ (สว่างขึ้นให้อ่านได้บนพื้นมืด) |
| `Wants` | `#7A68C2` | ม่วงแบงก์ 500 |
| `Savings` | `#2E8B62` | หมึกเขียว |

### Chart Palette (Recharts)

```ts
CHART_PALETTE = ["#2E8B62", "#5A6DD8", "#7A68C2", "#B07C12", "#C2453C"]
// เขียว → น้ำเงิน → ม่วง → ทอง → แดง; ทุกสี ≥ 3:1 บนทั้งสอง surface
```

---

## 10. Gamification Layer

### 10.1 GamificationState Structure

```ts
type GamificationState = {
  level: number;
  currentLevelXp: number;
  xpForNextLevel: number;
  totalXp: number;
  streakDays: number;
  lastActiveDate: string;   // ISO date string
  titleRankKey: string;     // i18n key เช่น "rank.strategist"
  unlockedAchievementIds: string[];
}
```

### 10.2 XP Sources

| Action | XP |
|---|---|
| เพิ่ม transaction | ตาม config |
| Scan slip (OCR) | +25 XP |
| Complete daily quest | ตาม `quest.xp` |
| Unlock achievement | ตาม `achievement.xpReward` |

### 10.3 Quest Types

| Category | พฤติกรรม |
|---|---|
| `daily` | รีเซตรายวัน, กด done รับ XP |
| `habit` | track ต่อเนื่อง, เพิ่ม streak |
| `milestone` | unlock ครั้งเดียวเมื่อถึง target |

### 10.4 Achievement Structure

```ts
type Achievement = {
  id: string;
  titleKey: string;     // i18n key
  descKey: string;      // i18n key
  iconName: string;     // legacy Phosphor name (not rendered); stored icons elsewhere use registry keys
  xpReward: number;
  unlocked: boolean;
  unlockedAt?: string;
  progress?: number;
  target?: number;
}
```

### 10.5 Badge Design Rules

- Level badge: jade tone (`jade-soft` bg, `jade-ink` text, `jade` icon)
- Streak badge: amber tone (`amber-soft` bg, `amber-ink` text, `amber` icon)
- Border: `border-[color]/30` เสมอ (ไม่ใช้ solid border)

---

## 11. Accessibility Rules

- Target: **WCAG AA** contrast
- ห้ามใช้ color เป็น indicator เพียงอย่างเดียว — ต้องมี label หรือ icon ประกอบ
- ทุก icon-only button ต้องมี `aria-label`
- Form label ต้องอยู่ **เหนือ** input (ห้าม inline label ลอย)
- Checkbox: `accent-color: var(--primary)` + `:focus-visible` ring
- Font size ขั้นต่ำ: `text-[11px]` สำหรับ UI element ปกติ

---

## 12. View Structure

| View (Tab) | Component | หน้าที่ |
|---|---|---|
| `dashboard` | `views/DashboardOverview.tsx` | Summary cards, recent transactions, XP snapshot |
| `ledger` | `views/TransactionLedger.tsx` | Full transaction table + filter/sort |
| `budget` | `views/BudgetPlanner.tsx` | 50/30/20 allocation, bucket progress |
| `analytics` | `views/AnalyticsHub.tsx` | Charts, category breakdown |
| `quests` | `views/QuestsGrowth.tsx` | Daily quests, achievements, streak |

**Global header:** `HeaderCommandDeck.tsx`
**Modals:** `QuickAddModal.tsx`, `SlipScanModal.tsx`, `DataManagerModal.tsx`

---

## 13. i18n

Languages: Thai (`th`) + English (`en`) — toggle ใน header

```tsx
const { t } = useTranslation()
// ถูก: t("key.path")
// ผิด: hardcode Thai/English string ใน JSX
```

ทุก string ต้องอยู่ใน `src/i18n.ts`

---

## 14. Do's & Don'ts

### Do

- ใช้ `min-h-[100dvh]` แทน `h-screen`
- ใช้ CSS Grid แทน flexbox percentage math
- ใช้ `font-mono` กับตัวเลขทางการเงินทุกตัว
- ใช้เส้นประคั่นแถวในการ์ด แทนการซ้อนกล่อง
- Animate ด้วย `transform` และ `opacity` เท่านั้น
- ใช้ `active:scale-[0.98]` กับทุก interactive element
- ใช้ token ผ่าน `var(--token-name)` ไม่ hardcode hex
- ใช้ `weight="duotone"` (Bulk) กับไอคอนตกแต่ง และ Linear กับไอคอน UI
- ตรวจ `package.json` ก่อน import library ใดก็ตาม
- Wrap animated list ด้วย `<AnimatePresence>`
- ให้ financial table ใช้ `divide-y` แทน card-per-row

### Don't

- ห้ามใช้ Inter font หรือฟอนต์อื่นนอกจาก Sarabun / Bai Jamjuree
- ห้ามใช้ `uppercase` กับ label, ห้ามต่อ "→" ท้ายลิงก์, ห้ามเงาบนการ์ด
- ห้ามใช้ `text-white` บนพื้นสีทึบ ใช้ `--primary-contrast`
- ห้ามใช้สีเขียวกับ XP (ทองเท่านั้น)
- ห้ามใช้ emoji ทุกกรณี
- ห้ามใช้ `h-screen`
- ห้ามใช้ `#000000` pure black — ใช้ `--ink` token
- ห้ามใช้ AI purple/neon gradient
- ห้ามใช้ 3 equal-width card layout horizontal
- ห้าม animate `top`, `left`, `width`, `height`
- ห้ามใช้ `window.addEventListener('scroll')`
- ห้ามใช้ `useState` สำหรับ continuous animation
- ห้าม spam `z-50` โดยไม่มีเหตุผล
- ห้ามใช้ rounded demo numbers (50%, 99.99%) — ใช้ organic เช่น 47.3%
- ห้ามสร้าง abstraction สำหรับ single-use code
- ห้ามแก้ code ที่ไม่เกี่ยวกับ task ที่ได้รับ (Karpathy surgical change)

---

*Design doc นี้ reflect state ของ project ณ วันที่สร้าง — update เมื่อ token หรือ pattern เปลี่ยน*
