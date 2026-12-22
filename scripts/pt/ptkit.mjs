// CanAG 발표(PT) 틀 키트 — 콘셉트 c01에서 배운 쪽 구조 16가지를 코드로.
// 원본의 글·그림·색 값은 쓰지 않는다. 색은 내용에 맞춰 theme으로 받는다.
// 쓰는 법: import { renderDeck } from './ptkit.mjs'; await renderDeck(theme, pages, outDir)
import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright-core';

const FONT_DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../assets/fonts');
export const FONTS = {
  'Noto Sans KR': 'NotoSansKR_wght_.ttf', 'IBM Plex Sans KR': ['IBMPlexSansKR-Regular.ttf', 'IBMPlexSansKR-Bold.ttf'], 'Gothic A1': ['GothicA1-Regular.ttf', 'GothicA1-Bold.ttf'],
  Hahmlet: 'Hahmlet_wght_.ttf', 'Black Han Sans': 'BlackHanSans-Regular.ttf', Montserrat: 'Montserrat_wght_.ttf', Unbounded: 'Unbounded_wght_.ttf',
  'DM Serif Display': 'DMSerifDisplay-Regular.ttf', 'Space Grotesk': 'SpaceGrotesk_wght_.ttf', 'Gowun Dodum': 'GowunDodum-Regular.ttf', 'Nanum Myeongjo': 'NanumMyeongjo-Regular.ttf', Poppins: ['Poppins-Regular.ttf', 'Poppins-SemiBold.ttf'], 'Do Hyeon': 'DoHyeon-Regular.ttf', Jua: 'Jua-Regular.ttf', Gloock: 'Gloock-Regular.ttf', Italiana: 'Italiana-Regular.ttf', Marcellus: 'Marcellus-Regular.ttf', Limelight: 'Limelight-Regular.ttf', 'Instrument Serif': 'InstrumentSerif-Regular.ttf', 'Bodoni Moda': 'BodoniModa_opsz_wght_.ttf', Lato: 'Lato-Regular.ttf', Galmuri11: 'Galmuri11.ttf', 'Galmuri11 Bold': 'Galmuri11-Bold.ttf', Galmuri14: 'Galmuri14.ttf', 'Great Vibes': 'GreatVibes-Regular.ttf', Archivo: 'Archivo_wdth_wght_.ttf', 'Instrument Serif Italic': 'InstrumentSerif-Italic.ttf', 'Cormorant Garamond': 'CormorantGaramond-W500.ttf', 'Playfair Display': 'PlayfairDisplay-W400.ttf', 'Gowun Batang': ['GowunBatang-Regular.ttf', 'GowunBatang-Bold.ttf'], 'Source Sans 3': 'SourceSans3_wght_.ttf', 'Nanum Gothic': ['NanumGothic-Regular.ttf', 'NanumGothic-ExtraBold.ttf'],
  // 12/19 엔진: 분위기 카드(스윙 등) 글꼴도 PT에서 쓰게
  'Yeon Sung': 'YeonSung-Regular.ttf', 'Song Myung': 'SongMyung-Regular.ttf', 'Abril Fatface': 'AbrilFatface-Regular.ttf', Lobster: 'Lobster-Regular.ttf', Shrikhand: 'Shrikhand-Regular.ttf', 'Poiret One': 'PoiretOne-Regular.ttf', 'Bebas Neue': 'BebasNeue-Regular.ttf', 'Josefin Sans': 'JosefinSans_wght_.ttf', Oswald: 'Oswald_wght_.ttf', Monoton: 'Monoton-Regular.ttf',
};
export function fontFaces() {
  let css = '';
  for (const [fam, f] of Object.entries(FONTS)) {
    const files = Array.isArray(f) ? f : [f];
    files.forEach((file, i) => {
      const w = Array.isArray(f) ? (i ? 700 : 400) : '100 900';
      css += `@font-face{font-family:'${fam}';src:url('file://${FONT_DIR}/${file}');font-weight:${w}}`;
    });
  }
  return css;
}
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const em = (s, t) => esc(s).replace(/\*(.+?)\*/g, `<b style="color:${t.warm}">$1</b>`); // *강조* → 따뜻한 색

