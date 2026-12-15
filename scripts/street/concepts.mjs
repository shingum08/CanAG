// 핀1(NO SIGNAL)에서 배운 규칙으로 만든 새 주제 포스터 5장 (12/15). 구조가 서로 다르게(색칠놀이 금지).
//   1 STREET BALL(3대3 농구): 사선 돌파 — 인물이 위로 솟고 사선 띠 위에 두 줄 제목
//   2 NIGHT RUN(야간 러닝): 반으로 가른 화면 — 왼쪽 달리는 인물, 오른쪽 형광 종이띠에 세운 제목
//   3 WALL JAM(그래피티 라이브): 덕지덕지 붙인 종이 벽 — 스프레이 뿌리는 인물, 뿌린 자리에 제목
//   4 RIOT(펑크 록): 흑백 복사 잡지 — 위 검은 띠에 빨간 제목, 오려 붙인 정보 딱지
//   5 난장(한밤 거리 장터+DJ): 테이프로 붙인 망점 사진 + 한글 붓 제목
// 실행: node scripts/street/concepts.mjs  → workspace/street/nc/out/c1..c5.png (+ -tex 마감본)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { openBrowser } from '../../src/browser.mjs';
import { rng } from '../../src/mood.mjs';
import { ROOT, page, serve, rel } from '../masters/lib.mjs';
import { defs, torn, splash, smear, spray, DOODLES } from './parts.mjs';

const W = 1080, H = 1620;
const NC = path.join(ROOT, 'workspace/street/nc'); const OUT = path.join(NC, 'out'); fs.mkdirSync(OUT, { recursive: true });
const py = (args) => execFileSync('python3', args, { cwd: ROOT });
const bt = (text, out, o) => { py(['scripts/street/brushtitle.py', '--text', text, '--width', String(o.width), '--fill', o.fill, '--seed', String(o.seed ?? 5), '--track', '1', '--weight', String(o.weight ?? .21), '--gap', String(o.gap ?? .08), '--jitter', String(o.jitter ?? 3), '--out', out]); return out; };
const img = (src, style, alt = '') => `<img class="ab" alt="${alt}" src="${rel(src)}" style="${style}">`;
const tt = (src, cx, cy, w, rot, alt) => img(src, `left:${cx}px;top:${cy}px;width:${w}px;transform:translate(-50%,-50%) rotate(${rot}deg)`, alt);
const CUT = (c = '#f4efe4') => `drop-shadow(8px 0 0 ${c}) drop-shadow(-8px 0 0 ${c}) drop-shadow(0 8px 0 ${c}) drop-shadow(0 -8px 0 ${c}) drop-shadow(10px 14px 0 rgba(0,0,0,.38))`;
const fx = (id, spec) => { const d = path.join(NC, 'fx-' + id); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'spec.json'), JSON.stringify({ size: [W, H], layers: spec })); py(['scripts/street/brushfx.py', path.join(d, 'spec.json'), d]); return (n) => img(path.join(d, n + '.png'), `left:0;top:0;width:${W}px;height:${H}px`); };
const svg = (seed, inner) => `<svg class="ab" width="${W}" height="${H}" style="left:0;top:0" aria-hidden="true">${defs(seed)}${inner}</svg>`;
const at = (x, y, rot, s, n, c) => `<g transform="translate(${x} ${y}) rotate(${rot})">${DOODLES[n](s, c)}</g>`;
const KO = "'BlackHanSans'", EN = "'PermanentMarker','BlackHanSans'";
const txt = (style, html) => `<div class="ab" style="${style}">${html}</div>`;
const barcode = (x, y, w, h, c = '#141414') => { let s = `<g transform="translate(${x} ${y})">`; let yy = 0; let i = 0; while (yy < h) { const t = [3, 3, 5, 2, 7, 3, 4][i++ % 7]; s += `<rect x="0" y="${yy}" width="${w}" height="${t}" fill="${c}"/>`; yy += t + [3, 4, 2, 5][i % 4]; } return s + '</g>'; };
const tape = (x, y, w, rot) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:46px;background:rgba(236,226,196,.82);transform:rotate(${rot}deg);box-shadow:0 2px 3px rgba(0,0,0,.25)"></div>`;

