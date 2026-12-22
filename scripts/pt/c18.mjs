// 콘셉트 c18 — "기관 온보딩 서류": 흰 둥근 판 + 왼쪽 세로 띠(가운데쯤 삼각 홈) + 오른쪽 위 겹친 삼각 귀퉁이,
// 옅은 머리띠(영문 작은 말머리 · 한글 제목 · 오른쪽 짧은 설명), 모든 상징을 45° 마름모(둥근 모서리)로 통일.
// 원본(운영자가 보낸 캡처 c18)에서 배운 것은 구조 · 비율 · 장치뿐. 글 · 그림 · 로고 · 색 값은 쓰지 않는다. 색은 theme(내용에 맞춰).
// theme: { main, dark, pale, grey, ink, body, head, brand }
import { fontFaces, esc, icon, photo } from './ptkit.mjs';

const dia = (size, inner, extra = '') => `<div style="width:${size}px;height:${size}px;transform:rotate(45deg);border-radius:${size * 0.12}px;overflow:hidden;flex:none;${extra}">
  <div style="width:100%;height:100%;transform:rotate(-45deg);display:flex;align-items:center;justify-content:center">${inner}</div></div>`;
const diaIcon = (t, k, size = 130, fill = false) => `<div style="width:${size * 1.45}px;height:${size * 1.45}px;display:flex;align-items:center;justify-content:center;flex:none">
  ${dia(size, icon(t, k, size * 0.5, fill ? '#fff' : t.main), `border:3px solid ${t.main};background:${fill ? t.main : '#fff'}`)}</div>`;
// 둥근 마름모(12/22 대표님: "마름모 모서리를 원본처럼 조금 둥글게"): 45° 돌린 둥근 네모의 윤곽을 점으로 찍은 polygon(레이어 문서가 그대로 다시 그림).
const rdiaPoly = (k = .18, n = 14) => { const pts = [], h = .5, r = k; // 한 변 1인 네모, 모서리 반지름 r
  for (const [cx, cy, a0] of [[h - r, -h + r, -90], [h - r, h - r, 0], [-h + r, h - r, 90], [-h + r, -h + r, 180]]) for (let q = 0; q <= n; q++) { const a = (a0 + 90 * q / n) * Math.PI / 180, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
    const X = (x - y) / Math.SQRT2, Y = (x + y) / Math.SQRT2; pts.push(`${(50 + X / Math.SQRT2 * 100).toFixed(2)}% ${(50 + Y / Math.SQRT2 * 100).toFixed(2)}%`); }
  return `clip-path:polygon(${pts.join(',')})`; };
const diaPhoto = (src, size, extra = '') => { const D = Math.round(size * 1.414), m = -Math.round((D - size) / 2), C = rdiaPoly();
  return `<div style="width:${D}px;height:${D}px;margin:${m}px;${extra}"><div style="position:absolute;inset:0;background:#fff;${C};filter:drop-shadow(0 20px 30px rgba(0,0,0,.15))"></div><div style="position:absolute;inset:18px;overflow:hidden;${C}"><img src="file://${src}" style="width:100%;height:100%;object-fit:cover"></div></div>`; };
// 중심 · 반대각선 길이로 놓는 둥근 마름모 사진(흰 테 bw). img = [left, top, w, h] 를 주면 보이는 부분에만 사진을 맞춤(마름모가 판 밖으로 나갈 때)
const diaAt = (src, cx, cy, R, bw = 14, img, veil = '') => { const D = 2 * R, C = rdiaPoly(); const im = img ? `position:absolute;left:${img[0]}px;top:${img[1]}px;width:${img[2]}px;height:${img[3]}px` : 'width:100%;height:100%';
  return `<div style="position:absolute;left:${cx - R}px;top:${cy - R}px;width:${D}px;height:${D}px"><div style="position:absolute;inset:0;background:#fff;${C};filter:drop-shadow(0 16px 26px rgba(0,0,0,.13))"></div><div style="position:absolute;inset:${bw}px;overflow:hidden;${C}"><img src="file://${src}" style="${im};object-fit:cover${veil ? ';filter:blur(2.5px) saturate(.75) contrast(.85) brightness(1.06)' : ''}">${veil ? `<div style="position:absolute;inset:0;background:${veil}"></div>` : ''}</div></div>`; };
