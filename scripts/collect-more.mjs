// 출처 추가 수집 (AI 0). data/candidates.json 에 합친다.
// 사용: node scripts/collect-more.mjs [bootstrap|untree|freehtml5|hugo|github|all]
// 라이선스: 출처 전체 라이선스는 sources/sources.json, 저장소마다 다른 것(hugo·github)은 하나씩 확인해서 허용 목록만 받는다.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const OUT = join(ROOT, 'data/candidates.json');
const UA = 'Mozilla/5.0 (CanAG template structure study; github.com/shingum08/CanAG)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sources = JSON.parse(readFileSync(join(ROOT, 'sources/sources.json'), 'utf8')).sources;
const src = (id) => sources.find((s) => s.id === id);

// 받아도 되는 라이선스 (구조 측정·출처 표기로 충분한 것). GPL·NC·ND·모름은 받지 않는다.
export const OK_LICENSE = /^(MIT|Apache-2\.0|BSD-2-Clause|BSD-3-Clause|ISC|CC-BY-3\.0|CC-BY-4\.0|CC0-1\.0|Unlicense|0BSD|MPL-2\.0|Zlib)$/i;
function spdxFromText(t) {
  const s = t.slice(0, 600);
  if (/MIT License|The MIT License|Permission is hereby granted, free of charge/i.test(s)) return 'MIT';
  if (/Apache License[\s\S]{0,40}Version 2\.0/i.test(s)) return 'Apache-2.0';
  if (/BSD 3-Clause|Redistribution and use in source and binary forms[\s\S]*Neither the name/i.test(t.slice(0, 2500))) return 'BSD-3-Clause';
  if (/BSD 2-Clause|Redistribution and use in source and binary forms/i.test(s)) return 'BSD-2-Clause';
  if (/ISC License/i.test(s)) return 'ISC';
  if (/This is free and unencumbered software released into the public domain/i.test(s)) return 'Unlicense';
  if (/CC0 1\.0/i.test(s)) return 'CC0-1.0';
  if (/Attribution 4\.0 International/i.test(s)) return 'CC-BY-4.0';
  if (/Mozilla Public License,? (Version|v\.?) ?2\.0/i.test(s)) return 'MPL-2.0';
  if (/GNU (AFFERO |LESSER )?GENERAL PUBLIC LICENSE/i.test(s)) return 'GPL-family';
  return null;
}

async function get(url, { json = false } = {}) {
  const res = await fetch(url, { headers: { 'user-agent': UA }, redirect: 'follow' });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return json ? res.json() : res.text();
}

function card(sourceId, name, url, extra = {}) {
  const s = src(sourceId);
  return { id: `${sourceId}-${name}`.replace(/[^a-zA-Z0-9_.-]+/g, '-').slice(0, 90), source: sourceId, name, url, license: s.license, license_url: s.license_url, attribution: s.attribution, kind: 'home', ...extra };
}

// ---------- Bootstrap 공식 예제 (MIT) ----------
const BS_APP = /dashboard|sidebars|checkout|sign-in|offcanvas|cheatsheet/;
const BS_SKIP = /starter-template|grid|cheatsheet|navbars|dropdowns|list-groups|modals|badges|breadcrumbs|buttons|navbar|sticky-footer|masonry|features|headers|footers|heroes|jumbotron/;
async function bootstrap() {
  const html = await get('https://getbootstrap.com/docs/5.3/examples/');
  const names = [...new Set([...html.matchAll(/href="\/docs\/5\.3\/examples\/([a-z0-9-]+)\/"/g)].map((m) => m[1]))];
  // 부품 모음 페이지(헤더 모음·버튼 모음 등)는 "한 장의 화면"이 아니라서 뺀다. 단, heroes·features·headers·footers는 부품 모음이지만 배치 참고용으로 남긴다.
  const keep = names.filter((n) => !BS_SKIP.test(n) || /heroes|features|headers|footers/.test(n));
  return keep.map((n) => card('bootstrap', n, `https://getbootstrap.com/docs/5.3/examples/${n}/`, {
    page: `https://getbootstrap.com/docs/5.3/examples/${n}/`, kind: BS_APP.test(n) ? 'app' : 'home', parts: /heroes|features|headers|footers/.test(n),
  }));
}

