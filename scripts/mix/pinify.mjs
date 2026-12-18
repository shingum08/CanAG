// 핀 학습 포스터 마감을 새 시안 위에 얹는다 (AI 0, 12/18 밤 — 운영자: "단조롭고 기존 틀 재활용 느낌 → 핀학습 포스터 디자인 적용").
// 핀1 · 핀2에서 배운 손맛 층(scripts/street): 마른 붓 자국 · 물감 튄 점 · 긁힘 · 바코드(brushfx.py), 던진 물감 · 찢은 종이 · 테이프(parts.mjs),
// 거친 글자 끝(그래피티 제목처럼 윤곽을 살짝 흔듦), 마지막에 종이 · 붓 자국 스캔(texturize.py, CC0).
// 세기: 분위기가 강한 카드(네온 · 힙합 · 그래피티 · 브루탈 · 애시드 · 사이버펑크 · 픽셀 · Y2K)이거나 동적인 주제면 '세게', 결혼 · 감사 · 전시처럼 정적이면 '살짝'.
// 입력: data/mix/run-1218.json + workspace/mix50/html/mNN.html → 결과 workspace/mix50/pin/mNN.png
// 사용: node scripts/mix/pinify.mjs [--only m07]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright-core';
import { rng } from '../../src/mood.mjs';
import { defs, torn, splash } from '../street/parts.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const args = process.argv.slice(2); const ONLY = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;
const RUN = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/mix/run-1218.json'), 'utf8'));
const SRC = path.join(ROOT, 'workspace/mix50/html'), OUT = path.join(ROOT, 'workspace/mix50/pin'); fs.mkdirSync(OUT, { recursive: true });
const FORMAT = { square: [1080, 1080], poster: [1080, 1350], story: [1080, 1920], wide: [1920, 1080], a4: [1240, 1754] };
const LOUD_CAT = /네온|힙합|그래피티|브루탈|애시드|사이버|픽셀|Y2K/; const LOUD_TOPIC = /스포츠|마라톤|운동|게임|공연|콘서트|축제|세일|할인|라이브|먹방|파티|음악|무용|자동차|캠핑/;
const SOFT_TOPIC = /결혼|약혼|감사|은퇴|전시|북토크|명언|돌잔치|베이비|송별|환경|클리닉|세미나/;
const py = (a) => execFileSync('python3', a, { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });

