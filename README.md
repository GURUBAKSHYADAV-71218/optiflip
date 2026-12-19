# OptiFlip — See Beyond

**One World. Different Eyes.** A browser-based color-vision and animal-vision exploration platform. Everything runs locally in the browser; there is no backend, no account and no analytics.

It is an educational tool, not a medical device or a diagnosis.

## Run it

```bash
npm install
npm run dev          # local development
npm run check        # typecheck + unit tests + production build
npm run test:e2e     # Playwright (builds and serves the app itself)
./scripts/verify-local.sh   # all of the above, with PASS/FAIL per step
```

Node 18.18 or newer is required.

## Pages

Home · Explore (search) · Human Vision Lab · Animal Vision Lab · Live Lab · Image & Video Studio · Vision Quest · Accessibility · Palette Explorer · Colour & Contrast · Learn · Vision Passport · Performance Lab · About · Privacy & Camera · Help · Screening (Coming Soon).

## Science

- **Human color vision:** Machado, Oliveira & Fernandes (2009) severity tables, linearly interpolated; Rec. 709 luminance approximation for achromatopsia. Blue Cone Monochromacy is intentionally not offered (no documented method).
- **Animal vision:** a receptor-catch model using the Govardovskii et al. (2000) A1 template at cited peak wavelengths, projected onto a three-primary screen. Each animal has an evidence tier (A model-based, B conceptual, C profile only). Previews exist only where the data supports one. The constants of the template were taken from a secondary source and cross-checked, not re-read from the original paper. See `src/utils/visionModel.ts` and `src/data/animals.ts`.

## Privacy

Images, video and camera frames are processed on-device and never uploaded. The only storage is one `localStorage` key, `optiflip.passport.v1` (the Vision Passport), which you can export or clear on the Passport page. `vercel.json` sets a Content-Security-Policy with `connect-src 'self'` and `camera=(self)`.

## Images

No third-party photographs are bundled. The home hero reads `public/images/hero-tiger.jpg` when present; otherwise it shows an original illustration. See `public/images/README.md` for the licence note to keep.

## Status and verification

See `docs/METHODOLOGY.md`, `docs/SECURITY.md`, `docs/ATTRIBUTION.md` and `docs/RELEASE_AND_ROLLBACK.md` for method, data handling, licences and release steps, and `docs/REQUIREMENTS.md` for the requirement-by-requirement status and which level of verification each item has reached. Short version: the code was checked in a stand-in toolchain (stub typings, a test shim, an esbuild preview with a Tailwind 4 compile, headless Chromium). The real `npm install`, Vite build, Vitest, Tailwind 3.4 build and Playwright suite have **not** been run; follow `docs/LOCAL_VERIFICATION.md` (one command: `scripts/verify-local.sh`).

## Deployment and rollback

Nothing here deploys. When you are ready: push to a new branch, let Vercel create a preview deployment, check it, and only then promote. The previous production deployment stays available in Vercel's deployment list for instant rollback.

## Photographs

Run `npm run images` once (needs internet). It downloads openly licensed photographs of the animals and scenes from Wikimedia Commons into `public/images` and records every author and licence in `public/images/credits.json`. It never runs by itself, so nothing is downloaded unless you ask; run it only if you want the one missing gap (a second rat photo) filled and have checked the result. Without photos the app shows placeholders. See `public/images/README.md`.