// ---------- 1 STREET BALL ----------
function c1() {
  const r = rng('c1'); const O = '#ff6a13', T = '#12a7a0', K = '#141414', CR = '#efe5cf';
  let w = `<rect width="${W}" height="${H}" fill="${CR}"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity=".7"/>`;
  w += smear(r, 520, -60, 640, 360, 6, T) + splash(r, 960, 330, 150, T) + smear(r, -160, 860, 1400, 330, -16, O) + torn(r, 600, 1230, 560, 470, -4, K) + splash(r, 140, 760, 90, O);
  w += barcode(990, 1270, 56, 150, CR);
  const f = fx('c1', {
    back: [{ pts: [[-30, 1560], [260, 1330], [640, 1250], [1110, 1320]], w: 20, color: '#f6f2ea', dry: .5, seed: 1, taper: [.05, .1] }, { pts: [[-20, 1450], [1100, 1180]], w: 12, color: '#f6f2ea', dry: .6, seed: 2 },
      { kind: 'flecks', rect: [0, 700, 1080, 600], color: O, n: 120, seed: 3 }, { kind: 'crackle', rect: [600, 1230, 480, 390], n: 40, scratches: 20, opacity: .6, seed: 4 }],
    front: [{ pts: [[40, 545], [240, 530], [440, 512]], w: 16, color: O, dry: .5, seed: 5 }, { pts: [[50, 1530], [380, 1508], [700, 1498]], w: 84, color: '#ffd21a', dry: .3, seed: 6, taper: [.05, .08] },
      { pts: [[860, 1380], [960, 1480]], w: 24, color: T, dry: .5, seed: 7 }, { pts: [[962, 1378], [862, 1484]], w: 24, color: T, dry: .5, seed: 8 }],
    grunge: [{ kind: 'crackle', n: 120, scratches: 60, opacity: .36, seed: 9 }],
  });
  const t1 = bt('STREET', path.join(NC, 'c1-street.png'), { width: 620, fill: CR, seed: 3 }), t2 = bt('BALL', path.join(NC, 'c1-ball.png'), { width: 600, fill: O, seed: 4 });
  const fig = img(path.join(NC, 'ball.png'), `left:360px;top:20px;height:1380px;filter:${CUT()}`, '');
  const info = txt(`left:40px;top:60px;width:470px;transform:rotate(-4deg);color:${K}`, `<div style="font:400 60px/1.1 ${KO}">3대3 길거리<br>농구 대회</div><div style="font:400 86px/1.05 ${EN};margin-top:14px">12.27 SAT</div><div style="font:400 62px/1.1 ${EN}">14:00</div><div style="font:400 58px/1.15 ${KO};margin-top:10px">망원한강공원<br>농구장</div>`)
    + txt(`left:46px;top:700px;transform:rotate(-4deg);color:${K};font:400 26px/1.2 ${EN}`, '3ON3 STREETBALL CUP<br>MANGWON HANGANG PARK')
    + txt(`left:80px;top:1486px;transform:rotate(-2deg);color:${K};font:400 38px ${KO};white-space:nowrap`, '팀 접수 ~12.20 · 상금 100만 원');
  const deco = svg(11, at(600, 300, 0, 1.1, 'star', K) + at(200, 1180, -10, 1.3, 'arrow', K));
  return page({ W, H, bg: CR, body: svg(1, w) + f('back') + fig + tt(t1, 380, 1020, 620, -14, 'STREET') + tt(t2, 520, 1215, 600, -14, 'BALL') + f('front') + deco + f('grunge') + info });
}

