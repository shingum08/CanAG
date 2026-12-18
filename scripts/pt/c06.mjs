// 콘셉트 c06 — 3D 방 무대 위 "회사 소개" 구조 10가지. 표지는 방 + 소품 + 가운데 세로 그라데이션 판 + 주제 장식,
// 본문은 천장 조명 띠 · 왼쪽 세로 제목 띠 · 반투명 흰 판 + 그라데이션 머리 막대. 원본 사진 · 인물 · 로고는 쓰지 않는다.
import { fontFaces, esc, icon, photo } from './ptkit.mjs';
const hi = (s, t) => esc(s).replace(/\*(.+?)\*/g, `<b style="color:${t.hl}">$1</b>`).replace(/\n/g, '<br>');
const hiDark = (s, t) => esc(s).replace(/\*(.+?)\*/g, `<b style="color:${t.accent}">$1</b>`).replace(/\n/g, '<br>');

function room(t) { // 방: 뒷벽 · 양옆 벽 · 바닥 · 천장 (원근)
  return `<svg class="room" viewBox="0 0 1920 1080" width="1920" height="1080"><defs>
    <linearGradient id="bw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.wall2}"/><stop offset="1" stop-color="${t.wall1}"/></linearGradient>
    <linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.floor1}"/><stop offset="1" stop-color="${t.floor2}"/></linearGradient>
    <radialGradient id="spot" cx=".5" cy=".35" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <polygon points="0,0 1920,0 1640,110 280,110" fill="${t.wall1}"/><polygon points="0,0 280,110 280,830 0,1080" fill="${t.wall1}" opacity=".9"/><polygon points="1920,0 1640,110 1640,830 1920,1080" fill="${t.wall1}" opacity=".9"/>
    <rect x="280" y="110" width="1360" height="720" fill="url(#bw)"/><polygon points="280,830 1640,830 1920,1080 0,1080" fill="url(#fl)"/><rect x="280" y="110" width="1360" height="720" fill="url(#spot)"/>
    <line x1="280" y1="830" x2="1640" y2="830" stroke="#fff" stroke-opacity=".25" stroke-width="2"/></svg>`;
}
function prop(t, x = 120, y = 520) { // 주제 소품: camera(삼각대 카메라) / mic(마이크 스탠드) / spot(무대 조명)
  const P = {
    camera: `<rect x="40" y="0" width="150" height="100" rx="14" fill="#222"/><circle cx="115" cy="50" r="34" fill="#444" stroke="#888" stroke-width="6"/><circle cx="115" cy="50" r="16" fill="${t.g2}"/><rect x="60" y="-18" width="44" height="20" rx="4" fill="#333"/>`,
    mic: `<rect x="92" y="-10" width="46" height="90" rx="23" fill="#2a2a2a"/><path d="M80,40 Q80,100 115,100 Q150,100 150,40" stroke="#444" stroke-width="8" fill="none"/><line x1="115" y1="100" x2="115" y2="130" stroke="#444" stroke-width="8"/><g stroke="#666" stroke-width="2">${[0, 1, 2, 3].map((i) => `<line x1="96" x2="134" y1="${6 + i * 12}" y2="${6 + i * 12}"/>`).join('')}</g>`,
    spot: `<path d="M60,10 L170,-20 L190,70 L80,100 Z" fill="#222"/><ellipse cx="185" cy="25" rx="18" ry="48" fill="#fff" transform="rotate(-15 185 25)"/>`,
  };
  const beam = t.prop === 'spot' ? `<polygon points="${x + 300},${y + 10} ${x + 1100},${y - 380} ${x + 1180},${y + 340}" fill="#fff" opacity=".12"/>` : '';
  return `<svg style="position:absolute;left:0;top:0" width="1920" height="1080">${beam}<g transform="translate(${x},${y})">${P[t.prop]}<g stroke="#333" stroke-width="8" stroke-linecap="round"><line x1="115" y1="130" x2="40" y2="420"/><line x1="115" y1="130" x2="190" y2="420"/><line x1="115" y1="130" x2="115" y2="430"/></g></g></svg>`;
}
function deco(t) { // 표지 장식: 주제마다 다름
  if (t.deco === 'viewfinder') return `<svg style="position:absolute;left:0;top:0" width="1920" height="1080"><g stroke="#fff" stroke-width="5" fill="none">${[[350, 300, 1, 1], [1570, 300, -1, 1], [350, 860, 1, -1], [1570, 860, -1, -1]].map(([x, y, a, b]) => `<path d="M${x},${y + 70 * b} V${y} H${x + 70 * a}"/>`).join('')}</g><circle cx="420" cy="360" r="14" fill="#ff4d4d"/><text x="448" y="372" fill="#fff" font-size="34" font-family="Space Grotesk">REC</text><text x="1500" y="830" fill="#fff" text-anchor="end" font-size="30" font-family="Space Grotesk">1/125  F2.8  ISO 200</text></svg>`;
  if (t.deco === 'wave') { let b = ''; for (let i = 0; i < 64; i++) { const h = 16 + Math.abs(Math.sin(i * .7) * 70 + Math.sin(i * .23) * 40); b += `<rect x="${380 + i * 18}" y="${830 - h / 2}" width="10" height="${h}" rx="5" fill="#fff" opacity="${i < 40 ? .95 : .4}"/>`; }
    return `<svg style="position:absolute;left:0;top:0" width="1920" height="1080">${b}<circle cx="1110" cy="830" r="14" fill="#fff"/></svg>`; }
  return `<svg style="position:absolute;left:0;top:0" width="1920" height="1080"><g fill="#fff" opacity=".9">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<circle cx="${420 + i * 155}" cy="140" r="16"/>`).join('')}</g><line x1="360" y1="140" x2="1560" y2="140" stroke="#fff" stroke-width="4"/></svg>`;
}
const rail = (t) => `<div class="rail">${Array.from({ length: 26 }, () => '<i></i>').join('')}</div>`;
const side = (t, s) => `<div class="side"><p>${esc(s)}</p></div><div class="logo">${icon(t, t.logoIcon, 34, '#fff')}<span>${esc(t.brand)}</span></div>`;
const inner = (t, p, body) => `<div class="wall"></div>${rail(t)}${side(t, p.side)}<div class="cont">${body}</div>`;
const bar = (t, s) => `<div class="gbar">${esc(s)}</div>`;

const PAGES = {
  cover: (t, p) => `${room(t)}${prop(t)}<p class="tag">${esc(t.tagline)}</p><div class="tower"></div>${deco(t)}
    <div style="position:absolute;left:0;right:0;top:200px;text-align:center;color:#fff"><p style="font:700 40px '${t.body}'">${esc(p.sub)}</p><h1 class="ct">${esc(p.title).replace(/\n/g, '<br>')}</h1></div><div class="logo" style="left:50%;top:auto;bottom:70px;transform:translateX(-50%)">${icon(t, t.logoIcon, 40, '#fff')}<span>${esc(t.brand)}</span></div>`,
  contents: (t, p) => `${room(t)}${prop(t)}<p class="tag">${esc(t.tagline)}</p><div class="tower" style="left:960px;width:500px"></div><h1 style="position:absolute;left:330px;top:250px;font:400 84px '${t.head}';color:#fff">CONTENTS</h1>
    <div style="position:absolute;left:920px;top:250px;display:flex;flex-direction:column;gap:22px">${p.items.map((x, i) => `<div class="tbar">${i + 1}. ${esc(x)}</div>`).join('')}</div><div class="logo" style="left:1210px;top:auto;bottom:90px;transform:translateX(-50%)">${icon(t, t.logoIcon, 34, '#fff')}<span>${esc(t.brand)}</span></div>`,
  about: (t, p) => inner(t, p, `<p class="lead">${hi(p.lead, t)}</p><div style="display:flex;gap:40px;margin-top:50px"><div class="pnl" style="flex:2">${bar(t, p.histTitle)}<div style="display:flex;justify-content:space-around;padding:60px 20px">${p.hist.map((h) => `<div style="text-align:center;width:300px"><p class="yr">${esc(h[0])}</p><p class="tx">${hiDark(h[1], t)}</p></div>`).join('')}</div></div>
    <div class="pnl" style="flex:1">${bar(t, p.kpiTitle)}<div style="padding:60px 30px;text-align:center">${p.kpi.map((k) => `<p class="tx" style="margin-bottom:30px;font-size:36px">${hiDark(k, t)}</p>`).join('')}</div></div></div>`),
  clients: (t, p) => inner(t, p, `<p class="lead">${hi(p.lead, t)}</p><div class="pnl" style="margin-top:40px;display:flex;flex-wrap:wrap;justify-content:center;gap:56px 70px;padding:70px 60px">${p.clients.map((c, i) => `<div class="cl" style="font-family:'${['Black Han Sans', 'Hahmlet', 'Space Grotesk', 'Jua', 'DM Serif Display', 'IBM Plex Sans KR'][i % 6]}';color:${[t.accent, '#333', t.g1, '#555', t.accent, '#222'][i % 6]}">${icon(t, ['star', 'leaf', 'heart', 'box', 'wave', 'flag'][i % 6], 40, [t.accent, '#333', t.g1, '#555', t.accent, '#222'][i % 6])}<span>${esc(c)}</span></div>`).join('')}</div><p class="note">* 예시로 만든 가상 고객사입니다.</p>`),
  members: (t, p) => inner(t, p, `<p class="lead">${hi(p.lead, t)}</p><div style="display:flex;justify-content:center;gap:40px;margin-top:40px">${p.members.map((m, i) => `<div class="phone"><div class="scr"><svg width="200" height="230" viewBox="0 0 200 230"><defs><linearGradient id="av${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.g1}"/><stop offset="1" stop-color="${t.g2}"/></linearGradient></defs><circle cx="100" cy="80" r="54" fill="url(#av${i})"/><path d="M14,230 Q14,140 100,140 Q186,140 186,230 Z" fill="url(#av${i})"/><g transform="translate(76,56)">${icon(t, m.icon, 48, '#fff').replace('<svg', '<svg x="0" y="0"')}</g></svg></div><p class="mn">${esc(m.name)} <b>${esc(m.role)}</b></p></div>`).join('')}</div><p class="note">* 사람 사진 대신 역할 그림을 썼습니다.</p>`),
  strengths: (t, p) => inner(t, p, `<p class="lead">${hi(p.lead, t)}</p><div class="pnl" style="margin-top:40px;display:flex;justify-content:space-around;padding:50px 30px">${p.items.map((x) => `<div style="width:420px;text-align:center"><div class="ring">${icon(t, x.icon, 92, t.accent)}<p class="rt">${esc(x.title).replace(/\n/g, '<br>')}</p></div><p class="tx" style="margin-top:30px">${hiDark(x.text, t)}</p></div>`).join('')}</div>`),
  work2: (t, p) => inner(t, p, `<p class="sp">${esc(p.en)}</p><p class="lead" style="margin-top:8px;font-size:34px">${esc(p.ko)}</p><div class="meta">${p.meta.map((m) => `<span><i>${esc(m[0])}</i> ${esc(m[1])}</span>`).join('')}</div>
    <div class="pnl" style="margin-top:24px;display:flex;gap:30px;padding:30px">${p.photos.map((f) => f.code ? f.code : photo(f.src, 680, 380, 'border-radius:6px')).join('')}</div>${p.credit ? `<p class="note">${esc(p.credit)}</p>` : ''}`),
  work8: (t, p) => inner(t, p, `<p class="sp">${esc(p.en)}</p><p class="lead" style="margin-top:8px;font-size:32px">${esc(p.ko)}</p><div class="pnl" style="margin-top:30px;display:grid;grid-template-columns:repeat(4,1fr);gap:20px 24px;padding:30px">${p.items.map((x) => `<div>${x.code || photo(x.src, 330, 186, 'border-radius:6px')}<p class="cap">${esc(x.cap)}</p></div>`).join('')}</div><p class="note">${esc(p.credit || '')}</p>`),
  process5: (t, p) => inner(t, p, `<p class="lead" style="font-size:40px">${hi(p.lead, t)}</p><div class="pnl" style="margin-top:40px;padding:40px 30px 50px"><div style="display:flex;margin-bottom:20px">${p.steps.map((s) => `<div class="wk" style="flex:1">${esc(s.wk)}</div>`).join('')}</div>
    <div style="display:flex">${p.steps.map((s, i) => `<div class="chev ${i % 2 ? 'dk' : ''}" style="flex:1;margin-top:${i % 2 ? 0 : 60}px">${icon(t, s.icon, 72, i % 2 ? '#fff' : t.accent)}<p class="cvt">${esc(s.title)}</p><p class="cvx">${esc(s.text)}</p></div>`).join('')}</div></div>`),
  contact: (t, p) => `${room(t)}${prop(t)}<p class="tag">${esc(t.tagline)}</p><div class="tower" style="top:260px;height:820px"></div>${t.deco === 'lights' ? '' : deco(t)}<div style="position:absolute;left:0;right:0;top:110px;text-align:center;color:#fff"><p style="font:700 46px '${t.body}'">${hi(p.lead, t)}</p></div>
    <div style="position:absolute;left:760px;width:400px;top:340px;text-align:center;color:#fff">${p.rows.map((r) => `<p style="font:400 26px '${t.body}';opacity:.85">${esc(r[0])}</p><p style="font:700 36px '${t.body}';border-bottom:2px solid rgba(255,255,255,.6);padding-bottom:14px;margin-bottom:26px">${esc(r[1])}</p>`).join('')}</div>
    <div class="logo" style="left:50%;top:auto;bottom:60px;transform:translateX(-50%)">${icon(t, t.logoIcon, 34, '#fff')}<span>${esc(t.brand)}</span></div>`,
};
function css(t) {
  return `${fontFaces()} *{box-sizing:border-box;margin:0;word-break:keep-all}
  body{width:1920px;height:1080px;overflow:hidden;position:relative;font-family:'${t.body}',sans-serif;background:${t.wall1}}
  .room{position:absolute;inset:0}.tag{position:absolute;left:0;right:0;top:42px;text-align:center;font:400 22px '${t.latin}';letter-spacing:.9em;color:rgba(255,255,255,.75)}
  .tower{position:absolute;left:760px;top:160px;width:400px;height:920px;background:linear-gradient(180deg,${t.g1},${t.g2} 60%,${t.g3});opacity:.92;box-shadow:0 0 60px rgba(0,0,0,.25)}
  .ct{font:400 170px '${t.head}';line-height:1.15;margin-top:30px;text-shadow:0 6px 30px rgba(0,0,0,.25)}
  .logo{position:absolute;right:60px;top:40px;display:flex;align-items:center;gap:12px;color:#fff;font:700 30px '${t.body}'}
  .tbar{width:560px;padding:16px 30px;font:400 42px '${t.body}';color:#2a2a35;background:linear-gradient(90deg,rgba(255,255,255,.92),rgba(255,255,255,.75));border-left:10px solid ${t.g1};border-right:10px solid ${t.g2}}
  .wall{position:absolute;inset:0;background:radial-gradient(circle at 60% 30%,${t.wall2},${t.wall1} 70%)}
  .rail{position:absolute;left:0;right:0;top:0;height:110px;background:linear-gradient(180deg,#00000066,transparent);display:flex;justify-content:space-around;align-items:center;padding:0 260px}.rail i{width:8px;height:30px;background:#fff;opacity:.55;border-radius:4px}
  .side{position:absolute;left:0;top:120px;bottom:0;width:180px;background:linear-gradient(180deg,#fff,${t.tint});display:flex;justify-content:center;padding-top:40px}
  .side p{writing-mode:vertical-rl;font:400 112px '${t.head}';color:${t.accent};letter-spacing:.04em;background:linear-gradient(180deg,${t.g1},${t.accent});-webkit-background-clip:text;background-clip:text;color:transparent}
  .cont{position:absolute;left:280px;right:110px;top:140px;bottom:50px;display:flex;flex-direction:column;justify-content:center}
  .lead{text-align:center;font:400 44px '${t.body}';line-height:1.5;color:#fff}.lead b{font-weight:700}
  .pnl{background:rgba(255,255,255,.9);box-shadow:0 20px 50px rgba(0,0,0,.25)}
  .gbar{background:linear-gradient(90deg,${t.g1},${t.g2});color:#fff;font:700 40px '${t.body}';padding:18px 36px}
  .yr{font:700 44px '${t.latin}';color:${t.accent};margin-bottom:14px}.tx{font:400 32px '${t.body}';line-height:1.5;color:#2a2a35}.tx b{font-weight:700}
  .cl{display:flex;align-items:center;gap:14px;font-size:44px;font-weight:700}.note{position:absolute;right:0;bottom:0;font:400 20px '${t.body}';color:rgba(255,255,255,.75)}
  .phone{width:280px;height:520px;border-radius:30px;background:#fff;border:8px solid #f2f2f2;box-shadow:0 20px 40px rgba(0,0,0,.3);padding:40px 12px 0;position:relative;text-align:center}.scr{height:360px;display:flex;align-items:flex-end;justify-content:center;background:${t.tint};border-radius:12px}
  .mn{font:400 30px '${t.body}';color:#2a2a35;margin-top:24px}.mn b{color:${t.accent}}
  .ring{width:330px;height:330px;margin:0 auto;border-radius:50%;background:#fff;border:16px solid transparent;background-image:linear-gradient(#fff,#fff),linear-gradient(135deg,${t.g1},${t.g2});background-origin:border-box;background-clip:padding-box,border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 0 0 14px rgba(255,255,255,.4)}
  .rt{font:700 36px '${t.body}';color:${t.accent};margin-top:12px;line-height:1.3}
  .sp{text-align:center;font:400 36px '${t.latin}';letter-spacing:.6em;color:#fff}
  .meta{display:flex;justify-content:space-between;margin-top:30px;color:#fff;font:400 26px '${t.body}'}.meta i{font-style:normal;opacity:.7;margin-right:6px}
  .cap{text-align:center;font:400 26px '${t.body}';color:#2a2a35;margin-top:10px}
  .wk{border:3px solid ${t.g1};border-bottom:0;height:24px;margin:0 20px;text-align:center;font:700 28px '${t.body}';color:${t.accent};line-height:0}.wk{background:linear-gradient(#fff,#fff) center 0/110px 40px no-repeat}
  .chev{height:360px;margin-right:-34px;background:${t.tint};clip-path:polygon(0 0,82% 0,100% 50%,82% 100%,0 100%,14% 50%);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 40px 0 70px;text-align:center}
  .chev.dk{background:linear-gradient(135deg,${t.g1},${t.accent})}.cvt{font:700 34px '${t.body}';color:${t.accent};margin-top:14px}.chev.dk .cvt,.chev.dk .cvx{color:#fff}.cvx{font:400 26px '${t.body}';color:#333;margin-top:8px;line-height:1.4}`;
}
export const pageHtml = (t, p) => `<!doctype html><html><head><meta charset="utf-8"><style>${css(t)}</style></head><body>${PAGES[p.type](t, p)}</body></html>`;
export const PAGE_TYPES = Object.keys(PAGES);
