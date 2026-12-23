// 콘셉트 c21 — "비단 물결 운영 계획": 아주 옅은 한 색 바탕 위에 **반짝이는 비단 리본**(겹친 띠 + 흰 빛줄)이 표지를 가로지르고,
// 안쪽 쪽은 위쪽 옅은 머리띠 + 오른쪽 위 작은 리본. 카드는 반투명 젖빛 유리(흰 테두리 + 색 그림자). 제목은 짙은 색, 둘째 줄 · 강조는 밝은 색.
// 색은 한 색의 4단계(c1 옅은 빛 → c2 밝은 → c3 본색 → c4 가장 짙은)만. 왼쪽 옅은 기둥에 큰 제목을 두는 쪽과 위 머리띠 쪽을 섞는다.
// 원본(운영자가 미리캔버스에서 보낸 캡처 c21, 병원 운영 계획)에서 배운 것은 구조 · 비율 · 장치뿐. 글 · 그림 · 로고 · 색 값은 쓰지 않는다.
// theme: { brand, c1, c2, c3, c4, bg, ink, grey, head, body, en }
import { fontFaces, esc, icon } from './ptkit.mjs';

const cr = (p) => (p.credit ? `<p class="cr">${esc(p.credit)}</p>` : '');
const ic = (t, k, s, c) => icon(t, k, s, c);
let RID = 0;
// 비단 리본: 1000×600 안에서 그린 띠 세 겹을 늘려 붙인다(flip: 좌우 뒤집기)
export const ribbon = (t, x, y, w, h, o = {}) => { const id = 'rb' + RID++; const f = o.flip ? `transform="translate(1000,0) scale(-1,1)"` : '';
  return `<svg style="position:absolute;left:${x}px;top:${y}px;opacity:${o.op ?? 1}" width="${w}" height="${h}" viewBox="0 0 1000 600" preserveAspectRatio="none"><defs>
    <linearGradient id="${id}a" x1="0" x2="1" y1="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".05"/><stop offset=".35" stop-color="${t.c1}" stop-opacity=".55"/><stop offset=".55" stop-color="#fff" stop-opacity=".95"/><stop offset=".75" stop-color="${t.c2}" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity=".1"/></linearGradient>
    <linearGradient id="${id}b" x1="0" x2="1" y1="1" y2="0"><stop offset="0" stop-color="${t.c2}" stop-opacity="0"/><stop offset=".45" stop-color="${t.c2}" stop-opacity=".45"/><stop offset=".7" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="${t.c1}" stop-opacity=".2"/></linearGradient>
    <filter id="${id}f"><feGaussianBlur stdDeviation="3"/></filter></defs><g ${f}>
    <path d="M-20,560 C250,560 340,230 600,200 S880,60 1020,10 L1020,-60 C880,-10 820,120 580,140 S240,470 -20,470 Z" fill="url(#${id}a)" filter="url(#${id}f)"/>
    <path d="M-20,610 C300,600 420,300 640,260 S900,140 1020,90 L1020,40 C900,90 840,200 620,220 S280,540 -20,560 Z" fill="url(#${id}b)" filter="url(#${id}f)"/>
    <path d="M-20,520 C260,515 360,215 600,175 S880,40 1020,-20" fill="none" stroke="#fff" stroke-width="5" stroke-opacity=".9"/>
    <path d="M-20,585 C300,575 420,285 640,245 S900,120 1020,70" fill="none" stroke="#fff" stroke-width="3" stroke-opacity=".7"/></g></svg>`; };
const glass = (extra = '') => `background:linear-gradient(160deg,rgba(255,255,255,.92),rgba(255,255,255,.66));border:2px solid #fff;border-radius:16px;box-shadow:0 12px 34px rgba(40,70,120,.10);${extra}`;
const logo = (t, x, y, s = 26) => `<p style="position:absolute;left:${x}px;top:${y}px;font:600 ${s}px 'Poppins','${t.body}';color:${t.c3}"><span style="color:${t.c2};margin-right:10px">✚</span>${esc(t.brand)}</p>`;
const foot = (t) => `<p style="position:absolute;left:0;right:0;bottom:30px;text-align:center;font:400 15px 'Poppins';color:#9aa">${esc(t.en)}</p>`;
// 위 머리띠 쪽
const head = (t, p) => `<div style="position:absolute;inset:0;background:${t.bg}"></div><div style="position:absolute;left:0;right:0;top:0;height:268px;background:linear-gradient(180deg,${t.c1}55,${t.bg})"></div>
  ${ribbon(t, 1280, -40, 700, 330, { op: .95 })}
  <h2 style="position:absolute;left:66px;top:76px;font:700 50px '${t.head}';color:${t.c4}">${esc(p.title)}</h2>
  <p style="position:absolute;left:68px;top:162px;width:1500px;font:400 23px '${t.body}';color:#56606e">${esc(p.lead || '')}</p>${foot(t)}`;
