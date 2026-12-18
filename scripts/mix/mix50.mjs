// 창고 부품으로 새 시안 50장 (AI 0, 12/18).
// 부품: ① 틀 16가지 — 12/18 PT 콘셉트 c01~c16에서 배운 구조 규칙을 포스터 · SNS · 스토리 · 썸네일 · 메뉴판 크기로 새로 짬
//       ② 분위기 카드(library/moods, 880장) — 배색 · 글꼴 · 효과 · 사진 처리 · 모서리를 카드에서 그대로 가져옴(pickMoods로 주제에 맞춰 고름)
//       ③ 주제 100개(data/remix/topics100.txt) ④ 사진(workspace/photos, CC — 출처 표기)
// 글꼴: 분위기 카드의 구글 글꼴이 assets/fonts에 없으면 Fontsource(npm, OFL)에서 받아 workspace/fontsource에 둔다.
// 결과: workspace/mix50/png/m01.png … + data/mix/run-1218.json(조합 기록)
// 사용: node scripts/mix/mix50.mjs [--n 50] [--seed 1218]
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { chromium } from 'playwright-core';
import { fontFaces, esc, icon } from '../pt/ptkit.mjs';
import { pickMoods, rng } from '../../src/mood.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const args = process.argv.slice(2), arg = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const N = +arg('--n', 50), SEED = arg('--seed', '1218'), ONLY = arg('--only', null);
const OUT = path.join(ROOT, 'workspace/mix50'); fs.mkdirSync(path.join(OUT, 'png'), { recursive: true }); fs.mkdirSync(path.join(OUT, 'html'), { recursive: true });
const R = rng(SEED);
const pick = (a) => a[Math.floor(R() * a.length)];
const shuffle = (a) => [...a].sort(() => R() - 0.5);

