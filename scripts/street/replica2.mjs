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
  // 13: 바탕은 AI가 그린 사진 전체(콘크리트·하늘)를 명암 세게 + 그린 듯하게(editorial.py) — 납작한 도형 바탕은 그림 같지 않음(운영자)
  let w = `<rect width="${W}" height="${H}" filter="url(#grain)" opacity=".35"/>`;
  const PHOTO = path.join(ROOT, 'workspace/street/pin2-full-ed2.png'), CUTP = path.join(ROOT, 'workspace/street/pin2-fig-ed.png');
  const photo = img(PHOTO, `left:-14px;top:0;width:${W + 28}px;filter:saturate(1.05)`);
  // 오른쪽 주황 붓 자국 지그재그
  const fxd = path.join(OUT, 'fx'); fs.mkdirSync(fxd, { recursive: true });
  const spec = { size: [W, H], layers: {
    back: [{ pts: [[900, 760], [990, 700], [940, 820], [1020, 790]], w: 26, color: C.orange, dry: .5, seed: 2, sharp: true, taper: [.05, .3] },
      { kind: 'crackle', n: 60, scratches: 30, color: '#f0e6d6', opacity: .35, seed: 3 }],
    title: [
      // GROUND 밑 붓 휘두름(속이 찬 굵은 획 + 검정 외곽선 + 아래로 밀린 두께 + 윗변 빛)
      { pts: [[18, 384], [260, 338], [575, 306]], w: 48, color: C.orange, dry: .15, seed: 11, taper: [.2, .3], solid: true, outline: C.ink, ow: 7, odx: -6, ody: 12, hl: '#ffd2b0' },
      // ZERO 밑 번개 지그재그: 오른쪽으로 → 왼쪽 아래로 꺾여 돌아옴 → 다시 오른쪽 끝까지 날카롭게
      { pts: [[600, 352], [840, 318], [728, 372], [1014, 326]], w: 50, color: C.orange, dry: .15, seed: 12, sharp: true, taper: [.06, .35], solid: true, outline: C.ink, ow: 7, odx: -6, ody: 12, hl: '#ffd2b0' },
    ],
    drip: [{ pts: [[52, 386], [54, 430], [56, 468]], w: 24, color: C.orange, dry: .05, seed: 13, solid: true, taper: [.02, .02], outline: C.ink, ow: 6, hl: '#ffd2b0' }],
    crown: [ // 손으로 그린 왕관: 획마다 따로, 뾰족한 끝마다 작은 고리, 아래 짧은 선 하나 더(원본)
      { pts: [[216, 128], [196, 74]], w: 9, color: C.orange, dry: .2, seed: 21, solid: true, taper: [.05, .05] },
      { pts: [[196, 74], [226, 96]], w: 9, color: C.orange, dry: .2, seed: 22, solid: true, taper: [.05, .05] },
      { pts: [[226, 96], [228, 44]], w: 9, color: C.orange, dry: .2, seed: 23, solid: true, taper: [.05, .05] },
      { pts: [[228, 44], [246, 88]], w: 9, color: C.orange, dry: .2, seed: 24, solid: true, taper: [.05, .05] },
      { pts: [[246, 88], [262, 40]], w: 9, color: C.orange, dry: .2, seed: 25, solid: true, taper: [.05, .05] },
      { pts: [[262, 40], [274, 94]], w: 9, color: C.orange, dry: .2, seed: 26, solid: true, taper: [.05, .05] },
      { pts: [[212, 130], [272, 100], [282, 96]], w: 9, color: C.orange, dry: .2, seed: 27, solid: true, taper: [.05, .2] },
      { pts: [[256, 124], [290, 120], [306, 124]], w: 7, color: C.orange, dry: .3, seed: 28, taper: [.2, .3] },
      ...[[194, 70], [228, 38], [262, 34], [278, 96]].map(([x, y], i) => ({ pts: Array.from({ length: 13 }, (_, k) => [x + 7 * Math.cos(k / 12 * 6.4), y + 7 * Math.sin(k / 12 * 6.4)]), w: 5, color: C.orange, dry: .1, seed: 30 + i, solid: true, taper: [.02, .02] })),
    ],
    front: [{ pts: [[80, 1460], [420, 1440], [760, 1452]], w: 14, color: C.orange, dry: .5, seed: 4 },
      { pts: [[40, 600], [140, 590]], w: 8, color: C.cream, dry: .5, seed: 5 },
      { pts: [[60, 780], [230, 770]], w: 34, color: C.orange, dry: .2, seed: 6, taper: [.02, .05] }],
    grunge: [{ kind: 'crackle', n: 90, scratches: 40, color: '#e9dfcf', opacity: .25, seed: 7 }, { kind: 'flecks', rect: [0, 0, W, H], color: '#111', n: 300, seed: 8, opacity: .5 }],
  } };
  fs.writeFileSync(path.join(fxd, 'spec.json'), JSON.stringify(spec)); py(['scripts/street/brushfx.py', path.join(fxd, 'spec.json'), fxd]);
  const fx = (n) => img(path.join(fxd, n + '.png'), `left:0;top:0;width:${W}px;height:${H}px`);
  // 제목: 인물 머리 뒤로(원근감) — GROUND 크림 + 주황 테두리, ZERO 주황 + 검정 테두리, 가운데 //
  const tdir = path.join(OUT, 'title'); fs.mkdirSync(tdir, { recursive: true });
  // 13: 굵게(.31) + 두꺼운 입체 옆면(shdy .17) + 맨 바깥 검정 + 빛 받는 선·그늘(운영자: 원본은 선도 두께도 훨씬 두껍다)
  const bt = (t, f, wd, fill, side, sline, hil, sd) => { py(['scripts/street/brushtitle.py', '--text', t, '--width', String(wd), '--sy', '1.6', '--weight', '.31', '--gap', '.14', '--jitter', '3', '--flat', '--track', '1', '--fill', fill, '--ring', C.ink, '--ringw', '.035', '--shcolor', side, '--shdx', '-.07', '--shdy', '.17', '--depth', '10', '--sideline', sline, '--outer', C.ink, '--outerw', '.03', '--hilite', hil, '--shade', '.35', '--seed', String(sd), '--out', path.join(tdir, f)]); return path.join(tdir, f); };
  const g = bt('GROUND', 'ground.png', 620, '#f2dcbd', '#e8481a', '#7a2a0c', '#fffaf0', 3), z = bt('ZERO', 'zero.png', 440, C.orange, '#6e1f08', '#2a0c04', '#ffd2b0', 4);
  const tt = (src, cx, cy, wd, rot) => img(src, `left:${cx}px;top:${cy}px;width:${wd}px;transform:translate(-50%,-50%) rotate(${rot}deg)`);
  const slash = `<g transform="translate(572 250) skewX(-22)"><rect x="-26" y="-90" width="18" height="170" fill="${C.orange}" stroke="${C.ink}" stroke-width="8"/><rect x="8" y="-90" width="18" height="170" fill="${C.orange}" stroke="${C.ink}" stroke-width="8"/></g>`;
  const swoosh = '';
  const drip = `<path d="M54 392 v74 a12 12 0 0 0 24 0 v-74 z" fill="${C.orange}" stroke="${C.ink}" stroke-width="5"/>`;
  const fig = '';
  // 머리만 제목 앞으로(원본: 제목이 머리 뒤) — 인물 위쪽 18%만 잘라 한 번 더
  const head = img(CUTP, `left:-14px;top:0;width:${W + 28}px;clip-path:inset(0 0 73% 0)`, '');
  const T = (st, html) => `<div class="ab" style="${st}">${html}</div>`;
  const info = T(`left:440px;top:24px;color:${C.cream};font:700 30px 'Space Mono',monospace;letter-spacing:.06em`, 'GZ-01 / 2026')
    + T(`left:40px;top:470px;transform:rotate(-8deg);color:${C.cream};font:400 40px/1.1 ${EN}`, 'FORM /<br>FUNCTION /<br>MOTION')
    + T(`right:40px;top:460px;transform:rotate(-6deg);color:${C.cream};font:400 36px/1.1 ${EN};text-align:right`, 'ENGINEERED<br>FOR THE STREET')
    + T(`right:70px;top:600px;transform:rotate(-6deg);color:${C.cream};font:400 40px ${EN};border:5px solid ${C.cream};border-radius:50%;padding:8px 26px`, 'GZ-01')
    + T(`left:40px;top:700px;color:${C.cream};font:400 32px/1.1 ${EN}`, 'LIMITED<br>EDITION – 01')
    + T(`left:60px;top:1395px;transform:rotate(-3deg);color:${C.cream};font:400 64px ${EN};white-space:nowrap`, "Let's design your next poster");
  let deco = `<g stroke="${C.cream}" stroke-width="4" fill="none"><circle cx="90" cy="900" r="26"/><path d="M60 900 h60 M90 870 v60"/></g>`;
  for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) deco += `<rect x="${955 + j * 22}" y="${880 + i * 22}" width="22" height="22" fill="${C.cream}"/>`;
  deco += `<path d="M50 640 q40 30 90 40" stroke="${C.cream}" stroke-width="4" fill="none"/><path d="M130 670 l12 12 l-16 6" stroke="${C.cream}" stroke-width="4" fill="none"/>`;
  // 낡은 종이 가장자리(어두운 테두리)
  const edge = `<svg class="ab" width="${W}" height="${H}" style="left:0;top:0;pointer-events:none" aria-hidden="true"><defs><radialGradient id="vg" cx=".5" cy=".5" r=".72"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0d0b0a" stop-opacity=".75"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#vg)"/></svg>`;
  return page({ W, H, bg: C.dark, body: photo + svg(1, w) + fx('back') + tt(g, 300, 230, 620, -7) + tt(z, 790, 200, 440, -7) + svg(3, slash) + fx('drip') + fx('title') + head + fx('crown') + fx('front') + svg(4, deco) + info + fx('grunge') + edge });
}

const { srv, base } = await serve(); const b = await openBrowser();
const f = path.join(OUT, 'replica2.html'); fs.writeFileSync(f, build());
const pg = await b.newPage({ viewport: { width: W, height: H } }); await pg.goto(base + rel(f), { waitUntil: 'networkidle' });
await pg.waitForFunction(() => document.body.dataset.ready, null, { timeout: 60000 }); await pg.waitForTimeout(300);
await pg.locator('section.tpl').screenshot({ path: path.join(OUT, 'replica2.png') }); await pg.close(); await b.close(); srv.close();
py(['scripts/street/texturize.py', path.join(OUT, 'replica2.png'), path.join(OUT, 'replica2-tex.png'), '--paper', '.12', '--stamps', '18', '--seed', '22']);
console.log('ok');