// 왼쪽 옅은 기둥 쪽
const side = (t, p) => `<div style="position:absolute;inset:0;background:#fff"></div><div style="position:absolute;left:0;top:0;bottom:0;width:587px;background:linear-gradient(180deg,${t.bg},${t.c1}40);overflow:hidden">${ribbon(t, -200, 640, 900, 460, { op: .9 })}</div>
  <h2 style="position:absolute;left:66px;top:76px;width:480px;font:700 54px/1.3 '${t.head}';color:${t.c4}">${esc(p.title)}</h2>
  <p style="position:absolute;left:68px;top:${p.titleLines === 1 ? 180 : 250}px;width:450px;font:400 23px/1.6 '${t.body}';color:#56606e">${esc(p.lead || '')}</p>${foot(t)}`;
const bullet = (t, xs, col) => xs.map((x) => `<p style="font:400 21px/1.55 '${t.body}';color:${col || '#4a5260'};margin-top:6px">• ${esc(x)}</p>`).join('');

const PAGES = {
  cover: (t, p) => `<div style="position:absolute;inset:0;background:linear-gradient(135deg,#fff,${t.bg} 40%,${t.c1}66)"></div>
    ${ribbon(t, -120, -80, 2200, 1240)}${ribbon(t, 300, 200, 1800, 900, { op: .55, flip: 1 })}
    ${logo(t, 110, 130)}
    <div style="position:absolute;left:1320px;top:110px;font:400 21px/1.9 '${t.body}';color:#4a5260">${p.info.map((r) => `<p><b style="color:${t.c3};margin-right:20px">| ${esc(r[0])}</b>${esc(r[1])}</p>`).join('')}</div>
    <p style="position:absolute;left:112px;top:520px;font:600 46px '${t.head}';color:${t.c2}">${esc(p.kick)}</p>
    <h1 style="position:absolute;left:106px;top:600px;font:600 104px/1.12 'Poppins','${t.head}';color:${t.c2}">${esc(p.t1)}<br><span style="color:${t.c4}">${esc(p.t2)}</span></h1>
    <p style="position:absolute;left:112px;top:880px;font:500 28px '${t.body}';color:#3c4450">${esc(p.sub)}</p>`,
  contents: (t, p) => `<div style="position:absolute;inset:0;background:linear-gradient(135deg,#fff,${t.bg})"></div>${ribbon(t, -200, 380, 1700, 800)}
    <h2 style="position:absolute;left:110px;top:120px;font:500 66px 'Poppins';color:${t.c4}">Table of Contents</h2>
    <p style="position:absolute;left:114px;top:240px;width:600px;font:400 24px/1.6 '${t.body}';color:#56606e">${esc(p.lead)}</p>${logo(t, 110, 900)}
    ${p.items.map((x, i) => `<div style="position:absolute;left:1014px;top:${110 + i * 121}px;width:722px;height:90px;${glass('border-radius:50px')};display:flex;align-items:center;gap:30px;padding:0 44px"><b style="font:600 26px 'Poppins';color:${t.c2}">${String(i + 1).padStart(2, '0')}</b><span style="font:600 27px '${t.body}';color:${t.ink}">${esc(x)}</span></div>`).join('')}`,
  message: (t, p) => `${head(t, p)}<div style="position:absolute;left:67px;top:319px;width:1729px;height:661px;${glass('overflow:hidden')}">
      <div style="position:absolute;left:0;top:0;width:620px;height:661px;overflow:hidden"><img src="file://${p.photo}" style="width:100%;height:100%;object-fit:cover"></div>
      <div style="position:absolute;left:688px;top:80px;width:960px"><p style="font:700 44px/1.45 '${t.head}';color:${t.ink}">${esc(p.h1)}<br><span style="color:${t.c2}">${esc(p.h2a)}</span>${esc(p.h2b)}</p>
        ${p.body.map((x) => `<p style="font:400 24px/1.7 '${t.body}';color:#3c4450;margin-top:26px">${esc(x)}</p>`).join('')}</div>
      <p style="position:absolute;right:70px;bottom:50px;font:400 22px '${t.body}';color:#56606e">${esc(p.sign[0])} <b style="font:700 30px '${t.head}';color:${t.ink};margin-left:14px">${esc(p.sign[1])}</b></p></div>${cr(p)}`,
  vision: (t, p) => `${side(t, { ...p, titleLines: 2 })}
    <div style="position:absolute;left:638px;top:67px;width:1175px;height:228px;${glass('overflow:hidden')}"><b style="position:absolute;left:50px;top:90px;font:700 26px 'Poppins';color:${t.c3};letter-spacing:.1em">VISION</b>
      <div style="position:absolute;left:220px;top:60px;width:640px"><p style="font:700 30px '${t.head}';color:${t.ink}">${esc(p.vision[0])}</p><p style="font:400 22px/1.6 '${t.body}';color:#56606e;margin-top:12px">${esc(p.vision[1])}</p></div>
      <div style="position:absolute;right:0;top:0;width:300px;height:228px;overflow:hidden;-webkit-mask:linear-gradient(90deg,transparent,#000 40%)"><img src="file://${p.photo}" style="width:100%;height:100%;object-fit:cover"></div></div>
    ${p.dirs.map((d, i) => `<div style="position:absolute;left:${638 + i * 299}px;top:325px;width:279px;height:330px;${glass()};text-align:center;padding:30px 20px"><span style="display:inline-block;background:${t.bg};color:${t.c2};border-radius:20px;padding:4px 18px;font:600 17px '${t.body}'">방향 ${String(i + 1).padStart(2, '0')}</span>
      <p style="font:700 30px '${t.head}';color:${t.c4};margin:20px 0 14px">${esc(d[0])}</p><p style="font:400 21px/1.6 '${t.body}';color:#56606e">${esc(d[1])}</p></div>`).join('')}
    <p style="position:absolute;left:640px;top:700px;font:700 28px '${t.head}';color:${t.c4}"><span style="color:${t.c2}">|</span> ${esc(p.valuesT)}</p>
    <div style="position:absolute;left:638px;top:760px;width:1175px;height:240px;${glass()};display:flex;align-items:center">${p.values.map((v, i) => `<div style="flex:1;text-align:center;${i ? 'border-left:2px solid #eef1f6' : ''}"><span style="display:inline-flex;width:96px;height:96px;border-radius:50%;background:${t.bg};align-items:center;justify-content:center">${ic(t, v[1], 46, t.c3)}</span><p style="font:600 24px '${t.body}';color:${t.ink};margin-top:16px">${esc(v[0])}</p></div>`).join('')}</div>${cr(p)}`,
  results: (t, p) => { const mx = Math.max(...p.bars.map((b) => b[1])); return `${head(t, p)}
    <div style="position:absolute;left:84px;top:329px;width:705px;height:650px;${glass()};padding:36px 40px"><p style="font:700 28px '${t.head}';color:${t.ink}"><span style="color:${t.c2}">|</span> ${esc(p.chartT)}</p>
      <div style="position:absolute;left:60px;right:60px;bottom:60px;height:420px;display:flex;align-items:flex-end;justify-content:space-around">${p.bars.map((b, i) => { const last = i === p.bars.length - 1; return `<div style="width:100px;text-align:center"><span style="display:inline-block;${last ? `background:${t.c2};color:#fff` : `background:${t.bg};color:#56606e`};border-radius:14px;padding:3px 12px;font:600 18px '${t.body}';margin-bottom:10px">${esc(b[2])}</span>
        <div style="height:${b[1] / mx * 320}px;border-radius:10px 10px 0 0;background:linear-gradient(180deg,${last ? t.c2 : t.c1 + '99'},${last ? t.c3 : t.bg})"></div><p style="font:400 19px '${t.body}';color:#56606e;margin-top:10px">${esc(b[0])}</p></div>`; }).join('')}</div></div>
    <div style="position:absolute;left:822px;top:329px;width:991px;height:330px;${glass()};padding:30px 40px"><p style="font:700 28px '${t.head}';color:${t.ink}"><span style="color:${t.c2}">|</span> ${esc(p.kpiT)}</p>
      <div style="display:flex;margin-top:34px">${p.kpis.map((k, i) => `<div style="flex:1;display:flex;gap:16px;align-items:center;${i ? 'border-left:2px solid #eef1f6;padding-left:22px' : ''}"><span style="display:inline-flex;width:70px;height:70px;border-radius:50%;background:${t.bg};align-items:center;justify-content:center;flex:none">${ic(t, k[3], 36, t.c3)}</span>
        <div><p style="font:400 18px '${t.body}';color:#56606e">${esc(k[0])}</p><p style="font:700 40px 'Poppins','${t.head}';color:${t.c2}">${esc(k[1])}</p><span style="display:inline-block;background:${t.c3};color:#fff;border-radius:12px;padding:2px 12px;font:500 15px '${t.body}'">${esc(k[2])}</span></div></div>`).join('')}</div></div>
    <div style="position:absolute;left:822px;top:688px;width:991px;height:290px;${glass('overflow:hidden')}"><table style="width:100%;border-collapse:collapse;font:400 22px '${t.body}';color:#3c4450;text-align:center">
      <tr style="background:${t.bg};font-weight:700;color:${t.c4}">${p.table[0].map((c, j) => `<td style="padding:16px;${j === 2 ? `background:${t.c1}55` : ''}">${esc(c)}</td>`).join('')}</tr>
      ${p.table.slice(1).map((r) => `<tr style="border-top:2px solid #eef1f6">${r.map((c, j) => `<td style="padding:17px;${j === 0 ? `font-weight:700;color:${t.c4}` : ''}${j === 2 ? `background:${t.bg};font-weight:700;color:${t.c3}` : ''}">${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`; },
  goals: (t, p) => `${side(t, { ...p, titleLines: 2 })}
    ${p.items.map((g, i) => `<div style="position:absolute;left:628px;top:${60 + i * 325}px;width:1192px;height:290px;${glass()}">
      <div style="position:absolute;left:30px;top:56px;width:360px;text-align:center"><span style="display:inline-block;background:${t.bg};color:${t.c2};border-radius:20px;padding:4px 20px;font:600 18px '${t.body}'">${esc(p.itemLabel || '핵심 목표')} ${String(i + 1).padStart(2, '0')}</span><p style="font:700 36px '${t.head}';color:${t.c4};margin:20px 0 10px">${esc(g[0])}</p><p style="font:400 21px '${t.body}';color:#56606e">${esc(g[1])}</p></div>
      <div style="position:absolute;left:430px;top:52px;width:540px;border-left:2px solid #eef1f6;padding-left:40px">${g[2].map((x) => `<p style="font:400 22px/1.5 '${t.body}';color:#3c4450;margin-bottom:12px"><span style="color:${t.c2}">→</span> ${esc(x)}</p>`).join('')}</div>
      <span style="position:absolute;right:56px;top:80px;display:inline-flex;width:130px;height:130px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,${t.c1}88);align-items:center;justify-content:center">${ic(t, g[3], 66, t.c3)}</span></div>`).join('')}`,
  quad: (t, p) => `${head(t, p)}${p.items.map((q, i) => { const x = i % 2 ? 950 : 67, y = i < 2 ? 329 : 675; return `<div style="position:absolute;left:${x}px;top:${y}px;width:846px;height:302px;${glass()}">
      <div style="position:absolute;left:30px;top:40px;width:220px;text-align:center"><span style="display:inline-flex;width:90px;height:90px;border-radius:50%;background:${t.bg};align-items:center;justify-content:center">${ic(t, q[3], 44, t.c3)}</span><p style="font:700 30px/1.3 '${t.head}';color:${t.c4};margin-top:16px">${esc(q[0])}</p></div>
      <div style="position:absolute;left:280px;top:44px;right:40px;border-left:2px solid #eef1f6;padding-left:30px"><b style="font:700 23px '${t.body}';color:${t.c2}">${esc(q[1])}</b>${bullet(t, q[2])}</div></div>`; }).join('')}`,
  beforeAfter: (t, p) => `${head(t, p)}
    <div style="position:absolute;left:84px;top:330px;width:789px;height:550px;${glass()};text-align:center;padding:40px 50px"><span style="display:inline-block;background:#eef0f3;color:#6a7280;border-radius:20px;padding:5px 22px;font:600 18px '${t.body}'">BEFORE | ${esc(p.a[0])}</span><p style="font:700 34px '${t.head}';color:${t.ink};margin:20px 0 30px">${esc(p.a[1])}</p>
      ${p.a[2].map((x) => `<p style="text-align:left;font:400 22px '${t.body}';color:#6a7280;margin:16px 0"><span style="display:inline-block;width:22px;height:22px;border:2px solid #c3c8d0;border-radius:4px;vertical-align:-4px;margin-right:16px"></span>${esc(x)}</p>`).join('')}</div>
    <span style="position:absolute;left:900px;top:560px;border-top:44px solid transparent;border-bottom:44px solid transparent;border-left:56px solid ${t.c2}"></span>
    <div style="position:absolute;left:990px;top:330px;width:806px;height:550px;${glass(`border:3px solid ${t.c1}`)};text-align:center;padding:40px 50px"><span style="display:inline-block;background:${t.c2};color:#fff;border-radius:20px;padding:5px 22px;font:600 18px '${t.body}'">AFTER | ${esc(p.b[0])}</span><p style="font:700 34px '${t.head}';color:${t.c2};margin:20px 0 30px">${esc(p.b[1])}</p>
      ${p.b[2].map((x) => `<p style="text-align:left;font:500 22px '${t.body}';color:${t.ink};margin:16px 0"><span style="display:inline-block;width:22px;height:22px;background:${t.c3};border-radius:4px;color:#fff;font:700 16px/22px sans-serif;text-align:center;vertical-align:-4px;margin-right:16px">✓</span>${esc(x)}</p>`).join('')}</div>
    <div style="position:absolute;left:84px;top:905px;width:1712px;height:66px;${glass('border-radius:40px')};text-align:center;font:700 24px/62px '${t.head}';color:${t.c4}"><span style="color:${t.c2}">➜</span> ${esc(p.foot)}</div>`,
  venn: (t, p) => `${side(t, { ...p, titleLines: 2 })}
    ${p.circles.map((c, i) => { const [cx, cy] = [[1235, 300], [1041, 590], [1429, 590]][i]; return `<div style="position:absolute;left:${cx - 215}px;top:${cy - 215}px;width:430px;height:430px;border-radius:50%;background:radial-gradient(circle at 40% 35%,rgba(255,255,255,.9),${t.c1}44);border:2px solid #fff;box-shadow:0 14px 40px rgba(40,70,120,.10)"></div>
      <div style="position:absolute;left:${cx - 120}px;top:${cy - (i ? 10 : 110)}px;width:240px;text-align:center"><span style="display:inline-flex;width:70px;height:70px;border-radius:50%;background:#fff;align-items:center;justify-content:center;box-shadow:0 6px 16px rgba(0,0,0,.06)">${ic(t, c[1], 36, t.c3)}</span><p style="font:700 32px '${t.head}';color:${t.c4};margin-top:10px">${esc(c[0])}</p></div>`; }).join('')}
    ${p.notes.map((n, i) => `<div style="position:absolute;left:${[640, 1540, 1000][i]}px;top:${[300, 300, 760][i] - 40}px;width:${i === 2 ? 470 : 280}px;padding:18px 24px;background:#fff;border:2px dashed ${t.c1};border-radius:10px;text-align:center;font:500 20px/1.5 '${t.body}';color:#3c4450">${esc(n)}</div>`).join('')}
    ${p.cards.map((c, i) => `<div style="position:absolute;left:${640 + i * 400}px;top:850px;width:370px;height:150px;${glass()};padding:18px 26px"><b style="font:700 24px '${t.head}';color:${t.c4}">${esc(c[0])}</b>${bullet(t, c[1])}</div>`).join('')}`,
  pyramid: (t, p) => { const n = p.layers.length, H = 640, W = 700, x0 = 74, y0 = 329;
    return `${head(t, p)}<svg style="position:absolute;left:${x0}px;top:${y0}px" width="${W}" height="${H}"><defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="${t.c1}" stop-opacity=".55"/></linearGradient></defs>
      ${p.layers.map((l, i) => { const a = W / 2 * (i * H / n) / H, b = W / 2 * ((i + 1) * H / n - 14) / H, y1 = i * H / n, y2 = (i + 1) * H / n - 14; return `<polygon points="${W / 2 - a},${y1} ${W / 2 + a},${y1} ${W / 2 + b},${y2} ${W / 2 - b},${y2}" fill="url(#pg)" stroke="#fff" stroke-width="3"/>`; }).join('')}</svg>
      ${p.layers.map((l, i) => { const cy = y0 + (i + .62) * H / n - 7; return `<span style="position:absolute;left:${x0 + W / 2 - 30}px;top:${cy - 30}px">${ic(t, l[2], 54, t.c3)}</span>
        <div style="position:absolute;left:${x0 + W / 2 + 60}px;top:${cy}px;width:${180 + i * 30}px;border-top:2px dashed ${t.c1}"></div><span style="position:absolute;left:${x0 + W / 2 + 240 + i * 30}px;top:${cy - 7}px;width:14px;height:14px;border-radius:50%;background:${t.c3}"></span>
        <div style="position:absolute;left:${x0 + W / 2 + 270 + i * 30}px;top:${cy - 44}px;right:${120 - i * 20}px;height:88px;${glass('border-radius:12px')};display:flex;align-items:center;gap:30px;padding:0 34px"><b style="font:700 26px '${t.head}';color:${t.c4};white-space:nowrap">${esc(l[0])}</b><span style="font:400 20px '${t.body}';color:#56606e">${esc(l[1])}</span></div>`; }).join('')}`; },
  hub: (t, p) => `${head(t, p)}<svg style="position:absolute;left:0;top:0" width="1920" height="1080">${[[722, 480], [722, 830], [1158, 480], [1158, 830]].map(([x, y]) => `<path d="M940,655 Q${(940 + x) / 2},${y} ${x},${y}" fill="none" stroke="${t.c1}" stroke-width="2"/>`).join('')}</svg>
    <div style="position:absolute;left:705px;top:420px;width:470px;height:470px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,${t.c1}77 70%,${t.c2}55);border:3px solid #fff;box-shadow:0 20px 50px rgba(40,70,120,.18),inset 0 -20px 50px rgba(255,255,255,.7);display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font:600 50px sans-serif;color:${t.c3}">✚</span><p style="font:700 34px/1.25 'Poppins','${t.head}';color:${t.c4};text-align:center;width:300px">${esc(t.brand)}</p></div>
    ${p.items.map((q, i) => { const x = i % 2 ? 1158 : 67, y = i < 2 ? 329 : 681; return `<div style="position:absolute;left:${x}px;top:${y}px;width:${i % 2 ? 655 : 655}px;height:302px;${glass()};padding:34px 40px"><b style="font:700 28px '${t.head}';color:${t.c4}">${esc(q[0])}</b><p style="font:500 15px 'Poppins';color:#9aa2ae;margin-top:4px;letter-spacing:.06em">${esc(q[1])}</p>
      <span style="position:absolute;right:30px;top:30px;display:inline-flex;width:70px;height:70px;border-radius:14px;background:${t.bg};align-items:center;justify-content:center">${ic(t, q[3], 36, t.c3)}</span><div style="margin-top:20px">${bullet(t, q[2])}</div></div>`; }).join('')}`,
  swot: (t, p) => { const K = [['강점', 'Strengths', 'S'], ['약점', 'Weaknesses', 'W'], ['기회', 'Opportunities', 'O'], ['위협', 'Threats', 'T']];
    return `${head(t, p)}${p.items.map((xs, i) => { const R = i % 2, x = R ? 952 : 74, y = i < 2 ? 329 : 665; return `<div style="position:absolute;left:${x}px;top:${y}px;width:851px;height:302px;${glass()}">
      <div style="position:absolute;${R ? 'right:40px;text-align:right' : 'left:40px'};top:100px;width:170px"><b style="font:700 34px '${t.head}';color:${t.c4}">${K[i][0]}</b><p style="font:500 16px 'Poppins';color:${t.c2}">${K[i][1]}</p></div>
      <div style="position:absolute;left:${R ? 262 : 214}px;top:50px;width:330px">${bullet(t, xs, '#3c4450')}</div></div>`; }).join('')}
      <div style="position:absolute;left:685px;top:423px;width:504px;height:504px;border-radius:50%;background:${t.bg};border:8px solid #fff;box-shadow:0 14px 40px rgba(40,70,120,.14)"></div>
      <div style="position:absolute;left:805px;top:543px;width:264px;height:264px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;text-align:center;white-space:pre-line;font:700 30px/1.35 '${t.head}';color:${t.c4}">${esc(p.core)}</div>
      ${K.map((k, i) => `<b style="position:absolute;left:${i % 2 ? 1085 : 745}px;top:${i < 2 ? 470 : 780}px;font:700 50px 'Poppins';color:${t.c3}">${k[2]}</b>`).join('')}`; },
  roadmap: (t, p) => { const tops = [628, 564, 497, 430], xs = [84, 514, 957, 1393]; return `${head(t, p)}
    <svg style="position:absolute;left:0;top:0" width="1920" height="1080"><defs><linearGradient id="rl" x1="0" x2="1"><stop offset="0" stop-color="${t.c1}"/><stop offset="1" stop-color="${t.c3}"/></linearGradient></defs><path d="M60,560 C500,520 1200,360 1860,268" fill="none" stroke="url(#rl)" stroke-width="6" stroke-linecap="round"/>
      ${xs.map((x, i) => { const cx = x + 200, cy = 560 - (cx - 60) / 1800 * 292 - 10; return `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${tops[i]}" stroke="${t.c1}" stroke-width="2" stroke-dasharray="6 6"/><circle cx="${cx}" cy="${cy}" r="12" fill="${t.c3}" stroke="#fff" stroke-width="4"/>`; }).join('')}</svg>
    ${p.quarters.map((q, i) => `<div style="position:absolute;left:${xs[i]}px;top:${tops[i]}px;width:403px;height:${974 - tops[i]}px;${glass()};padding:0 30px 30px"><div style="margin:0 -30px 20px;padding:18px;border-radius:14px 14px 0 0;background:${t.bg};text-align:center;font:700 26px '${t.head}';color:${t.c4}">${esc(q[0])}</div>
      ${q[1].map((x) => `<p style="font:400 21px '${t.body}';color:#3c4450;margin:12px 0"><span style="display:inline-block;width:20px;height:20px;background:${t.c3};border-radius:4px;color:#fff;font:700 14px/20px sans-serif;text-align:center;margin-right:12px;vertical-align:-3px">✓</span>${esc(x)}</p>`).join('')}</div>`).join('')}`; },
  closing: (t, p) => `<div style="position:absolute;inset:0;background:linear-gradient(180deg,#fff,${t.bg} 60%,${t.c1}55)"></div>${ribbon(t, -150, 620, 2200, 560)}${ribbon(t, 1350, -60, 650, 300, { op: .8 })}
    <div style="position:absolute;left:0;right:0;top:110px;text-align:center"><p style="display:inline-block;font:600 28px 'Poppins','${t.body}';color:${t.c3}"><span style="color:${t.c2};margin-right:10px">✚</span>${esc(t.brand)}</p></div>
    <h1 style="position:absolute;left:0;right:0;top:270px;text-align:center;font:700 76px/1.35 '${t.head}';color:${t.c2}">${esc(p.t1)}<br><span style="color:${t.c4}">${esc(p.t2)}</span></h1>
    <p style="position:absolute;left:0;right:0;top:540px;text-align:center;white-space:pre-line;font:400 28px/1.6 '${t.body}';color:#3c4450">${esc(p.sub)}</p><p style="position:absolute;left:0;right:0;top:660px;text-align:center;font:700 24px '${t.head}';color:${t.c4}">${esc(p.sign)}</p>
    <div style="position:absolute;left:0;right:0;top:930px;display:flex;justify-content:center;gap:60px">${p.contacts.map((c) => `<span style="${glass('border-radius:40px')};padding:14px 40px;font:400 22px '${t.body}';color:#3c4450"><b style="color:${t.c4};margin-right:16px">${esc(c[0])}</b>${esc(c[1])}</span>`).join('')}</div>`,
};
function css(t) {
  return `${fontFaces()} *{box-sizing:border-box;margin:0;word-break:keep-all} body{width:1920px;height:1080px;overflow:hidden;position:relative;font-family:'${t.body}',sans-serif;color:${t.ink}}
  .cr{position:absolute;right:60px;bottom:8px;font:400 15px '${t.body}';color:#888}`;
}
export const pageHtml = (t, p) => `<!doctype html><html><head><meta charset="utf-8"><style>${css(t)}</style></head><body>${PAGES[p.type](t, p)}</body></html>`;
export const PAGE_TYPES = Object.keys(PAGES);
