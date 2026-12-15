// 스트릿 그래피티 포스터 (핀 공부 1: "NO SIGNAL", 12/15 운영자와 한 장씩 작업)
// 운영자가 꼽은 핵심: ① 그래피티 손글씨 제목 ② 인물·배경과 어울리는 색 ③ 실사에 가까운 그림체 인물 + 크레파스 질감.
// 핀의 그림·문구는 쓰지 않는다. 같은 '문법'으로 우리 주제·인물(무료 사진 → crayon.py)·한글 레터링을 새로 만든다.
//   node scripts/street/poster.mjs [--out workspace/street/out]
import fs from 'node:fs';
import path from 'node:path';
import { openBrowser } from '../../src/browser.mjs';
import { rng } from '../../src/mood.mjs';
import { ROOT, page, OT_HELPER, serve, rel, esc } from '../masters/lib.mjs';
import { checkFile } from '../qa/check.mjs';

const arg = (k, d) => (process.argv.includes('--' + k) ? process.argv[process.argv.indexOf('--' + k) + 1] : d);
const OUT = path.resolve(ROOT, arg('out', 'workspace/street/out')); fs.mkdirSync(path.join(OUT, 'html'), { recursive: true });
const W = 1080, H = 1350;

// 주제(문구는 지어낸 예시). 팔레트는 인물 색과 맞춘다(운영자: 색감이 인물·배경과 어울려야 함)
export const STREET = [
  { id: 'hiphop-live', fig: 'rapper.png', ko: ['볼륨', '업'], en: ['VOLUME', 'UP'],
    infoKo: ['11월 28일 금 · 밤 11시', '을지로 지하 B2', '언더그라운드 힙합 라이브'], infoEn: ['FRI 11.28 — 23:00', 'EULJIRO B2 BASEMENT', 'UNDERGROUND HIP-HOP LIVE'],
    tagsKo: ['라이브', '랩', '베이스'], tagsEn: ['LIVE', 'RAP', 'BASS'], tape: ['입장 20,000원', 'ENTRY 20,000 KRW'],
    pal: { bg: '#262b38', paper: '#efe6d2', c1: '#e53a2f', c2: '#f7f3ea', acc: '#2f63ff', acc2: '#ffd31f', ink: '#151515', dark: '#1d2a6b' } },
  { id: 'dance-battle', fig: 'jump.png', ko: ['스트릿', '배틀'], en: ['STREET', 'BATTLE'],
    infoKo: ['12월 6일 토 · 오후 3시', '홍대 야외 특설무대', '2대2 · 모든 장르'], infoEn: ['SAT 12.06 — 15:00', 'HONGDAE OPEN STAGE', '2 VS 2 · ALL STYLES'],
    tagsKo: ['브레이킹', '팝핑', '크럼프'], tagsEn: ['BREAKING', 'POPPING', 'KRUMP'], tape: ['우승 상금 300만원', 'PRIZE 3,000,000 KRW'],
    pal: { bg: '#1e1b33', paper: '#f1e9d8', c1: '#ff2d87', c2: '#ffe23d', acc: '#22c8ff', acc2: '#ffe23d', ink: '#141414', dark: '#22307a' } },
  { id: 'skate-jam', fig: 'skater.png', ko: ['스케이트', '잼'], en: ['SKATE', 'JAM'],
    infoKo: ['9월 14일 일 · 오후 1시', '뚝섬 스케이트파크', '초보부터 고수까지 누구나'], infoEn: ['SUN 09.14 — 13:00', 'TTUKSEOM SKATEPARK', 'ALL LEVELS WELCOME'],
    tagsKo: ['베스트 트릭', '게임 오브 스케이트', 'DJ'], tagsEn: ['BEST TRICK', 'GAME OF SKATE', 'DJ SET'], tape: ['참가비 무료', 'FREE ENTRY'],
    pal: { bg: '#21464c', paper: '#f3ead6', c1: '#ff7a1a', c2: '#fff4df', acc: '#ff5fa2', acc2: '#c8ff3a', ink: '#151515', dark: '#1f4f5a' } },
];

