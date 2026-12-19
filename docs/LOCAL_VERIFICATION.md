# Local verification: exact steps and expected results

Purpose: run the **real** toolchain once and record what happens. Nothing has been verified with it yet. Do not treat any result below as achieved until your own run shows it.

Time needed: about 5 to 10 minutes (the first install and browser download are the slow parts). It needs internet access to the npm registry. It does not deploy, push or commit anything.

## 1. Before you start
- Install **Node.js 20 or 22 (LTS)** from nodejs.org if `node -v` shows anything below 18.18.
- Unzip `optiflip-v2-platform.zip` into a **new, empty folder** (not your V1 folder).
- Open a terminal in that folder (the one that contains `package.json`).

## 2. Run everything (one command)

**macOS, Linux, or Windows with Git Bash / WSL**
```bash
./scripts/verify-local.sh
```
If it says "permission denied", run `bash scripts/verify-local.sh`.

**Windows PowerShell (no bash)**: run the steps by hand, one at a time, and copy the output of each:
```powershell
node -v; npm -v
npm install
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The script prints a summary at the end and saves everything to `verify-output.txt`.

## 3. Expected results (what "good" looks like)
| Step | Command | Expected |
|---|---|---|
| 1 | `npm install` | Finishes without `ERR!`. Creates `node_modules/` and `package-lock.json`. Warnings about deprecated packages are normal |
| 2 | `npm run typecheck` | No output, exit code 0 |
| 3 | `npm test` | Vitest reports **29 test files** and about **175 tests**, all passed. A slightly different count is not a failure by itself; a failed test is |
| 4 | `npm run build` | `tsc` passes, then Vite prints `✓ built in …s` and writes `dist/`. A chunk-size warning is acceptable |
| 5 | Tailwind check | Prints `tailwindcss version: 3.4.x` and `found custom colour utilities` |
| 6 | `npx playwright install chromium` | Downloads a browser, exit code 0 |
| 7 | `npm run test:e2e` | Playwright reports about **76 tests** (39 desktop, 37 mobile); a few desktop-only tests show as "skipped" on mobile, and none may fail |

The final lines of the script should read `All 7 steps passed.`

## 4. What to send back
Send me the file **`verify-output.txt`** (in the project folder), or paste its last 80 lines, even if everything passed. If you only have a few minutes, the "SUMMARY" block at the end plus the output of any failed step is enough.

## 5. Things that may go wrong, and what they mean
- **Step 2 or 4 fails with TypeScript errors:** expected possibility. This is the first time the code meets the real React and Router type definitions. Send the full error list; I will fix the causes, not loosen the settings.
- **Step 3 fails:** a real test failure or an environment difference (the tests run in plain Node). Send the failure text.
- **Step 7 fails on one or two tests:** the Playwright specs have never run in the real runner. I checked their selectors against a stand-in browser run (all passed there), but the real runner can still differ. Send the report; the HTML report is in `playwright-report/`.
- **The camera test fails:** the desktop project uses Chromium's fake camera. This does not test a real webcam.
- **`npm install` is slow or fails:** check your connection or retry. Do not run `npm audit fix --force`.

## 6. Not covered by this script (still manual)
- Opening `npm run dev` and looking at the pages on your own screen against the tiger reference.
- A real webcam on a phone and a laptop, in at least Chrome and Safari.
- Keyboard-only and screen-reader checks.
- A Vercel preview deployment (needs your approval) and a console check for CSP errors.

## 7. After this
Send the output back. I will fix the failures one by one with regression tests, update `docs/REQUIREMENTS.md`, and only then start the approved P1 items.
