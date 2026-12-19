# Photographs

OptiFlip does not ship with third-party photographs. Run this once on a computer with internet:

```
npm run images
```

(It also runs automatically, without failing anything, before `npm run dev` and `npm run build`.)

The script `scripts/fetch-images.mjs` reads `src/data/imageManifest.json`, finds an openly licensed photograph for each animal (two each) and each scene from English Wikipedia and Wikimedia Commons, accepts only CC0, public-domain, CC BY and CC BY-SA files, saves them here under `animals/` and `scenes/`, and writes `credits.json` (author, licence, source page). The app shows those credits under every photograph.

If a photograph is missing, the page shows a plain placeholder instead of breaking. To use your own photograph, save it with the same file name (for example `scenes/hero-tiger.jpg`) and add its credit to `credits.json`.

Only the script, running on your computer, contacts Wikimedia. The website itself never contacts any other server.

## Photographs supplied by the project owner

Most files in `animals/` and `scenes/` were supplied by the project owner (see `credits.json`). `npm run images` never overwrites a file that already exists, so supplied photographs are kept and it only fills the gaps.