// ---------- 공통 장식 ----------
function motif(t, where = 'page') {
  const g = `<defs><linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.warm}"/><stop offset="1" stop-color="${t.cool}"/></linearGradient>
    <filter id="glow"><feGaussianBlur stdDeviation="${t.mode === 'dark' ? 6 : 0}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
  const big = where === 'cover', toc = where === 'contents';
  let d;
  if (toc) {
    if (t.motif === 'wave') { d = ''; for (let x = -40; x <= 900; x += 20) d += `${x === -40 ? 'M' : 'L'}${x},${(430 + 30 * Math.sin(x / 120)).toFixed(1)} `; }
    else if (t.motif === 'track') d = 'M820,-20 L820,300 Q820,400 720,400 L-20,400 M870,-20 L870,310 Q870,450 730,450 L-20,450';
    else d = 'M860,-20 L860,330 Q860,410 780,410 L-20,410';
  } else if (t.motif === 'wave') {
    const y = big ? 700 : 1010, a = big ? 60 : 22; d = '';
    for (let x = -40; x <= 1960; x += 20) d += `${x === -40 ? 'M' : 'L'}${x},${(y + a * Math.sin(x / (big ? 150 : 110))).toFixed(1)} `;
    if (big) { d += ' M-40,780 '; for (let x = -40; x <= 1960; x += 20) d += `L${x},${(780 + 40 * Math.sin(x / 150 + 1.6)).toFixed(1)} `; }
  } else if (t.motif === 'track') {
    d = big ? 'M1960,800 L1460,800 Q1340,800 1340,920 L1340,1100 M1960,850 L1490,850 Q1390,850 1390,950 L1390,1100' : 'M1960,1018 L1420,1018 Q1380,1018 1380,1050 L1380,1100 M1960,1040 L1440,1040 Q1410,1040 1410,1066 L1410,1100';
  } else {
    d = big ? 'M1200,-20 L1200,180 Q1200,260 1280,260 L1760,260 Q1840,260 1840,340 L1840,820 Q1840,900 1760,900 L1100,900 Q1020,900 1020,980 L1020,1100' : 'M1960,40 L1700,40 Q1660,40 1640,64 L1620,90';
  }
  return `<svg class="motif" viewBox="0 0 1920 1080" width="1920" height="1080" style="position:absolute;inset:0;pointer-events:none">${g}<path d="${d}" fill="none" stroke="url(#gl)" stroke-width="${big ? 4 : 3}" filter="url(#glow)" opacity=".95"/></svg>`;
}
const header = (t, p) => p.cat ? `<div class="hdr"><b style="color:${t.warm}">${esc(p.no || '')}</b><span>${esc(p.cat)}</span></div>` : '';
const chap = (t, p, align = 'center') => `<div class="chap" style="text-align:${align}"><p class="cl" style="color:${t.warm}">${esc(p.chapter || '')}</p><h2 class="ttl">${em(p.title, t)}</h2>${p.sub ? `<p class="lead">${esc(p.sub)}</p>` : ''}</div>`;
const insight = (t, label, text) => `<div class="ins"><span class="il">${esc(label)}</span><p>${em(text, t)}</p></div>`;
export const photo = (src, w, h, extra = '') => `<div class="ph" style="width:${w}px;height:${h}px;${extra}"><img src="file://${src}" style="width:100%;height:100%;object-fit:cover"></div>`;
export const icon = (t, k, size = 56, col) => { // 간단한 선 아이콘 (원본 아이콘을 쓰지 않음)
  const c = col || t.text; const s = `stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
  const P = { up: `<path d="M8 40 L22 26 L32 34 L48 16" ${s}/><path d="M38 16 H48 V26" ${s}/>`, people: `<circle cx="22" cy="20" r="8" ${s}/><circle cx="40" cy="22" r="6" ${s}/><path d="M8 46 Q22 30 36 46 M34 46 Q40 36 50 44" ${s}/>`,
    bulb: `<path d="M28 8 Q44 8 44 24 Q44 32 36 38 V44 H20 V38 Q12 32 12 24 Q12 8 28 8 Z" ${s}/><path d="M22 50 H34" ${s}/>`, flag: `<path d="M14 50 V8 M14 10 H44 L38 20 L44 30 H14" ${s}/>`,
    leaf: `<path d="M10 46 Q10 10 48 10 Q48 46 10 46 Z M10 46 L34 22" ${s}/>`, clock: `<circle cx="28" cy="28" r="20" ${s}/><path d="M28 16 V28 L38 34" ${s}/>`,
    box: `<path d="M8 18 L28 8 L48 18 V40 L28 50 L8 40 Z M8 18 L28 28 L48 18 M28 28 V50" ${s}/>`, heart: `<path d="M28 46 Q8 32 8 20 Q8 10 18 10 Q26 10 28 18 Q30 10 38 10 Q48 10 48 20 Q48 32 28 46 Z" ${s}/>`,
    shoe: `<path d="M6 38 Q6 26 14 26 L22 26 L28 18 Q40 30 50 34 Q52 42 46 42 L10 42 Q6 42 6 38 Z" ${s}/>`, wave: `<path d="M6 24 Q14 16 22 24 T38 24 T54 24 M6 38 Q14 30 22 38 T38 38 T54 38" ${s}/>`,
    star: `<path d="M28 8 L33 22 L48 22 L36 31 L40 46 L28 37 L16 46 L20 31 L8 22 L23 22 Z" ${s}/>`, chart: `<path d="M10 46 H48 M16 40 V28 M26 40 V18 M36 40 V24 M46 40 V12" ${s}/>` };
  return `<svg viewBox="0 0 56 56" width="${size}" height="${size}">${P[k] || P.star}</svg>`;
};