// ---------- 2 NIGHT RUN ----------
function c2() {
  const r = rng('c2'); const N = '#17112e', L = '#c6ff1a', P = '#ff2e88', WH = '#f6f2ea';
  let w = `<rect width="${W}" height="${H}" fill="${N}"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity=".5"/>`;
  w += splash(r, 520, 420, 120, P) + torn(r, 720, -40, 420, 1700, 1, L) + smear(r, -60, 1380, 760, 300, -3, P, .9);
  const f = fx('c2', {
    back: [...Array.from({ length: 7 }, (_, i) => ({ pts: [[700, 560 + i * 120], [380, 556 + i * 120 + (i % 2) * 8], [-20, 552 + i * 120]], w: 10 + (i % 3) * 8, color: i % 2 ? L : WH, dry: .75, seed: 20 + i, taper: [.4, .05] })),
      { pts: [[120, 160], [150, 120], [200, 112]], w: 10, color: WH, dry: .4, seed: 31 }, { kind: 'flecks', rect: [0, 0, 700, 400], color: WH, n: 70, seed: 32, opacity: .8 }],
    front: [{ pts: [[40, 372], [330, 356], [620, 342]], w: 14, color: P, dry: .5, seed: 33 }],
    grunge: [{ kind: 'crackle', n: 110, scratches: 50, opacity: .3, seed: 34 }],
  });
  const t = bt('NIGHT RUN', path.join(NC, 'c2-title.png'), { width: 1450, fill: P, seed: 6 });
  const fig = img(path.join(NC, 'run.png'), `left:-30px;top:400px;height:1180px;filter:${CUT()}`, '');
  const info = txt(`left:40px;top:50px;width:640px;color:${WH}`, `<div style="font:400 58px/1.1 ${KO};color:${L}">야간 러닝 크루 · 10K</div><div style="font:400 96px/1.05 ${EN};margin-top:10px">12.31 WED</div><div style="font:400 62px/1.1 ${EN}">22:00 START</div><div style="font:400 56px/1.2 ${KO};margin-top:8px">여의도 물빛광장 출발</div>`)
    + txt(`left:44px;top:1520px;color:${WH};font:400 28px ${EN};white-space:nowrap`, 'NIGHT RUN CREW · 10K · YEOUIDO');
  const deco = svg(12, at(640, 120, 0, 1, 'sparkle', L) + at(600, 980, 0, .9, 'sparkle', WH) + barcode(760, 1450, 64, 130, N));
  return page({ W, H, bg: N, body: svg(2, w) + f('back') + fig + tt(t, 900, 800, 1450, -90, 'NIGHT RUN') + f('front') + deco + f('grunge') + info });
}

// ---------- 3 WALL JAM ----------
function c3() {
  const r = rng('c3'); const PK = '#ff3d8b', CY = '#19c3ff', Y = '#ffd400', K = '#141414', CON = '#b9b6ae';
  let w = `<rect width="${W}" height="${H}" fill="${CON}"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity=".9"/>`;
  const papers = ['#f3eee2', '#ffe4ee', '#dff4ff', '#fff3b8', '#f3eee2', '#e9e4d6', '#ffe4ee', '#dff4ff'];
  for (let i = 0; i < 14; i++) w += torn(r, -80 + (i % 4) * 300 + r() * 60, -60 + Math.floor(i / 4) * 420 + r() * 80, 300 + r() * 160, 380 + r() * 160, (r() - .5) * 10, papers[i % papers.length]);
  w += splash(r, 820, 470, 210, PK, .9) + splash(r, 980, 760, 120, CY) + smear(r, 560, 820, 560, 160, -5, Y, .95) + splash(r, 160, 1500, 120, CY);
  const f = fx('c3', {
    back: [{ kind: 'flecks', rect: [430, 250, 650, 600], color: PK, n: 260, seed: 41 }, { kind: 'crackle', n: 60, scratches: 30, color: '#3a3a3a', opacity: .5, seed: 42 }],
    front: [{ pts: [[560, 900], [800, 884], [1060, 868]], w: 18, color: K, dry: .5, seed: 43 }, { kind: 'flecks', rect: [440, 300, 260, 220], color: PK, n: 90, seed: 44 }],
    grunge: [{ kind: 'crackle', n: 100, scratches: 40, opacity: .3, seed: 45 }],
  });
  const t1 = bt('WALL', path.join(NC, 'c3-wall.png'), { width: 560, fill: PK, seed: 7 }), t2 = bt('JAM', path.join(NC, 'c3-jam.png'), { width: 540, fill: CY, seed: 8 });
  const fig = img(path.join(NC, 'spray.png'), `left:-90px;top:300px;height:1320px;transform:scaleX(-1);filter:${CUT()}`, '');
  const sheet = svg(13, torn(r, 536, 1050, 530, 500, 2, '#f8f5ee')) + tape(600, 1040, 140, -8) + tape(900, 1050, 140, 10);
  const info = txt(`left:572px;top:1096px;width:470px;transform:rotate(2deg);color:${K}`, `<div style="font:400 50px/1.1 ${KO}">그래피티 라이브 페인팅</div><div style="font:400 78px/1.05 ${EN};margin-top:8px">12.21 SUN</div><div style="font:400 54px/1.1 ${EN}">13:00–19:00</div><div style="font:400 54px/1.2 ${KO};margin-top:6px">성수동 연무장길 벽</div><div style="font:400 24px/1.3 ${EN};margin-top:8px">LIVE GRAFFITI DAY · FREE</div>`)
    + txt(`left:40px;top:40px;transform:rotate(-3deg);background:${K};color:${Y};padding:6px 18px;font:400 40px ${KO};white-space:nowrap`, '누구나 함께 그려요');
  return page({ W, H, bg: CON, body: svg(3, w) + f('back') + fig + tt(t1, 790, 330, 560, -6, 'WALL') + tt(t2, 800, 610, 540, -6, 'JAM') + f('front') + f('grunge') + sheet + info });
}

