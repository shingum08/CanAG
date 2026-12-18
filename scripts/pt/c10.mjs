// 콘셉트 c10 — 옅은 회색 바탕 + 은은한 색 번짐, 젖빛 흰 판(둥근 알약 · 둥근 카드, 부드러운 그림자), 왼쪽 색 기둥, 세리프 숫자.
// "심플한 발표" 구조 9가지. 색은 한 가지(본색 + 옅은 단계).
import { fontFaces, esc, icon, photo } from './ptkit.mjs';
const b = (s, t) => esc(s).replace(/\*(.+?)\*/g, `<b style="color:${t.a}">$1</b>`).replace(/\n/g, '<br>');
const chrome = (t) => `<div class="bg"></div><div class="edge"></div>`;
const head = (t, s) => `<div class="tl"></div><h2 class="ht"><span class="ci"></span>${esc(s)}</h2>`;
const PAGES = {
  cover: (t, p) => `${chrome(t)}<div class="glow" style="left:960px;top:540px"></div><div class="pill"><p class="l1">${esc(p.l1)}</p><p class="l2">${esc(p.l2)}</p></div><p class="ft">${esc(p.contact)}</p>`,
  contents: (t, p) => `${chrome(t)}<div class="tl"></div><h2 class="ht" style="font:600 64px '${t.serif}';letter-spacing:.04em"><span class="ci"></span>CONTENTS</h2><div class="pnl" style="top:260px;bottom:60px"><p class="sm" style="margin-bottom:40px">${esc(p.lead).replace(/\n/g, '<br>')}</p>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:46px 120px">${p.items.map((x, i) => `<div class="ci2"><b>${String(i + 1).padStart(2, '0')}</b><i></i><span>${esc(x)}</span></div>`).join('')}</div></div>`,
  text_photo: (t, p) => `${chrome(t)}${head(t, p.title)}<div style="position:absolute;left:150px;top:380px;width:760px"><div style="width:40px;height:4px;background:${t.a};margin-bottom:20px"></div><p class="tx">${b(p.text, t)}</p></div>${photo(p.photo, 840, 560, 'position:absolute;left:980px;top:300px;border-radius:10px')}${p.credit ? `<p class="cr">${esc(p.credit)}</p>` : ''}`,
  two_photos: (t, p) => `${chrome(t)}${head(t, p.title)}<div class="pnl" style="top:260px;bottom:70px;display:flex;gap:80px;padding:60px 80px">${p.items.map((x) => `<div style="flex:1;text-align:center">${photo(x.photo, 700, 380, 'border-radius:6px')}<p class="kt">${esc(x.k)}</p><p class="sm" style="text-align:center">${esc(x.text)}</p></div>`).join('')}</div>${p.credit ? `<p class="cr">${esc(p.credit)}</p>` : ''}`,
  three_pills: (t, p) => `${chrome(t)}${head(t, p.title)}<div style="position:absolute;left:150px;right:120px;top:280px;display:flex;gap:50px">${p.items.map((x) => `<div class="tp">${icon(t, x.icon, 110, t.a)}<p class="kt">${esc(x.k)}</p><i></i><p class="sm" style="text-align:center">${esc(x.text)}</p></div>`).join('')}</div>`,
  four_circle: (t, p) => `${chrome(t)}${head(t, p.title)}<div class="bc"><svg width="640" height="640"><line x1="320" y1="40" x2="320" y2="600" stroke="#fff" stroke-dasharray="6 8" stroke-width="2"/><line x1="40" y1="320" x2="600" y2="320" stroke="#fff" stroke-dasharray="6 8" stroke-width="2"/></svg>
    ${p.items.map((x, i) => `<div style="position:absolute;left:${i % 2 ? 360 : 160}px;top:${i < 2 ? 160 : 360}px;width:120px;height:120px;display:flex;align-items:center;justify-content:center">${icon(t, x.icon, 110, '#fff')}</div>`).join('')}</div>
    ${p.items.map((x, i) => `<div style="position:absolute;${i % 2 ? 'left:1300px' : 'right:1300px;text-align:right'};top:${i < 2 ? 380 : 650}px;width:460px"><p class="kt" style="margin:0 0 12px">${esc(x.title)}</p><p class="sm" style="text-align:inherit">${esc(x.text)}</p></div>`).join('')}`,
  process4: (t, p) => `${chrome(t)}${head(t, p.title)}<div style="position:absolute;left:150px;right:120px;top:270px;display:flex;gap:70px">${p.items.map((x, i) => `<div style="flex:1;position:relative">${i ? `<span class="chev">›</span>` : ''}<div class="pc"><p style="font:700 26px '${t.latin}';color:${t.a}">Step ${i + 1}</p><div style="width:220px;height:220px;border-radius:50%;overflow:hidden;margin:20px auto">${x.photo ? photo(x.photo, 220, 220) : `<div style="width:220px;height:220px;background:${t.l1};display:flex;align-items:center;justify-content:center">${icon(t, x.icon, 100, t.a)}</div>`}</div><i></i><p class="kt" style="margin:20px 0 6px">${esc(x.k)}</p><p class="sm" style="text-align:center">· ${esc(x.sub)}</p></div><p class="sm" style="margin-top:30px">${esc(x.text)}</p></div>`).join('')}</div>${p.credit ? `<p class="cr">${esc(p.credit)}</p>` : ''}`,
  summary5: (t, p) => `${chrome(t)}${head(t, p.title)}${photo(p.photo, 560, 700, 'position:absolute;left:150px;top:280px;border-radius:30px')}<div style="position:absolute;left:840px;right:120px;top:280px;display:flex;flex-direction:column;gap:34px">${p.items.map((x, i) => `<div style="display:flex;align-items:center;gap:40px"><span class="sn" style="background:${[t.l1, t.l2, t.l3, t.a, t.d][i]};color:${i < 2 ? t.a : '#fff'}">${String(i + 1).padStart(2, '0')}</span><p class="tx" style="font-size:32px">${b(x, t)}</p></div>`).join('')}</div>${p.credit ? `<p class="cr">${esc(p.credit)}</p>` : ''}`,
  thanks: (t, p) => `${chrome(t)}<div class="glow" style="left:960px;top:540px;width:1400px;height:900px"></div><p style="position:absolute;left:0;right:0;top:420px;text-align:center;font:800 150px '${t.head}';color:${t.a}">${esc(p.w1)} <span style="font-weight:300">${esc(p.w2)}</span><span style="color:${t.d}">.</span></p><p class="ft" style="top:760px">${esc(p.contact)}</p>`,
};
function css(t) {
  return `${fontFaces()} *{box-sizing:border-box;margin:0;word-break:keep-all}
  body{width:1920px;height:1080px;overflow:hidden;position:relative;font-family:'${t.body}',sans-serif;color:#333}
  .bg{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,${t.l2}66,transparent 60%),linear-gradient(180deg,#eceef2,#e4e6ea)}
  .edge{position:absolute;left:0;top:0;bottom:0;width:26px;background:${t.a}}
  .glow{position:absolute;width:1300px;height:800px;margin:-400px 0 0 -650px;border-radius:50%;background:radial-gradient(circle,${t.l3}aa,transparent 65%)}
  .pill{position:absolute;left:390px;top:240px;width:1140px;height:480px;border-radius:240px;background:linear-gradient(180deg,#ffffffee,#f2f4f8dd);box-shadow:0 40px 80px ${t.d}33,inset 0 2px 0 #fff;display:flex;flex-direction:column;align-items:center;justify-content:center}
  .l1{font:300 84px '${t.head}';color:#666}.l2{font:800 116px '${t.head}';color:${t.a};margin-top:6px}
  .ft{position:absolute;left:0;right:0;top:880px;text-align:center;font:500 30px '${t.body}';color:#333}
  .tl{position:absolute;left:150px;right:120px;top:90px;height:2px;background:${t.l2}}
  .ht{position:absolute;left:150px;top:140px;display:flex;align-items:center;gap:22px;font:700 64px '${t.head}';color:${t.a}}
  .ci{width:52px;height:52px;border-radius:50%;background:conic-gradient(${t.a} 0 75%,${t.l2} 75%);display:inline-block}
  .pnl{position:absolute;left:150px;right:120px;background:#ffffffcc;border-radius:30px;box-shadow:0 30px 60px ${t.d}1a;padding:50px 80px}
  .sm{font:400 26px '${t.body}';line-height:1.65;color:#555}.tx{font:400 30px '${t.body}';line-height:1.75;color:#444}.tx b{font-weight:700}
  .ci2{display:flex;align-items:center;gap:40px}.ci2 b{font:600 96px '${t.serif}';color:#222;line-height:1}.ci2 i{width:3px;height:60px;background:#bbb}.ci2 span{font:500 34px '${t.body}'}
  .kt{font:700 36px '${t.body}';margin:30px 0 14px;color:#222}
  .tp{flex:1;height:740px;border-radius:280px;background:linear-gradient(180deg,#fffffff2,#f3f5f9e6);box-shadow:0 30px 60px ${t.d}22;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:60px 50px;text-align:center}.tp i{width:70%;height:2px;background:#ddd;margin:10px 0 24px}
  .bc{position:absolute;left:640px;top:290px;width:640px;height:640px;border-radius:50%;background:radial-gradient(circle at 40% 35%,${t.l2},${t.l3});box-shadow:0 30px 70px ${t.d}33}.bc svg{position:absolute;inset:0}
  .pc{background:#ffffffd9;border-radius:24px;box-shadow:0 20px 50px ${t.d}1f;padding:34px 20px;text-align:center}.pc i{display:block;height:2px;background:#e3e3e3;margin:0 20px}
  .chev{position:absolute;left:-52px;top:230px;font:300 80px '${t.latin}';color:${t.l3}}
  .sn{width:110px;height:110px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;font:600 54px '${t.serif}'}
  .cr{position:absolute;right:120px;bottom:20px;font:400 16px '${t.body}';color:#888}`;
}
export const pageHtml = (t, p) => `<!doctype html><html><head><meta charset="utf-8"><style>${css(t)}</style></head><body>${PAGES[p.type](t, p)}</body></html>`;
export const PAGE_TYPES = Object.keys(PAGES);
