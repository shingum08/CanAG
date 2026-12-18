// 레이어 문서(canvaag-layer/0.1): 만들기(토큰화) · HTML로 되살리기 · PNG로 그리기 (12/19)
// 문서 = { format, source, canvas:{w,h}, tokens:{color:{c1:'#…'}, font:{f1:"'글꼴', sans-serif"}}, fonts:[@font-face…], layers:[…] }
// 레이어의 색 · 글꼴은 값이 아니라 토큰(var(--c1), var(--f1))을 가리킨다 → 토큰만 바꾸면 분위기가 통째로 바뀐다.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
export const { extractLayers } = require('./extract.cjs');
export const FORMAT = 'canvaag-layer/0.1';
// 저장소 안 파일은 '@root/…'로 적는다(다른 컴퓨터 · 다른 폴더에서도 그려지게). 그릴 때 실제 위치로 바꾼다.
export const ROOT = path.resolve(import.meta.dirname, '../..');
export const portable = (doc) => JSON.parse(JSON.stringify(doc).split(ROOT).join('@root'));
const unport = (s) => s.split('@root').join(ROOT);

const RGB = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/g;
const hex = (r, g, b) => '#' + [r, g, b].map((v) => (+v).toString(16).padStart(2, '0')).join('');
const area = (l) => (l.w || 0) * (l.h || 0);

