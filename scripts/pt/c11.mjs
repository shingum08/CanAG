// 콘셉트 c11 — 아주 옅은 본색 바탕 + 왼쪽 본색 기둥(작은 삼각 홈), 오른쪽 위 큰 옅은 원 + 어긋난 원 테두리.
// 제목: 굵은 본색 + 긴 점선 + 테두리 알약 영문 꼬리표. 3D 원그래프, 분자 모양 원 4개, 핀 모양 아이콘.
import { fontFaces, esc, icon, photo } from './ptkit.mjs';
const b = (s, t) => esc(s).replace(/\*(.+?)\*/g, `<b style="color:${t.a}">$1</b>`).replace(/\n/g, '<br>');
const frame = (t, big) => `<div class="bg"></div><div class="edge"><i></i></div>
  <div class="c1" style="${big ? 'left:1180px;top:230px;width:640px;height:640px' : 'left:1300px;top:-200px;width:520px;height:520px'}"></div>
  <div class="c2" style="${big ? 'left:1340px;top:420px;width:560px;height:560px' : 'left:1460px;top:30px;width:420px;height:420px'}"></div>
  <svg class="hatch" width="500" height="300" style="position:absolute;right:0;top:${big ? 140 : 0}px">${Array.from({ length: 14 }, (_, i) => `<line x1="${120 + i * 28}" y1="0" x2="${i * 28 - 60}" y2="300" stroke="#fff" stroke-width="2" opacity=".5"/>`).join('')}</svg>`;
