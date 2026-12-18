// 콘셉트 c04 — 옅은 파스텔 그라데이션 위 흰 둥근 판, 제목 위 점 세 개, 옅은 회색 카드로 정리하는 "회사 소개" 구조 13가지.
import { fontFaces, esc, icon, photo } from './ptkit.mjs';
const b = (s, t) => esc(s).replace(/\*(.+?)\*/g, `<b style="color:${t.accent}">$1</b>`);
const dots = (t, light) => `<p class="dots" style="color:${light ? 'rgba(255,255,255,.75)' : t.accent2}">● ● ●</p>`;
const panel = (t, p, inner) => `<div class="bgp"></div><div class="pnl">${dots(t)}<h2 class="pt">${esc(p.title)}</h2>${inner}</div>`;
const PAGES = {
  cover: (t, p) => `<div class="bgd"></div><div class="mid" style="color:${t.onGrad || '#fff'}">${dots(t, !t.onGrad)}<h1 class="ct">${esc(p.title).replace(/\n/g, '<br>')}</h1><p class="cs">${esc(p.sub).replace(/\n/g, '<br>')}</p></div><div class="meta"><span>작성자 ${esc(p.who)}</span><i></i><span>${esc(p.mail)}</span><i></i><span>${esc(p.tel)}</span></div>`,
  intro: (t, p) => `<div class="bgl"></div><div class="mid">${dots(t)}<p class="lb">${esc(p.label)}</p><h2 class="st">${esc(p.title).replace(/\n/g, '<br>')}</h2><p class="tx" style="width:1200px;margin:36px auto 0">${esc(p.text)}</p></div>`,
  toc: (t, p) => `<div class="bgl"></div><div style="position:absolute;left:170px;top:300px">${dots(t)}<p class="lb" style="text-align:left">${esc(p.label)}</p><h2 class="tt">${esc(p.title).replace(/\n/g, '<br>')}</h2></div>
    <div style="position:absolute;left:1060px;top:${540 - p.items.length * 34}px">${p.items.map((x, i) => `<p class="ti">${i + 1}. ${esc(x)}</p>`).join('')}</div>`,
  about: (t, p) => panel(t, p, `<div style="display:flex;gap:70px;margin:40px 40px 0">${photo(p.photo, 600, 330, 'border-radius:10px;flex:none')}<div><h3 class="q">${esc(p.q)}</h3><p class="tx" style="text-align:left;margin-top:16px">${b(p.text, t)}</p></div></div>
    <div class="strip">${p.facts.map((f, i) => `${i ? '<i></i>' : ''}<div><p class="fl">${esc(f[0])}</p><p class="fv">${esc(f[1]).replace(/\n/g, '<br>')}</p></div>`).join('')}</div>${p.credit ? `<p class="cr">${esc(p.credit)}</p>` : ''}`),
  banner: (t, p) => panel(t, p, `<div style="margin:40px 40px 0">${photo(p.photo, 1590, 380, 'border-radius:8px')}<h3 class="q" style="margin-top:44px">${esc(p.q)}</h3><p class="tx" style="text-align:left;margin-top:14px">${b(p.text, t)}</p></div>${p.credit ? `<p class="cr">${esc(p.credit)}</p>` : ''}`),
  cards3: (t, p) => panel(t, p, `<div style="display:flex;gap:30px;margin:44px 40px 0">${p.items.map((x, i) => `<div class="gc" style="height:560px">${icon(t, x.icon, 64, t.accent2)}<p class="fl" style="margin-top:34px">${esc(p.kicker)} 0${i + 1}</p><p class="lt">${esc(x.title)}</p><p class="tx" style="text-align:left;margin-top:30px">${b(x.text, t)}</p></div>`).join('')}</div>`),
  check4: (t, p) => panel(t, p, `<div class="g2">${p.items.map((x) => `<div class="gc"><p class="ht"><span class="ck">✓</span>${esc(x[0])}</p><p class="tx" style="text-align:left;margin-top:16px">${b(x[1], t)}</p></div>`).join('')}</div>`),
  num4: (t, p) => panel(t, p, `<div class="g2">${p.items.map((x, i) => `<div class="gc"><p class="ht"><span class="nm">0${i + 1}</span>${esc(x[0])}</p><p class="tx" style="text-align:left;margin-top:16px">${b(x[1], t)}</p></div>`).join('')}</div>`),
  cols4: (t, p) => panel(t, p, `<div class="gc" style="margin:44px 40px 0;display:flex;padding:60px 0">${p.items.map((x, i) => `<div style="flex:1;padding:0 46px;${i ? `border-left:2px solid ${t.line}` : ''}">${icon(t, x.icon, 70, t.accent2)}<p class="fl" style="margin-top:26px">0${i + 1}</p><p class="ht" style="font-size:40px;line-height:1.25">${esc(x.title).replace(/\n/g, '<br>')}</p><p class="tx" style="text-align:left;margin-top:24px">${b(x.text, t)}</p></div>`).join('')}</div>`),
  growth: (t, p) => panel(t, p, `<div style="position:absolute;left:90px;right:90px;bottom:50px;display:flex;gap:26px;align-items:flex-end">${p.items.map((x, i) => `<div class="gc" style="flex:1;height:${420 + i * 80}px;display:flex;flex-direction:column;justify-content:flex-end;padding-bottom:40px"><p class="bn">${esc(x[0])}</p><p class="ht" style="font-size:36px;margin-top:8px">${esc(x[1])}</p><p class="tx" style="text-align:left;margin-top:12px">${b(x[2], t)}</p></div>`).join('')}</div>
    <svg style="position:absolute;left:0;top:0" width="1920" height="1080">${[0, 1, 2].map((i) => { const x = 380 + i * 425, y = 520 - i * 80; return `<path d="M${x},${y} Q${x + 70},${y - 50} ${x + 150},${y - 70}" stroke="${t.accent2}" stroke-width="4" fill="none"/><path d="M${x + 134},${y - 84} L${x + 154},${y - 70} L${x + 132},${y - 58}" stroke="${t.accent2}" stroke-width="4" fill="none"/>`; }).join('')}</svg>`),
  steps6: (t, p) => panel(t, p, `<div class="g3">${`<div class="gc" style="display:flex;align-items:center;justify-content:space-between"><p class="ht" style="font-size:40px;line-height:1.3">${esc(p.lead).replace(/\n/g, '<br>')}</p>${icon(t, p.icon, 110, t.accent2)}</div>`}${p.items.map((x, i) => `<div class="gc"><p class="fl" style="font-size:30px">STEP 0${i + 1}</p><p class="ht" style="font-size:40px;margin-top:6px">${esc(x[0])}</p><p class="tx" style="text-align:left;margin-top:12px">${b(x[1], t)}</p></div>`).join('')}</div>`),
  icon4: (t, p) => panel(t, p, `<div class="g2">${p.items.map((x) => `<div class="gc" style="position:relative"><p class="ht">${esc(x[0])}</p><p class="tx" style="text-align:left;margin-top:16px;width:560px">${b(x[1], t)}</p><div style="position:absolute;right:40px;bottom:30px">${icon(t, x[2], 76, t.accent2)}</div></div>`).join('')}</div>`),
  thanks: (t, p) => `<div class="bgd"></div><div class="mid" style="color:${t.onGrad || '#fff'}">${dots(t, !t.onGrad)}<h1 class="ct" style="font-family:'${t.head}'">${esc(p.title).replace(/\n/g, '<br>')}</h1><p class="cs">${esc(p.sub).replace(/\n/g, '<br>')}</p></div><div class="meta"><span>작성자 ${esc(p.who)}</span><i></i><span>${esc(p.mail)}</span><i></i><span>${esc(p.tel)}</span></div>`,
};
function css(t) {
  return `${fontFaces()} *{box-sizing:border-box;margin:0;word-break:keep-all}
  body{width:1920px;height:1080px;overflow:hidden;position:relative;font-family:'${t.body}',sans-serif;color:${t.text}}
  .bgd{position:absolute;inset:0;background:radial-gradient(circle at 8% 92%,${t.g3} 0,transparent 30%),linear-gradient(120deg,${t.g1},${t.g2})}
  .bgd::after,.bgp::after{content:'';position:absolute;right:0;top:0;width:700px;height:500px;background-image:radial-gradient(rgba(255,255,255,.35) 2px,transparent 2.5px);background-size:18px 18px;mask-image:linear-gradient(225deg,#000,transparent 70%);-webkit-mask-image:linear-gradient(225deg,#000,transparent 70%)}
  .bgl{position:absolute;inset:0;background:radial-gradient(circle at 92% 8%,${t.p1} 0,transparent 35%),radial-gradient(circle at 5% 95%,${t.p2} 0,transparent 30%),#fbfbfd}
  .bgp{position:absolute;inset:0;background:linear-gradient(120deg,${t.g1},${t.g2})}
  .pnl{position:absolute;left:46px;right:46px;top:46px;bottom:46px;background:#fff;border-radius:44px;padding:30px 50px}
  .mid{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center}
  .dots{font-size:18px;letter-spacing:10px;text-align:center;margin-bottom:14px}
  .ct{font:700 110px '${t.latin}';line-height:1.1}.cs{font:400 34px '${t.body}';line-height:1.55;margin-top:40px;opacity:.95}
  .meta{position:absolute;left:300px;right:300px;bottom:70px;border-top:2px solid rgba(255,255,255,.35);padding-top:28px;display:flex;justify-content:center;gap:30px;color:${t.onGrad || 'rgba(255,255,255,.9)'};font:400 24px '${t.body}'}.meta i{width:2px;background:rgba(255,255,255,.4)}
  .lb{font:400 34px '${t.latin}';color:${t.accent};text-align:center}.st{font:700 104px '${t.head}';line-height:1.25;margin-top:20px}
  .tt{font:700 136px '${t.latin}';line-height:1.05;margin-top:10px}.ti{font:400 34px '${t.body}';line-height:1.95;color:${t.text}}
  .tx{font:400 27px '${t.body}';line-height:1.65;color:${t.sub};text-align:center}
  .pt{font:700 66px '${t.head}';text-align:center;color:${t.text}}
  .q{font:700 44px '${t.head}';color:${t.text}}
  .strip{margin:46px 40px 0;background:${t.gray};border-radius:10px;display:flex;padding:40px 0}.strip>div{flex:1;padding:0 46px}.strip i{width:2px;background:${t.line}}
  .fl{font:400 26px '${t.body}';color:${t.accent}}.fv{font:700 36px '${t.head}';color:${t.text};margin-top:12px;line-height:1.3}
  .gc{flex:1;background:${t.gray};border-radius:10px;padding:46px 46px}
  .lt{font:300 76px '${t.head}';color:${t.text};margin-top:6px}
  .g2{display:grid;grid-template-columns:1fr 1fr;gap:30px;margin:60px 40px 0}.g2 .gc{height:340px}
  .g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:24px;margin:40px 40px 0}.g3 .gc{height:330px;padding:40px}
  .ht{font:700 46px '${t.head}';color:${t.text};display:flex;align-items:center;gap:18px}
  .ck{width:46px;height:46px;border-radius:50%;border:3px solid ${t.accent2};color:${t.accent2};font-size:26px;display:flex;align-items:center;justify-content:center}
  .nm{width:56px;height:56px;border-radius:50%;background:${t.p1};color:${t.accent};font:700 24px '${t.latin}';display:flex;align-items:center;justify-content:center}
  .bn{font:400 96px '${t.latin}';color:${t.accent};line-height:1}
  .cr{position:absolute;right:50px;bottom:16px;font:400 15px '${t.body}';color:#aaa}`;
}
export const pageHtml = (t, p) => `<!doctype html><html><head><meta charset="utf-8"><style>${css(t)}</style></head><body>${PAGES[p.type](t, p)}</body></html>`;
export const PAGE_TYPES = Object.keys(PAGES);
