// 채널 B(12/14): 레퍼런스 없이 '구성법'으로 처음부터 만드는 디자인 창고.
// 운영자 핀터레스트 31장에서 뽑은 10가지 방식(docs/핀-뜯어보기.md)을 구성법 8개로 코드에 적었다.
// 채널 A(scripts/templates/generate10.mjs, 레퍼런스 변형)와 따로 돌고, 결과 형식(manifest)은 같아서 나중에 합칠 수 있다.
//   node scripts/channelB/compose.mjs --per 2 --seed b1 --prefix b --out workspace/chB-v1 [--only id,id] [--recipes mega,mix]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { openBrowser } from '../../src/browser.mjs';
import { checkFile } from '../qa/check.mjs';
import { rng } from '../../src/mood.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const a = Object.fromEntries(process.argv.slice(2).reduce((m, v, i, arr) => (v.startsWith('--') && m.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]), m), []));
const OUT = path.resolve(ROOT, a.out || 'workspace/chB-v1'); const PFX = a.prefix || 'b'; const PER = +(a.per || 2);
for (const d of ['html', 'png', 'qa']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const r = rng(a.seed || 'b1'); const pick = (x) => x[Math.floor(r() * x.length)]; const shuffle = (x) => { x = [...x]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

const themes = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/templates/themes100.json'), 'utf8')).themes;
const CON = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/templates/concepts100.json'), 'utf8')).themes;
const pool = JSON.parse(fs.readFileSync(path.join(ROOT, 'workspace/templates-pool.json'), 'utf8'));

// ---- 색: 주제 핵심 색에서 바탕·글자·강조 3개만 (핀 원리 4: 색은 2~3개) ----
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lum = (h) => { const [R, G, B] = hx(h); return (.299 * R + .587 * G + .114 * B) / 255; };
const sat = (h) => { const c = hx(h); const mx = Math.max(...c), mn = Math.min(...c); return mx ? (mx - mn) / mx : 0; };
const rl = (h) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; const [R, G, B] = hx(h); return .2126 * f(R) + .7152 * f(G) + .0722 * f(B); };
const cr = (a2, b2) => { const x = rl(a2), y = rl(b2); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const hsv = (h) => { const [R, G, B] = hx(h).map((v) => v / 255); const mx = Math.max(R, G, B), mn = Math.min(R, G, B), d = mx - mn; let hh = 0; if (d) hh = (mx === R ? ((G - B) / d) % 6 : mx === G ? (B - R) / d + 2 : (R - G) / d + 4) * 60; return [(hh + 360) % 360, mx ? d / mx : 0, mx]; };
function palette(cc) { for (let k = 0; k < 12; k++) { const p = palette1(cc); if (p.ok) return p; } return palette1(cc, true); }
function palette1(cc, force) {
  const cols = cc.colors; const dark = cc.dark, light = cc.light;
  const mids = cols.filter((c) => lum(c) > .3 && lum(c) < .8 && sat(c) > .35);
  const opts = [];
  if (cc.bg !== 'light') opts.push({ bg: dark, ink: light, acc: cols.find((c) => sat(c) > .4 && lum(c) > .35) || cols[0] });
  if (cc.bg !== 'dark') opts.push({ bg: light, ink: dark, acc: cols.find((c) => sat(c) > .4) || cols[0] });
  for (const m of mids) if (cc.bg !== 'dark') opts.push({ bg: m, ink: lum(m) > .55 ? dark : light, acc: lum(m) > .55 ? dark : light }); // 색 바탕 + 한 색 글자(578 BORING·582 DALSTON)
  const p = pick(opts);
  // 운영자 규칙: 검정 글자는 어두운·빨강·파랑 바탕에서 안 된다 → 바탕이 어둡거나 빨강·파랑이면 글자는 밝게
  const [hh, ss] = hsv(p.bg); const redBlue = ss > .45 && (hh >= 340 || hh <= 15 || (hh >= 200 && hh <= 265));
  if (lum(p.bg) < .5 || redBlue) p.ink = light;
  // 대비 보장: 글자 4.5:1, 강조 3:1 — 안 되면 흰색/짙은 색, 강조는 글자색으로
  for (const c of [p.ink, light, dark, '#ffffff', '#111111']) if (cr(c, p.bg) >= 4.5 && !(redBlue && lum(c) < .3)) { p.ink = c; break; }
  if (cr(p.acc, p.bg) < 3 || (redBlue && lum(p.acc) < .3)) p.acc = p.ink;
  p.ok = cr(p.ink, p.bg) >= 4.5 && !(redBlue && lum(p.ink) < .3); return p;
}

// ---- 글꼴 (모두 OFL 원문 확인, data/templates/fonts.json) ----
const F = {
  koHeavy: ["'Black Han Sans'", "'Dela Gothic One'", "'Do Hyeon'"], koSerif: ["'Noto Serif KR'", "'Song Myung'", "'Gowun Batang'"], koHand: ["'Nanum Pen Script'", "'Gaegu'", "'Gamja Flower'"],
  enCond: ["'Anton'", "'Bebas Neue'", "'League Gothic'", "'Antonio'", "'Big Shoulders Display'"], enSerif: ["'DM Serif Display'", "'Gloock'", "'Fraunces'", "'Abril Fatface'", "'Playfair Display'"], enThin: ["'Italiana'", "'Instrument Serif'"],
  enScript: ["'Great Vibes'", "'Allura'", "'Dancing Script'", "'Sacramento'", "'Yellowtail'", "'Kaushan Script'"], enWide: ["'Unbounded'", "'Bricolage Grotesque'"],
};
const FONT_LINK = 'https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=Dela+Gothic+One&family=Do+Hyeon&family=Noto+Serif+KR:wght@400;900&family=Song+Myung&family=Gowun+Batang:wght@700&family=Nanum+Pen+Script&family=Gaegu:wght@700&family=Gamja+Flower&family=Noto+Sans+KR:wght@400;700&family=Anton&family=Bebas+Neue&family=League+Gothic&family=Antonio:wght@700&family=Big+Shoulders+Display:wght@900&family=DM+Serif+Display&family=Gloock&family=Fraunces:wght@700&family=Abril+Fatface&family=Playfair+Display:ital,wght@0,700;1,400&family=Italiana&family=Instrument+Serif:ital@0;1&family=Great+Vibes&family=Allura&family=Dancing+Script:wght@600&family=Sacramento&family=Yellowtail&family=Kaushan+Script&family=Unbounded:wght@800&family=Bricolage+Grotesque:wght@800&display=swap';
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
const words = (s) => String(s).split(' ').filter(Boolean);
const titleCase = (s) => s.split(' ').map((w) => (/^[A-Z0-9]{2,3}$/.test(w) ? w : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())).join(' '); // BBQ·AI 같은 약어는 그대로

// 종이 질감(핀 원리 10) — 밝은 바탕에서만, 아주 옅게
const GRAIN = `<div aria-hidden="true" style="position:absolute;inset:0;pointer-events:none;opacity:.13;mix-blend-mode:multiply;background-image:url(&quot;data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E&quot;)"></div>`;
const info = (t) => [t.date, t.place, t.price, t.extra].filter(Boolean);
const small = (txt, css) => `<div class="sm" style="${css}">${esc(txt)}</div>`;

// ---- 구성법 8개 ----
const R = {
  // 1) 꽉 채우기(579 KASSEL·578 BORING·583 KNOB): 한글 제목을 줄마다 폭에 맞추고 세로로도 늘려 판을 채움, 작은 정보는 네 귀퉁이
  mega(t, p, W, H) {
    const ws = words(t.ko); const font = pick(F.koHeavy); const m = W * .05;
    const lines = ws.map((w) => `<div class="ln"><span class="fit" style="font-family:${font}">${esc(w)}</span></div>`).join('');
    const inf = info(t);
    return { css: `.box{position:absolute;left:${m}px;right:${m}px;top:${H * .1}px;height:${H * .72}px;color:${p.ink}}`, body: `
      <div class="box" data-fill="1">${lines}</div>
      ${small(t.en, `left:${m}px;top:${m}px;color:${p.acc};font-family:${pick(F.enCond)};font-size:${W * .045}px;letter-spacing:.04em`)}
      ${small(inf[0] || '', `right:${m}px;top:${m}px;text-align:right;color:${p.ink}`)}
      ${small(inf[1] || '', `left:${m}px;bottom:${m}px;color:${p.ink}`)}
      ${small(inf[2] || t.sub, `right:${m}px;bottom:${m}px;text-align:right;color:${p.acc};font-weight:700`)}` };
  },
  // 2) 글꼴 섞어 쌓기(521 Font Pairing·514 Club RENDEZ): 영문 제목 단어마다 다른 글꼴, 모두 같은 폭
  mix(t, p, W, H) {
    const ws = words(titleCase(t.en)); if (ws.length < 2) return null;
    const fonts = shuffle([pick(F.enSerif), pick(F.enCond), pick(F.enScript)]); const m = W * .12;
    const lines = ws.slice(0, 3).map((w, i) => `<div class="ln"><span class="fit" style="font-family:${fonts[i % 3]};${/Anton|Bebas|League|Antonio|Big/.test(fonts[i % 3]) ? 'text-transform:uppercase;' : ''}">${esc(i === 2 && ws.length > 3 ? ws.slice(2).join(' ') : w)}</span></div>`).join('');
    return { css: `.box{position:absolute;left:${m}px;right:${m}px;top:${H * .2}px;color:${p.ink};text-align:center}`, body: `
      ${small(t.sub, `left:${m}px;right:${m}px;top:${H * .1}px;text-align:center;letter-spacing:.12em;color:${p.ink}`)}
      <div class="box" data-maxh="${H * .44}">${lines}</div>
      <div class="sm ko" style="left:${m}px;right:${m}px;top:${H * .68}px;text-align:center;font-family:${pick(F.koSerif)};font-weight:900;font-size:${W * .06}px;color:${p.acc}">${esc(t.ko)}</div>
      <div class="sm" style="left:${m}px;right:${m}px;bottom:${H * .08}px;text-align:center;border-top:2px dashed ${p.ink};padding-top:${W * .02}px;color:${p.ink}">${esc(info(t).slice(0, 2).join('  ·  '))}</div>` };
  },
  // 3) 귀퉁이 단어 + 가운데 사진(565 THIS MUST BE THE PLACE)
  corners(t, p, W, H, ph) {
    if (!ph) return null; let ws = words(t.ko); if (ws.length < 2) ws = words(t.en); if (ws.length < 2) return null;
    if (ws.length > 4) ws = [ws.slice(0, 2).join(' '), ...ws.slice(2, 4), ws.slice(4).join(' ')];
    const font = pick(F.koHeavy); const m = W * .045, cw = (W - 2 * m) * .46, ch = H * .2;
    const pos = ws.length === 2 ? [[m, m, 'left'], [W - m - cw, H - m - ch, 'right']] : ws.length === 3 ? [[m, m, 'left'], [W - m - cw, m, 'right'], [m, H - m - ch, 'left']] : [[m, m, 'left'], [W - m - cw, m, 'right'], [m, H - m - ch, 'left'], [W - m - cw, H - m - ch, 'right']];
    const wd = ws.map((w, i) => `<div class="cw" data-fillone="1" style="left:${pos[i][0]}px;top:${pos[i][1]}px;width:${cw}px;height:${ch}px;text-align:${pos[i][2]};color:${p.ink}"><span class="fit" style="font-family:${font}">${esc(w)}</span></div>`).join('');
    return { css: '', body: `${wd}
      <div class="ph" style="left:${m}px;top:${H * .29}px;width:${W * .62}px;height:${H * .42}px;background-image:url('${ph[0]}')"></div>
      ${small(t.desc, `left:${W * .7}px;top:${H * .3}px;width:${W * .25}px;color:${p.ink};text-align:left;white-space:normal`)}
      ${small(info(t).slice(0, 3).join('\n'), `left:${W * .7}px;top:${H * .58}px;width:${W * .25}px;white-space:pre-line;overflow-wrap:normal;color:${p.acc};font-weight:700`)}` };
  },
  // 4) 사진 위 세운 글자(563 RAD HABITS): 사진 가득 + 테두리, 제목을 90° 세워 한쪽에
  vertical(t, p, W, H, ph) {
    if (!ph) return null; const b = W * .035; const font = pick(F.koHeavy); const sw = W * .26, len = H - 2 * b; const cx = W - b - sw / 2, cy = H / 2;
    return { css: `.vt{position:absolute;left:${cx - len / 2}px;top:${cy - sw / 2}px;width:${len}px;height:${sw}px;transform:rotate(90deg);display:flex;align-items:center;justify-content:center;background:${p.bg};color:${p.ink}}`, body: `
      <div class="ph" style="left:${b}px;top:${b}px;right:${b + sw}px;bottom:${b}px;background-image:url('${ph[0]}')"></div>
      <div class="vt" data-fillone="1"><span class="fit" style="font-family:${font}">${esc(t.ko)}</span></div>
      <div class="sm" style="left:${b * 2}px;top:${b * 2}px;background:${p.bg};color:${p.ink};padding:${W * .015}px ${W * .025}px;font-weight:700">${esc(t.en)}</div>
      <div class="sm" style="left:${b * 2}px;bottom:${b * 2}px;background:${p.bg};color:${p.ink};padding:${W * .015}px ${W * .025}px;white-space:pre-line">${esc(info(t).slice(0, 2).join('\n'))}</div>` };
  },
  // 5) 반복(540 New SERVICE TIMES·551 FLOWER): 제목 세 번, 가운데만 꽉 찬 글자 + 양옆 타원 정보
  repeat(t, p, W, H, ph) {
    const font = pick(F.koHeavy); const m = W * .1; const sc = pick(F.enScript);
    const row = (solid, i) => `<div class="ln rep" style="position:relative"><span class="fit" ${solid ? '' : 'aria-hidden="true"'} style="font-family:${font};${solid ? `color:${p.ink}` : `color:transparent;-webkit-text-stroke:2px ${p.ink}`}">${esc(t.ko)}</span>${i === 1 ? '' : ''}</div>`;
    const bgPh = ph && r() < .6;
    return { css: `.box{position:absolute;left:${m}px;right:${m}px;top:${H * .2}px;height:${H * .56}px}`, body: `
      ${bgPh ? `<div class="ph" style="inset:0;background-image:url('${ph[0]}')"></div><div style="position:absolute;inset:0;background:${p.bg};opacity:.55"></div>` : ''}
      <div class="sm" style="left:0;right:0;top:${H * .1}px;text-align:center;font-family:${sc};font-size:${W * .075}px;color:${p.acc}">${esc(titleCase(t.en))}</div>
      <div class="box" data-fill="1">${row(false, 0)}${row(true, 1)}${row(false, 2)}</div>
      <div class="sm" style="left:${m}px;bottom:${H * .09}px;border:2px solid ${p.ink};border-radius:999px;padding:${W * .01}px ${W * .03}px;color:${p.ink};font-weight:700">${esc(t.date)}</div>
      <div class="sm" style="right:${m}px;bottom:${H * .09}px;border:2px solid ${p.ink};border-radius:999px;padding:${W * .01}px ${W * .03}px;color:${p.ink};font-weight:700">${esc(t.place)}</div>` };
  },
  // 6) 줄 사이 사진(570 SILLA PALMA): 큰 세리프 줄을 좌우 번갈아 맞추고 빈칸에 사진
  interleave(t, p, W, H, ph) {
    if (!ph || ph.length < 2) return null; const ws = [...words(t.ko), ...words(t.en).slice(0, 2)].slice(0, 5); if (ws.length < 3) return null;
    const font = pick(F.koSerif); const m = W * .05; const lh = (H * .84) / ws.length;
    const rows = ws.map((w, i) => { const left = i % 2 === 0; const y = H * .08 + i * lh; return `<div class="cw" data-fillone="1" style="${left ? `left:${m}px` : `right:${m}px`};top:${y}px;width:${W * .58}px;height:${lh * .9}px;text-align:${left ? 'left' : 'right'};color:${p.ink}"><span class="fit" style="font-family:${/[가-힣]/.test(w) ? font : pick(F.enSerif)};font-weight:${/Noto/.test(font) ? 900 : 700}">${esc(w)}</span></div>` + (i % 2 === 1 && i < ws.length ? `<div class="ph" style="left:${m}px;top:${y + lh * .08}px;width:${W * .3}px;height:${lh * .8}px;background-image:url('${ph[(i >> 1) % ph.length]}')"></div>` : ''); }).join('');
    return { css: '', body: `${rows}${small(info(t).slice(0, 2).join('  /  '), `right:${m}px;top:${H * .03}px;color:${p.acc}`)}` };
  },
  // 7) 손그림 겹침(582 DALSTON·545 AUTUMN): 꽉 찬 굵은 제목 위로 필기체 영문이 비스듬히 지나가고, 가는 선 낙서
  doodle(t, p, W, H) {
    const ws = words(t.ko); const font = pick(F.koHeavy); const m = W * .06; const sc = pick(F.enScript);
    const lines = ws.map((w) => `<div class="ln"><span class="fit" style="font-family:${font}">${esc(w)}</span></div>`).join('');
    const sq = Array.from({ length: 7 }, () => { const x = r() * W, y = r() * H, s = W * (.05 + r() * .06); return `<path d="M${x} ${y} q${s * .5} ${-s} ${s} 0 t${s} 0" />`; }).join('');
    return { css: `.box{position:absolute;left:${m}px;right:${m}px;top:${H * .14}px;height:${H * .66}px;color:${p.ink}}`, body: `
      <div class="box" data-fill="1">${lines}</div>
      <svg aria-hidden="true" width="${W}" height="${H}" style="position:absolute;inset:0;pointer-events:none" fill="none" stroke="${p.acc}" stroke-width="${W * .006}" stroke-linecap="round">${sq}</svg>
      <div class="sm" style="left:${W * .08}px;right:${W * .08}px;top:${H * .42}px;text-align:center;transform:rotate(-8deg);font-family:${sc};font-size:${W * .13}px;line-height:1;color:${p.acc};mix-blend-mode:normal">${esc(titleCase(t.en))}</div>
      ${small(t.date, `left:${m}px;top:${H * .04}px;color:${p.acc};font-weight:700;border-bottom:3px solid ${p.acc}`)}
      ${small(t.place, `right:${m}px;bottom:${H * .04}px;text-align:right;color:${p.ink}`)}` };
  },
  // 8) 가장자리에서 잘린 거대 글자(518 fonts·552 SUNDAYS): 영문 한 단어를 위·아래 가장자리에 크게(장식), 가운데에 읽는 제목
  cutedge(t, p, W, H, ph) {
    const w0 = words(t.en)[0]; if (!w0 || w0.length > 9) return null; const sf = pick(F.enSerif);
    const big = (top) => `<div aria-hidden="true" style="position:absolute;left:-${W * .04}px;${top ? `top:-${H * .07}px` : `bottom:-${H * .09}px`};white-space:nowrap;font-family:${sf};font-style:italic;font-size:${W * 1.9 / w0.length}px;line-height:1;color:${p.ink}">${esc(w0.toLowerCase())}</div>`;
    return { css: '', body: `
      ${ph ? `<div class="ph" style="left:${W * .18}px;right:${W * .18}px;top:${H * .26}px;bottom:${H * .26}px;background-image:url('${ph[0]}')"></div>` : ''}
      ${big(true)}${big(false)}
      <div style="position:absolute;left:0;right:0;top:${H * .44}px;text-align:center"><span style="display:inline-block;background:${p.bg};padding:${W * .012}px ${W * .03}px;font-family:${pick(F.koHeavy)};font-size:${W * .075}px;line-height:1.1;color:${p.ink};white-space:nowrap">${esc(t.ko)}</span></div>
      ${small(info(t).slice(0, 2).join('  ·  '), `left:0;right:0;top:${H * .76}px;text-align:center;color:${p.ink};font-weight:700`)}` };
  },
};
const RECIPES = (a.recipes ? String(a.recipes).split(',') : Object.keys(R));

// 크기: 줄마다 폭 맞춤(.fit), 상자 높이까지 세로로 늘리기(data-fill), 한 칸 채우기(data-fillone)
const FIT = `(()=>{
  const fitW=(sp,w)=>{if(/Vibes|Allura|Dancing|Sacramento|Yellowtail|Kaushan/.test(sp.style.fontFamily))w*=.86;sp.style.fontSize='100px';sp.style.whiteSpace='nowrap';sp.style.display='inline-block';const nw=sp.offsetWidth||1;sp.style.fontSize=(100*w*.97/nw)+'px';};
  for(const box of document.querySelectorAll('[data-fill]')){const W=box.clientWidth,H=box.clientHeight;const ls=[...box.querySelectorAll('.ln')];
    for(const l of ls){const sp=l.querySelector('.fit');fitW(sp,W);l.style.lineHeight='.92';}
    let tot=ls.reduce((s,l)=>s+l.getBoundingClientRect().height,0);
    if(tot>H){const k=H/tot;for(const l of ls){const sp=l.querySelector('.fit');sp.style.fontSize=(parseFloat(sp.style.fontSize)*k)+'px';}tot=ls.reduce((s,l)=>s+l.getBoundingClientRect().height,0);}
    const k=Math.min(2.2,Math.max(1,H/tot));for(const l of ls){const h=l.getBoundingClientRect().height;l.style.height=(h*k)+'px';const sp=l.querySelector('.fit');sp.style.transformOrigin='left top';sp.style.transform='scaleY('+k.toFixed(3)+')';}
    if(box.dataset.center)box.style.textAlign='center';}
  for(const c of document.querySelectorAll('[data-fillone]')){const sp=c.querySelector('.fit');fitW(sp,c.clientWidth);let g=0;while(sp.offsetHeight>c.clientHeight&&g++<40)sp.style.fontSize=(parseFloat(sp.style.fontSize)*.95)+'px';sp.style.lineHeight='1';}
  for(const box of document.querySelectorAll('.box:not([data-fill])')){const ls=[...box.querySelectorAll('.ln')];for(const l of ls){fitW(l.querySelector('.fit'),box.clientWidth);l.style.lineHeight='1.05';}
    const mh=+box.dataset.maxh||0;const tot=box.getBoundingClientRect().height;if(mh&&tot>mh){const k=mh/tot;for(const l of ls){const sp=l.querySelector('.fit');sp.style.fontSize=(parseFloat(sp.style.fontSize)*k)+'px';}}}
  document.body.dataset.ready='1';
})()`;

function page(t, recipe, p, W, H, body, css, grain) {
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><link rel="stylesheet" href="${FONT_LINK}"><style>
html,body{margin:0;padding:0;background:#fff}
section.tpl{position:relative;width:${W}px;height:${H}px;overflow:hidden;background:${p.bg};font-family:'Noto Sans KR',sans-serif;word-break:keep-all;overflow-wrap:normal}
.sm{position:absolute;font-size:${Math.round(W * .024)}px;line-height:1.35;white-space:nowrap}
.cw{position:absolute;overflow:visible}
.ph{position:absolute;background-size:cover;background-position:center}
.ln{white-space:nowrap}
${css}
</style></head><body><section class="tpl" data-recipe="${recipe}" data-theme="${t.id}">${body}${grain ? GRAIN : ''}</section>
<script>document.fonts.ready.then(()=>{${FIT}})</script></body></html>`;
}

// ---- 후보 만들기 ----
const RUN = a.only ? themes.filter((t) => String(a.only).split(',').includes(t.id)) : themes;
const cands = []; let n = 0;
for (const t of RUN) {
  const cc = CON[t.id]; if (!cc) continue;
  const phs = shuffle((pool[t.id] || []).map((x) => pathToFileURL(path.resolve(ROOT, x.file)).href));
  // 주제 기운에 맞춰: 정적인 주제는 세리프·사진 맞물림, 동적인 주제는 꽉 채우기·반복
  const pref = t.energy === 'static' ? ['interleave', 'mix', 'corners', 'cutedge', 'doodle', 'vertical'] : t.energy === 'dynamic' ? ['mega', 'repeat', 'vertical', 'doodle', 'corners', 'mix'] : ['doodle', 'corners', 'mix', 'mega', 'repeat', 'interleave', 'vertical', 'cutedge'];
  const order = [...new Set([...shuffle(pref.slice(0, 3)), ...shuffle(pref.slice(3)), ...shuffle(Object.keys(R))])].filter((x) => RECIPES.includes(x));
  let made = 0;
  for (const rc of order) {
    if (made >= PER) break;
    const W = 1080, H = rc === 'mix' && r() < .4 ? 1080 : 1350; const p = palette(cc);
    const out = R[rc](t, p, W, H, phs.length ? phs : null); if (!out) continue;
    made++; n++;
    cands.push({ id: PFX + String(n).padStart(3, '0'), theme: t, recipe: rc, W, H, html: page(t, rc, p, W, H, out.body, out.css, lum(p.bg) > .7 && r() < .6), pal: p });
  }
}
console.log('후보', cands.length);

// ---- 그리기·검수 ----
let b = await openBrowser(); let done = 0;
for (const c of cands) {
  if (done && done % 60 === 0) { await b.close().catch(() => {}); b = await openBrowser(); }
  const f = path.join(OUT, 'html', c.id + '.html'); fs.writeFileSync(f, c.html);
  try {
    const pg = await b.newPage({ viewport: { width: c.W, height: c.H } });
    await pg.goto(pathToFileURL(f).href, { waitUntil: 'networkidle' }); await pg.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 20000 });
    const frozen = await pg.evaluate(() => '<!doctype html>' + document.documentElement.outerHTML.replace(/<script>[\s\S]*?<\/script>/g, '').replace('<body', '<body data-ready="1"'));
    await pg.screenshot({ path: path.join(OUT, 'png', c.id + '.png') }); await pg.close();
    fs.writeFileSync(f, frozen.replace('</body>', '<script>document.fonts.ready.then(()=>{document.body.dataset.ready="1"})</script></body>'));
    const q = await checkFile(b, f, { size: [c.W, c.H], outDir: path.join(OUT, 'qa') });
    const errs = q.issues.filter((i) => i.level === 'error');
    c.qa = { pass: !errs.length, errors: errs.length, warns: q.issues.length - errs.length, kinds: [...new Set(errs.map((i) => i.kind))], msgs: errs.slice(0, 3).map((i) => i.msg) };
  } catch (e) { c.qa = { pass: false, errors: 1, warns: 0, kinds: ['그리기 실패: ' + String(e).slice(0, 80)] }; for (const ctx of b.contexts()) await ctx.close().catch(() => {}); }
  if (++done % 25 === 0) console.log('검수', done, '/', cands.length, '통과', cands.filter((x) => x.qa?.pass).length);
}
await b.close();
// 빨간 동그라미(일장기 연상)
{ const ps = cands.filter((c) => c.qa?.pass).map((c) => path.join(OUT, 'png', c.id + '.png'));
  for (let i = 0; i < ps.length; i += 200) { const res = spawnSync('python3', [path.join(ROOT, 'scripts/qa/redcircle.py'), ...ps.slice(i, i + 200)], { encoding: 'utf8', maxBuffer: 1 << 26 }); const rc = res.status ? {} : JSON.parse(res.stdout);
    for (const c of cands) if (rc[path.join(OUT, 'png', c.id + '.png')] > 0) { c.qa.pass = false; c.qa.kinds.push('빨간 동그라미(일장기 연상)'); } } }

const kept = cands.filter((c) => c.qa.pass);
const items = kept.map((c) => ({ id: c.id, channel: 'B', theme: c.theme.id, themeName: c.theme.ko, comp: 'B-' + c.recipe, compName: `채널 B · 구성법 ${c.recipe}`, recipe: c.recipe, transforms: ['구성법:' + c.recipe], concept: CON[c.theme.id]?.key, size: `${c.W}x${c.H}`, category: '채널 B', fonts: {}, palette: c.pal, qa: c.qa }));
fs.writeFileSync(path.join(OUT, 'all.json'), JSON.stringify(cands.map(({ html, ...x }) => ({ ...x, theme: x.theme.id })), null, 1));
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify({ version: 'B1', made: new Date().toISOString(), note: '채널 B: 레퍼런스 없이 구성법(핀 31장에서 뽑음)으로 만든 템플릿', candidates: cands.length, items }, null, 1));
const why = {}; for (const c of cands) if (!c.qa.pass) for (const k of c.qa.kinds) why[k] = (why[k] || 0) + 1;
const byR = {}; for (const c of cands) { byR[c.recipe] ||= [0, 0]; byR[c.recipe][0]++; if (c.qa.pass) byR[c.recipe][1]++; }
console.log('끝: 후보', cands.length, '통과', kept.length, JSON.stringify(byR), JSON.stringify(why));
