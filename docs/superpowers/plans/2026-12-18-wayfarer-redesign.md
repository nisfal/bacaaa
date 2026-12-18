# Wayfarer Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Redesign `bacaaa` using the Wayfarer design system (`DESIGN.md`), `antislop` rules, and `frontend-polish-ui` standards across all public, auth, participant, and B2B Studio surfaces while preserving the 3 functional exam themes inside `/exam/[attemptId]`.

**Architecture:** Establish Wayfarer CSS tokens, `Gloock` + `Figtree` fonts, hairline 4-column grid utilities, and drawn SVG icon primitives in `src/app/globals.css` and `src/components/ui/`, then refactor layouts and pages top-down from shell (`SiteHeader`, `SiteFooter`) to marketing (`/`, `/katalog`, `/tes/[slug]`), app (`/login`, `/dashboard`, `/redeem`, `/leaderboard/[slug]`, `/results/[attemptId]`), and `/studio`.

**Tech Stack:** Next.js 15 App Router, React 19, Tailwind CSS v4, `next/font/google` (`Gloock`, `Figtree`, `Geist_Mono`), Sonner, Recharts.

**Spec:** `DESIGN.md`

---

### Task 1: Foundation — Fonts, Wayfarer Tokens, and Motion/Grid Utilities
- Modify `src/app/layout.tsx`: Load `Gloock` (weight 400), `Figtree` (400, 500, 600, 700), and `Geist_Mono`; set `<meta name="theme-color" content="#E9C9A6" />` via viewport/metadata; keep `Toaster`.
- Modify `src/app/globals.css`: Define Wayfarer palette tokens (`--bg-canvas: #F4EBDD`, `--bg-surface: #FFF4E6`, `--bg-night: #1D1814`, `--bg-photo-card: #2A231D`, `--text-primary: #1B1814`, `--text-secondary: #656058`, `--text-night: #FFF4E6`, `--text-night-variant: #C0B6AB`, `--accent: #A4461F`, `--accent-light: #E9A779`, `--hairline: rgba(27, 24, 20, 0.12)`, `--hairline-dark: rgba(255, 244, 230, 0.16)`, `--sunrise: #E9C9A6`, `--dusk: #2B2A4A`), typography classes (`.font-display`, `.font-sans`), `.wayfarer-star`, `.wayfarer-grid-layer`, `.focus-ring-wayfarer`, and `cubic-bezier(0.22, 1, 0.36, 1)` motion. Preserve `[data-exam-theme="formal"|"minimal"|"playful"]`.

### Task 2: UI Primitives & Drawn Line Icons
- Create `src/components/ui/WayfarerIcons.tsx`: Drawn 1.8px stroke SVG icons (`ArrowRightIcon`, `ArrowUpRightIcon`, `ArrowUpIcon`, `CheckIcon`, `CloseIcon`, `PlusIcon`, `MinusIcon`, `ChevronDownIcon`, `MenuIcon`, `FourPointStar`).
- Create `src/components/ui/SectionHead.tsx`: Reusable Wayfarer paper section header (`✦ 01 LABEL` in col 1, `headline-xl` Gloock in cols 2–3, soft-ink side note + `ArrowLink` in col 4).
- Modify `src/components/ui/button.tsx`: Pill buttons (`rounded-full`, `44px` height, `ink` primary / `cream` on-image / `outline` hairline / `ghost` / `destructive`, double focus ring).
- Modify `src/components/ui/badge.tsx`: Wayfarer chips & square/pill labels (no generic SaaS neon pills).
- Modify `src/components/ui/surface.tsx`: `Surface` (`rounded-[22px]` cream `#FFF4E6` on paper with hairline), `Input`/`Select`/`Textarea` with Wayfarer double focus ring and `input-row` pill option.

### Task 3: Layout Shell — `SiteHeader` & `SiteFooter`
- Modify `src/app/(marketing)/layout.tsx` and `src/app/(app)/layout.tsx`: Use `#F4EBDD` Paper canvas.
- Modify `src/components/layout/SiteHeader.tsx` (+ mobile menu client component): Three-part grid (Gloock wordmark left, center nav links with 6px underline offset and `aria-current="page"`, right action pill + mobile `< 1100px` frosted 44px menu button opening cream `22px` panel).
- Modify `src/components/layout/SiteFooter.tsx`: Wayfarer Night (`#1D1814`) footer with `dusk` (`#2B2A4A`) / `sunrise` editorial band, `bacaaa` display wordmark, mission + 3 link columns (`TERRACOTTA LIT` `#E9A779` heads, `#C0B6AB` links), and legal row with "Kembali ke atas" arrow link.

### Task 4: Marketing Pages (`/`, `/katalog`, `/tes/[slug]`)
- Modify `src/app/(marketing)/page.tsx`:
  - Hero: Full-bleed warm `sunrise` (`#E9C9A6`) / editorial photographic surface with radial scrim, one big Gloock headline, concise lede, single primary pill CTA + secondary arrow link, and bottom dark-glass fact band (`card-photo-band` 4-column hairline grid).
  - Section `✦ 01 DOMAIN`: 4-column hairline grid introducing CPNS CAT, Psikotes DISC/Kraepelin, and Asesmen Anak using `card-info` (`22px` cream cards).
  - Section `✦ 02 KATALOG PILIHAN`: Featured assessments in `card-photo` / editorial `22px` cards with tabular metadata and stretched link.
  - Section `✦ 03 ARSITEKTUR`: Concise Wayfarer list with terracotta checkmarks (`CheckIcon`) and arrow link to `/studio`.
- Modify `src/app/(marketing)/katalog/page.tsx`: Section head (`✦ 01 KATALOG ASESMEN`), category filter chips, 4-column hairline grid of assessments, and clean empty state.
- Modify `src/app/(marketing)/tes/[slug]/page.tsx`: Editorial hero/header, 4-column fact row, included-features list with drawn checkmarks, and sticky cream `card-panel` (`22px` radius) booking/start panel.

### Task 5: App, Auth, and Studio Pages
- Modify `src/app/(auth)/login/page.tsx` & `LoginFormClient`: Cream `22px` panel on Paper, pill `input-row` fields, `role="status"` inline errors, double focus ring.
- Modify `src/app/(app)/dashboard/page.tsx`, `src/app/(app)/redeem/page.tsx`, `src/app/(app)/leaderboard/[slug]/page.tsx`, `src/app/(app)/results/[attemptId]/page.tsx`, and `src/features/reporting/ResultViewClient.tsx`: Hairline-divided tables, Gloock `figure-lg`/`figure-md` stats with `tabular-nums`, cream `22px` cards, empty/loading/error states.
- Modify `src/app/(studio)/studio/page.tsx` & `src/features/studio/StudioWorkbenchClient.tsx`: Paper & Cream workspace with hairline tabs, clean form rows, and accessible focus states.

### Task 6: Exam Runner Polish & Final Verification
- Check `src/features/exam-runner/ExamRunnerClient.tsx`: Ensure `formal`, `minimal`, `playful` themes remain distinct and readable with `tabular-nums` and proper focus rings.
- Run `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, and inspect rendered pages via browser subagent.