function make(t, lang, seed) {
  const r = rng(t.id + lang + seed); const P = t.pal; const ko = lang === 'ko';
  const words = ko ? t.ko : t.en; const oneLine = [...words.join('')].length <= 4; const info = ko ? t.infoKo : t.infoEn; const tags = ko ? t.tagsKo : t.tagsEn;
  const fontTitle = ko ? (seed % 2 ? 'BlackAndWhitePicture-Regular.ttf' : 'EastSeaDokdo-Regular.ttf') : (seed % 2 ? 'SedgwickAveDisplay-Regular.ttf' : 'PermanentMarker-Regular.ttf');
  const handFont = ko ? "'Dokdo'" : "'PermanentMarker'";
  // 찢긴 종이 조각
  const torn = (x, y, w, h, rot, col) => { const pts = []; const n = 18;
    for (let i = 0; i <= n; i++) pts.push([x + w * i / n, y + (r() - .5) * 16]); for (let i = 0; i <= n; i++) pts.push([x + w + (r() - .5) * 16, y + h * i / n]);
    for (let i = n; i >= 0; i--) pts.push([x + w * i / n, y + h + (r() - .5) * 16]); for (let i = n; i >= 0; i--) pts.push([x + (r() - .5) * 16, y + h * i / n]);
    return `<polygon points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="${col}" transform="rotate(${rot} ${x + w / 2} ${y + h / 2})" filter="url(#paper)"/>`; };
  // 스프레이 덩어리 + 튄 점
  const spray = (cx, cy, rx, ry, col) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${col}" filter="url(#spray)" opacity=".9"/>` +
    Array.from({ length: 34 }, () => { const a = r() * 6.283, d = (1 + r() * .9) * Math.max(rx, ry); return `<circle cx="${(cx + Math.cos(a) * d).toFixed(0)}" cy="${(cy + Math.sin(a) * d * .8).toFixed(0)}" r="${(1 + r() * 5).toFixed(1)}" fill="${col}"/>`; }).join('');
  // 낙서(크레파스 선)
  const D = {
    crown: (x, y, s, c) => `<path d="M${x} ${y + 60 * s} L${x + 8 * s} ${y} L${x + 38 * s} ${y + 38 * s} L${x + 62 * s} ${y - 6 * s} L${x + 88 * s} ${y + 36 * s} L${x + 116 * s} ${y + 2 * s} L${x + 120 * s} ${y + 62 * s} Z" fill="none" stroke="${c}" stroke-width="${9 * s}" stroke-linejoin="round" filter="url(#crayon)"/>`,
    smile: (x, y, s, c) => `<g filter="url(#crayon)" fill="none" stroke="${c}" stroke-width="${9 * s}" stroke-linecap="round"><circle cx="${x}" cy="${y}" r="${62 * s}"/><path d="M${x - 30 * s} ${y - 22 * s} l18 18 M${x - 30 * s} ${y - 4 * s} l18 -18 M${x + 14 * s} ${y - 22 * s} l18 18 M${x + 14 * s} ${y - 4 * s} l18 -18"/><path d="M${x - 34 * s} ${y + 18 * s} Q${x} ${y + 52 * s} ${x + 34 * s} ${y + 18 * s}"/></g>`,
    bolt: (x, y, s, c) => `<path d="M${x} ${y} L${x + 70 * s} ${y + 40 * s} L${x + 40 * s} ${y + 50 * s} L${x + 120 * s} ${y + 110 * s}" fill="none" stroke="${c}" stroke-width="${11 * s}" stroke-linejoin="round" stroke-linecap="round" filter="url(#crayon)"/>`,
    x: (x, y, s, c) => `<path d="M${x} ${y} l${60 * s} ${60 * s} M${x + 60 * s} ${y} l${-60 * s} ${60 * s}" stroke="${c}" stroke-width="${12 * s}" stroke-linecap="round" filter="url(#crayon)"/>`,
    star: (x, y, s, c) => `<path d="M${x} ${y - 40 * s} L${x + 12 * s} ${y - 12 * s} L${x + 42 * s} ${y - 10 * s} L${x + 18 * s} ${y + 10 * s} L${x + 26 * s} ${y + 40 * s} L${x} ${y + 22 * s} L${x - 26 * s} ${y + 40 * s} L${x - 18 * s} ${y + 10 * s} L${x - 42 * s} ${y - 10 * s} L${x - 12 * s} ${y - 12 * s} Z" fill="none" stroke="${c}" stroke-width="${8 * s}" stroke-linejoin="round" filter="url(#crayon)"/>`,
    scribble: (x, y, s, c) => `<path d="M${x} ${y} c30 -30 60 30 90 0 s60 30 90 0 s60 30 90 0" fill="none" stroke="${c}" stroke-width="${8 * s}" stroke-linecap="round" filter="url(#crayon)"/>`,
    arrow: (x, y, s, c) => `<path d="M${x} ${y} q${60 * s} ${-70 * s} ${130 * s} ${-20 * s} m${-30 * s} ${-26 * s} l${30 * s} ${26 * s} l${-38 * s} ${12 * s}" fill="none" stroke="${c}" stroke-width="${8 * s}" stroke-linecap="round" stroke-linejoin="round" filter="url(#crayon)"/>`,
  };
  // 바탕 조각·스프레이·낙서를 시안마다 다르게(운영자 12/15: 배경이 다 같고 색만 바뀐 건 별로) — 개수·모양·위치·각도를 무작위로
  const pick = (arr) => arr[Math.floor(r() * arr.length)]; const rr = (a0, a1) => a0 + r() * (a1 - a0);
  const ivoryBase = false; const baseCol = P.bg; const pieceCols = [P.paper, P.paper, P.ink, P.paper]; // 운영자 12/15: 빈 백지처럼 보이면 안 됨 → 벽 전체를 덮는다
  const tornShape = (kind, x, y, w, h, rot, col) => { if (kind === 'rect' || kind === 'strip') return torn(x, y, w, h, rot, col);
    const n = 26, pts = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283; const rad = kind === 'tri' ? (1 + .5 * Math.cos(3 * a)) : 1; pts.push([x + w / 2 + Math.cos(a) * w / 2 * rad * (0.9 + r() * .2), y + h / 2 + Math.sin(a) * h / 2 * rad * (0.9 + r() * .2)]); }
    return `<polygon points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="${col}" transform="rotate(${rot} ${x + w / 2} ${y + h / 2})" filter="url(#paper)"/>`; };
  let layer = `<rect width="${W}" height="${H}" fill="${baseCol}"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity="${ivoryBase ? .25 : .5}"/>`;
  layer += `<rect width="${W}" height="${H}" filter="url(#grain)" opacity=".16"/>`;
  const sprays = { blob: (x, y, c) => spray(x, y, rr(110, 220), rr(90, 180), c),
    drip: (x, y, c) => spray(x, y, rr(90, 150), rr(70, 120), c) + Array.from({ length: 4 + Math.floor(r() * 4) }, () => { const dx = x + rr(-100, 100), w = rr(6, 14); return `<rect x="${dx}" y="${y + 40}" width="${w}" height="${rr(80, 260)}" rx="${w / 2}" fill="${c}"/>`; }).join(''),
    stroke: (x, y, c) => `<path d="M${x - 260} ${y} q130 ${rr(-120, 120)} 260 0 t260 0" fill="none" stroke="${c}" stroke-width="${rr(60, 110)}" stroke-linecap="round" filter="url(#spray)" opacity=".9"/>`,
    ring: (x, y, c) => `<circle cx="${x}" cy="${y}" r="${rr(90, 160)}" fill="none" stroke="${c}" stroke-width="${rr(34, 60)}" filter="url(#spray)" opacity=".9"/>`,
    dots: (x, y, c) => Array.from({ length: 70 }, () => `<circle cx="${(x + rr(-220, 220)).toFixed(0)}" cy="${(y + rr(-160, 160)).toFixed(0)}" r="${rr(1, 9).toFixed(1)}" fill="${c}"/>`).join('') };
  // 큰 스프레이로 벽을 먼저 덮고(격자 위 고르게, 위치는 흔들기), 그 위에 작은 스프레이
  for (let gy = 0; gy < 4; gy++) for (let gx = 0; gx < 3; gx++) if (r() < .72) layer += spray(W * (gx + .5) / 3 + rr(-90, 90), H * (gy + .5) / 4 + rr(-80, 80), rr(170, 260), rr(140, 210), pick([P.acc, P.acc, P.acc, P.dark, P.c1]));
  const np = 4 + Math.floor(r() * 4);
  for (let i = 0; i < np; i++) { const kind = pick(['rect', 'rect', 'strip', 'blob', 'tri']); const col = pick(pieceCols);
    const w = kind === 'strip' ? rr(700, 1200) : rr(240, 520), h = kind === 'strip' ? rr(90, 170) : rr(200, 460);
    layer += tornShape(kind, rr(-200, W - 200), rr(-100, H - 200), w, h, rr(-24, 24), col); }
  const ns = 4 + Math.floor(r() * 4);
  for (let i = 0; i < ns; i++) layer += sprays[pick(Object.keys(sprays))](rr(80, W - 80), rr(120, H - 160), pick([P.acc, P.acc, P.c1, P.acc2, P.c2]));
  Object.assign(D, {
    heart: (x, y, s, c) => `<path d="M${x} ${y + 40 * s} C${x - 70 * s} ${y - 10 * s} ${x - 30 * s} ${y - 60 * s} ${x} ${y - 20 * s} C${x + 30 * s} ${y - 60 * s} ${x + 70 * s} ${y - 10 * s} ${x} ${y + 40 * s}Z" fill="none" stroke="${c}" stroke-width="${9 * s}" stroke-linejoin="round" filter="url(#crayon)"/>`,
    spiral: (x, y, s, c) => `<path d="${Array.from({ length: 40 }, (_, i) => { const a = i * .45, d = 4 + i * 1.6; return (i ? 'L' : 'M') + (x + Math.cos(a) * d * s).toFixed(1) + ' ' + (y + Math.sin(a) * d * s).toFixed(1); }).join(' ')}" fill="none" stroke="${c}" stroke-width="${8 * s}" stroke-linecap="round" filter="url(#crayon)"/>`,
    zigzag: (x, y, s, c) => `<path d="M${x} ${y} l${25 * s} ${-30 * s} l${25 * s} ${30 * s} l${25 * s} ${-30 * s} l${25 * s} ${30 * s} l${25 * s} ${-30 * s}" fill="none" stroke="${c}" stroke-width="${9 * s}" stroke-linejoin="round" stroke-linecap="round" filter="url(#crayon)"/>`,
    loop: (x, y, s, c) => `<ellipse cx="${x}" cy="${y}" rx="${90 * s}" ry="${40 * s}" fill="none" stroke="${c}" stroke-width="${7 * s}" transform="rotate(${rr(-20, 20)} ${x} ${y})" filter="url(#crayon)"/><ellipse cx="${x + 6}" cy="${y + 4}" rx="${86 * s}" ry="${44 * s}" fill="none" stroke="${c}" stroke-width="${5 * s}" filter="url(#crayon)"/>`,
    hash: (x, y, s, c) => `<path d="M${x + 15 * s} ${y - 40 * s} l${-10 * s} ${80 * s} M${x + 45 * s} ${y - 40 * s} l${-10 * s} ${80 * s} M${x - 10 * s} ${y - 12 * s} h${70 * s} M${x - 16 * s} ${y + 16 * s} h${70 * s}" stroke="${c}" stroke-width="${9 * s}" stroke-linecap="round" filter="url(#crayon)"/>`,
    sparkle: (x, y, s, c) => `<path d="M${x} ${y - 50 * s} Q${x + 6 * s} ${y - 6 * s} ${x + 50 * s} ${y} Q${x + 6 * s} ${y + 6 * s} ${x} ${y + 50 * s} Q${x - 6 * s} ${y + 6 * s} ${x - 50 * s} ${y} Q${x - 6 * s} ${y - 6 * s} ${x} ${y - 50 * s}Z" fill="${c}" filter="url(#crayon)"/>`,
    note: (x, y, s, c) => `<g filter="url(#crayon)"><path d="M${x} ${y + 30 * s} v${-80 * s} l${50 * s} ${-14 * s} v${80 * s}" fill="none" stroke="${c}" stroke-width="${8 * s}"/><ellipse cx="${x - 12 * s}" cy="${y + 32 * s}" rx="${16 * s}" ry="${12 * s}" fill="${c}"/><ellipse cx="${x + 38 * s}" cy="${y + 18 * s}" rx="${16 * s}" ry="${12 * s}" fill="${c}"/></g>`,
    bang: (x, y, s, c) => `<g filter="url(#crayon)" stroke="${c}" stroke-width="${11 * s}" stroke-linecap="round">${[0, 1, 2].map((k) => `<path d="M${x + k * 28 * s} ${y - 40 * s} v${50 * s}"/><circle cx="${x + k * 28 * s}" cy="${y + 34 * s}" r="${3 * s}" fill="${c}"/>`).join('')}</g>`,
    eye: (x, y, s, c) => `<g filter="url(#crayon)" fill="none" stroke="${c}" stroke-width="${8 * s}"><path d="M${x - 60 * s} ${y} Q${x} ${y - 46 * s} ${x + 60 * s} ${y} Q${x} ${y + 46 * s} ${x - 60 * s} ${y}Z"/><circle cx="${x}" cy="${y}" r="${16 * s}" fill="${c}"/></g>`,
  });
  // 정보 칸(왼쪽 위·오른쪽 위·왼쪽 아래)은 비워 둔다
  const free = (x, y) => !((x < 660 && y < 330) || (x > 680 && y < 260) || (x < 640 && y > 1170));
  const nd = 24 + Math.floor(r() * 8); const names = Array.from({ length: nd }, () => pick(Object.keys(D)));
  // 벽 낙서 글씨(태그): 짧은 무작위 단어를 그래피티 글꼴로 작게
  const TAGS = ['YO', 'SEOUL', '88', 'WOW', 'ZZ', 'KR', 'OK', 'HEY', 'GO', 'ONE', '02', 'B2'];
  for (let i = 0; i < 6 + Math.floor(r() * 5); i++) { let x, y, k = 0; do { x = rr(40, W - 160); y = rr(100, H - 80); } while (!free(x, y) && ++k < 30);
    layer += `<text x="${x.toFixed(0)}" y="${y.toFixed(0)}" font-family="Sedgwick" font-size="${rr(34, 70).toFixed(0)}" fill="${pick([P.c2, P.acc2, P.c1, P.paper])}" transform="rotate(${rr(-20, 20).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})" filter="url(#crayon)" opacity=".9">${pick(TAGS)}</text>`; }
  for (const n of names) { let x, y, k = 0; do { x = rr(60, W - 160); y = rr(80, H - 120); } while (!free(x, y) && ++k < 30);
    const g = D[n](0, 0, rr(.55, 1.25), pick([P.acc2, P.acc2, P.c1, P.c2, P.paper])); layer += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${rr(-25, 25).toFixed(0)})">${g}</g>`; }
  const bgSvg = `<svg class="ab" width="${W}" height="${H}" style="left:0;top:0" aria-hidden="true"><defs>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="${seed}"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0"/></filter>
      <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="${seed + 3}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="10"/><feDropShadow dx="3" dy="5" stdDeviation="4" flood-opacity=".35"/></filter>
      <filter id="spray" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="3" seed="${seed + 5}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="70"/><feGaussianBlur stdDeviation="7"/></filter>
      <filter id="crayon"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${seed + 7}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5"/></filter>
    </defs>
    ${layer}
  </svg>`;
  // 인물: 가운데, 위에서 아래까지(제목이 다리 앞을 지나가게)
  const figPath = path.join(ROOT, 'workspace/street', t.fig);
  let front = ''; // 인물 위에 붙는 낙서 몇 개(인물과 벽을 한 덩어리로)
  for (let i = 0; i < 4; i++) { const n = pick(['x', 'star', 'sparkle', 'zigzag', 'bang', 'crown', 'smile', 'bolt']); let x, y, k = 0; do { x = rr(120, W - 200); y = rr(260, H * .5); } while (!free(x, y) && ++k < 30);
    front += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${rr(-25, 25).toFixed(0)})">${D[n](0, 0, rr(.5, .85), pick([P.acc2, P.c2, P.c1]))}</g>`; }
  const frontSvg = `<svg class="ab" width="${W}" height="${H}" style="left:0;top:0" aria-hidden="true"><defs><filter id="crayon2"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${seed + 9}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5"/></filter></defs>${front.replaceAll('url(#crayon)', 'url(#crayon2)')}</svg>`;
  const fig = `<img class="ab" src="${rel(figPath)}" style="left:50%;top:190px;height:${Math.round(H * 1.0)}px;max-width:${Math.round(W * 1.08)}px;object-fit:contain;transform:translateX(-50%);filter:drop-shadow(10px 14px 0 rgba(0,0,0,.35))">`;
  // 정보: 왼쪽 위 종이 위 손글씨(짙은 색), 오른쪽 위 검정 테이프 위 흰 글씨, 아래 노랑 테이프
  const infoHtml = `<div class="ab" style="left:36px;top:30px;max-width:620px;transform:rotate(-3deg);background:${P.paper};box-shadow:4px 6px 0 rgba(0,0,0,.3);padding:14px 22px 16px;clip-path:polygon(0 4%,6% 0,40% 3%,72% 0,100% 5%,98% 46%,100% 96%,64% 100%,30% 97%,0 100%,2% 52%);color:${P.dark};font:400 ${ko ? 60 : 46}px/1.08 ${handFont};white-space:normal">${info.map((x, i) => i === 0 ? `<span style="font-size:1.18em">${esc(x)}</span>` : esc(x)).join('<br>')}</div>
    <div class="ab nw" style="right:30px;top:42px;max-width:330px;transform:rotate(4deg);background:${P.ink};color:#f7f3ea;padding:12px 20px;font:400 ${ko ? 42 : 34}px/1.2 ${handFont};text-align:right">${tags.map(esc).join('<br>')}</div>
    <div class="ab nw" style="left:56px;bottom:46px;transform:rotate(-5deg);background:${P.acc2};color:${P.ink};padding:12px 30px;font:400 ${ko ? 48 : 40}px ${handFont};box-shadow:3px 4px 0 rgba(0,0,0,.35)">${esc(t.tape[ko ? 0 : 1])}</div>`;
  const ttl = `<svg id="ttl" class="ab" width="${W}" height="${H}" style="left:0;top:0" role="img" aria-label="${esc(words.join(' '))}"></svg>`;
  const script = `${OT_HELPER} window.__async=1;
const f=await loadFont('${fontTitle}'); const W=${W},H=${H}; const words=${JSON.stringify(words)}; const cols=['${P.c1}','${P.c2}']; let seed=${seed * 97 + 13}; const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
// 줄마다: 글자 하나씩 위치·기울기를 흔들어 손으로 쓴 느낌
// 한 줄로 쓸 짧은 제목(전체 4글자 이하): 짧은 단어를 1.4배 크게 — 운영자 12/15 "볼륨 업"은 두 줄로 쓰면 역삼각형이라 구도가 나쁨
const one=${JSON.stringify(oneLine)}; const wl=words.map(w=>[...w].length); const big=wl.indexOf(Math.min(...wl));
const mk=(ws)=>{ const size=100; let x=0; const gl=[]; ws.forEach((w,wi)=>{ const sc=one&&ws.length>1&&wi===big?1.4:1; if(wi) x+=f.getAdvanceWidth(' ',size)*0.55; for(const c of [...w]){ gl.push({c,x,sc,rot:(R()-.5)*10,dy:(R()-.5)*size*.08}); x+=f.getAdvanceWidth(c,size*sc)*0.92; } }); return {w:ws.join(' '),gl,adv:x}; };
const lines=one?[mk(words)]:words.map(w=>mk([w]));
const targetW=one?[W*.94]:[W*.88, W*.9]; const out=[]; const defs=[];
// 1) 줄마다 크기와 글자 상자를 먼저 재고 2) 줄끼리 겹치지 않게 위에서부터 쌓는다(입체 그림자·물감 줄이 아래 줄 글자를 가리지 않게)
const M=lines.map((L,i)=>{ const s0=targetW[i%2]/L.adv; const s=Math.min(s0, one?H*.3/70:(i===0?H*.24:H*.28)/70); const size=100*s; const x0=(W-L.adv*s)/2 + (i===0?-28:28);
  const parts=L.gl.map(g=>{ const p=f.getPath(g.c, 0, 0, size*g.sc); const bb=p.getBoundingBox(); return {g, d:p.toPathData(2), bb, gx:x0+g.x*s, dy:g.dy*s}; }).filter(p=>p.bb.x2>p.bb.x1);
  const top=Math.min(...parts.map(p=>p.bb.y1+p.dy)), bot=Math.max(...parts.map(p=>p.bb.y2+p.dy)); return {L,size,parts,top,bot}; });
const gap=H*.025; const tot=M.reduce((a,m)=>a+(m.bot-m.top),0)+gap*(M.length-1); let cur=Math.min(H*.6-tot/2, H*.88-tot); // 가운데 쪽에 크게
M.forEach((m,i)=>{ const y=cur-m.top; cur+=m.bot-m.top+gap; const size=m.size; const parts=m.parts;
  const all=parts.map(p=>{ const cx=(p.bb.x1+p.bb.x2)/2, cy=(p.bb.y1+p.bb.y2)/2; return '<path d="'+p.d+'" transform="translate('+p.gx.toFixed(1)+' '+(y+p.dy).toFixed(1)+') rotate('+p.g.rot.toFixed(1)+' '+cx.toFixed(1)+' '+cy.toFixed(1)+')"/>'; }).join('');
  const col=cols[i%2]; const sw=size*.13; let g=''; const allB=one?parts.filter(p=>p.g.sc>1).map(p=>{ const cx=(p.bb.x1+p.bb.x2)/2, cy=(p.bb.y1+p.bb.y2)/2; return '<path d="'+p.d+'" transform="translate('+p.gx.toFixed(1)+' '+(y+p.dy).toFixed(1)+') rotate('+p.g.rot.toFixed(1)+' '+cx.toFixed(1)+' '+cy.toFixed(1)+')"/>'; }).join(''):'';
  g+='<g fill="${P.acc}" stroke="${P.acc}" stroke-width="'+(sw*2.4)+'" opacity=".55" filter="url(#glow)">'+all+'</g>'; // 스프레이 번짐
  for(let k=14;k>=1;k--) g+='<g fill="${P.ink}" stroke="${P.ink}" stroke-width="'+sw+'" stroke-linejoin="round" transform="translate('+(k*1.1)+' '+(k*1.3)+')">'+all+'</g>'; // 입체 그림자
  let drips=''; parts.forEach(p=>{ if(R()<.45){ const bx=p.gx+(p.bb.x1+(p.bb.x2-p.bb.x1)*(.2+R()*.6)); const by=y+p.dy+p.bb.y2-6; const len=size*(.15+R()*.4); const w=size*(.05+R()*.04); drips+='<path d="M'+(bx-w/2).toFixed(1)+' '+by.toFixed(1)+' v'+len.toFixed(1)+' a'+(w/2).toFixed(1)+' '+(w/2).toFixed(1)+' 0 0 0 '+w.toFixed(1)+' 0 v'+(-len).toFixed(1)+'z"/>'; } });
  g+='<g fill="'+col+'" stroke="${P.ink}" stroke-width="'+(sw*.55)+'">'+drips+'</g>';
  g+='<g fill="'+col+'" stroke="${P.ink}" stroke-width="'+sw+'" stroke-linejoin="round" paint-order="stroke">'+all+'</g>';
  if(allB) g+='<g fill="'+cols[1]+'">'+allB+'</g>'; // 한 줄 제목: 큰 단어만 둘째 색
  defs.push('<clipPath id="cl'+i+'">'+all+'</clipPath>');
  g+='<g clip-path="url(#cl'+i+')" fill="none" stroke="#ffffff" stroke-width="'+(size*.035)+'" opacity=".75" transform="translate('+(-size*.03)+' '+(-size*.035)+')">'+all+'</g>'; // 윗면 반짝임
  g+='<g clip-path="url(#cl'+i+')" filter="url(#tex)"><rect x="0" y="0" width="'+W+'" height="'+H+'" fill="#000" opacity=".18"/></g>'; // 스프레이 결
  out.push(g); });
document.getElementById('ttl').innerHTML='<defs><filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter><filter id="tex"><feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.2 -.55"/></filter>'+defs.join('')+'</defs><g transform="rotate(-6 '+W/2+' '+H*.6+')">'+out.join('')+'</g>';
document.body.dataset.ready='1';`;
  return page({ W, H, bg: P.bg, body: bgSvg + fig + frontSvg + ttl + infoHtml, script });
}

