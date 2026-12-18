// 콘셉트 c03 — 브랜드(CI) 가이드라인 구조 10가지. 로고는 가상 브랜드를 코드로 그린다(원본 로고 쓰지 않음).
// 틀: 흰 바탕 위 큰 둥근 판, 왼쪽(또는 위) 옅은 본색 판에 "코드(BS 01) + 큰 영문 제목 + 한글 부제 + 설명", 아래 쪽 꼬리말.
import { fontFaces, esc, icon, photo } from './ptkit.mjs';

export function mark(t, size = 120, color) { // 브랜드 상징: t.symbol 종류별로 직접 그림
  const c = color || t.main, s = size;
  const P = {
    loaf: `<ellipse cx="60" cy="66" rx="50" ry="34" fill="${c}"/><path d="M34,58 Q44,48 52,60 M54,52 Q64,42 72,56 M74,50 Q84,42 90,54" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    sun: `<path d="M14,78 A46,46 0 0 1 106,78 Z" fill="${c}"/><rect x="8" y="86" width="104" height="8" rx="4" fill="${c}"/><rect x="24" y="100" width="72" height="8" rx="4" fill="${c}"/>`,
    wave: `<circle cx="60" cy="60" r="48" fill="${c}"/><path d="M16,66 Q30,50 44,64 T72,64 T104,60" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M22,84 Q36,72 50,84 T78,84 T100,80" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>`,
  };
  return `<svg viewBox="0 0 120 120" width="${s}" height="${s}">${P[t.symbol]}</svg>`;
}
export function logo(t, h = 70, color, word, dir = 'h') {
  const c = color || t.main, wc = word || c;
  const w = `<span style="font:${t.wordWeight || 700} ${h * .62}px '${t.latin}';color:${wc};letter-spacing:.02em;white-space:nowrap">${esc(t.brand)}</span>`;
  return dir === 'v' ? `<div style="display:inline-flex;flex-direction:column;align-items:center;gap:${h * .12}px">${mark(t, h * 1.3, c)}${w}</div>` : `<div style="display:inline-flex;align-items:center;gap:${h * .22}px">${mark(t, h, c)}${w}</div>`;
}
const foot = (t, p) => `<div class="ft"><span><b>${esc(t.brandKo)}</b> CI 디자인 가이드라인</span><span>${esc(p.foot || '')}<i></i>${esc(p.pageNo || '')}</span></div>`;
const side = (t, p, w = 640) => `<div class="pn" style="width:${w}px"><p class="code">${esc(p.code)}</p><h2 class="big">${esc(p.title)}</h2><p class="ko">${esc(p.ko)}</p><p class="tx" style="margin-top:60px">${esc(p.text || '')}</p></div>`;
const lab = (s) => `<p class="lab">▶ ${esc(s)}</p>`;

