#!/usr/bin/env bash
# Runs the real toolchain, one step at a time, and records what actually happened.
# Needs: Node 18.18+ (20 or 22 recommended), npm, and access to the npm registry.
# It does not deploy, push, commit or change any file outside this project folder.
# Output is also saved to verify-output.txt: send that file back for fixes.
set -u
cd "$(dirname "$0")/.."
LOG="verify-output.txt"
: > "$LOG"
exec > >(tee -a "$LOG") 2>&1

declare -a NAMES RESULTS
run_step() {
  local name="$1"; shift
  printf '\n==================== %s ====================\n$ %s\n' "$name" "$*"
  "$@"
  local code=$?
  NAMES+=("$name")
  if [ $code -eq 0 ]; then RESULTS+=("PASS"); else RESULTS+=("FAIL (exit $code)"); fi
}

check_css() {
  # Confirms Tailwind 3.x generated the project's custom colour utilities in the production CSS.
  local ver; ver=$(node -p "require('tailwindcss/package.json').version")
  echo "tailwindcss version: $ver"
  case "$ver" in 3.4.*) ;; *) echo "expected Tailwind 3.4.x"; return 1;; esac
  local css; css=$(ls dist/assets/*.css 2>/dev/null | head -1)
  [ -n "$css" ] || { echo "no CSS file in dist/assets"; return 1; }
  for cls in bg-parchment text-forest bg-sage border-line; do
    grep -q "\.${cls}" "$css" || { echo "missing .$cls in $css"; return 1; }
  done
  echo "found custom colour utilities in $css"
}

echo "Date:    $(date)"
echo "Node:    $(node -v)    npm: $(npm -v)    OS: $(uname -s 2>/dev/null || echo unknown)"
node -e 'const [a,b]=process.versions.node.split(".").map(Number); if (a<18||(a===18&&b<18)) { console.log("Node is too old: need 18.18 or newer"); process.exit(1); }' || exit 1

run_step "1 install dependencies"     npm install
run_step "2 typescript check"         npm run typecheck
run_step "3 unit tests (vitest)"      npm test
run_step "4 production build (vite)"  npm run build
run_step "5 tailwind 3.4 output"      check_css
run_step "6 install browser"          npx playwright install chromium
run_step "7 end-to-end (playwright)"  npm run test:e2e

printf '\n==================== SUMMARY ====================\n'
fail=0
for i in "${!NAMES[@]}"; do
  printf '%-34s %s\n' "${NAMES[$i]}" "${RESULTS[$i]}"
  [ "${RESULTS[$i]}" = "PASS" ] || fail=1
done
echo
if [ $fail -eq 0 ]; then echo "All 7 steps passed."; else echo "Some steps failed. Send the file verify-output.txt back."; fi
exit $fail