const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome' });
for (const m of RUN) {
  if (ONLY && m.id !== ONLY) continue;
  const [W, H] = FORMAT[m.format]; const r = rng('pin-' + m.id);
  const mood = JSON.parse(fs.readFileSync(path.join(ROOT, 'library/moods', m.mood + '.json'), 'utf8')); const P = mood.palette;
  const loud = (LOUD_CAT.test(m.category) || LOUD_TOPIC.test(m.topic)) && !SOFT_TOPIC.test(m.topic);
  const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.goto('file://' + path.join(SRC, m.id + '.html')); await pg.waitForFunction(() => document.body.dataset.ok, null, { timeout: 15000 }).catch(() => {}); await pg.waitForTimeout(200);
  // 제목 · 사진 · 정보 줄 자리 재기
  const box = await pg.evaluate(() => {
    const bb = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; };
    const t = [...document.querySelectorAll('.ttl')].map((e) => { const rg = document.createRange(); rg.selectNodeContents(e); const r = rg.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }).filter((x) => x[2] > 40)[0];
    const ph = [...document.querySelectorAll('img')].filter((e) => !e.closest('.fill')).map((e) => bb(e.parentElement.parentElement.tagName === 'DIV' ? e.parentElement : e)).filter((x) => x[2] > 120 && x[3] > 120);
    const dark = (() => { const c = getComputedStyle(document.body).backgroundColor.match(/\d+/g).map(Number); return (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) < 110; })();
    return { t, ph, dark };
  });
  const T = box.t || [W * 0.1, H * 0.3, W * 0.8, H * 0.15];
  const A = P.accent, S = P.support || P.accent, K = box.dark ? '#f4efe4' : '#1a1a1a';
  // ① 마른 붓 층(brushfx.py): 제목 뒤 붓 자국, 제목 아래 밑줄, (세게) 튄 점 · 긁힘 · 바코드
  const [tx, ty, tw, th] = T; const yMid = ty + th * 0.55;
  const back = loud
    ? [{ pts: [[tx - 60, yMid + 20], [tx + tw * 0.5, yMid - 10], [tx + tw + 60, yMid + 10]], w: Math.min(th * 0.9, 220), color: A, dry: 0.45, seed: 3, taper: [0.04, 0.1] },
       { kind: 'flecks', rect: [0, Math.max(0, ty - 200), W, th + 400], color: S, n: 140, seed: 4 }]
    : [{ pts: [[tx - 20, yMid + th * 0.18], [tx + tw * 0.55, yMid + th * 0.12], [tx + tw + 30, yMid + th * 0.2]], w: Math.min(th * 0.45, 90), color: A, dry: 0.6, seed: 3, opacity: 0.55, taper: [0.08, 0.2] }];
  const front = loud
    ? [{ pts: [[tx, ty + th + 18], [tx + tw * 0.6, ty + th + 8]], w: 16, color: S === A ? K : S, dry: 0.5, seed: 5 },
       { kind: 'crackle', rect: [W * 0.6, H * 0.75, W * 0.4, H * 0.25], color: K, n: 30, scratches: 14, opacity: 0.45, seed: 6 },
       { kind: 'barcode', rect: [W - 80, H * 0.62, 44, 140], color: K, seed: 7 }]
    : [{ pts: [[tx + tw * 0.05, ty + th + 14], [tx + tw * 0.45, ty + th + 6]], w: 10, color: S === A ? K : S, dry: 0.6, seed: 5, opacity: 0.85 }];
  const fxd = path.join(OUT, 'fx-' + m.id); fs.mkdirSync(fxd, { recursive: true });
  fs.writeFileSync(path.join(fxd, 'spec.json'), JSON.stringify({ size: [W, H], layers: { back, front } }));
  py(['scripts/street/brushfx.py', path.join(fxd, 'spec.json'), fxd]);
  // ② 던진 물감 · 찢은 종이 · 테이프(parts.mjs)
  let svgBack = '';
  if (loud) { svgBack += splash(r, W * (r() < 0.5 ? 0.12 : 0.88), H * (0.15 + r() * 0.2), Math.min(W, H) * 0.09, S, 0.9) + splash(r, W * (0.2 + r() * 0.6), H * 0.9, Math.min(W, H) * 0.06, A, 0.85); }
  if (loud && r() < 0.6) svgBack += torn(r, tx - 40, ty - 24, tw + 80, th + 48, -2 + r() * 4, S, 'opacity=".85"');
  const tapes = box.ph.slice(0, 2).map(([x, y, w, h]) => [[x - 30, y - 16, -12], [x + w - 110, y - 18, 10]].map(([qx, qy, rot]) => `<div style="position:absolute;left:${qx}px;top:${qy}px;width:150px;height:44px;background:rgba(236,226,196,.82);transform:rotate(${rot}deg);box-shadow:0 2px 3px rgba(0,0,0,.25);z-index:5"></div>`).join('')).join('');
  const rel = (f) => 'file://' + path.join(fxd, f);
  await pg.evaluate(({ svgBack, defsSvg, back, front, tapes, W, H, loud }) => {
    const add = (html) => document.body.insertAdjacentHTML('beforeend', html);
    add(`<svg width="0" height="0" style="position:absolute">${defsSvg}<filter id="rough"><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${loud ? 5 : 2.5}"/></filter></svg>`);
    add(`<img src="${back}" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;z-index:3;pointer-events:none">`);
    add(`<svg width="${W}" height="${H}" style="position:absolute;left:0;top:0;z-index:3;pointer-events:none">${svgBack}</svg>`);
    add(`<img src="${front}" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;z-index:5;pointer-events:none">`);
    add(tapes);
    for (const e of document.querySelectorAll('.ttl')) e.style.filter = 'url(#rough)'; // 글자 끝을 손으로 찍은 것처럼
  }, { svgBack, defsSvg: defs(7).replace(/^<defs>|<\/defs>$/g, ''), back: rel('back.png'), front: rel('front.png'), tapes, W, H, loud });
  await pg.waitForTimeout(400);
  const raw = path.join(fxd, 'raw.png'); await pg.screenshot({ path: raw }); await pg.close();
  // ③ 종이 · 붓 자국 스캔 마감
  py(['scripts/street/texturize.py', raw, path.join(OUT, m.id + '.png'), '--paper', loud ? '.4' : '.28', '--stamps', loud ? '60' : '22', '--seed', String(m.no)]);
  console.log(m.id, loud ? '세게' : '살짝', m.layout, m.topic);
}
await b.close();
