import { execFileSync } from 'node:child_process';
// 공부용: 핀 "NO SIGNAL"을 내가 읽은 대로 다시 그려 보기(운영자 12/15 — 원본을 어떻게 인식하는지 보기 위해).
// 창고에 넣지 않는다. 원본 그림·인물은 쓰지 않고 무료 사진(Pixabay) 인물 + 우리 글꼴로 구성만 따라 한다.
//   node scripts/street/replica.mjs
import fs from 'node:fs';
import path from 'node:path';
import { openBrowser } from '../../src/browser.mjs';
import { rng } from '../../src/mood.mjs';
import { ROOT, page, OT_HELPER, serve, rel, esc } from '../masters/lib.mjs';
import { mk, defs, torn, spray, splash, smear, DOODLES, TITLE_JS } from './parts.mjs';

const W = 1080, H = 1620; // 원본 비율 2:3
const OUT = path.join(ROOT, 'workspace/street/replica'); fs.mkdirSync(OUT, { recursive: true });
const C = { wall: '#c4bdb0', cream: '#efe5cf', blue: '#2346c8', red: '#d6262b', yellow: '#ffd21a', ink: '#141414', white: '#f6f2ea' };

function build(seed) {
  const r = rng('replica' + seed); const { rr } = mk(r); const at = (x, y, rot, s, n, c) => `<g transform="translate(${x} ${y}) rotate(${rot})">${DOODLES[n](s, c)}</g>`;
  // ① 벽: 밝은 회색 콘크리트 + 크림 종이 + 파란 스프레이(왼쪽 위 글씨 뒤, 오른쪽 가운데, 왼쪽 아래) + 검정 종이(오른쪽 위 글씨 뒤)
  let w = `<rect width="${W}" height="${H}" fill="${C.wall}"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity=".75"/>`;
  w += torn(r, -40, -30, 620, 360, -3, C.cream) + torn(r, 700, -20, 420, 300, 4, '#2b2b2b') + torn(r, -60, 1180, 520, 460, 5, C.cream) + torn(r, 640, 1250, 520, 420, -4, C.white);
  w += spray(r, 120, 260, 190, 150, C.blue) + spray(r, 960, 700, 210, 260, C.blue) + spray(r, 160, 980, 170, 210, C.blue) + spray(r, 880, 380, 120, 90, C.blue, .7) + spray(r, 560, 1500, 240, 110, C.blue, .8);
  w += `<rect width="${W}" height="${H}" filter="url(#grain)" opacity=".25"/>`;
  // ② 낙서: 머리 위 노랑 왕관, 오른쪽 노랑 스마일, 오른쪽 위 빨강 X 두 개, 빨강 낙서선, 왼쪽 노랑 번개, 별
  w += at(470, 150, -6, 1.15, 'crown', C.yellow) + at(930, 560, 8, 1.15, 'smile', C.yellow) + at(860, 320, 0, .9, 'x', C.red) + at(960, 860, 10, .7, 'x', C.red) + at(70, 520, -8, .7, 'x', C.red);
  w += at(40, 760, -10, 1.1, 'bolt', C.yellow) + at(820, 1000, 20, 1, 'zigzag', C.yellow) + at(120, 1110, 0, .8, 'star', C.white) + at(940, 1120, 0, .6, 'sparkle', C.yellow);
  w += `<path d="M760 420 c40 -30 80 30 120 0 s80 30 120 0 M740 470 c40 -30 80 30 120 0" fill="none" stroke="${C.red}" stroke-width="7" filter="url(#crayon)"/>`;
  // ③ 제목 아래 빨강 붓질
  const swoosh = `<path d="M90 1440 C 380 1400, 700 1470, 1010 1380" fill="none" stroke="${C.red}" stroke-width="34" stroke-linecap="round" filter="url(#crayon)"/>` + at(820, 1180, 10, 1.3, 'bolt', C.yellow);
  const fig = `<img class="ab" src="${rel(path.join(ROOT, 'workspace/street/squat.png'))}" style="left:50%;top:${H * .11}px;height:${H * .8}px;transform:translateX(-50%);filter:drop-shadow(10px 14px 0 rgba(0,0,0,.3))">`;
  const info = `<div class="ab" style="left:46px;top:40px;transform:rotate(-3deg);color:${C.blue};font:400 52px/1.12 'PermanentMarker'">FRIDAY — 23:00<br>WAREHOUSE 07<br>ONE NIGHT ONLY</div>
    <div class="ab" style="right:44px;top:48px;transform:rotate(5deg);text-align:right;color:${C.white};font:400 42px/1.2 'PermanentMarker'">LIVE /<br>EXPERIMENTAL /<br>AFTER DARK</div>
    <div class="ab" style="left:50px;bottom:120px;transform:rotate(-4deg);color:${C.ink};font:400 34px/1.15 'PermanentMarker'">MUSIC<br>ART<br>NOISE</div>
    <div class="ab nw" style="right:60px;bottom:70px;transform:rotate(-3deg);background:${C.white};color:${C.ink};padding:10px 22px;font:400 34px 'PermanentMarker';box-shadow:3px 4px 0 rgba(0,0,0,.3)">CREATE YOUR OWN NIGHT</div>`;
  const ttl = `<svg id="t1" class="ab" width="${W}" height="${H}" style="left:0;top:0" role="img" aria-label="NO"></svg><svg id="t2" class="ab" width="${W}" height="${H}" style="left:0;top:0" role="img" aria-label="SIGNAL"></svg>`;
  const script = `${OT_HELPER}${TITLE_JS} window.__async=1;
    await gTitle(${JSON.stringify({ id: 't1', font: 'PermanentMarker-Regular.ttf', lines: [{ text: 'NO', color: C.red }], cx: W * .36, cy: H * .66, maxW: W * .5, lineH: H * .2, rot: -8, extrude: 10, glow: null, drips: .5, jitter: 6, seed: 3 })});
    await gTitle(${JSON.stringify({ id: 't2', font: 'SedgwickAveDisplay-Regular.ttf', lines: [{ text: 'SIGNAL', color: C.white }], cx: W * .52, cy: H * .8, maxW: W * .9, lineH: H * .16, rot: -5, extrude: 10, drips: .4, jitter: 8, seed: 5 })});
    document.body.dataset.ready='1';`;
  return page({ W, H, bg: C.wall, body: `<svg class="ab" width="${W}" height="${H}" style="left:0;top:0" aria-hidden="true">${defs(seed)}${w}</svg>` + fig + `<svg class="ab" width="${W}" height="${H}" style="left:0;top:0" aria-hidden="true">${defs(seed)}${swoosh}</svg>` + ttl + info, script });
}


