// 재질 글자용 글자 마스크(검은 바탕 흰 글자) 만들기. 한글 제목을 글꼴 윤곽(opentype.js)으로 그려 PNG로 저장한다.
//   node tools/comfy/masks.mjs [--themes christmas,pets] [--out workspace/comfy/masks]
// depth 용은 가장자리를 부드럽게 흐려(부푼 입체처럼), 선(canny) 용은 날카롭게 둔다.
// 단어는 자르지 않는다: 단어 단위로만 두 줄로 나눈다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as OT from 'opentype.js';
const opentype = OT.parse ? OT : OT.default;
import { openBrowser } from '../../src/browser.mjs';
import { getFonts } from '../../scripts/fonts/get.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const arg = (k, d) => (process.argv.includes('--' + k) ? process.argv[process.argv.indexOf('--' + k) + 1] : d);
export const W = 896, H = 1152;
// 재질마다 어울리는 글꼴: 통통한 재질은 둥근 글꼴, 네온·크롬은 굵은 고딕
const FONT_FOR = { snow: 'Jua-Regular.ttf', ice: 'BlackHanSans-Regular.ttf', fur: 'Jua-Regular.ttf', velvet: 'Jua-Regular.ttf', knit: 'Jua-Regular.ttf', balloon: 'BagelFatOne-Regular.ttf', chrome: 'BlackHanSans-Regular.ttf', flower: 'Jua-Regular.ttf', 'neon-glass': 'Jua-Regular.ttf', smoke: 'BlackHanSans-Regular.ttf', wood: 'DoHyeon-Regular.ttf', fire: 'BlackHanSans-Regular.ttf', brushpaint: 'BlackHanSans-Regular.ttf' };

const lines = (s) => { const w = s.split(/\s+/).filter(Boolean); if (w.length <= 1) return [s]; /* 띄어쓰기가 있으면 짧아도 두 줄로(글자를 크게) */ let best = null; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '); const d = Math.abs(a.length - b.length); if (!best || d < best[0]) best = [d, [a, b]]; } return best[1]; };

// 구도(layout) 4가지: 같은 재질이라도 판 구성이 달라지게(운영자: 구도·밀도까지 봐야 함)
//  center 가운데 두 줄 · left 왼쪽 정렬로 크게(판의 70%를 채움) · arc 위로 휜 한 줄 · tilt 원근으로 기울인 두 줄
export const LAYOUTS = ['center', 'left', 'arc', 'tilt'];
export function maskSVG(text, fontFile, soft, layout = 'center') {
  const buf = fs.readFileSync(path.join(ROOT, 'assets/fonts', fontFile)); const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length));
  const L = lines(text); const left = layout === 'left';
  // 줄마다 크기: left는 줄마다 폭을 꽉 채운다(짧은 줄이 더 커짐), 나머지는 짧은 줄을 최대 1.25배까지
  const boxW = W * (left ? .9 : .84), boxH = H * (left ? .36 : .62 / L.length); const gap = H * (left ? .02 : .04);
  const ps = L.map((l) => { const p = font.getPath(l, 0, 0, 100); const b = p.getBoundingBox(); return { l, b, s: Math.min(boxW / (b.x2 - b.x1), boxH / (b.y2 - b.y1)) }; });
  if (!left) { const s0 = Math.min(...ps.map((p) => p.s)); for (const p of ps) p.s = Math.min(p.s, s0 * 1.25); }
  const arc = layout === 'arc' && L.length > 1; // arc: 첫 줄은 위로 휜 호, 둘째 줄은 크게 곧게
  if (arc) ps[1].s = Math.min(W * .9 / (ps[1].b.x2 - ps[1].b.x1), H * .34 / (ps[1].b.y2 - ps[1].b.y1));
  const hs = ps.map((p) => (p.b.y2 - p.b.y1) * p.s); const tot = hs.reduce((a, b) => a + b, 0) + gap * (L.length - 1);
  let y = left ? H * .12 : (H - tot) / 2 + (arc ? H * .06 : 0); const parts = [];
  ps.forEach((p, i) => { const s = p.s; const w = (p.b.x2 - p.b.x1) * s;
    if (arc && i === 0) { // 글자마다 호 위에 돌려 놓기
      const chars = [...p.l]; const adv = chars.map((c) => font.getAdvanceWidth(c, 100 * s)); const totw = adv.reduce((a, b) => a + b, 0); const span = .7;
      const R = totw / span, cx = W / 2, cy = y + hs[i] + R * .92; let acc = 0;
      chars.forEach((c, k) => { const mid = acc + adv[k] / 2; acc += adv[k]; if (c === ' ') return; const th = -span / 2 + (mid / totw) * span;
        const gx = cx + R * Math.sin(th), gy = cy - R * Math.cos(th);
        parts.push(`<path d="${font.getPath(c, -adv[k] / 2, 0, 100 * s).toPathData(2)}" transform="translate(${gx.toFixed(1)} ${gy.toFixed(1)}) rotate(${(th * 180 / Math.PI).toFixed(2)})"/>`); });
    } else { const x = left ? W * .05 - p.b.x1 * s : (W - w) / 2 - p.b.x1 * s; parts.push(`<path d="${font.getPath(p.l, x, y - p.b.y1 * s, 100 * s).toPathData(2)}"/>`); }
    y += hs[i] + gap; });
  let g = parts.join('');
  if (layout === 'tilt') g = `<g transform="translate(${W / 2} ${H / 2}) rotate(-9) skewX(-8) scale(.92) translate(${-W / 2} ${-H / 2})">${g}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><filter id="b" x="-10%" y="-10%" width="120%" height="120%"><feMorphology operator="dilate" radius="${soft ? 6 : 0}"/><feGaussianBlur stdDeviation="${soft ? 14 : 0}"/></filter></defs><rect width="100%" height="100%" fill="#000"/><g fill="#fff" ${soft ? 'filter="url(#b)"' : ''}>${g}</g>${soft ? `<g fill="#fff" opacity=".55">${g}</g>` : ''}</svg>`;
}