// ---------- Untree.co (CC BY 3.0) ----------
async function untree() {
  const out = [];
  for (let p = 1; p <= 10; p++) {
    let list;
    try { list = await get(`https://untree.co/wp-json/wp/v2/ut_templates?per_page=100&page=${p}&_fields=slug,link,title`, { json: true }); } catch { break; }
    if (!list.length) break;
    for (const t of list) {
      try {
        const prev = await get(`https://untree.co/preview/?item=${t.slug}`);
        const demo = prev.match(/<iframe[^>]*src="(https:\/\/untree\.co\/demos\/[^"]+)"/)?.[1];
        if (!demo) { console.warn('데모 없음', t.slug); continue; }
        const name = demo.split('/demos/')[1].replace(/\/.*$/, '');
        out.push(card('untree', name, demo, { page: t.link, slug: t.slug }));
      } catch (e) { console.warn(e.message); }
      await sleep(250);
    }
    if (list.length < 100) break;
  }
  return out;
}

// ---------- FreeHTML5.co (무료판만, CC BY 3.0) ----------
async function freehtml5() {
  const out = [];
  for (let p = 1; p <= 5; p++) {
    let list;
    try { list = await get(`https://freehtml5.co/wp-json/wp/v2/posts?per_page=100&page=${p}&_fields=slug,link`, { json: true }); } catch { break; }
    if (!list.length) break;
    for (const t of list) {
      try {
        const page = await get(t.link);
        if (!/Free Version|for free as long as/i.test(page)) { console.warn('무료판 아님', t.slug); continue; }
        const prev = await get(`https://freehtml5.co/preview/?item=${t.slug}`);
        const demo = prev.match(/<iframe[^>]*src="(https:\/\/demos\.freehtml5\.co\/[^"]+)"/)?.[1];
        if (!demo) { console.warn('데모 없음', t.slug); continue; }
        const name = demo.replace('https://demos.freehtml5.co/', '').replace(/\/.*$/, '') || t.slug;
        out.push(card('freehtml5', name, demo, { page: t.link, slug: t.slug }));
      } catch (e) { console.warn(e.message); }
      await sleep(250);
    }
    if (list.length < 100) break;
  }
  return out;
}

