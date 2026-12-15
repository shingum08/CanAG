// 핀 공부 1(NO SIGNAL)에서 뽑은 "아예 다른" 스트릿 디자인 10가지 (운영자 12/15: 지금 것은 1개를 만든 것 → 다른 디자인 10개 더)
// 공통으로 지키는 것(이 핀에서 배운 것): 그래피티 손 레터링, 인물·배경 색 조화, 화면을 빈틈없이, 인물 크게, 날짜·장소 크게.
//   node scripts/street/designs.mjs [--only d02,d05] [--seed 1]
import fs from 'node:fs';
import path from 'node:path';
import { openBrowser } from '../../src/browser.mjs';
import { rng } from '../../src/mood.mjs';
import { ROOT, page, OT_HELPER, serve, rel, esc } from '../masters/lib.mjs';
import { checkFile } from '../qa/check.mjs';
import { STREET } from './themes.mjs';
import { W, H, mk, defs, torn, spray, doodles, DOODLES, infoCard, tagBox, tape, hand, TITLE_JS } from './parts.mjs';

const arg = (k, d) => (process.argv.includes('--' + k) ? process.argv[process.argv.indexOf('--' + k) + 1] : d);
const OUT = path.resolve(ROOT, arg('out', 'workspace/street/designs')); fs.mkdirSync(path.join(OUT, 'html'), { recursive: true });
const fig = (t, v = '') => rel(path.join(ROOT, 'workspace/street', t.fig.replace('.png', v ? `-${v}.png` : '.png')));
const svg = (inner, z = '') => `<svg class="ab" width="${W}" height="${H}" style="left:0;top:0;${z}" aria-hidden="true">${inner}</svg>`;
// 제목 줄: 4글자 이하 한글은 한 줄 + 짧은 단어 크게(운영자 12/15), 아니면 두 줄
function lines(t, ko, c1, c2) {
  const w = ko ? t.ko : t.en; const n = [...w.join('')].length;
  if (ko && n <= 4) { const L = w.map((x) => [...x].length); return [{ text: w.join(' '), color: c1, emph: L.indexOf(Math.min(...L)), color2: c2 }]; }
  return [{ text: w[0], color: c1 }, { text: w.slice(1).join(' '), color: c2, h: 1.15 }];
}
const gfont = (ko, alt) => (ko ? (alt ? 'EastSeaDokdo-Regular.ttf' : 'BlackAndWhitePicture-Regular.ttf') : (alt ? 'PermanentMarker-Regular.ttf' : 'SedgwickAveDisplay-Regular.ttf'));
const title = (o) => `await gTitle(${JSON.stringify(o)});`;
const run = (calls) => `${OT_HELPER}${TITLE_JS} window.__async=1; ${calls} document.body.dataset.ready='1';`;
const ttlSvg = (id, label, z = '') => `<svg id="${id}" class="ab" width="${W}" height="${H}" style="left:0;top:0;${z}" role="img" aria-label="${esc(label)}"></svg>`;
const freeTop = (x, y) => !((x < 660 && y < 330) || (x > 680 && y < 280) || (x < 640 && y > 1170));

// 사이버펑크 팔레트·바탕(보라 그라데이션 + 원근 네온 격자 + 주사선)
const CY = { bg: '#120a24', bg2: '#1f1046', mag: '#ff2bd6', cyan: '#19f0ff', yel: '#f9f871', ink: '#0b0614' };
const NEON_DEFS = `<defs><filter id="nglow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <linearGradient id="cyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${CY.bg2}"/><stop offset=".6" stop-color="${CY.bg}"/><stop offset="1" stop-color="#2a0b3d"/></linearGradient>
  <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0 H0 V48" fill="none" stroke="${CY.cyan}" stroke-width="1" opacity=".35"/></pattern>
  <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#000" opacity=".22"/></pattern></defs>`;