// 날 레이어 → 문서. 색(rgb)과 글꼴 이름을 모아 토큰으로 바꾼다. svg 속 색 · 그림 주소는 그대로 둔다.
export function toDoc(raw, source = {}) {
  const weight = new Map(); const fweight = new Map();
  const addC = (str, w) => { for (const m of String(str).matchAll(RGB)) { if (m[4] === '0') continue; const h = hex(m[1], m[2], m[3]); weight.set(h, (weight.get(h) || 0) + w); } };
  for (const l of raw.layers) {
    const w = l.type === 'bg' ? raw.W * raw.H : l.type === 'text' ? l.runs.reduce((a, r) => a + r.text.length, 0) * parseFloat(l.style.fontSize || 16) ** 2 : area(l);
    if (l.style) for (const v of Object.values(l.style)) addC(v, w);
    if (l.runs) for (const r of l.runs) if (r.style) for (const v of Object.values(r.style)) addC(v, w / 4);
    const fams = [l.style?.fontFamily, ...(l.runs || []).map((r) => r.style?.fontFamily)].filter(Boolean);
    for (const f of fams) fweight.set(f, (fweight.get(f) || 0) + w);
  }
  // 벡터 묶음(svg) 속 색도 토큰으로(빛살 · 발자국 · 장식이 배색 바꾸기를 따라오게): fill · stroke · stop-color 의 #hex
  const SVGC = /(fill|stroke|stop-color)="(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})"/g;
  const full = (h) => h.length === 4 ? '#' + [...h.slice(1)].map((c) => c + c).join('') : h.toLowerCase();
  for (const l of raw.layers) if (l.markup) for (const m of l.markup.matchAll(SVGC)) { const h = full(m[2]); weight.set(h, (weight.get(h) || 0) + area(l) / 20); }
  const ctok = {}; const cmap = new Map();
  [...weight.entries()].sort((a, b) => b[1] - a[1]).forEach(([h], i) => { ctok['c' + (i + 1)] = h; cmap.set(h, 'c' + (i + 1)); });
  const ftok = {}; const fmap = new Map();
  [...fweight.entries()].sort((a, b) => b[1] - a[1]).forEach(([f], i) => { ftok['f' + (i + 1)] = f; fmap.set(f, 'f' + (i + 1)); });
  const tc = (v) => typeof v !== 'string' ? v : v.replace(RGB, (m, r, g, b, a) => { const k = cmap.get(hex(r, g, b)); if (!k || a === '0') return m; return a === undefined || a === '1' ? `var(--${k})` : `color-mix(in srgb, var(--${k}) ${Math.round(a * 1000) / 10}%, transparent)`; });
  const ts = (st) => { if (!st) return st; const o = {}; for (const [k, v] of Object.entries(st)) o[k] = k === 'fontFamily' && fmap.has(v) ? `var(--${fmap.get(v)})` : tc(v); return o; };
  const r2 = (v) => Math.round(v * 100) / 100;
  const layers = raw.layers.map((l) => {
    const o = { id: l.id, type: l.type };
    if (l.type !== 'bg') Object.assign(o, { cx: r2(l.cx), cy: r2(l.cy), w: r2(l.w), h: r2(l.h) });
    if (l.rot) o.rot = l.rot; if (l.op !== 1) o.op = l.op; if (l.clip) o.clip = { ...l.clip, x: r2(l.clip.x), y: r2(l.clip.y), w: r2(l.clip.w), h: r2(l.clip.h) };
    if (l.cls) o.cls = l.cls;
    if (l.style) o.style = ts(l.style);
    if (l.runs) o.runs = l.runs.map((r) => r.style && Object.keys(r.style).length ? { text: r.text, style: ts(r.style) } : { text: r.text });
    if (l.type === 'text') o.text = l.runs.map((r) => r.text).join('');
    if (l.src) { o.src = l.src.replace(/^file:\/\//, ''); o.fit = l.fit; if (l.pos && l.pos !== '50% 50%') o.pos = l.pos; if (l.alt) o.alt = l.alt; }
    if (l.markup) { o.markup = l.markup.replace(SVGC, (m, a, h) => cmap.has(full(h)) ? `${a}="var(--${cmap.get(full(h))})"` : m); o.color = tc(l.color); }
    return o;
  });
  return { format: FORMAT, source, canvas: { w: raw.W, h: raw.H }, tokens: { color: ctok, font: ftok }, fonts: raw.fonts, layers };
}

const kebab = (k) => k.startsWith('webkit') ? '-' + k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()) : k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
const css = (st = {}) => Object.entries(st).map(([k, v]) => `${kebab(k)}:${v}`).join(';').replace(/"/g, '&quot;'); // 속성(style="…") 안에 들어가므로 따옴표를 바꾼다
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const fileUrl = (s) => /^(data:|https?:|file:)/.test(s) ? s : 'file://' + s;
function placed(l, inner, extra = '') {
  const t = l.rot ? `transform:rotate(${l.rot}deg);` : '';
  const op = l.op !== undefined && l.op !== 1 ? `opacity:${l.op};` : '';
  const box = `position:absolute;left:${l.cx - l.w / 2}px;top:${l.cy - l.h / 2}px;width:${l.w}px;height:${l.h}px;${t}${op}${extra}`;
  const el = `<div data-layer="${l.id}" style="${box}">${inner}</div>`;
  if (!l.clip) return el;
  const c = l.clip; // 자르는 틀: 그 안에 상대 좌표로 넣는다
  const inside = el.replace(`left:${l.cx - l.w / 2}px;top:${l.cy - l.h / 2}px`, `left:${l.cx - l.w / 2 - c.x}px;top:${l.cy - l.h / 2 - c.y}px`);
  return `<div style="position:absolute;left:${c.x}px;top:${c.y}px;width:${c.w}px;height:${c.h}px;overflow:hidden;border-radius:${c.radius || 0};${c.clipPath ? 'clip-path:' + c.clipPath : ''}">${inside}</div>`;
}
// 문서 → HTML(한 장). tokens를 덮어쓰면(override) 그 값으로 그린다.
export function toHtml(doc, override = {}, opt = {}) {
  const tok = { ...doc.tokens.color, ...(override.color || {}) }; const ft = { ...doc.tokens.font, ...(override.font || {}) };
  const vars = Object.entries(tok).map(([k, v]) => `--${k}:${v}`).concat(Object.entries(ft).map(([k, v]) => `--${k}:${v}`)).join(';');
  const { w, h } = doc.canvas; let body = '';
  for (const l of doc.layers) {
    if (l.type === 'bg') { body += `<div style="position:absolute;inset:0;${css(l.style)}"></div>`; continue; }
    if (l.type === 'shape') body += placed(l, '', css(l.style));
    else if (l.type === 'image') body += placed(l, `<img src="${fileUrl(l.src)}" style="width:100%;height:100%;display:block;object-fit:${l.fit || 'fill'};${l.pos ? 'object-position:' + l.pos + ';' : ''}${css(l.style)}">`);
    else if (l.type === 'svg') body += placed(l, l.markup.replace(/^<svg/, `<svg style="position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible"`), `color:${l.color || 'inherit'}`);
    else if (l.type === 'text' && (l.placed === false || (opt.hideText && l.cut))) continue; // 자리 모르는 글(flat 문서): 그림에 이미 들어 있음
    else if (l.type === 'text' && l.cut && !l.live) body += placed(l, `<img src="${fileUrl(l.cut)}" style="width:100%;height:100%;display:block">`); // 반 레이어: 효과까지 든 오린 글 그림
    else if (l.type === 'text') {
      const inner = (l.runs || [{ text: l.text }]).map((r) => r.text === '\n' ? '<br>' : `<span${r.style ? ` style="${css(r.style)}"` : ''}>${esc(r.text)}</span>`).join('');
      const st = { ...l.style }; const flex = st.display;
      body += placed(l, flex ? `<div>${inner}</div>` : inner, css(st) + (flex ? '' : ';display:block')).replace('<div data-layer=', (l.fit ? '<div data-fit="1" ' : '<div ') + (opt.hideText ? 'class="t-hide" ' : '') + 'data-layer=');
    }
  }
  return unport(`<!doctype html><html><head><meta charset="utf-8"><style>${(doc.fonts || []).join('\n')}
*{box-sizing:border-box;margin:0;padding:0;word-break:keep-all}
html,body{width:${w}px;height:${h}px;overflow:hidden}
body{position:relative;${vars}}
.t-hide,.t-hide *{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;-webkit-text-stroke-width:0!important}
</style></head><body>${body}<script>
// 글 맞추기: data-fit 글 상자는 넘치면 글자 크기를 줄인다(바꾼 글이 원래 자리 밖으로 나가지 않게)
document.fonts.ready.then(() => { for (const el of document.querySelectorAll('[data-fit]')) { let fs = parseFloat(getComputedStyle(el).fontSize); const all = [el, ...el.querySelectorAll('span')];
  while ((el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 2) && fs > 8) { fs *= 0.94; for (const e of all) e.style.fontSize = fs + 'px'; } } document.body.dataset.ready = '1'; });
</script></body></html>`);
}
export async function renderDoc(browser, doc, png, override, opt) {
  const pg = await browser.newPage({ viewport: { width: doc.canvas.w, height: doc.canvas.h } });
  const f = path.resolve(png.replace(/\.png$/, '.html')); fs.writeFileSync(f, toHtml(doc, override, opt));
  await pg.goto('file://' + f); await pg.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 15000 }).catch(() => {}); await pg.waitForTimeout(100);
  await pg.screenshot({ path: path.resolve(png) }); await pg.close(); return png;
}
// 그려진 HTML 파일 → 문서
// opt.base: 로컬 서버 주소(예: http://127.0.0.1:1234) — 그 주소와 '/…' 상대 주소를 opt.root 파일 경로로 바꿔 문서가 서버 없이도 그려지게 한다
export async function fromHtmlFile(browser, file, viewport, source, opt = {}) {
  const pg = await browser.newPage({ viewport });
  await pg.goto(opt.base ? opt.base + file : 'file://' + file, { waitUntil: opt.base ? 'networkidle' : 'load' });
  if (opt.base) await pg.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 30000 }).catch(() => {});
  await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(250);
  const raw = await pg.evaluate(`(${extractLayers.toString()})()`); await pg.close();
  if (opt.base) {
    const fix = (v) => typeof v === 'string' ? v.split(opt.base + '/').join('file://' + opt.root + '/').replace(/url\((["']?)\/(?!\/)/g, `url($1file://${opt.root}/`) : v;
    raw.fonts = raw.fonts.map(fix);
    for (const l of raw.layers) { if (l.src) l.src = fix(l.src); if (l.style) for (const k in l.style) l.style[k] = fix(l.style[k]); if (l.markup) l.markup = l.markup.split(opt.base + '/').join('file://' + opt.root + '/').replace(/(href|src)="\/(?!\/)/g, `$1="file://${opt.root}/`); }
  }
  return portable(toDoc(raw, source));
}