// 2차: 1차와 원본을 나란히 보고 다르게 본 것을 고침 — 제목을 훨씬 크게·가운데 위로, 마른 붓 결, 글씨 색(왼쪽 위 크림 글씨 on 파랑, 오른쪽 위 검정 글씨 on 크림), 인물 크게, 왕관은 검정, 바코드, 인쇄물 전체의 낡은 질감
function build2(seed) {
  const r = rng('replica2' + seed); const at = (x, y, rot, s, n, c) => `<g transform="translate(${x} ${y}) rotate(${rot})">${DOODLES[n](s, c)}</g>`;
  let w = `<rect width="${W}" height="${H}" fill="${C.wall}"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity=".8"/>`;
  w += torn(r, 640, -30, 480, 380, 3, C.cream) + torn(r, -40, 1200, 560, 470, 4, C.cream);
  w += spray(r, 170, 230, 280, 210, C.blue) + spray(r, 60, 620, 160, 260, C.blue) + spray(r, 1000, 560, 150, 220, C.blue, .85) + spray(r, 140, 1380, 220, 160, C.blue, .8);
  w += spray(r, 900, 980, 220, 170, C.ink, .85) + spray(r, 1000, 1450, 200, 200, C.ink, .9) + spray(r, 380, 1560, 260, 90, C.ink, .8);
  w += Array.from({ length: 160 }, () => `<circle cx="${(r() * W).toFixed(0)}" cy="${(H * .45 + r() * H * .55).toFixed(0)}" r="${(r() * 4 + .5).toFixed(1)}" fill="${C.ink}" opacity=".8"/>`).join(''); // 검정 튄 점
  w += at(60, 70, -8, 1.1, 'crown', C.ink) + at(920, 420, 6, 1.25, 'smile', C.yellow) + at(940, 640, 0, .9, 'x', C.red) + at(860, 900, 8, .8, 'x', C.red) + at(10, 520, -18, 1.6, 'bolt', C.yellow);
  w += `<g transform="translate(980 760)">${Array.from({ length: 22 }, (_, i) => `<rect x="0" y="${i * 9}" width="${60 + (i % 3) * 10}" height="${i % 4 === 0 ? 5 : 3}" fill="${C.ink}"/>`).join('')}</g>`; // 바코드
  const strokes = `<path d="M40 455 C 140 440, 240 460, 330 445" stroke="${C.red}" stroke-width="16" fill="none" stroke-linecap="round" filter="url(#crayon)"/><path d="M800 300 C 880 285, 960 305, 1060 288" stroke="${C.red}" stroke-width="14" fill="none" stroke-linecap="round" filter="url(#crayon)"/>
    <path d="M0 1210 C 300 1160, 700 1230, 1080 1130" stroke="${C.red}" stroke-width="30" fill="none" stroke-linecap="round" filter="url(#crayon)"/><path d="M60 1255 C 420 1215, 760 1260, 1060 1190" stroke="${C.yellow}" stroke-width="22" fill="none" stroke-linecap="round" filter="url(#crayon)"/>`;
  const fig = `<img class="ab" src="${rel(path.join(ROOT, 'workspace/street/squat.png'))}" style="left:52%;top:${H * .05}px;height:${H * .78}px;transform:translateX(-50%);filter:drop-shadow(10px 14px 0 rgba(0,0,0,.3))">`;
  const info = `<div class="ab" style="left:40px;top:170px;transform:rotate(-7deg);color:${C.cream};font:400 64px/1.05 'Sedgwick'">FRIDAY — 23:00<br>WAREHOUSE 07<br>ONE NIGHT ONLY</div>
    <div class="ab" style="right:40px;top:40px;transform:rotate(-5deg);text-align:right;color:${C.ink};font:400 58px/1.05 'Sedgwick'">LIVE /<br>EXPERIMENTAL /<br>AFTER DARK</div>
    <div class="ab" style="left:36px;bottom:150px;transform:rotate(-3deg);color:${C.cream};font:400 40px/1.1 'Sedgwick'">MUSIC<br>ART<br>BEATS<br>CULTURE</div>
    <div class="ab nw" style="left:300px;bottom:70px;transform:rotate(-4deg);background:${C.yellow};color:${C.ink};padding:8px 26px;font:400 44px 'Sedgwick';box-shadow:3px 4px 0 rgba(0,0,0,.3)">CREATE YOUR NIGHT</div>`;
  const ttl = `<svg id="t1" class="ab" width="${W}" height="${H}" style="left:0;top:0" role="img" aria-label="NO"></svg><svg id="t2" class="ab" width="${W}" height="${H}" style="left:0;top:0" role="img" aria-label="SIGNAL"></svg>`;
  // 인쇄물 낡은 질감: 먼지·긁힘·가장자리 어둡게
  const grunge = `<svg class="ab" width="${W}" height="${H}" style="left:0;top:0;pointer-events:none" aria-hidden="true"><defs><filter id="dust"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="9"/><feColorMatrix values="0 0 0 0 .08  0 0 0 0 .07  0 0 0 0 .06  0 0 0 -9 6.6"/></filter><radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></radialGradient></defs>
    <rect width="${W}" height="${H}" filter="url(#dust)" opacity=".16"/>${Array.from({ length: 26 }, () => { const x = r() * W, y = r() * H; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)} l${(r() * 160 - 80).toFixed(0)} ${(r() * 40 - 20).toFixed(0)}" stroke="#f3eee3" stroke-width="${(r() * 2 + .5).toFixed(1)}" opacity=".5"/>`; }).join('')}<rect width="${W}" height="${H}" fill="url(#vig)"/><rect width="${W}" height="${H}" fill="#e9dcc0" opacity=".08"/></svg>`;
  const script = `${OT_HELPER}${TITLE_JS} window.__async=1;
    await gTitle(${JSON.stringify({ id: 't1', font: 'PermanentMarker-Regular.ttf', lines: [{ text: 'NO', color: C.red }], cx: W * .4, cy: H * .52, maxW: W * .66, lineH: H * .24, rot: -9, extrude: 6, drips: .2, jitter: 8, brush: '#f6c9bd', rough: 7, seed: 3 })});
    await gTitle(${JSON.stringify({ id: 't2', font: 'SedgwickAveDisplay-Regular.ttf', lines: [{ text: 'SIGNAL', color: C.white }], cx: W * .5, cy: H * .675, maxW: W * .95, lineH: H * .18, rot: -6, extrude: 6, drips: .25, jitter: 10, brush: '#8d877c', rough: 7, seed: 5 })});
    document.body.dataset.ready='1';`;
  return page({ W, H, bg: C.wall, body: `<svg class="ab" width="${W}" height="${H}" style="left:0;top:0" aria-hidden="true">${defs(seed)}${w}</svg>` + fig + `<svg class="ab" width="${W}" height="${H}" style="left:0;top:0" aria-hidden="true">${defs(seed)}${strokes}</svg>` + ttl + info + grunge, script });
}

// 3차(운영자 12/15): 얼굴 각도·표정(영화 주인공처럼 아래에서 올려다본 각도, 턱을 든 자신감), 붓을 날려 쓴 날카로운 제목, 페인트가 흘러내리는 스마일,
//   인물 둘레 흰 종이 오림선, 인물 오른쪽 검정 금 간 벽 — 원본 800×1200을 확대해서 다시 봄
function build3(seed, mask = false) {
  const r = rng('replica3' + seed); const at = (x, y, rot, s, n, c) => `<g transform="translate(${x} ${y}) rotate(${rot})">${DOODLES[n](s, c)}</g>`;
  let w = `<rect width="${W}" height="${H}" fill="${C.cream}"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity=".7"/>`;
  w += smear(r, -60, 160, 660, 300, -6, C.blue) + smear(r, 380, -40, 520, 200, -4, C.blue, .95); // 13차: 번개 칸·왼쪽 아래 파랑은 마른 붓(brushfx back)으로 — 종이가 비치게
  w += splash(r, 230, 330, 200, C.blue) + splash(r, 90, 930, 90, C.blue) + splash(r, 640, 60, 120, C.blue) + splash(r, 150, 1470, 90, C.blue);
  w += torn(r, 640, 330, 520, 760, 2, '#1a1a1a') + torn(r, 700, 1180, 460, 460, -3, '#1a1a1a') + torn(r, 250, 1230, 720, 420, 2, '#161616'); // 인물 오른쪽 검정 벽 + 13차: 인물 아래(원본은 청바지·검정으로 꽉 참)
  w += Array.from({ length: 40 }, () => { const x = 650 + r() * 430, y = 340 + r() * 1250; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)} l${(r() * 60 - 30).toFixed(0)} ${(r() * 50).toFixed(0)} l${(r() * 40 - 20).toFixed(0)} ${(r() * 40).toFixed(0)}" stroke="#e9e2d2" stroke-width="${(r() * 1.6 + .6).toFixed(1)}" fill="none" opacity=".7"/>`; }).join(''); // 흰 금
  w += Array.from({ length: 220 }, () => `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * H).toFixed(0)}" r="${(r() * 3.5 + .4).toFixed(1)}" fill="${r() < .5 ? C.ink : '#ffffff'}" opacity=".7"/>`).join('');
  w += at(90, 80, -6, 1.2, 'crown', C.ink) + at(900, 440, 0, 1.35, 'smileDrip', C.yellow);
  const strokes = ''; // 12차: 붓 자국은 brushfx.py 층으로(아래 fx)
  const cut = 'drop-shadow(9px 0 0 #f4efe4) drop-shadow(-9px 0 0 #f4efe4) drop-shadow(0 9px 0 #f4efe4) drop-shadow(0 -9px 0 #f4efe4) drop-shadow(8px 12px 0 rgba(0,0,0,.35))';
  const fig = `<img class="ab" src="${rel(path.join(ROOT, 'workspace/street/hero1r-dark.png'))}" style="left:50%;top:${H * .03}px;height:${H * .77}px;transform:translateX(-50%);filter:${cut}">`;
  // 13차: 손·팔뚝은 제목 앞으로(원본처럼 손이 O 위에 얹힘). 인물은 손이 SIGNAL 위에서 끝나게 0.77H
  const arm = `<img class="ab" alt="" src="${rel(path.join(ROOT, 'workspace/street/hero1r-dark-arm.png'))}" style="left:50%;top:${H * .03}px;height:${H * .77}px;transform:translateX(-50%);filter:drop-shadow(6px 8px 0 rgba(0,0,0,.45))">`;
  const info = `<div class="ab" style="left:40px;top:190px;transform:rotate(-8deg);color:${C.cream};font:400 66px/1.05 'Sedgwick'">FRIDAY — 23:00<br>WAREHOUSE 07<br>ONE NIGHT ONLY</div>
    <div class="ab" style="right:40px;top:40px;transform:rotate(-6deg);text-align:right;color:${C.ink};font:400 60px/1.05 'Sedgwick'">LIVE /<br>EXPERIMENTAL /<br>AFTER DARK</div>
    <div class="ab" style="left:36px;bottom:96px;transform:rotate(-3deg);color:${C.ink};font:400 40px/1.1 'Sedgwick'">MUSIC<br>ART<br>BEATS<br>CULTURE</div>
    <div class="ab nw" style="left:300px;bottom:70px;transform:rotate(-4deg);color:${C.ink};padding:8px 26px;font:400 44px 'Sedgwick'">LET'S CREATE THE NIGHT</div>`;
  // 5차: 제목은 글꼴을 그림으로 바꿔 붓으로 날려 쓴 갈래를 입힌 PNG(scripts/street/brushtitle.py)
  const tdir = path.join(ROOT, 'workspace/street/title'); fs.mkdirSync(tdir, { recursive: true });
  const shapes = path.join(ROOT, 'workspace/street/study/pin1-shapes.json'); // 원본 N을 잰 학습용 윤곽(저장소 밖)
  const bt = (text, width, fill, sd, out, sy = 1, extra = []) => execFileSync('python3', ['scripts/street/brushtitle.py', ...(text === 'NO' && fs.existsSync(shapes) ? ['--shapes', shapes] : []), '--text', text, '--width', String(width), '--fill', fill, '--seed', String(sd), '--sy', String(sy), '--track', '1', '--weight', '.31', ...extra, '--out', path.join(tdir, out)], { cwd: ROOT });
  bt('NO', Math.round(W * .86), C.red, 4, 'no.png', 1); bt('SiGNAL', Math.round(W * .94), '#efe6d3', 3, 'signal.png', 1, ['--weight', '.21', '--gap', '.05', '--jitter', '3']);
  const timg = (f, cx, cy, rot, label) => `<img class="ab" alt="${label}" src="${rel(path.join(tdir, f))}" style="left:${cx}px;top:${cy}px;transform:translate(-50%,-50%) rotate(${rot}deg)">`;
  const ttl = timg('no.png', W * .4, H * .52, -4, 'NO') + timg('signal.png', W * .5, H * .685, -6, 'SIGNAL');
  const grunge = `<svg class="ab" width="${W}" height="${H}" style="left:0;top:0;pointer-events:none" aria-hidden="true"><defs><radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient></defs>${Array.from({ length: 30 }, () => { const x = r() * W, y = r() * H; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)} l${(r() * 160 - 80).toFixed(0)} ${(r() * 40 - 20).toFixed(0)}" stroke="#f3eee3" stroke-width="${(r() * 2 + .5).toFixed(1)}" opacity=".45"/>`; }).join('')}<rect width="${W}" height="${H}" fill="url(#vig)"/></svg>`;
  // 12차: 원본의 붓 자국(노란 페인트·밑줄·X·별표·번개·띠)과 바코드, 낡은 인쇄 긁힘을 brushfx.py 층으로
  const Y = C.yellow, Rd = C.red, Bl = C.blue;
  const spec = { size: [W, H], layers: {
    back: [
      { pts: [[-20, 470], [120, 452], [250, 470]], w: 70, color: Bl, dry: .9, seed: 11 }, { pts: [[-30, 700], [100, 676], [230, 690]], w: 60, color: Bl, dry: .9, seed: 19 }, { pts: [[60, 560], [190, 520], [260, 540]], w: 40, color: Bl, dry: .9, seed: 20 },
      { kind: 'crackle', rect: [0, 430, 240, 330], color: '#151515', n: 90, scratches: 40, opacity: 1, seed: 9 }, { kind: 'flecks', rect: [0, 430, 240, 330], color: '#151515', n: 50, seed: 7, opacity: .8 }, { pts: [[-20, 1330], [200, 1300], [420, 1316]], w: 90, color: Bl, dry: .85, seed: 12 }, { pts: [[-20, 1420], [150, 1400], [300, 1410]], w: 70, color: Bl, dry: .9, seed: 8 },
      { kind: 'flecks', rect: [0, 460, 250, 300], color: '#f4efe4', n: 40, seed: 13, opacity: .7 }, { kind: 'crackle', n: 30, scratches: 12, opacity: .7, seed: 18 },
      { pts: [[0, 497], [157, 437], [30, 643], [170, 563], [90, 733]], w: 40, color: Y, dry: .25, seed: 14, sharp: true, taper: [.03, .35] }, // 번개: 가로획이 아니라 오른쪽 위로 솟는 사선(평평하면 3처럼 보임)
      { pts: [[-10, 790], [120, 762], [215, 736]], w: 30, color: Rd, dry: .7, seed: 15 },
      { pts: [[-10, 832], [90, 816], [170, 800]], w: 20, color: Rd, dry: .8, seed: 16 },
      { kind: 'barcode', rect: [1014, 650, 50, 140], bg: '#efe6d3', seed: 17 },
    ],
    front: [
      { pts: [[590, 912], [740, 862], [890, 812]], w: 40, color: Y, dry: .45, seed: 21, taper: [.35, .3] }, // O 안에서 끝(손목 위로 지나가면 잘린 것처럼 보임)
      { pts: [[34, 452], [220, 428], [430, 392]], w: 16, color: Rd, dry: .6, seed: 22 },
      { pts: [[690, 266], [880, 246], [1062, 222]], w: 16, color: Rd, dry: .6, seed: 23 },
      { pts: [[976, 500], [1066, 596]], w: 22, color: Rd, dry: .5, seed: 24 }, { pts: [[1068, 498], [974, 598]], w: 22, color: Rd, dry: .5, seed: 25 },
      { pts: [[860, 1350], [1000, 1480]], w: 30, color: Rd, dry: .5, seed: 26 }, { pts: [[1004, 1340], [866, 1488]], w: 30, color: Rd, dry: .5, seed: 27 },
      { pts: [[290, 1302], [700, 1258], [1090, 1186]], w: 34, color: Rd, dry: .6, seed: 28 },
      { pts: [[210, 1352], [640, 1310], [1090, 1236]], w: 24, color: Y, dry: .6, seed: 29 },
      { pts: [[275, 1530], [540, 1516], [800, 1508]], w: 84, color: Y, dry: .3, seed: 30, taper: [.06, .1] },
      { pts: [[300, 1572], [540, 1562], [780, 1556]], w: 12, color: Rd, dry: .6, seed: 31 },
      { pts: [[28, 1550], [120, 1540], [210, 1532]], w: 12, color: Rd, dry: .6, seed: 32 },
      { pts: [[110, 1548], [112, 1612]], w: 12, color: Rd, dry: .4, seed: 33 }, { pts: [[82, 1560], [140, 1602]], w: 12, color: Rd, dry: .4, seed: 34 }, { pts: [[140, 1558], [82, 1604]], w: 12, color: Rd, dry: .4, seed: 35 },
    ],
    grunge: [{ kind: 'crackle', n: 150, scratches: 70, opacity: .42, seed: 41 }],
  } };
  const fxdir = path.join(ROOT, 'workspace/street/replica/fx'); fs.mkdirSync(fxdir, { recursive: true });
  fs.writeFileSync(path.join(fxdir, 'spec.json'), JSON.stringify(spec));
  execFileSync('python3', ['scripts/street/brushfx.py', path.join(fxdir, 'spec.json'), fxdir], { cwd: ROOT });
  const fxl = (n) => `<img class="ab" alt="" src="${rel(path.join(fxdir, n + '.png'))}" style="left:0;top:0;width:${W}px;height:${H}px">`;
  const script = `document.body.dataset.ready='1';`;
  // 지킬 곳 지도(덧그린 그림에서 13차의 깨끗한 그림으로 되살릴 곳): 제목·정보 글씨·손·얼굴을 흰색으로
  if (mask) { const wh = (x) => `<div class="ab" style="left:0;top:0;width:${W}px;height:${H}px;filter:brightness(0) invert(1)">${x}</div>`;
    const head = fig.replace('filter:${cut}', '').replace(/filter:[^;"]*/, '').replace('style="', 'style="clip-path:inset(0 0 74% 0);');
    const gr = (x) => wh(x).replace('invert(1)', 'invert(.65)'); // 제목은 65%만 지킴(손칠 질감이 35% 남게)
    return page({ W, H, bg: '#000', body: gr(ttl) + wh(info) + wh(arm) + wh(head), script }); }
  return page({ W, H, bg: C.cream, body: `<svg class="ab" width="${W}" height="${H}" style="left:0;top:0" aria-hidden="true">${defs(seed)}${w}</svg>` + fxl('back') + fig + `<svg class="ab" width="${W}" height="${H}" style="left:0;top:0" aria-hidden="true">${defs(seed)}${strokes}</svg>` + ttl + fxl('front') + arm + info + grunge + fxl('grunge'), script });
}
const { srv, base } = await serve(); const b = await openBrowser();
for (const [n, fn] of [['replica3', build3], ['replica3-mask', (sd) => build3(sd, true)]]) { const f = path.join(OUT, n + '.html'); fs.writeFileSync(f, fn(1));
  const pg = await b.newPage({ viewport: { width: W, height: H } }); pg.on('pageerror', (e) => console.log('오류', e.message));
await pg.goto(base + rel(f), { waitUntil: 'networkidle' }); await pg.waitForFunction(() => document.body.dataset.ready, null, { timeout: 60000 }); await pg.waitForTimeout(300);
await pg.locator('section.tpl').screenshot({ path: path.join(OUT, n + '.png') }); await pg.close(); }
await b.close(); srv.close(); console.log('ok');
