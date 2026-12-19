# OptiFlip V2: audit, roadmap classification and release readiness

Date of audit: 16 Dec 2026. Scope: the V2 project copy only (`optiflip/`). V1 and production were not accessed.

## 0. Evidence levels used in this report
- **Harness:** stub React typings, a test-runner shim, an esbuild preview build with a Tailwind 4 compile, headless Chromium. Useful, but not the real toolchain.
- **Real toolchain** (TypeScript 5.6 with real React types, Vitest, Vite, Tailwind 3.4, Playwright): **not run** (npm registry blocked in the build sandbox).
- **Manual accessibility, real devices and cameras:** not done.

Nothing in this report is "verified" in the real sense. Run `scripts/verify-local.sh`.

## 1. Phase A: findings

### 1.1 Checked and found correct (harness evidence)
| Area | What was checked | Result |
|---|---|---|
| Routes | 20 routes and redirects loaded in headless Chromium at 1440 and 390 px | No console errors, no horizontal overflow |
| Internal links | Every `to=` and `navigate()` target compared with the route table | All resolve |
| Controls | A click-sweep of every enabled button on 20 pages | No dead controls. 17 "no visible effect" results were all already-selected state buttons, file pickers (open an OS dialog) or a refresh that re-reads unchanged storage. See the open item for Fullscreen |
| Human matrices | Severity-1.0 protan, deutan and tritan rows compared with the published Machado et al. (2009) values | Match |
| WCAG maths | Luminance weights, `(L1+0.05)/(L2+0.05)`, ratio floored not rounded, 0.04045 threshold | Correct; thresholds documented |
| Tests | 156 tests across 23 files, including known-answer tests for contrast, palettes, passport import, quest answers | Pass in the shim runner |
| Network | No `fetch`, `XMLHttpRequest`, `sendBeacon`, analytics in source; CSP `connect-src 'self'` | Matches Privacy page claims |

### 1.2 Defects and gaps found
| # | Severity | Finding | Status |
|---|---|---|---|
| 1 | P0 (requirement) | No contextual learning: feature pages did not link to Learn, the glossary or sources | **Fixed** (section 2) |
| 2 | P0 | The real toolchain has never run; no lockfile; stub-typed type-check can miss real React type errors | Open: needs your machine |
| 3 | P0 | Vitest picked up `e2e/` specs by default | **Fixed** (`test.include` in `vite.config.ts`) |
| 4 | P1 | Duplicate colour-linearisation code in `CatchExplorer` | **Fixed** (reuses `channelToLinear`) |
| 5 | P1 | `Delta E` and `Evidence tier` were not in the glossary though used in the UI | **Fixed** (terms added) |
| 6 | P1 | Tests used to import a component file for a data constant (`TIER_INFO`), which breaks pure-data tests | **Fixed** (moved to `src/data/tiers.ts`) |
| 7 | P1 | Duplicate React key warning in the new study panel | **Fixed** |
| 8 | P1 | The Studio simulate tab loses its uploaded image when switching tabs | Open |
| 9 | P1 | Learn articles do not yet link back to the lab they describe | **Fixed** (P1-6, unverified with real toolchain) |
| 10 | P2 | Fullscreen button click timed out in headless Chromium with the camera idle | Open: needs a headed test |
| 11 | P2 | `useSimulation` re-render behaviour and camera lifecycle checked only with a fake device | Open: real device test |
| 12 | P2 | Animal tiles use icons, not photographs; hero photo missing | Open (needs licensed images) |
| 13 | P2 | Wide two-column layouts not seen under Tailwind 3.4 | Open |
| 14 | P2 | No Testing Library component tests; Playwright specs never executed | Open |
| 15 | P3 | Stavenga 2010 citation lacks volume and pages | Open: needs your confirmation |

### 1.3 Duplication check
The only duplicated calculation found was the sRGB linearisation helper (item 4). `contrastRatio`, `deltaE76` and the simulation pipeline each have one implementation that every page imports.

### 1.4 Misleading-claim check
No "diagnosis", "accurate" or fake-metric wording found outside disclaimers. Counts on the home page come from data. Frame-rate text on the Performance Lab is labelled an upper bound for the transform only. The Fullscreen and real-camera behaviour are the only claims I could not exercise.

