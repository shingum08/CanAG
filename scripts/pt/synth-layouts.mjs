// PT 합성기 쪽 구조 갈래(12/22 오후) — 대표님: "첫 장 모양만 다르고 모든 슬라이드가 다 똑같은 디자인".
// 쪽 종류마다 레퍼런스(c17~c25)에서 본 서로 다른 구조를 3~4가지씩 다시 짰다. 같은 내용(p)을 다른 뼈대로 놓는다.
// 각 갈래: (t 테마, F 판, S 도형, p 쪽 내용) → HTML. 판의 bg · head · box · card, 도형의 node · photo · badge만 쓴다.
import { esc, icon } from './ptkit.mjs';
const ic = (t, k, s, col) => icon(t, k, s, col);
const img = (src, extra = '') => `<img src="file://${src}" style="width:100%;height:100%;object-fit:cover;${extra}">`;

export const VARIANTS = {
  cover: {
    // c24 · c23: 사진 없이 가운데 큰 2줄 제목 + 아래 한 줄 정보
    center: (t, F, S, p) => `${F.bg(t, { ...p, kick: t.brand, cover: 1, shards: 1 })}<div style="position:absolute;left:0;right:0;top:250px;text-align:center">
      <p style="font:500 32px '${t.body}';color:${t.main}">${S.badge(t, p.badge || 'GUIDE')}</p><h1 style="font:${t.coverW || 700} 118px/1.2 '${t.head}';color:${t.ink};margin-top:34px">${esc(p.t1)}<br><span style="color:${t.main}">${esc(p.t2)}</span></h1>
      <p style="font:400 30px '${t.body}';color:${t.ink2};margin-top:40px">${esc(p.sub)}  |  ${esc(p.meta || '')}</p></div>`,
    // 왼쪽 반 사진 꽉 + 오른쪽 글
    split: (t, F, S, p) => `${F.bg(t, { ...p, kick: t.brand, cover: 1 })}<div style="position:absolute;left:0;top:0;width:820px;height:1080px;overflow:hidden">${img(p.photo)}</div>
      <div style="position:absolute;left:820px;top:0;width:14px;height:1080px;background:${t.main}"></div>
      <div style="position:absolute;left:960px;top:280px;width:860px"><p style="font:500 30px '${t.body}';color:${t.main}">${esc(p.sub)}</p>
      <h1 style="font:${t.coverW || 700} 96px/1.2 '${t.head}';color:${t.ink};margin-top:24px">${esc(p.t1)}<br><span style="color:${t.main}">${esc(p.t2)}</span></h1>
      <p style="font:400 28px/1.6 '${t.body}';color:${t.ink2};margin-top:34px">${esc(p.lead || '')}</p>
      <div style="display:flex;gap:20px;align-items:center;margin-top:70px">${S.badge(t, p.badge || 'GUIDE')}<span style="font:400 26px '${t.body}';color:${t.ink2}">${esc(p.meta || '')}</span></div></div>`,
    // 사진 꽉 + 아래 짙은 띠 위 흰 글
    full: (t, F, S, p) => `<div style="position:absolute;inset:0;overflow:hidden">${img(p.photo)}</div><div style="position:absolute;left:0;right:0;bottom:0;height:560px;background:linear-gradient(180deg,rgba(0,0,0,0),${t.ink} 75%)"></div>
      <div style="position:absolute;left:120px;bottom:110px;width:1500px"><p style="font:500 30px '${t.body}';color:#fff;opacity:.85">${esc(p.sub)}</p>
      <h1 style="font:${t.coverW || 700} 110px/1.15 '${t.head}';color:#fff;margin-top:18px">${esc(p.t1)} <span style="color:${t.soft}">${esc(p.t2)}</span></h1>
      <div style="display:flex;gap:20px;align-items:center;margin-top:30px">${S.badge(t, p.badge || 'GUIDE')}<span style="font:400 26px '${t.body}';color:#fff">${esc(p.meta || '')}</span></div></div>
      <p style="position:absolute;left:120px;top:70px;font:800 26px 'Poppins','${t.body}';color:#fff">${esc(t.brand)}</p>`,
  },
  contents: {
    // c23: 왼쪽 큰 제목, 오른쪽 2열 "01 | 제목" 목록
    list2: (t, F, S, p) => { const B = F.box; return `${F.bg(t, p)}<h2 style="position:absolute;left:${B.x}px;top:${B.y - 40}px;font:800 88px 'Poppins','${t.head}';color:${t.main};line-height:1">${esc(p.kick || 'Contents')}</h2><p style="position:absolute;left:${B.x + 4}px;top:${B.y + 70}px;width:440px;font:400 28px/1.5 '${t.body}';color:${t.ink2}">${esc(p.title)}</p>
      <div style="position:absolute;left:${B.x + 620}px;top:${B.y - 40}px;width:${B.w - 620}px;display:grid;grid-template-columns:1fr 1fr;column-gap:60px">${p.items.map((x, i) => `<div style="display:flex;gap:26px;align-items:baseline;padding:30px 0;border-bottom:2px solid ${t.soft}">
        <b style="font:800 44px 'Poppins';color:${t.main}">${String(i + 1).padStart(2, '0')}</b><span style="width:3px;height:34px;background:${t.soft2 || t.soft}"></span><div><p style="font:700 34px '${t.head}';color:${t.ink}">${esc(x[0])}</p><p style="font:400 23px '${t.body}';color:#777;margin-top:6px">${esc(x[1])}</p></div></div>`).join('')}</div>`; },
    // c25: 가는 세로선으로 나눈 칸, 번호 꼬리표 위 · 제목 · 설명
    columns: (t, F, S, p) => { const B = F.box, n = p.items.length; return `${F.bg(t, p)}${F.head(t, p)}<div style="position:absolute;left:${B.x}px;top:${B.y + 30}px;width:${B.w}px;display:flex">${p.items.map((x, i) => `<div style="flex:1;padding:10px 28px;${i ? `border-left:2px dotted ${t.soft2 || t.soft}` : ''}">
        ${S.badge(t, String(i + 1).padStart(2, '0'))}<p style="font:700 ${n > 5 ? 32 : 38}px/1.3 '${t.head}';color:${t.ink};margin-top:30px;min-height:110px">${esc(x[0])}</p><p style="font:400 23px/1.6 '${t.body}';color:#666;margin-top:70px">· ${esc(x[1])}</p></div>`).join('')}</div>`; },
    // c24: 키 큰 기둥 카드, 위 큰 번호 · 제목 · 목록
    pillars: (t, F, S, p) => { const B = F.box, n = p.items.length; return `${F.bg(t, p)}${F.head(t, p)}<div style="position:absolute;left:${B.x}px;top:${B.y}px;width:${B.w}px;display:flex;gap:26px">${p.items.map((x, i) => `<div style="flex:1;height:${B.h - 40}px;${F.card(t)};border-top:10px solid ${i % 2 ? t.mid : t.main};text-align:center;padding:50px 20px">
        <p style="font:300 64px 'Poppins';color:${t.main}">${String(i + 1).padStart(2, '0')}</p><p style="font:700 ${n > 5 ? 30 : 36}px/1.3 '${t.head}';color:${t.ink};margin:22px 0 30px;padding-bottom:28px;border-bottom:2px solid ${t.soft}">${esc(x[0])}</p><p style="font:400 23px/1.6 '${t.body}';color:#666">${esc(x[1])}</p></div>`).join('')}</div>`; },
  },
  cards: {
    // 가로 줄: 도형 아이콘 · 제목 · 설명이 한 줄씩
    rows: (t, F, S, p) => { const B = F.box, n = p.items.length, h = Math.min(170, (B.h - 30) / n - 22); return `${F.bg(t, p)}${F.head(t, p)}<div style="position:absolute;left:${B.x}px;top:${B.y}px;width:${B.w}px">${p.items.map((x, i) => `<div style="height:${h}px;margin-bottom:22px;${F.card(t)};display:flex;align-items:center;gap:44px;padding:0 50px">
        ${S.node(t, ic(t, x[2], 44, i % 2 ? t.mid : t.main), 86)}<p style="width:420px;font:700 38px '${t.head}';color:${t.ink}">${esc(x[0])}</p><p style="flex:1;font:400 27px '${t.body}';color:#555;border-left:3px solid ${t.soft};padding-left:40px">${esc(x[1])}</p></div>`).join('')}</div>`; },
    // c24 · c25: 짙은 머리띠 카드(제목이 띠 안) + 아래 설명
    headband: (t, F, S, p) => { const B = F.box, n = p.items.length; return `${F.bg(t, p)}${F.head(t, p)}<div style="position:absolute;left:${B.x}px;top:${B.y + 20}px;width:${B.w}px;display:flex;gap:30px">${p.items.map((x, i) => `<div style="flex:1;${F.card(t)};overflow:hidden">
        <div style="background:${i === 1 ? t.mid : t.main};color:#fff;padding:26px 30px;display:flex;align-items:center;gap:20px;justify-content:center">${ic(t, x[2], 38, '#fff')}<b style="font:700 34px '${t.head}'">${esc(x[0])}</b></div>
        <p style="font:400 27px/1.7 '${t.body}';color:#444;padding:44px 40px;min-height:${n > 3 ? 220 : 330}px">• ${esc(x[1])}</p></div>`).join('')}</div>`; },
    // c24: 위 큰 도형 원 + 사이 + 기호, 아래 긴 카드
    plusJoin: (t, F, S, p) => { const B = F.box, n = p.items.length, w = (B.w - (n - 1) * 60) / n; return `${F.bg(t, p)}${F.head(t, p)}<div style="position:absolute;left:${B.x}px;top:${B.y}px;width:${B.w}px;display:flex;gap:60px">${p.items.map((x, i) => `<div style="width:${w}px;position:relative">
        ${i ? `<span style="position:absolute;left:-48px;top:70px;width:36px;height:36px;border-radius:50%;background:${t.main};color:#fff;font:700 30px/36px sans-serif;text-align:center">+</span>` : ''}
        <div style="display:flex;justify-content:center;height:190px;align-items:center">${S.node(t, `${ic(t, x[2], 46, i === 1 ? '#fff' : t.main)}<p style="font:700 26px '${t.head}';color:${i === 1 ? '#fff' : t.ink};margin-top:6px">${esc(x[0])}</p>`, 170, i === 1)}</div>
        <div style="${F.card(t)};margin-top:24px;padding:34px 36px;min-height:300px"><p style="font:400 27px/1.7 '${t.body}';color:#444">✔ ${esc(x[1])}</p></div></div>`).join('')}</div>`; },
  },
  process: {
    // c23 · c24: 화살 띠 한 줄(쉐브론) + 아래 카드
    arrowBand: (t, F, S, p) => { const B = F.box, n = p.steps.length, w = B.w / n; return `${F.bg(t, p)}${F.head(t, p)}
      <div style="position:absolute;left:${B.x}px;top:${B.y}px;width:${B.w}px;display:flex">${p.steps.map((s, i) => `<div style="width:${w + 30}px;margin-right:-30px;height:120px;background:${i === n - 1 ? t.main : i % 2 ? t.mid : t.soft2 || t.soft};clip-path:polygon(0 0,${w - 10}px 0,${w + 30}px 50%,${w - 10}px 100%,0 100%,40px 50%);display:flex;align-items:center;justify-content:center;flex-direction:column;color:${i === n - 1 || i % 2 ? '#fff' : t.ink}"><b style="font:800 30px 'Poppins'">STEP ${i + 1}</b><span style="font:700 30px '${t.head}'">${esc(s[0])}</span></div>`).join('')}</div>
      <div style="position:absolute;left:${B.x}px;top:${B.y + 170}px;width:${B.w}px;display:flex;gap:26px">${p.steps.map((s) => `<div style="flex:1;${F.card(t)};padding:34px 30px;min-height:300px"><p style="font:400 26px/1.6 '${t.body}';color:#444">${esc(s[1])}</p>
        <p style="margin-top:30px">${S.badge(t, s[2])}</p></div>`).join('')}</div>`; },
    // c24: 오른쪽 위로 오르는 계단
    stairs: (t, F, S, p) => { const B = F.box, n = p.steps.length, w = B.w / n, rise = 90; return `${F.bg(t, p)}${F.head(t, p)}${p.steps.map((s, i) => { const top = B.y + (n - 1 - i) * rise; return `<div style="position:absolute;left:${B.x + i * w}px;top:${top}px;width:${w - 14}px;height:${B.y + B.h - top}px;${F.card(t)};border-top:12px solid ${i === n - 1 ? t.main : t.soft2 || t.soft};padding:26px 30px">
        <p style="font:800 26px 'Poppins';color:${t.mid}">${String(i + 1).padStart(2, '0')}</p><p style="font:700 38px '${t.head}';color:${t.ink};margin:6px 0 18px">${esc(s[0])}</p><p style="font:400 25px/1.6 '${t.body}';color:#555">${esc(s[1])}</p><p style="font:600 24px '${t.body}';color:${t.main};margin-top:16px">→ ${esc(s[2])}</p></div>`; }).join('')}
      <div style="position:absolute;left:${B.x}px;top:${B.y + B.h + 4}px;width:${B.w}px;height:8px;background:linear-gradient(90deg,${t.soft},${t.main})"></div>`; },
    // c23: 가로 시간선 위 점, 위 도형 마디, 아래 설명
    timeline: (t, F, S, p) => { const B = F.box, n = p.steps.length, w = B.w / n, ly = B.y + 290; return `${F.bg(t, p)}${F.head(t, p)}<div style="position:absolute;left:${B.x}px;top:${ly}px;width:${B.w}px;border-top:3px dotted ${t.mid}"></div>
      ${p.steps.map((s, i) => `<div style="position:absolute;left:${B.x + i * w}px;top:${B.y}px;width:${w}px;text-align:center">
        <div style="height:250px;display:flex;align-items:center;justify-content:center">${S.node(t, `<b style="font:700 34px '${t.head}';color:${i === n - 1 ? '#fff' : t.ink}">${esc(s[0])}</b>`, 160, i === n - 1)}</div>
        <span style="display:inline-block;width:22px;height:22px;border-radius:50%;background:${t.main};border:5px solid #fff;box-shadow:0 0 0 2px ${t.main};margin-top:28px"></span>
        <p style="margin-top:22px">${S.badge(t, s[2])}</p><p style="font:400 25px/1.6 '${t.body}';color:#555;margin:18px 30px 0">${esc(s[1])}</p></div>`).join('')}`; },
  },
  compare: {
    // c24 · c25: 왼쪽 회색 '전' 판, 오른쪽 주색 '후' 판, 가운데 화살 원
    panel: (t, F, S, p) => { const B = F.box, w = (B.w - 120) / 2; return `${F.bg(t, p)}${F.head(t, p)}${[p.a, p.b].map((c, i) => `<div style="position:absolute;left:${B.x + i * (w + 120)}px;top:${B.y}px;width:${w}px;height:${B.h - 20}px;background:${i ? t.pale : '#f0f0f0'};border:${i ? `3px solid ${t.main}` : '0'}">
        <div style="background:${i ? t.main : '#a9a9a9'};color:#fff;text-align:center;padding:22px;font:700 34px '${t.head}'">${esc(c[0])} · ${esc(c[1])}</div>
        ${c[2].map((x) => `<p style="margin:26px 40px 0;background:#fff;padding:22px 30px;font:400 27px '${t.body}';color:${i ? t.ink : '#666'}">${esc(x)}</p>`).join('')}</div>`).join('')}
      <div style="position:absolute;left:${B.x + w + 20}px;top:${B.y + B.h / 2 - 50}px;width:80px;height:80px;border-radius:50%;background:${t.main};color:#fff;font:700 44px/80px sans-serif;text-align:center">›</div>`; },
    // c24: 줄마다 '지금 → 바꿀 것' 표
    table: (t, F, S, p) => { const B = F.box, n = Math.min(p.a[2].length, p.b[2].length), rh = Math.min(140, (B.h - 100) / n - 18); return `${F.bg(t, p)}${F.head(t, p)}
      <div style="position:absolute;left:${B.x + 250}px;top:${B.y}px;width:${(B.w - 250) / 2 - 50}px;padding:18px;text-align:center;background:#e4e4e4;font:700 30px '${t.head}';color:#555">${esc(p.a[1])}</div>
      <div style="position:absolute;left:${B.x + 250 + (B.w - 250) / 2 + 30}px;top:${B.y - 14}px;width:${(B.w - 250) / 2 - 30}px;padding:26px;text-align:center;background:${t.main};font:700 34px '${t.head}';color:#fff">${esc(p.b[1])}</div>
      ${Array.from({ length: n }, (_, i) => `<div style="position:absolute;left:${B.x}px;top:${B.y + 100 + i * (rh + 18)}px;width:${B.w}px;height:${rh}px;display:flex;align-items:center;gap:30px">
        <div style="width:220px;height:100%;background:${t.soft};display:flex;align-items:center;justify-content:center;font:700 30px '${t.head}';color:${t.ink}">${String(i + 1).padStart(2, '0')}</div>
        <p style="flex:1;height:100%;display:flex;align-items:center;justify-content:center;background:#f3f3f3;font:400 26px '${t.body}';color:#666">${esc(p.a[2][i])}</p>
        <span style="width:50px;height:50px;border-radius:50%;background:${t.main};color:#fff;font:700 30px/50px sans-serif;text-align:center">»</span>
        <p style="flex:1;height:100%;display:flex;align-items:center;justify-content:center;${F.card(t)};border:2px solid ${t.main};font:600 27px '${t.body}';color:${t.ink}">${esc(p.b[2][i])}</p></div>`).join('')}`; },
  },
  center: {
    // c24: 가운데 고리 + 둘레 4개(위 · 오른쪽 · 아래 · 왼쪽), 사이 고리선
    hub: (t, F, S, p) => { const B = F.box, cx = B.x + B.w / 2, cy = B.y + B.h / 2, R = 230; const pos = [[0, -1], [1, 0], [0, 1], [-1, 0]];
      return `${F.bg(t, p)}${F.head(t, p)}<div style="position:absolute;left:${cx - R}px;top:${cy - R}px;width:${R * 2}px;height:${R * 2}px;border-radius:50%;border:${R * .28}px solid ${t.soft};opacity:.8"></div>
      <div style="position:absolute;left:${cx - 120}px;top:${cy - 120}px;z-index:2">${S.node(t, `<p style="font:700 34px/1.3 '${t.head}';color:#fff;width:170px">${esc(p.core)}</p>`, 240, true)}</div>
      ${p.items.slice(0, 4).map((v, i) => { const [dx, dy] = pos[i], side = dx !== 0; const x = side ? (dx > 0 ? cx + R + 40 : B.x) : cx - 230, y = side ? cy - 80 : (dy < 0 ? B.y - 20 : cy + R - 40);
        const w = side ? (dx > 0 ? B.x + B.w - (cx + R + 40) : cx - R - 40 - B.x) : 460; return `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;${side ? '' : `${F.card(t)};padding:16px 24px;`}text-align:${side ? (dx > 0 ? 'left' : 'right') : 'center'};z-index:3">
        <p style="font:700 36px '${t.head}';color:${t.main}">${esc(v[0])}</p><p style="font:400 25px/1.5 '${t.body}';color:#555;margin-top:8px">${esc(v[1])}</p></div>`; }).join('')}`; },
    // c23: 피라미드 층 + 오른쪽 선 끝 설명
    pyramid: (t, F, S, p) => { const B = F.box, L = [{ t: p.core, d: '' }, ...p.items.map((v) => ({ t: v[0], d: v[1] }))].slice(0, 4), H = B.h - 30, lh = H / L.length, W = 860, x0 = B.x + 40;
      const cols = [t.main, t.mid, t.soft2 || t.soft, t.soft];
      return `${F.bg(t, p)}${F.head(t, p)}<svg style="position:absolute;left:${x0}px;top:${B.y}px" width="${W}" height="${H}">${L.map((l, i) => { const y1 = i * lh + 6, y2 = (i + 1) * lh, a = W / 2 * (y1 / H), b = W / 2 * (y2 / H);
        return `<polygon points="${W / 2 - a},${y1} ${W / 2 + a},${y1} ${W / 2 + b},${y2} ${W / 2 - b},${y2}" fill="${cols[i]}"/>`; }).join('')}</svg>
      ${L.map((l, i) => `<p style="position:absolute;left:${x0}px;width:${W}px;top:${B.y + (i + .62) * lh - 22}px;text-align:center;font:700 ${i ? 32 : 26}px '${t.head}';color:${i < 2 ? '#fff' : t.ink}">${i ? esc(l.t) : ''}</p>
        <div style="position:absolute;left:${x0 + W / 2 + W / 2 * ((i + .6) / L.length) + 20}px;right:${1920 - B.x - B.w}px;top:${B.y + (i + .6) * lh - 2}px;border-top:2px solid ${t.soft2 || t.soft}"></div>
        <p style="position:absolute;left:${B.x + 1040}px;top:${B.y + (i + .6) * lh + 12}px;width:${B.w - 1040}px;font:${i ? 400 : 700} ${i ? 25 : 32}px/1.5 '${i ? t.body : t.head}';color:${i ? '#555' : t.main}">${esc(i ? l.d : l.t)}</p>`).join('')}`; },
    // c23: 반원 층(안쪽이 가장 급함) + 양옆 설명
    dome: (t, F, S, p) => { const B = F.box, cx = B.x + B.w / 2, base = B.y + B.h - 10, rs = [400, 300, 200]; const cols = [t.main, t.mid, t.soft2 || t.soft];
      return `${F.bg(t, p)}${F.head(t, p)}<svg style="position:absolute;left:${cx - 400}px;top:${base - 400}px" width="800" height="400">${rs.map((r, i) => `<path d="M${400 - r},400 A${r},${r} 0 0 1 ${400 + r},400 Z" fill="${cols[i]}"/>`).join('')}</svg>
      <p style="position:absolute;left:${cx - 180}px;top:${base - 90}px;width:360px;text-align:center;font:700 32px/1.3 '${t.head}';color:${t.ink}">${esc(p.core)}</p>
      ${p.items.slice(0, 2).map((v, i) => `<p style="position:absolute;left:${cx - 200}px;top:${base - (i ? 380 : 270)}px;width:400px;text-align:center;font:700 28px '${t.head}';color:#fff">${esc(v[0])}</p>`).join('')}
      ${p.items.slice(2, 4).map((v, i) => `<div style="position:absolute;${i ? `left:${cx + 440}px;text-align:left` : `left:${B.x}px;width:${cx - 440 - B.x}px;text-align:right`};top:${B.y + 60}px;width:${i ? B.x + B.w - cx - 440 : cx - 440 - B.x}px">
        ${S.badge(t, `0${i + 1}`)}<p style="font:700 34px '${t.head}';color:${t.main};margin-top:16px">${esc(v[0])}</p><p style="font:400 25px/1.6 '${t.body}';color:#555;margin-top:8px">${esc(v[1])}</p></div>`).join('')}
      <p style="position:absolute;left:${cx - 400}px;top:${base + 4}px;width:800px;border-top:3px solid ${t.ink}"></p>`; },
  },
  stats: {
    // c23: 큰 판 하나를 점선으로 나누고 칸마다 이름 · 도형 아이콘 · 큰 숫자
    strip: (t, F, S, p) => { const B = F.box, ks = ['chart', 'people', 'star', 'heart']; return `${F.bg(t, p)}${F.head(t, p)}<div style="position:absolute;left:${B.x}px;top:${B.y}px;width:${B.w}px;height:${B.h - 40}px;${F.card(t)};display:flex;padding:40px 0">
      ${p.items.map((x, i) => `<div style="flex:1;text-align:center;${i ? `border-left:3px dotted ${t.soft2 || t.soft}` : ''};display:flex;flex-direction:column;align-items:center;justify-content:space-between">
        <p style="font:700 30px '${t.head}';color:${t.main}">${esc(x[2])}</p>${S.node(t, ic(t, ks[i % 4], 52, t.main), 120)}<p style="font:800 92px 'Poppins','${t.head}';color:${t.ink};line-height:1">${esc(x[1])}</p><p style="font:400 24px '${t.body}';color:#666">${esc(x[3])}</p></div>`).join('')}</div>`; },
    // c24: 왼쪽 큰 주색 타일(첫 숫자) + 오른쪽 작은 타일 쌓기
    bigLeft: (t, F, S, p) => { const B = F.box, [a, ...r] = p.items; return `${F.bg(t, p)}${F.head(t, p)}
      <div style="position:absolute;left:${B.x}px;top:${B.y}px;width:${B.w * .46}px;height:${B.h - 40}px;background:${t.main};color:#fff;padding:60px 70px;display:flex;flex-direction:column;justify-content:space-between">
        <p style="font:600 30px 'Poppins','${t.body}';letter-spacing:.06em;opacity:.85">${esc(a[0])} · ${esc(a[2])}</p><p style="font:800 190px 'Poppins','${t.head}';line-height:1">${esc(a[1])}</p><p style="font:400 30px '${t.body}'">${esc(a[3])}</p></div>
      ${r.map((x, i) => `<div style="position:absolute;left:${B.x + B.w * .46 + 40}px;top:${B.y + i * ((B.h - 40) / r.length)}px;width:${B.w * .54 - 40}px;height:${(B.h - 40) / r.length - 30}px;${F.card(t)};display:flex;align-items:center;gap:50px;padding:0 60px">
        <p style="font:800 96px 'Poppins','${t.head}';color:${t.main};width:330px">${esc(x[1])}</p><div><p style="font:700 32px '${t.head}';color:${t.ink}">${esc(x[2])}</p><p style="font:400 25px '${t.body}';color:#666;margin-top:10px">${esc(x[3])}</p></div></div>`).join('')}`; },
  },
  chart: {
    // c23: 넓은 면 꺾은선 + 아래 메모 한 줄
    area: (t, F, S, p) => { const B = F.box, W = B.w - 120, H = 330, mx = Math.max(...p.bars.map((b) => b[1])), n = p.bars.length, xs = p.bars.map((_, i) => 60 + i * (W - 120) / (n - 1)), ys = p.bars.map((b) => H - b[1] / mx * (H - 60));
      const line = xs.map((x, i) => `${x},${ys[i]}`).join(' ');
      return `${F.bg(t, p)}${F.head(t, p)}<div style="position:absolute;left:${B.x}px;top:${B.y - 20}px;width:${B.w}px;height:${H + 120}px;${F.card(t)};padding:30px 60px">
      <svg width="${W}" height="${H + 60}"><defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.main}" stop-opacity=".45"/><stop offset="1" stop-color="${t.main}" stop-opacity="0"/></linearGradient></defs>
        <polygon points="${xs[0]},${H} ${line} ${xs[n - 1]},${H}" fill="url(#ag)"/><polyline points="${line}" fill="none" stroke="${t.main}" stroke-width="4"/>
        ${xs.map((x, i) => `<circle cx="${x}" cy="${ys[i]}" r="${i === (p.hi ?? n - 1) ? 12 : 8}" fill="${i === (p.hi ?? n - 1) ? t.main : '#fff'}" stroke="${t.main}" stroke-width="4"/><text x="${x}" y="${ys[i] - 22}" text-anchor="middle" font-size="28" font-family="Poppins" fill="${t.ink}">${esc(p.bars[i][2] || p.bars[i][1])}</text><text x="${x}" y="${H + 44}" text-anchor="middle" font-size="25" font-family="${t.body}" fill="#777">${esc(p.bars[i][0])}</text>`).join('')}</svg></div>
      <div style="position:absolute;left:${B.x}px;top:${B.y + H + 130}px;width:${B.w}px;display:flex;gap:30px">${p.notes.map((x) => `<div style="flex:1;display:flex;gap:18px;align-items:center">${S.badge(t, x[0])}<span style="font:400 24px '${t.body}';color:#555">${esc(x[1])}</span></div>`).join('')}</div>`; },
    // c23: 도넛 + 범례, 오른쪽 메모
    donut: (t, F, S, p) => { const B = F.box, tot = p.bars.reduce((s, b) => s + b[1], 0), R = 200, r = 115, cols = [t.main, t.mid, t.soft2 || t.soft, t.soft, t.accent, t.pale]; let a0 = -Math.PI / 2;
      const arcs = p.bars.map((b, i) => { const a1 = a0 + b[1] / tot * Math.PI * 2, big = a1 - a0 > Math.PI ? 1 : 0, P = (a, rr) => `${250 + rr * Math.cos(a)},${250 + rr * Math.sin(a)}`;
        const d = `M${P(a0, R)} A${R},${R} 0 ${big} 1 ${P(a1, R)} L${P(a1, r)} A${r},${r} 0 ${big} 0 ${P(a0, r)} Z`; a0 = a1; return `<path d="${d}" fill="${cols[i % cols.length]}" stroke="#fff" stroke-width="4"/>`; }).join('');
      return `${F.bg(t, p)}${F.head(t, p)}<div style="position:absolute;left:${B.x}px;top:${B.y - 10}px;width:${B.w * .55}px;height:${B.h - 20}px;${F.card(t)};display:flex;align-items:center;gap:40px;padding:0 40px">
        <svg width="500" height="500">${arcs}<text x="250" y="262" text-anchor="middle" font-size="34" font-family="${t.head}" font-weight="700" fill="${t.ink}">${esc(p.chartT.split('(')[0])}</text></svg>
        <div>${p.bars.map((b, i) => `<p style="display:flex;gap:16px;align-items:center;margin:16px 0;font:400 26px '${t.body}';color:#444"><i style="width:24px;height:24px;border-radius:4px;background:${cols[i % cols.length]}"></i>${esc(b[0])} <b style="color:${t.ink}">${Math.round(b[1] / tot * 100)}%</b></p>`).join('')}</div></div>
      <div style="position:absolute;left:${B.x + B.w * .55 + 50}px;top:${B.y}px;width:${B.w * .45 - 50}px">${p.notes.map((x) => `<div style="border-left:6px solid ${t.main};padding:6px 0 6px 28px;margin-bottom:44px"><p style="font:700 32px '${t.head}';color:${t.main}">${esc(x[0])}</p><p style="font:400 25px/1.5 '${t.body}';color:#555;margin-top:8px">${esc(x[1])}</p></div>`).join('')}</div>`; },
  },
  photoText: {
    // c23: 오른쪽 큰 사진, 왼쪽 '이름 | 설명' 목록
    right: (t, F, S, p) => { const B = F.box; return `${F.bg(t, p)}${F.head(t, p)}<div style="position:absolute;right:${1920 - B.x - B.w}px;top:${B.y - 120}px">${S.photo(t, p.photo, 640, 680)}</div>
      <div style="position:absolute;left:${B.x}px;top:${B.y + 60}px;width:${B.w - 760}px">${p.items.map((x) => `<div style="display:flex;gap:40px;padding:30px 0;border-bottom:2px solid ${t.soft}"><b style="width:260px;font:700 32px '${t.head}';color:${t.main}">${esc(x[0])}</b><p style="flex:1;font:400 27px/1.5 '${t.body}';color:#444">${esc(x[1])}</p></div>`).join('')}</div>`; },
    // c23: 위 넓은 사진 띠 + 아래 3칸 글
    band: (t, F, S, p) => { const B = F.box; return `${F.bg(t, p)}${F.head(t, p)}<div style="position:absolute;left:${B.x}px;top:${B.y - 20}px;width:${B.w}px;height:300px;overflow:hidden;border-radius:16px">${img(p.photo)}</div>
      <div style="position:absolute;left:${B.x}px;top:${B.y + 310}px;width:${B.w}px;display:flex;gap:30px">${p.items.map((x, i) => `<div style="flex:1;${F.card(t)};padding:30px 36px;text-align:center">
        <p style="font:700 34px '${t.head}';color:${t.main}">${esc(x[0])}</p><p style="font:400 25px/1.6 '${t.body}';color:#555;margin-top:12px">${esc(x[1])}</p></div>`).join('')}</div>`; },
  },
  closing: {
    // 왼쪽 큰 제목, 오른쪽 연락처를 선으로 쌓기
    left: (t, F, S, p) => `${F.bg(t, { ...p, kick: t.brand, cover: 1, shards: 1 })}<div style="position:absolute;left:150px;top:300px;width:900px"><p style="font:600 30px 'Poppins','${t.body}';color:${t.mid}">${esc(p.kick)}</p>
      <h1 style="font:${t.coverW || 700} 100px/1.2 '${t.head}';color:${t.ink};margin-top:20px">${esc(p.t1)}<br><span style="color:${t.main}">${esc(p.t2)}</span></h1></div>
      <div style="position:absolute;left:1180px;top:430px;width:600px;border-left:4px solid ${t.main};padding-left:50px">${p.contacts.map((c) => `<p style="font:700 28px '${t.head}';color:${t.main};margin-top:26px">${esc(c[0])}</p><p style="font:400 30px '${t.body}';color:${t.ink};margin-top:6px">${esc(c[1])}</p>`).join('')}</div>`,
  },
};
