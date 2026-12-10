// 분위기 카드용 글꼴 풀 (AI 0). Google Fonts 공개 목록에서 고르고, 라이선스 파일이 실제로 있는지 하나씩 확인한다.
// 결과: data/moods/fonts.json
// 사용: node scripts/moods/fonts.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '../..');
const OUT = join(ROOT, 'data/moods');
mkdirSync(OUT, { recursive: true });
const UA = 'Mozilla/5.0 (CanAG mood cards; github.com/shingum08/CanAG)';
const get = async (u, json) => { const r = await fetch(u, { headers: { 'user-agent': UA } }); if (!r.ok) throw new Error(`${r.status} ${u}`); return json ? r.json() : r.text(); };

// 우리가 고른 308개에서 너무 자주 나온 글꼴 + 'AI가 만든 티'가 나는 글꼴. 분위기 카드에서는 쓰지 않는다.
export const OVERUSED = ['Poppins', 'Roboto', 'Open Sans', 'Montserrat', 'Lato', 'Raleway', 'Source Sans 3', 'Source Sans Pro', 'Inter', 'Inter Tight',
  'Nunito', 'Nunito Sans', 'Work Sans', 'DM Sans', 'Space Grotesk', 'Playfair Display', 'Manrope', 'Plus Jakarta Sans', 'Outfit', 'Bricolage Grotesque',
  'Noto Sans', 'Ubuntu', 'PT Sans', 'Oswald', 'Roboto Condensed', 'Roboto Slab', 'Merriweather', 'Mulish', 'Rubik', 'Quicksand', 'Sen', 'Josefin Sans'];

// 한글 글꼴 (Google Fonts에 있는 38개를 성격별로 나눔)
const KO = {
  myeongjo: ['Nanum Myeongjo', 'Gowun Batang', 'Hahmlet', 'Song Myung', 'Noto Serif KR'],
  gothic: ['Noto Sans KR', 'Gothic A1', 'IBM Plex Sans KR', 'Gowun Dodum', 'Asta Sans', 'Nanum Gothic', 'Orbit', 'Sunflower'],
  display: ['Black Han Sans', 'Do Hyeon', 'Jua', 'Gugi', 'Gasoek One', 'Bagel Fat One', 'Dongle', 'Yeon Sung', 'Stylish', 'Diphylleia', 'Grandiflora One', 'Moirai One', 'Black And White Picture'],
  hand: ['Nanum Pen Script', 'Nanum Brush Script', 'Gaegu', 'Gamja Flower', 'Hi Melody', 'Poor Story', 'Cute Font', 'Dokdo', 'East Sea Dokdo', 'Kirang Haerang', 'Single Day'],
};

const meta = await get('https://fonts.google.com/metadata/fonts', true);
const fams = meta.familyMetadataList.filter((f) => f.isOpenSource !== false && !f.isBrandFont);
const byName = new Map(fams.map((f) => [f.family, f]));
const weightsOf = (f) => Object.keys(f.fonts || {}).filter((k) => !k.endsWith('i')).map(Number);
const latin = (f) => (f.subsets || []).includes('latin');
const over = new Set(OVERUSED);
const UNREADABLE = /barcode|icons?\b|emoji|symbol|redacted|^flow |linefont|wavefont|blank/i; // 글자로 읽을 수 없는 글꼴

// 제목용: 성격 있는 것 (Display·Serif·Sans), 너무 무명은 빼고(인기 순위 900위 안), 흔한 것 제외
const display = fams.filter((f) => latin(f) && !over.has(f.family) && !UNREADABLE.test(f.family) && f.popularity <= 900 && ['Display', 'Serif', 'Sans Serif', 'Monospace'].includes(f.category) && weightsOf(f).length >= 1 && !(f.subsets || []).includes('korean'));
// 본문용: 읽기 좋은 Sans/Serif, 400·700 둘 다 있는 것
const body = fams.filter((f) => latin(f) && !over.has(f.family) && f.popularity <= 500 && ['Sans Serif', 'Serif'].includes(f.category) && weightsOf(f).includes(400) && weightsOf(f).includes(700) && !(f.subsets || []).includes('korean'));

// 라이선스 확인: google/fonts 저장소에 ofl/·apache/·ufl/ 폴더 중 어디에 있는지 (그 폴더의 라이선스 파일이 실제로 있는지)
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, '');
const licCache = new Map();
async function licenseOf(name) {
  if (licCache.has(name)) return licCache.get(name);
  const s = slug(name);
  let out = null;
  for (const [dir, file, lic] of [['ofl', 'OFL.txt', 'OFL-1.1'], ['apache', 'LICENSE.txt', 'Apache-2.0'], ['ufl', 'UFL.txt', 'UFL-1.0']]) {
    try { const t = await get(`https://raw.githubusercontent.com/google/fonts/main/${dir}/${s}/${file}`); if (t.length > 200) { out = { license: lic, license_url: `https://github.com/google/fonts/blob/main/${dir}/${s}/${file}` }; break; } } catch { /* 다음 */ }
  }
  licCache.set(name, out);
  return out;
}

// 너무 많으면 확인이 오래 걸리므로, 분류마다 고르게 뽑는다 (인기 순)
function spread(list, n) {
  const groups = {};
  for (const f of list.sort((a, b) => a.popularity - b.popularity)) (groups[f.category] ||= []).push(f);
  const out = []; let i = 0;
  while (out.length < n && Object.values(groups).some((g) => g.length > i)) { for (const g of Object.values(groups)) if (g[i] && out.length < n) out.push(g[i]); i++; }
  return out;
}
const pick = async (list, n, role) => {
  const res = [];
  for (const f of spread(list, n)) {
    const lic = await licenseOf(f.family);
    if (!lic) { console.warn('라이선스 파일 못 찾음 → 제외', f.family); continue; }
    res.push({ family: f.family, role, category: f.category, weights: weightsOf(f), popularity: f.popularity, designers: f.designers, ...lic });
  }
  return res;
};
const out = {
  checkedAt: new Date().toISOString().slice(0, 10),
  source: 'https://fonts.google.com/metadata/fonts (목록), https://github.com/google/fonts (라이선스 파일)',
  overused: OVERUSED,
  display: await pick(display, 140, 'display'),
  body: await pick(body, 70, 'body'),
  korean: [],
};
for (const [group, names] of Object.entries(KO)) {
  for (const n of names) {
    const f = byName.get(n);
    if (!f) { console.warn('목록에 없음', n); continue; }
    const lic = await licenseOf(n);
    if (!lic) { console.warn('라이선스 파일 못 찾음 → 제외', n); continue; }
    out.korean.push({ family: n, role: 'korean', group, category: f.category, weights: weightsOf(f), ...lic });
  }
}
writeFileSync(join(OUT, 'fonts.json'), JSON.stringify(out, null, 1));
const c = (a) => a.reduce((m, f) => ((m[f.category || f.group] = (m[f.category || f.group] || 0) + 1), m), {});
console.log('제목용', out.display.length, c(out.display), '본문용', out.body.length, c(out.body), '한글', out.korean.length, out.korean.reduce((m, f) => ((m[f.group] = (m[f.group] || 0) + 1), m), {}));
