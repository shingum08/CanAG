// 무료 사진 찾기 — 여러 출처를 한 번에 찾고, 주제 정확도·라이선스로 거른다 (AI 0).
//
//   node scripts/photos/search.mjs --name saltbread --q "salt bread,shio pan,소금빵" --must "bread,pan,빵" --n 40
//   옵션: --orient portrait|landscape|square  --min 1000(짧은 변 최소 px)  --sources openverse,commons,pixabay,pexels
//         --download 12 (점수 위 12장을 workspace/photos/<name>/ 에 받음)
//
// 출처
//   openverse : 열쇠 없음. CC0·PDM·CC BY만 요청.
//   commons   : 위키미디어 공용. 열쇠 없음. 한국어 파일명도 찾힘. 요청 사이 간격을 둔다(속도 제한).
//   pixabay   : 열쇠 필요(PIXABAY_KEY 또는 keys.json {"pixabay": "..."}). Pixabay Content License. 한국어 검색어는 lang=ko로.
//               60초에 100회. 이미지 주소를 계속 직접 띄우지 말고 내려받아 쓴다(--download). 큰 그림은 긴 변 1280px까지.
//   pexels    : 열쇠 필요(PEXELS_KEY 환경변수 또는 keys.json {"pexels": "..."}). Pexels 라이선스. (2026-12 현재 새 열쇠 발급 중단)
// 라이선스 허용: CC0, 퍼블릭 도메인, CC BY(모든 버전), Pixabay, Pexels.
//   빼는 것: NC(비상업), ND(변경 금지), SA(동일 조건 — 디자인 전체에 같은 라이선스가 따라붙을 수 있어 보수적으로 제외).
// 결과: workspace/photos/<name>/candidates.json (git 제외). 출처 표기 문구(credit)를 100% 붙인다.

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../..');
const UA = 'CanAG/0.8 (https://github.com/shingum08/CanAG; free photo search for designers)';
const sleep = ms => new Promise(r => setTimeout(r, ms));

