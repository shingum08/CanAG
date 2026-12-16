// 핀2(GROUND//ZERO)에서 배운 규칙으로 새 주제 10장(12/16). 장마다 구조가 다르다(색칠놀이 금지), 색은 내용을 따른다.
// 공통: 글자마다 따로 그려 겹쳐 쌓은 맵핑식 제목(fontmasks.py → mappedtitle.py: 반듯한 윤곽·옻칠 두께·광택·글자 그림자),
//   제목 뒤 원근(머리만 제목 앞으로), 장식은 허공이 아니라 벽·바닥 위에, 붓 자국은 brushfx, 마지막에 종이 질감(제목은 지킴).
// 사진: Pixabay(출처 data/street/credits.json), 로고·글자는 지움. 잡지 그림 처리 editorial.py.
//   node scripts/street/pin2designs.mjs [--only k01,k03]   → workspace/street/p2new/out/*.png
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { openBrowser } from '../../src/browser.mjs';
import { ROOT, page, serve, rel } from '../masters/lib.mjs';
import { defs } from './parts.mjs';

const W = 1024, H = 1536;
const BASE = path.join(ROOT, 'workspace/street/p2new'); const PH = path.join(BASE, 'ph'); const OUT = path.join(BASE, 'out');
fs.mkdirSync(OUT, { recursive: true });
const py = (a) => execFileSync('python3', a, { cwd: ROOT, stdio: ['ignore', 'pipe', 'inherit'] }).toString();
const ph = (n) => path.join(PH, n);
const img = (src, style, alt = '') => `<img class="ab" alt="${alt}" src="${rel(src)}" style="${style}">`;
const T = (style, html) => `<div class="ab" style="${style}">${html}</div>`;
const svg = (inner, seed = 1) => `<svg class="ab" width="${W}" height="${H}" style="left:0;top:0" aria-hidden="true">${defs(seed)}${inner}</svg>`;
const EN = "'PermanentMarker','BlackHanSans'", KO = "'BlackHanSans','Noto Sans KR'", MONO = "'Space Mono',monospace";
const ink = '#141414';

// 제목 스타일: 채움·그늘·빛·두께 색. paper=true면 광택 없는 종이 글자(얇은 검정 선만, 핀2 8차)
const sty = (fill, dark, light, { gloss = .9, paper = false } = {}) => ({ fill, ink, side: dark, sideline: '#1a0c06', hilite: light, inner: dark, side_near: dark, side_far: '#140806',
  gloss: paper ? 0 : gloss, shadow: dark, widths: paper ? [2, 0, 2] : [2, 0, 3] });
const GEO = { eps: 2.5, amin: 60, sharp: 150, hole_amin: 40, hole_sharp: 110 };
const FIN = (cast = '#160803') => ({ amp: .4, cast: { dx: -6, dy: 10, blur: 3, op: .7, color: cast }, occ: '#2a0e06', occ_op: .85, occ_w: 12 });
function title(id, cfg) {
  const dir = path.join(BASE, 'titles'); fs.mkdirSync(dir, { recursive: true });
  const j = path.join(dir, id + '.json'), o = path.join(dir, id);
  const full = { W: cfg.W, H: cfg.H, seed: cfg.seed ?? 3, order: cfg.order ?? 'alt', lines: cfg.lines, styles: cfg.styles, depth: cfg.depth ?? [-7, 21], widths: [2, 0, 3], geo: GEO, finish: FIN(cfg.cast),
    side: { near: cfg.side?.[0] ?? '#6a1806', far: '#120806', glint: cfg.side?.[1] ?? '#ff6a2a' }, ...(cfg.extra ? { extra: cfg.extra } : {}) };
  fs.writeFileSync(j, JSON.stringify(full));
  py(['scripts/street/fontmasks.py', j, o]); py(['scripts/street/mappedtitle.py', '--masks', o + '.npz', '--spec', o + '.spec.json', '--out', o + '.png']);
  return o + '.png';
}
// 붓 자국 층(brushfx): {이름: [획...]} → 이름.png
function fx(id, layers) {
  const d = path.join(BASE, 'fx', id); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'spec.json'), JSON.stringify({ size: [W, H], layers })); py(['scripts/street/brushfx.py', path.join(d, 'spec.json'), d]);
  return (n) => `<img class="ab" alt="" aria-hidden="true" src="${rel(path.join(d, n + '.png'))}" style="left:0;top:0;width:${W}px;height:${H}px;pointer-events:none">`; // 질감 층: 글자를 가리는 것으로 치지 않게
}
const grunge = (sd, c = '#e9dfcf') => ({ grunge: [{ kind: 'crackle', n: 70, scratches: 30, color: c, opacity: .22, seed: sd }, { kind: 'flecks', rect: [0, 0, W, H], color: '#111', n: 220, seed: sd + 1, opacity: .4 }] });
const hazard = (x, y, n, c, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) skewX(-30)">${Array.from({ length: n }, (_, i) => `<rect x="${i * 24}" y="0" width="12" height="22" fill="${c}"/>`).join('')}</g>`;
const target = (x, y, c, r = 22) => `<g stroke="${c}" stroke-width="2.5" fill="none"><circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x}" cy="${y}" r="${r * .28}"/><path d="M${x - r * 1.45} ${y} h${r * 2.9} M${x} ${y - r * 1.45} v${r * 2.9}"/></g>`;
const barcode = (x, y, h, c) => `<g transform="translate(${x} ${y})">${Array.from({ length: 26 }, (_, i) => `<rect x="${i * 6}" y="0" width="${i % 3 ? 2 : 4}" height="${h}" fill="${c}"/>`).join('')}</g>`;
const checker = (x, y, cols, rows, s, c) => { let g = ''; for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) if ((i + j) % 2) g += `<rect x="${x + j * s}" y="${y + i * s}" width="${s}" height="${s}" fill="${c}"/>`; return g; };
const vign = (op = .65, c = '#0d0b0a') => `<svg class="ab" width="${W}" height="${H}" style="left:0;top:0;pointer-events:none" aria-hidden="true"><defs><radialGradient id="vg" cx=".5" cy=".5" r=".72"><stop offset=".6" stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}" stop-opacity="${op}"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#vg)"/></svg>`;
// 제목 자리(지킬 곳) 기록: [png, left, top, width, rot]
const PROT = {};
const place = (id, src, l, t, w, rot = 0, z = '') => { (PROT[id] ||= []).push([src, l, t, w, rot]); return img(src, `left:${l}px;top:${t}px;width:${w}px;transform:rotate(${rot}deg);transform-origin:50% 50%;${z}`); };

