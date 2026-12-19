# OptiFlip — central requirements checklist

Single source of truth for the Master Build Specification (sections referenced as §n). Only the integrator edits this file; page builders report evidence and the integrator records it.
Rule from §30: every item must end as **Verified**, **Blocked (with evidence)** or **Excluded (user-approved)**.

## Verification levels (what "verified" means here)
| Level | Meaning | Where it can happen |
|---|---|---|
| L0 | Not started | — |
| L1 | Written, not run | — |
| L2 | **Harness-verified**: strict type-check against *stub* React typings, tests run through a vitest-compatible shim, bundled with esbuild, styled by a Tailwind v4 compiler, exercised in headless Chromium. Useful, but NOT the real toolchain. | build sandbox |
| L3 | **Verified with the real toolchain**: `npm ci`, `npm run typecheck`, `npm test` (Vitest), `npm run build` (Vite), `npm run test:e2e` (Playwright) | the user's machine (npm registry is blocked in the build sandbox: policy 403) |
| L4 | Verified on a Vercel preview deployment | after user approval; not done |

Nothing below is "Verified" until L3 (L4 for deployment items). Today the highest reachable level in the build sandbox is L2.

## Environments
- **Project copy (shipped):** `optiflip/` — the V2 baseline extracted from `optiflip.zip` and modified. Not a git repo, not V1, never deployed.
- **Original ZIP:** `optiflip.zip`, SHA-256 `71fbe9ff494d0022891b12bb51e7b70de68f2cedabbd06897659e06719ee91a3`, unchanged.
- **Build harness (NOT shipped):** type stubs, a router shim, a vitest shim, esbuild preview build and a Tailwind v4 preview compile. Lives outside the project.
- **V1 source / repo / production deployment:** never accessed, never modified. No push, no deploy.

## Status
Legend: ⬜ not started · 🟨 in progress · 🟦 L2 harness-verified · ✅ L3 verified · ⛔ blocked · ➖ excluded (needs user approval)

### §3 Identity and design system
- 🟦 D1 Warm ivory/parchment default theme (tokens in `src/index.css`)
- 🟨 D2 Ivory sidebar with forest-green active pill, per the tiger reference (spec §3.1 says ivory, §26 says forest green; the reference image decides)
- 🟦 D3 Original eye logo, wordmark, "See Beyond", favicon
- 🟦 D4 Serif (Fraunces) + sans (Instrument Sans) pairing
- 🟦 D5 Reduced-motion support (global CSS)
- 🟦 D6 Mobile drawer navigation
- ⬜ D7 No fake UI: every control performs its action (audit at the end)
- ➖ D8 Optional dark theme (spec says "may"); not planned unless approved. No theme toggle is shown.

### §4 Architecture and navigation
- 🟦 A1 16 required nav items with working routes and active state
- 🟦 A2 Custom 404 with recovery links
- 🟦 A3 Old URLs redirect (`/simulator`→`/live`, `/scenes`, `/compare`→`/human-vision`)
- 🟦 A4 Every route is a real feature (no placeholder pages)

### §5 Homepage (tiger design)
- 🟨 H1 Sidebar: logo, 16 items, scenic panel, Quick Actions (Open Camera, Upload Image/Video, Take a Snapshot) that really act; permission explained before camera request
- ⛔ H2 Tiger **photograph** hero — no licensed photograph is available in the build sandbox. Built as a replaceable slot (`public/images/hero-tiger.jpg`); until supplied a clearly original fallback scene shows.
- 🟦 H3 "WELCOME TO OPTIFLIP" label, headline, supporting text, Start Exploring CTA, supporting message
- ➖ H4 "Watch Video" — only if a real video exists; none exists, so omitted
- 🟦 H5 Welcome/guest card that is truthful (no accounts; reflects real Passport contents)
- 🟦 H6 Global search box that really searches (§16)
- 🟦 H7 Five feature cards with real counts (8 human modes, 24 animals) and Coming Soon card
- 🟦 H8 Featured Animal Experiences: Tiger, Deer, Cat, Honeybee, Eagle, Mantis shrimp (name, sourced line, evidence tier, real link) + "View All Animals" + "+18 more" (24−6, derived)
- 🟦 H9 Quick Tools panel: Live Camera, Image Studio, Compare, Palette Explorer, Contrast Checker, Vision Quest
- 🟦 H10 Same Scene, Different Eyes: real processed-vs-original slider, selectable scenes, Try It Now
- 🟦 H11 Statistics strip derived from data (animals, human modes, accessibility tools, features)
- ⬜ H12 Side-by-side screenshot comparison against the reference (desktop + mobile)

