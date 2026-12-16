// 글자를 디자인으로 쓰는 기법의 공용 도구(12/16). 글자는 전부 opentype.js로 윤곽선(path)을 만들어 그린다 → 글꼴 설치·브라우저 글꼴 걱정 없이 크기·폭을 정확히 맞춘다.
// 글꼴: assets/fonts (google/fonts, OFL — git 제외, scripts/fonts/get.mjs + 이 파일 FONTS)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const FD = path.join(ROOT, 'assets/fonts');
const SYS = { notoSansKRBlack: '/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc', notoSerifKR: '/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc' };
const cache = {};
export function font(name) {
  if (cache[name]) return cache[name];
  const file = path.join(FD, name.endsWith('.ttf') ? name : name + '.ttf');
  const buf = fs.readFileSync(file);
  return (cache[name] = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)));
}
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// 글자 한 줄의 윤곽선과 실제 잉크 상자(bbox)
export function shape(f, text, size = 100, ls = 0) {
  const p = new opentype.Path(); let x = 0;
  const glyphs = f.stringToGlyphs(text);
  glyphs.forEach((g, i) => {
    const gp = g.getPath(x, 0, size); gp.commands.forEach((c) => p.commands.push(c));
    x += (g.advanceWidth / f.unitsPerEm) * size + ls;
    if (i < glyphs.length - 1) x += (f.getKerningValue(g, glyphs[i + 1]) / f.unitsPerEm) * size;
  });
  const b = p.getBoundingBox();
  return { d: p.toPathData(2), x1: b.x1, y1: b.y1, x2: b.x2, y2: b.y2, w: b.x2 - b.x1, h: b.y2 - b.y1, adv: x };
}
// 잉크 상자를 (x,y,w,h)에 맞추는 transform. mode: 'fill'(가로·세로 따로 = 꽉 맞추기), 'w'(폭 맞춤, 비율 유지), 'h'
export function fit(s, x, y, w, h, mode = 'fill', maxStretch = 9) {
  let sx = w / s.w, sy = h / s.h;
  if (mode === 'w') sy = sx; else if (mode === 'h') sx = sy;
  else { const r = sx / sy; if (r > maxStretch) sx = sy * maxStretch; if (r < 1 / maxStretch) sy = sx * maxStretch; }
  const tx = x + (w - s.w * sx) / 2 - s.x1 * sx, ty = y + (mode === 'w' ? 0 : (h - s.h * sy) / 2) - s.y1 * sy;
  return { t: `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)})`, sx, sy, w: s.w * sx, h: s.h * sy };
}
export function txt(fnt, text, x, y, w, h, attrs = '', mode = 'fill', ls = 0, maxStretch = 9) {
  const s = shape(font(fnt), text, 100, ls); const F = fit(s, x, y, w, h, mode, maxStretch);
  return `<path d="${s.d}" transform="${F.t}" ${attrs}/>`;
}
// 왼쪽 기준선에 크기 지정으로 쓰기(작은 정보 글씨)
export function line(fnt, text, x, y, size, attrs = '', anchor = 'start', ls = 0) {
  const s = shape(font(fnt), text, size, ls); const dx = anchor === 'end' ? -s.adv : anchor === 'middle' ? -s.adv / 2 : 0;
  return `<path d="${s.d}" transform="translate(${(x + dx).toFixed(2)} ${y.toFixed(2)})" ${attrs}/>`;
}
export const adv = (fnt, text, size, ls = 0) => shape(font(fnt), text, size, ls).adv;
// 입체 뽑기: 같은 윤곽을 (dx,dy) 방향으로 n번 겹쳐 옆면을 만든다
export function extrude(d, t, n, dx, dy, side, front, stroke, sw = 1.5) {
  let o = '';
  for (let k = n; k >= 1; k--) o += `<path d="${d}" transform="translate(${(dx * k).toFixed(2)} ${(dy * k).toFixed(2)}) ${t}" fill="${side}"/>`;
  o += `<path d="${d}" transform="translate(${(dx * n).toFixed(2)} ${(dy * n).toFixed(2)}) ${t}" fill="none" stroke="${stroke}" stroke-width="${sw}" vector-effect="non-scaling-stroke"/>`;
  return o + `<path d="${d}" transform="${t}" fill="${front}" stroke="${stroke}" stroke-width="${sw}" vector-effect="non-scaling-stroke"/>`;
}
export const grain = (op = 0.1, id = 'gr') => `<filter id="${id}"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${op} 0"/></filter>`;

export async function render(pages, outDir) {
  const { chromium } = await import('playwright-core');
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const pg = await b.newPage({ deviceScaleFactor: 1 });
  fs.mkdirSync(outDir, { recursive: true });
  for (const { name, svg, W, H } of pages) {
    await pg.setViewportSize({ width: W, height: H });
    await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`);
    await pg.screenshot({ path: path.join(outDir, name + '.png'), clip: { x: 0, y: 0, width: W, height: H } });
    console.log('그림', name);
  }
  await b.close();
}
