// 콘셉트 c13 — 파스텔 바깥 바탕 + 검은 테두리 흰 "창" + 위쪽 폴더 꼬리표 4개(지금 장만 흰색 + 아이콘 + 영문 이름).
// 픽셀 글꼴 제목(강조 낱말만 색), 얼굴 있는 캐릭터를 모서리에 반쯤 걸치기, 픽셀 하트 번호 · 반짝이 · 픽셀 화살표, 편집 손잡이 사진.
import { fontFaces, esc, icon, photo } from './ptkit.mjs';
const PX = "'Galmuri11','Galmuri11 Bold',monospace";
// 픽셀 그림: 문자열 격자 → 네모 칸
const grid = (rows, s, map) => rows.map((r, y) => [...r].map((c, x) => (map[c] ? `<rect x="${x * s}" y="${y * s}" width="${s}" height="${s}" fill="${map[c]}"/>` : '')).join('')).join('');
const HEART = ['..##...##..', '.#ww#.#ii#.', '#wwii#iiii#', '#wiiiiiiii#', '#iiiiiiiii#', '.#iiiiiii#.', '..#iiiii#..', '...#iii#...', '....#i#....', '.....#.....'];
export const heart = (t, n, s = 9) => `<span style="position:relative;display:inline-block;width:${11 * s}px;height:${10 * s}px;flex:none"><svg width="${11 * s}" height="${10 * s}">${grid(HEART, s, { '#': '#222', i: t.heart, w: '#fff' })}</svg>${n ? `<b style="position:absolute;left:0;right:0;top:${s * 2.4}px;text-align:center;font:700 ${s * 3}px ${PX};color:#fff">${n}</b>` : ''}</span>`;
const SPARK = ['...#...', '...#...', '..#y#..', '##yyy##', '..#y#..', '...#...', '...#...'];
export const spark = (x, y, s = 7, c = '#ffe14d') => `<svg style="position:absolute;left:${x}px;top:${y}px" width="${7 * s}" height="${7 * s}">${grid(SPARK, s, { '#': c, y: '#fff7b0' })}</svg>`;
const CUR = ['#..........', '##.........', '#w#........', '#ww#.......', '#www#......', '#wwww#.....', '#wwwww#....', '#wwwwww#...', '#wwwwwww#..', '#wwwwwwww#.', '#wwww#####.', '#ww#ww#....', '#w#.#ww#...', '##..#ww#...', '#....#ww#..', '.....#ww#..', '......##...'];
export const cursor = (x, y, s = 8) => `<svg style="position:absolute;left:${x}px;top:${y}px" width="${11 * s}" height="${17 * s}">${grid(CUR, s, { '#': '#111', w: '#fff' })}</svg>`;
// 얼굴 캐릭터: 모양만 바꿔 쓴다(구름 · 빵 · 새싹 · 책)
export function buddy(kind, col, size) {
  const face = (cx, cy, k = 1) => `<circle cx="${cx - 26 * k}" cy="${cy}" r="${7 * k}" fill="#222"/><circle cx="${cx + 26 * k}" cy="${cy}" r="${7 * k}" fill="#222"/><path d="M${cx - 12 * k},${cy + 14 * k} q${12 * k},${14 * k} ${24 * k},0" fill="none" stroke="#222" stroke-width="${5 * k}" stroke-linecap="round"/><ellipse cx="${cx - 46 * k}" cy="${cy + 16 * k}" rx="${12 * k}" ry="${7 * k}" fill="#ff9fb4" opacity=".7"/><ellipse cx="${cx + 46 * k}" cy="${cy + 16 * k}" rx="${12 * k}" ry="${7 * k}" fill="#ff9fb4" opacity=".7"/>`;
  const S = { stroke: '#222', 'stroke-width': 5 }; const st = `stroke="#222" stroke-width="5"`;
  const body = {
    cloud: `<path d="M50,170 C0,170 0,100 50,100 C40,40 120,20 150,70 C180,10 270,30 260,100 C320,100 320,170 270,170 Z" fill="${col}" ${st}/>${face(160, 125)}`,
    bun: `<path d="M30,180 C10,60 90,20 160,20 C230,20 310,60 290,180 Z" fill="${col}" ${st}/><path d="M90,70 q20,-20 40,0 M150,58 q20,-20 40,0 M210,70 q20,-20 40,0" fill="none" stroke="#222" stroke-width="4" opacity=".5"/>${face(160, 125)}`,
    sprout: `<path d="M160,60 C150,20 110,0 80,10 C90,50 130,60 160,60 C170,20 210,0 240,10 C230,50 190,60 160,60" fill="#8fd16a" ${st}/><rect x="40" y="60" width="240" height="130" rx="65" fill="${col}" ${st}/>${face(160, 125)}`,
    book: `<path d="M30,40 Q160,0 160,40 Q160,0 290,40 L290,190 Q160,150 160,190 Q160,150 30,190 Z" fill="${col}" ${st}/><line x1="160" y1="40" x2="160" y2="190" stroke="#222" stroke-width="4"/>${face(160, 120, .8)}`,
  }[kind];
  return `<svg width="${size}" height="${size * 0.65}" viewBox="0 0 320 210">${body}</svg>`;
}
export const handles = (w, h) => [[0, 0], [w, 0], [0, h], [w, h], [w / 2, 0], [w / 2, h]].map(([x, y]) => `<i style="position:absolute;left:${x - 9}px;top:${y - 9}px;width:18px;height:18px;background:#fff;border:3px solid #333"></i>`).join('');
const frame = (t, p, active) => `<div class="out"></div>
  ${t.tabs.map((c, i) => `<div class="tab${i === active ? ' on' : ''}" style="left:${70 + i * 340}px;background:${i === active ? '#fff' : c}">${i === active ? `<span>${p.tabIcon ? icon(t, p.tabIcon, 40, '#222') : ''}</span><em>${esc(p.tab)}</em>` : ''}</div>`).join('')}
  <div class="win"></div>
  <div style="position:absolute;right:30px;top:-6px">${buddy(t.mascotTop, t.mTop, 300)}</div>
  ${p.noBottom ? '' : `<div style="position:absolute;left:-40px;bottom:-70px;transform:rotate(-8deg)">${buddy(t.mascotBot, t.mBot, 380)}</div>`}`;