### §6 Human Vision Lab
- 🟦 HV1 8 modes selectable · 🟦 HV2 severity slider where meaningful · 🟦 HV3 original/simulated state · 🟦 HV4 before/after slider
- 🟦 HV5 Reset · 🟦 HV6 presets (traffic, charts, maps, UI, everyday objects, color-coded info) · 🟦 HV7 mode explanations · 🟦 HV8 limitation notice
- 🟦 HV9 keyboard accessible · 🟦 HV10 responsive
- 🟦 HV11 Machado 2009 tables, interpolation, severity endpoints, tests (existing, preserved; 45 baseline tests)
- ➖ HV12 Blue Cone Monochromacy — no documented method found; intentionally not offered (documented)

### §7 Animal Vision Lab
- 🟦 AN1 24 distinct catalogue entries (data module + integrity tests)
- 🟦 AN2 Evidence tiers A/B/C defined and assigned from sourced data (7 Tier A, 7 Tier B+… see data) 
- 🟦 AN3 Receptor-catch model (Govardovskii A1 template + dichromat projection), tested
- 🟦 AN4 Catalogue page: search, filter by group/tier, profile pages
- 🟦 AN5 Profile contents: names, vision characteristics, tier, sources, limitations, related species, image slot
- 🟦 AN6 Simulation action offered only where a model/preview exists (dog, horse, cat, honeybee)
- 🟦 AN7 Spectral-sensitivity chart and receptor-catch explorer from sourced peaks
- 🟦 AN8 Tier C entries show no simulation and explain why
- ⛔ AN9 Spec lists lion, goat, fly, pit viper: no sources were verified for them in this build; catalogue uses 24 entries that were researched (listed gaps documented)
- 🟦 AN10 Favourite animals saved to Passport

### §8 Live Lab
- 🟦 L1 explicit start + explanation · 🟦 L2 denied/no camera/unsupported states · 🟦 L3 start/stop · 🟦 L4 mode + severity · 🟦 L5 original/processed views
- 🟦 L6 snapshot · 🟦 L7 camera status · 🟦 L8 tracks stopped on stop/unmount · 🟦 L9 no per-frame React renders · 🟦 L10 measured stats only
- 🟦 L11 Quick Action snapshot wired

### §9 Image & Video Studio
- 🟦 S1 image upload PNG/JPEG + validation + limits · 🟦 S2 original/processed preview + slider · 🟦 S3 mode/severity · 🟦 S4 reset · 🟦 S5 download · 🟦 S6 error messages
- 🟦 S7 video selection + validation · 🟦 S8 playback with simulation · 🟦 S9 export only where reliable (feature-detected WebM recording)

### §10–§14 Comparison, Accessibility, Palette, Contrast, Scenes
- 🟦 C1 multi-mode comparison grid on the same source · 🟦 C2 slider · 🟦 C3 scene selection · 🟦 C4 model-based vs conceptual labelling
- 🟦 AC1 WCAG ratio, thresholds, pass/fail, suggestions, swatches, copy, validation · 🟦 AC2 image analysis (palette → confusable pairs)
- 🟦 P1 palette extraction · 🟦 P2 HEX/RGB · 🟦 P3 copy/export · 🟦 P4 variations (complementary/analogous) · 🟦 P5 save locally · 🟦 P6 empty state
- 🟦 CC1 colour compare · 🟦 CC2 ΔE76 documented · 🟦 CC3 modes' effect on colour relations · 🟦 CC4 distinct from Accessibility
- 🟦 SC1 12 scenes: real photographs for traffic, everyday (fruit), flowers, landscape and savanna (supplied by the project owner); chart, map, UI, text, shapes, status and hues stay generated test patterns on purpose. A wildlife photo scene is waiting for a real parrot (or similar) photograph

### §15–§21 Education and personal tools
- 🟦 Q1 Vision Quest ≥4 computed quests, progress, completion, replay · 🟦 Q2 results saved locally
- 🟦 E1 Explore page + global search across animals/modes/tools/scenes/articles/help · 🟦 E2 empty and no-results states
- 🟦 LR1 Learn articles on all §17 topics · 🟦 LR2 Evidence & Science with verified sources only · 🟦 LR3 four evidence classes distinguished
- 🟦 PP1 Passport storage, validation, versioned export/import (logic + tests) · 🟦 PP2 Passport page: export/import/clear/remove
- 🟦 PF1 Performance Lab: measured only, rerunnable · 🟦 PV1 Privacy & Camera page matching code
- 🟦 AB1 About · 🟦 HP1 Help (all §21 topics) · 🟦 CS1 Coming Soon screening (no diagnostic claim) · 🟦 ER1 Error boundary