// ---------- Hugo 테마 (테마마다 라이선스 확인) ----------
const HUGO_KIND = (tags) => (tags.some((t) => /docs|documentation/.test(t)) ? 'docs' : tags.some((t) => /landing|business|company|startup|agency/.test(t)) ? 'home' : tags.some((t) => /portfolio|resume|cv/.test(t)) ? 'home' : 'blog');
async function hugo() {
  const sm = await get('https://themes.gohugo.io/sitemap.xml');
  const pages = [...new Set([...sm.matchAll(/<loc>(https:\/\/themes\.gohugo\.io\/themes\/[^<]+)<\/loc>/g)].map((m) => m[1]))];
  const out = []; const skipped = {};
  for (const url of pages) {
    try {
      const html = await get(url);
      const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      const lic = text.match(/License ([A-Za-z0-9.+-]+(?: [A-Za-z0-9.+-]+)?) GitHub Stars/)?.[1]?.trim() || text.match(/License ([A-Za-z0-9.+-]+)/)?.[1];
      const demo = html.match(/<a href=([^ >]+)[^>]*>Demo<\/a>/)?.[1]?.replace(/"/g, '');
      const repo = html.match(/<a href=([^ >]+)[^>]*>Download<\/a>/)?.[1]?.replace(/"/g, '');
      const tags = (text.match(/Tags (.+?) Download/)?.[1] || '').split(' ').filter(Boolean);
      const name = url.replace(/\/$/, '').split('/').pop();
      if (!lic || !OK_LICENSE.test(lic.replace(/-only|-or-later/, ''))) { skipped[lic || '모름'] = (skipped[lic || '모름'] || 0) + 1; continue; }
      if (!demo) { skipped['데모 없음'] = (skipped['데모 없음'] || 0) + 1; continue; }
      out.push(card('hugo', name, demo, { page: url, repo, license: lic, license_url: repo, attribution: `Layout structure inspired by the "${name}" Hugo theme (${repo}), ${lic}`, kind: HUGO_KIND(tags), tags_src: tags.slice(0, 8) }));
    } catch (e) { console.warn(e.message); }
    await sleep(200);
  }
  console.log('hugo 뺀 것:', skipped);
  return out;
}

// ---------- GitHub에 있는 무료 템플릿 (저장소 LICENSE를 열어 확인) ----------
// 데모 주소는 각 저장소 README·공식 사이트에 적힌 것. 열리지 않으면 측정 단계에서 실패 목록에 남는다.
const GH = [
  ['ColorlibHQ/AdminLTE', 'adminlte-v3', 'https://adminlte.io/themes/v3/', 'app'],
  ['ColorlibHQ/AdminLTE', 'adminlte-v4', 'https://adminlte.io/themes/v4/', 'app'],
  ['tabler/tabler', 'tabler', 'https://preview.tabler.io/', 'app'],
  ['coreui/coreui-free-bootstrap-admin-template', 'coreui', 'https://coreui.io/demos/bootstrap/5.1/free/', 'app'],
  ['TailAdmin/tailadmin-free-tailwind-dashboard-template', 'tailadmin', 'https://demo.tailadmin.com/', 'app'],
  ['themeselection/sneat-html-admin-template-free', 'sneat', 'https://demos.themeselection.com/sneat-bootstrap-html-admin-template-free/html/', 'app'],
  ['themeselection/materio-bootstrap-html-admin-template-free', 'materio', 'https://demos.themeselection.com/materio-bootstrap-html-admin-template-free/html/', 'app'],
  ['puikinsh/Adminator-admin-dashboard', 'adminator', 'https://colorlib.com/polygon/adminator/index.html', 'app'],
  ['creativetimofficial/material-dashboard', 'material-dashboard', 'https://demos.creative-tim.com/material-dashboard/pages/dashboard.html', 'app'],
  ['creativetimofficial/argon-dashboard', 'argon-dashboard', 'https://demos.creative-tim.com/argon-dashboard/pages/dashboard.html', 'app'],
  ['creativetimofficial/soft-ui-dashboard', 'soft-ui-dashboard', 'https://demos.creative-tim.com/soft-ui-dashboard/pages/dashboard.html', 'app'],
  ['creativetimofficial/material-kit', 'material-kit', 'https://demos.creative-tim.com/material-kit/index.html', 'home'],
  ['creativetimofficial/soft-ui-design-system', 'soft-ui-design-system', 'https://demos.creative-tim.com/soft-ui-design-system/index.html', 'home'],
  ['themesberg/volt-bootstrap-5-dashboard', 'volt', 'https://demo.themesberg.com/volt/pages/dashboard/dashboard.html', 'app'],
  ['estevanmaito/windmill-dashboard', 'windmill', 'https://windmill-dashboard.vercel.app/', 'app'],
  ['Kamona-WD/kwd-dashboard', 'kwd-dashboard', 'https://kamona-wd.github.io/kwd-dashboard/', 'app'],
  ['tailwindtoolbox/Landing-Page', 'tt-landing-page', 'https://tailwindtoolbox.github.io/Landing-Page/', 'home'],
  ['tailwindtoolbox/Admin-Template', 'tt-admin', 'https://tailwindtoolbox.github.io/Admin-Template/', 'app'],
  ['tailwindtoolbox/Admin-Template-Day', 'tt-admin-day', 'https://tailwindtoolbox.github.io/Admin-Template-Day/', 'app'],
  ['tailwindtoolbox/Minimal-Blog', 'tt-minimal-blog', 'https://tailwindtoolbox.github.io/Minimal-Blog/', 'blog'],
  ['tailwindtoolbox/Ghostwind', 'tt-ghostwind', 'https://tailwindtoolbox.github.io/Ghostwind/', 'blog'],
  ['tailwindtoolbox/Nordic-Store', 'tt-nordic-store', 'https://tailwindtoolbox.github.io/Nordic-Store/', 'home'],
  ['tailwindtoolbox/App-Landing-Page', 'tt-app-landing', 'https://tailwindtoolbox.github.io/App-Landing-Page/', 'home'],
  ['tailwindtoolbox/Rainblur-Landing-Page', 'tt-rainblur', 'https://tailwindtoolbox.github.io/Rainblur-Landing-Page/', 'home'],
  ['tailwindtoolbox/Pricing-Page', 'tt-pricing', 'https://tailwindtoolbox.github.io/Pricing-Page/', 'home'],
  ['tailwindtoolbox/Profile-Card', 'tt-profile-card', 'https://tailwindtoolbox.github.io/Profile-Card/', 'home'],
  ['tailwindtoolbox/Help-Article', 'tt-help-article', 'https://tailwindtoolbox.github.io/Help-Article/', 'docs'],
  ['tailwindtoolbox/Tailwind-Starter-Template', 'tt-starter', 'https://tailwindtoolbox.github.io/Tailwind-Starter-Template/', 'home'],
  ['davidgrzyb/tailwind-blog-template', 'dg-blog', 'https://davidgrzyb.github.io/tailwind-blog-template/', 'blog'],
  ['davidgrzyb/tailwind-login-template', 'dg-login', 'https://davidgrzyb.github.io/tailwind-login-template/', 'app'],
  ['cruip/tailwind-dashboard-template', 'cruip-mosaic-lite', 'https://mosaic.cruip.com/', 'app'],
  ['codescandy/dashui-tailwindcss', 'dashui', 'https://dashui.codescandy.com/tailwindcss/index.html', 'app'],
];
async function ghLicense(repo) {
  for (const f of ['LICENSE', 'LICENSE.md', 'LICENSE.txt', 'license', 'license.md', 'LICENCE']) {
    try { const t = await get(`https://raw.githubusercontent.com/${repo}/HEAD/${f}`); return { spdx: spdxFromText(t), file: f, head: t.split('\n')[0].trim() }; } catch { /* 다음 파일 */ }
  }
  return { spdx: null };
}
async function github() {
  const out = [];
  for (const [repo, name, demo, kind] of GH) {
    const lic = await ghLicense(repo);
    if (!lic.spdx || !OK_LICENSE.test(lic.spdx)) { console.warn('라이선스 허용 아님/모름 → 제외', repo, lic.spdx, lic.head || ''); continue; }
    out.push(card('github', name, demo, { page: `https://github.com/${repo}`, repo, kind, license: lic.spdx, license_url: `https://github.com/${repo}/blob/HEAD/${lic.file}`, license_line: lic.head, attribution: `Layout structure inspired by ${repo} (https://github.com/${repo}), ${lic.spdx}` }));
  }
  return out;
}

// ---------- 합치기 ----------
const which = process.argv[2] || 'all';
const run = { bootstrap, untree, freehtml5, hugo, github };
const prev = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : [];
const byId = new Map(prev.map((c) => [c.id, c]));
for (const k of which === 'all' ? Object.keys(run) : which.split(',')) {
  const list = await run[k]();
  for (const c of list) byId.set(c.id, { ...byId.get(c.id), ...c });
  console.log(`${k}: ${list.length}개`);
  // 출처 하나 끝날 때마다 저장 (중간에 멈춰도 남게) — 다른 수집기와 동시에 돌리지 않는다
  const now = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : [];
  for (const c of now) if (!byId.has(c.id)) byId.set(c.id, c);
  writeFileSync(OUT, JSON.stringify([...byId.values()], null, 1));
}
const all = [...byId.values()];
console.log('전체', all.length, all.reduce((m, c) => ((m[c.source] = (m[c.source] || 0) + 1), m), {}));
