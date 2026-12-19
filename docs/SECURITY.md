# Security and data handling

## What the app does with data
- Images, video files and camera frames are processed in the browser. They are never uploaded.
- The only stored data is one `localStorage` key, `optiflip.passport.v1` (preferences including the theme and an optional display name, favourite animals, saved palettes, quest scores). It can be exported, imported, cleared or inspected on the Passport and Privacy pages.
- There is no account, backend, database, analytics, tracking or advertising. Source code contains no `fetch`, `XMLHttpRequest` or `sendBeacon` calls (checked by search).

## Browser protections (`vercel.json`)
- **Content-Security-Policy:** `default-src 'self'`; scripts only from the same origin; styles from the same origin plus inline styles (needed for dynamic widths); images and media from the same origin, `data:` and `blob:` (canvas snapshots, uploaded video); fonts from the same origin; `connect-src 'self'` so the page cannot send data to other sites; no plugins; no framing.
- **Permissions-Policy:** `camera=(self)` only.
- Also `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`.
- **Not yet tested on a deployment.** Check the browser console on a preview deployment for blocked resources.

## Handling of untrusted input
- Uploaded images and videos are validated by type and size (images 20 MB, videos 500 MB) and decoded by the browser.
- Passport import is parsed as JSON, validated against a schema and bounded (30 palettes, 24 colours each) before anything is stored. Import shows a summary and needs an explicit confirmation.
- The app does not use `eval` or `new Function`. `dangerouslySetInnerHTML` is used once, in `src/components/ui/Icon.tsx`, and only with fixed SVG path strings defined in that file, never with user input (checked by search; repeat the search after changes).
- Palette names are only placed in comments in exported CSS, with comment terminators removed.

## Camera
- Starts only after a click; never on page load. Tracks are stopped on Stop and when leaving the page.
- Camera access needs HTTPS (or localhost) and the user's permission.

## Reporting a problem
No security contact has been set up. Add one (for example a repository security policy) before publishing.