const cyberBase = (r, s) => { const { pick, rr } = mk(r); let w = `<rect width="${W}" height="${H}" fill="url(#cyg)"/>`;
  for (let i = 0; i <= 14; i++) { const x = W / 2 + (i - 7) * 150; w += `<line x1="${W / 2 + (i - 7) * 30}" y1="${H * .66}" x2="${x * 3 - W}" y2="${H + 40}" stroke="${CY.mag}" stroke-width="2" opacity=".45"/>`; }
  for (let j = 0; j < 9; j++) { const y = H * .66 + Math.pow(j / 8, 1.8) * H * .36; w += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${CY.mag}" stroke-width="2" opacity=".45"/>`; }
  for (let i = 0; i < 6; i++) w += spray(r, rr(60, W - 60), rr(80, H * .7), rr(150, 260), rr(120, 200), pick([CY.mag, CY.cyan, '#5b2bff']), .32);
  return w + `<rect width="${W}" height="${H}" filter="url(#grain)" opacity=".35"/>`; };
const scan = () => `<rect width="${W}" height="${H}" fill="url(#scan)"/>`;

const D = {
  // ── D02 거대 글자가 인물 뒤로 ──
  d02: { name: '거대 글자가 인물 뒤로', make(t, ko, s) { const r = rng('d02' + t.id + s); const { pick, rr } = mk(r); const P = t.pal;
    let wall = `<rect width="${W}" height="${H}" fill="${P.bg}"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity=".5"/>`;
    for (let i = 0; i < 7; i++) wall += spray(r, rr(80, W - 80), rr(100, H - 100), rr(160, 260), rr(130, 220), pick([P.acc, P.acc, P.dark]));
    for (let i = 0; i < 3; i++) wall += torn(r, rr(-100, W - 300), rr(0, H - 300), rr(260, 480), rr(200, 380), rr(-20, 20), P.paper);
    wall += doodles(r, 16, [P.acc2, P.c2, P.c1], freeTop);
    const L = lines(t, ko, P.c1, P.c2).map((l) => ({ ...l, h: 1.3 }));
    return { body: svg(defs(s) + wall) + ttlSvg('tt', (ko ? t.ko : t.en).join(' ')) +
      `<img class="ab" src="${fig(t)}" style="left:50%;top:${H * .4}px;height:${H * .68}px;transform:translateX(-50%);filter:drop-shadow(12px 16px 0 rgba(0,0,0,.4))">` +
      infoCard(t, ko, { left: 30, bottom: 36, top: null, bg: P.paper, col: P.dark, rot: 2 }) + tagBox(t, ko, { bg: P.ink, col: '#f7f3ea' }) + tape(t, ko, { left: 40, top: 40, bottom: null, bg: P.acc2, col: P.ink, rot: -4 }),
      script: run(title({ id: 'tt', font: gfont(ko), lines: L, cx: W / 2, cy: H * .31, maxW: W * .96, lineH: H * .3, maxH: H * .36, rot: -4, glow: P.acc, extrude: 18, seed: s * 31 })) }; } },
  // ── D03 세로 분할: 왼쪽 인물 벽, 오른쪽 검정 판에 세로 제목 ──
  d03: { name: '세로 분할 + 세로 제목', make(t, ko, s) { const r = rng('d03' + t.id + s); const { pick, rr } = mk(r); const P = t.pal; const px = W * .6;
    let wall = `<rect width="${W}" height="${H}" fill="${P.bg}"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity=".5"/>`;
    for (let i = 0; i < 6; i++) wall += spray(r, rr(40, px - 40), rr(100, H - 100), rr(150, 240), rr(120, 200), pick([P.acc, P.acc, P.c1, P.dark]));
    wall += torn(r, -60, rr(300, 700), 520, 360, rr(-12, 12), P.paper) + doodles(r, 14, [P.acc2, P.c2], (x, y) => x < px - 80 && freeTop(x, y));
    let panel = `<rect x="${px}" y="0" width="${W - px}" height="${H}" fill="${P.ink}"/><rect x="${px}" y="0" width="${W - px}" height="${H}" filter="url(#grain)" opacity=".6"/>`;
    for (let i = 0; i < 9; i++) { const x = px + rr(10, W - px - 20), w = rr(8, 18); panel += `<rect x="${x}" y="-10" width="${w}" height="${rr(60, 260)}" rx="${w / 2}" fill="${P.acc}"/>`; }
    // 한글은 눕히지 않고 한 글자씩 세로로 쌓는다(세로쓰기). 영문은 90도 돌려 세로로
    const L = ko ? (t.ko).flatMap((w, wi) => [...w].map((c) => ({ text: c, color: wi ? P.c2 : P.c1 }))) : lines(t, ko, P.c1, P.c2).map((l) => ({ ...l, h: 1 }));
    return { body: svg(defs(s) + wall + panel) + `<img class="ab" src="${fig(t)}" style="left:${px * .5}px;top:${H * .2}px;height:${H * .88}px;transform:translateX(-50%);filter:drop-shadow(10px 14px 0 rgba(0,0,0,.4))">` +
      ttlSvg('tt', (ko ? t.ko : t.en).join(' ')) + infoCard(t, ko, { left: 26, top: 30, bg: P.paper, col: P.dark, maxW: 560, size: ko ? 54 : 42 }) +
      tape(t, ko, { left: 40, bottom: 50, bg: P.acc2, col: P.ink, rot: -3 }) + tagBox(t, ko, { right: 24, bottom: 40, top: null, bg: P.acc2, col: P.ink, rot: -2 }),
      script: run(title(ko ? { id: 'tt', font: gfont(ko, true), lines: L, cx: px + (W - px) / 2, cy: H * .47, maxW: (W - px) * .78, lineH: H * .16, maxH: H * .8, gap: 4, rot: 0, glow: P.acc, extrude: 10, jitter: 8, seed: s * 7 }
        : { id: 'tt', font: gfont(ko, true), lines: L, cx: px + (W - px) / 2, cy: H * .46, maxW: H * .8, lineH: (W - px) * .62, maxH: (W - px) * .95, rot: -90, glow: P.acc, extrude: 10, jitter: 6, seed: s * 7 })) }; } },
  // ── D04 스티커 폭탄 ──
  d04: { name: '스티커 폭탄', make(t, ko, s) { const r = rng('d04' + t.id + s); const { pick, rr } = mk(r); const P = t.pal; const cols = [P.acc, P.c1, P.acc2, P.c2, P.dark, '#ffffff', P.acc];
    let st = `<rect width="${W}" height="${H}" fill="${P.paper}"/>`; const TAG = ['YO', 'OK', '02', 'GO', 'WOW', 'HEY', 'KR', 'B2', 'ONE'];
    for (let i = 0; i < 60; i++) { const x = rr(-40, W), y = rr(-40, H), w = rr(110, 260), h = rr(70, 180), c = pick(cols), k = pick(['rect', 'circle', 'pill', 'burst']); let shp;
      if (k === 'circle') shp = `<circle cx="0" cy="0" r="${h / 1.6}"/>`; else if (k === 'burst') shp = `<polygon points="${Array.from({ length: 16 }, (_, j) => { const a = j / 16 * 6.283, d = j % 2 ? h * .45 : h * .75; return (Math.cos(a) * d).toFixed(0) + ',' + (Math.sin(a) * d).toFixed(0); }).join(' ')}"/>`; else shp = `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${k === 'pill' ? h / 2 : 14}"/>`;
      const txtCol = ['#ffffff', P.acc2, P.c2].includes(c) ? P.ink : '#ffffff';
      st += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${rr(-30, 30).toFixed(0)})"><g fill="${c}" stroke="#ffffff" stroke-width="9" filter="drop-shadow(3px 4px 0 rgba(0,0,0,.25))">${shp}</g>${r() < .5 ? `<text text-anchor="middle" y="${h * .14}" font-family="Sedgwick" font-size="${(h * .42).toFixed(0)}" fill="${txtCol}">${pick(TAG)}</text>` : `<g transform="translate(${-h * .25} ${-h * .1})">${DOODLES[pick(['smile', 'star', 'heart', 'x', 'sparkle', 'bolt'])](h / 260, txtCol)}</g>`}</g>`; }
    const L = lines(t, ko, P.c1, P.acc).map((l) => ({ ...l, h: 1.15 }));
    const die = 'drop-shadow(7px 0 0 #fff) drop-shadow(-7px 0 0 #fff) drop-shadow(0 7px 0 #fff) drop-shadow(0 -7px 0 #fff) drop-shadow(10px 14px 0 rgba(0,0,0,.3))';
    return { body: svg(defs(s) + st) + `<img class="ab" src="${fig(t)}" style="left:50%;top:${H * .16}px;height:${H * .9}px;transform:translateX(-50%) rotate(${rr(-4, 4).toFixed(1)}deg);filter:${die}">` +
      ttlSvg('tt', (ko ? t.ko : t.en).join(' ')) + infoCard(t, ko, { bg: '#ffffff', col: P.ink }) + tagBox(t, ko, { bg: P.ink, col: '#ffffff' }) + tape(t, ko, { bg: P.acc2, col: P.ink }),
      script: run(title({ id: 'tt', font: gfont(ko, s % 2 === 0), lines: L, cx: W / 2, cy: H * .66, maxW: W * .92, lineH: H * .24, maxH: H * .42, rot: -7, outer: '#ffffff', extrude: 8, seed: s * 13 })) }; } },
  // ── D05 덧붙인 포스터(종이를 벽에 풀로 붙인 거리 포스터) ──
  d05: { name: '벽에 덧붙인 종이 포스터', make(t, ko, s) { const r = rng('d05' + t.id + s); const { pick, rr } = mk(r); const P = t.pal;
    let wall = `<rect width="${W}" height="${H}" fill="#5d5b57"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity=".7"/>`;
    for (let i = 0; i < 6; i++) wall += torn(r, rr(-200, W - 300), rr(-150, H - 300), rr(400, 700), rr(400, 700), rr(-10, 10), pick([P.paper, P.acc, P.c1, P.paper, P.dark]));
    wall += torn(r, W * .08, H * .1, W * .84, H * .66, rr(-3, 3), P.paper); // 인물이 찍힌 큰 종이
    wall += `<rect width="${W}" height="${H}" filter="url(#wrinkle)" opacity=".22" style="mix-blend-mode:multiply"/>` + doodles(r, 10, [P.acc2, P.c1, '#f7f3ea'], freeTop, [.5, 1]);
    const L = lines(t, ko, P.c1, P.ink);
    let strips = ''; const ys = L.length > 1 ? [H * .66, H * .82] : [H * .74]; ys.forEach((y, i) => { strips += torn(r, W * .03, y - H * .085, W * .94, H * .17, rr(-5, 5), i ? P.acc2 : '#f4efe2'); });
    return { body: svg(defs(s) + wall + strips) + `<img class="ab" src="${fig(t, 'xerox')}" style="left:50%;top:${H * .13}px;height:${H * .62}px;transform:translateX(-50%);mix-blend-mode:multiply">` +
      L.map((l, i) => ttlSvg('tt' + i, l.text)).join('') + infoCard(t, ko, { bg: P.ink, col: '#f4efe2' }) + tagBox(t, ko, { bg: P.acc2, col: P.ink }) + tape(t, ko, { left: null, right: 40, bottom: 30, bg: P.ink, col: '#f4efe2', rot: 3 }),
      script: run(L.map((l, i) => title({ id: 'tt' + i, font: gfont(ko), lines: [{ ...l, color: i ? P.c1 : P.acc }], cx: W / 2, cy: ys[i], maxW: W * .86, lineH: H * .15, maxH: H * .16, rot: i ? 3 : -3, extrude: 6, drips: .3, outline: P.ink, seed: s * 11 + i })).join(' ')) }; } },
  // ── D06 스텐실 스프레이 ──
  d06: { name: '스텐실 스프레이', make(t, ko, s) { const r = rng('d06' + t.id + s); const { rr } = mk(r); const P = t.pal;
    let wall = `<rect width="${W}" height="${H}" fill="#cfcac0"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity=".8"/>`;
    for (let i = 0; i < 5; i++) wall += spray(r, rr(80, W - 80), rr(100, H - 100), rr(160, 300), rr(120, 240), P.c1, .18);
    for (let i = 0; i < 4; i++) { const x = rr(40, W - 200), y = rr(300, H - 200); wall += `<path d="M${x} ${y} l${rr(40, 160)} ${rr(-30, 30)} l${rr(20, 90)} ${rr(20, 60)}" fill="none" stroke="#8d877c" stroke-width="2"/>`; } // 벽 금
    wall += `<g stroke="${P.ink}" stroke-width="4"><path d="M40 260 v-40 h40 M${W - 40} 260 v-40 h-40 M40 ${H - 40} v-40 M40 ${H - 40} h40 M${W - 40} ${H - 40} v-40 M${W - 40} ${H - 40} h-40"/></g>` + doodles(r, 6, [P.ink, P.c1], freeTop, [.6, 1]);
    const L = lines(t, ko, P.c1, P.ink);
    return { body: svg(defs(s) + wall) + `<img class="ab" src="${fig(t, 'stencil')}" style="left:50%;top:${H * .13}px;height:${H * .9}px;transform:translateX(-50%)">` +
      ttlSvg('tt', (ko ? t.ko : t.en).join(' ')) + infoCard(t, ko, { bg: '#ece8df', col: P.ink }) + tagBox(t, ko, { bg: P.c1, col: '#ffffff' }) + tape(t, ko, { bg: P.ink, col: '#ece8df' }),
      script: run(title({ id: 'tt', font: ko ? 'BlackHanSans-Regular.ttf' : 'RubikSprayPaint-Regular.ttf', lines: L.map((l) => ({ ...l, h: 1.1 })), cx: W / 2, cy: H * .68, maxW: W * .9, lineH: H * .2, maxH: H * .4, rot: -3, extrude: 0, drips: .7, shine: false, jitter: 2, track: 1, outline: '#ece8df', glow: P.c1, glowOp: .3, seed: s * 5 })) }; } },
  // ── D07 만화 망점 ──
  d07: { name: '만화 망점 + 터지는 말풍선', make(t, ko, s) { const r = rng('d07' + t.id + s); const { rr } = mk(r); const P = t.pal; const cx = W / 2, cy = H * .45;
    let bg = `<rect width="${W}" height="${H}" fill="${P.acc2}"/>`;
    for (let i = 0; i < 24; i++) { const a0 = i / 24 * 6.283, a1 = (i + .5) / 24 * 6.283; bg += `<polygon points="${cx},${cy} ${cx + Math.cos(a0) * 1600},${cy + Math.sin(a0) * 1600} ${cx + Math.cos(a1) * 1600},${cy + Math.sin(a1) * 1600}" fill="${i % 2 ? P.c1 : P.acc2}" opacity="${i % 2 ? .85 : 0}"/>`; }
    bg += `<rect width="${W}" height="${H}" fill="url(#dots)" opacity=".55"/>`;
    const burst = Array.from({ length: 26 }, (_, j) => { const a = j / 26 * 6.283, d = j % 2 ? 330 : 470; return `${(cx + Math.cos(a) * d * 1.08).toFixed(0)},${(H * .7 + Math.sin(a) * d * .5).toFixed(0)}`; }).join(' ');
    const L = lines(t, ko, P.c1, P.acc);
    return { body: svg(`<defs><pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="6" fill="${P.ink}"/></pattern></defs>` + defs(s) + bg) +
      `<img class="ab" src="${fig(t, 'halftone')}" style="left:50%;top:${H * .1}px;height:${H * .86}px;transform:translateX(-50%);filter:drop-shadow(6px 0 0 ${P.ink}) drop-shadow(-6px 0 0 ${P.ink}) drop-shadow(0 6px 0 ${P.ink}) drop-shadow(0 -6px 0 ${P.ink}) drop-shadow(12px 14px 0 rgba(0,0,0,.35))">` +
      svg(`<polygon points="${burst}" fill="#ffffff" stroke="${P.ink}" stroke-width="10" stroke-linejoin="round"/>` + `<g transform="translate(${W * .86} ${H * .36})">${DOODLES.bang(1.2, P.ink)}</g><g transform="translate(${W * .1} ${H * .42})">${DOODLES.sparkle(1, '#ffffff')}</g>`) +
      ttlSvg('tt', (ko ? t.ko : t.en).join(' ')) +
      `<div class="ab" style="left:30px;top:30px;max-width:600px;background:#fff;border:7px solid ${P.ink};border-radius:46px;padding:18px 30px;color:${P.ink};font:400 ${ko ? 54 : 42}px/1.1 ${hand(ko)};white-space:normal;box-shadow:8px 10px 0 ${P.ink}">${(ko ? t.infoKo : t.infoEn).map((x, i) => (i ? esc(x) : `<span style="font-size:1.15em">${esc(x)}</span>`)).join('<br>')}</div>` +
      tagBox(t, ko, { bg: P.acc2, col: P.ink, rot: 0 }) + tape(t, ko, { left: null, right: 40, bottom: 40, bg: P.ink, col: '#ffffff', rot: 3 }),
      script: run(title({ id: 'tt', font: gfont(ko, true), lines: L.map((l) => ({ ...l, h: 1.1 })), cx: W / 2, cy: H * .7, maxW: W * .78, lineH: H * .2, maxH: H * .36, rot: -6, extrude: 10, drips: 0, seed: s * 3 })) }; } },
  // ── D08 오려 붙인 글자(협박 편지처럼) + 복사기 흑백 ──
  d08: { name: '오려 붙인 글자 + 복사기 흑백', make(t, ko, s) { const r = rng('d08' + t.id + s); const { pick, rr } = mk(r); const P = t.pal;
    let wall = `<rect width="${W}" height="${H}" fill="#d8d4cb"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity=".9"/>` + spray(r, W * .5, H * .42, 380, 360, P.acc, .95);
    for (let i = 0; i < 5; i++) wall += `<rect x="${rr(0, W)}" y="0" width="${rr(1, 4)}" height="${H}" fill="#2a2a2a" opacity=".25"/>`; // 복사기 줄
    wall += doodles(r, 10, [P.ink, P.c1], freeTop, [.6, 1.1]);
    const words = ko ? t.ko : t.en; const FK = ["'BlackHanSans'", "'Dokdo'", "'EastSeaDokdo'", "'BWPicture'", "'Jua'", "'DoHyeon'", "'NanumMyeongjoEB'"]; const FE = ["'Anton'", "'PermanentMarker'", "'Sedgwick'", "'Rye'", "'Shrikhand'", "'Alfa Slab One'"];
    const boxes = [[P.paper, P.ink], [P.ink, '#ffffff'], [P.acc2, P.ink], [P.c1, '#ffffff'], ['#ffffff', P.ink], [P.acc, '#ffffff']];
    const nChar = Math.max(...words.map((w) => [...w].length)); const cell = Math.min(240, (W * .88) / nChar);
    const rows = words.map((w, wi) => `<div class="ab nw" style="left:0;right:0;top:${H * .5 + wi * cell * 1.2}px;text-align:center">${[...w].map((c) => { const [b, f] = pick(boxes); return `<span style="display:inline-block;margin:0 ${cell * .04}px;background:${b};color:${f};font:400 ${(cell * .78).toFixed(0)}px/1.1 ${pick(ko ? FK : FE)};padding:${cell * .05}px ${cell * .08}px;transform:rotate(${rr(-9, 9).toFixed(0)}deg) translateY(${rr(-10, 10).toFixed(0)}px);box-shadow:4px 5px 0 rgba(0,0,0,.35)">${esc(c)}</span>`; }).join('')}</div>`).join('');
    return { body: svg(defs(s) + wall) + `<img class="ab" src="${fig(t, 'xerox')}" style="left:50%;top:${H * .12}px;height:${H * .84}px;transform:translateX(-50%);filter:drop-shadow(10px 12px 0 rgba(0,0,0,.35))">` + rows +
      infoCard(t, ko, { bg: P.ink, col: '#ffffff' }) + tagBox(t, ko, { bg: P.acc2, col: P.ink }) + tape(t, ko, { bg: '#ffffff', col: P.ink }), script: '' }; } },
  // ── D09 밤의 네온 스프레이 ──
  d09: { name: '밤의 네온 스프레이', make(t, ko, s) { const r = rng('d09' + t.id + s); const { pick, rr } = mk(r); const P = t.pal;
    let wall = `<defs><pattern id="brick" width="120" height="60" patternUnits="userSpaceOnUse"><rect width="120" height="60" fill="#121218"/><path d="M0 30 H120 M60 0 V30 M0 30 V60 M120 30 V60" stroke="#1d1d27" stroke-width="4"/></pattern><filter id="neon"><feGaussianBlur stdDeviation="10"/></filter></defs><rect width="${W}" height="${H}" fill="url(#brick)"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity=".5"/>`;
    for (let i = 0; i < 6; i++) wall += spray(r, rr(80, W - 80), rr(100, H - 100), rr(140, 240), rr(110, 200), pick([P.acc, P.c1]), .28);
    let neon = ''; for (let i = 0; i < 12; i++) { const n = pick(Object.keys(DOODLES)); let x, y, k = 0; do { x = rr(60, W - 120); y = rr(80, H - 80); } while (!freeTop(x, y) && ++k < 40); const c = pick([P.acc, P.c1, P.acc2]);
      neon += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${rr(-25, 25).toFixed(0)})"><g filter="url(#neon)" opacity=".9">${DOODLES[n](.8, c)}</g>${DOODLES[n](.8, '#ffffff')}</g>`; }
    const L = lines(t, ko, '#ffffff', '#ffffff');
    return { body: svg(defs(s) + wall + neon) + `<img class="ab" src="${fig(t)}" style="left:50%;top:${H * .14}px;height:${H * .9}px;transform:translateX(-50%);filter:brightness(.62) saturate(1.25) drop-shadow(0 0 6px ${P.acc}) drop-shadow(0 0 22px ${P.acc})">` +
      ttlSvg('tt', (ko ? t.ko : t.en).join(' ')) + infoCard(t, ko, { bg: '#16161f', col: '#ffffff' }) + tagBox(t, ko, { bg: P.c1, col: '#ffffff' }) + tape(t, ko, { bg: P.acc2, col: P.ink }),
      script: run(title({ id: 'tt', font: gfont(ko, true), lines: L.map((l) => ({ ...l, h: 1.1 })), cx: W / 2, cy: H * .66, maxW: W * .9, lineH: H * .21, maxH: H * .4, rot: -5, extrude: 0, outline: P.acc, glow: P.c1, glowOp: .95, drips: .25, seed: s * 9 })) }; } },
  // ── D10 제목 반복 벽 + 검정 띠 (12/15 운영자: 인물·배경색 다듬고 배경 글씨를 더 그래피티답게, 네온·사이버펑크) ──
  d10: { name: '제목 반복 벽 + 네온 띠', make(t, ko, s) { const r = rng('d10' + t.id + s); const { pick, rr } = mk(r); const C = CY; const word = (ko ? t.ko : t.en).join(' ');
    let wall = cyberBase(r, s) ;
    for (let i = 0; i < 11; i++) { const y = 90 + i * 118; const st = i % 3; const x0 = rr(-320, -60).toFixed(0); const txt = esc(Array(5).fill(word).join('   '));
      const fam = ko ? (i % 2 ? 'EastSeaDokdo' : 'BWPicture') : (i % 2 ? 'Sedgwick' : 'PermanentMarker'); const fz = ko ? 118 : 104; const tr = `transform="rotate(-6 ${W / 2} ${y})"`;
      if (st === 0) wall += `<text x="${x0}" y="${y}" font-family="${fam}" font-size="${fz}" fill="none" stroke="${C.cyan}" stroke-width="3" filter="url(#nglow)" opacity=".75" ${tr}>${txt}</text>`; // 네온 외곽선
      else if (st === 1) wall += `<g ${tr} opacity=".8"><text x="${+x0 + 6}" y="${y + 7}" font-family="${fam}" font-size="${fz}" fill="${C.ink}">${txt}</text><text x="${x0}" y="${y}" font-family="${fam}" font-size="${fz}" fill="${C.mag}" stroke="${C.ink}" stroke-width="9" paint-order="stroke">${txt}</text></g>`; // 통통한 스로업
      else wall += `<text x="${x0}" y="${y}" font-family="${fam}" font-size="${fz}" fill="${C.yel}" opacity=".55" filter="url(#crayon)" ${tr}>${txt}</text>`; // 태그
      if (st !== 0) for (let k = 0; k < 6; k++) { const dx = rr(0, W), w = rr(5, 10); wall += `<rect x="${dx}" y="${y + 8}" width="${w}" height="${rr(30, 120)}" rx="${w / 2}" fill="${st === 1 ? C.mag : C.yel}" opacity=".6" ${tr}/>`; } }
    wall += scan();
    const band = `<g transform="rotate(-6 ${W / 2} ${H * .67})"><rect x="-60" y="${H * .5}" width="${W + 120}" height="${H * .34}" fill="${C.ink}" opacity=".93"/><rect x="-60" y="${H * .5 - 10}" width="${W + 120}" height="8" fill="${C.cyan}" filter="url(#nglow)"/><rect x="-60" y="${H * .84 + 2}" width="${W + 120}" height="8" fill="${C.mag}" filter="url(#nglow)"/></g>`;
    const L = lines(t, ko, C.mag, C.yel);
    return { body: svg(defs(s) + NEON_DEFS + wall) + `<img class="ab" src="${fig(t, 'cyber')}" style="left:50%;top:${H * .13}px;height:${H * .92}px;transform:translateX(-50%);filter:drop-shadow(0 0 14px ${C.mag}) drop-shadow(10px 14px 0 rgba(0,0,0,.5))">` + svg(NEON_DEFS + band) +
      ttlSvg('tt', word) + infoCard(t, ko, { bg: C.ink, col: '#ffffff' }) + tagBox(t, ko, { bg: C.cyan, col: C.ink }) + tape(t, ko, { bg: C.yel, col: C.ink }),
      script: run(title({ id: 'tt', font: gfont(ko), lines: L.map((l) => ({ ...l, h: 1.05 })), cx: W / 2, cy: H * .67, maxW: W * .94, lineH: H * .2, maxH: H * .31, rot: -6, extrude: 8, ink: C.ink, glow: C.mag, glowOp: .8, drips: .3, seed: s * 17 })) }; } },
  // ── D11 원형 배지 (네온 고리) ──
  d11: { name: '네온 원형 배지 + 둘레 글씨', make(t, ko, s) { const r = rng('d11' + t.id + s); const { pick, rr } = mk(r); const C = CY; const cx = W / 2, cy = H * .45, R0 = 430;
    let wall = cyberBase(r, s);
    const TAGS = ['YO', 'SEOUL', '88', 'WOW', 'KR', 'NEON', '02', 'B2', 'HYPE', 'LOUD'];
    for (let i = 0; i < 16; i++) { let x, y, k = 0; do { x = rr(30, W - 200); y = rr(110, H - 60); } while ((!freeTop(x, y) || Math.hypot(x - cx, y - cy) < R0 + 40) && ++k < 50);
      const c = pick([C.cyan, C.mag, C.yel]); wall += `<text x="${x.toFixed(0)}" y="${y.toFixed(0)}" font-family="Sedgwick" font-size="${rr(44, 92).toFixed(0)}" fill="none" stroke="${c}" stroke-width="2.5" filter="url(#nglow)" transform="rotate(${rr(-20, 20).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})">${pick(TAGS)}</text>`; }
    wall += `<circle cx="${cx}" cy="${cy}" r="${R0 - 30}" fill="${C.ink}" opacity=".9"/><circle cx="${cx}" cy="${cy}" r="${R0 - 30}" fill="url(#grid)" opacity=".5"/>`;
    wall += `<circle cx="${cx}" cy="${cy}" r="${R0}" fill="none" stroke="${C.cyan}" stroke-width="14" filter="url(#nglow)"/><circle cx="${cx}" cy="${cy}" r="${R0 - 30}" fill="none" stroke="${C.mag}" stroke-width="8" filter="url(#nglow)"/>`;
    const ring = (ko ? t.tagsKo : t.tagsEn).join('  ★  ') + '  ★  ' + (ko ? t.ko : t.en).join(' ');
    wall += `<path id="arc" d="M ${cx - R0 - 40} ${cy} A ${R0 + 40} ${R0 + 40} 0 0 1 ${cx + R0 + 40} ${cy}" fill="none"/><text font-family="${ko ? 'Dokdo' : 'PermanentMarker'}" font-size="${Math.min(ko ? 62 : 50, (Math.PI * (R0 + 40) * .92) / ([...ring].length * (ko ? .95 : .62))).toFixed(0)}" fill="${C.yel}" filter="url(#nglow)" letter-spacing="3"><textPath href="#arc" startOffset="50%" text-anchor="middle">${esc(ring)}</textPath></text>` + scan();
    const L = lines(t, ko, C.mag, C.cyan);
    const ribbon = `<polygon points="40,${H - 210} ${W - 40},${H - 210} ${W - 90},${H - 135} ${W - 40},${H - 60} 40,${H - 60} 90,${H - 135}" fill="${C.ink}" stroke="${C.cyan}" stroke-width="5" filter="url(#nglow)"/><polygon points="40,${H - 210} ${W - 40},${H - 210} ${W - 90},${H - 135} ${W - 40},${H - 60} 40,${H - 60} 90,${H - 135}" fill="${C.ink}"/>`;
    return { body: svg(defs(s) + NEON_DEFS + wall) + `<img class="ab" src="${fig(t, 'cyber')}" style="left:50%;top:${H * .14}px;height:${H * .56}px;transform:translateX(-50%);filter:drop-shadow(0 0 12px ${C.cyan})">` + svg(NEON_DEFS + ribbon) +
      ttlSvg('tt', (ko ? t.ko : t.en).join(' ')) + tape(t, ko, { left: 40, top: 40, bottom: null, bg: C.yel, col: C.ink }) +
      `<div class="ab nw" style="left:0;right:0;bottom:${H * .065}px;text-align:center;color:#ffffff;font:400 ${ko ? 52 : 42}px ${hand(ko)};text-shadow:0 0 10px ${C.cyan}">${esc((ko ? t.infoKo : t.infoEn).slice(0, 2).join('  ·  '))}</div>`,
      script: run(title({ id: 'tt', font: gfont(ko, s % 2 === 0), lines: L.map((l) => ({ ...l, h: 1.05 })), cx: W / 2, cy: H * .7, maxW: W * .96, lineH: H * .2, maxH: H * .33, rot: -5, extrude: 12, ink: C.ink, glow: C.mag, glowOp: .85, seed: s * 19 })) }; } },
};

const PLAN = [['d02', 'hiphop-live', 'ko'], ['d03', 'dance-battle', 'en'], ['d04', 'skate-jam', 'ko'], ['d05', 'hiphop-live', 'en'], ['d06', 'dance-battle', 'ko'],
  ['d07', 'skate-jam', 'en'], ['d08', 'hiphop-live', 'ko'], ['d09', 'dance-battle', 'en'], ['d10', 'skate-jam', 'ko'], ['d11', 'hiphop-live', 'en']];
const only = arg('only') ? arg('only').split(',') : null; const seed = +arg('seed', 1);
// --grid: 고른 디자인마다 주제 3 × 한글·영문 모두
const plan = process.argv.includes('--grid') ? only.flatMap((d) => STREET.flatMap((t) => ['ko', 'en'].map((l) => [d, t.id, l]))) : PLAN;
const { srv, base } = await serve(); const b = await openBrowser(); const made = [];
for (const [d, th, lang] of plan) {
  if (only && !only.includes(d)) continue; const t = STREET.find((x) => x.id === th); const ko = lang === 'ko'; const id = `${d}-${th}-${lang}-${seed}`;
  const { body, script } = D[d].make(t, ko, seed); const f = path.join(OUT, 'html', id + '.html'); fs.writeFileSync(f, page({ W, H, bg: '#000', body, script }));
  const pg = await b.newPage({ viewport: { width: W, height: H } }); pg.on('pageerror', (e) => console.log('  오류', id, e.message.slice(0, 160)));
  await pg.goto(base + rel(f), { waitUntil: 'networkidle' }); await pg.waitForFunction(() => document.body.dataset.ready, null, { timeout: 60000 }).catch(() => 0);
  await pg.waitForTimeout(300); await pg.locator('section.tpl').screenshot({ path: path.join(OUT, id + '.png') }); await pg.close();
  const q = await checkFile(b, f, { size: [W, H], url: base + rel(f) }); const errs = (q.issues || []).filter((i) => i.level === 'error').map((i) => i.kind + ': ' + (i.msg || '').slice(0, 70));
  console.log(errs.length ? '✗' : '✓', id, D[d].name, errs.join(' | ')); made.push({ id, design: d, name: D[d].name, theme: th, lang, seed, png: path.join(OUT, id + '.png'), errors: errs });
}
await b.close(); srv.close(); fs.writeFileSync(path.join(OUT, 'made.json'), JSON.stringify(made, null, 1));