// ---------- 쪽 16가지 (비율은 c01 카드의 boxes) ----------
const PAGES = {
  cover: (t, p) => `${motif(t, 'cover')}<div style="position:absolute;left:120px;top:300px;width:1300px">
      <h1 class="big">${esc(p.latin)}</h1><div style="display:flex;align-items:center;gap:22px;margin-top:26px"><p class="kt">${em(p.title, t)}</p>${p.tag ? `<span class="pill" style="background:${t.warm}">${esc(p.tag)}</span>` : ''}</div>
      <p class="lead" style="margin-top:18px;text-align:left">${esc(p.sub || '')}</p></div>
    <div style="position:absolute;left:120px;bottom:100px"><p class="who">${esc(p.who || '')}</p><p class="sm">${esc(p.contact || '')}</p></div>
    <p class="brand" style="right:120px;bottom:100px">${esc(p.brand || '')}</p>`,
  contents: (t, p) => `${motif(t, 'contents')}<div style="position:absolute;left:120px;bottom:180px;width:640px"><h1 class="big" style="font-size:118px"><span style="color:${t.warm}">${esc(p.latin[0])}</span>${esc(p.latin.slice(1))}</h1><p class="lead" style="text-align:left;margin-top:14px">${esc(p.sub || '')}</p></div>
    <div style="position:absolute;left:1000px;top:150px;width:800px">${p.items.map((it, i) => `<div class="toc"><b style="color:${t.warm}">${String(i + 1).padStart(2, '0')}</b><div><p class="tt">${esc(it[0])}</p><p class="sm">${esc(it[1])}</p></div></div>`).join('')}</div>`,
  text_photo: (t, p) => `${header(t, p)}${motif(t)}<div style="position:absolute;left:120px;top:230px;width:760px">${chap(t, p, 'left')}<p class="body" style="margin-top:34px">${em(p.body, t)}</p>
      <div style="display:flex;gap:16px;margin-top:40px">${(p.pills || []).map((x, i) => `<span class="pill" style="background:${i ? t.cool : t.warm}">${esc(x)}</span>`).join('')}</div></div>
    ${photo(p.photo, 820, 640, `position:absolute;left:980px;top:220px;clip-path:polygon(0 0,88% 0,100% 12%,100% 100%,0 100%);outline:3px solid ${t.line}`)}${p.credit ? `<p class="cr" style="left:980px;top:872px">${esc(p.credit)}</p>` : ''}`,
  two_cards: (t, p) => `${header(t, p)}${motif(t)}${chap(t, p)}<div style="position:absolute;left:150px;right:150px;top:420px;display:flex;gap:56px">${p.cards.map((c, i) => {
      const col = i ? t.warm : t.cool; return `<div style="flex:1;position:relative"><div class="cicon">${icon(t, c.icon, 64, col)}</div><div class="card cut" style="border-color:${col}"><span class="pill" style="background:${col}">${esc(c.tag)}</span>
        <p class="ct">${em(c.title, t)}</p><p class="body">${em(c.body, t)}</p><div class="sub">${c.points.map((x) => `<p>· ${esc(x)}</p>`).join('')}</div></div></div>`; }).join('')}</div>`,
  list_rows: (t, p) => `${header(t, p)}${motif(t)}${chap(t, p)}<div style="position:absolute;left:150px;right:150px;top:390px;display:flex;flex-direction:column;gap:30px">${p.rows.map((r, i) => {
      const col = i % 2 ? t.cool : t.warm; return `<div style="display:flex;align-items:center;gap:0"><div class="rl" style="background:${col}"><span class="ri" style="border-color:${col};background:${t.bg}">${icon(t, r.icon, 46, col)}</span>${esc(r.label)}</div>
        <div style="width:90px;height:3px;background:${col}"></div><div class="rb">${em(r.text, t)}</div></div>`; }).join('')}</div>`,
  quote_photo: (t, p) => `${motif(t)}<div style="position:absolute;left:120px;top:250px;width:860px;text-align:center"><p class="q">“</p><p class="qt">${p.lines.map((l, i) => i === p.lines.length - 1 ? `<span style="color:${t.warm}">${esc(l)}</span>` : esc(l)).join('<br>')}</p><p class="q">”</p><p class="sm" style="margin-top:26px">${esc(p.en || '')}</p></div>
    ${photo(p.photo, 820, 700, `position:absolute;right:100px;top:190px;clip-path:polygon(0 8%,30% 8%,36% 0,100% 0,100% 100%,0 100%)`)}${p.credit ? `<p class="cr" style="right:100px;top:900px">${esc(p.credit)}</p>` : ''}`,
  compare: (t, p) => `${header(t, p)}${motif(t)}${chap(t, p)}<div style="position:absolute;left:150px;right:150px;top:400px">
      <div style="display:flex;justify-content:space-between"><div class="ch" style="background:${t.cool}">${esc(p.left)}</div><div class="ch" style="background:${t.warm}">${esc(p.right)}</div></div>
      ${p.rows.map((r) => `<div style="display:flex;align-items:center;margin-top:22px"><div class="cb">${esc(r[0])}</div><div class="cln"></div><span class="kw">${esc(r[1])}</span><div class="cln"></div><div class="cb">${esc(r[2])}</div></div>`).join('')}
      <div style="margin-top:40px">${insight(t, p.insightLabel || '정리', p.insight)}</div></div>`,
  venn3: (t, p) => { const cs = [t.cool, t.warm, t.cool]; return `${header(t, p)}${motif(t)}${chap(t, p)}<svg style="position:absolute;left:260px;top:380px" width="1400" height="470" viewBox="0 0 1400 470">
      <ellipse cx="700" cy="245" rx="680" ry="215" fill="none" stroke="${t.line}" stroke-dasharray="8 10" stroke-width="3"/>
      ${[330, 700, 1070].map((x, i) => `<circle cx="${x}" cy="245" r="200" fill="${cs[i]}" fill-opacity="${t.mode === 'dark' ? .55 : .3}" stroke="${cs[i]}" stroke-width="3"/>`).join('')}
      ${[515, 885].map((x) => `<circle cx="${x}" cy="245" r="26" fill="${t.text}"/><text x="${x}" y="257" text-anchor="middle" font-size="36" font-weight="700" fill="${t.bg}">+</text>`).join('')}</svg>
      ${p.items.map((it, i) => `<div style="position:absolute;left:${260 + [330, 700, 1070][i] - 160}px;top:410px;width:320px;text-align:center"><span class="pt" style="border-color:${t.text}">${esc(it.k)}</span><div style="margin-top:46px">${icon(t, it.icon, 60)}</div><p class="ct" style="margin:10px 0 6px">${esc(it.title)}</p><p class="sm" style="color:${t.text}">${esc(it.text)}</p></div>`).join('')}
      <div style="position:absolute;left:150px;right:150px;bottom:70px">${insight(t, p.insightLabel || '핵심', p.insight)}</div>`; },
  swot: (t, p) => { const L = ['S', 'W', 'O', 'T'], c = [t.cool, t.warm, t.warm, t.cool]; const arc = (a0, a1, r0, r1) => { const f = (a, r) => [960 + r * Math.cos(a), 640 + r * Math.sin(a)];
      const [x0, y0] = f(a0, r1), [x1, y1] = f(a1, r1), [x2, y2] = f(a1, r0), [x3, y3] = f(a0, r0); return `M${x0},${y0} A${r1},${r1} 0 0 1 ${x1},${y1} L${x2},${y2} A${r0},${r0} 0 0 0 ${x3},${y3} Z`; };
    const ang = [[Math.PI, 1.5 * Math.PI], [1.5 * Math.PI, 2 * Math.PI], [.5 * Math.PI, Math.PI], [0, .5 * Math.PI]];
    return `${header(t, p)}${motif(t)}${chap(t, p)}<svg style="position:absolute;left:0;top:0" width="1920" height="1080">${ang.map((a, i) => `<path d="${arc(a[0] + .03, a[1] - .03, 92, 225)}" fill="${c[i]}"/>`).join('')}
      <circle cx="960" cy="640" r="86" fill="${t.panel}" stroke="${t.line}" stroke-width="3"/><text x="960" y="654" text-anchor="middle" font-size="40" font-weight="700" fill="${t.text}" font-family="${t.latin}">SWOT</text>
      ${ang.map((a, i) => { const m = (a[0] + a[1]) / 2; return `<text x="${960 + 160 * Math.cos(m)}" y="${652 + 160 * Math.sin(m)}" text-anchor="middle" font-size="54" font-weight="800" fill="#fff" font-family="${t.latin}">${L[i]}</text>`; }).join('')}</svg>
      ${p.items.map((it, i) => `<div class="card" style="position:absolute;${i % 2 ? 'right' : 'left'}:130px;top:${i < 2 ? 400 : 700}px;width:560px;padding:26px 32px"><p class="cl" style="color:${c[i]};margin:0 0 6px">${esc(it.k)}</p><p class="ct" style="margin:0 0 8px">${em(it.title, t)}</p><p class="sm" style="color:${t.text}">${esc(it.text)}</p></div>`).join('')}`; },
  line_kpi: (t, p) => { const v = p.values, mx = Math.max(...v) * 1.15, W = 1060, H = 480, X0 = 0; const pts = v.map((y, i) => [X0 + i * W / (v.length - 1), H - y / mx * H]);
    const line = pts.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');
    return `${header(t, p)}${motif(t)}${chap(t, p)}<div style="position:absolute;left:130px;top:400px;width:520px;display:flex;flex-direction:column;gap:26px">${p.kpis.map((k, i) => `<div class="card" style="padding:26px 30px"><p class="ct" style="margin:0 0 6px;color:${i ? t.cool : t.warm}">${esc(k.label)}</p><p class="sm" style="color:${t.text}">${esc(k.text)}</p><p class="kn">${esc(k.value)}</p></div>`).join('')}</div>
      <svg style="position:absolute;left:720px;top:400px;overflow:visible" width="${W}" height="${H + 60}"><defs><linearGradient id="ar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.warm}" stop-opacity=".55"/><stop offset="1" stop-color="${t.warm}" stop-opacity="0"/></linearGradient></defs>
      ${[0, 1, 2, 3].map((k) => `<line x1="0" x2="${W}" y1="${k * H / 3}" y2="${k * H / 3}" stroke="${t.line}" stroke-opacity=".5"/>`).join('')}
      <path d="${line} L${W},${H} L0,${H} Z" fill="url(#ar)"/><path d="${line}" fill="none" stroke="${t.warm}" stroke-width="4"/>${pts.map((q) => `<circle cx="${q[0]}" cy="${q[1]}" r="8" fill="${t.bg}" stroke="${t.warm}" stroke-width="4"/>`).join('')}
      ${p.xs.map((x, i) => `<text x="${i * W / (v.length - 1)}" y="${H + 44}" text-anchor="middle" font-size="24" fill="${t.sub}">${esc(x)}</text>`).join('')}</svg>
      <div style="position:absolute;left:${720 + W - 250}px;top:330px;width:200px;height:200px;border:3px dashed ${t.text};border-radius:50%;display:flex;align-items:center;justify-content:center"><p class="kn" style="margin:0;font-size:52px">${esc(p.callout)}</p></div>`; },
  cycle4: (t, p) => { const R = 250, cx = 960, cy = 650, pos = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    return `${header(t, p)}${motif(t)}${chap(t, p)}<svg style="position:absolute;left:0;top:0" width="1920" height="1080"><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${t.line}" stroke-width="3" stroke-dasharray="4 10"/><circle cx="${cx}" cy="${cy}" r="${R + 40}" fill="none" stroke="${t.line}" stroke-opacity=".4" stroke-width="2"/>
      <circle cx="${cx}" cy="${cy}" r="150" fill="${t.warm}" ${t.mode === 'dark' ? 'filter="url(#g2)"' : ''}/><defs><filter id="g2"><feGaussianBlur stdDeviation="14" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs></svg>
      <div style="position:absolute;left:${cx - 140}px;top:${cy - 70}px;width:280px;text-align:center;color:#fff"><p class="ct" style="margin:0;color:#fff">${esc(p.center)}</p><p class="sm" style="color:#fff;opacity:.9">${esc(p.centerSub || '')}</p></div>
      ${p.items.map((it, i) => { const a = -Math.PI / 4 * 3 + i * Math.PI / 2, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a); return `<div class="bub" style="left:${x - 56}px;top:${y - 56}px;background:${t.cool}">${icon(t, it.icon, 60, '#fff')}</div>
        <div class="card" style="position:absolute;${pos[i][0] < 0 ? 'left:130px' : 'right:130px'};top:${pos[i][1] < 0 ? 390 : 760}px;width:460px;padding:22px 28px"><p class="ct" style="margin:0 0 6px">${esc(it.title)}</p><p class="sm" style="color:${t.text}">${esc(it.text)}</p></div>`; }).join('')}`; },
  table_photo: (t, p) => `${header(t, p)}${motif(t)}<div style="position:absolute;left:120px;top:190px;width:1080px">${chap(t, p, 'left')}<div style="margin-top:22px">${(p.notes || []).map((n) => `<p class="sm" style="color:${t.text}">· ${esc(n)}</p>`).join('')}</div>
      <table class="tb"><tr>${p.head.map((h, i) => `<th><span class="pill" style="background:${i ? t.warm : t.cool};display:block;text-align:center">${esc(h)}</span></th>`).join('')}</tr>${p.rows.map((r) => `<tr>${r.map((c, i) => `<td style="${i ? '' : `color:${t.text};font-weight:700`}">${em(c, t)}</td>`).join('')}</tr>`).join('')}</table></div>
    ${photo(p.photo, 520, 720, `position:absolute;right:100px;top:190px`)}${p.credit ? `<p class="cr" style="right:100px;top:920px;width:520px">${esc(p.credit)}</p>` : ''}`,
  donut2: (t, p) => { const donut = (vals, cols) => { let a = -Math.PI / 2, out = ''; const tot = vals.reduce((x, y) => x + y, 0); vals.forEach((v, i) => { const b = a + v / tot * 2 * Math.PI, f = (q, r) => [130 + r * Math.cos(q), 130 + r * Math.sin(q)], [x0, y0] = f(a, 120), [x1, y1] = f(b, 120), [x2, y2] = f(b, 66), [x3, y3] = f(a, 66), m = (a + b) / 2, [lx, ly] = f(m, 93);
        out += `<path d="M${x0},${y0} A120,120 0 ${b - a > Math.PI ? 1 : 0} 1 ${x1},${y1} L${x2},${y2} A66,66 0 ${b - a > Math.PI ? 1 : 0} 0 ${x3},${y3} Z" fill="${cols[i]}"/>${v / tot > .08 ? `<text x="${lx}" y="${ly + 8}" text-anchor="middle" font-size="22" font-weight="700" fill="#fff">${Math.round(v / tot * 100)}%</text>` : ''}`; a = b; }); return `<svg width="260" height="260">${out}</svg>`; };
    const cols = [t.warm, t.cool, t.sub];
    return `${header(t, p)}${motif(t)}${chap(t, p)}<div style="position:absolute;left:150px;right:150px;top:390px;display:flex;gap:50px">${p.charts.map((c) => `<div class="card" style="flex:1;padding:28px 34px"><p class="ct" style="margin:0 0 18px">${esc(c.title)}</p><div style="display:flex;align-items:center;justify-content:space-between">
        <div>${c.labels.map((l, i) => `<p class="lg"><i style="background:${cols[i]}"></i>${esc(l)}<b>${c.values[i]}%</b></p>`).join('')}</div>${donut(c.values, cols)}</div></div>`).join('')}</div>
      <div style="position:absolute;left:150px;right:150px;bottom:70px">${insight(t, p.insightLabel || '정리', p.insight)}</div>`; },
  gantt: (t, p) => { const n = p.cols.length, x0 = 430, w = (1790 - x0) / n;
    return `${header(t, p)}${motif(t)}${chap(t, p)}<div style="position:absolute;left:130px;right:130px;top:380px"><div style="display:flex;margin-left:${x0 - 130}px">${p.cols.map((c) => `<div class="gh" style="width:${w - 6}px;background:${t.cool}">${esc(c)}</div>`).join('')}</div>
      ${p.rows.map((r) => `<div style="display:flex;align-items:center;height:76px;border-bottom:2px solid ${t.line}"><p class="ct" style="width:${x0 - 130}px;margin:0;font-size:30px">${esc(r[0])}</p><div style="position:relative;flex:1;height:100%"><div class="gb" style="left:${r[1] * w}px;width:${(r[2] - r[1]) * w - 6}px;background:${t.warm}">${esc(r[3] || '')}</div></div></div>`).join('')}
      <div style="margin-top:30px">${insight(t, p.insightLabel || '메모', p.insight)}</div></div>`; },
  org: (t, p) => `${header(t, p)}${motif(t)}${chap(t, p)}<div style="position:absolute;left:0;right:0;top:390px;text-align:center"><span class="pill" style="background:${t.warm};font-size:34px;padding:12px 40px">${esc(p.lead)}</span></div>
    <svg style="position:absolute;left:0;top:0" width="1920" height="1080"><path d="M960,460 V500 M520,500 H1400 M520,500 V530 M1400,500 V530" stroke="${t.line}" stroke-width="3" fill="none"/></svg>
    <div style="position:absolute;left:150px;right:150px;top:530px;display:flex;gap:60px">${p.groups.map((g) => `<div class="card" style="flex:1;padding:0;overflow:hidden"><p class="gh" style="background:${t.cool};margin:0;padding:14px;font-size:30px">${esc(g.name)}</p><div style="display:flex;justify-content:space-around;padding:34px 20px 30px">
      ${g.members.map((m) => `<div style="text-align:center"><div class="bub" style="position:static;margin:0 auto;background:${t.bg2};border:3px solid ${t.cool}">${icon(t, m.icon, 56, t.text)}</div><p class="ct" style="margin:14px 0 0;font-size:30px">${esc(m.name)}</p><p class="sm">${esc(m.role)}</p></div>`).join('')}</div></div>`).join('')}</div>`,
  thanks: (t, p) => `${motif(t, 'cover')}<div style="position:absolute;left:120px;top:250px;width:1200px"><h1 class="big">${esc(p.latin)}</h1><p class="body" style="margin-top:26px">${esc(p.sub || '')}</p>
      <div style="margin-top:60px;display:flex;flex-direction:column;gap:18px">${p.contacts.map((c) => `<div style="display:flex;align-items:center;gap:22px"><span class="pill" style="background:${t.warm};width:160px;text-align:center">${esc(c[0])}</span><p class="body" style="margin:0">${esc(c[1])}</p></div>`).join('')}</div></div>
    <p class="brand" style="right:120px;bottom:100px">${esc(p.brand || '')}</p>`,
};

