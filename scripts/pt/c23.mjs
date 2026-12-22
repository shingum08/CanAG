// 콘셉트 c23 — "대괄호 활동 보고": 아주 옅은 한 색 바탕, 제목을 [ 제목 ] 대괄호로 감싸고(괄호만 본색), 바닥에 화살 끝 가는 선 + 로고 + 쪽 번호.
// 표지 · 목차 · 마무리는 모서리에 겹친 각진 유리 조각(옅은 본색 면 여러 장, 흰 빛 테두리). 카드는 흰 둥근 판 + 옅은 그림자, 숫자 · 꼬리표는 본색 알약.
// 색은 한 색의 단계(c1 옅은 빛 → c2 본색 → c3 짙은)와 흰색 · 회색만.
// 원본(운영자가 미리캔버스에서 보낸 캡처 c23, 기관 주요 활동 및 성과)에서 배운 것은 구조 · 비율 · 장치뿐. 글 · 그림 · 로고 · 색 값은 쓰지 않는다.
// theme: { brand, c0, c1, c2, c3, ink, grey, head, body }
import { fontFaces, esc, icon } from './ptkit.mjs';

const cr = (p) => (p.credit ? `<p class="cr">${esc(p.credit)}</p>` : '');
const ic = (t, k, s, c) => icon(t, k, s, c);
const box = (extra = '') => `background:#fff;border-radius:26px;box-shadow:0 12px 34px rgba(30,60,110,.07);${extra}`;
const pill = (t, s, extra = '') => `<span style="display:inline-block;background:${t.c2};color:#fff;border-radius:30px;padding:6px 24px;font:700 21px 'Poppins','${t.body}';${extra}">${esc(s)}</span>`;
const logo = (t, x, y, s = 20) => `<p style="position:absolute;left:${x}px;top:${y}px;font:800 ${s}px 'Poppins','${t.body}';color:${t.ink}"><span style="color:${t.c2};margin-right:8px">⬭</span>${esc(t.brand)}</p>`;
// 각진 유리 조각들 (where: 'tr' 오른쪽 위, 'bl' 왼쪽 아래, 'right' 오른쪽 큰 면)
const shards = (t, where) => { const S = {
  tr: [[1080, -20, 860, 300, '0 0,100% 0,100% 60%,30% 100%', .55], [1500, -20, 440, 380, '20% 0,100% 0,100% 100%,0 45%', .8], [1650, 120, 300, 260, '0 30%,100% 0,100% 100%', .45]],
  bl: [[-20, 820, 560, 280, '0 0,100% 100%,0 100%', .7], [160, 900, 420, 200, '0 100%,100% 40%,100% 100%', .45]],
  right: [[1240, 0, 700, 1100, '55% 0,100% 0,100% 100%,0 100%', .6], [1100, 380, 840, 720, '30% 0,100% 20%,100% 100%,0 100%', .8], [1500, 0, 440, 500, '0 0,100% 0,100% 100%', .35]] }[where];
  return S.map(([x, y, w, h, poly, op]) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;clip-path:polygon(${poly});background:linear-gradient(135deg,${t.c1},${t.c2}55);opacity:${op}"></div>`).join(''); };
const frame = (t, p) => `<div style="position:absolute;inset:0;background:${t.c0}"></div>
  <div style="position:absolute;left:84px;right:84px;top:996px;border-top:2px solid ${t.c1}"></div><span style="position:absolute;right:78px;top:985px;font:400 22px sans-serif;color:${t.c1}">›</span>
  ${logo(t, 84, 1018)}<p style="position:absolute;right:84px;top:1016px;font:700 24px 'Poppins';color:${t.ink}">${esc(p.page || '')}</p>`;
const title = (t, p) => `<h2 style="position:absolute;left:100px;top:100px;font:700 50px '${t.head}';color:${t.ink}"><span style="color:${t.c2};margin-right:34px">[</span>${esc(p.title)}<span style="color:${t.c2};margin-left:34px">]</span></h2>
  ${p.lead ? `<p style="position:absolute;left:104px;top:196px;width:900px;font:400 24px/1.6 '${t.body}';color:#4a5260">${esc(p.lead)}</p>` : ''}`;
const page = (t, p, body) => `${frame(t, p)}${title(t, p)}${body}`;
const txt = (s, sz = 20, col = '#5a6270', extra = '') => `<p style="font:400 ${sz}px/1.6 'Noto Sans KR';color:${col};${extra}">${esc(s)}</p>`;

// 그래프 음영(12/22 대표님: "타원 · 삼각 · 막대 그래프 색이 거의 같아 분간이 안 된다 — 음영을 더 신경 써 달라"):
// 한 색 안에서 짙게 · 본색 · 옅게 · 회색 네 단계로 명도 차이를 크게 벌린다. 막대는 옅은 색 → 짙은 색으로 차례로 짙어진다.
const mix = (a, b, k) => { const q = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = q(a), B = q(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const tones = (t) => [t.c3, t.c2, t.c1, '#cfd6dd'];
const ramp = (t, i, n) => (n < 2 ? t.c2 : i / (n - 1) < .5 ? mix(t.c1, t.c2, i / (n - 1) * 2) : mix(t.c2, t.c3, (i / (n - 1) - .5) * 2));
const PAGES = {
  cover: (t, p) => `<div style="position:absolute;inset:0;background:${t.c0}"></div>${shards(t, 'tr')}${shards(t, 'bl')}
    <p style="position:absolute;left:0;right:0;top:240px;text-align:center;font:600 46px 'Poppins';color:${t.ink}"><span style="color:${t.c2}">[</span>&nbsp;&nbsp;&nbsp;${esc(p.year)}&nbsp;&nbsp;&nbsp;<span style="color:${t.c2}">]</span></p>
    <h1 style="position:absolute;left:0;right:0;top:340px;text-align:center;font:800 108px/1.3 '${t.head}';color:${t.c2}">${esc(p.t1)}<br><span style="color:${t.ink}">${esc(p.t2)}</span></h1>
    <p style="position:absolute;left:0;right:0;top:700px;text-align:center;font:500 26px 'Poppins','${t.body}';color:${t.ink}">${p.meta.map(esc).join('&nbsp;&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;&nbsp;')}</p>
    <div style="position:absolute;left:0;right:0;top:880px;text-align:center">${logo(t, 840, 0, 24).replace('position:absolute;left:840px;top:0px;', 'display:inline-block;')}</div>`,
  contents: (t, p) => `<div style="position:absolute;inset:0;background:${t.c0}"></div>${shards(t, 'right')}
    <h2 style="position:absolute;left:120px;top:100px;font:700 46px 'Poppins';color:${t.ink}"><span style="color:${t.c2};margin-right:30px">[</span>CONTENTS<span style="color:${t.c2};margin-left:30px">]</span></h2>
    ${p.items.map((x, i) => `<p style="position:absolute;left:${i % 2 ? 560 : 140}px;top:${300 + Math.floor(i / 2) * 150}px;font:700 50px 'Poppins';color:${t.c2}">${String(i + 1).padStart(2, '0')}<span style="font:400 40px sans-serif;color:${t.c1};margin:0 28px">|</span><span style="font:500 28px '${t.body}';color:${t.ink}">${esc(x)}</span></p>`).join('')}
    <div style="position:absolute;left:84px;right:84px;top:996px;border-top:2px solid ${t.c1}"></div>${logo(t, 84, 1018)}<p style="position:absolute;right:84px;top:1016px;font:700 24px 'Poppins';color:${t.ink}">01</p>`,
  about: (t, p) => page(t, p, `${shards(t, 'tr').replace(/opacity:\.[0-9]+/g, 'opacity:.35')}
    <div style="position:absolute;left:104px;top:500px;width:760px">${p.facts.map((f) => `<p style="display:flex;gap:40px;margin-bottom:34px"><b style="width:150px;font:700 24px '${t.head}';color:${t.c2}">${esc(f[0])}</b><span style="flex:1;font:400 23px/1.5 '${t.body}';color:#3a414c">${esc(f[1])}</span></p>`).join('')}</div>
    <div style="position:absolute;left:960px;top:330px;width:856px;height:620px;${box()}"><p style="text-align:center;margin-top:46px;font:700 36px 'Poppins','${t.head}';color:${t.ink}">${esc(p.boxT)}</p>
      <div style="position:absolute;left:428px;top:150px;bottom:60px;border-left:2px solid ${t.c0}"></div>
      ${p.two.map((x, i) => `<div style="position:absolute;left:${i ? 428 : 0}px;top:140px;width:428px;text-align:center"><b style="font:700 26px '${t.head}';color:${t.c2}">${esc(x[0])}</b><div style="margin:30px auto;width:150px;height:150px;background:${t.c0};border-radius:16px;display:flex;align-items:center;justify-content:center">${ic(t, x[2], 86, t.c2)}</div>${txt(x[1], 21, '#4a5260', 'padding:0 50px')}</div>`).join('')}</div>`),
  history: (t, p) => page(t, p, `<div style="position:absolute;left:180px;right:180px;top:686px;border-top:3px dotted ${t.c2}"></div>
    ${p.items.map((x, i) => { const cx = 260 + i * 350; return `<div style="position:absolute;left:${cx - 130}px;top:370px;width:260px;height:260px;border-radius:50%;overflow:hidden;box-shadow:0 10px 26px rgba(0,0,0,.12)"><img src="file://${x[2]}" style="width:100%;height:100%;object-fit:cover"></div>
      <span style="position:absolute;left:${cx - 10}px;top:676px;width:20px;height:20px;border-radius:50%;background:${t.c2}"></span><div style="position:absolute;left:${cx - 150}px;top:740px;width:300px;text-align:center">${pill(t, x[0])}${txt(x[1], 21, '#4a5260', 'margin-top:20px')}</div>`; }).join('')}${cr(p)}`),
  org: (t, p) => page(t, p, `<div style="position:absolute;left:870px;top:330px;width:180px;height:76px;background:${t.c2};color:#fff;text-align:center;font:700 30px/76px '${t.head}'">${esc(p.top)}</div><div style="position:absolute;left:870px;top:416px;width:180px;height:66px;background:#fff;text-align:center;font:600 26px/66px '${t.head}';color:${t.c2}">${esc(p.second)}</div>
    <div style="position:absolute;left:959px;top:406px;height:120px;border-left:3px solid ${t.c1}"></div><div style="position:absolute;left:310px;right:310px;top:526px;border-top:3px solid ${t.c1}"></div>
    ${p.teams.map((tm, i) => { const x = 210 + i * 300; return `<div style="position:absolute;left:${x + 99}px;top:526px;height:50px;border-left:3px solid ${t.c1}"></div><div style="position:absolute;left:${x}px;top:576px;width:260px"><div style="background:#fff;border-top:4px solid ${t.c2};text-align:center;padding:16px;font:700 24px '${t.head}';color:${t.c2}">${esc(tm[0])}</div>
      ${tm[1].map((k) => `<div style="margin-top:20px;background:#e9edf3;text-align:center;padding:18px;font:500 21px '${t.body}';color:#4a5260">${esc(k)}</div>`).join('')}</div>`; }).join('')}`),
  usage: (t, p) => { const mx = Math.max(...p.bars.map((b) => b[1])); return page(t, p, `<div style="position:absolute;left:104px;top:520px;width:820px">${p.rows.map((r) => `<p style="display:flex;gap:40px;margin-bottom:40px"><b style="width:90px;font:700 24px '${t.head}';color:${t.c2}">${esc(r[0])}</b><span style="font:400 23px '${t.body}';color:#3a414c">${esc(r[1])}</span></p>`).join('')}</div>
    <div style="position:absolute;left:1010px;top:220px;width:820px;height:740px;${box()};padding:40px 60px"><p style="text-align:center;font:700 30px '${t.head}';color:${t.ink}">${esc(p.chartT)}</p>
      <div style="position:absolute;left:80px;right:80px;bottom:70px;height:500px;display:flex;align-items:flex-end;justify-content:space-around;border-bottom:2px solid #e3e7ee">${p.bars.map((b, i, A) => `<div style="width:110px;text-align:center"><p style="font:600 22px 'Poppins';color:${i === A.length - 1 || i === 0 ? t.c3 : t.c2};margin-bottom:10px">${esc(b[2])}</p><div style="height:${b[1] / mx * 400}px;background:${ramp(t, i, A.length)}"></div></div>`).join('')}</div>
      <div style="position:absolute;left:80px;right:80px;bottom:24px;display:flex;justify-content:space-around">${p.bars.map((b) => `<span style="width:110px;text-align:center;font:600 20px 'Poppins';color:${t.c2}">${esc(b[0])}</span>`).join('')}</div></div>`); },
  reviews: (t, p) => page(t, p, p.items.map((x, i) => { const R = i % 2 === 1, T = 300 + i * 230; return `<span style="position:absolute;${R ? 'left:1700px' : 'left:640px'};top:${T + 30}px;display:inline-flex;width:110px;height:110px;border-radius:50%;background:${R ? t.c1 : t.c2};align-items:center;justify-content:center">${ic(t, 'people', 56, '#fff')}</span>
    <div style="position:absolute;left:${R ? 640 : 790}px;top:${T}px;width:1010px;height:170px;${box('border-radius:12px')};display:flex;align-items:center;padding:0 54px">${txt(x, 24, '#3a414c')}</div>`; }).join('')),
  stats: (t, p) => page(t, p, `<div style="position:absolute;left:104px;top:350px;width:1712px;height:580px;${box()}"><p style="text-align:center;margin-top:44px;font:700 32px '${t.head}';color:${t.ink}">${esc(p.boxT)}</p>
    ${p.items.map((x, i) => `<div style="position:absolute;left:${i * 428}px;top:150px;width:428px;height:380px;text-align:center;${i ? `border-left:3px dotted ${t.c1}` : ''}"><b style="font:700 24px '${t.head}';color:${t.c2}">${esc(x[0])}</b><div style="margin:34px auto;width:130px;height:130px;background:${t.c0};border-radius:16px;display:flex;align-items:center;justify-content:center">${ic(t, x[2], 72, t.c2)}</div><p style="font:800 54px 'Poppins','${t.head}';color:${t.c2}">${esc(x[1])}</p></div>`).join('')}</div>`),
  events: (t, p) => page(t, p, p.items.map((x, i) => `<div style="position:absolute;left:${104 + i * 580}px;top:320px;width:540px;height:620px;${box('overflow:hidden')}"><div style="height:330px;overflow:hidden"><img src="file://${x[2]}" style="width:100%;height:100%;object-fit:cover"></div>
    <p style="text-align:center;margin-top:36px;font:800 30px 'Poppins','${t.head}';color:${t.c2}">${esc(x[0])}</p>${txt(x[1], 22, '#4a5260', 'text-align:center;margin:18px 50px 0')}</div>`).join('') + cr(p)),
  swot: (t, p) => { const K = ['내부 강점', '내부 한계', '외부 기회', '외부 위협'], I = ['flag', 'star', 'bulb', 'box']; return page(t, p, `<div style="position:absolute;left:150px;right:150px;top:640px;border-top:3px dotted ${t.c1}"></div><div style="position:absolute;left:959px;top:320px;height:640px;border-left:3px dotted ${t.c1}"></div>
    ${p.items.map((x, i) => { const L = i % 2 ? 1010 : 150, T = i < 2 ? 330 : 680; return `<div style="position:absolute;left:${L}px;top:${T}px;width:520px"><b style="font:700 30px '${t.head}';color:${t.c2}">${K[i]}</b>${txt(x, 22, '#4a5260', 'margin-top:18px')}</div>
      <div style="position:absolute;left:${L + 560}px;top:${T - 10}px;width:180px;height:180px;${box('border-radius:18px')};display:flex;align-items:center;justify-content:center">${ic(t, I[i], 90, t.c2)}</div>`; }).join('')}`); },
  pyramid: (t, p) => { const W = 920, H = 620, x0 = 110, y0 = 330, n = p.layers.length, cols = tones(t);
    return page(t, p, `<svg style="position:absolute;left:${x0}px;top:${y0}px" width="${W}" height="${H}">${p.layers.map((l, i) => { const y1 = i * H / n + (i ? 8 : 0), y2 = (i + 1) * H / n, a = W / 2 * y1 / H, b = W / 2 * y2 / H; return `<polygon points="${W / 2 - a},${y1} ${W / 2 + a},${y1} ${W / 2 + b},${y2} ${W / 2 - b},${y2}" fill="${cols[i % 4]}"/>`; }).join('')}</svg>
    ${p.layers.map((l, i) => { const cy = y0 + (i + .55) * H / n; return `<div style="position:absolute;left:${x0 + W / 2 + W / 2 * (i + .55) / n + 20}px;top:${cy}px;width:${1100 - (W / 2 * (i + .55) / n)}px;border-top:2px dotted ${t.c1}"></div>
      <span style="position:absolute;left:1166px;top:${cy - 9}px;width:18px;height:18px;border-radius:50%;background:${t.c2};border:4px solid #fff"></span><div style="position:absolute;left:1210px;top:${cy - 26}px;width:620px;display:flex;gap:30px"><b style="font:700 30px '${t.head}';color:${t.c2};white-space:nowrap">${esc(l[0])}</b>${txt(l[1], 21, '#4a5260')}</div>`; }).join('')}`); },
  chevron: (t, p) => { const n = p.steps.length, w = 1712 / n; return page(t, p, `${p.steps.map((s, i) => `<div style="position:absolute;left:${104 + i * w}px;top:340px;width:${w + 40}px;height:140px;background:#fff;clip-path:polygon(0 0,${w - 10}px 0,${w + 40}px 50%,${w - 10}px 100%,0 100%,${i ? 50 : 0}px 50%);display:flex;align-items:center;justify-content:center;font:800 34px 'Poppins';color:${t.c2}">STEP.${i + 1}</div>
    <p style="position:absolute;left:${104 + i * w}px;top:500px;width:${w}px;text-align:center;font:400 30px sans-serif;color:${t.c1}">⌄</p>
    <div style="position:absolute;left:${114 + i * w}px;top:560px;width:${w - 20}px;background:${t.c2};color:#fff;text-align:center;padding:14px;font:700 26px '${t.head}'">${esc(s[0])}</div>
    <div style="position:absolute;left:${124 + i * w}px;top:640px;width:${w - 40}px">${s[1].map((x) => `<p style="font:400 21px '${t.body}';color:#3a414c;margin:12px 0">• ${esc(x)}</p>`).join('')}</div>`).join('')}`); },
  priority: (t, p) => { const cx = 960, by = 960; return page(t, p, [[400, t.c3], [300, t.c2], [200, t.c1]].map(([r, col]) => `<div style="position:absolute;left:${cx - r}px;top:${by - r}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;background:${col};clip-path:inset(0 0 50% 0)"></div>`).join('')
    + `<span style="position:absolute;left:${cx - 30}px;top:${by - 150}px">${ic(t, 'up', 60, '#fff')}</span>
    ${p.layers.map((l, i) => `<p style="position:absolute;left:${cx - 230}px;top:${by - [90, 220, 340][i]}px;width:460px;text-align:center;font:700 25px/1.4 '${t.head}';color:${i ? '#fff' : t.c3}">${esc(l)}</p>`).join('')}
    ${p.sides.map((s, i) => `<div style="position:absolute;${i ? 'left:1430px' : 'left:150px'};top:${i ? 560 : 470}px;width:340px;text-align:center"><b style="font:800 28px 'Poppins';color:${t.c2}">${esc(s[0])}</b>${txt(s[1], 21, '#4a5260', 'margin-top:12px')}</div>
      <svg style="position:absolute;left:0;top:0" width="1920" height="1080"><polyline points="${i ? '1600,540 1600,470 1250,470 1250,560' : '320,560 320,620 560,620 560,760'}" fill="none" stroke="${t.c2}" stroke-width="2"/><circle cx="${i ? 1600 : 320}" cy="${i ? 540 : 560}" r="7" fill="${t.c2}"/></svg>`).join('')}`); },
  closing: (t, p) => `<div style="position:absolute;inset:0;background:${t.c0}"></div>${shards(t, 'tr')}${shards(t, 'bl')}
    <h1 style="position:absolute;left:0;right:0;top:300px;text-align:center;font:800 84px/1.35 '${t.head}';color:${t.c2}">${esc(p.t1)}<br><span style="color:${t.ink}">${esc(p.t2)}</span></h1>
    <p style="position:absolute;left:0;right:0;top:600px;text-align:center;font:700 24px 'Poppins','${t.body}';color:${t.c2}">${esc(p.team)}<span style="color:#9aa;margin:0 24px">|</span><span style="color:${t.ink}">${esc(p.who)}</span></p>
    <p style="position:absolute;left:0;right:0;top:680px;text-align:center;font:400 22px/1.6 '${t.body}';color:#4a5260">${esc(p.sub)}</p>`,
};
function css(t) {
  return `${fontFaces()} *{box-sizing:border-box;margin:0;word-break:keep-all} body{width:1920px;height:1080px;overflow:hidden;position:relative;font-family:'${t.body}',sans-serif;color:${t.ink}}
  .cr{position:absolute;right:60px;bottom:8px;font:400 15px '${t.body}';color:#888}`;
}
export const pageHtml = (t, p) => `<!doctype html><html><head><meta charset="utf-8"><style>${css(t)}</style></head><body>${PAGES[p.type](t, p)}</body></html>`;
export const PAGE_TYPES = Object.keys(PAGES);