// ---------- 4 RIOT ----------
function c4() {
  const r = rng('c4'); const P = '#efede6', K = '#121212', RD = '#e3201b';
  let w = `<rect width="${W}" height="${H}" fill="${P}"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity=".9"/>`;
  w += torn(r, -60, -60, 1200, 660, -2, K) + smear(r, -80, 1300, 700, 220, -4, RD, .95);
  const f = fx('c4', {
    back: [{ kind: 'crackle', rect: [0, 600, 1080, 1020], color: '#2a2a2a', n: 70, scratches: 40, opacity: .5, seed: 51 }, { pts: [[860, 760], [1000, 700], [1100, 690]], w: 40, color: RD, dry: .6, seed: 52 }],
    front: [{ pts: [[60, 640], [360, 620], [640, 612]], w: 16, color: RD, dry: .5, seed: 53 }, { pts: [[880, 1420], [990, 1530]], w: 26, color: RD, dry: .5, seed: 54 }, { pts: [[992, 1418], [878, 1534]], w: 26, color: RD, dry: .5, seed: 55 }],
    grunge: [{ kind: 'crackle', n: 120, scratches: 60, color: '#ffffff', opacity: .25, seed: 56 }, { kind: 'flecks', rect: [0, 0, 1080, 1620], color: K, n: 300, seed: 57, opacity: .5 }],
  });
  const t = bt('RIOT', path.join(NC, 'c4-title.png'), { width: 940, fill: RD, seed: 9 });
  const fig = img(path.join(NC, 'punk-xerox.png'), `left:150px;top:470px;height:1200px;filter:${CUT(P)}`, '');
  const lab = (x, y, rot, bg, fg, font, html) => txt(`left:${x}px;top:${y}px;transform:rotate(${rot}deg);background:${bg};color:${fg};padding:6px 16px;font:${font};white-space:nowrap;box-shadow:4px 5px 0 rgba(0,0,0,.35)`, html);
  const info = lab(40, 690, -4, K, P, `400 58px ${KO}`, '펑크 록 라이브') + lab(30, 790, 2, P, K, `400 84px ${EN}`, '12.20 SAT') + lab(50, 920, -3, RD, P, `400 60px ${EN}`, '19:30') + lab(40, 1030, 3, K, P, `400 54px ${KO}`, '서교동 클럽 바닥 B1') + lab(36, 1140, -2, P, K, `400 42px ${KO}`, '입장 2만 원 · 밴드 3팀')
    + lab(40, 1520, -1, K, P, `400 30px ${EN}`, 'PUNK ROCK LIVE · CLUB BADAK B1');
  const deco = svg(14, at(960, 650, 10, 1, 'bang', RD) + at(830, 1250, 0, .9, 'star', K));
  return page({ W, H, bg: P, body: svg(4, w) + f('back') + fig + tt(t, 540, 300, 940, -4, 'RIOT') + f('front') + deco + f('grunge') + info });
}

