# bacaaa Design System (Wayfarer Baseline)

Adapted from `DESIGN.default.md` (Wayfarer) for **bacaaa** — Dynamic Assessment Engine (CPNS CAT, Psikotes DISC/Kraepelin, dan Asesmen Anak).

## 1. Core Signatures
1. **Paper & Ink, One Terracotta Accent:** Warm parchment `#F4EBDD` (`--bg-canvas`), near-black warm ink `#1B1814` (`--text-primary`), cream cards `#FFF4E6` (`--bg-surface`), night footer/dark sections `#1D1814` (`--bg-night`), and terracotta `#A4461F` (`--accent`) / `#E9A779` (`--accent-light`) strictly for section labels, four-point stars, numbers, thin rules, selected bars, and errors.
2. **High-Contrast Serif + Friendly Sans:** `Gloock` (weight 400 only, never bold/italic) for display headlines, section titles, and large figures/numbers; `Figtree` (400, 500, 600, 700) for body copy, buttons, navigation, and uppercase labels; `Geist Mono` retained only for technical JSON/code keys where needed.
3. **Four-Column Hairline Grid:** Paper sections render a 4-column hairline grid (`rgba(27, 24, 20, 0.12)`) on desktop and 2-column below `720px`, with `clamp(20px, 3.4vw, 48px)` side gutters.
4. **Numbered Labels with Four-Point Star:** Every paper section opens with a `✦ 01 NAMA SECTION` label (`13px` terracotta star clip-path, terracotta number, ink uppercase label), a Gloock `headline-xl` spanning columns 2–3, and a soft-ink side note + arrow link in column 4.

## 2. Shapes & Elevation
- **Cream info cards / panels:** `22px` radius (`rounded-[22px]`), flat on Paper (no shadow).
- **Photo cards:** `6px` radius (`rounded-[6px]`); inline photos `4px` (`rounded-[4px]`).
- **Buttons, chips, and `input-row`:** `999px` pill (`rounded-full`).
- **Data boards & tables:** `0px` (`rounded-none`), divided by `1px` hairlines.
- **Focus ring:** Double ring `0 0 0 2px #FFF4E6, 0 0 0 4px #1B1814` with `outline: 2px solid transparent`.
- **Icons:** Drawn SVG line icons (`strokeWidth={1.8}`, `strokeLinecap="round"`, `strokeLinejoin="round"`, `viewBox="0 0 20 20"`). No text arrows (`→`), no decorative emojis.

## 3. Exam Runner Exception
Inside `/exam/[attemptId]`, the three functional assessment themes (`data-exam-theme="formal"`, `"minimal"`, `"playful"`) remain intact for domain ergonomics, updated only with Wayfarer's double focus ring and clean tabular typography.
