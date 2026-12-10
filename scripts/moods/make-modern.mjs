// 현대 스타일 분위기 카드 만들기 (AI 0). data/moods/styles.json 의 규칙으로 카테고리마다 N장.
// 색은 규칙(색상·채도·명도 범위)으로 계산, 글꼴은 Google Fonts에서 라이선스 파일을 확인한 것만.
// 결과: library/moods/mood-<카테고리>-<번호>.json  (기존 클래식 카드는 make-moods.mjs가 만든다)
// 사용: node scripts/moods/make-modern.mjs [--per 36]
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { MOOD_DIR, rng } from '../../src/mood.mjs';

const ROOT = resolve(import.meta.dirname, '../..');
const args = process.argv.slice(2);
const PER = +(args[args.indexOf('--per') + 1] || 0) || 36;
const styles = JSON.parse(readFileSync(join(ROOT, 'data/moods/styles.json'), 'utf8'));
const chosen = new Set(existsSync(join(ROOT, 'data/moods/chosen.json')) ? JSON.parse(readFileSync(join(ROOT, 'data/moods/chosen.json'), 'utf8')).ids : []);
const CACHE = join(ROOT, 'data/moods/fonts-modern.json');

// ---- 글꼴 정보·라이선스 (한 번 확인한 것은 저장해 둔다) ----
const cache = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : { checkedAt: null, fonts: {} };
const needed = new Set();
for (const c of styles.categories.filter((c) => c.generated !== false)) for (const k of ['display', 'body', 'korean']) c.fonts[k].forEach((f) => needed.add(f));
const missing = [...needed].filter((f) => !cache.fonts[f]);
if (missing.length) {
  const meta = await (await fetch('https://fonts.google.com/metadata/fonts')).json();
  const byName = new Map(meta.familyMetadataList.map((f) => [f.family, f]));
  for (const name of missing) {
    const f = byName.get(name);
    if (!f) { cache.fonts[name] = { missing: true }; console.warn('Google Fonts 목록에 없음 → 제외', name); continue; }
    const s = name.toLowerCase().replace(/[^a-z0-9]/g, '');
    let lic = null;
    for (const [dir, file, l] of [['ofl', 'OFL.txt', 'OFL-1.1'], ['apache', 'LICENSE.txt', 'Apache-2.0'], ['ufl', 'UFL.txt', 'UFL-1.0']]) {
      const r = await fetch(`https://raw.githubusercontent.com/google/fonts/main/${dir}/${s}/${file}`);
      if (r.ok && (await r.text()).length > 200) { lic = { license: l, license_url: `https://github.com/google/fonts/blob/main/${dir}/${s}/${file}` }; break; }
    }
    if (!lic) { cache.fonts[name] = { missing: true }; console.warn('라이선스 파일 못 찾음 → 제외', name); continue; }
    cache.fonts[name] = { family: name, category: f.category, weights: Object.keys(f.fonts || {}).filter((k) => !k.endsWith('i')).map(Number), korean: (f.subsets || []).includes('korean'), ...lic };
  }
  cache.checkedAt = new Date().toISOString().slice(0, 10);
  writeFileSync(CACHE, JSON.stringify(cache, null, 1));
}
const font = (n) => (cache.fonts[n] && !cache.fonts[n].missing ? cache.fonts[n] : null);

// ---- 색 계산 ----
const hsl2rgb = (h, s, l) => { s /= 100; l /= 100; const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l); const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return [f(0), f(8), f(4)].map((v) => Math.round(v * 255)); };
const hex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const L = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const CR = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const inR = (r, [a, b]) => a + (b - a) * r();
const pick = (r, a) => a[Math.floor(r() * a.length)];
const wpick = (r, items) => { const s = items.reduce((t, [, w]) => t + w, 0); let x = r() * s; for (const [v, w] of items) { x -= w; if (x <= 0) return v; } return items[items.length - 1][0]; };

