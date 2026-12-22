// 콘셉트 c22 — "옅은 원 분기 브리핑": 한 색을 아주 옅게 푼 바탕, 위 가는 회색 띠(브랜드 · 주소), 표지 · 장 표지는 가운데 큰 흰 원 + 양옆 흐린 반원.
// 안쪽 쪽은 왼쪽 위 큰 번호(01, 밝은 본색) + 굵은 회색 제목 '장 이름 : 쪽 이름'. 카드는 테두리 없이 위에서 아래로 짙어지는 옅은 본색 면,
// 카드 제목 · 숫자는 밝은 본색, 본문은 회색. 사진은 흑백(현장 · 사람 사진만 색). 색은 한 색의 옅은 단계(c0 바탕 → c1 면 → c2 글자 · 강조 → c3 짙은 강조).
// 원본(운영자가 미리캔버스에서 보낸 캡처 c22, 분기 성과 브리핑)에서 배운 것은 구조 · 비율 · 장치뿐. 글 · 그림 · 로고 · 색 값은 쓰지 않는다. 아치 카드는 쓰지 않는다(12/22 금지).
// theme: { brand, url, c0, c1, c2, c3, ink, grey, head, body }
import { fontFaces, esc, icon } from './ptkit.mjs';

const cr = (p) => (p.credit ? `<p class="cr">${esc(p.credit)}</p>` : '');
const ic = (t, k, s, c) => icon(t, k, s, c);
const ph = (src, x, y, w, h, bw = true, extra = '') => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;overflow:hidden;${extra}"><img src="file://${src}" style="width:100%;height:100%;object-fit:cover;${bw ? 'filter:grayscale(1) contrast(1.05)' : ''}"></div>`;
const card = (t, extra = '') => `background:linear-gradient(180deg,${t.c1}55,${t.c1}bb);border-radius:6px;${extra}`;
const bar = (t) => `<div style="position:absolute;left:0;right:0;top:0;height:50px;background:#e9ecef"></div><p style="position:absolute;left:60px;top:13px;font:700 18px 'Poppins','${t.body}';color:#4a5058"><span style="color:${t.c3}">◣</span> ${esc(t.brand)}</p><p style="position:absolute;right:60px;top:14px;font:400 16px 'Poppins';color:#6a7078">${esc(t.url)}</p>`;
const base = (t) => `<div style="position:absolute;inset:0;background:${t.c0}"></div>`;
const head = (t, p) => `${base(t)}${bar(t)}<p style="position:absolute;left:62px;top:86px;font:700 96px/1 'Poppins';color:${t.c2}">${esc(p.num)}</p>
  <h2 style="position:absolute;left:64px;top:200px;font:700 36px '${t.head}';color:#3f454c">${esc(p.chap)} : ${esc(p.title)}</h2>
  <p style="position:absolute;left:66px;top:260px;width:1100px;font:400 21px/1.6 '${t.body}';color:#6a7078">${esc(p.lead || '')}</p>`;
const glowCircle = (t, cx, cy, r) => `<div style="position:absolute;left:${cx - r}px;top:${cy - r}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;background:radial-gradient(circle,#fff 62%,${t.c1}44 80%,transparent 100%)"></div>`;
// 양옆 물방울(12/22 대표님: "원본은 원 3개가 한 줄로 있고, 가운데 원을 두고 양옆에 실루엣 느낌의 물방울이 있다 — 지금은 스프레이 뿌린 느낌"):
// 가운데 원과 같은 높이 · 비슷한 크기의 원 두 개. 가운데를 향한 쪽 가장자리가 또렷한 그늘이고 바깥쪽으로 갈수록 바탕에 녹는다.
const sideBlobs = (t, cy = 540) => '<div style="position:absolute;inset:0;overflow:hidden">' + [['left:-110px', '90deg'], ['right:-100px', '270deg']].map(([pos, dir]) => `<div style="position:absolute;${pos};top:${cy - 300}px;width:600px;height:600px;border-radius:50%;background:linear-gradient(${dir},${t.c1}00 8%,${t.c1}30 52%,${t.c1}88 88%,${t.c1}55 100%);filter:blur(1.5px)"></div>`).join('') + '</div>';
const txt = (t, s, sz = 20) => `<p style="font:400 ${sz}px/1.65 '${t.body}';color:#6a7078">${esc(s)}</p>`;

