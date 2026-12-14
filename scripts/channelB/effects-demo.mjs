// 채널 B 효과 엔진 시험(12/14): 운영자 핀 263장(재질 글자·깊이·왜곡·듀오톤/망점·크롬·찢긴 종이)을 HTML/SVG로 어디까지 낼 수 있나
//   node scripts/channelB/effects-demo.mjs → workspace/fx/demo/*.png
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { openBrowser } from '../../src/browser.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const OUT = path.join(ROOT, 'workspace/fx/demo'); fs.mkdirSync(OUT, { recursive: true });
const U = (p) => pathToFileURL(path.join(ROOT, p)).href;
const W = 1080, H = 1350;
const FONTS = 'https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=Jua&family=Dela+Gothic+One&family=Do+Hyeon&family=Anton&family=Bagel+Fat+One&family=Noto+Sans+KR:wght@400;700;900&family=Great+Vibes&family=Yellowtail&display=swap';

// SVG 필터: 볼록(빛 받는 면), 물결 왜곡, 찢긴 가장자리
const DEFS = `<svg width="0" height="0" style="position:absolute"><defs>
<filter id="bevel" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="7" result="b"/>
 <feSpecularLighting in="b" surfaceScale="7" specularConstant="1.05" specularExponent="18" lighting-color="#fff" result="s"><feDistantLight azimuth="235" elevation="42"/></feSpecularLighting>
 <feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
 <feGaussianBlur in="SourceAlpha" stdDeviation="9" result="b2"/><feOffset in="b2" dx="-6" dy="-8" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="rim"/>
 <feFlood flood-color="#000" flood-opacity=".38"/><feComposite in2="rim" operator="in" result="rimc"/>
 <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="rimc"/><feMergeNode in="s2"/></feMerge></filter>
<filter id="wave" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="turbulence" baseFrequency="0.0035 0.012" numOctaves="2" seed="7" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="90" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="torn"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="3" seed="3" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="16"/></filter>
<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2"/><feColorMatrix type="saturate" values="0"/></filter>
</defs></svg>`;

const page = (bg, body, css = '') => `<!doctype html><html lang="ko"><head><meta charset="utf-8"><link rel="stylesheet" href="${FONTS}"><style>
body{margin:0}section{position:relative;width:${W}px;height:${H}px;overflow:hidden;background:${bg};font-family:'Noto Sans KR';word-break:keep-all}
.c{position:absolute;left:0;right:0;text-align:center;white-space:nowrap}.sm{position:absolute;font-size:26px;font-weight:700;white-space:nowrap}
.grain{position:absolute;inset:0;pointer-events:none;opacity:.16;mix-blend-mode:overlay;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E")}
${css}</style></head><body>${DEFS}<section>${body}<div class="grain"></div></section></body></html>`;

// 1) 재질 글자: 재질 사진으로 글자를 채우고(빛 받는 면 + 그림자) 같은 재질을 흐리게 바탕에
const material = (tex, ko, sub, font, shadow, bgTint) => page('#222', `
  <div style="position:absolute;inset:-40px;background:url('${U(tex)}') center/cover;filter:blur(14px) brightness(.75)"></div>
  <div style="position:absolute;inset:0;background:${bgTint}"></div>
  ${ko.split(' ').map((w, i, a) => `<div class="c" style="top:${(H - a.length * 330) / 2 + i * 330}px;font:400 300px/1 ${font};background:url('${U(tex)}') center/120%;-webkit-background-clip:text;background-clip:text;color:transparent;filter:url(#bevel) drop-shadow(0 10px 0 ${shadow}) drop-shadow(0 28px 34px rgba(0,0,0,.55))">${w}</div>`).join('')}
  <div class="sm" style="left:0;right:0;bottom:70px;text-align:center;color:#fff;letter-spacing:.2em">${sub}</div>`);

// 2) 깊이로 빨려 들어가는 글자(INFINITE DEPTHS): 같은 글자를 작게·흐리게 24겹
const depth = (ko, en, c1, c2, bg) => { const N = 22; let s = '';
  for (let i = N; i >= 0; i--) { const k = 1 - i * .028, col = i ? `color-mix(in srgb, ${c2} ${Math.round(i / N * 100)}%, ${c1})` : c1;
    s += `<div class="c" ${i ? 'aria-hidden="true"' : ''} style="top:${H * .3}px;transform:translateY(${i * 9}px) scale(${k});transform-origin:50% 0;font:400 270px/1 'Black Han Sans';color:${col};${i ? `filter:blur(${(i * .25).toFixed(1)}px);opacity:${(1 - i / N * .55).toFixed(2)}` : ''}">${ko}</div>`; }
  return page(bg, s + `<div class="sm" style="left:70px;top:70px;color:${c1};font:400 40px 'Anton';letter-spacing:.06em">${en}</div><div class="sm" style="right:70px;bottom:70px;color:${c1}">12.20 SAT · 성수</div>`); };

// 3) 물결 왜곡(TAKE YOUR TIME·NO FIXED FORM)
const wave = (ko, en, ink, bg) => page(bg, `
  <div style="position:absolute;left:40px;right:40px;top:120px;filter:url(#wave)">${ko.split(' ').map((w) => `<div style="font:400 250px/.95 'Black Han Sans';color:${ink};text-align:center;white-space:nowrap">${w}</div>`).join('')}</div>
  <div class="sm" style="left:70px;bottom:80px;color:${ink};font:400 64px 'Anton'">${en}</div><div class="sm" style="right:70px;bottom:95px;color:${ink}">2027.03.14</div>`);

