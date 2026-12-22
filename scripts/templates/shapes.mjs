// 도형 창고 (12/13 운영자: "세모·동그라미·육각형… 무수히 많은 도형, 모서리 각·기울기에 따라 무수히 많은 디자인. 아치만 너무 많이 쓰임")
// shapeCss(kind, r) → 사진 칸·장식에 쓸 CSS(clip-path 또는 border-radius). r: 0~1 난수 함수. 같은 종류도 매번 꼭짓점·둥글기·기울기가 달라진다.
const R2 = (v) => Math.round(v * 10) / 10;
const poly = (pts) => `clip-path:polygon(${pts.map(([x, y]) => `${R2(x)}% ${R2(y)}%`).join(',')})`;
const reg = (n, rot, inner = null, k = 1) => { // 정다각형·별: 0~100 상자 안
  const pts = []; const m = inner ? n * 2 : n;
  for (let i = 0; i < m; i++) { const a = rot + i * Math.PI * 2 / m - Math.PI / 2; const rr = inner && i % 2 ? inner : 1; pts.push([50 + 50 * rr * Math.cos(a), 50 + 50 * rr * Math.sin(a) * k]); }
  // 상자를 꽉 채우도록 늘림
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return pts.map(([x, y]) => [(x - x0) / (x1 - x0) * 100, (y - y0) / (y1 - y0) * 100]);
};
export const SHAPES = {
  rect: () => '',
  rounded: (r) => `border-radius:${Math.round(4 + r() * 28)}px`,
  squircle: (r) => `border-radius:${Math.round(18 + r() * 22)}%`,
  pill: () => 'border-radius:999px',
  circle: () => 'border-radius:50%',
  ellipse: () => 'border-radius:50% / 50%',
  'half-top': () => 'border-radius:999px 999px 0 0',
  'half-side': (r) => r() < .5 ? 'border-radius:0 999px 999px 0' : 'border-radius:999px 0 0 999px',
  quarter: (r) => ['border-radius:0 100% 0 0', 'border-radius:100% 0 0 0', 'border-radius:0 0 100% 0', 'border-radius:0 0 0 100%'][Math.floor(r() * 4)],
  leaf: (r) => r() < .5 ? 'border-radius:0 60% 0 60%' : 'border-radius:60% 0 60% 0',
  triangle: (r) => poly(r() < .5 ? [[50, 0], [100, 100], [0, 100]] : [[0, 0], [100, 0], [50, 100]]),
  diamond: () => poly([[50, 0], [100, 50], [50, 100], [0, 50]]),
  pentagon: (r) => poly(reg(5, r() * .6)),
  hexagon: (r) => poly(reg(6, r() < .5 ? 0 : Math.PI / 6)),
  octagon: () => poly(reg(8, Math.PI / 8)),
  star: (r) => { const n = [5, 6, 8, 12][Math.floor(r() * 4)]; return poly(reg(n, 0, .55 + r() * .25)); },
  burst: (r) => poly(reg(16 + Math.floor(r() * 8), 0, .82 + r() * .08)),
  chamfer: (r) => { const c = 6 + r() * 14; return poly([[c, 0], [100 - c, 0], [100, c], [100, 100 - c], [100 - c, 100], [c, 100], [0, 100 - c], [0, c]]); },
  notch: (r) => { const c = 8 + r() * 10; return poly([[0, 0], [100, 0], [100, 50 - c], [100 - c, 50], [100, 50 + c], [100, 100], [0, 100], [0, 50 + c], [c, 50], [0, 50 - c]]); },
  slant: (r) => { const a = 8 + r() * 22; return poly(r() < .5 ? [[0, 0], [100, 0], [100, 100 - a], [0, 100]] : [[0, a], [100, 0], [100, 100], [0, 100]]); },
  para: (r) => { const a = 8 + r() * 16; return poly([[a, 0], [100, 0], [100 - a, 100], [0, 100]]); },
  trapezoid: (r) => { const a = 8 + r() * 18; return poly([[a, 0], [100 - a, 0], [100, 100], [0, 100]]); },
  arrow: (r) => { const a = 18 + r() * 12; return poly([[0, 0], [100 - a, 0], [100, 50], [100 - a, 100], [0, 100], [a, 50]]); },
  cross: (r) => { const t = 28 + r() * 10; return poly([[t, 0], [100 - t, 0], [100 - t, t], [100, t], [100, 100 - t], [100 - t, 100 - t], [100 - t, 100], [t, 100], [t, 100 - t], [0, 100 - t], [0, t], [t, t]]); },
  scallop: (r) => { const n = 10 + Math.floor(r() * 8); const p = []; for (let i = 0; i < n * 6; i++) { const a = i / (n * 6) * Math.PI * 2; const rr = 0.9 + 0.1 * Math.cos(a * n); p.push([50 + 50 * rr * Math.cos(a), 50 + 50 * rr * Math.sin(a)]); } return poly(p); },
  blob: (r) => { const k = [0, 1, 2, 3].map(() => Math.round(30 + r() * 45)); return `border-radius:${k[0]}% ${100 - k[0]}% ${k[1]}% ${100 - k[1]}% / ${k[2]}% ${k[3]}% ${100 - k[3]}% ${100 - k[2]}%`; },
  wave: (r) => { const amp = 3 + r() * 4, n = 3 + Math.floor(r() * 3); const p = [[0, 0], [100, 0]]; for (let i = 0; i <= 40; i++) { const x = 100 - i * 2.5; p.push([x, 100 - amp - amp * Math.sin(x / 100 * Math.PI * 2 * n)]); } return poly(p); },
  ticket: (r) => { const c = 5 + r() * 4; return `-webkit-mask:radial-gradient(circle ${c}% at 0 50%,#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle ${c}% at 100% 50%,#0000 98%,#000) right/51% 100% no-repeat;mask:radial-gradient(circle ${c}% at 0 50%,#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle ${c}% at 100% 50%,#0000 98%,#000) right/51% 100% no-repeat`; },
  arch: () => 'border-radius:999px 999px 0 0 / 50% 50% 0 0',
};
// 기운 따라 고르기(동적 = 각진·기운 것, 정적 = 둥근·단정한 것). 아치는 비중을 낮춘다.
export const SHAPE_SETS = {
  dynamic: ['triangle', 'diamond', 'slant', 'para', 'arrow', 'star', 'burst', 'chamfer', 'hexagon', 'trapezoid', 'pentagon', 'cross', 'rect', 'notch'],
  mid: ['circle', 'hexagon', 'blob', 'pill', 'scallop', 'star', 'chamfer', 'rounded', 'squircle', 'ticket', 'wave', 'octagon', 'leaf', 'quarter', 'half-side', 'diamond'],
  static: ['circle', 'ellipse', 'rounded', 'squircle', 'pill', 'octagon', 'leaf', 'quarter', 'rect', 'wave', 'blob'], // arch · half-top(위만 둥근 틀): 12/22 대표님 금지
};
export function pickShape(r, energy = 'mid', avoid = []) {
  const set = (SHAPE_SETS[energy] || SHAPE_SETS.mid).filter((s) => !avoid.includes(s));
  const kind = set[Math.floor(r() * set.length)];
  return { kind, css: SHAPES[kind](r), rot: energy === 'static' ? 0 : Math.round((r() - .5) * (energy === 'dynamic' ? 16 : 8)) };
}