const D = {};
// k01 복싱 — 잡지 표지(원본과 가장 가까운 구조): 앉은 인물, 제목은 머리 뒤, 빨강·크림·검정
D.k01 = () => {
  const t = title('k01', { W: 1024, H: 470, seed: 4, side: ['#5e0a06', '#ff4a3a'], cast: '#1a0303',
    styles: { a: sty('#efe3cc', '#9c7c5c', '#fffaf2', { paper: true }), b: sty('#e02a1c', '#5e0a06', '#ffd2c8') },
    lines: [{ text: 'KNOCK', font: 'Knewave-Regular.ttf', size: 210, x: 26, y: 30, track: -.22, style: 'a', jit: { s: .14, y: .07, rot: 7, shear: .1 }, bold: 3 },
      { text: 'OUT', font: 'Knewave-Regular.ttf', size: 230, x: 600, y: 190, track: -.2, style: 'b', jit: { s: .1, y: .06, rot: 7, shear: .1 }, bold: 3 }] });
  const f = fx('k01', { front: [{ pts: [[40, 1362], [300, 1350], [560, 1358]], w: 12, color: '#e02a1c', dry: .45, seed: 3 }], ...grunge(11) });
  const bgp = img(ph('box-ed.png'), `left:-40px;top:200px;width:${W + 80}px`);
  const head = img(ph('box-cut-ed.png'), `left:-40px;top:200px;width:${W + 80}px;clip-path:inset(0 0 74% 0)`);
  const top = `<rect width="${W}" height="420" fill="#1c1a1a"/><rect y="380" width="${W}" height="80" fill="url(#fadeK)"/><defs><linearGradient id="fadeK" x2="0" y2="1"><stop offset="0" stop-color="#1c1a1a"/><stop offset="1" stop-color="#1c1a1a" stop-opacity="0"/></linearGradient></defs>`;
  const shade = `<defs><linearGradient id="shK" x2="1"><stop offset="0" stop-color="#0e0c0c" stop-opacity=".92"/><stop offset="1" stop-color="#0e0c0c" stop-opacity="0"/></linearGradient></defs><rect x="0" y="1090" width="760" height="380" fill="url(#shK)"/>`; // 글씨 뒤 어둡게(사진 위 정보가 읽히게)
  const deco = hazard(56, 640, 6, '#e02a1c') + target(940, 700, '#efe3cc') + checker(930, 1040, 2, 6, 22, '#efe3cc') + barcode(820, 1380, 70, '#efe3cc');
  const info = T(`left:40px;top:28px;color:#efe3cc;font:700 26px ${MONO};letter-spacing:.08em`, 'ROUND 01 / 2026')
    + T(`right:40px;top:28px;color:#ff6a5a;font:700 26px ${MONO};letter-spacing:.08em`, 'AMATEUR FIGHT NIGHT')
    + T(`left:40px;top:690px;color:#efe3cc;font:400 38px/1.1 ${EN};transform:rotate(-6deg)`, 'NO MERCY /<br>NO EXCUSE')
    + T(`left:40px;top:1110px;color:#efe3cc;font:400 64px/1.1 ${KO}`, '링 위의 밤')
    + T(`left:40px;top:1188px;color:#e02a1c;font:400 76px ${KO}`, '12.27 토 19:00')
    + T(`left:40px;top:1292px;color:#efe3cc;font:400 44px ${KO}`, '성수 언더그라운드 짐 B1')
    + T(`left:40px;top:1400px;color:#efe3cc;font:700 30px ${MONO}`, 'ENTRY ₩15,000');
  return { bg: '#1c1a1a', body: bgp + svg(top) + place('k01', t, 0, 64, 1024) + head + svg(shade + deco) + f('front') + info + f('grunge') + vign() };
};
// k02 볼더링 — 세로로 가른 화면: 왼쪽 짙은 청록 기둥에 한글 세로 제목(한 글자씩 세로로 쌓기), 오른쪽 사진
D.k02 = () => {
  const t = title('k02', { W: 470, H: 1180, seed: 7, side: ['#7a2a00', '#ffb070'], cast: '#06201f',
    styles: { a: sty('#f6f1e6', '#8c7c64', '#ffffff', { paper: true }), b: sty('#ff7a1a', '#7a2a00', '#ffe0bf') },
    lines: [{ text: '볼', font: 'BlackHanSans-Regular.ttf', size: 300, x: 40, y: 10, style: 'a', jit: { rot: 6 } }, { text: '더', font: 'BlackHanSans-Regular.ttf', size: 290, x: 110, y: 270, style: 'b', jit: { rot: 6 } },
      { text: '링', font: 'BlackHanSans-Regular.ttf', size: 300, x: 30, y: 540, style: 'a', jit: { rot: 6 } }, { text: '잼', font: 'BlackHanSans-Regular.ttf', size: 330, x: 90, y: 810, style: 'b', jit: { rot: 8 } }], order: 'ltr' });
  const f = fx('k02', { back: [{ pts: [[470, 0], [470, 1536]], w: 30, color: '#ff7a1a', dry: .5, seed: 4 }], ...grunge(21, '#cfe8e2') });
  const photo = img(ph('climb-ed.png'), `left:420px;top:0;height:${H}px`);
  const left = `<rect width="490" height="${H}" fill="#0f3b3f"/>` + [].map(([x, y, c]) => `<path d="M${x} ${y} q30 -26 54 2 q14 30 -20 40 q-40 6 -34 -42z" fill="${c}" stroke="${ink}" stroke-width="4"/>`).join('');
  const info = T(`left:40px;top:1240px;width:400px;color:#f6f1e6;font:400 46px/1.15 ${KO}`, '1월 10일 토요일<br>오후 2시')
    + T(`left:40px;top:1370px;width:400px;color:#ff7a1a;font:400 40px ${KO}`, '문래 클라이밍 짐')
    + T(`left:40px;top:1430px;width:420px;color:#cfe8e2;font:400 28px ${KO}`, '초보 환영 · 장비 무료 대여')
    + T(`right:36px;top:40px;color:#0f3b3f;background:#f6f1e6;padding:6px 16px;font:400 34px ${EN};transform:rotate(4deg)`, 'BOULDER JAM 2027')
    + T(`right:40px;bottom:60px;color:#f6f1e6;font:700 24px ${MONO};writing-mode:vertical-rl`, 'GRADE V0 — V7 / ALL LEVELS');
  return { bg: '#0f3b3f', body: photo + svg(left) + f('back') + place('k02', t, 10, 40, 470) + info + svg(hazard(560, 1460, 7, '#ffd21a')) + f('grunge') + vign(.4) };
};
// k03 서핑 — 사진(위 62%)과 모래(아래) 경계에 걸친 제목, 파도 붓 휘두름, 표 모양 정보 띠
D.k03 = () => {
  const t = title('k03', { W: 1024, H: 520, seed: 9, side: ['#063a4a', '#7fe3f0'], cast: '#022430',
    styles: { a: sty('#fbf6ea', '#2a6f7f', '#ffffff', { gloss: .4 }), b: sty('#0fa3bf', '#063a4a', '#c8f6ff') },
    lines: [{ text: 'SURF', font: 'SedgwickAveDisplay-Regular.ttf', size: 250, x: 20, y: 20, track: -.12, style: 'b', jit: { s: .12, y: .08, rot: 8, shear: .1 }, bold: 7 },
      { text: 'DAZE', font: 'SedgwickAveDisplay-Regular.ttf', size: 250, x: 380, y: 230, track: -.12, style: 'a', jit: { s: .12, y: .08, rot: 8, shear: .1 }, bold: 7 }] });
  const f = fx('k03', { wave: [{ pts: [[-20, 1290], [260, 1230], [520, 1300], [800, 1220], [1060, 1270]], w: 46, color: '#0fa3bf', dry: .2, seed: 5, solid: true, outline: ink, ow: 5, odx: -4, ody: 9, hl: '#c8f6ff', taper: [.1, .2] }],
    ...grunge(31, '#fff6e6') });
  const photo = img(ph('surf-ed.png'), `left:0;top:-120px;width:${W}px`);
  const sand = `<rect y="950" width="${W}" height="${H - 950}" fill="#ead9b8"/><rect y="950" width="${W}" height="${H - 950}" filter="url(#grain)" opacity=".6"/>`
    + `<rect x="60" y="1360" width="904" height="130" rx="10" fill="#fbf6ea" stroke="${ink}" stroke-width="4"/><path d="M700 1360 v130" stroke="${ink}" stroke-width="3" stroke-dasharray="10 8"/>`;
  const info = T(`left:90px;top:1374px;color:${ink};font:400 56px ${KO}`, '8.15 — 8.17')
    + T(`left:90px;top:1444px;color:#07505f;font:400 34px ${KO}`, '양양 죽도해변')
    + T(`left:730px;top:1380px;width:210px;color:${ink};font:400 30px/1.25 ${KO};text-align:center`, '보드 대여<br>무료')
    + T(`left:40px;top:40px;color:#0b2f38;font:400 46px/1.1 ${KO}`, '파도 위의 하루')
    + T(`left:40px;top:100px;color:#0b2f38;font:700 26px ${MONO}`, 'YANGYANG SURF FESTIVAL')
    + T(`right:40px;top:40px;color:#0b2f38;font:400 36px/1.1 ${EN};text-align:right;transform:rotate(-5deg)`, 'LOCAL<br>WAVES ONLY');
  return { bg: '#ead9b8', body: photo + svg(sand) + f('wave') + place('k03', t, 0, 780, 1024) + info + f('grunge') + vign(.35, '#3a2a14') };
};
// k04 킥플립 — 사선 노랑 띠 위에 기운 제목, 스케이터가 제목 위로 날아 지나감(앞), 콘크리트 회색
D.k04 = () => {
  const t = title('k04', { W: 1024, H: 420, seed: 12, side: ['#6a5200', '#fff29a'], cast: '#1a1600',
    styles: { a: sty('#ffd400', '#6a5200', '#fffbe0'), b: sty('#f4f1ea', '#6b6760', '#ffffff', { paper: true }) },
    lines: [{ text: '킥플립', font: 'BlackHanSans-Regular.ttf', size: 300, x: 60, y: 40, track: -.1, style: 'a', styles: { 1: 'b' }, jit: { s: .1, y: .06, rot: 5, shear: .2 }, shear: .18 }] });
  const f = fx('k04', { marks: [{ pts: [[120, 1150], [420, 1120]], w: 10, color: '#ffd400', dry: .6, seed: 7 }, { pts: [[600, 300], [880, 260]], w: 8, color: '#f4f1ea', dry: .6, seed: 8 }], ...grunge(41) });
  const bg = img(ph('skate-ed.png'), `left:-60px;top:0;height:${H}px;filter:saturate(.35) brightness(.85)`);
  const band = `<g transform="rotate(-14 512 860)"><rect x="-200" y="700" width="1500" height="330" fill="#ffd400" opacity=".92"/>${hazard(-160, 700, 70, ink)}${hazard(-160, 1008, 70, ink)}</g>`;
  const sk = img(ph('skate-cut-ed.png'), `left:-60px;top:0;height:${H}px;clip-path:polygon(0 0,100% 0,100% 37.5%,0 54.6%)`); // 띠 윗선 위(상반신)만 제목 앞으로 — 다리가 글자를 가리지 않게(핀2: 머리만 앞으로) // 바탕 사진 속 인물과 정확히 겹치게(두 명으로 보이지 않게) — 띠 위로 날아 지나감
  const low = `<defs><linearGradient id="shS" x2="0" y2="1"><stop offset="0" stop-color="#1a1916" stop-opacity="0"/><stop offset=".25" stop-color="#1a1916" stop-opacity=".88"/></linearGradient></defs><rect y="1110" width="${W}" height="430" fill="url(#shS)"/>`;
  const info = T(`left:40px;top:40px;color:#f4f1ea;font:400 44px ${EN};transform:rotate(-4deg)`, 'KICKFLIP CONTEST')
    + T(`left:40px;top:1180px;color:#ffd400;font:400 84px ${KO}`, '9.21 일 13:00')
    + T(`left:40px;top:1290px;color:#f4f1ea;font:400 48px ${KO}`, '뚝섬 스케이트파크')
    + T(`left:40px;top:1370px;color:#f4f1ea;font:400 30px ${KO}`, '누구나 참가 · 베스트 트릭 상금 30만 원')
    + T(`right:40px;top:1430px;color:#ffd400;font:700 26px ${MONO}`, 'ALL LEVELS / NO HELMET NO RIDE');
  return { bg: '#55524d', body: bg + svg(band) + place('k04', t, 0, 650, 1024, -14) + sk + svg(low) + f('marks') + info + svg(target(930, 140, '#f4f1ea')) + f('grunge') + vign(.5) };
};
// k05 브레이킹 — 원형 무대: 가운데 조명 원 안에 프리즈 동작, 제목은 원 위(한글)·아래(영문)로 나눠 감쌈
D.k05 = () => {
  const t1 = title('k05a', { W: 1024, H: 380, seed: 15, side: ['#0a1d6a', '#8fb0ff'], cast: '#030820',
    styles: { a: sty('#f4f6ff', '#5a6680', '#ffffff', { gloss: .3 }), b: sty('#2f5bff', '#0a1d6a', '#cdd9ff') },
    lines: [{ text: '브레이킹', font: 'BagelFatOne-Regular.ttf', size: 230, x: 40, y: 40, track: -.12, style: 'b', styles: { 1: 'a', 3: 'a' }, jit: { s: .1, y: .08, rot: 7, shear: .08 }, arc: 10 }] });
  const t2 = title('k05b', { W: 1024, H: 300, seed: 16, side: ['#0a1d6a', '#8fb0ff'], cast: '#030820', order: 'rtl',
    styles: { a: sty('#f4f6ff', '#5a6680', '#ffffff', { gloss: .3 }), b: sty('#2f5bff', '#0a1d6a', '#cdd9ff') },
    lines: [{ text: 'BATTLE', font: 'Anton-Regular.ttf', size: 230, x: 120, y: 20, track: -.08, style: 'a', jit: { s: .08, y: .06, rot: 5, shear: .12 }, bold: 4 }] });
  const f = fx('k05', { ring: [{ pts: Array.from({ length: 40 }, (_, i) => [512 + 400 * Math.cos(i / 39 * 6.2 - 1.6), 790 + 400 * Math.sin(i / 39 * 6.2 - 1.6)]), w: 22, color: '#f4f6ff', dry: .55, seed: 9 }], ...grunge(51, '#cdd9ff') });
  const stage = `<rect width="${W}" height="${H}" fill="#0b0c12"/><circle cx="512" cy="790" r="390" fill="url(#spot)"/><defs><radialGradient id="spot"><stop offset="0" stop-color="#2a3350"/><stop offset="1" stop-color="#0b0c12"/></radialGradient></defs>`;
  const fig = img(ph('break-cut-ed.png'), `left:300px;top:430px;height:760px`);
  const info = T(`left:0;width:${W}px;top:1300px;text-align:center;color:#f4f6ff;font:400 76px ${KO}`, '11.08 토 18:00')
    + T(`left:0;width:${W}px;top:1400px;text-align:center;color:#8fb0ff;font:400 42px ${KO}`, '홍대 레드로드 야외무대 · 1:1 배틀')
    + T(`left:40px;top:640px;color:#f4f6ff;font:700 24px/1.6 ${MONO};writing-mode:vertical-rl`, 'DJ · MC · JUDGE ×3')
    + T(`right:40px;top:640px;color:#2f5bff;font:400 40px/1.1 ${EN};transform:rotate(90deg);transform-origin:100% 0`, 'CYPHER NIGHT');
  return { bg: '#0b0c12', body: svg(stage) + f('ring') + fig + place('k05', t1, 0, 60, 1024) + place('k05', t2, 0, 1020, 1024) + info + f('grunge') + vign(.6, '#000') };
};
// k06 자전거 — 위에서 내려다본 시점 사진 전체, 길 방향을 따라 세운 영문 제목(세로), 오른쪽 아래 빨강 정보 판
D.k06 = () => {
  const t = title('k06', { W: 1240, H: 520, seed: 18, side: ['#6a0e08', '#ff8a7a'], cast: '#1a0403',
    styles: { a: sty('#f7f4ee', '#7c776e', '#ffffff', { paper: true }), b: sty('#ff3b2f', '#6a0e08', '#ffd0c8') },
    lines: [{ text: 'RIDE', font: 'Anton-Regular.ttf', size: 330, x: 30, y: 10, track: -.06, style: 'a', jit: { s: .08, y: .05, rot: 4, shear: .14 }, bold: 4 },
      { text: 'ON', font: 'Anton-Regular.ttf', size: 330, x: 780, y: 120, track: -.06, style: 'b', jit: { s: .08, y: .05, rot: 4, shear: .14 }, bold: 4 }] });
  const f = fx('k06', { lanes: [{ pts: [[930, 0], [940, 760]], w: 14, color: '#f7f4ee', dry: .6, seed: 10 }], ...grunge(61) });
  const photo = img(ph('bike-ed.png'), `left:-40px;top:0;height:${H}px`);
  const panel = `<rect x="560" y="1110" width="430" height="390" fill="#c81f16" stroke="${ink}" stroke-width="5"/>`;
  const info = T(`left:590px;top:1130px;width:380px;color:#f7f4ee;font:400 40px/1.15 ${KO}`, '한강 자전거 축제')
    + T(`left:590px;top:1196px;width:380px;color:#f7f4ee;font:400 72px ${KO}`, '10.03 금')
    + T(`left:590px;top:1290px;width:380px;color:#f7f4ee;font:400 40px ${KO}`, '아침 8시 출발')
    + T(`left:590px;top:1350px;width:380px;color:#f7f4ee;font:400 32px/1.3 ${KO}`, '여의도 한강공원<br>물빛광장 · 10km')
    + T(`left:40px;top:40px;color:#f7f4ee;font:700 26px ${MONO};background:${ink};padding:4px 12px`, 'HELMET ON / FREE ENTRY');
  return { bg: '#555', body: photo + f('lanes') + place('k06', t, -330, 620, 1240, -90) + svg(panel) + info + svg(hazard(600, 1060, 7, '#f7f4ee')) + f('grunge') + vign(.45) };
};
// k07 구제 장터 — 오려 붙인 콜라주: 크림 종이 위 테이프 붙인 사진 카드 3장, 가운데 스티커처럼 기운 제목, 가격표
D.k07 = () => {
  const t = title('k07', { W: 900, H: 640, seed: 21, side: ['#5a3a00', '#ffe08a'], cast: '#1d1405',
    styles: { a: sty('#e1a722', '#5a3a00', '#fff0c0'), b: sty('#1f2a44', '#0a0f1c', '#9fb0d8') },
    lines: [{ text: '구제', font: 'DoHyeon-Regular.ttf', size: 330, x: 30, y: 0, track: -.12, style: 'a', jit: { s: .1, y: .06, rot: 7, shear: .1 }, bold: 8 },
      { text: '장터', font: 'DoHyeon-Regular.ttf', size: 330, x: 260, y: 290, track: -.12, style: 'b', jit: { s: .1, y: .06, rot: 7, shear: .1 }, bold: 8 }] });
  const f = fx('k07', { tape: [], ...grunge(71, '#3a2a10') });
  const card = (x, y, w, h, rot, crop) => T(`left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform:rotate(${rot}deg);background:#fbf6ea;padding:14px;box-shadow:8px 12px 0 rgba(0,0,0,.25)`,
    `<div style="width:100%;height:100%;background:url(${rel(ph('thrift-ed.png'))}) ${crop};background-size:260%"></div>`)
    + T(`left:${x + w / 2 - 60}px;top:${y - 18}px;width:120px;height:36px;background:rgba(233,214,160,.85);transform:rotate(${rot - 6}deg)`, '');
  const paper = `<rect width="${W}" height="${H}" fill="#efe6d2"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity=".7"/>` + checker(0, 1460, 48, 4, 22, '#1f2a44');
  const tag = (x, y, rot, txt) => T(`left:${x}px;top:${y}px;transform:rotate(${rot}deg);background:#fbf6ea;border:4px solid ${ink};border-radius:8px 30px 30px 8px;padding:8px 26px 8px 34px;font:400 44px ${KO};color:${ink}`, txt);
  const info = T(`left:40px;top:1210px;color:#1f2a44;font:400 66px/1.1 ${KO}`, '5월 매주 토요일')
    + T(`left:40px;top:1290px;color:#8a2c0a;font:400 50px ${KO}`, '오전 11시 — 오후 6시')
    + T(`left:40px;top:1360px;color:#1f2a44;font:400 40px ${KO}`, '망원동 골목 공터')
    + T(`right:40px;top:40px;color:#1f2a44;font:400 40px ${EN};transform:rotate(5deg)`, 'THRIFT MARKET');
  return { bg: '#efe6d2', body: svg(paper) + card(40, 120, 400, 520, -6, '10% 30%') + card(560, 90, 420, 560, 5, '80% 60%') + card(320, 560, 380, 380, -2, '45% 90%')
    + place('k07', t, 62, 520, 900, -6) + tag(680, 1080, 8, '₩5,000~') + tag(700, 1220, -4, '1+1') + info + f('grunge') + vign(.3, '#3a2a10') };
};
// k08 커피 — 정적인 주제라 여백 많게: 크림 종이, 위 왼쪽 제목(작게), 가운데 아치형 사진 창, 가는 선과 작은 정보
D.k08 = () => {
  const t = title('k08', { W: 940, H: 300, seed: 24, side: ['#3a2418', '#e0a96a'], cast: '#1a0e08', depth: [-5, 14],
    styles: { a: sty('#c98a4b', '#4a2c18', '#ffe4c0'), b: sty('#3a2418', '#1a0e08', '#b08060') },
    lines: [{ text: 'BREW', font: 'DelaGothicOne-Regular.ttf', size: 170, x: 20, y: 20, track: -.14, style: 'b', jit: { s: .08, y: .06, rot: 5, shear: .08 } },
      { text: 'LAB', font: 'DelaGothicOne-Regular.ttf', size: 170, x: 520, y: 80, track: -.14, style: 'a', jit: { s: .08, y: .06, rot: 5, shear: .08 } }] });
  const f = fx('k08', { pour: [{ pts: [[140, 1340], [420, 1330]], w: 6, color: '#c98a4b', dry: .5, seed: 12 }], ...grunge(81, '#3a2418') });
  const paper = `<rect width="${W}" height="${H}" fill="#f1e8d8"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity=".55"/><path d="M60 400 h904 M60 1290 h904" stroke="#3a2418" stroke-width="2"/>`;
  const arch = T(`left:262px;top:450px;width:500px;height:780px;border-radius:250px 250px 10px 10px;overflow:hidden;border:4px solid #3a2418`, `<img alt="" src="${rel(ph('coffee-ed.png'))}" style="width:100%;height:100%;object-fit:cover">`);
  const info = T(`left:60px;top:300px;color:#3a2418;font:400 40px ${KO}`, '로스터리 오픈 — 첫 잔은 무료')
    + T(`left:60px;top:1320px;color:#3a2418;font:400 64px ${KO}`, '3.14 금 오전 10시')
    + T(`left:60px;top:1410px;color:#8a5a34;font:400 38px ${KO}`, '연남동 골목 1층')
    + T(`right:60px;top:1330px;color:#3a2418;font:700 24px/1.5 ${MONO};text-align:right`, 'SINGLE ORIGIN<br>HAND DRIP<br>SINCE 2027')
    + T(`left:60px;top:470px;color:#8a5a34;font:700 22px/1.6 ${MONO};writing-mode:vertical-rl`, 'ROASTED IN SEOUL — BATCH 001');
  return { bg: '#f1e8d8', body: svg(paper) + arch + place('k08', t, 40, 60, 940) + f('pour') + info + svg(target(860, 560, '#3a2418', 18)) + f('grunge') };
};
// k09 래퍼 — 잡지 표지 클로즈업: 흑백 인물이 화면을 채우고, 제호처럼 맨 위 제목(명조) 뒤로 머리, 왼쪽 표지 문구, 바코드
D.k09 = () => {
  const t = title('k09', { W: 1024, H: 400, seed: 27, side: ['#5a3c06', '#ffe08a'], cast: '#0a0702',
    styles: { a: sty('#e8b43a', '#5a3c06', '#fff2c8'), b: sty('#f4f1ea', '#6c6860', '#ffffff', { paper: true }) },
    lines: [{ text: '밤의', font: 'NanumMyeongjo-ExtraBold.ttf', size: 250, x: 40, y: 40, track: -.1, style: 'b', jit: { s: .08, y: .05, rot: 4 }, bold: 7 },
      { text: '소리', font: 'NanumMyeongjo-ExtraBold.ttf', size: 290, x: 480, y: 60, track: -.1, style: 'a', jit: { s: .08, y: .05, rot: 4 }, bold: 7 }] });
  const f = fx('k09', { mark: [{ pts: [[50, 980], [300, 960]], w: 12, color: '#e8b43a', dry: .5, seed: 14 }], ...grunge(91) });
  const bgp = img(ph('rap-ed.png'), `left:-60px;top:230px;width:${W + 120}px;filter:grayscale(1) contrast(1.15);transform:scaleX(-1)`); // 뒤집어서 머리를 오른쪽으로 — 왼쪽 제목이 보이고 오른쪽 제목만 머리 뒤로
  const head = img(ph('rap-cut-ed.png'), `left:-60px;top:230px;width:${W + 120}px;filter:grayscale(1) contrast(1.15);clip-path:inset(0 0 74% 0);transform:scaleX(-1)`);
  const info = T(`left:40px;top:24px;color:#e8b43a;font:700 26px ${MONO}`, 'VOL.07 — WINTER ISSUE')
    + T(`right:40px;top:24px;color:#f4f1ea;font:700 26px ${MONO}`, '₩0 / FREE')
    + T(`left:40px;top:760px;color:#f4f1ea;font:400 40px/1.15 ${KO};text-shadow:0 3px 0 #000`, '새 앨범 발매')
    + T(`left:40px;top:812px;color:#e8b43a;font:400 36px/1.15 ${EN};text-shadow:0 3px 0 #000`, 'NEW ALBUM<br>OUT NOW')
    + T(`left:40px;top:1020px;color:#f4f1ea;font:400 34px/1.3 ${KO};text-shadow:0 3px 0 #000`, '발매 기념 공연<br>이태원 언더 스테이지')
    + T(`left:40px;top:1250px;color:#e8b43a;font:400 96px ${KO};text-shadow:0 4px 0 #000`, '12.31')
    + T(`left:40px;top:1366px;color:#f4f1ea;font:400 44px ${KO};text-shadow:0 3px 0 #000`, '자정 공개 · 밤 11시 공연');
  const panel9 = `<defs><linearGradient id="sh9" x2="1"><stop offset="0" stop-color="#0a0a0a" stop-opacity=".9"/><stop offset=".75" stop-color="#0a0a0a" stop-opacity=".55"/><stop offset="1" stop-color="#0a0a0a" stop-opacity="0"/></linearGradient></defs><rect x="0" y="730" width="560" height="740" fill="url(#sh9)"/>`;
  return { bg: '#111', body: bgp + svg(panel9) + place('k09', t, 0, 40, 1024) + head + f('mark') + info + svg(barcode(820, 1410, 80, '#f4f1ea') + hazard(820, 1370, 5, '#e8b43a')) + f('grunge') + vign(.55, '#000') };
};
// k10 롤러 디스코 — 레트로 햇살 바탕 + 바둑판 바닥, 가운데 인물, 위에 아치로 휜 제목, 미러볼
D.k10 = () => {
  const t = title('k10', { W: 1024, H: 560, seed: 30, side: ['#5a0a3a', '#ffb0de'], cast: '#2a0420',
    styles: { a: sty('#ff4fa3', '#5a0a3a', '#ffe0f0'), b: sty('#19c3b9', '#064a46', '#c8fff8') },
    lines: [{ text: 'ROLLER', font: 'Shrikhand-Regular.ttf', size: 190, x: 30, y: 60, track: -.12, style: 'a', jit: { s: .08, y: .04, rot: 6 }, arc: 9 },
      { text: 'DISCO', font: 'Shrikhand-Regular.ttf', size: 220, x: 170, y: 270, track: -.12, style: 'b', jit: { s: .08, y: .04, rot: 6 }, arc: -6 }] });
  const f = fx('k10', { sparkle: [], ...grunge(101, '#ffe0f0') });
  const rays = Array.from({ length: 24 }, (_, i) => { const a0 = i / 24 * 6.283, a1 = (i + .5) / 24 * 6.283; return `<path d="M512 700 L${512 + 1600 * Math.cos(a0)} ${700 + 1600 * Math.sin(a0)} L${512 + 1600 * Math.cos(a1)} ${700 + 1600 * Math.sin(a1)}Z" fill="#ffd6e8"/>`; }).join('');
  const bg = `<rect width="${W}" height="${H}" fill="#fff1e0"/>${rays}<g transform="translate(0 1180) skewX(-12)">${checker(-200, 0, 30, 8, 46, '#19c3b9')}</g><rect y="1170" width="${W}" height="10" fill="${ink}"/>`;
  const ball = `<circle cx="860" cy="660" r="80" fill="#c9ccd6" stroke="${ink}" stroke-width="5"/>${Array.from({ length: 6 }, (_, i) => `<path d="M${790 + i * 28} 600 v120" stroke="#8a8f9c" stroke-width="2"/><path d="M790 ${606 + i * 22} h140" stroke="#8a8f9c" stroke-width="2"/>`).join('')}<path d="M860 580 v-120" stroke="${ink}" stroke-width="4"/>`;
  const fig = img(ph('roller-cut-ed.png'), `left:20px;top:430px;height:900px`);
  const stool = `<g stroke="${ink}" stroke-width="5"><rect x="360" y="985" width="250" height="190" fill="#19c3b9"/><rect x="360" y="985" width="250" height="34" fill="#ff4fa3"/><path d="M360 1080 h250" stroke-width="3"/></g>`; // 앉은 자리(허공에 앉은 것처럼 보이지 않게)
  const info = T(`left:40px;top:1280px;color:${ink};background:#fff1e0;padding:4px 16px;font:400 76px ${KO}`, '7.19 토 20:00')
    + T(`left:40px;top:1390px;color:#fff1e0;background:${ink};padding:4px 16px;font:400 42px ${KO}`, '잠실 야외 롤러장 · 스케이트 대여 무료')
    + T(`right:40px;top:40px;color:#5a0a3a;font:400 40px ${KO};transform:rotate(6deg)`, '롤러 디스코 나이트');
  return { bg: '#fff1e0', body: svg(bg + ball + stool) + fig + place('k10', t, 0, 40, 1024) + info + f('grunge') + vign(.3, '#5a0a3a') };
};

