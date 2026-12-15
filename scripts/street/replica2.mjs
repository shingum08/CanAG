// 공부용: 핀2 "GROUND//ZERO"를 내가 읽은 대로 다시 그려 보기(12/15). 창고에 넣지 않는다.
// 인물은 SDXL이 원본 윤곽선(학습용)을 따라 그린 그림(workspace/street/pin2-fig.png). 제목은 brushtitle 블록형(--flat, 두 겹 테두리).
//   node scripts/street/replica2.mjs → workspace/street/replica2/replica2.png
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { openBrowser } from '../../src/browser.mjs';
import { rng } from '../../src/mood.mjs';
import { ROOT, page, serve, rel } from '../masters/lib.mjs';
import { defs, torn, splash, smear, DOODLES } from './parts.mjs';

const W = 1024, H = 1536;
const OUT = path.join(ROOT, 'workspace/street/replica2'); fs.mkdirSync(OUT, { recursive: true });
const C = { sky: '#4d5e6e', dark: '#221c17', conc: '#5b5753', cream: '#efe3cc', orange: '#ff4d0a', rust: '#7a2a0c', ink: '#141414', paper: '#2c3238' };
const py = (a) => execFileSync('python3', a, { cwd: ROOT });
const img = (src, style, alt = '') => `<img class="ab" alt="${alt}" src="${rel(src)}" style="${style}">`;
const svg = (seed, inner) => `<svg class="ab" width="${W}" height="${H}" style="left:0;top:0" aria-hidden="true">${defs(seed)}${inner}</svg>`;
const at = (x, y, rot, s, n, c) => `<g transform="translate(${x} ${y}) rotate(${rot})">${DOODLES[n](s, c)}</g>`;
const EN = "'PermanentMarker','BlackHanSans'";