// ---------- 주제 ----------
const TOPICS = fs.readFileSync(path.join(ROOT, 'data/remix/topics100.txt'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => {
  const [kind, topic, ko, en, koSub, enSub, koInfo, enInfo, koItems, enItems] = l.split('|');
  return { kind, topic, ko, en, koSub, enSub, info: koInfo.split(';'), enInfo: enInfo.split(';'), items: koItems.split(','), enItems: enItems.split(',') };
});
// ---------- 사진: 주제 낱말 → 사진 폴더 ----------
const PHOTO_MAP = [[/카페|커피/, ['pt-cafe']], [/베이커리|빵/, ['pt-bakery']], [/바다|여행/, ['pt-sea']], [/식물/, ['pt-plants']], [/책|북/, ['pt-books', 'pt-library2']],
  [/코딩|앱 서비스|웹/, ['pt-desk']], [/꽃|플라워/, ['pt-flowers']], [/마라톤|운동|챌린지|헬스/, ['pt-track', 'pt-shoe']], [/아이스크림/, ['pt-gelato']],
  [/생일|파티|돌잔치/, ['pt-cake', 'pt-gift']], [/패션/, ['pt-vintage']], [/정식|식당|요리/, ['pt-cook']], [/별빛 축제/, ['pt-festival']], [/공방|DIY/, ['pt-pottery']]];
const BAD_PHOTO = { 'pt-cook': ['03', '06'], 'pt-sea': ['01', '03', '04', '05'], 'pt-run': ['01', '02', '04', '05', '06'], 'pt-festival': ['02', '04', '05', '06'], 'pt-shoe': ['01', '03', '06'], 'pt-track': ['02', '05', '06'], 'pt-vintage': ['05'], 'pt-gift': ['01', '06'], 'pt-cake': ['01'] };
function credits(dir) {
  const c = JSON.parse(fs.readFileSync(path.join(ROOT, 'workspace/photos', dir, 'candidates.json'), 'utf8')); const items = Array.isArray(c) ? c : c.items || c.candidates || [];
  return (f) => { const id = f.replace(/^\d+-/, '').replace(/\.[a-z]+$/i, '').split('_').slice(1).join('_'); const m = items.find((x) => JSON.stringify(x).includes(id));
    const who = m ? ((m.credit || '').match(/by (.+?)(,| is| licensed|$)/) || [, m.creator || ''])[1] : ''; return `${(who || '작가 미상').trim()} (${m ? (m.license || '').toUpperCase() : 'CC'})`; };
}
function photosFor(t) {
  const hit = PHOTO_MAP.find(([re]) => re.test(t.topic + t.ko)); if (!hit) return [];
  const out = [];
  for (const d of hit[1]) { const dir = path.join(ROOT, 'workspace/photos', d); if (!fs.existsSync(dir)) continue; const cr = credits(d);
    for (const f of fs.readdirSync(dir).filter((x) => /\.jpe?g$/.test(x))) if (!(BAD_PHOTO[d] || []).includes(f.slice(0, 2))) out.push({ src: path.join(dir, f), cr: cr(f) }); }
  return shuffle(out);
}
const FOODFLOWER = /카페|커피|빵|베이커리|꽃|플라워|아이스크림|식당|정식|요리|생일|케이크|맛집|분식|피자|치킨|주스|중식|일식/;

// ---------- 글꼴: 없으면 Fontsource ----------
const FS_DIR = path.join(ROOT, 'workspace/fontsource'); fs.mkdirSync(FS_DIR, { recursive: true });
const localFiles = fs.readdirSync(path.join(ROOT, 'assets/fonts')); const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
function fontCss(family) {
  if (!family) return '';
  if (localFiles.some((f) => norm(f).startsWith(norm(family)))) {
    const fl = localFiles.filter((f) => norm(f).startsWith(norm(family)));
    return fl.map((f) => { const w = /bold/i.test(f) ? 700 : /black|heavy/i.test(f) ? 900 : /W(\d00)/.test(f) ? f.match(/W(\d00)/)[1] : /wght|wdth/.test(f) ? '100 900' : 400;
      return `@font-face{font-family:'${family}';src:url('file://${ROOT}/assets/fonts/${f}');font-weight:${w}}`; }).join('');
  }
  const slug = family.toLowerCase().replace(/\s+/g, '-');
  const pkg = path.join(FS_DIR, slug, 'package');
  if (!fs.existsSync(pkg)) {
    try { fs.mkdirSync(path.join(FS_DIR, slug), { recursive: true }); const tgz = execSync(`npm pack @fontsource/${slug} --silent`, { cwd: path.join(FS_DIR, slug), stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim().split('\n').pop();
      execSync(`tar xzf ${tgz}`, { cwd: path.join(FS_DIR, slug) }); fs.rmSync(path.join(FS_DIR, slug, tgz)); } catch { return ''; }
  }
  return ['index.css', '700.css', '800.css', '900.css', '300.css'].filter((f) => fs.existsSync(path.join(pkg, f))).map((f) => fs.readFileSync(path.join(pkg, f), 'utf8').replace(/url\(\.\/files\//g, `url(file://${pkg}/files/`)).join('\n');
}

// ---------- 분위기 카드 → 스타일 ----------
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const mixHex = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
// bg 위 글자색: 원하는 색(pref)이 대비 min 이상이면 그대로, 아니면 잉크 · 바탕 · 검정 · 흰색 중 가장 잘 읽히는 색
const best = (bg, pref, min = 4.5, t = {}) => (pref && cr(bg, pref) >= min ? pref : [t.ink, t.bg, '#111111', '#ffffff'].filter(Boolean).sort((x, y) => cr(bg, y) - cr(bg, x))[0]);
const onC = (bg, t) => best(bg, cr(bg, t.ink) >= cr(bg, t.bg) ? t.ink : t.bg, 4.5, t);
function style(m, topic) {
  const p = m.palette, E = new Set((m.effects || []).map((e) => (typeof e === 'string' ? e : e.id)));
  let I = new Set(m.image?.tags || []);
  if (FOODFLOWER.test(topic.topic + topic.ko)) ['gray', 'duotone', 'halftonePhoto', 'glitchPhoto', 'tinted'].forEach((x) => I.delete(x)); // 음식 · 꽃은 원래 색
  const corners = /알약/.test(m.shape?.corners) ? 999 : /둥글게\(16/.test(m.shape?.corners) ? 18 : /살짝/.test(m.shape?.corners) ? 5 : 0;
  const rule = /굵은/.test(m.shape?.rules) ? 4 : /가는/.test(m.shape?.rules) ? 1.5 : /발광/.test(m.shape?.rules) ? 2 : 0;
  const t = { bg: p.bg, ink: p.ink, a: p.accent, s: p.support || p.accent, th: p.third || p.support || p.accent, tone: p.tone, E, I, corners, rule, glowRule: /발광/.test(m.shape?.rules || ''),
    disp: m.fonts.display.family, dispW: m.fonts.display.weight || 700, body: m.fonts.body.family, ko: m.fonts.korean?.family || 'Noto Sans KR' };
  const READ_KO = ['Noto Sans KR', 'IBM Plex Sans KR', 'Gothic A1', 'Nanum Gothic', 'Gowun Dodum', 'Nanum Myeongjo', 'Gowun Batang', 'Hahmlet', 'Noto Serif KR', 'Pretendard'];
  t.koBody = READ_KO.includes(t.ko) ? t.ko : m.fonts.korean?.group === 'myeongjo' ? 'Gowun Batang' : 'Noto Sans KR'; // 본문 한글은 읽기 쉬운 글꼴만
  t.aText = best(t.bg, t.a, 3, t); // 글자로 쓸 강조색(대비 3 이상)
  t.css = [...new Set([t.disp, t.body, t.ko, t.koBody])].map(fontCss).join('\n');
  return t;
}
// 제목 효과(분위기 카드 효과 그대로)
function ttlFx(t, lat) {
  const f = [];
  if (lat && t.E.has('outline')) f.push(`-webkit-text-stroke:3px ${t.ink};color:transparent!important`);
  if (t.E.has('offsetShadow')) f.push(`text-shadow:6px 6px 0 ${t.a}`);
  if (t.E.has('glow')) f.push(`text-shadow:0 0 14px ${t.a},0 0 40px ${t.a}`);
  if (lat && t.E.has('chrome')) f.push(`background:linear-gradient(180deg,#fff 0%,${t.s} 45%,${t.ink} 55%,#fff 100%);-webkit-background-clip:text;color:transparent!important`);
  if (t.E.has('wideType')) f.push('letter-spacing:.16em');
  if (t.E.has('condensed')) f.push('letter-spacing:-.03em');
  return f.join(';');
}
function overlays(t, W, H) {
  let o = '';
  if (t.E.has('grain')) o += `<svg class="ov" width="${W}" height="${H}"><filter id="gn"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .35 0"/></filter><rect width="100%" height="100%" filter="url(#gn)"/></svg>`;
  if (t.E.has('scanline')) o += `<div class="ov" style="background:repeating-linear-gradient(0deg,#0000 0 3px,#0002 3px 4px)"></div>`;
  if (t.E.has('halftone')) o += `<div class="ov" style="background:radial-gradient(${t.a}55 1.5px,transparent 2px) 0 0/12px 12px;mask:linear-gradient(135deg,#000,transparent 60%)"></div>`;
  if (t.E.has('gridExposed')) o += `<div class="ov" style="background:linear-gradient(${t.ink}14 1px,transparent 1px) 0 0/60px 60px,linear-gradient(90deg,${t.ink}14 1px,transparent 1px) 0 0/60px 60px"></div>`;
  if (t.E.has('hud')) o += [[30, 30, 'border-left', 'border-top'], [W - 90, 30, 'border-right', 'border-top'], [30, H - 90, 'border-left', 'border-bottom'], [W - 90, H - 90, 'border-right', 'border-bottom']].map(([x, y, a, b]) => `<i class="ov" style="left:${x}px;top:${y}px;width:60px;height:60px;inset:auto;${a}:4px solid ${t.a};${b}:4px solid ${t.a}"></i>`).join('');
  if (t.E.has('starSparkle')) o += [[0.85, 0.12, 60], [0.08, 0.7, 40], [0.9, 0.82, 34]].map(([x, y, s]) => `<span class="ov" style="inset:auto;left:${x * W}px;top:${y * H}px;font-size:${s}px;color:${t.a}">✦</span>`).join('');
  if (t.E.has('perspectiveGrid')) o += `<svg class="ov" width="${W}" height="${H}" style="opacity:.5">${Array.from({ length: 13 }, (_, i) => `<line x1="${W / 2}" y1="${H * 0.62}" x2="${-W + i * W / 4}" y2="${H}" stroke="${t.a}" stroke-width="2"/>`).join('')}${Array.from({ length: 6 }, (_, i) => { const y = H * 0.62 + (H * 0.38) * (i / 6) ** 1.6; return `<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="${t.a}" stroke-width="2"/>`; }).join('')}</svg>`;
  return o;
}
const meshBg = (t) => (t.E.has('gradientMesh') ? `radial-gradient(circle at 15% 20%,${t.a}66,transparent 45%),radial-gradient(circle at 85% 80%,${t.s}66,transparent 45%),` : '');
const panel = (t, extra = '') => `border-radius:${Math.min(t.corners, 40)}px;${t.E.has('thickBorder') ? `border:6px solid ${t.ink};` : t.rule ? `border:${t.rule}px solid ${t.ink}33;` : ''}${t.E.has('glass') ? 'backdrop-filter:blur(10px);' : ''}${t.E.has('cutCorner') ? 'clip-path:polygon(0 0,calc(100% - 40px) 0,100% 40px,100% 100%,40px 100%,0 calc(100% - 40px));' : ''}${t.glowRule ? `box-shadow:0 0 18px ${t.a};` : ''}${extra}`;
// 사진 + 분위기 카드의 사진 처리
let blobN = 0;
function pic(t, ph, w, h, extra = '') {
  if (!ph) return `<div style="width:${w}px;height:${h}px;${extra};background:${meshBg(t)}linear-gradient(135deg,${t.a},${t.s});border-radius:${Math.min(t.corners, 30)}px"></div>`;
  const I = t.I; const r = I.has('circle') ? '50%' : I.has('rounded') ? '28px' : `${Math.min(t.corners, 24)}px`;
  const filt = [I.has('gray') || I.has('duotone') ? 'grayscale(1) contrast(1.1)' : '', I.has('halftonePhoto') ? 'contrast(1.3)' : ''].join(' ');
  const clip = I.has('shaped') ? `clip-path:path('M ${w * 0.1} ${h * 0.05} Q ${w * 0.5} ${-h * 0.05} ${w * 0.92} ${h * 0.08} Q ${w * 1.04} ${h * 0.5} ${w * 0.9} ${h * 0.95} Q ${w * 0.5} ${h * 1.04} ${w * 0.08} ${h * 0.92} Q ${-w * 0.04} ${h * 0.5} ${w * 0.1} ${h * 0.05} Z');` : '';
  const rot = I.has('rotated') ? 'transform:rotate(-3deg);' : '';
  const sh = I.has('glowFrame') ? `box-shadow:0 0 0 6px ${t.a},0 0 40px ${t.a};` : I.has('shadow') ? 'box-shadow:0 24px 50px #0005;' : I.has('cutoutSticker') ? 'box-shadow:0 0 0 12px #fff,0 16px 30px #0004;' : '';
  const tint = I.has('duotone') ? `<i style="position:absolute;inset:0;background:linear-gradient(135deg,${t.a},${t.s});mix-blend-mode:screen;opacity:.75"></i>` : I.has('tinted') ? `<i style="position:absolute;inset:0;background:${t.a};mix-blend-mode:multiply;opacity:.45"></i>` : '';
  const ht = I.has('halftonePhoto') ? `<i style="position:absolute;inset:0;background:radial-gradient(#0006 1.2px,transparent 1.6px) 0 0/7px 7px"></i>` : '';
  const gl = I.has('glitchPhoto') ? `<img src="file://${ph.src}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;mix-blend-mode:screen;opacity:.5;transform:translateX(10px);filter:hue-rotate(160deg)">` : '';
  const ov = I.has('overlap') ? `<i style="position:absolute;left:24px;top:24px;width:${w}px;height:${h}px;border:4px solid ${t.a};border-radius:${r};z-index:-1"></i>` : '';
  return `<div style="position:relative;width:${w}px;height:${h}px;${rot}${extra}">${ov}<div style="position:absolute;inset:0;overflow:hidden;border-radius:${r};${clip}${sh}"><img src="file://${ph.src}" style="width:100%;height:100%;object-fit:cover;filter:${filt || 'none'}">${tint}${ht}${gl}</div></div>`;
}
const T = (t, s) => esc(s);
const KOT = (t) => `'${t.ko}','Noto Sans KR',sans-serif`, KO = (t) => `'${t.koBody}','Noto Sans KR',sans-serif`, LAT = (t) => `'${t.disp}','${t.ko}',sans-serif`, BODY = (t) => `'${t.body}','Noto Sans KR',sans-serif`;

// ---------- 틀 16가지 ----------
const FORMAT = { square: [1080, 1080], poster: [1080, 1350], story: [1080, 1920], wide: [1920, 1080], a4: [1240, 1754] };
const L = {
  // c13 폴더 창
  tabsWindow: { f: 'square', kinds: ['insta', 'invite', 'menu'], from: 'c13', html: (t, x, ph) => { const tabs = [t.a, t.s, t.th, t.bg]; return `
    <div class="fill" style="background:${meshBg(t)}${t.a}"></div>${tabs.map((c, i) => `<div style="position:absolute;left:${50 + i * 230}px;top:40px;width:220px;height:80px;background:${i ? c : t.bg};border:4px solid ${t.ink};border-radius:20px 20px 0 0;z-index:${i ? 1 : 3}">${i ? '' : `<span style="display:block;padding:18px 28px;font:600 26px ${BODY(t)};color:${t.ink}">✦ ${esc(x.en.split(' ')[0])}</span>`}</div>`).join('')}
    <div style="position:absolute;left:30px;right:30px;top:116px;bottom:30px;background:${t.bg};border:4px solid ${t.ink};border-radius:0 22px 22px 22px;z-index:2"></div>
    <div class="z" style="left:90px;right:90px;top:190px;height:76px;border:4px solid ${t.ink};display:flex;align-items:center;justify-content:center;font:500 32px ${KO(t)};color:${t.ink}">${esc(x.koSub)}</div>
    <h1 class="z ttl fit" style="left:70px;right:70px;top:310px;height:300px;text-align:center;font:900 120px/1.1 ${KOT(t)};color:${t.ink}"><span style="color:${t.aText}">${esc(x.ko.split(' ')[0])}</span><br>${esc(x.ko.split(' ').slice(1).join(' ') || x.en)}</h1>
    ${ph ? `<div class="z" style="left:620px;top:660px">${pic(t, ph, 360, 300)}</div>` : ''}
    <div class="z" style="left:90px;top:660px;width:${ph ? 480 : 900}px;display:flex;flex-direction:column;gap:18px">${x.items.slice(0, 4).map((s) => `<div style="border:4px solid ${t.ink};border-radius:60px;padding:14px 30px;font:500 32px ${KO(t)};color:${t.ink};background:${t.bg}">☑ ${esc(s)}</div>`).join('')}</div>`; } },
  // c14 리본 · 타원
  ribbonOval: { f: 'square', kinds: ['invite', 'insta'], from: 'c14', html: (t, x, ph) => `
    <div class="fill" style="background:${meshBg(t)}linear-gradient(135deg,${t.a}55,${t.bg} 50%,${t.s}55)"></div>
    <svg class="z" style="left:340px;top:40px" width="400" height="200" viewBox="0 0 200 100"><path d="M100,44 C70,0 10,4 12,40 C14,70 60,66 100,52 Z M100,44 C130,0 190,4 188,40 C186,70 140,66 100,52Z" fill="${t.a}" stroke="${t.ink}" stroke-width="2"/><path d="M92,52 L70,98 L100,56 L130,98 L108,52" fill="${t.a}" stroke="${t.ink}" stroke-width="2"/><rect x="88" y="38" width="24" height="20" rx="8" fill="${t.s}" stroke="${t.ink}" stroke-width="2"/></svg>
    <div class="z" style="left:90px;top:200px;width:900px;height:640px;border-radius:50%;background:${t.bg};border:8px solid ${t.a};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;${t.E.has('glass') ? 'opacity:.95' : ''}">
      <p style="font:400 64px ${LAT(t)};color:${t.aText};font-style:italic">${esc(x.en)}</p><h1 class="ttl lat fit" style="width:760px;height:190px;font:700 110px/1.15 ${KOT(t)};color:${t.ink}">${esc(x.ko)}</h1><div style="width:600px;border-top:2px solid ${t.ink}66;margin:16px 0"></div><p style="font:400 32px ${KOT(t)};color:${t.ink}">✦ ${esc(x.koSub)} ✦</p></div>
    ${ph ? `<div class="z" style="left:40px;top:760px">${pic(t, { ...ph }, 260, 260, 'border-radius:50%')}</div>` : ''}
    <div class="z" style="left:0;right:0;top:900px;display:flex;justify-content:center;gap:16px;flex-wrap:wrap;padding:0 300px">${x.info.map((s) => `<span style="background:${t.bg};border:2px solid ${t.ink};border-radius:40px;padding:8px 22px;font:500 26px ${KO(t)};color:${t.ink}">${esc(s)}</span>`).join('')}</div>` },
  // c15 그로테스크 + 번짐
  grotesqueGlow: { f: 'poster', kinds: ['poster', 'insta'], from: 'c15', html: (t, x, ph) => `
    <div class="fill" style="background:${t.bg}"></div><div class="fill" style="background:radial-gradient(circle at 70% 8%,${t.a}88,transparent 40%),radial-gradient(circle at 10% 95%,${t.s}55,transparent 40%)"></div>
    <p class="z" style="left:60px;top:50px;font:700 26px ${BODY(t)};color:${t.ink}">■ ${esc(x.topic)}</p><p class="z" style="right:60px;top:50px;font:400 26px ${BODY(t)};color:${t.ink}">${esc(x.enInfo[0])}</p>
    <h1 class="z ttl lat fit" style="left:50px;right:50px;top:200px;height:460px;font:${t.dispW} 180px/0.9 ${LAT(t)};color:${t.ink};letter-spacing:-.02em">${esc(x.en).replace(' ', '<br>')}</h1>
    <h2 class="z fit" style="left:60px;width:620px;top:700px;height:130px;font:800 64px/1.15 ${KO(t)};color:${t.aText}">${esc(x.ko)}</h2><p class="z" style="left:700px;right:60px;top:710px;font:400 26px/1.6 ${BODY(t)};color:${t.ink}">${esc(x.koSub)}</p>
    ${ph ? `<div class="z" style="left:60px;top:860px">${pic(t, ph, 960, 280)}</div>` : `<div class="z" style="left:60px;right:60px;top:880px;display:flex;flex-wrap:wrap;gap:16px">${x.items.map((s, i) => `<span style="border:2px solid ${t.ink};border-radius:50px;padding:14px 32px;font:700 34px ${BODY(t)};color:${t.ink};background:${i ? 'transparent' : t.a + '55'}">${esc(s)}</span>`).join('')}</div>`}
    <div class="z" style="left:60px;right:60px;top:1190px;border-top:2px solid ${t.ink}"></div>${x.info.map((s, i) => `<p class="z" style="left:${60 + i * 330}px;top:1220px;width:310px;font:700 26px ${KO(t)};color:${t.ink}">${esc(s)}</p>`).join('')}` },
  // c16 흑백 칸선 틀 + 잎 그림자
  leafFrame: { f: 'a4', kinds: ['poster', 'menu'], from: 'c16', html: (t, x, ph) => `
    <div class="fill" style="background:linear-gradient(160deg,${t.bg},${t.bg}ee)"></div><svg class="fill" width="1240" height="1754"><filter id="bl"><feGaussianBlur stdDeviation="26"/></filter><g filter="url(#bl)" opacity=".14" fill="${t.ink}">${Array.from({ length: 12 }, (_, i) => `<ellipse cx="${700 + (i * 97) % 520}" cy="${(i * 173) % 700}" rx="80" ry="28" transform="rotate(${i * 37} ${700 + (i * 97) % 520} ${(i * 173) % 700})"/>`).join('')}</g></svg>
    <div class="z" style="inset:30px;border:2px solid ${t.ink}"></div><div class="z" style="left:30px;right:30px;top:140px;border-top:2px solid ${t.ink}"></div>
    <p class="z" style="left:0;right:0;top:60px;text-align:center;font:500 30px ${BODY(t)};color:${t.ink}">${esc(x.enInfo[0])} | ${esc(x.topic)}</p>
    <p class="z" style="left:90px;top:200px;font:500 48px ${KOT(t)};color:${t.ink}">${esc(x.koSub)}</p><h1 class="z ttl lat fit" style="left:80px;right:80px;top:280px;height:400px;font:900 190px/0.95 ${LAT(t)};color:${t.ink}">${esc(x.en).replace(' ', '<br>')}</h1>
    ${ph ? `<div class="z" style="left:90px;top:720px">${pic(t, ph, 1060, 520)}</div>` : `<div class="z" style="left:90px;right:90px;top:740px;display:grid;grid-template-columns:1fr 1fr;gap:24px">${x.items.map((s, i) => `<div style="border:2px solid ${t.ink};padding:28px;font:700 44px ${KO(t)};color:${t.ink}"><span style="display:inline-block;background:${t.ink};color:${t.bg};border-radius:30px;padding:2px 20px;font:500 26px ${BODY(t)};margin-right:16px">${String(i + 1).padStart(2, '0')}</span>${esc(s)}</div>`).join('')}</div>`}
    <h2 class="z fit" style="left:90px;right:90px;top:1300px;height:110px;font:800 80px ${KO(t)};color:${t.aText}">${esc(x.ko)}</h2>
    <div class="z" style="left:30px;right:220px;top:1500px;border-top:2px solid ${t.ink}"></div><div class="z" style="right:220px;top:1500px;bottom:30px;border-left:2px solid ${t.ink}"></div>
    <div class="z" style="left:90px;top:1580px;display:flex;gap:40px;font:500 30px ${KO(t)};color:${t.ink}">${x.info.map((s) => `<span>${esc(s)}</span>`).join('<span>|</span>')}</div>
    <span class="z" style="right:60px;top:1560px;width:130px;height:130px;border-radius:50%;background:${t.ink};color:${t.bg};display:flex;align-items:center;justify-content:center;font:300 70px sans-serif">→</span>` },
  // c10 젖빛 알약 (세로 스토리)
  frostPill: { f: 'story', kinds: ['insta', 'invite'], from: 'c10', html: (t, x, ph) => `
    <div class="fill" style="background:radial-gradient(ellipse at 50% 40%,${t.a}55,transparent 60%),${t.bg}"></div><div class="z" style="left:0;top:0;bottom:0;width:26px;background:${t.a}"></div>
    <div class="z" style="left:90px;right:90px;top:180px;height:420px;border-radius:210px;background:${t.bg}e6;box-shadow:0 40px 80px #0003,inset 0 2px 0 #fff8;display:flex;flex-direction:column;align-items:center;justify-content:center;${panel(t, 'border-radius:210px')}">
      <p style="font:300 56px ${KOT(t)};color:${t.ink}">${esc(x.koSub.slice(0, 16))}</p><h1 class="ttl fit" style="width:780px;height:150px;text-align:center;font:800 110px ${KOT(t)};color:${t.aText}">${esc(x.ko)}</h1></div>
    ${ph ? `<div class="z" style="left:340px;top:680px">${pic(t, ph, 400, 400, 'border-radius:50%')}</div>` : `<p class="z" style="left:0;right:0;top:700px;text-align:center;font:${t.dispW} 120px ${LAT(t)};color:${t.ink}">${esc(x.en)}</p>`}
    <div class="z" style="left:120px;right:120px;top:1160px;display:flex;flex-direction:column;gap:30px">${x.items.slice(0, 5).map((s, i) => `<div style="display:flex;align-items:center;gap:36px"><span style="flex:none;width:96px;height:96px;border-radius:50%;background:${[t.bg, t.s, t.a, t.ink, t.ink][i]};color:${onC([t.bg, t.s, t.a, t.ink, t.ink][i], t)};border:2px solid ${t.ink}33;display:flex;align-items:center;justify-content:center;font:600 44px 'Cormorant Garamond',serif">${String(i + 1).padStart(2, '0')}</span><span style="font:500 46px ${KO(t)};color:${t.ink}">${esc(s)}</span></div>`).join('')}</div>
    <p class="z" style="left:0;right:0;top:1800px;text-align:center;font:500 30px ${KO(t)};color:${t.ink}">${x.info.map(esc).join('  ·  ')}</p>` },
  // c11 점선 제목 + 핀
  dottedPins: { f: 'square', kinds: ['insta', 'menu'], from: 'c11', html: (t, x) => `
    <div class="fill" style="background:${meshBg(t)}${t.bg}"></div><div class="z" style="left:0;top:0;bottom:0;width:28px;background:${t.a}"></div><div class="z" style="left:760px;top:-180px;width:480px;height:480px;border-radius:50%;background:${t.a}33"></div><div class="z" style="left:860px;top:-80px;width:380px;height:380px;border-radius:50%;border:5px solid ${t.ink}22"></div>
    <h1 class="z ttl fit" style="left:90px;right:240px;top:90px;height:130px;font:800 96px ${KOT(t)};color:${t.aText}">${esc(x.ko)}</h1><div class="z" style="left:90px;right:90px;top:240px;border-top:4px dashed ${t.a}88"></div><span class="z" style="left:90px;top:270px;border:3px solid ${t.aText};border-radius:40px;padding:6px 30px;font:500 30px ${BODY(t)};color:${t.aText}">${esc(x.en)}</span>
    <p class="z" style="left:90px;right:90px;top:360px;font:400 34px ${KO(t)};color:${t.ink}">${esc(x.koSub)}</p>
    <div class="z" style="left:70px;right:70px;top:480px;display:flex;justify-content:space-between">${x.items.slice(0, 4).map((s, i) => `<div style="width:220px;text-align:center"><svg width="180" height="220" viewBox="0 0 240 290"><path d="M120,284 L80,212 A110,110 0 1 1 160,212 Z" fill="${[t.a, t.s, t.th, t.a][i]}"/><circle cx="120" cy="116" r="78" fill="${t.bg}"/></svg><div style="margin:-170px auto 0;width:100px;height:100px;display:flex;align-items:center;justify-content:center">${icon(t, ['star', 'heart', 'bulb', 'flag'][i], 70, t.ink)}</div><p style="margin-top:96px;font:700 36px ${KO(t)};color:${t.ink}">${esc(s)}</p></div>`).join('')}</div>
    <div class="z" style="left:90px;right:90px;top:940px;display:flex;gap:20px;justify-content:center">${x.info.map((s) => `<span style="background:${t.a}33;border-radius:40px;padding:10px 26px;font:500 28px ${KO(t)};color:${t.ink}">${esc(s)}</span>`).join('')}</div>` },
  // c12 하늘 띠 배너
  skyBand: { f: 'wide', kinds: ['yt', 'poster'], from: 'c12', html: (t, x, ph) => `
    <div class="fill" style="background:${t.bg}"></div><div class="z" style="left:180px;top:0;right:0;height:760px;background:${meshBg(t)}${t.a}"></div><div class="z" style="left:0;top:0;width:190px;bottom:0;background:linear-gradient(90deg,${t.ink}22,${t.ink}08)"></div>
    <div class="z" style="left:-140px;top:330px;width:620px;height:96px;background:linear-gradient(180deg,${t.bg},${t.s});transform:rotate(30deg);box-shadow:0 30px 40px #0003"></div>
    <p class="z" style="right:50px;top:40px;background:${t.bg};padding:14px 40px;font:700 28px ${BODY(t)};color:${t.ink}">${esc(x.topic)}</p>
    <div class="z" style="left:300px;width:${ph ? 900 : 1500}px;top:180px;text-align:${ph ? 'left' : 'center'}"><span style="display:inline-block;border:3px solid ${onC(t.a, t)};border-radius:60px;padding:10px 50px;font:300 44px ${KO(t)};color:${onC(t.a, t)}">${esc(x.koSub)}</span>
      <h1 class="ttl lat fit" style="height:330px;font:${t.dispW} 150px/1.02 ${LAT(t)};color:${onC(t.a, t)};margin-top:30px">${esc(x.en)}</h1></div>
    ${ph ? `<div class="z" style="left:1260px;top:150px">${pic(t, ph, 560, 560)}</div>` : ''}
    <h2 class="z fit" style="left:300px;right:80px;top:800px;height:110px;font:800 84px ${KO(t)};color:${t.ink}">${esc(x.ko)}</h2><p class="z" style="left:300px;top:940px;font:500 32px ${KO(t)};color:${t.ink}">${x.info.map(esc).join('   ·   ')}</p>` },
  // c06 3D 무대 방
  stageRoom: { f: 'poster', kinds: ['poster'], from: 'c06', html: (t, x) => `
    <svg class="fill" width="1080" height="1350"><defs><linearGradient id="wl" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${t.a}"/><stop offset="1" stop-color="${t.s}"/></linearGradient></defs><rect width="1080" height="1350" fill="${t.bg}"/><polygon points="0,0 220,200 220,1000 0,1350" fill="${t.ink}22"/><polygon points="1080,0 860,200 860,1000 1080,1350" fill="${t.ink}22"/><polygon points="220,1000 860,1000 1080,1350 0,1350" fill="${t.ink}33"/><rect x="220" y="200" width="640" height="800" fill="url(#wl)"/><polygon points="0,0 1080,0 860,200 220,200" fill="${t.ink}11"/>
      <ellipse cx="540" cy="1080" rx="300" ry="40" fill="#fff" opacity=".18"/><path d="M860,240 L760,560 L960,560 Z" fill="#fff" opacity=".12"/><circle cx="860" cy="230" r="26" fill="${t.ink}"/></svg>
    <p class="z" style="left:0;right:0;top:250px;text-align:center;font:500 32px ${BODY(t)};color:${onC(t.a, t)};letter-spacing:.3em">${esc(x.enInfo[0])}</p><h1 class="z ttl fit" style="left:240px;right:240px;top:330px;height:420px;text-align:center;font:900 130px/1.05 ${KOT(t)};color:${onC(t.a, t)}">${esc(x.ko).replace(' ', '<br>')}</h1>
    <p class="z" style="left:240px;right:240px;top:800px;text-align:center;font:400 30px ${KO(t)};color:${onC(t.s, t)}">${esc(x.koSub)}</p>
    <div class="z" style="left:0;right:0;top:1150px;display:flex;justify-content:center;gap:40px;font:700 32px ${KO(t)};color:${t.ink}">${x.info.map((s) => `<span>${esc(s)}</span>`).join('<span>·</span>')}</div>` },
  // c07 검정 + 빛 번짐 큰 영문 (썸네일)
  darkGlow: { f: 'wide', kinds: ['yt'], from: 'c07', html: (t, x) => `
    <div class="fill" style="background:#07070b"></div><div class="fill" style="background:radial-gradient(circle at 85% 20%,${t.a}cc,transparent 40%),radial-gradient(circle at 10% 100%,${t.s}88,transparent 40%)"></div>
    <p class="z" style="left:90px;top:70px;font:600 30px ${BODY(t)};color:#fff"><span style="background:${t.a};color:${onC(t.a, { ink: '#111', bg: '#fff' })};padding:2px 14px;margin-right:14px">01</span>${esc(x.topic)}</p>
    <h1 class="z ttl lat fit" style="left:80px;right:80px;top:200px;height:520px;font:${t.dispW} 230px/0.92 ${LAT(t)};background:linear-gradient(90deg,${t.a},#fff 60%);-webkit-background-clip:text;color:transparent">${esc(x.en).replace(' ', '<br>')}</h1>
    <h2 class="z fit" style="left:90px;width:1100px;top:780px;height:110px;font:900 90px ${KO(t)};color:#fff">${esc(x.ko)}</h2><p class="z" style="left:90px;top:930px;font:400 34px ${KO(t)};color:#ccc">${esc(x.koSub)}</p>
    <div class="z" style="right:90px;top:800px;display:flex;flex-direction:column;gap:14px;align-items:flex-end">${x.items.slice(0, 3).map((s) => `<span style="border:2px solid ${t.a};border-radius:40px;padding:8px 26px;font:600 30px ${KO(t)};color:#fff">${esc(s)}</span>`).join('')}</div>` },
  // c08 흐르는 띠 (스토리)
  ribbonSwoosh: { f: 'story', kinds: ['poster', 'insta'], from: 'c08', html: (t, x) => `
    <div class="fill" style="background:${t.tone === 'dark' ? t.bg : '#0b0b12'}"></div><svg class="fill" width="1080" height="1920">${Array.from({ length: 18 }, (_, i) => `<path d="M-200,${1300 + i * 14} C300,${1000 + i * 30} 600,${1750 - i * 20} 1300,${1350 + i * 18}" fill="none" stroke="${[t.a, t.s][i % 2]}" stroke-width="${10 - i * 0.4}" opacity="${0.9 - i * 0.04}"/>`).join('')}</svg>
    <p class="z" style="left:0;right:0;top:300px;text-align:center;font:700 30px ${BODY(t)};background:linear-gradient(90deg,${t.a},${t.s});-webkit-background-clip:text;color:transparent;letter-spacing:.2em">CHAPTER.${String(1 + Math.floor(R() * 9)).padStart(2, '0')}</p>
    <h1 class="z ttl fit" style="left:90px;right:90px;top:380px;height:380px;text-align:center;font:300 150px/1.15 ${KOT(t)};color:#fff">${esc(x.ko).replace(' ', '<br>')}</h1><p class="z" style="left:90px;right:90px;top:800px;text-align:center;font:400 36px ${KOT(t)};color:#bbb">${esc(x.koSub)}</p>
    <div class="z" style="left:140px;right:140px;top:920px;display:grid;grid-template-columns:1fr 1fr;gap:20px">${x.items.slice(0, 4).map((s, i) => `<div style="border:2px solid #fff3;border-radius:${Math.min(t.corners, 24)}px;padding:26px;text-align:center;font:600 38px ${KO(t)};color:#fff;background:#ffffff0d"><span style="display:block;font:700 24px ${BODY(t)};color:${[t.a, t.s][i % 2]}">0${i + 1}</span>${esc(s)}</div>`).join('')}</div>
    <p class="z" style="left:0;right:0;top:1820px;text-align:center;font:500 30px ${KO(t)};color:#ddd">${x.info.map(esc).join('  ·  ')}</p>` },
  // c09 숯색 + 아치 사진 + 장식 세리프
  serifArch: { f: 'poster', kinds: ['invite', 'poster'], from: 'c09', html: (t, x, ph) => `
    <div class="fill" style="background:${t.tone === 'dark' ? t.bg : '#2b2b2b'}"></div><p class="z" style="left:60px;right:60px;top:40px;display:flex;justify-content:space-between;font:400 24px ${BODY(t)};color:#ddd"><span>☰ ${esc(x.topic)}</span><span>${x.enItems.slice(0, 3).map(esc).join(' • ')}</span><span>✕</span></p>
    <div class="z" style="left:300px;top:150px;width:480px;height:640px;border-radius:240px 240px 0 0;overflow:hidden;border:3px solid #fff">${ph ? pic({ ...t, I: new Set([...t.I].filter((v) => !['circle', 'rounded', 'shaped', 'rotated', 'overlap'].includes(v))) }, ph, 480, 640) : `<div style="width:100%;height:100%;background:radial-gradient(circle at 50% 70%,${t.a},${t.s} 60%,#222)"></div>`}</div>
    <span class="z" style="left:240px;top:130px;font-size:60px;color:${t.a}">✦</span><span class="z" style="left:800px;top:700px;font-size:44px;color:#fff">✦</span>
    <h1 class="z ttl lat fit" style="left:60px;right:60px;top:820px;height:220px;text-align:center;font:400 150px/1 ${LAT(t)};color:#fff">${esc(x.en)}</h1><p class="z" style="left:0;right:0;top:1060px;text-align:center;font:500 48px ${KOT(t)};color:${t.a}">${esc(x.ko)}</p>
    <div class="z" style="left:240px;right:240px;top:1150px;border:2px solid #fff;border-radius:60px;padding:14px;text-align:center;font:400 28px ${KO(t)};color:#fff">${x.info.map(esc).join(' · ')}</div>` },
  // c01 빛 선 (가로)
  lightLines: { f: 'wide', kinds: ['yt', 'poster'], from: 'c01', html: (t, x) => `
    <div class="fill" style="background:${t.tone === 'dark' ? t.bg : '#0c1424'}"></div><svg class="fill" width="1920" height="1080"><defs><filter id="gl"><feGaussianBlur stdDeviation="6"/></filter></defs>${[[t.a, 'M-50,820 C500,700 900,980 1980,600'], [t.s, 'M-50,300 C700,420 1100,120 1980,260'], ['#fff', 'M300,1130 C700,800 1300,900 1700,-50']].map(([c, d]) => `<path d="${d}" stroke="${c}" stroke-width="10" fill="none" filter="url(#gl)" opacity=".8"/><path d="${d}" stroke="${c}" stroke-width="3" fill="none"/>`).join('')}</svg>
    <p class="z" style="left:120px;top:150px;font:700 30px ${BODY(t)};color:${best('#0c1424', t.a, 4.5)};letter-spacing:.2em">${esc(x.topic)} · ${esc(x.enInfo[0])}</p><h1 class="z ttl lat fit" style="left:110px;width:1200px;top:220px;height:300px;font:${t.dispW} 160px/1 ${LAT(t)};color:#fff">${esc(x.en)}</h1>
    <h2 class="z fit" style="left:120px;width:1100px;top:540px;height:110px;font:800 80px ${KO(t)};color:#fff">${esc(x.ko)}</h2>
    <div class="z" style="left:120px;top:760px;display:flex;gap:30px">${x.items.slice(0, 3).map((s, i) => `<div style="width:340px;padding:24px 30px;background:#ffffff12;border-left:6px solid ${[t.a, t.s, '#fff'][i]};${panel(t)}"><b style="display:block;font:800 60px ${LAT(t)};color:${best('#1c2434', [t.a, t.s, '#fff'][i], 3)}">0${i + 1}</b><span style="font:600 34px ${KO(t)};color:#fff">${esc(s)}</span></div>`).join('')}</div>` },
  // c02 한 색 5단계 + 결론 알약 (카드뉴스)
  monoShades: { f: 'poster', kinds: ['insta', 'poster'], from: 'c02', html: (t, x) => { let dk = mixHex(t.a, '#000000', 0.2); for (let i = 0; i < 8 && cr(dk, '#ffffff') < 4.5; i++) dk = mixHex(dk, '#000000', 0.2);
    const sh = [mixHex(t.a, '#ffffff', 0.7), mixHex(t.a, '#ffffff', 0.5), mixHex(t.a, '#ffffff', 0.25), t.a, dk]; const fg = (c) => best(c, '#222222', 4.5); return `
    <div class="fill" style="background:#fff"></div><div class="z" style="left:0;right:0;top:0;height:300px;background:${dk}"></div>
    <p class="z" style="left:70px;top:70px;font:600 28px ${BODY(t)};color:#fff">${esc(x.topic)}</p><h1 class="z ttl fit" style="left:70px;right:70px;top:120px;height:150px;font:900 110px ${KOT(t)};color:#fff">${esc(x.ko)}</h1>
    <p class="z" style="left:70px;right:70px;top:340px;font:400 34px ${KO(t)};color:#333">${esc(x.koSub)}</p>
    <div class="z" style="left:70px;right:70px;top:440px;display:flex;flex-direction:column;gap:14px">${x.items.slice(0, 5).map((s, i) => `<div style="display:flex;align-items:center;height:118px;background:${sh[4 - i]};border-radius:${Math.min(t.corners, 20)}px;padding:0 40px;gap:30px"><b style="font:800 56px ${LAT(t)};color:${fg(sh[4 - i])}">${i + 1}</b><span style="font:700 44px ${KO(t)};color:${fg(sh[4 - i])}">${esc(s)}</span><span style="margin-left:auto;font:500 26px ${BODY(t)};color:${fg(sh[4 - i])}">${esc(x.enItems[i] || '')}</span></div>`).join('')}</div>
    <div class="z" style="left:70px;right:70px;top:1180px;height:100px;border-radius:50px;background:${dk};display:flex;align-items:center;justify-content:center;font:700 36px ${KO(t)};color:#fff">→ ${esc(x.info[0])}</div>`; } },
  // c03 브랜드 가이드 한 장 (메뉴판 · 안내문)
  specSheet: { f: 'a4', kinds: ['menu', 'poster'], from: 'c03', html: (t, x, ph) => `
    <div class="fill" style="background:${t.bg}"></div><div class="z" style="left:0;top:0;width:420px;bottom:0;background:${t.ink}0d"></div>
    <p class="z" style="left:70px;top:70px;font:700 30px ${BODY(t)};color:${t.aText}">BS 01</p><p class="z" style="left:70px;top:120px;width:300px;font:400 26px/1.6 ${KO(t)};color:${t.ink}">${esc(x.koSub)}</p>
    <svg class="z" style="left:90px;top:330px" width="240" height="240"><circle cx="120" cy="120" r="110" fill="${t.a}"/><circle cx="120" cy="120" r="60" fill="${t.bg}"/><rect x="110" y="0" width="20" height="240" fill="${t.ink}"/></svg>
    <div class="z" style="left:70px;top:640px;width:300px">${[t.bg, t.ink, t.a, t.s].map((c) => `<div style="display:flex;align-items:center;gap:16px;margin-bottom:14px"><i style="width:60px;height:60px;background:${c};border:2px solid ${t.ink}33;border-radius:${Math.min(t.corners, 30)}px"></i><code style="font:500 22px monospace;color:${t.ink}">${c}</code></div>`).join('')}</div>
    <p class="z" style="left:70px;top:1000px;width:300px;font:400 22px/1.7 ${BODY(t)};color:${t.ink}">Display — ${esc(t.disp)}<br>Body — ${esc(t.body)}<br>한글 — ${esc(t.ko)}</p>
    <h1 class="z ttl lat fit" style="left:480px;right:70px;top:80px;height:300px;font:${t.dispW} 150px/0.95 ${LAT(t)};color:${t.ink}">${esc(x.en)}</h1><h2 class="z fit" style="left:480px;right:70px;top:400px;height:110px;font:800 84px ${KOT(t)};color:${t.aText}">${esc(x.ko)}</h2>
    ${ph ? `<div class="z" style="left:480px;top:560px">${pic(t, ph, 690, 420)}</div>` : ''}
    <div class="z" style="left:480px;right:70px;top:${ph ? 1020 : 580}px">${x.items.map((s, i) => `<div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:${t.rule || 1.5}px solid ${t.ink}55;padding:22px 0"><span style="font:700 44px ${KO(t)};color:${t.ink}"><b style="font:600 24px ${BODY(t)};color:${t.aText};margin-right:18px">${String(i + 1).padStart(2, '0')}</b>${esc(s)}</span><span style="font:400 26px ${BODY(t)};color:${t.ink}aa">${esc(x.enItems[i] || '')}</span></div>`).join('')}</div>
    <p class="z" style="left:480px;right:70px;top:1620px;font:500 28px ${KO(t)};color:${t.ink}">${x.info.map(esc).join('  |  ')}</p>` },
  // c04 파스텔 + 흰 판 + 점 셋
  pastelDots: { f: 'square', kinds: ['menu', 'insta', 'invite'], from: 'c04', html: (t, x, ph) => `
    <div class="fill" style="background:linear-gradient(135deg,color-mix(in srgb,${t.a} 45%,#fff),color-mix(in srgb,${t.s} 45%,#fff))"></div>
    <div class="z" style="left:70px;right:70px;top:70px;bottom:70px;background:#fff;${panel(t, `border-radius:${Math.min(Math.max(t.corners, 24), 50)}px`)};box-shadow:0 30px 60px #0002"></div>
    <div class="z" style="left:0;right:0;top:130px;display:flex;justify-content:center;gap:14px">${[t.a, t.s, t.th].map((c) => `<i style="width:20px;height:20px;border-radius:50%;background:${c}"></i>`).join('')}</div>
    <h1 class="z ttl fit" style="left:130px;right:130px;top:180px;height:150px;text-align:center;font:800 110px ${KOT(t)};color:#222">${esc(x.ko)}</h1><p class="z" style="left:130px;right:130px;top:340px;text-align:center;font:400 32px ${KOT(t)};color:#555">${esc(x.koSub)}</p>
    ${ph ? `<div class="z" style="left:130px;top:430px">${pic(t, ph, 360, 460)}</div>` : ''}
    <div class="z" style="left:${ph ? 540 : 180}px;right:${ph ? 130 : 180}px;top:440px">${x.items.slice(0, 5).map((s, i) => `<div style="display:flex;align-items:center;gap:22px;padding:16px 0;border-bottom:2px dotted #ccc"><i style="width:18px;height:18px;border-radius:50%;background:${[t.a, t.s, t.th][i % 3]};flex:none"></i><span style="font:600 38px ${KO(t)};color:#222">${esc(s)}</span></div>`).join('')}</div>
    <p class="z" style="left:0;right:0;top:940px;text-align:center;font:500 26px ${KO(t)};color:#666">${x.info.map(esc).join('  ·  ')}</p>` },
  // c05 사진 + 그라데이션 덮기 + 동심원
  ringsOverlay: { f: 'poster', kinds: ['insta', 'poster'], need: 'photo', from: 'c05', html: (t, x, ph) => `
    <div class="fill">${pic({ ...t, I: new Set(['gray']) }, ph, 1080, 1350)}</div><div class="fill" style="background:linear-gradient(135deg,${t.a}dd,${t.s}bb)"></div>${cr(mixHex(t.a, t.s, 0.5), '#ffffff') < 3 ? '<div class="fill" style="background:#0006"></div>' : ''}
    <svg class="fill" width="1080" height="1350">${[160, 260, 360, 460].map((r) => `<circle cx="820" cy="380" r="${r}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>`).join('')}<circle cx="820" cy="380" r="120" fill="#fff" fill-opacity=".2"/></svg>
    <p class="z" style="left:80px;top:80px;font:600 30px ${BODY(t)};color:#fff;letter-spacing:.2em">${esc(x.topic)}</p><b class="z" style="left:740px;top:320px;width:160px;text-align:center;font:800 100px ${LAT(t)};color:#fff">${x.items.length}</b>
    <h1 class="z ttl fit" style="left:80px;right:80px;top:640px;height:300px;font:900 140px/1.05 ${KOT(t)};color:#fff">${esc(x.ko)}</h1><p class="z" style="left:80px;right:200px;top:960px;font:400 38px ${KOT(t)};color:#fff">${esc(x.koSub)}</p>
    <div class="z" style="left:80px;right:80px;top:1130px;display:flex;flex-wrap:wrap;gap:14px">${x.info.map((s) => `<span style="border:2px solid #fff;border-radius:40px;padding:10px 26px;font:500 28px ${KO(t)};color:#fff">${esc(s)}</span>`).join('')}</div>` },
};

// ---------- 조합 고르기 ----------
const used = Object.fromEntries(Object.keys(L).map((k) => [k, 0])); const usedMood = new Set(); const plan = [];
for (const tp of shuffle(TOPICS)) {
  if (plan.length >= N) break;
  const phs = photosFor(tp);
  let cand = Object.entries(L).filter(([, v]) => v.kinds.includes(tp.kind) && (!v.need || phs.length));
  if (!cand.length) continue;
  const minU = Math.min(...cand.map(([k]) => used[k])); cand = cand.filter(([k]) => used[k] === minU);
  const [lk, lay] = pick(cand); if (used[lk] >= Math.ceil(N / 16) + 1) continue;
  const moods = pickMoods({ brief: `${tp.topic} ${tp.ko} ${tp.koSub}`, n: 6, seed: `${SEED}-${tp.topic}`, chosenOnly: false }).filter((m) => !usedMood.has(m.id));
  const m = moods[0]; if (!m) continue; usedMood.add(m.id); used[lk]++;
  plan.push({ no: plan.length + 1, layout: lk, from: lay.from, format: lay.f, topic: tp, mood: m.id, moodName: m.name, category: m.categoryName || m.category, photo: phs[0] || null });
}

// ---------- 그리기 ----------
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome' });
const log = [];
for (const p of plan) {
  const id = `m${String(p.no).padStart(2, '0')}`; if (ONLY && ONLY !== id) continue;
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'library/moods', p.mood + '.json'), 'utf8')); const t = style(m, p.topic); const [W, H] = FORMAT[p.format];
  const body = L[p.layout].html(t, p.topic, p.photo);
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>${fontFaces()}${t.css}*{box-sizing:border-box;margin:0;word-break:keep-all}body{width:${W}px;height:${H}px;overflow:hidden;position:relative;background:${t.bg}}
  .fill{position:absolute;inset:0}.fill>*{position:absolute;inset:0}.z{position:absolute;z-index:4}.ov{position:absolute;inset:0;z-index:6;pointer-events:none}.ttl{${ttlFx(t, false)}}.ttl.lat{${ttlFx(t, true)}}.fit{overflow:hidden}
  .cr{position:absolute;right:16px;bottom:8px;z-index:7;font:400 14px 'Noto Sans KR';color:${t.ink};opacity:.7;text-shadow:0 0 3px ${t.bg}}</style></head><body>${body}${overlays(t, W, H)}${p.photo ? `<p class="cr">Photo: ${esc(p.photo.cr)}</p>` : ''}
  <script>document.fonts.ready.then(()=>{for(const e of document.querySelectorAll('.fit')){let s=parseFloat(getComputedStyle(e).fontSize);for(let i=0;i<60&&(e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+2);i++){s*=0.95;e.style.fontSize=s+'px'}}document.body.dataset.ok=1})</script></body></html>`;
  const hf = path.join(OUT, 'html', `${id}.html`); fs.writeFileSync(hf, html);
  const pg = await b.newPage({ viewport: { width: W, height: H } }); await pg.goto('file://' + hf); await pg.waitForFunction(() => document.body.dataset.ok, null, { timeout: 15000 }).catch(() => {}); await pg.waitForTimeout(300);
  const issues = await pg.evaluate(([W, H]) => { const out = []; for (const e of document.querySelectorAll('.z')) { const r = e.getBoundingClientRect(); if (r.width && (r.right > W + 4 || r.bottom > H + 4 || r.left < -4) && !e.closest('svg') && e.tagName !== 'svg' && !/left:-|top:-/.test(e.getAttribute('style') || '')) out.push((e.textContent || e.tagName).trim().slice(0, 20)); } return out.slice(0, 3); }, [W, H]);
  await pg.screenshot({ path: path.join(OUT, 'png', `${id}.png`) }); await pg.close();
  log.push({ id, ...p, topic: p.topic.topic, title: p.topic.ko, photo: p.photo ? { file: path.relative(ROOT, p.photo.src), credit: p.photo.cr } : null, fonts: [t.disp, t.body, t.ko], effects: [...t.E], imageFx: [...t.I], issues });
  console.log(id, p.layout, p.format, p.topic.topic, '|', p.mood, issues.length ? '넘침 ' + issues.join(',') : '');
}
await b.close();
if (!ONLY) { fs.mkdirSync(path.join(ROOT, 'data/mix'), { recursive: true }); fs.writeFileSync(path.join(ROOT, 'data/mix/run-1218.json'), JSON.stringify(log, null, 1)); }
console.log('틀별', JSON.stringify(used));