export const loadThemes = () => ['themes100.json', 'themes-extra.json'].flatMap((f) => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'data/templates', f), 'utf8')).themes; } catch { return []; } });

// 장면 주문용 마스크: 장면마다 글꼴·구도가 다르다(materials.json scenes). 획이 뭉개지지 않게 날카롭게.
export async function makeSceneMasks({ ids, out }) {
  await getFonts();
  const T = Object.fromEntries(loadThemes().map((t) => [t.id, t]));
  const M = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/comfy/materials.json'), 'utf8'));
  fs.mkdirSync(out, { recursive: true }); const b = await openBrowser(); const pg = await b.newPage({ viewport: { width: W, height: H } }); const made = [];
  for (const id of ids) { const sc = M.scenes[id]; const theme = sc.theme || id; const t = T[theme]; if (!t) { console.log('주제 없음', theme); continue; }
    const type = sc.type || M.materials[sc.mat].type;
    for (const layout of sc.layouts) { const file = path.join(out, `${id}-${layout}.png`);
      await pg.setContent(`<body style="margin:0">${maskSVG(t.ko, sc.font || FONT_FOR[sc.mat] || 'Jua-Regular.ttf', false, layout)}</body>`); await pg.screenshot({ path: file });
      made.push({ sceneId: id, theme, ko: t.ko, en: t.en, mat: sc.mat, type, layout, file, posterStyle: sc.poster }); } }
  await b.close(); return made;
}

export async function makeMasks({ themes, out, layouts = ['center'], sharp = false }) {
  await getFonts();
  const T = loadThemes();
  const M = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/comfy/materials.json'), 'utf8'));
  fs.mkdirSync(out, { recursive: true }); const b = await openBrowser(); const pg = await b.newPage({ viewport: { width: W, height: H } }); const made = [];
  for (const t of T) {
    if (themes && !themes.includes(t.id)) continue; const mats = M.themes[t.id]; if (!mats) continue;
    for (const mat of mats) {
      const type = M.materials[mat].type; const soft = type === 'depth' && !sharp; // sharp: 장면 주문은 획이 뭉개지지 않게 날카로운 마스크
      for (const layout of layouts) { const file = path.join(out, `${t.id}-${mat}-${layout}.png`);
        await pg.setContent(`<body style="margin:0">${maskSVG(t.ko, (sharp && M.scenes?.[t.id]?.font) || FONT_FOR[mat] || 'Jua-Regular.ttf', soft, layout)}</body>`); await pg.screenshot({ path: file });
        made.push({ theme: t.id, ko: t.ko, en: t.en, mat, type, layout, file }); }
    }
  }
  await b.close(); return made;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const made = await makeMasks({ themes: arg('themes') ? arg('themes').split(',') : null, out: path.resolve(ROOT, arg('out', 'workspace/comfy/masks')), layouts: arg('layouts', LAYOUTS.join(',')).split(',') });
  console.log('마스크', made.length, '장');
}
