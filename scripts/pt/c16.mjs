// 콘셉트 c16 — 옅은 회색 바탕 + 흐린 잎 그림자, 가는 검은 칸선 틀(머리줄 · 바닥줄), 아주 굵은 검정 영문 제목.
// 검은 알약 꼬리표(흰 글자), 별점 · 원그래프는 검정 · 회색, 사진은 흑백. 한 사람 포트폴리오 7쪽.
import { fontFaces, esc, icon, photo } from './ptkit.mjs';
const bw = (src, w, h, extra = '') => photo(src, w, h, `filter:grayscale(1) contrast(1.05);${extra}`);
const leaves = (seed = 1) => { let r = seed * 9301; const R = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  const L = Array.from({ length: 14 }, () => { const x = 900 + R() * 1100, y = -100 + R() * 700, a = R() * 180, s = 0.6 + R() * 0.9; return `<ellipse cx="${x}" cy="${y}" rx="${70 * s}" ry="${26 * s}" transform="rotate(${a} ${x} ${y})"/>`; }).join('');
  const st = Array.from({ length: 4 }, () => { const x = 1000 + R() * 900; return `<path d="M${x},-50 Q${x - 120},300 ${x - 300 + R() * 200},700" stroke-width="10" fill="none" stroke="#000"/>`; }).join('');
  return `<svg class="lv" width="1920" height="1080"><defs><filter id="bl"><feGaussianBlur stdDeviation="22"/></filter></defs><g filter="url(#bl)" opacity=".16" fill="#000">${L}${st}</g></svg>`; };
const frame = (t, p, title) => `<div class="bg"></div>${leaves(p.seed || 1)}<div class="fr"></div><div class="ln" style="top:${title ? 230 : 140}px"></div>
  ${title ? `<p class="tl">${esc(t.works)}</p><p class="tr">${esc(t.short)}<br>${p.page}</p><h1 class="big" style="top:${30 + (160 - Math.min(160, Math.floor(1150 / (title.length * 0.78)))) / 2}px;font-size:${Math.min(160, Math.floor(1150 / (title.length * 0.78)))}px">${esc(title)}</h1>` : ''}`;