// ---------- 5 난장 ----------
function c5() {
  const r = rng('c5'); const D = '#2a1410', A = '#ffb000', RD = '#d7263d', TL = '#0b6e4f', CR = '#f3e7cf';
  let w = `<rect width="${W}" height="${H}" fill="${D}"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity=".6"/>`;
  w += smear(r, 600, 1440, 600, 220, -4, RD, .95) + splash(r, 960, 1000, 140, TL) + splash(r, 120, 260, 110, RD);
  let lights = ''; for (let i = 0; i <= 18; i++) { const x = -20 + i * 62, y = 70 + Math.sin(i / 18 * Math.PI) * 70; lights += `<circle cx="${x}" cy="${y}" r="${9 + (i % 3) * 3}" fill="${i % 3 ? A : CR}" opacity=".95"/>`; }
  lights = `<path d="M-30 64 Q 540 210 1110 64" stroke="${CR}" stroke-width="3" fill="none" opacity=".6"/>` + lights;
  const f = fx('c5', {
    back: [{ pts: [[-20, 1050], [400, 1010], [1100, 990]], w: 90, color: A, dry: .8, seed: 61 }, { kind: 'crackle', n: 60, scratches: 30, color: '#f3e7cf', opacity: .35, seed: 62 }],
    front: [{ pts: [[60, 1586], [380, 1576], [700, 1572]], w: 12, color: A, dry: .5, seed: 63 }],
    grunge: [{ kind: 'crackle', n: 100, scratches: 50, opacity: .28, seed: 64 }],
  });
  const t = bt('난장', path.join(NC, 'c5-title.png'), { width: 900, fill: A, seed: 5, weight: .15, gap: .12 });
  const print = img(path.join(NC, 'dj-print.png'), `left:200px;top:170px;width:660px;transform:rotate(-5deg);box-shadow:10px 14px 0 rgba(0,0,0,.45)`, '') + tape(230, 160, 160, -18) + tape(720, 150, 160, 14);
  const info = txt(`left:60px;top:1300px;width:980px;color:${CR}`, `<div style="font:400 58px/1.1 ${KO}">한밤의 거리 장터 + DJ</div><div style="font:400 74px/1.1 ${EN};color:${A};margin-top:8px;white-space:nowrap">12.24 WED 18:00–24:00</div><div style="font:400 58px/1.2 ${KO}">을지로 골목 일대</div><div style="font:400 24px/1.2 ${EN};margin-top:4px">NANJANG · NIGHT STREET MARKET &amp; DJ</div>`)
    + txt(`left:770px;top:60px;transform:rotate(6deg);background:#a8182b;color:${CR};padding:6px 18px;font:400 42px ${KO};white-space:nowrap`, '입장 무료');
  return page({ W, H, bg: D, body: svg(5, w + lights) + f('back') + print + tt(t, 540, 1010, 880, -4, '난장') + f('front') + f('grunge') + info });
}

const { srv, base } = await serve(); const b = await openBrowser();
for (const [n, fn] of [['c1', c1], ['c2', c2], ['c3', c3], ['c4', c4], ['c5', c5]]) {
  const f = path.join(OUT, n + '.html'); fs.writeFileSync(f, fn());
  const pg = await b.newPage({ viewport: { width: W, height: H } }); await pg.goto(base + rel(f), { waitUntil: 'networkidle' });
  await pg.waitForFunction(() => document.body.dataset.ready, null, { timeout: 60000 }); await pg.waitForTimeout(300);
  await pg.locator('section.tpl').screenshot({ path: path.join(OUT, n + '.png') }); await pg.close();
  py(['scripts/street/texturize.py', path.join(OUT, n + '.png'), path.join(OUT, n + '-tex.png'), '--paper', '.35', '--stamps', '50', '--seed', String(n.charCodeAt(1))]);
  console.log('ok', n);
}
await b.close(); srv.close();