// g01 (12/16 시험) — ComfyUI 4차 글자(햄버거 배치 + 원본 느낌 IP-Adapter)로 만든 포스터. 원본을 참고로 그린 글자라 시안 창고에 넣지 않는다(쓸 만한지 판단용).
// 구조: 거꾸로 선 브레이커의 손이 제목(GROUND = 바닥)을 짚는다. 제목이 무대 바닥 역할, 오른쪽 빈 곳에 큰 날짜.
D.g01 = () => {
  const tsrc = path.join(ROOT, 'workspace/comfy/design', (process.env.G01 || 'depth06-ip08-s1') + '-title.png');
  const f = fx('g01', { bar: [{ pts: [[560, 1330], [800, 1300], [1060, 1262]], w: 70, color: '#d8321c', dry: .35, seed: 21 }, { pts: [[-40, 1420], [200, 1398]], w: 44, color: '#d8321c', dry: .5, seed: 22 }], ...grunge(91, '#c9d3e0') });
  const bg = `<defs><radialGradient id="spG" cx=".42" cy=".38" r=".75"><stop offset="0" stop-color="#3b4658"/><stop offset=".55" stop-color="#1d2430"/><stop offset="1" stop-color="#0c0f15"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#spG)"/>`;
  const sc = 1.16, hx = 505, hy = 906, L = 380 - hx * sc, Tp = 1142 - hy * sc; // 상자를 지운 오림(break-cut-g01), 손바닥이 R 윗면을 짚게
  const fig = img(ph('break-cut-g01.png'), `left:${L}px;top:${Tp}px;width:${911 * sc}px`, '거꾸로 한 손으로 선 브레이커');
  const info = T(`left:40px;top:36px;color:#c9d3e0;font:700 26px ${MONO};letter-spacing:.08em`, 'BREAKING 1:1 BATTLE')
    + T(`right:40px;top:36px;color:#ff6a4a;font:700 26px ${MONO};letter-spacing:.08em`, 'VOL.03')
    + T(`right:44px;top:330px;text-align:right;color:#f1e6d2;font:400 150px/0.95 ${KO}`, '01.17')
    + T(`right:44px;top:478px;text-align:right;color:#ff6a4a;font:400 64px ${KO}`, '토 17:00')
    + T(`right:44px;top:570px;text-align:right;color:#f1e6d2;font:400 46px/1.25 ${KO}`, '성수 언더스테이지<br>B1 원형 무대')
    + T(`right:44px;top:720px;text-align:right;color:#c9d3e0;font:400 46px/1.25 ${KO}`, '바닥을 지배하는 자가<br>이긴다')
    + T(`left:40px;top:1440px;color:#c9d3e0;font:700 26px ${MONO};letter-spacing:.06em`, 'DJ · MC · JUDGE ×3 / ENTRY ₩10,000');
  return { bg: '#0c0f15', body: svg(bg) + f('bar') + place('g01', tsrc, 12, 1100, 1000) + fig + info + f('grunge') + vign(.55, '#05070a') };
};