const PAGES = {
  cover: (t, p) => `<div class="grad"><div class="hatch"></div><div style="position:absolute;left:120px;top:250px"><h1 class="cv"><b>${esc(p.l1)}</b><br>${esc(p.l2)}</h1><p class="cvk">${esc(p.ko)}</p></div>
    <div style="position:absolute;right:110px;bottom:90px;text-align:right">${logo(t, 70, '#fff', '#fff')}<p style="font:400 22px '${t.body}';margin-top:10px;opacity:.85">${esc(t.url)}</p></div></div>`,
  contents: (t, p) => `<div class="card"><div class="pn" style="width:640px;background:${t.main};overflow:hidden"><h2 style="font:700 54px '${t.latin}';color:#fff">Contents</h2><div style="position:absolute;left:-60px;bottom:-80px;opacity:.9">${mark(t, 620, t.tint)}</div></div>
    <div style="position:absolute;right:90px;top:70px">${logo(t, 46)}</div><div style="position:absolute;left:820px;top:330px;display:grid;grid-template-columns:480px 480px;gap:90px 60px">${p.items.map((x) => `<div>${`<p class="st">▶ ${esc(x[0])}</p>`}${x[1].map((y) => `<p class="tx" style="font-size:25px;margin-top:6px">${esc(y)}</p>`).join('')}</div>`).join('')}</div>${foot(t, p)}</div>`,
  intro: (t, p) => `<div class="card" style="background:none;box-shadow:none;border:0"><div class="top"><h2 style="font:300 96px '${t.latin}';color:${t.main2};line-height:1.05;width:640px">${esc(p.big).replace(/\n/g, '<br>')}</h2><div style="border-left:3px solid rgba(255,255,255,.35);padding-left:50px"><p style="font:700 36px '${t.head}';color:#fff">${esc(p.head)}</p><p class="tx" style="color:#e8e8f0;margin-top:12px">${esc(p.text)}</p></div></div>
    <div style="position:absolute;left:40px;right:40px;top:440px;bottom:70px;display:flex;gap:30px">${photo(p.photo, 520, 570, 'border-radius:30px;flex:none')}${p.cards.map((c) => `<div class="vm">${icon(t, c.icon, 80, t.d0)}<p style="font:600 76px '${t.latin}';color:${t.d0};margin-top:10px">${esc(c.en)}</p><p style="font:700 30px '${t.head}';color:${t.main}">${esc(c.ko)}</p><p class="tx" style="margin-top:30px;text-align:center">${esc(c.text)}</p></div>`).join('')}</div>${p.credit ? `<p class="cr">${esc(p.credit)}</p>` : ''}${foot(t, p)}</div>`,
  signature: (t, p) => `<div class="card">${side(t, p)}<div style="position:absolute;left:800px;top:90px">${lab('가로 조합')}<div class="clear" style="margin-top:30px">${logo(t, 120)}<span class="x x1">X</span><span class="x x2">0.3X</span></div>
    ${lab('세로 조합')}<div style="display:flex;gap:120px;align-items:center;margin-top:30px"><div class="clear">${logo(t, 90, null, null, 'v')}<span class="x x2">0.3X</span></div><div>${logo(t, 80, null, t.d0, 'v')}<p class="tx" style="font-size:22px;margin-top:10px;text-align:center">글자 진한 색 조합</p></div></div></div>${foot(t, p)}</div>`,
  colors: (t, p) => `<div class="card">${side(t, p)}<div style="position:absolute;left:800px;top:90px">${lab('주 색')}<div style="display:flex;gap:70px;margin:30px 0 60px">${p.main.map((c) => sw(t, c)).join('')}</div>${lab('보조 색')}<div style="display:flex;gap:70px;margin-top:30px">${p.sub.map((c) => sw(t, c)).join('')}</div></div>${foot(t, p)}</div>`,
  matrix: (t, p) => { const bgs = p.bgs, lc = p.logos; return `<div class="card"><div class="band2"><div><p class="code">${esc(p.code)}</p><h2 class="big">${esc(p.title)}</h2><p class="ko">${esc(p.ko)}</p></div><p class="tx" style="width:900px">${esc(p.text)}</p></div>
    <div style="position:absolute;left:120px;top:460px"><p class="lab" style="margin-left:150px">▶ 로고 색 →</p><div style="display:flex;margin-left:150px">${lc.map((l) => `<p class="mh">${esc(l[0])}</p>`).join('')}</div>
    ${bgs.map((b) => `<div style="display:flex;align-items:center"><p class="mb">${esc(b[0])}</p>${lc.map((l) => `<div class="mc" style="background:${b[1]}">${l[1] !== b[1] && !(p.skip || []).includes(b[0] + '/' + l[0]) ? logo(t, 40, l[1], l[1]) : ''}</div>`).join('')}</div>`).join('')}</div>${foot(t, p)}</div>`; },
  web: (t, p) => `<div class="card"><div style="position:absolute;left:110px;top:80px;display:flex;align-items:baseline;gap:30px"><p class="code" style="font-size:44px">${esc(p.code)}</p><h2 class="big" style="font-size:80px">${esc(p.title)}</h2><p class="ko" style="font-size:28px">${esc(p.ko)}</p></div>
    <div class="mock"><div class="tab"><div class="scr2">${logo(t, 40)}<p style="font:700 70px '${t.latin}';color:${t.d0};margin-top:40px;line-height:1">${esc(p.head)}</p><p class="tx" style="margin-top:20px">${esc(p.sub)}</p><div style="display:flex;gap:16px;margin-top:40px"><span class="btn" style="background:${t.d0}">${esc(p.btn[0])}</span><span class="btn" style="background:#fff;color:${t.d0};border:2px solid ${t.d0}">${esc(p.btn[1])}</span></div><div class="wv" style="background:linear-gradient(90deg,${t.d0},${t.main})"></div></div></div></div>${foot(t, p)}</div>`,
  print: (t, p) => `<div class="card"><div class="mock" style="right:auto;width:1060px"><div class="book open"><div style="background:linear-gradient(90deg,${t.tint},${t.main});height:45%"></div><p style="font:700 34px '${t.latin}';color:${t.d0};margin:30px">${esc(p.inside)}</p></div>
    <div class="book closed" style="background:linear-gradient(140deg,${t.d0},${t.main})"><p style="font:700 52px '${t.latin}';color:#fff;line-height:1.05;margin:60px 40px 0">${esc(p.cover).replace(/\n/g, '<br>')}</p><div style="position:absolute;right:30px;bottom:30px">${logo(t, 30, '#fff', '#fff')}</div></div></div>
    <div style="position:absolute;left:1260px;top:300px"><p class="code" style="font-size:44px">${esc(p.code)}</p><h2 class="big" style="font-size:84px">${esc(p.title)}</h2><p class="ko" style="font-size:28px;margin-top:20px">${esc(p.ko)}</p></div>${foot(t, p)}</div>`,
  dont: (t, p) => `<div class="card"><div class="band2"><div><h2 class="big">${esc(p.title)}</h2><p class="ko">${esc(p.ko)}</p></div><p class="tx" style="width:900px">${esc(p.text)}</p></div>
    ${[['형태', p.shape], ['색', p.color]].map(([k, row], r) => `<div style="position:absolute;left:110px;right:110px;top:${450 + r * 290}px;display:flex;align-items:center;gap:30px"><p class="lab" style="width:180px">▶ ${k}</p>${row.map((x) => `<div><div class="dc" style="background:${x.bg || '#fff'}"><div style="transform:${x.tf || 'none'};filter:${x.fx || 'none'}">${logo(t, 40, x.c, x.c)}</div><svg class="cross" viewBox="0 0 100 60" preserveAspectRatio="none"><line x1="0" y1="60" x2="100" y2="0" stroke="#e5484d" stroke-width="1.2"/></svg></div><p class="no">⊘ ${esc(x.cap)}</p></div>`).join('')}</div>`).join('')}${foot(t, p)}</div>`,
  thanks: (t, p) => `<div class="grad"><div class="hatch"></div><div style="position:absolute;left:0;right:0;top:390px;text-align:center"><h1 style="font:700 110px '${t.latin}'">THANK YOU</h1><p style="font:400 36px '${t.body}';margin-top:10px">${esc(p.ko)}</p></div>
    <div style="position:absolute;left:110px;right:110px;bottom:80px;display:flex;align-items:center;justify-content:space-between">${logo(t, 46, '#fff', '#fff')}${p.contacts.map((c) => `<div style="display:flex;align-items:center;gap:18px"><span class="ci">${icon(t, c[0], 40, '#fff')}</span><span style="font:400 26px '${t.body}'">${esc(c[1])}</span></div>`).join('')}</div></div>`,
};
function sw(t, c) { return `<div style="display:flex;gap:30px;align-items:center"><div class="sw" style="background:${c.hex};color:${c.light ? t.d0 : '#fff'}"><span>${esc(c.name)}</span></div><div><p class="sl">인쇄 색</p><p class="sv">CMYK ${esc(c.cmyk)}</p><p class="sl" style="margin-top:18px">화면 색</p><p class="sv">${esc(c.hex)}<br>RGB ${esc(c.rgb)}</p></div></div>`; }

