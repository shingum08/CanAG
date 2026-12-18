// 콘셉트 c05 — 두 색 그라데이션 하나를 사진 덮개 · 글자 강조 · 원 테두리에 똑같이 쓰는 IR(회사 소개) 구조 7가지. 구름 모양 덩어리 장식.
import { fontFaces, esc } from './ptkit.mjs';
const gt = (s) => esc(s).replace(/\*(.+?)\*/g, '<b class="gt">$1</b>').replace(/\n/g, '<br>');
const head = (t, p) => `<p class="hd"><b class="gt">${esc(p.no)}</b> ${esc(p.sec)}</p><p class="brand">${esc(t.brand)}</p>`;
const cloud = (t, x, y, s = 1) => `<svg style="position:absolute;left:${x}px;top:${y}px;transform:scale(${s});transform-origin:0 0" width="760" height="420"><defs><linearGradient id="cg${x}" x1="0" x2="1"><stop offset="0" stop-color="${t.g1}"/><stop offset="1" stop-color="${t.g2}"/></linearGradient></defs>
  <g fill="url(#cg${x})" opacity=".75"><circle cx="230" cy="250" r="150"/><circle cx="420" cy="190" r="170"/><circle cx="590" cy="290" r="130"/><rect x="100" y="280" width="620" height="140" rx="70"/></g><g fill="${t.g2}" opacity=".35"><circle cx="330" cy="320" r="120"/><circle cx="500" cy="330" r="110"/></g></svg>`;
