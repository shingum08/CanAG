// 레이어 문서 배색 바꾸기(12/19): 원래 색의 밝기(L)는 지키고, 색감(a·b)만 새 배색에서 가져온다 → 글과 바탕의 대비가 그대로 남는다.
// 바탕(c1) 밝기와 새 배색 바탕 밝기가 반대면(밝은 판 ↔ 어두운 판) 밝기를 통째로 뒤집는다.
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const lin = (c) => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const gam = (c) => c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
export function toLab(h) {
  const [r, g, b] = rgb(h).map(lin);
  const x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, y = 0.2126 * r + 0.7152 * g + 0.0722 * b, z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
  const f = (t) => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
}
export function fromLab([L, a, b]) {
  const fy = (L + 16) / 116, fx = fy + a / 500, fz = fy - b / 200;
  const g = (t) => t ** 3 > 0.008856 ? t ** 3 : (t - 16 / 116) / 7.787;
  const x = g(fx) * 0.95047, y = g(fy), z = g(fz) * 1.08883;
  const r = 3.2406 * x - 1.5372 * y - 0.4986 * z, gg = -0.9689 * x + 1.8758 * y + 0.0415 * z, bb = 0.0557 * x - 0.2040 * y + 1.0570 * z;
  return '#' + [r, gg, bb].map((v) => Math.round(Math.max(0, Math.min(1, gam(v))) * 255).toString(16).padStart(2, '0')).join('');
}
const chroma = (l) => Math.hypot(l[1], l[2]);
const hue = (l) => (Math.atan2(l[2], l[1]) * 180 / Math.PI + 360) % 360;
// 문서에서 그림 레이어가 차지하는 넓이 비율(0~1)
export const imageShare = (doc) => doc.layers.filter((l) => l.type === 'image').reduce((a, l) => a + Math.min(l.w * l.h, doc.canvas.w * doc.canvas.h), 0) / (doc.canvas.w * doc.canvas.h);
// tokens: { c1:'#…', … } (c1 = 가장 넓게 쓴 색), palette: { bg, ink, accent, support, third }
// opt.allowFlip=false: 그림(사진 · 종이 그림) 레이어가 넓은 문서는 밝기를 뒤집지 않는다(그림은 색이 안 바뀌어 그 위 글이 안 보이게 됨)
export function recolor(tokens, palette, opt = {}) {
  const T = Object.fromEntries(Object.entries(tokens).filter(([, v]) => /^#[0-9a-f]{6}$/i.test(v)));
  const lab = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, toLab(v)]));
  const bgOld = lab.c1 || Object.values(lab)[0]; const bgNew = toLab(palette.bg);
  const flip = opt.allowFlip !== false && (bgOld[0] > 55) !== (bgNew[0] > 55);
  const acc = [palette.accent, palette.support, palette.third, palette.ink].filter(Boolean).map(toLab).filter((l) => chroma(l) > 15).sort((a, b) => chroma(b) - chroma(a));
  // 원래 유채색을 색상끼리 묶고, 많이 쓴 묶음(토큰 번호가 작은 것)부터 새 강조색에 짝짓는다
  const groups = [];
  for (const [k, l] of Object.entries(lab)) {
    if (chroma(l) <= 15) continue;
    const g = groups.find((g) => Math.min(Math.abs(hue(l) - g.h), 360 - Math.abs(hue(l) - g.h)) < 35);
    if (g) g.ks.push(k); else groups.push({ h: hue(l), ks: [k] });
  }
  const target = {}; groups.forEach((g, i) => { for (const k of g.ks) target[k] = acc.length ? acc[i % acc.length] : bgNew; });
  const tint = chroma(bgNew) < 30 ? bgNew : [bgNew[0], bgNew[1] * 0.3, bgNew[2] * 0.3];
  const out = {};
  for (const [k, l] of Object.entries(lab)) {
    const L = flip ? 100 - l[0] : l[0];
    if (target[k]) { const t = target[k]; const s = Math.min(1.15, Math.max(0.6, chroma(l) / Math.max(chroma(t), 1))); out[k] = fromLab([L, t[1] * s, t[2] * s]); }
    else out[k] = fromLab([L, tint[1] * 0.35, tint[2] * 0.35]);
  }
  return { color: out, flip };
}