function args() {
  const a = {}; const v = process.argv.slice(2);
  for (let i = 0; i < v.length; i++) if (v[i].startsWith('--')) a[v[i].slice(2)] = v[i + 1]?.startsWith('--') || v[i + 1] === undefined ? true : v[++i];
  return a;
}
function keys() {
  const k = {};
  try { Object.assign(k, JSON.parse(fs.readFileSync(path.join(ROOT, 'keys.json'), 'utf8'))); } catch {}
  if (process.env.PEXELS_KEY) k.pexels = process.env.PEXELS_KEY;
  if (process.env.PIXABAY_KEY) k.pixabay = process.env.PIXABAY_KEY;
  return k;
}
async function getJSON(url, headers = {}, tries = 4) {
  for (let t = 0; t < tries; t++) {
    const r = await fetch(url, { headers: { 'User-Agent': UA, ...headers } });
    const txt = await r.text();
    if (r.status === 429 || /too many requests/i.test(txt.slice(0, 200))) { await sleep(3000 * (t + 1)); continue; }
    if (!r.ok) throw new Error(`${r.status} ${url.slice(0, 80)}`);
    try { return JSON.parse(txt); } catch { await sleep(2000 * (t + 1)); }
  }
  throw new Error(`속도 제한/응답 오류: ${url.slice(0, 80)}`);
}
const strip = s => String(s ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

// ---- 라이선스 정리 ----
const ALLOW_SA = process.argv.includes('--allow-sa'); // 기본은 SA 제외
function normLicense(raw) {
  const s = String(raw || '').toLowerCase().replace(/\s+/g, ' ').trim();
  if (/^cc0|cc-zero|public domain dedication/.test(s) || s === 'cc0') return { code: 'CC0', ok: true };
  if (/^pdm$|public domain|^pd(-|$)|no restrictions/.test(s)) return { code: 'PD', ok: true };
  if (/\bnc\b|non-?commercial/.test(s)) return { code: s, ok: false, why: '비상업 조건' };
  if (/\bnd\b|no ?deriv/.test(s)) return { code: s, ok: false, why: '변경 금지' };
  if (/\bsa\b|by-sa|share ?alike/.test(s)) return { code: 'CC BY-SA ' + (s.match(/\d(\.\d)?/)?.[0] || ''), ok: ALLOW_SA, why: '동일 조건(SA)', attribution: true, sa: true };
  if (/^(cc[ -])?by(\b|-)/.test(s) || /^cc by/.test(s)) return { code: 'CC BY ' + (s.match(/\d(\.\d)?/)?.[0] || ''), ok: true, attribution: true };
  if (s === 'pexels') return { code: 'Pexels', ok: true };
  if (s === 'pixabay') return { code: 'Pixabay', ok: true };
  return { code: s || '알 수 없음', ok: false, why: '확인 안 된 라이선스' };
}

// ---- 출처별 ----
async function openverse(q, o) {
  const p = new URLSearchParams({ q, page_size: '20', license: 'cc0,pdm,by', mature: 'false' });
  if (o.orient === 'portrait') p.set('aspect_ratio', 'tall');
  if (o.orient === 'landscape') p.set('aspect_ratio', 'wide');
  if (o.orient === 'square') p.set('aspect_ratio', 'square');
  const d = await getJSON('https://api.openverse.org/v1/images/?' + p);
  return (d.results || []).map(r => ({
    source: 'openverse', id: 'ov:' + r.id, title: r.title, text: [r.title, ...(r.tags || []).map(t => t.name)].join(' | '),
    page: r.foreign_landing_url, image: `https://api.openverse.org/v1/images/${r.id}/thumb/?full_size=true&compressed=false`,
    thumb: r.thumbnail, w: r.width, h: r.height, creator: r.creator, provider: r.provider,
    licenseRaw: r.license === 'pdm' ? 'pdm' : r.license === 'cc0' ? 'cc0' : `by ${r.license_version || ''}`,
    license_url: r.license_url, attributionText: r.attribution,
  }));
}

let lastCommons = 0;
async function commons(q, o) {
  const wait = 1500 - (Date.now() - lastCommons); if (wait > 0) await sleep(wait);
  lastCommons = Date.now();
  const p = new URLSearchParams({
    action: 'query', format: 'json', maxlag: '5', generator: 'search', gsrsearch: `${q} filetype:bitmap`, gsrnamespace: '6', gsrlimit: '20',
    prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: '480',
    iiextmetadatafilter: 'LicenseShortName|LicenseUrl|Artist|ImageDescription|Categories|ObjectName',
  });
  const d = await getJSON('https://commons.wikimedia.org/w/api.php?' + p);
  return Object.values(d.query?.pages || {}).map(pg => {
    const ii = pg.imageinfo?.[0] || {}; const m = ii.extmetadata || {};
    const title = pg.title.replace(/^File:/, '').replace(/\.[a-z]+$/i, '');
    return {
      source: 'commons', id: 'wc:' + pg.pageid, title,
      text: [title, strip(m.ObjectName?.value), strip(m.ImageDescription?.value), strip(m.Categories?.value).replace(/\|/g, ' | ')].join(' | '),
      page: ii.descriptionurl, image: ii.url, thumb: ii.thumburl, w: ii.width, h: ii.height, mime: ii.mime,
      creator: strip(m.Artist?.value), provider: 'wikimedia commons',
      licenseRaw: strip(m.LicenseShortName?.value), license_url: m.LicenseUrl?.value,
    };
  }).filter(x => /jpeg|png|webp/.test(x.mime || ''));
}

let lastPixabay = 0;
async function pixabay(q, o, key) {
  const wait = 700 - (Date.now() - lastPixabay); if (wait > 0) await sleep(wait); // 60초 100회 안쪽
  lastPixabay = Date.now();
  const p = new URLSearchParams({ key, q: q.slice(0, 100), image_type: 'photo', per_page: '40', safesearch: 'true' });
  if (/[\uac00-\ud7a3]/.test(q)) p.set('lang', 'ko');
  if (o.orient === 'portrait') p.set('orientation', 'vertical');
  if (o.orient === 'landscape') p.set('orientation', 'horizontal');
  const d = await getJSON('https://pixabay.com/api/?' + p);
  return (d.hits || []).map(r => {
    const sc = Math.min(1, 1280 / Math.max(r.imageWidth, r.imageHeight)); // largeImageURL 크기
    return {
      source: 'pixabay', id: 'pb:' + r.id, title: r.tags, text: [r.tags, r.pageURL.split('/').filter(Boolean).pop()].join(' | '),
      page: r.pageURL, image: r.largeImageURL, thumb: r.webformatURL, w: Math.round(r.imageWidth * sc), h: Math.round(r.imageHeight * sc),
      creator: r.user, provider: 'pixabay', licenseRaw: 'pixabay', license_url: 'https://pixabay.com/service/license-summary/',
    };
  });
}

async function pexels(q, o, key) {
  const p = new URLSearchParams({ query: q, per_page: '30' });
  if (o.orient) p.set('orientation', o.orient);
  const d = await getJSON('https://api.pexels.com/v1/search?' + p, { Authorization: key });
  return (d.photos || []).map(r => ({
    source: 'pexels', id: 'px:' + r.id, title: r.alt || '', text: [r.alt, r.url.split('/').filter(Boolean).pop()].join(' | '),
    page: r.url, image: r.src.original, thumb: r.src.medium, w: r.width, h: r.height,
    creator: r.photographer, provider: 'pexels', licenseRaw: 'pexels', license_url: 'https://www.pexels.com/license/',
  }));
}

// ---- 점수 ----
const SCAN = /\(IA [^)]*\)|image from page|\bpage \d+\b|catalog|receipts|cook ?book|manual|journal|magazine|\bbook\b|\(\d{6,}\)$/i;
function tokens(s) { return String(s).toLowerCase().split(/[,\s/|()\-_.]+/).filter(Boolean); }
function score(it, terms, must) {
  const text = it.text.toLowerCase();
  const titleTags = (it.title || '').toLowerCase();
  let s = 0; const hit = [];
  for (const t of terms) { // 검색어 구절 전체가 들어 있으면 크게
    if (text.includes(t)) { s += titleTags.includes(t) ? 3 : 2; hit.push(t); }
    else { const tk = tokens(t); const n = tk.filter(x => x.length > 1 && text.includes(x)).length; if (tk.length > 1 && n / tk.length >= 0.5) { s += 0.5 * n / tk.length; hit.push(`~${t}`); } }
  }
  if (SCAN.test(it.title + ' ' + it.text.slice(0, 300))) s -= 4; // 옛 책 스캔·문서
  const mustHit = must.length ? must.filter(m => text.includes(m)) : ['-'];
  if (!mustHit.length) s -= 5;
  const short = Math.min(it.w || 0, it.h || 0);
  s += Math.min(short / 2000, 1); // 해상도 조금 가산
  return { score: +s.toFixed(2), hit, mustHit, exact: hit.some(h => !h.startsWith('~')) };
}
function orientOk(it, o) {
  if (!o || !it.w || !it.h) return true;
  const r = it.w / it.h;
  return o === 'portrait' ? r < 0.95 : o === 'landscape' ? r > 1.05 : r > 0.8 && r < 1.25;
}
function credit(it, lic) {
  if (lic.code === 'Pexels') return `Photo: ${it.creator} / Pexels (${it.page})`;
  if (lic.code === 'Pixabay') return `Image by ${it.creator} from Pixabay (${it.page})`;
  const who = it.creator ? `${it.creator}` : '작가 미상';
  if (lic.code === 'CC0' || lic.code === 'PD') return `"${it.title}" — ${who}, ${lic.code === 'CC0' ? 'CC0' : 'Public Domain'} (${it.page})`;
  return it.attributionText || `"${it.title}" by ${who}, ${lic.code} (${it.license_url || ''}) — ${it.page}`;
}