const ring = (t, id, x, y, r, inner) => `<div style="position:absolute;left:${x - r}px;top:${y - r}px;width:${2 * r}px;height:${2 * r}px"><svg width="${2 * r}" height="${2 * r}" style="position:absolute;inset:0"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.g1}"/><stop offset="1" stop-color="${t.g2}"/></linearGradient></defs><circle cx="${r}" cy="${r}" r="${r - 6}" fill="#fff" stroke="url(#${id})" stroke-width="10"/></svg><div class="rin">${inner}</div></div>`;
const PAGES = {
  cover: (t, p) => `<div class="ph" style="background-image:url('file://${p.photo}')"></div><div class="ov"></div><p class="sp" style="position:absolute;left:110px;top:80px">${esc(t.brand)}</p><p class="logo">${esc(t.brand)}<br><span>${esc(t.url)}</span></p>
    <div style="position:absolute;left:110px;top:400px;color:#fff"><h1 class="cvt"><span style="font-weight:300">${esc(p.year)}</span> ${esc(p.name)}</h1><p class="sp" style="margin-top:30px">${esc(p.en)}</p></div><p class="cr" style="left:110px;bottom:60px;color:rgba(255,255,255,.8)">${esc(p.small)}${p.credit ? ' · ' + esc(p.credit) : ''}</p>`,
  toc: (t, p) => `<div class="band"><div class="ph" style="background-image:url('file://${p.photo}')"></div><div class="ov"></div><div style="position:absolute;left:110px;top:90px;color:#fff"><p class="sp">${esc(p.en)}</p><h1 style="font:500 96px '${t.latin}';letter-spacing:.08em;margin-top:10px">${esc(t.brand)}</h1><p style="font:400 26px '${t.body}';letter-spacing:.3em;margin-top:8px">${esc(p.ko)}</p></div><p class="logo" style="top:90px;bottom:auto">${esc(t.brand)}</p></div>
    <div style="position:absolute;left:300px;right:200px;top:620px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:80px 40px">${p.items.map((x, i) => `<p class="ti"><b class="gt">0${i + 1}</b>${esc(x)}</p>`).join('')}</div>${p.credit ? `<p class="cr" style="right:40px;top:380px;color:#fff">${esc(p.credit)}</p>` : ''}`,
  intro: (t, p) => `${head(t, p)}${cloud(t, -80, 720, 1)}<div style="position:absolute;left:110px;top:200px;width:720px"><h2 class="big">${gt(p.title)}</h2><p class="tx" style="margin-top:34px">${esc(p.text)}</p></div>
    ${p.words.map((w, i) => ring(t, 'r' + i, 1040 + i * 300, 330, 140, `<p style="font:500 38px '${t.latin}';color:${t.text}">${esc(w)}</p>`)).join('')}
    <div style="position:absolute;left:900px;right:110px;top:560px"><p class="mid"><span>${esc(t.brand)}</span></p><div style="display:grid;grid-template-columns:1fr 1fr;gap:16px 60px;margin-top:34px">${p.info.map((r) => `<div style="display:flex;gap:40px"><p class="lab">${esc(r[0])}</p><p class="val">${esc(r[1])}</p></div>`).join('')}</div></div>`,
  flow: (t, p) => `${head(t, p)}${cloud(t, 1260, 280, 1.05)}<div style="position:absolute;left:110px;top:200px;width:820px"><h2 class="big">${gt(p.title)}</h2><p class="tx" style="margin-top:34px">${esc(p.text)}</p></div>
    <div style="position:absolute;left:110px;top:640px;display:flex;flex-direction:column;gap:44px">${p.rows.map((r) => `<div style="display:flex;align-items:center"><div class="op" style="border-color:${t.g1};color:${t.g1}">${esc(r[0])}</div><div class="ar" style="color:${t.g1}">——▸</div><div class="op" style="border-color:${t.g2};color:${t.g2}">${esc(r[1])}</div><div class="fp" style="background:${t.g2}">${esc(r[2])}</div></div>`).join('')}</div>`,
  history: (t, p) => `${head(t, p)}${cloud(t, 640, 780, .9)}<div style="position:absolute;left:0;right:0;top:170px;text-align:center"><h2 class="big" style="font-size:80px">${gt(p.title)}</h2><p class="tx" style="margin-top:20px">${esc(p.text)}</p></div>
    ${p.items.map((x, i) => (i % 2 ? `<div class="fc" style="left:${250 + i * 355 - 120}px;top:400px;background:${i === 1 ? t.g1 : t.soft};color:${i === 1 ? '#fff' : t.text}">${esc(x[1])}</div>` : ring(t, 'h' + i, 250 + i * 355, 520, 120, `<p class="rt">${esc(x[1])}</p>`)) + `<p class="yr" style="left:${250 + i * 355 - 120}px">${esc(x[0])}</p>${i < p.items.length - 1 ? `<p class="ar" style="position:absolute;left:${250 + i * 355 + 140}px;top:490px;color:${t.g1}">——▸</p>` : ''}`).join('')}`,
  hub: (t, p) => `${head(t, p)}<div style="position:absolute;left:0;right:0;top:150px;text-align:center"><h2 class="big" style="font-size:66px">${gt(p.title)}</h2><p class="mid" style="font-size:110px;margin-top:10px"><span>${esc(t.brand)}</span></p><p class="sp" style="color:${t.text};margin-top:10px">${esc(t.url)}</p></div>
    <div class="hubph" style="background-image:url('file://${p.photo}');border-color:${t.g1}"></div>
    ${p.items.map((x, i) => { const L = i % 2 === 0, row = i < 2 ? 0 : 1; const cx = L ? (row ? 400 : 540) : (row ? 1520 : 1380), cy = row ? 870 : 620; return ring(t, 'k' + i, cx, cy, 90, `<p class="rt" style="font-size:24px">${esc(x[0])}</p>`) + `<div style="position:absolute;${L ? `right:${1920 - cx + 110}px;text-align:right` : `left:${cx + 110}px`};top:${cy - 50}px;width:330px"><p class="lt" style="color:${t.g2}">${esc(x[1])}</p><p class="tx" style="font-size:22px">${esc(x[2])}</p></div>`; }).join('')}${p.credit ? `<p class="cr" style="right:40px;bottom:20px">${esc(p.credit)}</p>` : ''}`,
  thanks: (t, p) => `<div class="ph" style="background-image:url('file://${p.photo}')"></div><div class="ov"></div><div style="position:absolute;left:110px;top:400px;color:#fff"><p class="sp">${esc(p.small)}</p><h1 style="font:600 150px '${t.latin}';margin-top:10px">Thank you</h1></div><p class="logo" style="top:520px;bottom:auto">${esc(t.brand)} <span>${esc(t.url)}</span></p>`,
};
function css(t) {
  return `${fontFaces()} *{box-sizing:border-box;margin:0;word-break:keep-all}
  body{width:1920px;height:1080px;overflow:hidden;position:relative;font-family:'${t.body}',sans-serif;color:${t.text};background:#fff}
  .ph{position:absolute;inset:0;background-size:cover;background-position:center}.ov{position:absolute;inset:0;background:linear-gradient(120deg,${t.g1},${t.g2});opacity:.78;mix-blend-mode:multiply}.ov+.ov{display:none}
  .band{position:absolute;left:0;right:0;top:0;height:400px;overflow:hidden}
  .sp{font:400 26px '${t.latin}';letter-spacing:.35em;color:inherit}.logo{position:absolute;right:110px;top:80px;font:700 34px '${t.latin}';color:#fff;text-align:right}.logo span{font:400 20px '${t.body}';opacity:.85}
  .cvt{font:600 120px '${t.head}'}
  .cr{position:absolute;font:400 16px '${t.body}';color:#999}
  .gt{background:linear-gradient(90deg,${t.g1},${t.g2});-webkit-background-clip:text;background-clip:text;color:transparent;font-weight:700}
  .hd{position:absolute;left:60px;top:44px;font:500 26px '${t.latin}';letter-spacing:.06em}.brand{position:absolute;right:70px;top:40px;font:700 32px '${t.latin}';color:${t.text}}
  .ti{font:400 32px '${t.latin}';letter-spacing:.04em;color:${t.text}}.ti b{margin-right:24px;font-weight:600}
  .big{font:300 84px '${t.head}';line-height:1.3;color:${t.text}}.big b{font-weight:700}
  .tx{font:400 27px '${t.body}';line-height:1.65;color:${t.sub}}
  .rin{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:20px}
  .mid{font:800 64px '${t.latin}';text-align:center}.mid span{background:linear-gradient(90deg,${t.g1},${t.g2});-webkit-background-clip:text;background-clip:text;color:transparent}
  .lab{width:180px;font:400 24px '${t.body}';color:${t.sub};letter-spacing:.3em}.val{font:500 26px '${t.body}'}
  .op{width:300px;height:120px;border:5px solid;border-radius:60px;display:flex;align-items:center;justify-content:center;font:500 28px '${t.body}';background:#fff;text-align:center;padding:0 20px}
  .fp{width:380px;height:120px;border-radius:60px;margin-left:-60px;display:flex;align-items:center;justify-content:center;color:#fff;font:700 30px '${t.body}'}.ar{font-size:30px;margin:0 30px;letter-spacing:-4px}
  .fc{position:absolute;width:240px;height:240px;border-radius:50%;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;color:#fff;font:700 28px '${t.body}';line-height:1.35}
  .rt{font:500 28px '${t.body}';color:${t.text};line-height:1.35}.yr{position:absolute;top:680px;width:240px;text-align:center;font:500 52px '${t.latin}';color:#9a9aa5}
  .hubph{position:absolute;left:560px;top:560px;width:800px;height:800px;border-radius:50%;border:14px solid;background-size:cover;background-position:center}
  .lt{font:700 30px '${t.head}'}`;
}
export const pageHtml = (t, p) => `<!doctype html><html><head><meta charset="utf-8"><style>${css(t)}</style></head><body>${PAGES[p.type](t, p)}</body></html>`;
export const PAGE_TYPES = Object.keys(PAGES);