const head = (t, p) => `<h2 class="ht">${esc(p.title)}</h2><div class="dash"></div><span class="tag">${esc(p.tag)}</span>`;
const info = (t, p) => `<div class="info">${p.info.map(([k, v]) => `<b>${esc(k)}</b> : ${esc(v)}`).join('<span>|</span>')}</div>`;
function pie3d(t, items) {
  const cx = 400, cy = 280, rx = 360, ry = 200, dep = 70; const tot = items.reduce((s, x) => s + x.v, 0); let a = -Math.PI / 2 - (items[0].v / tot) * Math.PI;
  const sl = items.map((x, i) => { const a0 = a, a1 = a + (x.v / tot) * Math.PI * 2; a = a1; const m = (a0 + a1) / 2; const off = i === 0 ? 26 : 0; return { ...x, a0, a1, m, dx: Math.cos(m) * off, dy: Math.sin(m) * off * ry / rx, col: x.col }; });
  const path = (s, y) => { const p0 = [cx + s.dx + rx * Math.cos(s.a0), y + s.dy + ry * Math.sin(s.a0)], p1 = [cx + s.dx + rx * Math.cos(s.a1), y + s.dy + ry * Math.sin(s.a1)]; return `M${cx + s.dx},${y + s.dy} L${p0} A${rx},${ry} 0 ${s.a1 - s.a0 > Math.PI ? 1 : 0} 1 ${p1} Z`; };
  let g = '';
  for (let k = dep; k > 0; k -= 2) g += sl.map((s) => `<path d="${path(s, cy + k)}" fill="${s.side}"/>`).join('');
  g += sl.map((s) => `<path d="${path(s, cy)}" fill="${s.col}" stroke="#fff" stroke-width="2"/>`).join('');
  g += sl.map((s) => { const r = 0.58; return `<text x="${cx + s.dx + rx * r * Math.cos(s.m)}" y="${cy + s.dy + ry * r * Math.sin(s.m)}" text-anchor="middle" font-family="${t.body}" font-size="30" font-weight="500" fill="${s.txt}">${esc(s.k)}<tspan x="${cx + s.dx + rx * r * Math.cos(s.m)}" dy="50" font-size="52" font-weight="600">${s.v}%</tspan></text>`; }).join('');
  return `<svg width="820" height="620" viewBox="0 0 820 620">${g}</svg>`;
}
const PAGES = {
  cover: (t, p) => `${frame(t, 1)}<p class="sp" style="position:absolute;left:150px;top:250px">${esc(p.kicker)}</p><p class="cv1">${esc(p.l1)}</p><p class="cv2">${esc(p.l2)}</p>${info(t, p)}`,
  contents: (t, p) => `${frame(t)}<h2 class="ht" style="font:800 92px '${t.latin}';top:110px">CONTENTS</h2><div style="position:absolute;left:150px;right:140px;top:500px;display:grid;grid-template-columns:1fr 1fr;gap:44px 110px">${p.items.map((x) => `<div class="row"><span>${esc(x[0])}</span><em>${esc(x[1])}</em></div>`).join('')}</div>`,
  text_banner: (t, p) => `${frame(t)}${head(t, p)}${photo(p.photo, 1620, 400, 'position:absolute;left:150px;top:390px;border-radius:4px')}<p class="tx" style="position:absolute;left:150px;right:150px;top:830px">${b(p.text, t)}</p>${p.credit ? `<p class="cr">${esc(p.credit)}</p>` : ''}`,
  image3: (t, p) => `${frame(t)}${head(t, p)}<div style="position:absolute;left:150px;right:150px;top:390px;display:flex;gap:44px">${p.items.map((x) => `<div style="flex:1">${photo(x.photo, 510, 380)}<p class="kt">${esc(x.k)}</p><p class="sm">${esc(x.text)}</p></div>`).join('')}</div>${p.credit ? `<p class="cr">${esc(p.credit)}</p>` : ''}`,
  process4: (t, p) => `${frame(t)}${head(t, p)}<div style="position:absolute;left:120px;top:400px;width:1700px;height:600px"><svg width="1700" height="380" style="position:absolute;left:0;top:0">${p.items.map((x, i) => { const cx = 230 + i * 410; return `<path d="M${cx - 190},170 A190,170 0 0 1 ${cx + 190},170" fill="none" stroke="#555" stroke-width="3"/><path d="M${cx - 190},210 A190,170 0 0 0 ${cx + 190},210" fill="none" stroke="#555" stroke-width="3"/><circle cx="${cx - 190}" cy="${i ? 210 : 170}" r="8" fill="#555"/><circle cx="${cx + 190}" cy="170" r="8" fill="#555"/><polygon points="${cx - 200},150 ${cx + 220},150 ${cx + 200},230 ${cx - 220},230" fill="${[t.l1, t.l2, t.l3, t.a][i]}"/><text x="${cx}" y="202" text-anchor="middle" font-family="${t.body}" font-size="34" font-weight="700" fill="${i < 2 ? '#222' : '#fff'}">${esc(x.k)}</text>`; }).join('')}</svg>
    ${p.items.map((x, i) => `<div style="position:absolute;left:${230 + i * 410 - 180}px;top:400px;width:360px;text-align:center"><p style="font:700 34px '${t.latin}';color:#222">Step ${i + 1}</p><p class="sm" style="text-align:center;margin-top:12px">${esc(x.text)}</p></div>`).join('')}</div>`,
  keywords4: (t, p) => { const C = [[610, 740, 140], [880, 500, 155], [1210, 780, 170], [1460, 520, 130]]; return `${frame(t)}${head(t, p)}<svg width="1920" height="1080" style="position:absolute;inset:0">${[[0, 1], [1, 2], [2, 3]].map(([a, c]) => `<line x1="${C[a][0]}" y1="${C[a][1]}" x2="${C[c][0]}" y2="${C[c][1]}" stroke="${t.b}" stroke-width="40"/>`).join('')}${C.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${t.b}"/><circle cx="${x}" cy="${y}" r="${r - 26}" fill="url(#gw)"/>`).join('')}<defs><radialGradient id="gw" cx=".4" cy=".35"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e3e7ec"/></radialGradient></defs></svg>
    ${C.map(([x, y, r], i) => `<p style="position:absolute;left:${x - 140}px;top:${y - 26}px;width:280px;text-align:center;font:700 40px '${t.body}';color:#222">${esc(p.items[i].k)}</p>`).join('')}
    ${p.items.map((x, i) => { const P = [[130, 560], [150, 360], [1330, 820], [1580, 420]][i]; const L = [[150, 860], [200, 280], [1330, 760], [1580, 400]]; return `<p class="sm" style="position:absolute;left:${[130, 1080, 1420, 1620][i]}px;top:${[660, 290, 780, 440][i]}px;width:${[310, 290, 380, 260][i]}px">${esc(x.text)}</p>`; }).join('')}`; },
  pins4: (t, p) => `${frame(t)}${head(t, p)}<div style="position:absolute;left:180px;right:180px;top:400px;display:flex;justify-content:space-between">${p.items.map((x) => `<div style="width:340px;text-align:center"><svg width="240" height="290" viewBox="0 0 240 290"><path d="M120,284 L80,212 A110,110 0 1 1 160,212 Z" fill="${t.l2}"/><circle cx="120" cy="116" r="80" fill="#fff"/></svg><div style="margin:-214px auto 0;width:120px;height:120px;display:flex;align-items:center;justify-content:center">${icon(t, x.icon, 100, t.a)}</div><p class="kt" style="margin-top:110px">${esc(x.k)}</p><p class="sm" style="text-align:center">${esc(x.text)}</p></div>`).join('')}</div>`,
  pie3d: (t, p) => `${frame(t)}${head(t, p)}<div style="position:absolute;left:110px;top:380px">${pie3d(t, p.slices.map((s, i) => ({ ...s, col: [t.a, t.l1, '#fff'][i], side: [t.d, t.l2, '#c9ccd6'][i], txt: i ? '#333' : '#fff' })))}</div><p class="tx" style="position:absolute;left:1030px;right:150px;top:420px;font-size:29px">${b(p.text, t)}</p>`,
  thanks: (t, p) => `${frame(t, 1)}<p class="sp" style="position:absolute;left:150px;top:260px;letter-spacing:.2em">End of Presentation</p><p style="position:absolute;left:146px;top:320px;font:800 190px '${t.latin}';color:#555;letter-spacing:-.01em">THANK YOU</p><p style="position:absolute;left:150px;top:560px;font:500 56px '${t.body}';color:${t.a}">${esc(p.sub)}</p>${info(t, p)}`,
};
function css(t) {
  return `${fontFaces()} *{box-sizing:border-box;margin:0;word-break:keep-all}
  body{width:1920px;height:1080px;overflow:hidden;position:relative;font-family:'${t.body}',sans-serif;color:#333}
  .bg{position:absolute;inset:0;background:${t.bg}}
  .edge{position:absolute;left:0;top:0;bottom:0;width:30px;background:${t.a}}.edge i{position:absolute;left:30px;top:100px;border:16px solid transparent;border-left:16px solid ${t.a}}
  .c1{position:absolute;border-radius:50%;background:${t.l1}}.c2{position:absolute;border-radius:50%;border:5px solid #fff}
  .sp{font:500 30px '${t.latin}';letter-spacing:.55em;color:#555}
  .cv1{position:absolute;left:144px;top:320px;font:700 140px '${t.head}';color:#555}.cv2{position:absolute;left:144px;top:500px;font:800 150px '${t.head}';color:${t.a}}
  .info{position:absolute;left:150px;top:860px;padding:20px 44px;border-radius:40px;background:linear-gradient(90deg,#ffffffee,#ffffff00);font:400 28px '${t.latin}','${t.body}';color:#333}.info b{font-weight:700}.info span{margin:0 22px;color:#999}
  .ht{position:absolute;left:150px;top:100px;font:800 84px '${t.head}';color:${t.a}}
  .dash{position:absolute;left:150px;right:150px;top:232px;border-top:3px dashed ${t.l3}}
  .tag{position:absolute;left:150px;top:264px;padding:6px 36px;border:3px solid ${t.a};border-radius:40px;font:500 30px '${t.latin}';color:${t.a}}
  .row{display:flex;align-items:center;gap:26px;padding:24px 44px;border-radius:50px;background:${t.l1}}.row span{font:600 40px '${t.body}';color:#333}.row em{font:500 22px '${t.latin}';font-style:normal;color:#fff;background:${t.a};padding:5px 20px;border-radius:20px}
  .tx{font:400 30px '${t.body}';line-height:1.75;color:#444}.tx b{font-weight:700}
  .kt{font:700 34px '${t.body}';margin:22px 0 10px;color:#222}.sm{font:400 27px '${t.body}';line-height:1.6;color:#555}
  .cr{position:absolute;right:150px;bottom:20px;font:400 16px '${t.body}';color:#888}`;
}
export const pageHtml = (t, p) => `<!doctype html><html><head><meta charset="utf-8"><style>${css(t)}</style></head><body>${PAGES[p.type](t, p)}</body></html>`;
export const PAGE_TYPES = Object.keys(PAGES);
