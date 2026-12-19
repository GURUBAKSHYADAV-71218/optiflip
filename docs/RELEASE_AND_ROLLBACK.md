# Release and rollback plan (nothing here has been done)

This is a checklist for you to follow after the real verification passes. No step has been run, and none will be run without your approval.

## Before anything is published
1. `./scripts/verify-local.sh` passes every step (see `docs/LOCAL_VERIFICATION.md`).
2. You have looked at every page on desktop and mobile and compared the home page to the tiger reference.
3. You have tested a real camera on a phone and a laptop.
4. The hero photograph is added with its licence recorded, or you accept the illustration.

## Git (safe path)
- Keep V1 untouched. Create the V2 work as a **new branch** (for example `v2-platform`), never on the production branch.
- Commit in small, reviewable pieces. Do not push until you say so.
- Do not commit `node_modules/`, `dist/`, `verify-output.txt` or `playwright-report/`.

## Vercel
1. Push the branch; Vercel creates a **preview deployment** with its own URL. Production does not change.
2. On the preview: open the browser console on every page and look for CSP errors; test camera, image upload, video upload and export.
3. Only after you approve: promote or merge to the production branch.

## Rollback
- In the Vercel dashboard, open the project's deployments list, pick the last good production deployment and use "Promote to Production" (instant rollback).
- Alternatively revert the merge commit in Git. The V1 deployment stays in the list until you delete it; do not delete it until V2 has been stable for a while.
