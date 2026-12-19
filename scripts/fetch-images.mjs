#!/usr/bin/env node
/**
 * Downloads openly licensed photographs from Wikipedia / Wikimedia Commons into public/images
 * and writes public/images/credits.json (author, licence, source page for every file).
 *
 *   npm run images              fetch anything that is missing
 *   npm run images -- --force   re-fetch everything
 *   npm run images -- --only=tiger,deer
 *
 * Only these licences are accepted: CC0, public domain, CC BY, CC BY-SA. Everything else is skipped.
 * It runs automatically before `npm run dev` and `npm run build` (with --soft: it never fails the command,
 * and it does nothing when you are offline or the files already exist). The app still works without the photos.
 * This script only runs on your computer when you start it; the website itself never contacts any other server.
 */
import { mkdir, readFile, writeFile, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(root, 'public', 'images');
const WIKI = process.env.OPTIFLIP_WIKIPEDIA_API || 'https://en.wikipedia.org/w/api.php';
const COMMONS = process.env.OPTIFLIP_COMMONS_API || 'https://commons.wikimedia.org/w/api.php';
const UA = 'OptiFlip-image-fetch/1.0 (educational colour-vision project; local use)';

const args = process.argv.slice(2);
const force = args.includes('--force');
const soft = args.includes('--soft');
const only = (args.find((a) => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);

const manifest = JSON.parse(await readFile(join(root, 'src', 'data', 'imageManifest.json'), 'utf8'));
const creditsPath = join(OUT, 'credits.json');
let credits = {};
try { credits = JSON.parse(await readFile(creditsPath, 'utf8')); } catch { /* first run */ }

const exists = (p) => access(p).then(() => true, () => false);
const strip = (html = '') => String(html).replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/\s+/g, ' ').trim();
export const licenceOk = (short = '') => /^(CC0|CC[ -]BY|Public domain|PD\b|PDM)/i.test(short.trim()) && !/\b(NC|ND)\b/i.test(short) && !/fair use/i.test(short);

async function getJson(base, params, tries = 3) {
  const url = `${base}?${new URLSearchParams({ format: 'json', origin: '*', ...params })}`;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(25000) });
      if (res.status === 429) { await new Promise((r) => setTimeout(r, 2500 * (i + 1))); continue; }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (e) {
      if (i === tries - 1) throw e;
      await new Promise((r) => setTimeout(r, 1200));
    }
  }
}

const INFO = { prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata' };

function candidateFrom(page, width) {
  const ii = page.imageinfo?.[0];
  if (!ii) return null;
  const meta = ii.extmetadata || {};
  const licence = meta.LicenseShortName?.value || '';
  if (ii.mime !== 'image/jpeg' || !licenceOk(licence)) return null;
  return {
    title: page.title,
    width: ii.width,
    height: ii.height,
    url: ii.thumburl || ii.url,
    page: ii.descriptionurl,
    author: strip(meta.Artist?.value) || 'Unknown author',
    licence,
    licenceUrl: meta.LicenseUrl?.value || '',
  };
}

/** The English Wikipedia lead image of an article, looked up on Commons for its licence. */
async function fromWikipedia(article, width, used) {
  const w = await getJson(WIKI, { action: 'query', prop: 'pageimages', piprop: 'name', redirects: '1', titles: article });
  const page = Object.values(w.query?.pages || {})[0];
  if (!page?.pageimage) return null;
  const c = await getJson(COMMONS, { action: 'query', titles: `File:${page.pageimage}`, iiurlwidth: String(width), ...INFO });
  const cand = candidateFrom(Object.values(c.query?.pages || {})[0] || {}, width);
  return cand && !used.has(cand.title) && cand.width >= 700 ? cand : null;
}

/** The best licensed, large JPEG from a Commons search. */
async function fromSearch(q, width, used, landscape) {
  const c = await getJson(COMMONS, {
    action: 'query', generator: 'search', gsrnamespace: '6', gsrlimit: '25', gsrsearch: `${q} filetype:bitmap`, iiurlwidth: String(width), ...INFO,
  });
  const pages = Object.values(c.query?.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0));
  for (const p of pages) {
    const cand = candidateFrom(p, width);
    if (!cand || used.has(cand.title) || cand.width < 1000) continue;
    if (landscape && cand.width < cand.height * 1.2) continue;
    return cand;
  }
  return null;
}

async function download(url, file) {
  const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(60000) });
  if (!res.ok) throw new Error(`download HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 5000) throw new Error('file too small');
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, buf);
  return buf.length;
}

const jobs = [];
for (const [id, a] of Object.entries(manifest.animals)) {
  a.photos.forEach((spec, i) => jobs.push({ key: `animals/${id}-${i + 1}.jpg`, id, spec, width: 1200, landscape: false }));
}
for (const [id, s] of Object.entries(manifest.scenes)) jobs.push({ key: `scenes/${id}.jpg`, id, spec: { q: s.q }, width: 1600, landscape: true });

const todo = jobs.filter((j) => (!only.length || only.includes(j.id)));
const used = new Set(Object.values(credits).map((c) => c.title));
let done = 0, skipped = 0, failed = [];

try {
  await getJson(COMMONS, { action: 'query', meta: 'siteinfo' }, 1);
} catch {
  console.log(soft ? '[images] Offline or Wikimedia unreachable: skipping photo download. Run "npm run images" when online.' : '[images] Cannot reach Wikimedia Commons. Check your internet connection and try again.');
  process.exit(soft ? 0 : 1);
}

for (const job of todo) {
  const file = join(OUT, job.key);
  if (!force && (await exists(file))) { skipped++; continue; }
  try {
    let cand = job.spec.wiki ? await fromWikipedia(job.spec.wiki, job.width, used) : null;
    if (!cand && (job.spec.q || job.spec.wiki)) cand = await fromSearch(job.spec.q || job.spec.wiki, job.width, used, job.landscape);
    if (!cand) throw new Error('no suitably licensed photo found');
    await download(cand.url, file);
    used.add(cand.title);
    credits[job.key] = { title: cand.title, author: cand.author, licence: cand.licence, licenceUrl: cand.licenceUrl, source: cand.page };
    done++;
    console.log(`[images] ${job.key}  <- ${cand.title} (${cand.licence})`);
    await writeFile(creditsPath, JSON.stringify(credits, null, 1));
  } catch (e) {
    failed.push(`${job.key}: ${e.message}`);
  }
}
await mkdir(OUT, { recursive: true });
await writeFile(creditsPath, JSON.stringify(credits, null, 1));
console.log(`[images] downloaded ${done}, already present ${skipped}, failed ${failed.length}.`);
for (const f of failed) console.log('  - ' + f);
process.exit(failed.length && !soft ? 1 : 0);