// 4) 듀오톤 사진 + 거대 글자(CHUZHOE 시리즈)
const duo = (img, ko, en, ink, acc) => page('#111', `
  <div style="position:absolute;inset:0;background:url('${U(img)}') center/cover"></div>
  <div class="c" style="top:40px;font:400 330px/.9 'Anton';color:${acc};mix-blend-mode:screen;letter-spacing:-.02em">${en.split(' ')[0]}</div>
  <div class="sm" style="left:60px;bottom:200px;font:400 120px/1 'Black Han Sans';color:${ink}">${ko}</div>
  <div class="sm" style="left:64px;bottom:120px;color:${ink};letter-spacing:.15em">LIVE · 11.21 FRI · 을지로</div>`);

// 5) 망점 팝아트 + 비스듬한 굵은 글자(AFTER SIGNAL·COLOR RIOT)
const halftone = (img, ko, en, ink, acc, paper) => page(paper, `
  <div style="position:absolute;inset:0;background:url('${U(img)}') center/cover"></div>
  <div class="c" style="top:${H * .58}px;transform:rotate(-8deg);font:400 210px/.92 'Dela Gothic One';color:${acc};-webkit-text-stroke:10px ${ink};paint-order:stroke fill;text-shadow:12px 12px 0 ${ink}">${ko.replace(' ', '<br>')}</div>
  <div class="sm" style="left:60px;top:60px;background:${ink};color:${paper};padding:10px 18px">${en}</div>`);

// 6) 크롬(Y2K)
const chrome = (en, ko) => page('radial-gradient(circle at 50% 40%, #2b2f6b, #07071a 70%)', `
  ${en.split(' ').map((w, i) => `<div class="c" style="top:${300 + i * 300}px;font:400 290px/1 'Bagel Fat One';background:linear-gradient(180deg,#fff 0%,#c9d3e6 28%,#3a4057 47%,#f4f7ff 53%,#8d97b3 72%,#fff 100%);-webkit-background-clip:text;color:transparent;filter:url(#bevel) drop-shadow(0 0 24px rgba(160,180,255,.45))">${w}</div>`).join('')}
  <div class="sm" style="left:0;right:0;bottom:90px;text-align:center;color:#cfd7ff;letter-spacing:.3em">${ko}</div>`);

// 7) 찢긴 종이 콜라주(BE YOUR OWN HYPE)
const torn = (ws, cols, ink) => page('#151515', ws.map((w, i) => `<div style="position:absolute;left:${30 + (i % 2) * 40}px;right:${40 - (i % 2) * 20}px;top:${120 + i * 290}px;height:270px;background:${cols[i % cols.length]};filter:url(#torn);transform:rotate(${(i % 2 ? 1.6 : -1.4)}deg)"></div>
  <div class="c" style="top:${140 + i * 290}px;font:400 240px/1 'Anton';color:${ink};transform:rotate(${(i % 2 ? 1.6 : -1.4)}deg)">${w}</div>`).join('') + `<div style="position:absolute;left:120px;top:96px;width:180px;height:56px;background:rgba(240,230,200,.75);transform:rotate(-12deg)"></div><div style="position:absolute;right:100px;top:${120 + 2 * 290}px;width:160px;height:52px;background:rgba(240,230,200,.75);transform:rotate(9deg)"></div>`);

const T = 'workspace/photos';
const demos = {
  'ice': material(`${T}/tex-ice/04-pb_2054297.jpg`, '얼음 축제', 'SNOW FESTIVAL · 1.10 — 2.01 · 대관령', "'Black Han Sans'", '#5d7f99', 'rgba(20,40,70,.35)'),
  'gold': material(`${T}/tex-gold/03-pb_186961.jpg`, '새해 복', 'HAPPY NEW YEAR 2027', "'Black Han Sans'", '#6b4a12', 'rgba(40,10,10,.45)'),
  'velvet': material(`${T}/tex-velvet/01-pb_1747658.jpg`, '와인 나잇', 'WINE NIGHT · 성수', "'Jua'", '#3a0610', 'rgba(30,0,10,.35)'),
  'knit': material(`${T}/tex-knit/01-pb_199564.jpg`, '뜨개 모임', 'KNIT CLUB · 매주 화요일', "'Jua'", '#4a3520', 'rgba(60,40,20,.25)'),
  'marble': material(`${T}/tex-marble/01-pb_1006628.jpg`, '먹의 숨결', 'CALLIGRAPHY · 인사동', "'Black Han Sans'", '#777', 'rgba(255,255,255,.15)'),
  'depth': depth('깊은 밤', 'DEEP NIGHT', '#111', '#c9d4ff', '#eef0f7'),
  'wave': wave('느리게 걷기', 'SLOW WALK', '#e8452c', '#f1e7d6'),
  'duo': duo('workspace/fx/run_duo.jpg', '시티 런', 'CITY RUN', '#fff', '#ff4fa3'),
  'half': halftone('workspace/fx/busk_half.jpg', '한강 버스킹', 'STREET LIVE', '#1f2bd1', '#ffd23f', '#f5e9d6'),
  'chrome': chrome('NEW APP', '가계부 앱 출시 · 4월 1일'),
  'torn': torn(['소리', '질러', '페스티벌'], ['#ff3d7f', '#d4ff3c', '#3d7bff'], '#111'),
};
const b = await openBrowser();
for (const [k, html] of Object.entries(demos)) {
  const f = path.join(OUT, k + '.html'); fs.writeFileSync(f, html);
  const p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto(pathToFileURL(f).href, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(OUT, k + '.png') }); await p.close();
}
await b.close(); console.log(Object.keys(demos).join(' '));