## 2. Phase C: Contextual Study & Learn System (implemented)
- **One content module:** `src/data/study.ts` defines the seven-part structure (what, how, why, examples, technical, limits, references). Mode and animal topics are generated from the existing mode and animal data, so nothing is copied. Seven hand-written topics cover Colour & Contrast, Accessibility, Palette, Performance, Live Lab, Studio and Vision Quest.
- **One panel:** `src/components/study/StudyPanel.tsx` renders a disclosure ("Study this") with all seven parts, glossary definitions, links to Learn articles and de-duplicated sources taken from those articles and from the animal data.
- **Where it appears:** Human Vision (per selected mode), every Animal profile (including Tier C), Colour & Contrast, Accessibility, Palette, Performance, Live Lab, Studio and Vision Quest.
- **Tests:** every topic has all seven parts, links only to existing articles and glossary terms, has unique ids and at least one source; contrast examples are checked against the real maths.
- **Not done yet:** per-answer links from Vision Quest feedback, and links from Learn articles back to labs (items 9).

## 3. Roadmap classification
| Idea | Class | Reasoning |
|---|---|---|
| Real install, typecheck, Vitest, Vite build, Playwright | **P0** | Release gate |
| Fix whatever the real toolchain finds; commit lockfile | **P0** | Release gate |
| Machado validation and source transparency | **P0/P1** | Tests already compare severity-1.0 matrices. Extend to intermediate severities and show the source on each mode (the study panel does this) |
| Scientific sources panel | **P1** | Done through the study panel |
| Versioned model data | **P1** | A `MODEL_VERSION` constant and a changelog entry on Learn; very low risk |
| Brettel/Viénot as an additional method | **P2** | The method is published and the cited papers are already referenced, but it needs a second matrix path, a toggle and new tests. Implement only if the equations can be checked against the source, not recalled |
| Accessible palette exports (CSS variables, JSON) | **P1** | JSON and PNG exist. CSS variables is a small, safe addition |
| Shareable local reports | **P1** | JSON and PNG reports exist for Compare. Extend to Accessibility; local only |
| Human and animal side by side | **P1** | Reuses existing canvases and matrices; useful and coherent with the tagline |
| Scene links with state in the URL | **P1** | Query params already used for tab and scene; small |
| Onboarding | **P2** | Nice to have; low risk |
| URL or screenshot accessibility reports | **P3** | A URL fetch needs a backend or CORS proxy, which is excluded by your rules. Screenshot upload is already covered by Studio and the image tab |
| Chart accessibility analysis | **P2** | Mostly covered by the image tab. Real chart parsing is complex |
| Web Workers and OffscreenCanvas | **P2** | Only if a measured freeze is seen on a real device; needs a main-thread fallback |
| GPU (WebGL) acceleration | **P3** | Risk of colour-pipeline differences from the CPU path; defer until performance data shows a need |
| PWA and offline | **P2** | Moderate complexity and cache-invalidation risk; defer |
| Component tests, visual regression, axe automation | **P1** | Dev-only dependencies; no runtime risk, but need the real toolchain to run |
| Hindi and other languages | **P2** | Needs a translation review for scientific terms; a string-extraction refactor first |
| Licensing, attribution, methodology, security docs | **P1** | Documents only |

Deferred with documented trade-off: URL reports (needs a backend, violates the no-backend rule), GPU path (reliability risk), PWA and workers (infrastructure with no measured benefit yet).

## 4. Release readiness (honest status)
| Gate | Status |
|---|---|
| Real TypeScript check | Not run |
| Real Vitest | Not run |
| Real Vite build | Not run |
| Real Playwright | Not run (specs unexecuted) |
| Manual accessibility pass | Not done |
| Real camera and device tests | Not done |
| Vercel preview and CSP check | Not done |
| Final comparison with the tiger reference | Partial: ivory shell matches in structure; hero photograph missing |
| Deployment | Not performed; V1 untouched |

## 5. Proposed sequence from here
1. **You run** `scripts/verify-local.sh`; I fix everything it reports.
2. I add the small P1 items: MODEL_VERSION and changelog, CSS-variable export, Accessibility report export, human-versus-animal comparison, Quest links to Study, and Learn-to-lab links.
3. Component tests, visual regression and axe checks (dev-only).
4. Preview deployment, manual accessibility pass and real-device camera test (needs your approval for any deployment).
5. Reassess Brettel/Viénot, Workers and PWA with real performance data.