async function main() {
  const a = args();
  if (!a.q || !a.name) { console.error('필요: --name <이름> --q "검색어1,검색어2"'); process.exit(1); }
  const terms = a.q.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  const must = (a.must || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  const min = +(a.min || 640); const o = { orient: a.orient };
  const k = keys();
  const srcs = (a.sources || 'openverse,commons,pixabay,pexels').split(',');
  const notes = [];
  let all = [];
  for (const q of terms) for (const src of srcs) {
    try {
      if (src === 'openverse') all.push(...await openverse(q, o));
      else if (src === 'commons') all.push(...await commons(q, o));
      else if (src === 'pixabay') { if (!k.pixabay) { if (!notes.includes('pixabay')) notes.push('pixabay'); continue; } all.push(...await pixabay(q, o, k.pixabay)); }
      else if (src === 'pexels') { if (!k.pexels) { if (!notes.includes('pexels')) notes.push('pexels'); continue; } all.push(...await pexels(q, o, k.pexels)); }
    } catch (e) { console.warn(`  [${src}] "${q}" 실패: ${e.message}`); }
  }
  if (notes.includes('pixabay')) console.warn('  Pixabay 열쇠 없음 → 건너뜀 (keys.json 또는 PIXABAY_KEY)');
  if (notes.includes('pexels')) console.warn('  Pexels 열쇠 없음 → 건너뜀 (keys.json 또는 PEXELS_KEY)');
  const seen = new Set(); const out = []; const dropped = {};
  const normT = t => String(t || '').toLowerCase().replace(/\(\d{6,}\)|\.[a-z]{3,4}$/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  all.sort((x, y) => (y.w || 0) * (y.h || 0) - (x.w || 0) * (x.h || 0)); // 같은 사진이면 큰 쪽을 남김
  const seenT = new Map();
  for (const it of all) {
    if (seen.has(it.id)) continue; seen.add(it.id);
    const nt = normT(it.title) + '|' + (it.creator || '').toLowerCase().slice(0, 20);
    const ar = it.w && it.h ? (it.w / it.h).toFixed(2) : '';
    if (seenT.get(nt) === ar) { dropped['중복'] = (dropped['중복'] || 0) + 1; continue; }
    seenT.set(nt, ar);
    const lic = normLicense(it.licenseRaw);
    if (!lic.ok) { dropped[lic.why] = (dropped[lic.why] || 0) + 1; continue; }
    if (Math.min(it.w || 0, it.h || 0) < min) { dropped['작은 크기'] = (dropped['작은 크기'] || 0) + 1; continue; }
    if (!orientOk(it, o.orient)) { dropped['방향'] = (dropped['방향'] || 0) + 1; continue; }
    const sc = score(it, terms, must);
    if (sc.score <= 0) { dropped['주제 불일치'] = (dropped['주제 불일치'] || 0) + 1; continue; }
    const people = /\b(man|men|woman|women|girl|boy|people|person|portrait|selfie|face|crowd|child)\b|사람|인물|소녀|소년/i.test(it.text);
    out.push({ ...it, people, license: lic.code, attribution_required: !!lic.attribution, credit: credit(it, lic), ...sc });
  }
  out.sort((x, y) => y.score - x.score);
  const top = out.slice(0, +(a.n || 40));
  const dir = path.join(ROOT, 'workspace/photos', a.name);
  fs.mkdirSync(dir, { recursive: true });
  const exactN = out.filter(x => x.exact).length;
  const bySrc = top.reduce((m, x) => (m[x.source] = (m[x.source] || 0) + 1, m), {});
  const result = { name: a.name, terms, must, min, orient: o.orient || null, at: new Date().toISOString(), found: all.length, kept: out.length, exact: exactN, dropped, bySource: bySrc, items: top };
  const save = () => fs.writeFileSync(path.join(dir, 'candidates.json'), JSON.stringify(result, null, 1));
  save();
  console.log(`찾음 ${all.length} → 남김 ${out.length} (검색어 그대로 맞음 ${exactN}) (상위 ${top.length}) 출처별 ${JSON.stringify(bySrc)} 뺀 이유 ${JSON.stringify(dropped)}`);
  if (a.download) {
    const n = +a.download;
    for (const [i, it] of top.slice(0, n).entries()) {
      try {
        const r = await fetch(it.image, { headers: { 'User-Agent': UA } });
        if (!r.ok) throw new Error(r.status);
        const ext = /png/.test(r.headers.get('content-type') || '') ? 'png' : 'jpg';
        const f = path.join(dir, `${String(i + 1).padStart(2, '0')}-${it.id.replace(/[:]/g, '_')}.${ext}`);
        fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
        it.file = path.relative(ROOT, f).replace(/\\/g, '/');
        if (it.source === 'commons') await sleep(800);
      } catch (e) { console.warn(`  받기 실패 ${it.id}: ${e.message}`); }
    }
    save();
  }
}
main();