const PAGES = {
  cover: (t, p) => `${base(t)}${sideBlobs(t, 470)}${glowCircle(t, 960, 470, 430)}
    <p style="position:absolute;left:0;right:0;top:150px;text-align:center;font:700 34px sans-serif;color:${t.c2};letter-spacing:-4px">ıııııı➡</p>
    <h1 style="position:absolute;left:0;right:0;top:220px;text-align:center;font:800 118px/1.15 '${t.head}';color:${t.c2}">${esc(p.t1)}<br><span style="color:#4a5058;font-weight:700">${esc(p.t2)}</span></h1>
    <p style="position:absolute;left:0;right:0;top:560px;text-align:center;font:500 40px '${t.body}';color:#6a7078">${esc(p.sub)}</p>
    <p style="position:absolute;left:96px;top:950px;font:700 24px 'Poppins','${t.body}';color:#4a5058"><span style="color:${t.c3}">◣</span> ${esc(t.brand)}</p><p style="position:absolute;right:96px;top:952px;font:400 20px 'Poppins';color:#6a7078">${esc(t.url)}</p>`,
  contents: (t, p) => `${base(t)}<div style="position:absolute;left:-520px;top:-120px;width:1300px;height:1300px;border-radius:50%;background:radial-gradient(circle,${t.c1}66,transparent 70%)"></div>
    <p style="position:absolute;left:96px;top:330px;font:700 22px sans-serif;color:${t.c2};letter-spacing:-3px">ıııı➡</p><h2 style="position:absolute;left:96px;top:370px;font:700 58px 'Poppins';color:${t.c2}">CONTENTS</h2>
    <p style="position:absolute;left:98px;top:460px;width:400px;font:400 21px/1.6 '${t.body}';color:#6a7078">${esc(p.lead)}</p>
    <p style="position:absolute;left:96px;top:950px;font:700 22px 'Poppins','${t.body}';color:#4a5058"><span style="color:${t.c3}">◣</span> ${esc(t.brand)}</p>
    ${p.items.map((x, i) => { const row = i < 3 ? 0 : 1, col = row ? i - 3 : i, L = row ? 1060 + col * 260 : 940 + col * 270, T = row ? 560 : 300; return `<div style="position:absolute;left:${L}px;top:${T}px;width:240px;text-align:center;${col ? `border-left:2px solid ${t.c1}` : ''}">
      <p style="font:700 66px 'Poppins';color:${t.c2}">${String(i + 1).padStart(2, '0')}</p><p style="font:700 25px '${t.head}';color:#4a5058;margin-top:10px">${esc(x[0])}</p><p style="font:400 16px/1.4 'Poppins';color:${t.c2};margin-top:8px">${esc(x[1])}</p></div>`; }).join('')}`,
  section: (t, p) => `${base(t)}${sideBlobs(t)}${glowCircle(t, 960, 540, 430)}
    <p style="position:absolute;left:0;right:0;top:250px;text-align:center;font:600 64px 'Poppins';color:${t.c1}">${esc(p.num)}</p>
    <h1 style="position:absolute;left:0;right:0;top:330px;text-align:center;font:800 96px/1.2 '${t.head}';color:${t.c2}">${esc(p.t1)}<br><span style="color:#4a5058;font-weight:700">${esc(p.t2)}</span></h1>
    <p style="position:absolute;left:0;right:0;top:640px;text-align:center;white-space:pre-line;font:400 24px/1.5 'Poppins';color:${t.c2}">${esc(p.en)}</p>`,
  info: (t, p) => `${head(t, p)}${ph(p.photo, 64, 520, 755, 460)}
    ${p.facts.map((f, i) => `<div style="position:absolute;left:${940 + (i % 2) * 455}px;top:${380 + Math.floor(i / 2) * 84}px;width:430px;height:66px;${card(t)};display:flex;align-items:center;gap:24px;padding:0 26px"><span style="font:400 19px '${t.body}';color:#7a8088;width:90px">${esc(f[0])}</span><b style="font:700 26px '${t.head}';color:#3f454c">${esc(f[1])}</b></div>`).join('')}
    <div style="position:absolute;left:940px;top:660px;width:885px;height:320px;background:#fff8;border-radius:6px;padding:26px 36px">${p.list.map((l) => `<p style="display:flex;gap:30px;padding:14px 0;border-bottom:2px solid ${t.c0}"><span style="width:110px;font:400 19px '${t.body}';color:${t.c2}">${esc(l[0])}</span><b style="font:500 23px '${t.body}';color:#3f454c">${esc(l[1])}</b></p>`).join('')}</div>${cr(p)}`,
  stairs: (t, p) => `${head(t, p)}<div style="position:absolute;left:64px;top:860px;width:120px;height:120px;${card(t)};display:flex;align-items:center;justify-content:center">${ic(t, 'chart', 60, t.c2)}</div>
    ${p.items.map((x, i) => { const L = 225 + i * 540, T = 620 - i * 130; return `<div style="position:absolute;left:${L}px;top:${T}px;width:510px;height:${980 - T}px;${card(t)};text-align:center;padding:40px 46px">
      <span style="display:inline-flex;width:56px;height:56px;border-radius:50%;background:#fff;align-items:center;justify-content:center;font:700 24px 'Poppins';color:${t.c2}">${'ABC'[i]}</span><span style="position:absolute;right:20px;top:16px;font:300 34px sans-serif;color:#fff">↗</span>
      <p style="font:700 34px '${t.head}';color:${t.c2};margin:22px 0 20px">${esc(x[0])}</p>${txt(t, x[1], 21)}</div>`; }).join('')}`,
  checkpoints: (t, p) => `${head(t, p)}<div style="position:absolute;left:64px;top:360px;width:1792px;height:84px;background:#fff9;text-align:center;font:600 26px/84px '${t.head}';color:#3f454c">${esc(p.banner)}</div>
    ${p.items.map((x, i) => `<div style="position:absolute;left:${64 + i * 608}px;top:480px;width:576px"><div style="${card(t)};padding:16px;text-align:center;font:500 22px '${t.body}';color:${t.c2}">${esc(x[0])}</div>
      <p style="font:700 28px '${t.head}';color:${t.c2};text-align:center;margin:34px 0 20px">${esc(x[1])}</p><div style="padding:0 30px">${txt(t, x[2], 21)}</div></div>`).join('')}`,
  photoRows: (t, p) => `${head(t, p)}${p.rows.map((r, i) => `${ph(r[2], 64, 380 + i * 310, 470, 270, false)}<div style="position:absolute;left:570px;top:${380 + i * 310}px;width:1286px;height:270px;${card(t)};padding:36px 50px"><p style="font:700 28px '${t.head}';color:${t.c2}">${esc(r[0])}</p><div style="margin-top:16px">${txt(t, r[1], 21)}</div></div>`).join('')}${cr(p)}`,
  field: (t, p) => `${head(t, p)}${p.items.map((x, i) => `${ph(x[1], 64 + i * 608, 380, 576, 380, false)}<div style="position:absolute;left:${64 + i * 608}px;top:780px;width:576px;text-align:center;padding:0 30px"><b style="font:700 26px '${t.head}';color:${t.c2}">${esc(x[0])}</b><div style="margin-top:12px">${txt(t, x[2], 20)}</div></div>`).join('')}${cr(p)}`,
  interview: (t, p) => `${head(t, p)}${p.items.map((x, i) => { const L = 64 + (i % 2) * 900, T = 400 + Math.floor(i / 2) * 290; return `<div style="position:absolute;left:${L}px;top:${T}px;width:860px;height:250px;display:flex;gap:30px;align-items:center">
      <span style="display:inline-flex;width:150px;height:150px;border-radius:50%;background:#fff;box-shadow:0 8px 24px ${t.c1}88;align-items:center;justify-content:center;flex:none">${ic(t, 'people', 70, '#9aa0a8')}</span>
      <div style="flex:1;${card(t, 'border-radius:80px 20px 20px 80px')};padding:34px 46px;height:220px"><b style="font:700 24px '${t.head}';color:${t.c2}">${i % 2 ? 'A' : 'Q'} ${esc(x[0])}</b><div style="margin-top:12px">${txt(t, x[1], 20)}</div></div></div>`; }).join('')}`,
  growth: (t, p) => `${head(t, p)}${p.items.map((x, i) => { const L = 64 + i * 455, T = 680 - i * 90; return `<div style="position:absolute;left:${L}px;top:${T}px;width:430px;height:${1000 - T}px;${card(t, 'border-radius:40px 40px 6px 6px')};text-align:center;padding:44px 34px">
      ${ic(t, x[2], 80, t.c2)}<p style="font:700 28px/1.35 '${t.head}';color:${t.c2};margin:20px 0 16px">${esc(x[0])}</p>${txt(t, x[1], 19)}</div>`; }).join('')}`,
  dome: (t, p) => { const cx = 960, by = 1000; return `${head(t, p)}
    <div style="position:absolute;left:${cx - 320}px;top:${by - 320}px;width:640px;height:640px;border-radius:50%;background:radial-gradient(circle at 50% 100%,${t.c1},${t.c1}55 70%);clip-path:inset(0 0 50% 0)"></div>
    <div style="position:absolute;left:${cx - 330}px;top:${by - 330}px;width:660px;height:660px;border-radius:50%;border:2px dotted ${t.c1};clip-path:inset(0 0 50% 0)"></div>
    <div style="position:absolute;left:${cx - 200}px;top:${by - 180}px;width:400px;text-align:center">${ic(t, 'people', 80, '#fff')}<p style="white-space:pre-line;font:700 28px/1.35 '${t.head}';color:#fff;margin-top:10px">${esc(p.core)}</p></div>
    ${p.items.map((x, i) => { const pos = [[260, 560], [700, 380], [1220, 380], [1660, 560], [360, 790], [1560, 790]][i]; return `<div style="position:absolute;left:${pos[0] - 230}px;top:${pos[1]}px;width:460px;text-align:center"><span style="color:${t.c1};font-size:30px">✦</span><p style="font:700 25px '${t.head}';color:${t.c2};margin:6px 0 10px">${esc(x[0])}</p>${txt(t, x[1], 19)}</div>`; }).join('')}`; },
  results: (t, p) => `${head(t, p)}${ph(p.photo, 64, 380, 560, 600)}
    ${p.items.map((x, i) => `<div style="position:absolute;left:${660 + (i % 2) * 610}px;top:${380 + Math.floor(i / 2) * 310}px;width:585px;height:290px"><div style="${card(t)};padding:14px;text-align:center;font:600 24px '${t.head}';color:${t.c2}">${esc(x[0])}</div><div style="padding:24px 26px">${txt(t, x[1], 20)}</div></div>`).join('')}${cr(p)}`,
  bars: (t, p) => { const mx = Math.max(...p.bars.map((b) => b[1])); return `${head(t, p)}<div style="position:absolute;left:64px;top:380px;width:1792px;height:430px;background:#fff8;border-radius:6px"></div>
    <svg style="position:absolute;left:150px;top:410px" width="1640" height="380">${[0, 1, 2, 3, 4].map((k) => `<line x1="60" x2="1620" y1="${330 - k * 75}" y2="${330 - k * 75}" stroke="${t.c1}" stroke-dasharray="4 6"/><text x="40" y="${336 - k * 75}" text-anchor="end" font-size="18" fill="#9aa0a8" font-family="Poppins">${Math.round(mx / 4 * k)}</text>`).join('')}
      ${p.bars.map((b, i) => { const h = b[1] / mx * 300, x = 140 + i * 300; return `<rect x="${x}" y="${330 - h}" width="190" height="${h}" fill="${i === 0 ? t.c2 : t.c1}"/><text x="${x + 95}" y="${320 - h}" text-anchor="middle" font-size="22" fill="${t.c2}" font-family="Poppins" font-weight="700">${b[1]}</text><text x="${x + 95}" y="365" text-anchor="middle" font-size="20" fill="#6a7078" font-family="${t.body}">${esc(b[0])}</text>`; }).join('')}</svg>
    ${p.notes.map((n, i) => `<div style="position:absolute;left:${64 + i * 608}px;top:850px;width:576px;height:130px;${card(t)};display:flex;align-items:center;justify-content:center;text-align:center;padding:0 40px">${txt(t, n, 21)}</div>`).join('')}`; },
  venn2: (t, p) => `${head(t, p)}${[0, 1].map((i) => `<div style="position:absolute;left:${i ? 920 : 620}px;top:410px;width:420px;height:420px;border-radius:50%;background:${t.c1}aa;display:flex;flex-direction:column;align-items:center;justify-content:center;${i ? 'padding-left:80px' : 'padding-right:80px'}"><b style="font:800 50px 'Poppins';color:#fff">${esc(p.sets[i][0])}</b>${p.sets[i][1].map((k, j) => `<p style="font:600 24px '${t.body}';color:#4a5058;margin-top:6px">${j + 1}. ${esc(k)}</p>`).join('')}</div>`).join('')}
    <span style="position:absolute;left:930px;top:585px;font:300 70px sans-serif;color:#fff">+</span>
    ${p.side.map((s, i) => `<div style="position:absolute;left:${i ? 1400 : 64}px;top:480px;width:450px;height:280px;${card(t, `border-radius:${i ? '140px 6px 6px 140px' : '6px 140px 140px 6px'}`)};text-align:center;padding:50px 70px"><b style="font:700 25px '${t.head}';color:${t.c2}">${esc(s[0])}</b><div style="margin-top:12px">${txt(t, s[1], 19)}</div></div>`).join('')}
    <p style="position:absolute;left:0;right:0;top:880px;text-align:center;font:400 21px/1.6 '${t.body}';color:#6a7078">${esc(p.foot)}</p>`,
  area: (t, p) => { const W = 1240, H = 420, mx = Math.max(...p.vals.map((v) => v[1])) * 1.15, n = p.vals.length, xs = p.vals.map((_, i) => 70 + i * (W - 140) / (n - 1)), ys = p.vals.map((v) => H - v[1] / mx * H); const line = xs.map((x, i) => `${x},${ys[i]}`).join(' ');
    return `${head(t, p)}<div style="position:absolute;left:64px;top:380px;width:1380px;height:600px;background:#fff8;border-radius:6px"></div>
    <svg style="position:absolute;left:110px;top:410px" width="${W + 40}" height="${H + 60}"><defs><linearGradient id="ar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.c1}" stop-opacity=".9"/><stop offset="1" stop-color="${t.c1}" stop-opacity=".2"/></linearGradient></defs>
      <polygon points="${xs[0]},${H} ${line} ${xs[n - 1]},${H}" fill="url(#ar)"/><polyline points="${line}" fill="none" stroke="${t.c2}" stroke-width="3"/>${xs.map((x, i) => `<circle cx="${x}" cy="${ys[i]}" r="7" fill="${t.c2}"/><text x="${x}" y="${ys[i] - 18}" text-anchor="middle" font-size="20" fill="${t.c2}" font-family="Poppins">${esc(p.vals[i][2])}</text><text x="${x}" y="${H + 40}" text-anchor="middle" font-size="19" fill="#7a8088" font-family="${t.body}">${esc(p.vals[i][0])}</text>`).join('')}</svg>
    <p style="position:absolute;left:110px;top:920px;width:1300px;text-align:center;font:400 19px '${t.body}';color:#7a8088">${esc(p.foot)}</p>
    ${p.notes.map((n, i) => `<div style="position:absolute;left:1480px;top:${400 + i * 300}px;width:376px;height:270px;border-radius:135px;${card(t, 'border-radius:135px')};display:flex;flex-direction:column;justify-content:center;text-align:center;padding:0 50px"><b style="font:700 23px '${t.head}';color:${t.c2}">${esc(n[0])}</b><div style="margin-top:8px">${txt(t, n[1], 18)}</div></div>`).join('')}`; },
  donut: (t, p) => { const tot = p.parts.reduce((s, x) => s + x[1], 0), cols = [t.c2, t.c1, t.c3], R = 170, r = 110; let a0 = -Math.PI / 2;
    const arcs = p.parts.map((x, i) => { const a1 = a0 + x[1] / tot * Math.PI * 2, big = a1 - a0 > Math.PI ? 1 : 0, P = (a, rr) => `${210 + rr * Math.cos(a)},${210 + rr * Math.sin(a)}`; const d = `M${P(a0, R)} A${R},${R} 0 ${big} 1 ${P(a1, R)} L${P(a1, r)} A${r},${r} 0 ${big} 0 ${P(a0, r)} Z`; a0 = a1; return `<path d="${d}" fill="${cols[i % 3]}" stroke="#fff" stroke-width="5"/>`; }).join('');
    return `${head(t, p)}<div style="position:absolute;left:64px;top:380px;width:560px;height:600px;${card(t)};text-align:center;padding-top:30px"><b style="font:700 28px '${t.head}';color:${t.c3}">${esc(p.chartT)}</b><svg width="420" height="420" style="margin-top:20px">${arcs}</svg>
      <p style="font:400 18px '${t.body}';color:#6a7078">${p.parts.map((x, i) => `<i style="display:inline-block;width:14px;height:14px;background:${cols[i % 3]};margin:0 6px 0 14px"></i>${esc(x[0])}`).join('')}</p></div>
    ${p.parts.map((x, i) => `<div style="position:absolute;left:${660 + i * 405}px;top:380px;width:380px;height:600px"><div style="${card(t)};padding:14px;text-align:center;font:500 22px '${t.body}';color:${t.c2}">${esc(x[0])}</div>
      <div style="background:#fff8;margin-top:18px;padding:30px;text-align:center"><p style="font:700 64px 'Poppins';color:${t.c2}">${x[1]}%</p><p style="font:500 20px '${t.body}';color:${t.c2}">${esc(x[2])}</p></div><div style="padding:26px 20px">${txt(t, x[3], 19)}</div></div>`).join('')}`; },
  stats4: (t, p) => `${head(t, p)}${ph(p.photo, 735, 380, 450, 600)}
    ${p.items.map((x, i) => { const L = i % 2 ? 1215 : 64, T = i < 2 ? 380 : 690; return `<div style="position:absolute;left:${L}px;top:${T}px;width:641px;height:290px;${card(t)};text-align:center;padding:30px 50px"><p style="font:500 20px '${t.body}';color:${t.c2}">${esc(x[0])}</p><p style="font:800 64px 'Poppins','${t.head}';color:${t.c2};margin:4px 0 10px">${esc(x[1])}</p>${txt(t, x[2], 19)}</div>`; }).join('')}${cr(p)}`,
};
function css(t) {
  return `${fontFaces()} *{box-sizing:border-box;margin:0;word-break:keep-all} body{width:1920px;height:1080px;overflow:hidden;position:relative;font-family:'${t.body}',sans-serif;color:${t.ink}}
  .cr{position:absolute;right:60px;bottom:8px;font:400 15px '${t.body}';color:#888}`;
}
export const pageHtml = (t, p) => `<!doctype html><html><head><meta charset="utf-8"><style>${css(t)}</style></head><body>${PAGES[p.type](t, p)}</body></html>`;
export const PAGE_TYPES = Object.keys(PAGES);