const { srv, base } = await serve(); const b = await openBrowser(); const made = [];
for (const t of STREET) for (const lang of ['ko', 'en']) for (const seed of (arg('seeds', '1').split(',').map(Number))) {
  const id = `${t.id}-${lang}-${seed}`; const f = path.join(OUT, 'html', id + '.html'); fs.writeFileSync(f, make(t, lang, seed));
  const pg = await b.newPage({ viewport: { width: W, height: H } }); pg.on('pageerror', (e) => console.log('  오류', id, e.message.slice(0, 160)));
  await pg.goto(base + rel(f), { waitUntil: 'networkidle' }); await pg.waitForFunction(() => document.body.dataset.ready, null, { timeout: 60000 }).catch(() => 0);
  await pg.waitForTimeout(300); await pg.locator('section.tpl').screenshot({ path: path.join(OUT, id + '.png') }); await pg.close();
  const q = await checkFile(b, f, { size: [W, H], url: base + rel(f) }); const errs = (q.issues || []).filter((i) => i.level === 'error').map((i) => i.kind + ': ' + (i.msg || '').slice(0, 60));
  console.log(errs.length ? '✗' : '✓', id, errs.join(' | ')); made.push({ id, theme: t.id, lang, seed, png: path.join(OUT, id + '.png'), errors: errs });
}
await b.close(); srv.close(); fs.writeFileSync(path.join(OUT, 'made.json'), JSON.stringify(made, null, 1));