function css(t) {
  return `${fontFaces()} *{box-sizing:border-box;margin:0;word-break:keep-all}
  body{width:1920px;height:1080px;overflow:hidden;position:relative;font-family:'${t.body}',sans-serif;color:${t.text};background:#fff}
  .grad{position:absolute;inset:18px;border-radius:44px;overflow:hidden;background:linear-gradient(120deg,${t.d0},${t.main} 75%,${t.main2});color:#fff}
  .hatch{position:absolute;right:-200px;bottom:-200px;width:1100px;height:700px;transform:rotate(-35deg);background:repeating-linear-gradient(90deg,rgba(255,255,255,.12) 0 2px,transparent 2px 14px);opacity:.7}
  .cv{font:300 120px '${t.latin}';line-height:1.08}.cv b{font-weight:700}.cvk{font:400 34px '${t.body}';margin-top:26px;opacity:.9}
  .card{position:absolute;inset:18px;border-radius:44px;background:#fff;box-shadow:0 10px 40px rgba(0,0,0,.08);overflow:hidden;border:1px solid #eee}
  .pn{position:absolute;left:0;top:0;bottom:0;background:${t.tint};padding:110px 70px 0;border-radius:44px}
  .code{font:300 46px '${t.latin}';color:${t.d0}}.big{font:700 ${t.bigSize || 92}px '${t.latin}';color:${t.main};line-height:1.08}.ko{font:400 30px '${t.body}';color:${t.main};margin-top:6px}
  .tx{font:400 26px '${t.body}';line-height:1.7;color:${t.text}}
  .lab{font:700 30px '${t.body}';color:${t.text}}.lab{color:${t.d0}}
  .st{font:700 40px '${t.latin}';color:${t.main}}
  .ft{position:absolute;left:60px;right:60px;bottom:26px;display:flex;justify-content:space-between;font:400 20px '${t.body}';color:${t.sub}}.ft b{color:${t.text}}.ft i{display:inline-block;width:2px;height:30px;background:${t.text};margin:0 20px;vertical-align:middle}
  .top{position:absolute;left:40px;right:40px;top:40px;height:360px;border-radius:36px;background:${t.d0};display:flex;align-items:center;gap:60px;padding:0 90px}
  .vm{flex:1;background:${t.gray};border-radius:30px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:40px}
  .cr{position:absolute;left:60px;bottom:60px;font:400 15px '${t.body}';color:${t.sub}}
  .clear{position:relative;display:inline-block;padding:46px 60px;border:2px dashed ${t.sub};margin-bottom:60px}.x{position:absolute;font:400 20px '${t.latin}';color:${t.sub}}.x1{left:-40px;top:50%}.x2{right:-70px;top:10px}
  .sw{width:230px;height:230px;border-radius:34px;position:relative}.sw span{position:absolute;right:18px;bottom:20px;writing-mode:vertical-rl;transform:rotate(180deg);font:700 34px '${t.latin}';letter-spacing:.1em}
  .sl{font:700 28px '${t.body}';color:${t.text}}.sv{font:400 26px '${t.latin}';color:${t.sub};line-height:1.5}
  .band2{position:absolute;left:0;right:0;top:0;height:380px;background:${t.tint};border-radius:44px;display:flex;align-items:center;justify-content:space-between;padding:0 110px}
  .mh{width:330px;text-align:center;font:400 22px '${t.latin}';color:${t.sub};margin-bottom:8px}.mb{width:150px;font:400 22px '${t.latin}';color:${t.sub};transform:rotate(-90deg)}
  .mc{width:330px;height:118px;display:flex;align-items:center;justify-content:center;border-bottom:1px solid rgba(0,0,0,.06)}
  .mock{position:absolute;left:110px;right:110px;top:260px;bottom:90px;border-radius:40px;background:linear-gradient(135deg,#e9e9ec,#cfcfd4);overflow:hidden}
  .tab{position:absolute;left:330px;top:90px;width:980px;height:640px;border-radius:44px;background:#1d1d22;padding:26px;transform:rotate(-8deg);box-shadow:30px 40px 60px rgba(0,0,0,.25)}
  .scr2{position:relative;background:#fff;border-radius:24px;height:100%;padding:50px 60px;overflow:hidden}.wv{position:absolute;left:0;right:0;bottom:0;height:150px}
  .btn{color:#fff;font:700 24px '${t.body}';padding:12px 40px;border-radius:8px}
  .book{position:absolute;box-shadow:20px 30px 50px rgba(0,0,0,.25)}.book.open{left:80px;top:120px;width:640px;height:420px;background:#fff}.book.closed{left:520px;top:330px;width:420px;height:470px;transform:rotate(-10deg)}
  .dc{position:relative;width:300px;height:170px;border:2px solid #e5e5ea;display:flex;align-items:center;justify-content:center;overflow:hidden}.cross{position:absolute;inset:0;width:100%;height:100%}
  .no{font:400 20px '${t.body}';color:${t.sub};margin-top:10px}.no::first-letter{color:#e5484d}
  .ci{width:70px;height:70px;border-radius:50%;border:2px solid rgba(255,255,255,.7);display:flex;align-items:center;justify-content:center}`;
}
export const pageHtml = (t, p) => `<!doctype html><html><head><meta charset="utf-8"><style>${css(t)}</style></head><body>${PAGES[p.type](t, p)}</body></html>`;
export const PAGE_TYPES = Object.keys(PAGES);