function build() {
  const r = rng('replica2');
  // 바탕: 흐린 하늘 + 사선으로 기운 콘크리트 건물 덩어리(아래에서 올려다본 원근)
  let w = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4a5a"/><stop offset=".6" stop-color="${C.sky}"/><stop offset="1" stop-color="#6c7883"/></linearGradient></defs>`;
  w += `<rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  w += `<path d="M560 0 L1024 0 L1024 980 L760 1100 Z" fill="#2b2622"/><path d="M640 0 L1024 0 L1024 300 L700 420 Z" fill="#3a3430"/>`;
  w += `<path d="M0 560 L250 420 L330 1536 L0 1536 Z" fill="#26211d"/><path d="M0 900 L1024 760 L1024 1536 L0 1536 Z" fill="${C.conc}"/>`;
  w += `<path d="M0 1050 L1024 900 L1024 960 L0 1110 Z" fill="#6c6862"/><path d="M0 1230 L1024 1080 L1024 1140 L0 1290 Z" fill="#6c6862"/>`;
  // 운동화가 딛는 콘크리트 턱(원본: 계단 모서리를 아래에서 올려다봄) — 윗면 밝게, 앞면 어둡게
  w += `<path d="M0 1320 L1024 1236 L1024 1290 L0 1392 Z" fill="#8a847c"/><path d="M0 1392 L1024 1290 L1024 1536 L0 1536 Z" fill="#3a3632"/>`;
  w += `<path d="M0 1392 L1024 1290" stroke="#b3aca2" stroke-width="3"/>`;
  w += `<rect width="${W}" height="${H}" filter="url(#grain)" opacity=".6"/>`;
  // 오른쪽 주황 붓 자국 지그재그
  const fxd = path.join(OUT, 'fx'); fs.mkdirSync(fxd, { recursive: true });
  const spec = { size: [W, H], layers: {
    back: [{ pts: [[900, 760], [990, 700], [940, 820], [1020, 790]], w: 26, color: C.orange, dry: .5, seed: 2, sharp: true, taper: [.05, .3] },
      { kind: 'crackle', n: 60, scratches: 30, color: '#f0e6d6', opacity: .35, seed: 3 }],
    front: [{ pts: [[80, 1460], [420, 1440], [760, 1452]], w: 14, color: C.orange, dry: .5, seed: 4 },
      { pts: [[40, 600], [140, 590]], w: 8, color: C.cream, dry: .5, seed: 5 },
      { pts: [[60, 780], [230, 770]], w: 34, color: C.orange, dry: .2, seed: 6, taper: [.02, .05] }],
    grunge: [{ kind: 'crackle', n: 140, scratches: 70, color: '#e9dfcf', opacity: .38, seed: 7 }, { kind: 'flecks', rect: [0, 0, W, H], color: '#111', n: 400, seed: 8, opacity: .6 }],
  } };
  fs.writeFileSync(path.join(fxd, 'spec.json'), JSON.stringify(spec)); py(['scripts/street/brushfx.py', path.join(fxd, 'spec.json'), fxd]);
  const fx = (n) => img(path.join(fxd, n + '.png'), `left:0;top:0;width:${W}px;height:${H}px`);
  // 제목: 인물 머리 뒤로(원근감) — GROUND 크림 + 주황 테두리, ZERO 주황 + 검정 테두리, 가운데 //
  const tdir = path.join(OUT, 'title'); fs.mkdirSync(tdir, { recursive: true });
  const bt = (t, f, wd, fill, ring, rw, sd) => { py(['scripts/street/brushtitle.py', '--text', t, '--width', String(wd), '--sy', '1.6', '--weight', '.25', '--gap', '.14', '--jitter', '3', '--flat', '--track', '1', '--fill', fill, '--ring', ring, '--ringw', String(rw), '--shcolor', C.rust, '--shdx', '-.04', '--shdy', '.09', '--seed', String(sd), '--out', path.join(tdir, f)]); return path.join(tdir, f); };
  const g = bt('GROUND', 'ground.png', 600, C.cream, C.orange, .06, 3), z = bt('ZERO', 'zero.png', 430, C.orange, C.ink, .045, 4);
  const tt = (src, cx, cy, wd, rot) => img(src, `left:${cx}px;top:${cy}px;width:${wd}px;transform:translate(-50%,-50%) rotate(${rot}deg)`);
  const slash = `<g transform="translate(590 245) skewX(-22)"><rect x="-26" y="-90" width="18" height="170" fill="${C.orange}" stroke="${C.ink}" stroke-width="8"/><rect x="8" y="-90" width="18" height="170" fill="${C.orange}" stroke="${C.ink}" stroke-width="8"/></g>`;
  const swoosh = `<path d="M120 372 C 400 338, 700 330, 990 300 L 972 342 C 700 364, 420 376, 132 404 Z" fill="${C.orange}" stroke="${C.ink}" stroke-width="7"/>`;
  const drip = `<path d="M70 330 v70 a10 10 0 0 0 20 0 v-70 z" fill="${C.orange}" stroke="${C.ink}" stroke-width="5"/>`;
  const fig = img(path.join(ROOT, 'workspace/street/pin2-fig-punch.png'), `left:-10px;top:20px;width:1034px`, '');
  // 머리만 제목 앞으로(원본: 제목이 머리 뒤) — 인물 위쪽 18%만 잘라 한 번 더
  const head = img(path.join(ROOT, 'workspace/street/pin2-fig-punch.png'), `left:-10px;top:20px;width:1034px;clip-path:inset(0 0 72.5% 0)`, '');
  const T = (st, html) => `<div class="ab" style="${st}">${html}</div>`;
  const info = T(`left:440px;top:24px;color:${C.cream};font:700 30px 'Space Mono',monospace;letter-spacing:.06em`, 'GZ-01 / 2026')
    + T(`left:40px;top:470px;transform:rotate(-8deg);color:${C.cream};font:400 40px/1.1 ${EN}`, 'FORM /<br>FUNCTION /<br>MOTION')
    + T(`right:40px;top:460px;transform:rotate(-6deg);color:${C.cream};font:400 36px/1.1 ${EN};text-align:right`, 'ENGINEERED<br>FOR THE STREET')
    + T(`right:70px;top:600px;transform:rotate(-6deg);color:${C.cream};font:400 40px ${EN};border:5px solid ${C.cream};border-radius:50%;padding:8px 26px`, 'GZ-01')
    + T(`left:40px;top:700px;color:${C.cream};font:400 32px/1.1 ${EN}`, 'LIMITED<br>EDITION – 01')
    + T(`left:60px;top:1395px;transform:rotate(-3deg);color:${C.cream};font:400 64px ${EN};white-space:nowrap`, "Let's design your next poster");
  let deco = at(220, 70, -8, .7, 'crown', C.orange) + `<g stroke="${C.cream}" stroke-width="4" fill="none"><circle cx="90" cy="900" r="26"/><path d="M60 900 h60 M90 870 v60"/></g>`;
  for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) deco += `<rect x="${955 + j * 22}" y="${880 + i * 22}" width="22" height="22" fill="${C.cream}"/>`;
  deco += `<path d="M50 640 q40 30 90 40" stroke="${C.cream}" stroke-width="4" fill="none"/><path d="M130 670 l12 12 l-16 6" stroke="${C.cream}" stroke-width="4" fill="none"/>`;
  // 낡은 종이 가장자리(어두운 테두리)
  const edge = `<svg class="ab" width="${W}" height="${H}" style="left:0;top:0;pointer-events:none" aria-hidden="true"><defs><radialGradient id="vg" cx=".5" cy=".5" r=".72"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0d0b0a" stop-opacity=".75"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#vg)"/></svg>`;
  return page({ W, H, bg: C.dark, body: svg(1, w) + fx('back') + svg(2, swoosh + drip) + tt(g, 305, 250, 600, -7) + tt(z, 795, 215, 430, -7) + svg(3, slash) + fig + head + fx('front') + svg(4, deco) + info + fx('grunge') + edge });
}

const { srv, base } = await serve(); const b = await openBrowser();
const f = path.join(OUT, 'replica2.html'); fs.writeFileSync(f, build());
const pg = await b.newPage({ viewport: { width: W, height: H } }); await pg.goto(base + rel(f), { waitUntil: 'networkidle' });
await pg.waitForFunction(() => document.body.dataset.ready, null, { timeout: 60000 }); await pg.waitForTimeout(300);
await pg.locator('section.tpl').screenshot({ path: path.join(OUT, 'replica2.png') }); await pg.close(); await b.close(); srv.close();
py(['scripts/street/texturize.py', path.join(OUT, 'replica2.png'), path.join(OUT, 'replica2-tex.png'), '--paper', '.25', '--stamps', '40', '--seed', '22']);
console.log('ok');