function css(t) {
  return `${fontFaces()} *{box-sizing:border-box;margin:0;word-break:keep-all}
  body{width:1920px;height:1080px;overflow:hidden;position:relative;background:${t.bgCss || t.bg};color:${t.text};font-family:'${t.body}',sans-serif}
  .hdr{position:absolute;left:60px;top:40px;display:flex;gap:16px;font:400 24px '${t.body}';color:${t.sub};letter-spacing:.06em}
  .chap{position:absolute;left:150px;right:150px;top:150px} .chap .cl, .cl{font:700 26px '${t.latin}';letter-spacing:.22em;margin-bottom:12px}
  .ttl{font:700 66px '${t.head}';line-height:1.2;color:${t.text}} .lead{font:400 28px '${t.body}';color:${t.sub};line-height:1.5;margin-top:16px;text-align:center}
  .text_photo .chap, .table_photo .chap{position:static} .text_photo .ttl{font-size:58px}
  .big{font:${t.latinWeight || 300} 132px '${t.latin}';letter-spacing:.02em;line-height:1;color:${t.text}}
  .kt{font:700 46px '${t.head}'} .who{font:700 26px '${t.latin}';letter-spacing:.1em} .sm{font:400 24px '${t.body}';color:${t.sub};line-height:1.45}
  .brand{position:absolute;font:700 26px '${t.latin}';letter-spacing:.14em;color:${t.text}}
  .pill{display:inline-block;color:#fff;font:700 26px '${t.body}';padding:8px 26px;border-radius:40px}
  .body{font:400 30px '${t.body}';line-height:1.6;color:${t.text}} .body b{font-weight:700}
  .toc{display:flex;gap:40px;padding:26px 0;border-bottom:2px solid ${t.line}} .toc>b{font:700 44px '${t.latin}'} .tt{font:700 38px '${t.head}';margin-bottom:6px}
  .card{background:${t.panel};border:2px solid ${t.line};border-radius:12px;padding:40px 44px 34px;position:relative}
  .card.cut{clip-path:polygon(0 0,calc(100% - 110px) 0,100% 110px,100% 100%,0 100%)} .cicon{position:absolute;right:4px;top:4px;z-index:2;width:84px;height:84px;display:flex;align-items:center;justify-content:center}
  .ct{font:700 36px '${t.head}';line-height:1.3;margin:22px 0 14px;color:${t.text}}
  .sub{margin-top:24px;padding:18px 22px;background:${t.bg2};border-radius:8px} .sub p{font:400 26px '${t.body}';color:${t.text};line-height:1.6}
  .rl{position:relative;width:460px;flex:none;height:96px;border-radius:48px;display:flex;align-items:center;padding-left:118px;font:700 32px '${t.head}';color:#fff}
  .ri{position:absolute;left:-8px;top:-8px;width:112px;height:112px;border-radius:50%;border:4px solid;display:flex;align-items:center;justify-content:center}
  .rb{flex:1;background:${t.panel};border:2px solid ${t.line};border-radius:12px;padding:22px 34px;font:400 30px '${t.body}';line-height:1.45}
  .q{font:700 120px '${t.latin}';line-height:.6;color:${t.text};height:60px} .qt{font:700 68px '${t.head}';line-height:1.35;margin:30px 0}
  .ph{overflow:hidden;border-radius:10px} .cr{position:absolute;font:400 16px '${t.body}';color:${t.sub}}
  .ch{width:560px;text-align:center;color:#fff;font:700 34px '${t.latin}';letter-spacing:.1em;padding:16px;border-radius:10px}
  .cb{width:560px;flex:none;border:2px solid ${t.line};background:${t.panel};border-radius:10px;padding:18px 24px;font:400 28px '${t.body}';text-align:center}
  .cln{flex:1;height:2px;background:${t.line}} .kw{flex:none;border:2px solid ${t.text};border-radius:40px;padding:8px 28px;font:700 26px '${t.body}'}
  .ins{display:flex;align-items:center;gap:30px;background:${t.panel};border:2px solid ${t.line};border-radius:10px;padding:18px 26px} .ins p{font:400 28px '${t.body}';line-height:1.45}
  .il{flex:none;border:2px solid ${t.text};padding:8px 22px;font:700 24px '${t.body}';letter-spacing:.08em}
  .pt{display:inline-block;border:2px solid;border-radius:30px;padding:4px 20px;font:700 22px '${t.latin}';background:${t.bg}}
  .kn{font:800 76px '${t.latin}';color:${t.text};margin-top:10px}
  .bub{position:absolute;width:112px;height:112px;border-radius:50%;display:flex;align-items:center;justify-content:center}
  .tb{width:100%;border-collapse:separate;border-spacing:0 0;margin-top:30px} .tb th{padding:0 6px 14px} .tb td{padding:18px 10px;text-align:center;font:400 28px '${t.body}';border-bottom:2px solid ${t.line};color:${t.sub}}
  .tb tr:nth-child(even) td{background:${t.panel}}
  .lg{font:400 28px '${t.body}';display:flex;align-items:center;gap:14px;margin:14px 0;width:330px} .lg i{width:22px;height:22px;border-radius:50%} .lg b{margin-left:auto}
  .gh{color:#fff;text-align:center;font:700 26px '${t.body}';padding:12px 0;margin-right:6px;border-radius:6px}
  .gb{position:absolute;top:18px;height:40px;border-radius:20px;color:#fff;font:700 22px '${t.body}';padding:6px 18px;white-space:nowrap}`;
}

