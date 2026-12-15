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
  const PHOTO = path.join(ROOT, 'workspace/street/pin2-full-ed3.png'), CUTP = path.join(ROOT, 'workspace/street/pin2-fig-ed.png');
  const photo = img(PHOTO, `left:-14px;top:0;width:${W + 28}px;filter:saturate(1.05)`);
  // 오른쪽 주황 붓 자국 지그재그
  const fxd = path.join(OUT, 'fx'); fs.mkdirSync(fxd, { recursive: true });
  const spec = { size: [W, H], layers: {
    back: [{ pts: [[900, 760], [990, 700], [940, 820], [1020, 790]], w: 26, color: C.orange, dry: .5, seed: 2, sharp: true, taper: [.05, .3] },
      { kind: 'crackle', n: 60, scratches: 30, color: '#f0e6d6', opacity: .35, seed: 3 }],
    title: [
      // GROUND 밑 붓 휘두름(속이 찬 굵은 획 + 검정 외곽선 + 아래로 밀린 두께 + 윗변 빛)
      { pts: [[18, 372], [260, 330], [600, 300]], w: 44, color: C.orange, dry: .15, seed: 11, taper: [.2, .3], solid: true, outline: C.ink, ow: 7, odx: -6, ody: 12, hl: '#ffd2b0' },
      // ZERO 밑 번개 지그재그: 오른쪽으로 → 왼쪽 아래로 꺾여 돌아옴 → 다시 오른쪽 끝까지 날카롭게
      // 3차: ZERO 밑 지그재그는 "휘리릭" 스친 붓 — 가늘고 양끝이 길게 빠지며 마른 결이 보이게, 옆에 가는 털 두 줄(꾹 누른 굵은 띠 금지, 운영자)
      { pts: [[630, 326], [860, 292], [752, 340], [1016, 296]], w: 30, color: C.orange, dry: .45, seed: 12, sharp: true, taper: [.45, .55], solid: true, outline: C.ink, ow: 4, odx: -3, ody: 6, hl: '#ffd2b0' },
      { pts: [[660, 342], [870, 312], [780, 354], [1000, 318]], w: 7, color: C.orange, dry: .6, seed: 14, sharp: true, taper: [.5, .6] },
      { pts: [[720, 318], [890, 280]], w: 5, color: '#ffb48a', dry: .7, seed: 15, taper: [.5, .5] },
    ],
    slash: [ // 가운데 두 줄: 아래가 굵고 위가 비스듬히 잘린 기둥 두 개, 각각 검정 외곽선·두께·빛, 오른쪽 것이 더 길다
      { pts: [[600, 318], [646, 128]], w: 36, color: C.orange, dry: .1, seed: 16, sharp: true, taper: [.02, .12], solid: true, outline: C.ink, ow: 5, odx: -4, ody: 8, hl: '#ffd2b0' },
      { pts: [[640, 326], [692, 112]], w: 38, color: C.orange, dry: .1, seed: 17, sharp: true, taper: [.02, .12], solid: true, outline: C.ink, ow: 5, odx: -4, ody: 8, hl: '#ffd2b0' },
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
      { pts: [[0, 0], [1, 0]], w: 1, color: C.orange, dry: 0, seed: 6, opacity: 0 }],
    grunge: [{ kind: 'crackle', n: 90, scratches: 40, color: '#e9dfcf', opacity: .25, seed: 7 }, { kind: 'flecks', rect: [0, 0, W, H], color: '#111', n: 300, seed: 8, opacity: .5 }],
  } };
  fs.writeFileSync(path.join(fxd, 'spec.json'), JSON.stringify(spec)); py(['scripts/street/brushfx.py', path.join(fxd, 'spec.json'), fxd]);
  const fx = (n) => img(path.join(fxd, n + '.png'), `left:0;top:0;width:${W}px;height:${H}px`);
  // 제목: 인물 머리 뒤로(원근감) — GROUND 크림 + 주황 테두리, ZERO 주황 + 검정 테두리, 가운데 //
  const tdir = path.join(OUT, 'title'); fs.mkdirSync(tdir, { recursive: true });
  // 13: 굵게(.31) + 두꺼운 입체 옆면(shdy .17) + 맨 바깥 검정 + 빛 받는 선·그늘(운영자: 원본은 선도 두께도 훨씬 두껍다)
  // 3차: 글자마다 따로 그려 크기·높이·겹침 순서를 다르게 쌓는다(원본: G 뒤에 R이 끼고, O는 R 위에 올라타 R·U 사이에 낑김, Z가 E를, E가 R을 가림)
  const L = (key, f, wd, cream, sd) => { const out = path.join(tdir, f); py(['scripts/street/brushtitle.py', '--text', 'X', '--glyph', key, '--width', String(wd), '--sy', '1.2', '--weight', key === 'G_gz' ? '.36' : '.4', '--jitter', '0', '--flat', '--track', '1',
    ...(cream ? ['--fill', '#f2dcbd', '--ring', C.orange, '--ringw', '.05', '--shcolor', '#a8300c', '--sideline', '#4a1606', '--hilite', '#fffaf0', '--innerline', '#1a120e']
      : ['--fill', C.orange, '--ring', C.ink, '--ringw', '.03', '--shcolor', '#5e1a06', '--sideline', '#2a0c04', '--hilite', '#ffc79e', '--innerline', '#3a0d02']),
    '--shdx', '-.07', '--shdy', '.14', '--depth', '10', '--outer', C.ink, '--outerw', '.03', '--shade', '.32', '--seed', String(sd), '--out', out]); return out; };
  // [글자, 높이, 위아래 어긋남, 겹침 순서(클수록 위), 앞 글자와 겹치는 비율] — 그림 크기를 재서 차례로 붙이고 단어 폭에 맞춰 줄임
  const GR = [['G_gz', 1.36, 18, 9, 0], ['R_gz', 1.0, 8, 6, .2], ['O_gz', .9, -18, 8, .24], ['U_gz', .96, -6, 5, .18], ['N_gz', .98, -12, 4, .14], ['D_gz', .96, -20, 5, .14]];
  const ZE = [['Z_gz', 1.12, 14, 9, 0], ['E_gz', 1.0, 4, 7, .4], ['R2_gz', 1.04, 6, 5, .34], ['O2_gz', 1.14, -14, 6, .3]];
  const SX = .8; // 글자 폭을 좁혀 빽빽하게(원본은 길쭉하고 무거운 글자)
  const word = (list, cream, x0, x1, ybase, hbase, sd) => {
    const files = list.map(([k], i) => L(k, `${k}.png`, 420, cream, sd + i));
    const sz = JSON.parse(execFileSync('python3', ['-c', `import json,sys\nfrom PIL import Image\nprint(json.dumps([Image.open(f).size for f in sys.argv[1:]]))`, ...files]).toString());
    let x = 0; const pos = list.map(([k, hm, dy, zi, ov], i) => { const h = hbase * hm, w = h * sz[i][0] / sz[i][1] * SX; if (i) x -= w * ov; const p = { x, w, h, dy, zi, f: files[i] }; x += w; return p; });
    const k = (x1 - x0) / x;
    return pos.map((p) => `<img class="ab" alt="" src="${rel(p.f)}" style="left:${(x0 + p.x * k).toFixed(0)}px;top:${(ybase - p.h * k / 2 + p.dy - (x0 + p.x * k - x0) * .07).toFixed(0)}px;width:${(p.w * k / SX).toFixed(0)}px;height:${(p.h * k).toFixed(0)}px;transform:scaleX(${SX}) skewX(-6deg);transform-origin:0 50%;z-index:${p.zi}">`).join('');
  };
  const GRH = '', ZEH = ''; // 3차 손 정의 글자 배치는 4차에서 맵핑으로 대체(word() 함수는 응용 디자인용으로 남김)
  // 4차: 제목은 원본 글자를 재서 딴 모양(학습용 맵핑, workspace/street/study/pin2)을 우리 방식으로 다시 그림 — 크기·겹침·각이 원본과 같게
  const MS = path.join(ROOT, 'workspace/street/study/pin2'); const MT = path.join(OUT, 'mapped-title.png');
  py(['scripts/street/mappedtitle.py', '--masks', path.join(MS, 'masks.npz'), '--spec', path.join(MS, 'spec.json'), '--out', MT, '--report', path.join(MS, 'angles.json')]);
  const mapped = img(MT, `left:0;top:60px;width:${W}px`);
  // 6차: 글자 위 잔점 없애기 — 긁힘·잔점 층에서 제목 자리를 지우고, 마감(texturize)에도 제목 자리를 지킬 곳으로
  py(['-c', `import cv2,numpy as np,sys\ng=cv2.imread(sys.argv[1],cv2.IMREAD_UNCHANGED); t=cv2.imread(sys.argv[2],cv2.IMREAD_UNCHANGED)[...,3]\nm=np.zeros(g.shape[:2],np.uint8); m[60:60+t.shape[0],:t.shape[1]]=t\nm=cv2.dilate(m,np.ones((7,7),np.uint8)); g[...,3]=(g[...,3].astype(np.float32)*(1-m/255.)).astype(np.uint8); cv2.imwrite(sys.argv[1],g)\nprot=np.zeros(g.shape[:2],np.uint8); prot[:]=m; cv2.imwrite(sys.argv[3],prot)`, path.join(fxd, 'grunge.png'), MT, path.join(OUT, 'title-protect.png')]);
  // 5차: G 아래 물감 방울 — 밑줄에서 내려와 아래로 갈수록 불룩해지는 눈물 모양 한 덩어리(검정 테두리 + 안쪽 흰 반짝임), 옆에 가는 검은 흐름 하나
  const dripSvg = `<path d="M70 388 C 71 414, 66 428, 65 446 A 17 17 0 0 0 99 447 C 98 428, 93 414, 93 388 Z" fill="${C.orange}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>`
    + `<path d="M74 404 C 73 420, 72 432, 72 440" stroke="#ffb48a" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/><ellipse cx="78" cy="448" rx="3.5" ry="7" fill="#fff4ea" transform="rotate(12 78 448)"/>`
    + `<path d="M167 402 C 168 425, 168 440, 170 458 C 172 440, 172 425, 175 402 Z" fill="${C.ink}"/>`;
  const titleHTML = `<div class="ab" style="left:0;top:0;width:${W}px;height:${H}px">${fx('slash')}${GRH}${ZEH}</div>`;
  const tt = (src, cx, cy, wd, rot) => img(src, `left:${cx}px;top:${cy}px;width:${wd}px;transform:translate(-50%,-50%) rotate(${rot}deg)`);
  const slashOld = `<g transform="translate(572 250) skewX(-22)"><rect x="-26" y="-90" width="18" height="170" fill="${C.orange}" stroke="${C.ink}" stroke-width="8"/><rect x="8" y="-90" width="18" height="170" fill="${C.orange}" stroke="${C.ink}" stroke-width="8"/></g>`;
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
    + T(`left:36px;top:850px;color:${C.cream};font:400 32px/1.1 ${EN}`, 'LIMITED<br>EDITION – 01')
    + T(`left:60px;top:1395px;transform:rotate(-3deg);color:${C.cream};font:400 64px ${EN};white-space:nowrap`, "Let's design your next poster");
  let deco = `<g stroke="${C.cream}" stroke-width="2.5" fill="none" opacity=".9"><circle cx="90" cy="1030" r="22"/><circle cx="90" cy="1030" r="6"/><path d="M58 1030 h64 M90 998 v64"/></g>` + `<g transform="translate(48 940) skewX(-30)">${Array.from({ length: 7 }, (_, i) => `<rect x="${i * 24}" y="0" width="12" height="22" fill="${C.orange}"/>`).join("")}</g>`;
  for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) deco += `<rect x="${955 + j * 22}" y="${880 + i * 22}" width="22" height="22" fill="${C.cream}"/>`;
  deco += `<path d="M50 640 q40 30 90 40" stroke="${C.cream}" stroke-width="4" fill="none"/><path d="M130 670 l12 12 l-16 6" stroke="${C.cream}" stroke-width="4" fill="none"/>`;
  // 낡은 종이 가장자리(어두운 테두리)
  const edge = `<svg class="ab" width="${W}" height="${H}" style="left:0;top:0;pointer-events:none" aria-hidden="true"><defs><radialGradient id="vg" cx=".5" cy=".5" r=".72"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0d0b0a" stop-opacity=".75"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#vg)"/></svg>`;
  return page({ W, H, bg: C.dark, body: photo + svg(1, w) + fx('back') + mapped + svg(5, dripSvg) + head + fx('crown') + fx('front') + svg(4, deco) + info + fx('grunge') + edge });
}

const { srv, base } = await serve(); const b = await openBrowser();
const f = path.join(OUT, 'replica2.html'); fs.writeFileSync(f, build());
const pg = await b.newPage({ viewport: { width: W, height: H } }); await pg.goto(base + rel(f), { waitUntil: 'networkidle' });
await pg.waitForFunction(() => document.body.dataset.ready, null, { timeout: 60000 }); await pg.waitForTimeout(300);
await pg.locator('section.tpl').screenshot({ path: path.join(OUT, 'replica2.png') }); await pg.close(); await b.close(); srv.close();
py(['scripts/street/texturize.py', path.join(OUT, 'replica2.png'), path.join(OUT, 'replica2-tex.png'), '--paper', '.12', '--stamps', '18', '--seed', '22', '--protect', path.join(OUT, 'title-protect.png')]);
console.log('ok');