const ttl = (t, s, y = 210) => `<h2 class="tt" style="top:${y}px">${esc(s).replace(/\*(.+?)\*/g, `<span style="color:${t.a}">$1</span>`)}</h2>`;
const search = (t, s, x, y, w) => `<div class="sb" style="left:${x}px;top:${y}px;width:${w}px"><span>${esc(s)}</span><svg width="44" height="44" viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5" fill="none" stroke="#222" stroke-width="2.4"/><line x1="15" y1="15" x2="21" y2="21" stroke="#222" stroke-width="2.6"/></svg></div>`;
const PAGES = {
  cover: (t, p) => `${frame(t, { ...p, tab: 'Start', tabIcon: 'star' }, 0)}${search(t, p.search, 540, 300, 840)}${spark(380, 400, 8)}${spark(330, 480, 6, '#ffd23d')}
    <p class="big" style="top:420px;color:${t.a}">${esc(p.l1)}</p><p class="big" style="top:590px;color:#111;font-size:150px">${esc(p.l2)}</p>${cursor(1600, 700, 9)}`,
  contents: (t, p) => `${frame(t, { ...p, tab: 'Contents', tabIcon: 'chart' }, 0)}<h2 class="tt" style="left:170px;right:auto;top:240px;font-size:130px">${esc(p.title)}</h2><div style="position:absolute;left:150px;top:420px;width:430px;border-top:4px solid #222"></div><p class="sm" style="position:absolute;left:170px;top:460px;width:430px">${esc(p.lead).replace(/\n/g, '<br>')}</p>
    <div style="position:absolute;left:850px;right:180px;top:230px;display:flex;flex-direction:column;gap:30px">${p.items.map((x, i) => `<div style="display:flex;gap:28px;align-items:flex-start;border-bottom:3px dashed #555;padding-bottom:22px">${heart(t, String(i + 1).padStart(2, '0'), 11)}<div><p style="font:700 50px ${PX};color:#111">${esc(x[0])}</p><p class="sm" style="color:#888;margin-top:6px">${esc(x[1])}</p></div></div>`).join('')}</div>`,
  keyword: (t, p) => `${frame(t, { ...p, tab: 'keyword', tabIcon: 'bulb' }, 0)}${ttl(t, p.title)}<div style="position:absolute;left:260px;right:260px;top:420px;height:280px;border-left:3px solid #999;border-right:3px solid #999"><b class="qm" style="left:-14px;top:-70px">“</b><b class="qm" style="right:-14px;bottom:-110px">”</b><div style="position:absolute;left:70px;right:70px;top:60px;bottom:60px;background:${t.l1};display:flex;align-items:center;justify-content:center;gap:24px;font:400 62px ${PX};color:#111">${icon(t, 'flag', 64, '#111')}${esc(p.msg)}</div></div>
    <p class="sm" style="position:absolute;left:380px;right:380px;top:760px;text-align:center">${esc(p.text)}</p>`,
  image: (t, p) => `${frame(t, { ...p, tab: 'Image', tabIcon: 'box' }, 0)}${ttl(t, p.title)}<p class="sm" style="position:absolute;left:300px;width:640px;top:400px;font-size:28px;line-height:1.75">${esc(p.text)}</p>
    <div style="position:absolute;left:1030px;top:400px;width:640px;height:440px">${photo(p.photo, 640, 440)}${handles(640, 440)}</div>${spark(1700, 780, 6)}${spark(1640, 880, 4)}${p.credit ? `<p class="cr">${esc(p.credit)}</p>` : ''}`,
  compare: (t, p) => `${frame(t, { ...p, tab: 'Compare', tabIcon: 'people', noBottom: 1 }, 1)}${ttl(t, p.title)}<div style="position:absolute;left:-60px;top:560px">${buddy(t.mascotBot, t.mBot, 300)}</div>
    ${p.items.map((x, i) => `<div class="cbox" style="left:${300 + i * 740}px"><p style="font:700 60px ${PX};text-align:center;margin:26px 0 20px">${esc(x.k)}</p><p style="background:${t.b};color:#fff;font:400 34px ${PX};text-align:center;padding:16px 24px;line-height:1.35">${esc(x.head)}</p><ul>${x.list.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>${handles(580, 540)}</div>`).join('')}
    <svg style="position:absolute;left:918px;top:640px" width="80" height="60">${grid(['....#...', '....##..', '#######.', '########', '#######.', '....##..', '....#...'], 9, { '#': '#111' })}</svg>`,
  points: (t, p) => `${frame(t, { ...p, tab: 'Point', tabIcon: 'flag', noBottom: 1 }, 1)}${ttl(t, p.title)}${p.items.map((x, i) => `<div style="position:absolute;left:240px;top:${390 + i * 190}px;width:660px;height:140px;border:4px solid #111;border-radius:70px;display:flex;align-items:center;gap:30px;padding-left:50px"><svg width="54" height="54" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" fill="#fff" stroke="#111" stroke-width="2.6"/><path d="M6 12 l4 4 l9 -11" fill="none" stroke="#111" stroke-width="3"/></svg><span style="font:400 54px ${PX}">${esc(x.k)}</span></div><p class="sm" style="position:absolute;left:960px;right:220px;top:${415 + i * 190}px;font-size:28px">${esc(x.text)}</p>`).join('')}
    <div style="position:absolute;left:60px;bottom:50px;display:flex;gap:6px">${heart(t, '', 6)}${heart(t, '', 6)}${heart(t, '', 6)}</div>`,
  graph: (t, p) => { const W = 1200, H = 300, mx = [1, 2, 4, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000].find((v) => v * 4 >= Math.max(...p.vals) * 1.1) * 4; const X = (i) => 80 + i * (W - 120) / (p.vals.length - 1), Y = (v) => 20 + H - v / mx * H;
    const pts = p.vals.map((v, i) => `${X(i)},${Y(v)}`).join(' ');
    return `${frame(t, { ...p, tab: 'Graph', tabIcon: 'chart' }, 2)}${ttl(t, p.title)}<svg style="position:absolute;left:340px;top:380px" width="${W}" height="${H + 80}">${[0, 1, 2, 3, 4].map((k) => `<line x1="60" x2="${W - 20}" y1="${20 + H * k / 4}" y2="${20 + H * k / 4}" stroke="#ddd"/><text x="48" y="${26 + H * k / 4}" text-anchor="end" font-size="20" font-family="Galmuri11" fill="#666">${Math.round(mx * (1 - k / 4))}</text>`).join('')}
      <polygon points="${X(0)},${20 + H} ${pts} ${X(p.vals.length - 1)},${20 + H}" fill="${t.l2}" opacity=".8"/><polyline points="${pts}" fill="none" stroke="${t.b}" stroke-width="4"/>${p.vals.map((v, i) => `<rect x="${X(i) - 6}" y="${Y(v) - 6}" width="12" height="12" fill="${t.b}"/><text x="${X(i)}" y="${Y(v) - 18}" text-anchor="middle" font-size="26" font-family="Galmuri11" fill="${t.b}">${v}</text><text x="${X(i)}" y="${H + 60}" text-anchor="middle" font-size="24" font-family="Galmuri11" fill="#444">${esc(p.labels[i])}</text>`).join('')}</svg>
      <p class="sm" style="position:absolute;left:360px;right:360px;top:800px;text-align:center">${esc(p.text)}</p>`; },
  image3: (t, p) => `${frame(t, { ...p, tab: '3-Image', tabIcon: 'chart' }, 2)}${ttl(t, p.title)}<div style="position:absolute;left:220px;right:220px;top:400px;display:flex;gap:70px">${p.items.map((x, i) => `<div style="flex:1;position:relative">${photo(x.photo, 440, 320)}<div style="position:absolute;left:-36px;top:-46px">${heart(t, String(i + 1).padStart(2, '0'), 10)}</div><p style="font:700 34px ${PX};text-align:center;margin-top:22px">${esc(x.k)}</p><p class="sm" style="text-align:center;margin-top:8px">${esc(x.text)}</p></div>`).join('')}</div>${p.credit ? `<p class="cr">${esc(p.credit)}</p>` : ''}`,
  layers: (t, p) => { const cols = t.layers; return `${frame(t, { ...p, tab: 'Infographic', tabIcon: 'up' }, 3)}${ttl(t, p.title)}<svg style="position:absolute;left:280px;top:380px" width="520" height="560">${[3, 2, 1, 0].map((i) => { const y = 60 + i * 110; return `<polygon points="260,${y} 500,${y + 90} 260,${y + 180} 20,${y + 90}" fill="${cols[i]}" opacity=".85"/><polygon points="20,${y + 90} 260,${y + 180} 260,${y + 200} 20,${y + 110}" fill="${cols[i]}" opacity=".6"/><polygon points="260,${y + 180} 500,${y + 90} 500,${y + 110} 260,${y + 200}" fill="${cols[i]}" opacity=".45"/>`; }).join('')}</svg>
    ${p.items.map((x, i) => `<div style="position:absolute;left:860px;right:200px;top:${470 + i * 110}px;display:flex;align-items:center;gap:26px"><i style="width:22px;height:22px;border-radius:50%;background:${cols[i]};box-shadow:0 0 0 8px ${cols[i]}44;flex:none"></i><span style="font:400 46px ${PX};flex:none">${esc(x.k)}</span><span class="sm" style="font-size:26px">${esc(x.text)}</span></div>`).join('')}`; },
  end: (t, p) => `${frame(t, { ...p, tab: 'End', tabIcon: 'star' }, 3)}${search(t, 'THANK YOU', 540, 300, 840)}${spark(380, 400, 8)}${spark(330, 480, 6, '#ffd23d')}
    <p class="big" style="top:420px;color:${t.a}">${esc(p.l1)}</p><p class="big" style="top:600px;color:#111;font-size:120px">${esc(p.l2)}</p><p style="position:absolute;left:0;right:0;top:820px;text-align:center;font:400 34px ${PX}">${esc(p.url)}</p>${cursor(1640, 720, 9)}`,
};
function css(t) {
  return `${fontFaces()} *{box-sizing:border-box;margin:0;word-break:keep-all}
  body{width:1920px;height:1080px;overflow:hidden;position:relative;font-family:'${t.body}',sans-serif;color:#222}
  .out{position:absolute;inset:0;background:${t.out}}
  .tab{position:absolute;top:34px;width:320px;height:110px;border:4px solid #222;border-radius:26px 26px 0 0;z-index:1}
  .tab.on{z-index:3;height:118px;border-bottom:none;display:flex;align-items:center;gap:18px;padding:0 0 20px 40px}.tab em{font:400 32px 'Poppins',sans-serif;font-style:normal}
  .win{position:absolute;left:30px;right:30px;top:120px;bottom:30px;background:#fff;border:4px solid #222;border-radius:0 24px 24px 24px;z-index:2}
  body>*:not(.out):not(.tab):not(.win){z-index:4}
  .tt{position:absolute;left:0;right:0;text-align:center;font:700 96px ${PX};color:#111;letter-spacing:.02em}
  .big{position:absolute;left:0;right:0;text-align:center;font:700 140px ${PX};letter-spacing:.02em}
  .sb{position:absolute;height:84px;border:4px solid #222;display:flex;align-items:center;justify-content:space-between;padding:0 24px 0 0}.sb span{flex:1;text-align:center;font:400 38px ${PX}}
  .sm{font:400 26px '${t.body}';line-height:1.6;color:#444}
  .qm{position:absolute;font:700 120px Georgia,serif;color:#999;line-height:1}
  .cbox{position:absolute;top:390px;width:580px;height:540px;border:5px solid #111}.cbox ul{margin:28px 40px;padding-left:24px;font:400 26px '${t.body}';line-height:1.6;color:#333}
  .cr{position:absolute;right:60px;bottom:40px;font:400 16px '${t.body}';color:#888}`;
}
export const pageHtml = (t, p) => `<!doctype html><html><head><meta charset="utf-8"><style>${css(t)}</style></head><body>${PAGES[p.type](t, p)}</body></html>`;
export const PAGE_TYPES = Object.keys(PAGES);