### Study & Learn (added requirement)
- 🟦 SL1 Central study content (7-part structure) · 🟦 SL2 Study panel on modes, animals, contrast, accessibility, palette, performance, live, studio, quest · 🟦 SL3 Links to Learn, glossary and sources · 🟦 SL4 Per-answer Study links in Quest feedback · 🟦 SL5 Learn-to-lab links · 🟦 SL6 Dedicated study pages: hub, 7 human types, 24 animals, 7 tools (`/learn/study/...`) with self-check

### §22–§25 Quality
- 🟦 Q-SCI Unit tests for model, contrast helpers, palette extraction, passport (77 passing in the shim runner)
- ⬜ Q-A11Y Keyboard/focus/labels/aria review of every page; automated scan cannot be claimed as compliance
- 🟨 Q-SEC CSP + security headers in `vercel.json` that do not break camera/fonts/blob media
- 🟨 Q-E2E Playwright specs written (e2e/), NOT executed anywhere yet · ⛔ Q-L3 real `npm ci/test/build/test:e2e` — blocked here (registry policy 403); one-script local verification provided
- ⬜ Q-COMP Component tests (Testing Library) — not planned unless approved (needs jsdom + packages that cannot be installed here); covered by e2e

### §26–§29 Release
- ⬜ R1 Design acceptance checklist against reference · 🟦 R2 README/run/verify instructions · 🟦 R3 rollback procedure
- ➖ R4 Git branch, Vercel preview, production switch — not performed; V1 repo/project details were never provided. Needs user approval and details.


## Notes on the status above
- 🟦 means built and exercised in the stand-in toolchain only (L2). Nothing is ✅ yet: the real install, Vite build, Vitest run, Tailwind 3.4 compile and Playwright suite have not been run (registry blocked in the build sandbox). Run `scripts/verify-local.sh`.
- 🟨 Q-SEC: a Content-Security-Policy is in `vercel.json` but has never been tested on a real deployment; check the browser console on a preview deployment for CSP violations (camera, fonts, blob media).
- 🟨 Q-E2E: `e2e/*.spec.ts` are unexecuted; selectors may need small fixes on first run.
- ⬜ H12/R1: the design was compared visually against the reference during the build (ivory sidebar, hero, feature cards, animals, tools, slider, stats). A pixel-level side-by-side review needs the real hero photograph, which is not supplied (see H2).
- ⬜ D7/Q-A11Y: a final manual pass (every control, keyboard, screen reader) still belongs to the human tester; automated checks were not run.
- ⛔ H2 tiger photograph: supply `public/images/hero-tiger.jpg`.
- ➖ Items needing your decision: Watch Video (omitted), dark theme (not built), V1/GitHub/Vercel steps (not performed).

## P1 items (built after approval; unverified with the real toolchain)
- 🟦 P1-1 MODEL_VERSION and model changelog (`src/data/modelVersion.ts`, shown on the Evidence & Science article)
- 🟦 P1-2 CSS-variable palette export (`paletteToCssVariables`, Palette page)
- 🟦 P1-3 Local Accessibility image report: copy and JSON (`src/utils/imageReport.ts`; the colour-pair report already existed)
- 🟦 P1-4 Human-versus-animal comparison on the Animal Vision Lab (only animals with a cited preview)
- 🟦 P1-5 Quest answer-level Study links
- 🟦 P1-6 Learn article links back to labs
- ⬜ P1-7 Component, visual-regression and automated accessibility tests: not started. They need the real toolchain and extra dev dependencies; add after the first real run is stable.
- ⬜ Deferred by decision: Brettel/Viénot (P2), Workers/OffscreenCanvas (P2), PWA (P2), GPU (P3), URL reports (P3, needs a backend), translations (P2).

## Animal "how it sees" views (Dec 19)
Every animal page now has a "How it sees" section using the owner's photographs: own two-cone model (dog, horse, cat, honeybee), labelled stand-in (tiger, bumblebee, deer, cattle, rabbit, squirrel, rat, eagle), or one grey image per sourced receptor class (human, mouse, mantis shrimp, goldfish, zebrafish, pigeon, chicken, owl). Butterfly, dragonfly, jumping spider and shark/octopus show an honest "no view" note because no sourced data can be drawn. Status: implemented, verified in the stand-in harness only. Still open: Live Lab and Studio animal picker.