export function pageHtml(t, p) { return `<!doctype html><html><head><meta charset="utf-8"><style>${css(t)}</style></head><body class="${p.type}">${PAGES[p.type](t, p)}</body></html>`; }

// 다른 콘셉트 모듈용: htmlOf(p) 가 쪽 HTML 전체를 돌려줌
export async function renderWith(htmlOf, pages, outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome' });
  const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } }); const out = [];
  for (const [i, p] of pages.entries()) {
    const f = path.join(outDir, `${String(i + 1).padStart(2, '0')}-${p.type}.html`); fs.writeFileSync(f, htmlOf(p));
    await pg.goto('file://' + f); await pg.waitForTimeout(250);
    const over = await pg.evaluate(() => { const clipped = (x) => { for (let a = x.parentElement; a && a !== document.body; a = a.parentElement) { if (getComputedStyle(a).overflow !== 'visible') { const q = a.getBoundingClientRect(); if (q.right <= 1922 && q.bottom <= 1082) return true; } } return false; }; return [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > 1922 || r.bottom > 1082) && !e.closest('svg') && !clipped(e); }).map((e) => e.className || e.tagName).slice(0, 3); });
    const png = f.replace('.html', '.png'); await pg.screenshot({ path: png }); out.push({ png, over: over.length ? over : 0 });
  }
  await b.close(); return out;
}
export async function renderDeck(t, pages, outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome' });
  const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } }); const out = [];
  for (const [i, p] of pages.entries()) {
    const f = path.join(outDir, `${String(i + 1).padStart(2, '0')}-${p.type}.html`); fs.writeFileSync(f, pageHtml(t, p));
    await pg.goto('file://' + f); await pg.waitForTimeout(250);
    const over = await pg.evaluate(() => { const clipped = (x) => { for (let a = x.parentElement; a && a !== document.body; a = a.parentElement) { if (getComputedStyle(a).overflow !== 'visible') { const q = a.getBoundingClientRect(); if (q.right <= 1922 && q.bottom <= 1082) return true; } } return false; }; return [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > 1920 || r.bottom > 1080) && !e.closest('svg') && !clipped(e); }).length; });
    const png = f.replace('.html', '.png'); await pg.screenshot({ path: png }); out.push({ png, over });
  }
  await b.close(); return out;
}
export const PAGE_TYPES = Object.keys(PAGES);