const cr = (p) => (p.credit ? `<p class="cr">${esc(p.credit)}</p>` : '');

// 판 + 왼쪽 띠 + 귀퉁이 삼각형
const sheet = (t, notchY = 330) => `<div class="bg"></div><div class="sh"></div>
  <div style="position:absolute;left:40px;top:40px;bottom:40px;width:12px;background:${t.main};border-radius:12px 0 0 12px"></div>
  <div style="position:absolute;left:52px;top:${notchY}px;border-left:22px solid ${t.main};border-top:20px solid transparent;border-bottom:20px solid transparent"></div>
  <div style="position:absolute;right:40px;top:40px;width:170px;height:110px;overflow:hidden;border-top-right-radius:28px">
    <div style="position:absolute;right:0;top:0;border-right:170px solid ${t.pale2};border-bottom:110px solid transparent"></div>
    <div style="position:absolute;right:0;top:0;border-right:110px solid ${t.main};border-bottom:62px solid transparent;opacity:.85"></div></div>`;
// 머리띠: 말머리(영문) · 제목 · 오른쪽 설명
const head = (t, p) => `<div style="position:absolute;left:52px;right:40px;top:40px;height:250px;background:linear-gradient(90deg,${t.pale},#fff 85%);border-top-right-radius:28px"></div>
  <p class="kick" style="left:120px;top:96px">${esc(p.kick)}</p><h2 class="h2" style="left:120px;top:140px">${esc(p.title)}</h2>
  ${p.desc ? `<p class="desc" style="right:250px;top:130px;width:560px">${esc(p.desc)}</p>` : ''}`;
// 왼쪽 옅은 판 머리(분할형 쪽)
const sideHead = (t, p) => `<div style="position:absolute;left:52px;top:40px;bottom:40px;width:470px;background:${t.pale}"></div>
  <div style="position:absolute;left:52px;bottom:40px;border-left:120px solid ${t.pale2};border-top:120px solid transparent"></div>
  <div style="position:absolute;left:400px;bottom:40px;border-right:122px solid ${t.main};border-top:70px solid transparent;opacity:.5"></div>
  <p class="kick" style="left:120px;top:110px">${esc(p.kick)}</p><h2 class="h2" style="left:120px;top:156px;width:360px;font-size:56px;line-height:1.3">${esc(p.title)}</h2>
  <p class="desc" style="left:120px;top:${p.title.length > 9 ? 340 : 270}px;width:350px;text-align:left">${esc(p.desc || '')}</p>`;
const secT = (t, s, x, y, w) => `<p style="position:absolute;left:${x}px;top:${y}px;width:${w}px;font:700 40px '${t.head}';color:${t.ink};padding-bottom:18px;border-bottom:2px solid #d9dee5"><span style="display:inline-block;width:6px;height:34px;background:${t.ink};margin-right:16px;vertical-align:-4px"></span>${esc(s)}</p>`;