const blk = (s, extra = '') => `<span class="bp" style="${extra}">${esc(s)}</span>`;
const stars = (n) => `<span style="font-size:40px;letter-spacing:2px">${'★'.repeat(n)}<span style="color:#bbb">${'★'.repeat(5 - n)}</span></span>`;
const pie = (pct, s = 220) => { const a = pct / 100 * Math.PI * 2, r = s / 2; return `<svg width="${s}" height="${s}"><circle cx="${r}" cy="${r}" r="${r}" fill="#c9c9c9"/><path d="M${r},${r} L${r},0 A${r},${r} 0 ${a > Math.PI ? 1 : 0} 1 ${r + r * Math.sin(a)},${r - r * Math.cos(a)} Z" fill="#111"/></svg>`; };
const contact = (t, y) => `<div style="position:absolute;left:110px;top:${y}px;display:flex;gap:50px;align-items:center;font:400 28px 'Poppins','${t.body}';color:#222">${t.contact.map((c, i) => `${i ? '<span style="color:#999">|</span>' : ''}<span style="display:flex;gap:14px;align-items:center">${icon(t, ['heart', 'box', 'star'][i], 34, '#111')}${esc(c)}</span>`).join('')}</div>`;
const cr = (p) => (p.credit ? `<p class="cr">${esc(p.credit)}</p>` : '');
const PAGES = {
  cover: (t, p) => `${frame(t, p)}<p style="position:absolute;left:0;right:0;top:60px;text-align:center;font:400 32px 'Poppins','${t.body}'">${esc(t.works)} &nbsp;<span style="color:#999">|</span>&nbsp; ${esc(t.name)}</p><span style="position:absolute;right:70px;top:58px;font-size:40px">☰</span>
    <p style="position:absolute;left:110px;top:210px;font:400 60px '${t.body}'">${esc(p.sub)}</p><h1 style="position:absolute;left:100px;top:300px;font:900 230px/0.95 'Archivo';letter-spacing:-.01em;color:#0b0b0b">${esc(p.t1)}<br>${esc(p.t2)}</h1>
    <div class="ln" style="top:870px;right:190px"></div><div style="position:absolute;right:190px;top:870px;bottom:30px;border-left:2px solid #333"></div>${contact(t, 950)}
    <span style="position:absolute;right:60px;top:900px;width:130px;height:130px;border-radius:50%;background:#111;color:#fff;display:flex;align-items:center;justify-content:center;font:300 70px sans-serif">→</span>`,
  contents: (t, p) => `${frame(t, p, 'CONTENTS')}${bw(p.photo, 1700, 400, 'position:absolute;left:110px;top:290px')}<div style="position:absolute;left:110px;right:110px;top:770px;display:flex">${p.items.map((x, i) => `<div style="flex:1;text-align:center;${i ? 'border-left:2px solid #333' : ''};padding:10px 0">${blk(String(i + 1).padStart(2, '0'), 'font-size:30px;padding:4px 30px')}<p style="font:500 44px '${t.body}';margin-top:22px">${esc(x)}</p></div>`).join('')}</div>${cr(p)}`,
  profile: (t, p) => `${frame(t, p, 'PROFILE')}<div style="position:absolute;left:110px;top:310px;width:820px;height:690px;border:3px solid #222;background:#fff">${bw(p.photo, 814, 590)}<p style="text-align:center;font:400 36px '${t.body}';padding-top:22px">${esc(t.name)} <span style="color:#999;margin:0 20px">|</span> ${esc(p.since)}</p></div>
    <div style="position:absolute;left:1010px;right:110px;top:300px">${p.sections.map((s) => `<div style="display:flex;gap:40px;border-top:2px solid #333;padding:30px 0 34px">${blk(s.k, 'font-size:32px;padding:6px 26px;height:fit-content;flex:none')}<div>${s.list.map((l) => `<p style="font:400 30px/1.6 '${t.body}'">- ${esc(l)}</p>`).join('')}</div></div>`).join('')}</div>${cr(p)}`,
  skills: (t, p) => `${frame(t, p, 'SKILLS')}<div style="position:absolute;left:1150px;top:230px;bottom:30px;border-left:2px solid #333"></div><div class="ln" style="top:350px"></div>
    <p class="hd" style="left:30px;width:1120px">${esc(p.left)}</p><p class="hd" style="left:1150px;right:30px">${esc(p.right)}</p>
    <div style="position:absolute;left:110px;width:1000px;top:400px;display:grid;grid-template-columns:1fr 1fr;gap:40px 40px">${p.skills.map((s) => `<div style="display:flex;gap:26px;align-items:center"><span style="width:110px;height:110px;border-radius:50%;background:#111;display:flex;align-items:center;justify-content:center;flex:none">${icon(t, s.icon, 60, '#fff')}</span><div><p style="font:400 32px '${t.body}'">${esc(s.k)}</p>${stars(s.n)}</div></div>`).join('')}</div>
    <div class="ln" style="top:740px;right:770px"></div><p style="position:absolute;left:110px;width:1000px;top:780px;font:400 30px/1.7 '${t.body}'">${esc(p.text)}</p>
    <div style="position:absolute;left:1230px;right:110px;top:380px;display:grid;grid-template-columns:1fr 1fr;gap:20px 40px">${p.pies.map((x) => `<div style="text-align:center">${blk(x.k, 'font-size:28px;padding:4px 26px')}<div style="margin-top:10px">${pie(x.v, 220)}</div></div>`).join('')}</div>`,
  project: (t, p) => `${frame(t, p, 'PROJECTS')}<div class="ln" style="top:340px"></div><p class="hd" style="left:30px;right:30px;top:248px">${esc(p.name)}</p>
    ${bw(p.photos[0], 450, 680, 'position:absolute;left:60px;top:360px')}${bw(p.photos[1], 450, 680, 'position:absolute;left:510px;top:360px')}
    <p style="position:absolute;left:1060px;right:110px;top:390px;font:400 32px/1.75 '${t.body}'">${esc(p.text)}</p>
    <table style="position:absolute;left:1060px;right:110px;top:760px;border-collapse:collapse;font:400 28px '${t.body}'">${p.rows.map((r) => `<tr><td style="border:2px solid #333;padding:14px;width:220px;text-align:center;font-weight:700;background:#fff">${esc(r[0])}</td><td style="border:2px solid #333;padding:14px;text-align:center;background:#fff">${esc(r[1])}</td></tr>`).join('')}</table>${cr(p)}`,
  intro3: (t, p) => `${frame(t, p, 'INTRODUCTION')}<p class="hd" style="left:30px;right:30px;top:248px">${esc(p.sub)}</p><div style="position:absolute;left:60px;right:60px;top:350px;bottom:30px;display:flex;gap:10px">${p.items.map((x, i) => `<div style="flex:1;${i ? 'border-left:2px solid #333;' : ''}padding:0 0 0 0"><p style="background:#0b0b0b;color:#fff;text-align:center;font:500 40px '${t.body}';padding:22px;margin:0 ${i < 2 ? 10 : 0}px 0 ${i ? 10 : 0}px">${esc(x.k)}</p><p style="text-align:center;font:400 32px/1.8 '${t.body}';margin:50px 50px">${esc(x.text)}</p></div>`).join('')}</div>`,
  thanks: (t, p) => `${frame(t, p)}<p style="position:absolute;left:0;right:0;top:60px;text-align:center;font:400 32px 'Poppins','${t.body}'">${esc(t.works)} &nbsp;<span style="color:#999">|</span>&nbsp; ${esc(t.name)}</p><h1 style="position:absolute;left:0;right:0;top:330px;text-align:center;font:900 210px 'Archivo';color:#0b0b0b">Thank You</h1><p style="position:absolute;left:0;right:0;top:600px;text-align:center;font:400 52px '${t.body}'">${esc(p.sub)}</p>
    <div class="ln" style="top:800px"></div><p style="position:absolute;left:0;right:0;top:840px;text-align:center;font:700 44px 'Poppins'">Contact.</p><div style="position:absolute;left:0;right:0;top:930px;display:flex;justify-content:center">${contact(t, 0).replace('position:absolute;left:110px;top:0px;', 'position:relative;')}</div>`,
};
function css(t) {
  return `${fontFaces()} *{box-sizing:border-box;margin:0;word-break:keep-all}
  body{width:1920px;height:1080px;overflow:hidden;position:relative;font-family:'${t.body}',sans-serif;color:#111}
  .bg{position:absolute;inset:0;background:linear-gradient(160deg,#ffffff,#ececec)}.lv{position:absolute;left:0;top:0}
  .fr{position:absolute;inset:30px;border:2px solid #333}.ln{position:absolute;left:30px;right:30px;border-top:2px solid #333}
  .tl{position:absolute;left:110px;top:90px;font:400 28px 'Poppins'}.tr{position:absolute;right:110px;top:80px;text-align:right;font:400 26px/1.4 'Poppins'}
  .big{position:absolute;left:0;right:0;text-align:center;font:900 160px 'Archivo';letter-spacing:-.01em;color:#0b0b0b}
  .bp{display:inline-block;background:#0b0b0b;color:#fff;border-radius:40px;font:500 28px 'Poppins','${t.body}'}
  .hd{position:absolute;top:248px;text-align:center;font:500 64px '${t.body}'}
  .cr{position:absolute;right:50px;bottom:6px;font:400 15px '${t.body}';color:#777}`;
}
export const pageHtml = (t, p) => `<!doctype html><html><head><meta charset="utf-8"><style>${css(t)}</style></head><body>${PAGES[p.type](t, p)}</body></html>`;
export const PAGE_TYPES = Object.keys(PAGES);
