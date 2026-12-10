// 후보 목록 만들기 (AI 0). 출처별로 템플릿 이름과 열 주소를 모아 data/candidates.json에 합친다.
// 사용: node scripts/collect.mjs [html5up|startbootstrap|htmldesign|all] [--limit 숫자]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = resolve(import.meta.dirname, '..');
const OUT = join(ROOT, 'data/candidates.json');
const RAW = join(ROOT, 'workspace/raw');
const UA = 'CanAG-research/0.1 (template structure study; contact via github.com/shingum08/CanAG)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sources = JSON.parse(readFileSync(join(ROOT, 'sources/sources.json'), 'utf8')).sources;
const src = (id) => sources.find((s) => s.id === id);

async function get(url) {
  const res = await fetch(url, { headers: { 'user-agent': UA } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
}

function card(sourceId, name, url, extra = {}) {
  const s = src(sourceId);
  return { id: `${sourceId}-${name}`, source: sourceId, name, url, license: s.license, license_url: s.license_url, attribution: s.attribution, kind: 'home', ...extra };
}

// ---------- HTML5 UP ----------
async function html5up() {
  const html = await get('https://html5up.net/');
  const skip = new Set(['license', '']);
  const names = [...new Set([...html.matchAll(/href="\/([a-z0-9-]+)"/g)].map((m) => m[1]))].filter((n) => !skip.has(n));
  return names.map((n) => card('html5up', n, `https://html5up.net/uploads/demos/${n}/`, { page: `https://html5up.net/${n}` }));
}

// ---------- Start Bootstrap (GitHub에서 받기) ----------
// 2026-12-10에 git ls-remote로 있는 것을 확인한 무료 테마 이름
const SB = ['agency', 'freelancer', 'creative', 'grayscale', 'new-age', 'clean-blog', 'landing-page', 'resume', 'stylish-portfolio',
  'one-page-wonder', 'business-casual', 'business-frontpage', 'modern-business', 'small-business', 'coming-soon', 'scrolling-nav', 'bare',
  'blog-home', 'blog-post', 'shop-homepage', 'shop-item', 'portfolio-item', 'heroic-features', 'the-big-picture', 'full-width-pics',
  'logo-nav', 'simple-sidebar', 'sb-admin', 'sb-admin-2', 'personal',
  '1-col-portfolio', '2-col-portfolio', '3-col-portfolio', '4-col-portfolio', 'round-about', 'half-slider', 'full-slider', 'thumbnail-gallery'];
const SB_APP = new Set(['sb-admin', 'sb-admin-2', 'simple-sidebar']);

async function startbootstrap() {
  const dir = join(RAW, 'startbootstrap');
  mkdirSync(dir, { recursive: true });
  const out = [];
  for (const n of SB) {
    const repo = `https://github.com/StartBootstrap/startbootstrap-${n}`;
    const local = join(dir, n);
    if (!existsSync(local)) {
      try { execFileSync('git', ['clone', '-q', '--depth', '1', repo, local], { stdio: 'ignore' }); }
      catch { console.warn('받기 실패', n); continue; }
    }
    const entry = [join(local, 'dist/index.html'), join(local, 'index.html')].find(existsSync);
    if (!entry) { console.warn('index.html 없음', n); continue; }
    const lic = existsSync(join(local, 'LICENSE')) ? readFileSync(join(local, 'LICENSE'), 'utf8').split('\n')[0].trim() : '';
    if (!/MIT/.test(lic)) { console.warn('MIT 아님 → 제외', n, lic); continue; }
    out.push(card('startbootstrap', n, pathToFileURL(entry).href, {
      page: repo, kind: SB_APP.has(n) ? 'app' : 'home', local: true,
      license_url: `${repo}/blob/HEAD/LICENSE`,
    }));
  }
  return out;
}

// ---------- html.design ----------
async function htmldesign(limit = 2000) {
  const slugs = new Set();
  for (let p = 1; p <= 60 && slugs.size < limit; p++) {
    let html;
    try { html = await get(`https://html.design/templates/?page=${p}`); } catch (e) { console.warn(e.message); break; }
    const before = slugs.size;
    for (const m of html.matchAll(/html\.design\/download\/([a-z0-9-]+)\//g)) slugs.add(m[1]);
    if (slugs.size === before) break; // 새 것이 없으면 끝
    await sleep(400);
  }
  const out = [];
  const known = new Set(existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')).filter((c) => c.source === 'htmldesign').map((c) => c.slug) : []);
  for (const slug of [...slugs].slice(0, limit)) {
    if (/psd/.test(slug)) continue; // 포토샵 파일만 있는 것은 미리보기가 없다
    if (known.has(slug)) continue; // 이미 받은 것
    try {
      const html = await get(`https://html.design/download/${slug}/`);
      const theme = html.match(/preview\/\?theme=([a-z0-9-_]+)/i)?.[1];
      if (!theme) { console.warn('미리보기 없음', slug); continue; }
      const cats = [...new Set([...html.matchAll(/html\.design\/(?:templates|category)\/([a-z0-9-]+)\/?"/g)].map((m) => m[1]))];
      const nextjs = /nextjs|react|vue|angular/.test(slug);
      out.push(card('htmldesign', theme, `https://download.html.design/demo/${theme}/index.html`, {
        page: `https://html.design/download/${slug}/`, slug, categories: cats.slice(0, 6),
        kind: /admin|dashboard/.test(slug) ? 'app' : 'home', framework: nextjs ? 'js-app' : 'html',
      }));
    } catch (e) { console.warn(e.message); }
    await sleep(300);
  }
  return out;
}

// ---------- 합치기 ----------
const args = process.argv.slice(2);
const which = args.find((a) => !a.startsWith('--')) || 'all';
const limit = +(args[args.indexOf('--limit') + 1] || 0) || undefined;
const prev = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : [];
const byId = new Map(prev.map((c) => [c.id, c]));
const run = { html5up, startbootstrap, htmldesign };
for (const k of which === 'all' ? Object.keys(run) : [which]) {
  const list = await run[k](limit);
  const sliced = limit ? list.slice(0, limit) : list;
  for (const c of sliced) byId.set(c.id, { ...byId.get(c.id), ...c });
  console.log(`${k}: ${sliced.length}개`);
}
mkdirSync(join(ROOT, 'data'), { recursive: true });
const all = [...byId.values()].map((c) => (c.local ? { ...c, url: c.url.replace(pathToFileURL(ROOT).href, '.') } : c));
writeFileSync(OUT, JSON.stringify(all, null, 1));
const count = all.reduce((m, c) => ((m[c.source] = (m[c.source] || 0) + 1), m), {});
console.log('전체', all.length, count);