const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : Object.keys(D);
const { srv, base } = await serve(); const b = await openBrowser();
for (const id of only) {
  const d = D[id](); const f = path.join(OUT, id + '.html'); fs.writeFileSync(f, page({ W, H, bg: d.bg, body: d.body }));
  const pg = await b.newPage({ viewport: { width: W, height: H } }); await pg.goto(base + rel(f), { waitUntil: 'networkidle' });
  await pg.waitForFunction(() => document.body.dataset.ready, null, { timeout: 60000 }); await pg.waitForTimeout(300);
  const raw = path.join(OUT, id + '-raw.png'); await pg.locator('section.tpl').screenshot({ path: raw }); await pg.close();
  // 지킬 곳(제목 자리) → 종이 질감은 약하게
  const prot = path.join(OUT, id + '-protect.png');
  py(['-c', `import cv2,numpy as np,json,sys\nP=json.loads(sys.argv[1]); m=np.zeros((${H},${W}),np.uint8)\nfor s,l,t,w,r in P:\n  a=cv2.imread(s,cv2.IMREAD_UNCHANGED)[...,3]; h=int(a.shape[0]*w/a.shape[1]); a=cv2.resize(a,(int(w),h)); c=np.zeros((${H},${W}),np.uint8)\n  x0,y0=int(l),int(t); xa,ya=max(0,x0),max(0,y0); xb,yb=min(${W},x0+a.shape[1]),min(${H},y0+h)\n  if xb>xa and yb>ya: c[ya:yb,xa:xb]=a[ya-y0:yb-y0,xa-x0:xb-x0]\n  if r: M=cv2.getRotationMatrix2D((x0+a.shape[1]/2,y0+h/2),-r,1); c=cv2.warpAffine(c,M,(${W},${H}))\n  m=np.maximum(m,c)\ncv2.imwrite(sys.argv[2],cv2.dilate(m,np.ones((7,7),np.uint8)))`, JSON.stringify(PROT[id] || []), prot]);
  py(['scripts/street/texturize.py', raw, path.join(OUT, id + '.png'), '--paper', '.12', '--stamps', '14', '--seed', String(id.slice(1) * 7 + (id[0] === 'g' ? 101 : 0)), '--protect', prot]);
  console.log('ok', id);
}
await b.close(); srv.close();