function palette(r, P) {
  const bgR = P.bg || pick(r, P.bgSets);
  const bg = hsl2rgb(inR(r, bgR.h || [0, 0]) % 360, inR(r, bgR.s), inR(r, bgR.l));
  const hues = [...P.accentHues].sort(() => r() - 0.5).slice(0, P.accents + 1);
  let acc = hues.map((h) => hsl2rgb((h + inR(r, [-8, 8]) + 360) % 360, inR(r, P.accent.s), inR(r, P.accent.l)));
  // 바탕과 같은 색에 가까운 강조색은 뺀다
  acc = acc.filter((a) => CR(a, bg) >= 1.6);
  if (!acc.length) acc = [L(bg) > 0.4 ? [0, 0, 0] : [255, 255, 255]];
  let ink;
  if (P.ink?.fixed) ink = [1, 3, 5].map((i) => parseInt(P.ink.fixed.slice(i, i + 2), 16));
  else if (P.ink?.auto) { const k = [12, 12, 14], w = [250, 250, 248]; ink = CR(bg, k) >= CR(bg, w) ? k : w; }
  else ink = hsl2rgb(inR(r, P.ink.h || [0, 0]), inR(r, P.ink.s), inR(r, P.ink.l));
  if (CR(bg, ink) < 7) { const k = [12, 12, 14], w = [250, 250, 248]; ink = CR(bg, k) >= CR(bg, w) ? k : w; }
  const accent = acc[0], support = acc[1] || acc[0], third = acc[2] || null;
  const tone = L(bg) >= 0.4 ? 'light' : 'dark';
  const colors = [{ hex: hex(bg), share: 0.6 }, { hex: hex(ink), share: 0.2 }, ...acc.slice(0, 3).map((a) => ({ hex: hex(a), share: +(0.2 / Math.min(3, acc.length)).toFixed(3) }))];
  const sat = (c) => { const mx = Math.max(...c), mn = Math.min(...c); return mx ? (mx - mn) / mx : 0; };
  return { tone, bg: hex(bg), ink: hex(ink), accent: hex(accent), support: hex(support), third: third && hex(third), inkContrast: +CR(bg, ink).toFixed(1), accentContrast: +CR(bg, accent).toFixed(1), colors, meanSat: +(acc.reduce((s, a) => s + sat(a), 0) / acc.length).toFixed(2) };
}

// ---- 카드 만들기 ----
mkdirSync(MOOD_DIR, { recursive: true });
for (const f of readdirSync(MOOD_DIR)) if (/^mood-(?!aic-|wada-)/.test(f)) rmSync(join(MOOD_DIR, f)); // 예전 현대 카드만 지움
let total = 0;
const summary = {};
for (const C of styles.categories.filter((c) => c.generated !== false)) {
  const dPool = C.fonts.display.map(font).filter(Boolean);
  const bPool = C.fonts.body.map(font).filter(Boolean);
  const kPool = C.fonts.korean.map(font).filter(Boolean);
  const used = new Map();
  for (let i = 1; i <= PER; i++) {
    const r = rng(`${C.id}-${i}`);
    const p = palette(r, C.palette);
    // 같은 제목 글꼴이 몰리지 않게 (쓴 횟수만큼 덜 뽑힘)
    const display = wpick(r, dPool.map((f) => [f, 1 / (1 + (used.get(f.family) || 0))]));
    used.set(display.family, (used.get(display.family) || 0) + 1);
    const body = pick(r, bPool.filter((f) => f.family !== display.family)) || bPool[0];
    const korean = pick(r, kPool);
    const effects = [];
    const nEff = 2 + (r() < 0.5 ? 1 : 0);
    while (effects.length < nEff) { const e = wpick(r, C.effects.filter(([x]) => !effects.includes(x))); if (!e) break; effects.push(e); }
    const imgTags = [];
    const first = wpick(r, C.image);
    if (first !== 'none') { imgTags.push(first); if (r() < 0.45) { const s2 = wpick(r, C.image.filter(([x]) => x !== first && x !== 'none')); if (s2) imgTags.push(s2); } }
    const dw = display.weights.includes(400) ? (display.weights.includes(800) && r() < 0.4 ? 800 : 400) : display.weights[0] || 400;
    const id = `mood-${C.id}-${String(i).padStart(2, '0')}`;
    const card = {
      id, category: C.id, categoryName: C.name, from: 'rule',
      name: `${C.name} ${String(i).padStart(2, '0')} · ${effects.slice(0, 2).map((e) => styles.effects[e].split(' — ')[0]).join(' + ')}`,
      palette: { ...p, query: C.name, source: { title: `규칙으로 만든 색 — ${C.name}`, artist: 'CanAG', date: '2026', url: 'https://github.com/shingum08/CanAG/blob/main/data/moods/styles.json', license: '직접 만듦 (CanAG 스타일 규칙)', credit: `CanAG 스타일 규칙 "${C.name}"으로 계산한 색` } },
      fonts: {
        display: { family: display.family, category: display.category, weight: dw, license: display.license, license_url: display.license_url },
        body: { family: body.family, category: body.category, license: body.license, license_url: body.license_url },
        korean: { family: korean.family, group: 'modern', category: korean.category, license: korean.license, license_url: korean.license_url },
      },
      image: { tags: imgTags },
      effects: effects.map((e) => ({ id: e, desc: styles.effects[e] })),
      shape: { corners: pick(r, C.corners), rules: pick(r, C.rules) },
      avoidFonts: JSON.parse(readFileSync(join(ROOT, 'data/moods/fonts.json'), 'utf8')).overused,
      noImage: true,
      chosen: chosen.has(id),
    };
    writeFileSync(join(MOOD_DIR, `${id}.json`), JSON.stringify(card, null, 1));
    total++;
  }
  summary[C.name] = `${PER}장 (제목 글꼴 ${used.size}종)`;
}
console.log(`현대 분위기 카드 ${total}장`, summary);