const PAGES = {
  cover: (t, p) => `<div class="bg"></div><div class="sh"></div>
    <div style="position:absolute;inset:40px;border-radius:28px;overflow:hidden">
      <!-- 마름모를 감싼 세모(원본 다시 보기): 세모의 변이 모두 마름모 변과 나란한 45°. 위 옅은 세모(꼭짓점 아래), 오른쪽 짙은 면이 마름모 뒤를 감싸고, 아래 본색 세모가 마름모 아래 꼭짓점을 받친다. -->
      <svg style="position:absolute;left:-40px;top:-40px" width="1920" height="1080"><g stroke="#fff" stroke-width="12" stroke-linejoin="miter"><polygon points="700,-20 1330,-20 1021,299" fill="${t.pale2}"/><polygon points="1021,299 1330,-20 1960,-20 1960,1100 1810,1100 1480,770 1144,422" fill="${t.grey}"/><polygon points="1150,1100 1810,1100 1480,770" fill="${t.main}"/></g></svg></div>
    ${diaAt(p.photo, 1466, 535, 453, 15)}
    <p style="position:absolute;left:120px;top:110px;font:700 36px '${t.head}';color:${t.ink}"><span style="color:${t.main}">◆</span> ${esc(t.brand)}</p>
    <p style="position:absolute;left:120px;top:330px;font:400 40px '${t.body}';color:${t.ink}">${esc(p.sub)}</p>
    <h1 style="position:absolute;left:112px;top:400px;font:400 112px/1.22 '${t.head}';color:${t.ink}">${esc(p.t1)}<br><span style="color:${t.dark}">${esc(p.t2)}</span></h1>
    <div style="position:absolute;left:120px;bottom:120px;display:flex;gap:30px;font:400 28px/1.5 '${t.body}';color:${t.main}"><p>${esc(p.who[0])}<br>${esc(p.who[1])}</p><p style="border-left:2px solid #ccd;padding-left:30px;color:#667">${esc(p.meta[0])}<br>${esc(p.meta[1])}</p></div>${cr(p)}`,
  contents: (t, p) => `${sheet(t)}<div style="position:absolute;left:52px;right:40px;top:40px;height:330px;background:linear-gradient(90deg,${t.pale},#fff);border-top-right-radius:28px;overflow:hidden">
      <!-- 목차 사진은 흐릿하게(12/22 16:48 대표님: 쨍한 사진보다 흐려서, 배경 그림인지 사진인지 자세히 봐야 보이게 — 흐림 · 채도 낮춤 · 옅은 바탕색 막) / 목차 사진(12/22 대표님 '이 부분 잡아줘'): 원본은 위가 판 밖으로 나간 둥근 마름모의 아래쪽(V자, 아래 꼭짓점 둥글게)에 흰 테, 그 뒤 오른쪽 아래에 본색 직각 세모. -->
      <svg style="position:absolute;left:-52px;top:-40px" width="1920" height="380"><polygon points="1560,${40 + 330} 1900,${40 + 330} 1900,190" fill="${t.main}" opacity=".75"/></svg>
      ${diaAt(p.photo, 1680 - 52, 330 - 40 - 536, 600, 13, [260, 830, 660, 340], `linear-gradient(200deg,${t.pale}55,${t.pale}aa)`)}</div>
    <h2 style="position:absolute;left:120px;top:120px;font:400 96px '${t.head}';color:${t.main};letter-spacing:.02em">CONTENTS</h2><p class="desc" style="left:126px;top:250px;text-align:left">${esc(p.sub)}</p>
    <div style="position:absolute;left:120px;right:110px;top:440px;bottom:110px;display:flex;gap:36px">${p.items.map((x, i) => `<div style="flex:1;background:${t.pale};padding:56px 44px">
      <p style="font:300 86px '${t.head}';color:${t.main}">${String(i + 1).padStart(2, '0')}</p><p style="font:700 44px '${t.head}';color:${t.ink};margin:26px 0 30px">${esc(x[0])}</p>
      ${x[1].map((s) => `<p style="font:400 28px/1.7 '${t.body}';color:#555">- ${esc(s)}</p>`).join('')}</div>`).join('')}</div>${cr(p)}`,
  about: (t, p) => `${sheet(t)}${head(t, p)}${secT(t, p.secTitle, 120, 340, 760)}
    <div style="position:absolute;left:120px;top:450px;width:780px">${p.facts.map((f) => `<p style="font:400 32px/1.55 '${t.body}';color:#333;margin-bottom:22px;padding-left:40px;position:relative"><span style="position:absolute;left:0;color:${t.main}">▶</span><b style="color:${t.ink}">${esc(f[0])}</b> : ${esc(f[1])}</p>`).join('')}</div>
    <div style="position:absolute;left:1000px;right:110px;top:340px;bottom:110px;background:${t.pale}">
      ${dia(290, `<div style="text-align:center;width:230px"><p style="font:700 44px '${t.head}';color:${t.main}">${esc(p.pair[0][0])}</p><p style="font:400 25px/1.5 '${t.body}';color:#444;margin-top:12px">${esc(p.pair[0][1])}</p></div>`, `position:absolute;left:75px;top:160px;border:4px solid ${t.main};background:#fff`)}
      ${dia(290, `<div style="text-align:center;width:230px"><p style="font:700 44px '${t.head}';color:${t.dark}">${esc(p.pair[1][0])}</p><p style="font:400 25px/1.5 '${t.body}';color:#444;margin-top:12px">${esc(p.pair[1][1])}</p></div>`, `position:absolute;left:430px;top:160px;border:4px solid ${t.dark};background:#fff`)}
      <p style="position:absolute;left:0;right:0;bottom:40px;text-align:center;font:700 30px/1.5 '${t.head}';color:${t.dark}">❝ ${esc(p.quote)}</p></div>`,
  message: (t, p) => `${sheet(t)}${head(t, p)}<div style="position:absolute;left:120px;top:400px;width:900px">${p.lines.map((l) => `<p style="font:400 36px/1.75 '${t.body}';color:#333">${esc(l)}</p>`).join('')}
      <p style="margin-top:50px;font:400 32px '${t.body}';color:#444">${esc(p.sign[0])} <b style="font:700 40px '${t.head}';color:${t.ink}">${esc(p.sign[1])}</b></p></div>
    ${diaPhoto(p.photo, 560, 'position:absolute;right:230px;top:380px')}${cr(p)}`,
  org: (t, p) => `${sheet(t)}${head(t, p)}<div style="position:absolute;left:50%;top:330px;transform:translateX(-50%);background:${t.dark};color:#fff;font:700 48px '${t.head}';padding:30px 120px;clip-path:polygon(4% 0,96% 0,100% 50%,96% 100%,4% 100%,0 50%)">${esc(p.top)}</div>
    <div style="position:absolute;left:300px;right:300px;top:470px;height:40px;border:3px solid #c5ccd6;border-bottom:none"></div><div style="position:absolute;left:50%;top:440px;height:30px;border-left:3px solid #c5ccd6"></div>
    <div style="position:absolute;left:120px;right:110px;top:510px;display:flex;gap:40px">${p.cols.map((c) => `<div style="flex:1"><p style="background:${t.main};color:#fff;text-align:center;font:700 40px '${t.head}';padding:24px">${esc(c[0])}</p>
      ${c[1].map((s) => `<p style="margin-top:22px;background:${t.pale};border-left:8px solid ${t.main};text-align:center;font:400 30px '${t.body}';padding:20px;color:#333">${esc(s)}</p>`).join('')}</div>`).join('')}</div>`,
  values: (t, p) => `${sheet(t)}${head(t, p)}${dia(250, `<p style="font:700 36px/1.3 '${t.head}';color:#fff;text-align:center;width:200px">${esc(t.short || t.brand)}</p>`, `position:absolute;left:835px;top:550px;background:${t.main};box-shadow:0 0 0 22px #fff;z-index:2`)}
    ${p.items.map((v, i) => { const L = i % 2 === 0, T = i < 2; return `<div style="position:absolute;${L ? 'left:120px' : 'right:110px'};top:${T ? 360 : 740}px;width:780px;height:250px;background:${t.pale};display:flex;align-items:center;${L ? '' : 'flex-direction:row-reverse;'}gap:30px;padding:0 40px">
      <div style="flex:1;${L ? 'padding-right:70px' : 'text-align:right;padding-left:70px'}"><p style="font:500 44px '${t.head}';color:${t.main}">${esc(v[0])} <span style="font:400 30px '${t.body}';color:#555">| ${esc(v[1])}</span></p><p style="font:400 28px/1.55 '${t.body}';color:#444;margin-top:14px">${esc(v[2])}</p></div>${diaIcon(t, v[3], 110)}</div>`; }).join('')}`,
  rules: (t, p) => `${sheet(t, 860)}${sideHead(t, p)}${secT(t, p.secA, 620, 110, 1160)}
    <p style="position:absolute;left:1000px;top:110px;font:500 50px '${t.head}';color:${t.main}">${esc(p.big)}</p><p style="position:absolute;left:1000px;top:180px;font:400 26px '${t.body}';color:#666">${esc(p.bigSub)}</p>
    ${secT(t, p.secB, 620, 330, 1160)}<table style="position:absolute;left:620px;width:1160px;top:440px;border-collapse:collapse;font:400 27px '${t.body}';color:#333">
      <tr>${p.cols.map((c) => `<th style="background:${t.main};color:#fff;padding:18px;font:500 28px '${t.head}'">${esc(c)}</th>`).join('')}</tr>
      ${p.rows.map((r) => `<tr>${r.map((c, j) => `<td style="padding:17px;text-align:center;border-bottom:2px solid #e0e5ec;${j ? '' : `font-weight:700;color:${t.ink};background:${t.pale}`}">${esc(c)}</td>`).join('')}</tr>`).join('')}</table>
    <p style="position:absolute;left:620px;bottom:90px;font:400 24px '${t.body}';color:${t.main}">※ ${esc(p.note)}</p>`,
  benefits: (t, p) => `${sheet(t, 860)}${sideHead(t, p)}<div style="position:absolute;left:620px;right:110px;top:110px;bottom:110px;display:grid;grid-template-columns:repeat(3,1fr);gap:40px">${p.items.map((x) => `<div style="background:${t.pale};display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px">
      ${diaIcon(t, x[0], 100)}<p style="font:700 40px '${t.head}';color:${t.dark};margin-top:10px">${esc(x[1])}</p><p style="font:400 26px/1.5 '${t.body}';color:#555;text-align:center;margin-top:10px">${esc(x[2])}</p></div>`).join('')}</div>`,
  dodont: (t, p) => `${sheet(t)}${head(t, p)}<div style="position:absolute;left:120px;right:110px;top:350px;bottom:100px;display:flex;gap:70px">${[['Do', t.main, p.do], ["Don't", t.dark, p.dont]].map(([k, c, list]) => `<div style="flex:1;border:3px solid ${c};border-radius:14px;position:relative;padding:90px 50px 20px">
      <p style="position:absolute;left:50%;top:-38px;transform:translateX(-50%);background:${c};color:#fff;font:600 46px '${t.head}';padding:10px 90px;border-radius:8px">${k}</p>
      ${list.map((x, i) => `<div style="text-align:center;padding:26px 0;${i ? 'border-top:2px solid #e2e6ec' : ''}"><p style="font:700 38px '${t.head}';color:${c}">${esc(x[0])}</p><p style="font:400 27px/1.5 '${t.body}';color:#444;margin-top:10px">${esc(x[1])}</p></div>`).join('')}</div>`).join('')}</div>`,
  process: (t, p) => `${sheet(t)}${head(t, p)}<div style="position:absolute;left:100px;right:90px;top:340px;display:flex;justify-content:space-between">${p.steps.map((s, i) => `<div style="width:400px;text-align:center;position:relative">
      ${i ? `<span style="position:absolute;left:-58px;top:150px;font:300 70px sans-serif;color:${t.grey}">›</span>` : ''}
      <div style="height:380px;display:flex;align-items:center;justify-content:center">${dia(260, `<div style="text-align:center"><p style="font:400 30px '${t.head}';color:${t.main}">${String(i + 1).padStart(2, '0')}</p><p style="font:500 48px '${t.head}';color:${t.main}">${esc(s[0])}</p><p style="font:700 30px '${t.head}';color:${t.ink}">${esc(s[1])}</p></div>`, `border:3px solid ${t.main};background:#fff`)}</div>
      <p style="font:400 27px/1.55 '${t.body}';color:#444;margin:0 20px 22px">${esc(s[2])}</p><p style="background:${t.pale};color:${t.dark};font:500 26px/1.5 '${t.body}';padding:18px 20px;margin:0 20px">${esc(s[3])}</p></div>`).join('')}</div>`,
  cards4: (t, p) => `${sheet(t)}${head(t, p)}<div style="position:absolute;left:120px;right:110px;top:340px;display:grid;grid-template-columns:1fr 1fr;gap:34px">${p.items.map((x, i) => `<div style="background:${t.pale};height:250px;display:flex;align-items:center;padding:0 40px 0 50px;gap:20px">
      <div style="flex:1"><p style="font:500 42px '${t.head}';color:${t.main}">${String(i + 1).padStart(2, '0')}. ${esc(x[0])}</p><p style="font:400 27px/1.55 '${t.body}';color:#444;margin-top:16px">${esc(x[1])}</p></div>${diaIcon(t, x[2], 100)}</div>`).join('')}</div>
    <p style="position:absolute;left:120px;right:110px;bottom:90px;background:${t.main};color:#fff;text-align:center;font:500 36px '${t.head}';padding:30px">${esc(p.band)}</p>`,
  cols3: (t, p) => `${sheet(t)}${head(t, p)}<div style="position:absolute;left:120px;right:110px;top:340px;bottom:100px;display:flex;gap:44px">${p.cols.map((c, i) => `<div style="flex:1;background:${t.pale}">
      <div style="background:${i === 1 ? t.dark : t.main};color:#fff;text-align:center;padding:30px 0 36px;position:relative"><p style="font:400 26px '${t.head}';opacity:.85">${esc(c[0])}</p><p style="font:700 52px '${t.head}'">${esc(c[1])}</p>
        <span style="position:absolute;left:50%;bottom:-18px;transform:translateX(-50%);border-top:20px solid ${i === 1 ? t.dark : t.main};border-left:20px solid transparent;border-right:20px solid transparent"></span></div>
      ${c[2].map((x, j) => `<div style="text-align:center;padding:40px 40px;${j ? 'border-top:2px solid #dde3ea;margin:0 40px;padding:40px 0' : ''}"><p style="font:700 36px '${t.head}';color:${t.main}">${esc(x[0])}</p><p style="font:400 27px/1.55 '${t.body}';color:#444;margin-top:12px">${esc(x[1])}</p></div>`).join('')}</div>`).join('')}</div>`,
  timeline: (t, p) => { const n = p.cols.length; return `${sheet(t)}${head(t, p)}<div style="position:absolute;left:120px;right:110px;top:360px">
      <div style="display:flex;margin-left:260px">${p.cols.map((c) => `<p style="flex:1;background:${t.dark};color:#fff;text-align:center;font:500 30px '${t.head}';padding:16px 0;border-left:2px solid #fff">${esc(c)}</p>`).join('')}</div>
      <div style="display:flex"><p style="width:240px;margin-right:20px;background:${t.grey};color:#fff;display:flex;align-items:center;justify-content:center;font:700 34px/1.4 '${t.head}';text-align:center">${esc(p.rowHead)}</p>
        <div style="flex:1;position:relative;height:${p.bars.length * 96 + 30}px;background:repeating-linear-gradient(90deg,#fff 0 calc(100%/${n} - 2px),#e5e9ef calc(100%/${n} - 2px) calc(100%/${n}))">${p.bars.map((b, i) => `<p style="position:absolute;top:${24 + i * 96}px;left:${b[1] / n * 100}%;width:${(b[2] - b[1]) / n * 100}%;height:72px;background:${t.pale2};border-radius:0 36px 36px 0;font:500 28px/72px '${t.body}';color:${t.ink};padding-left:24px;white-space:nowrap">${esc(b[0])}</p>`).join('')}</div></div></div>
    <p style="position:absolute;left:120px;right:110px;bottom:90px;background:${t.main};color:#fff;text-align:center;font:500 34px '${t.head}';padding:28px">${esc(p.band)}</p>`; },
  closing: (t, p) => PAGES.cover(t, { ...p, sub: '', t1: p.t1, t2: p.t2 }).replace(`<p style="position:absolute;left:120px;top:110px;font:700 36px '${t.head}';color:${t.ink}"><span style="color:${t.main}">◆</span> ${esc(t.brand)}</p>`, `<p style="position:absolute;left:120px;top:110px;font:500 44px '${t.head}';color:${t.main}">${esc(p.kick)}</p>`),
};
function css(t) {
  return `${fontFaces()} *{box-sizing:border-box;margin:0;word-break:keep-all}
  body{width:1920px;height:1080px;overflow:hidden;position:relative;font-family:'${t.body}',sans-serif;color:${t.ink}}
  .bg{position:absolute;inset:0;background:${t.bgOut}}.sh{position:absolute;inset:40px;background:#fff;border-radius:28px;box-shadow:0 10px 40px rgba(0,0,0,.08)}
  .kick{position:absolute;font:500 30px '${t.head}';color:${t.main}}.h2{position:absolute;font:500 58px '${t.head}';color:${t.ink}}
  .desc{position:absolute;font:400 26px/1.6 '${t.body}';color:#555;text-align:right}
  .ph{overflow:hidden}.cr{position:absolute;right:60px;bottom:8px;font:400 15px '${t.body}';color:#888}`;
}
export const pageHtml = (t, p) => `<!doctype html><html><head><meta charset="utf-8"><style>${css(t)}</style></head><body>${PAGES[p.type](t, p)}</body></html>`;
export const PAGE_TYPES = Object.keys(PAGES);
