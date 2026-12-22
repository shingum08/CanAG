// PT 합성기 (12/22) — 운영자: "세트로만 묶지 말고, 디자인 레이아웃을 다 종합해서 기존에 없는 디자인을 유추해 새로 생성".
// 받은 PT 콘셉트를 세 부품으로 쪼갠다: ① 판(FRAMES: 바탕 · 장식 · 머리 · 카드 질감) ② 상징 도형(SHAPES: 아이콘 자리 · 단계 마디 · 번호 · 사진 틀)
// ③ 쪽 구조(LAYOUTS: 판 · 도형과 떨어진 배치). 원본에 있던 (판, 도형) 짝은 쓰지 않고(ORIGINAL), 새 짝 + 내용에서 고른 색 · 글꼴로 새 콘셉트를 만든다.
// 원본의 글 · 그림 · 로고 · 색 값은 쓰지 않는다. 부품은 말로 배운 구조를 코드로 다시 짠 것.
import { fontFaces, esc, icon } from './ptkit.mjs';
import { VARIANTS } from './synth-layouts.mjs';

const img = (src, w, h, extra = '') => `<div style="width:${w}px;height:${h}px;overflow:hidden;${extra}"><img src="file://${src}" style="width:100%;height:100%;object-fit:cover"></div>`;

// ---------- ① 판 (어느 콘셉트에서 배웠나 · 무엇이 장치인가) ----------
// 각 판: bg(t,p) 바탕+장식, head(t,p) 머리, box 내용 자리, card 카드 질감 css, coverPhoto 위치
export const FRAMES = {
  folder: { from: 'c17', desc: '하늘색 종이 폴더 + 위 색인 탭 + 오른쪽 세로 고무줄',
    bg: (t, p) => `<div style="position:absolute;inset:0;background:${t.bgOut}"></div>
      <div style="position:absolute;left:60px;top:46px;display:flex;gap:6px">${(p.tabs || ['BASICS', 'GUIDE', 'PRACTICE']).map((s, i) => `<span style="padding:16px 56px 26px;border-radius:22px 22px 0 0;background:${i === (p.tabOn ?? 0) ? t.paper : t.tab};font:500 22px 'Poppins','${t.body}';letter-spacing:.08em;color:${t.ink2}">${esc(s)}</span>`).join('')}</div>
      <div style="position:absolute;left:50px;right:50px;top:100px;bottom:40px;background:${t.paper};border-radius:0 28px 28px 28px;box-shadow:0 14px 40px rgba(0,0,0,.10)"></div>
      <div style="position:absolute;right:150px;top:80px;bottom:20px;width:26px;background:${t.accent};border-radius:6px;box-shadow:2px 0 6px rgba(0,0,0,.15)"></div>`,
    head: (t, p) => `<p style="position:absolute;left:130px;top:160px;font:500 26px 'Poppins','${t.body}';color:${t.main};letter-spacing:.06em">${esc(p.kick || '')}</p><h2 style="position:absolute;left:126px;top:200px;font:300 72px '${t.head}';color:${t.ink}">${esc(p.title)}</h2>
      ${p.lead ? `<p style="position:absolute;left:130px;top:300px;width:1300px;font:400 28px '${t.body}';color:${t.ink2}">${esc(p.lead)}</p>` : ''}`,
    box: { x: 130, y: 370, w: 1540, h: 600 }, card: (t) => `background:#fff;border-radius:18px;box-shadow:0 6px 20px rgba(0,0,0,.06)`, inkOnCard: (t) => t.ink },
  sheet: { from: 'c18', desc: '흰 둥근 판 + 왼쪽 세로 띠 홈 + 오른쪽 위 겹친 삼각 + 옅은 머리띠',
    bg: (t) => `<div style="position:absolute;inset:0;background:${t.bgOut}"></div><div style="position:absolute;inset:40px;background:#fff;border-radius:28px;box-shadow:0 10px 40px rgba(0,0,0,.08)"></div>
      <div style="position:absolute;left:40px;top:40px;bottom:40px;width:12px;background:${t.main};border-radius:12px 0 0 12px"></div><div style="position:absolute;left:52px;top:330px;border-left:22px solid ${t.main};border-top:20px solid transparent;border-bottom:20px solid transparent"></div>
      <div style="position:absolute;right:40px;top:40px;width:170px;height:110px;overflow:hidden;border-top-right-radius:28px"><div style="position:absolute;right:0;top:0;border-right:170px solid ${t.soft};border-bottom:110px solid transparent"></div><div style="position:absolute;right:0;top:0;border-right:110px solid ${t.main};border-bottom:62px solid transparent"></div></div>
      <div style="position:absolute;left:52px;right:40px;top:40px;height:250px;background:linear-gradient(90deg,${t.pale},#fff 85%);border-top-right-radius:28px"></div>`,
    head: (t, p) => `<p style="position:absolute;left:120px;top:96px;font:500 30px '${t.head}';color:${t.main}">${esc(p.kick || '')}</p><h2 style="position:absolute;left:120px;top:140px;font:500 58px '${t.head}';color:${t.ink}">${esc(p.title)}</h2>
      ${p.lead ? `<p style="position:absolute;right:250px;top:130px;width:560px;text-align:right;font:400 26px/1.6 '${t.body}';color:#555">${esc(p.lead)}</p>` : ''}`,
    box: { x: 120, y: 340, w: 1690, h: 640 }, card: (t) => `background:${t.pale}`, inkOnCard: (t) => t.ink },
  slash: { from: 'c19', desc: '옅은 회색 판 + 왼쪽 위 짙은 탭 + 오른쪽 위 사선 띠',
    bg: (t, p) => `<div style="position:absolute;inset:0;background:${t.bgOut}"></div><div style="position:absolute;inset:40px;background:#f1f1f2;border-radius:28px"></div>
      <div style="position:absolute;left:40px;top:40px;height:80px;padding:0 44px;background:${t.main};color:#fff;border-radius:28px 0 28px 0;display:flex;align-items:center;font:500 28px '${t.head}'">${esc(p.kick || t.brand)}</div>
      <div style="position:absolute;left:1690px;top:40px;width:190px;height:150px;overflow:hidden"><div style="position:absolute;left:60px;top:-10px;width:44px;height:170px;background:${t.main};transform:skewX(-35deg)"></div><div style="position:absolute;left:120px;top:-10px;width:44px;height:130px;background:${t.mid};transform:skewX(-35deg)"></div></div>`,
    head: (t, p) => `<h2 style="position:absolute;left:130px;top:180px;font:700 66px '${t.head}';color:${t.ink}">${esc(p.title)}</h2>${p.lead ? `<p style="position:absolute;left:130px;top:280px;width:1300px;font:400 28px '${t.body}';color:#444">${esc(p.lead)}</p>` : ''}`,
    box: { x: 130, y: 360, w: 1660, h: 620 }, card: (t) => `background:#fff;box-shadow:0 8px 24px rgba(0,0,0,.07)`, inkOnCard: (t) => t.ink },
  bar: { from: 'c20', desc: '왼쪽 세로 굵은 막대 + 막대에서 나온 알약 꼬리표 + 바닥 가는 선',
    bg: (t, p) => `<div style="position:absolute;inset:0;background:${t.bgOut}"></div><div style="position:absolute;inset:30px;background:#fff;border-radius:30px;overflow:hidden"><div style="position:absolute;left:0;top:0;bottom:0;width:56px;background:${t.main}"></div></div>
      <div style="position:absolute;left:30px;top:70px;height:66px;padding:0 54px 0 96px;background:${t.mid};color:#fff;border-radius:0 40px 40px 0;display:flex;align-items:center;font:500 28px '${t.head}'">${esc(p.kick || '')}</div>
      <div style="position:absolute;left:120px;right:110px;bottom:70px;border-top:2px solid #e4e6ee"></div><p style="position:absolute;left:44px;bottom:110px;transform:rotate(-90deg);transform-origin:left bottom;font:500 18px 'Poppins';color:#fff;letter-spacing:.1em;white-space:nowrap">${esc(t.brand)}</p>`,
    head: (t, p) => `<h2 style="position:absolute;left:0;right:0;top:170px;text-align:center;font:700 54px '${t.head}';color:${t.ink}">${esc(p.title)}</h2>${p.lead ? `<p style="position:absolute;left:0;right:0;top:250px;text-align:center;font:400 28px '${t.body}';color:#555">${esc(p.lead)}</p>` : ''}`,
    box: { x: 160, y: 340, w: 1650, h: 620 }, card: (t) => `background:${t.pale};border-radius:10px`, inkOnCard: (t) => t.ink },
  glass: { from: 'c21', desc: '옅은 하늘 그라데이션 + 반짝이는 유리 물결 + 젖빛 유리 카드',
    bg: (t) => `<div style="position:absolute;inset:0;background:linear-gradient(135deg,${t.pale},#fff 45%,${t.soft})"></div>
      <svg style="position:absolute;left:0;top:0" width="1920" height="1080"><defs><linearGradient id="gw" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".5" stop-color="${t.mid}" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient><filter id="gb"><feGaussianBlur stdDeviation="6"/></filter></defs>
        <path d="M900,-40 C1300,240 1500,120 1980,520 L1980,420 C1500,40 1320,170 980,-40 Z" fill="url(#gw)" filter="url(#gb)"/><path d="M-40,880 C400,700 900,1060 1980,860 L1980,940 C900,1120 400,780 -40,960 Z" fill="url(#gw)" opacity=".8" filter="url(#gb)"/></svg>`,
    head: (t, p) => `<p style="position:absolute;left:120px;top:96px;font:500 26px 'Poppins','${t.body}';color:${t.mid};letter-spacing:.04em">${esc(p.kick || '')}</p><h2 style="position:absolute;left:116px;top:134px;font:700 64px '${t.head}';color:${t.ink}">${esc(p.title)}</h2>
      ${p.lead ? `<p style="position:absolute;left:120px;top:236px;width:1400px;font:400 28px '${t.body}';color:${t.ink2}">${esc(p.lead)}</p>` : ''}`,
    box: { x: 120, y: 330, w: 1680, h: 650 }, card: (t) => `background:rgba(255,255,255,.62);border:2px solid rgba(255,255,255,.9);border-radius:22px;box-shadow:0 12px 36px rgba(40,80,130,.12)`, inkOnCard: (t) => t.ink },
  halo: { from: 'c22', desc: '아주 옅은 바탕 + 양옆 흐린 큰 원 + 위 얇은 띠(로고 · 주소) + 큰 옅은 번호',
    bg: (t, p) => `<div style="position:absolute;inset:0;background:${t.bgOut}"></div><div style="position:absolute;inset:30px;background:${t.paper};border-radius:30px;overflow:hidden">
        <div style="position:absolute;left:-260px;top:200px;width:560px;height:560px;border-radius:50%;background:radial-gradient(circle,${t.soft},transparent 70%);opacity:.8"></div><div style="position:absolute;right:-260px;top:240px;width:560px;height:560px;border-radius:50%;background:radial-gradient(circle,${t.soft},transparent 70%);opacity:.8"></div>
        <div style="position:absolute;left:0;right:0;top:0;height:70px;background:rgba(0,0,0,.04)"></div></div>
      <p style="position:absolute;left:80px;top:52px;font:700 22px 'Poppins','${t.body}';color:${t.ink2}">◢ ${esc(t.brand)}</p><p style="position:absolute;right:80px;top:54px;font:400 20px 'Poppins';color:${t.ink2}">${esc(t.url || '')}</p>`,
    head: (t, p) => `<p style="position:absolute;left:110px;top:120px;font:700 110px 'Poppins';color:${t.soft2};line-height:1">${esc(p.num || '')}</p><h2 style="position:absolute;left:112px;top:${p.num ? 232 : 140}px;font:700 50px '${t.head}';color:${t.ink}">${esc(p.title)}</h2>
      ${p.lead ? `<p style="position:absolute;left:114px;top:${p.num ? 300 : 210}px;width:1300px;font:400 26px '${t.body}';color:${t.ink2}">${esc(p.lead)}</p>` : ''}`,
    box: { x: 110, y: 380, w: 1700, h: 600 }, card: (t) => `background:linear-gradient(180deg,#fff,${t.pale});border-radius:20px;box-shadow:0 10px 30px rgba(0,0,0,.05)`, inkOnCard: (t) => t.ink },
  bracket: { from: 'c23', desc: '아주 옅은 하늘 판 + 대괄호 제목 [ ] + 바닥 가는 화살 선(로고 · 쪽 번호) + 표지 모서리의 각진 유리 조각',
    bg: (t, p) => `<div style="position:absolute;inset:0;background:${t.bgOut}"></div><div style="position:absolute;inset:24px;background:${t.paper};border-radius:26px;overflow:hidden">
        ${p.shards ? `<div style="position:absolute;left:-40px;bottom:-30px;width:700px;height:260px;background:${t.soft};clip-path:polygon(0 30%,100% 100%,0 100%)"></div><div style="position:absolute;right:-40px;top:-30px;width:900px;height:300px;background:${t.soft};clip-path:polygon(0 0,100% 0,100% 70%)"></div><div style="position:absolute;right:120px;top:40px;width:300px;height:220px;background:${t.mid};opacity:.35;clip-path:polygon(30% 0,100% 40%,60% 100%)"></div>` : ''}</div>
      <div style="position:absolute;left:110px;right:110px;bottom:84px;border-top:2px solid ${t.soft}"></div><span style="position:absolute;right:104px;bottom:76px;color:${t.soft};font:400 22px sans-serif">›</span>
      <p style="position:absolute;left:110px;bottom:44px;font:700 20px 'Poppins','${t.body}';color:${t.ink2}">◎ ${esc(t.brand)}</p><p style="position:absolute;right:110px;bottom:42px;font:700 24px 'Poppins';color:${t.ink}">${esc(p.page || '')}</p>`,
    head: (t, p) => `<h2 style="position:absolute;left:110px;top:100px;font:700 56px '${t.head}';color:${t.ink}"><span style="color:${t.main};margin-right:30px">[</span>${esc(p.title)}<span style="color:${t.main};margin-left:30px">]</span></h2>
      ${p.lead ? `<p style="position:absolute;left:116px;top:200px;width:900px;font:400 28px/1.6 '${t.body}';color:${t.ink2}">${esc(p.lead)}</p>` : ''}`,
    box: { x: 110, y: 350, w: 1700, h: 580 }, card: (t) => `background:#fff;border-radius:24px;box-shadow:0 10px 30px rgba(30,90,160,.08)`, inkOnCard: (t) => t.ink },
  pillars: { from: 'c24', desc: '흰 바탕 + 가로줄로 쪼갠 세로 빛 기둥(오른쪽 아래 · 양옆) + 왼쪽 아래 파란 쐐기 + 가운데 2줄 제목(위 줄 색) + 짙은 알약 꼬리표',
    bg: (t, p) => { const bars = [[1280, 300], [1350, 420], [1420, 360], [1490, 520], [1560, 440], [1630, 600], [1700, 480], [1770, 380]];
      return `<div style="position:absolute;inset:0;background:#fff"></div><div style="position:absolute;inset:0;overflow:hidden">
        ${bars.map(([x, h], i) => `<div style="position:absolute;left:${p.cover ? x - 120 : x + 40}px;bottom:${p.cover ? 60 : -120}px;width:58px;height:${p.cover ? h + 120 : h * .7}px;background:repeating-linear-gradient(180deg,${i % 2 ? t.mid : t.soft} 0 5px,transparent 5px 9px);opacity:${p.cover ? .55 : .3};-webkit-mask:linear-gradient(180deg,transparent,#000 40%,#000 70%,transparent)"></div>`).join('')}
        <div style="position:absolute;left:0;bottom:0;width:340px;height:120px;background:linear-gradient(90deg,${t.main},${t.mid});clip-path:polygon(0 30%,100% 100%,0 100%)"></div>
        <div style="position:absolute;left:0;right:0;bottom:0;height:16px;background:linear-gradient(90deg,${t.main},${t.soft} 70%,transparent)"></div></div>
      <p style="position:absolute;left:90px;top:56px;font:800 24px 'Poppins','${t.body}';color:${t.ink}"><span style="color:${t.main}">✕</span> ${esc(t.brand)}</p>`; },
    head: (t, p) => `${p.kick ? `<p style="position:absolute;left:0;right:0;top:66px;text-align:center"><span style="display:inline-block;background:${t.ink};color:#fff;border-radius:30px;padding:6px 26px;font:500 20px '${t.body}'">${esc(p.kick)}</span></p>` : ''}
      <h2 style="position:absolute;left:0;right:0;top:120px;text-align:center;font:700 52px/1.3 '${t.head}';color:${t.main}">${esc(p.title)}${p.lead ? `<br><span style="color:${t.ink}">${esc(p.lead)}</span>` : ''}</h2>`,
    box: { x: 120, y: 330, w: 1680, h: 640 }, card: (t) => `background:#fff;border:2px solid ${t.soft};border-radius:16px`, inkOnCard: (t) => t.ink },
  streak: { from: 'c25', desc: '흰 바탕 + 위 옅은 그라데이션 머리띠(영문 꼬리말 + 제목) + 오른쪽 위 휘어지는 가는 세로줄 다발',
    bg: (t, p) => { const n = 46; const lines = Array.from({ length: n }, (_, i) => { const x = 1400 + i * 11, y0 = 150 + 220 * Math.sin(i / n * Math.PI), h = 90 + 160 * Math.sin(i / n * Math.PI * 1.3); return `<rect x="${x}" y="${y0 - h / 2 - (p.cover ? 0 : 140)}" width="3" height="${h}" fill="${i > n * .6 ? t.mid : t.main}" opacity="${.25 + .6 * (i / n)}"/>`; }).join('');
      return `<div style="position:absolute;inset:0;background:#fff"></div><div style="position:absolute;left:0;right:0;top:0;height:${p.cover ? 0 : 250}px;background:linear-gradient(180deg,${t.pale},#fff)"></div>
      <svg style="position:absolute;left:0;top:0" width="1920" height="1080">${lines}</svg>
      <p style="position:absolute;left:90px;top:50px;font:800 22px 'Poppins','${t.body}';color:${t.ink}">◤◢ ${esc(t.brand)}</p>`; },
    head: (t, p) => `<p style="position:absolute;left:96px;top:96px;font:600 24px 'Poppins','${t.body}';color:${t.mid}">${esc(p.kick || '')}</p><h2 style="position:absolute;left:94px;top:134px;font:500 50px/1.3 '${t.head}';color:${t.ink}">${esc(p.title)}</h2>
      ${p.lead ? `<p style="position:absolute;left:96px;top:208px;width:1200px;font:400 26px '${t.body}';color:${t.ink2}">${esc(p.lead)}</p>` : ''}`,
    box: { x: 96, y: 330, w: 1728, h: 640 }, card: (t) => `background:#f3f4f6`, inkOnCard: (t) => t.ink },
};

// ---------- ② 상징 도형 ----------
// node(t, inner, s, filled) 아이콘 · 단계 마디 / photo(t, src, w, h) 사진 틀 / badge(t, text) 번호 · 꼬리표
export const SHAPES = {
  diamond: { from: 'c18', node: (t, inner, s, f) => `<div style="width:${s * 1.42}px;height:${s * 1.42}px;display:flex;align-items:center;justify-content:center;flex:none"><div style="width:${s}px;height:${s}px;transform:rotate(45deg);border-radius:${s * .12}px;border:3px solid ${t.main};background:${f ? t.main : '#fff'};display:flex;align-items:center;justify-content:center"><div style="transform:rotate(-45deg);text-align:center"><div>${inner}</div></div></div></div>`,
    photo: (t, src, w, h) => { const s = Math.min(w, h), x = (w - s) / 2, y = (h - s) / 2, D = 'clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)'; // 돌리지 않고 마름모로 자름(레이어 문서가 그대로 다시 그림)
      return `<div style="width:${w}px;height:${h}px;position:relative"><div style="position:absolute;left:${x}px;top:${y}px;width:${s}px;height:${s}px;background:#fff;${D}"></div><div style="position:absolute;left:${x + 16}px;top:${y + 16}px;width:${s - 32}px;height:${s - 32}px;overflow:hidden;${D}"><img src="file://${src}" style="width:100%;height:100%;object-fit:cover"></div></div>`; },
    badge: (t, s) => String(s).length <= 2 ? `<span style="display:inline-block;transform:rotate(45deg);width:46px;height:46px;background:${t.main};border-radius:6px;text-align:center"><b style="display:block;transform:rotate(-45deg);color:#fff;font:700 22px/46px 'Poppins'">${esc(s)}</b></span>`
      : `<span style="display:inline-flex;align-items:center;gap:12px;background:#fff;border:2px solid ${t.main};border-radius:8px;padding:4px 20px 4px 14px;font:700 24px 'Poppins','${t.body}';color:${t.main};white-space:nowrap"><i style="width:14px;height:14px;background:${t.main};transform:rotate(45deg);display:inline-block"></i>${esc(s)}</span>` },
  slant: { from: 'c19', node: (t, inner, s, f) => `<div style="width:${s * 1.3}px;height:${s * .8}px;transform:skewX(-14deg);background:${f ? t.main : '#fff'};border:3px solid ${t.main};display:flex;align-items:center;justify-content:center;flex:none"><div style="transform:skewX(14deg);text-align:center"><div>${inner}</div></div></div>`,
    photo: (t, src, w, h) => `<div style="width:${w}px;height:${h}px;clip-path:polygon(18% 0,100% 0,82% 100%,0 100%);overflow:hidden"><img src="file://${src}" style="width:100%;height:100%;object-fit:cover"></div>`,
    badge: (t, s) => `<span style="display:inline-block;transform:skewX(-14deg);background:${t.main};padding:4px 20px"><b style="display:block;transform:skewX(14deg);color:#fff;font:700 26px 'Poppins'">${esc(s)}</b></span>` },
  pill: { from: 'c20', node: (t, inner, s, f) => `<div style="width:${s * 1.5}px;height:${s * .9}px;border-radius:${s}px;background:${f ? t.main : t.pale};border:3px solid ${f ? t.main : t.soft};display:flex;align-items:center;justify-content:center;flex:none;text-align:center"><div>${inner}</div></div>`,
    photo: (t, src, w, h) => `<div style="width:${w}px;height:${h}px;border-radius:${Math.min(w, h) / 2}px;overflow:hidden"><img src="file://${src}" style="width:100%;height:100%;object-fit:cover"></div>`,
    badge: (t, s) => `<span style="display:inline-block;background:${t.mid};color:#fff;border-radius:30px;padding:4px 22px;font:700 24px 'Poppins'">${esc(s)}</span>` },
  orb: { from: 'c21', node: (t, inner, s, f) => `<div style="width:${s}px;height:${s}px;border-radius:50%;background:radial-gradient(circle at 32% 28%,#fff,${f ? t.mid : t.pale} 60%,${t.soft});border:2px solid #fff;box-shadow:0 14px 30px rgba(40,80,130,.18),inset 0 -8px 20px rgba(255,255,255,.7);display:flex;align-items:center;justify-content:center;flex:none;text-align:center"><div>${inner}</div></div>`,
    photo: (t, src, w, h) => `<div style="width:${w}px;height:${h}px;border-radius:28px;overflow:hidden;border:3px solid rgba(255,255,255,.9);box-shadow:0 18px 40px rgba(40,80,130,.2)"><img src="file://${src}" style="width:100%;height:100%;object-fit:cover"></div>`,
    badge: (t, s) => `<span style="display:inline-block;background:rgba(255,255,255,.8);border:2px solid ${t.soft};color:${t.mid};border-radius:30px;padding:4px 22px;font:700 24px 'Poppins'">${esc(s)}</span>` },
  // arch(아치 · 위만 둥근 사진 틀): 12/22 대표님 금지 — "네모와 별 차이 없는 단순한 도형, 테스트에서 가장 많이 봄". 기록용으로만 남김, 방향 · 주제에서 고르지 않는다.
  arch: { from: 'c22', banned: true, node: (t, inner, s, f) => `<div style="width:${s * 1.1}px;height:${s * 1.25}px;border-radius:${s}px ${s}px 16px 16px;background:${f ? `linear-gradient(180deg,${t.main},${t.mid})` : `linear-gradient(180deg,${t.pale},#fff)`};display:flex;align-items:center;justify-content:center;flex:none;text-align:center"><div>${inner}</div></div>`,
    photo: (t, src, w, h) => `<div style="width:${w}px;height:${h}px;border-radius:${w / 2}px ${w / 2}px 18px 18px;overflow:hidden"><img src="file://${src}" style="width:100%;height:100%;object-fit:cover"></div>`,
    badge: (t, s) => String(s).length <= 2 ? `<span style="display:inline-block;width:52px;height:52px;border-radius:50%;background:#fff;box-shadow:0 4px 12px rgba(0,0,0,.08);color:${t.mid};font:700 24px/52px 'Poppins';text-align:center">${esc(s)}</span>`
      : `<span style="display:inline-block;background:${t.soft};color:${t.ink};border-radius:30px 30px 8px 8px;padding:6px 26px 4px;font:700 22px 'Poppins','${t.body}';white-space:nowrap">${esc(s)}</span>` },
  polaroid: { from: 'c17', node: (t, inner, s, f) => `<div style="width:${s * 1.2}px;height:${s * 1.2}px;background:#fff;padding:12px 12px 30px;box-shadow:0 8px 20px rgba(0,0,0,.14);transform:rotate(-3deg);position:relative;flex:none"><span style="position:absolute;left:50%;top:-14px;width:80px;height:26px;margin-left:-40px;background:${t.accent};opacity:.55;transform:rotate(4deg)"></span><div style="width:100%;height:100%;background:${f ? t.main : t.pale};display:flex;align-items:center;justify-content:center;text-align:center"><div>${inner}</div></div></div>`,
    photo: (t, src, w, h) => `<div style="width:${w}px;height:${h}px;background:#fff;padding:16px 16px 54px;box-shadow:0 14px 34px rgba(0,0,0,.18);transform:rotate(-3deg);position:relative"><span style="position:absolute;left:50%;top:-18px;width:120px;height:34px;margin-left:-60px;background:${t.accent};opacity:.55;transform:rotate(3deg)"></span><img src="file://${src}" style="width:100%;height:100%;object-fit:cover"></div>`,
    badge: (t, s) => `<span style="display:inline-block;background:${t.accent};color:#fff;border-radius:6px;padding:4px 18px;font:700 24px 'Poppins';transform:rotate(-2deg)">${esc(s)}</span>` },
  chevron: { from: 'c23', node: (t, inner, s, f) => `<div style="width:${s * 1.5}px;height:${s * .9}px;background:${f ? t.main : t.soft};clip-path:polygon(0 0,85% 0,100% 50%,85% 100%,0 100%,15% 50%);display:flex;align-items:center;justify-content:center;flex:none;text-align:center;filter:drop-shadow(0 6px 14px rgba(0,0,0,.08))"><div>${inner}</div></div>`,
    photo: (t, src, w, h) => { const s = Math.min(w, h); return `<div style="width:${w}px;height:${h}px;display:flex;align-items:center;justify-content:center"><div style="width:${s}px;height:${s}px;border-radius:50%;overflow:hidden;border:12px solid #fff;box-shadow:0 14px 34px rgba(0,0,0,.14)"><img src="file://${src}" style="width:100%;height:100%;object-fit:cover"></div></div>`; },
    badge: (t, s) => `<span style="display:inline-block;background:${t.main};color:#fff;border-radius:30px;padding:4px 24px;font:700 24px 'Poppins'">${esc(s)}</span>` },
  ring: { from: 'c24', node: (t, inner, s, f) => `<div style="width:${s}px;height:${s}px;border-radius:50%;background:${f ? t.main : '#fff'};border:3px solid ${f ? '#fff' : t.mid};box-shadow:0 0 0 ${s * .07}px ${t.soft},0 0 0 ${s * .14}px ${t.pale};display:flex;align-items:center;justify-content:center;flex:none;text-align:center"><div>${inner}</div></div>`,
    photo: (t, src, w, h) => `<div style="width:${w}px;height:${h}px;border-radius:24px;overflow:hidden;border:3px solid ${t.mid};box-shadow:0 0 0 14px ${t.pale}"><img src="file://${src}" style="width:100%;height:100%;object-fit:cover"></div>`,
    badge: (t, s) => `<span style="display:inline-block;background:${t.main};color:#fff;border-radius:8px;padding:4px 20px;font:700 22px 'Poppins','${t.body}';white-space:nowrap">${esc(s)}</span>` },
  block: { from: 'c25', node: (t, inner, s, f) => `<div style="width:${s * 1.2}px;height:${s}px;background:${f ? t.ink : '#fff'};border-top:${s * .08}px solid ${f ? t.main : t.ink};display:flex;align-items:center;justify-content:center;flex:none;text-align:center;box-shadow:0 6px 16px rgba(0,0,0,.06)"><div>${inner}</div></div>`,
    photo: (t, src, w, h) => `<div style="width:${w}px;height:${h}px;overflow:hidden;border-bottom:16px solid ${t.ink}"><img src="file://${src}" style="width:100%;height:100%;object-fit:cover"></div>`,
    badge: (t, s) => `<span style="display:inline-block;background:${t.ink};color:#fff;padding:4px 22px;font:700 22px 'Poppins','${t.body}';white-space:nowrap">${esc(s)}</span>` },
};
// 원본에 있던 (판, 도형) 짝 — 합성기는 이 짝을 만들지 않는다
export const ORIGINAL = ['folder|polaroid', 'sheet|diamond', 'slash|slant', 'bar|pill', 'glass|orb', 'halo|arch', 'bracket|chevron', 'pillars|ring', 'streak|block'];

// ---------- ③ 쪽 구조 ----------
const ic = (t, k, s, col) => icon(t, k, s, col);
const LAYOUTS = {
  cover: (t, F, S, p) => { const B = F.box; return `${F.bg(t, { ...p, kick: t.brand, cover: 1 })}
    <div style="position:absolute;left:${B.x}px;top:250px;width:860px"><p style="font:500 30px '${t.body}';color:${t.main}">${esc(p.sub)}</p>
      <h1 style="font:${t.coverW || 700} 104px/1.18 '${t.head}';color:${t.ink};margin-top:20px">${esc(p.t1)}<br><span style="color:${t.main}">${esc(p.t2)}</span></h1>
      <p style="font:400 30px/1.6 '${t.body}';color:${t.ink2};margin-top:36px">${esc(p.lead || '')}</p></div>
    <div style="position:absolute;left:${B.x}px;bottom:120px;display:flex;gap:22px;align-items:center">${S.badge(t, p.badge || 'GUIDE')}<span style="font:400 26px '${t.body}';color:${t.ink2}">${esc(p.meta || '')}</span></div>
    <div style="position:absolute;right:${p.photoRight || 230}px;top:200px">${S.photo(t, p.photo, 680, 680)}</div>`; },
  contents: (t, F, S, p) => { const B = F.box; return `${F.bg(t, p)}${F.head(t, p)}<div style="position:absolute;left:${B.x}px;top:${B.y}px;width:${B.w}px;display:grid;grid-template-columns:repeat(${p.items.length > 4 ? 3 : p.items.length === 4 ? 2 : p.items.length},1fr);gap:34px">${p.items.map((x, i) => `<div style="${F.card(t)};padding:40px 40px 46px;display:flex;gap:30px;align-items:center">
      ${S.node(t, `<b style="font:700 40px 'Poppins';color:${i % 2 ? t.mid : t.main}">${String(i + 1).padStart(2, '0')}</b>`, 100)}<div><p style="font:700 36px '${t.head}';color:${F.inkOnCard(t)}">${esc(x[0])}</p><p style="font:400 24px/1.5 '${t.body}';color:#666;margin-top:10px">${esc(x[1])}</p></div></div>`).join('')}</div>`; },
  cards: (t, F, S, p) => { const B = F.box, n = p.items.length, cols = n === 4 ? 2 : 3; return `${F.bg(t, p)}${F.head(t, p)}<div style="position:absolute;left:${B.x}px;top:${B.y}px;width:${B.w}px;display:grid;grid-template-columns:repeat(${cols},1fr);gap:34px">${p.items.map((x) => `<div style="${F.card(t)};padding:36px 40px;display:flex;gap:30px;align-items:center;min-height:${n > 3 ? 270 : 440}px;${n > 3 ? '' : 'flex-direction:column;justify-content:center;text-align:center'}">
      ${S.node(t, ic(t, x[2], 54, t.main), 110)}<div><p style="font:700 38px '${t.head}';color:${t.main}">${esc(x[0])}</p><p style="font:400 26px/1.6 '${t.body}';color:#555;margin-top:12px">${esc(x[1])}</p></div></div>`).join('')}</div>`; },
  process: (t, F, S, p) => { const B = F.box, n = p.steps.length; return `${F.bg(t, p)}${F.head(t, p)}<div style="position:absolute;left:${B.x}px;top:${B.y + 10}px;width:${B.w}px;display:flex;justify-content:space-between">${p.steps.map((s, i) => `<div style="width:${B.w / n - 30}px;text-align:center;position:relative">
      ${i ? `<span style="position:absolute;left:-36px;top:110px;font:300 64px sans-serif;color:${t.soft2 || t.soft}">›</span>` : ''}<div style="height:280px;display:flex;align-items:center;justify-content:center">${S.node(t, `<p style="font:700 26px 'Poppins';color:${t.mid}">STEP ${i + 1}</p><p style="font:700 40px '${t.head}';color:${t.ink}">${esc(s[0])}</p>`, 190)}</div>
      <p style="font:400 26px/1.6 '${t.body}';color:#444;margin:20px 14px">${esc(s[1])}</p><p style="${F.card(t)};font:500 25px/1.5 '${t.body}';color:${t.main};padding:16px">${esc(s[2])}</p></div>`).join('')}</div>`; },
  compare: (t, F, S, p) => { const B = F.box; return `${F.bg(t, p)}${F.head(t, p)}<div style="position:absolute;left:${B.x}px;top:${B.y}px;width:${B.w}px;display:flex;gap:120px;align-items:stretch">${[p.a, p.b].map((c, i) => `<div style="flex:1;${F.card(t)};padding:70px 50px 40px;position:relative;${i ? `outline:3px solid ${t.main};outline-offset:-3px` : ''}">
      <div style="position:absolute;left:50%;top:-34px;transform:translateX(-50%)">${S.badge(t, c[0])}</div><p style="font:700 42px '${t.head}';color:${i ? t.main : t.ink2};text-align:center;margin-bottom:26px">${esc(c[1])}</p>
      ${c[2].map((x) => `<div style="display:flex;gap:16px;padding:16px 0;border-top:2px solid rgba(0,0,0,.06);font:400 28px/1.5 '${t.body}'"><span style="color:${i ? t.main : '#aaa'}">${i ? '✔' : '–'}</span><span style="color:#333">${esc(x)}</span></div>`).join('')}</div>`).join(`<span style="position:absolute;left:${B.w / 2 - 40}px;top:240px;font:300 110px sans-serif;color:${t.main}">›</span>`)}</div>`; },
  center: (t, F, S, p) => { const B = F.box, cx = B.x + B.w / 2; return `${F.bg(t, p)}${F.head(t, p)}<div style="position:absolute;left:${cx - 150}px;top:${B.y + B.h / 2 - 150}px;z-index:2">${S.node(t, `<p style="font:700 40px/1.3 '${t.head}';color:#fff;width:200px">${esc(p.core)}</p>`, 300, true)}</div>
    ${p.items.map((v, i) => { const L = i % 2 === 0, T = i < 2; return `<div style="position:absolute;${L ? `left:${B.x}px` : `left:${cx + 200}px`};top:${T ? B.y : B.y + B.h / 2 + 30}px;width:${B.w / 2 - 200}px;height:${B.h / 2 - 40}px;${F.card(t)};padding:34px 44px;${L ? '' : 'text-align:right'}">
      <p style="font:700 40px '${t.head}';color:${t.main}">${esc(v[0])}</p><p style="font:400 26px/1.6 '${t.body}';color:#555;margin-top:14px">${esc(v[1])}</p></div>`; }).join('')}`; },
  stats: (t, F, S, p) => { const B = F.box; return `${F.bg(t, p)}${F.head(t, p)}<div style="position:absolute;left:${B.x}px;top:${B.y}px;width:${B.w}px;display:grid;grid-template-columns:repeat(${p.items.length},1fr);gap:34px">${p.items.map((x) => `<div style="${F.card(t)};padding:46px 30px;text-align:center">
      <p style="font:500 24px 'Poppins','${t.body}';color:${t.mid};letter-spacing:.08em">${esc(x[0])}</p><p style="font:800 104px 'Poppins','${t.head}';color:${t.main};margin:10px 0">${esc(x[1])}</p>${S.badge(t, x[2])}<p style="font:400 25px/1.55 '${t.body}';color:#555;margin-top:20px">${esc(x[3])}</p></div>`).join('')}</div>
    ${p.photo ? `<div style="position:absolute;left:${B.x}px;top:${B.y + 400}px;width:${B.w}px;height:${B.h - 400}px;${F.card(t)};display:flex;align-items:center;padding:0 50px;gap:50px"><p style="font:700 34px '${t.head}';color:${t.ink}">${esc(p.note)}</p></div>` : ''}`; },
  chart: (t, F, S, p) => { const B = F.box, mx = Math.max(...p.bars.map((b) => b[1])), W = 900, H = 420; return `${F.bg(t, p)}${F.head(t, p)}<div style="position:absolute;left:${B.x}px;top:${B.y}px;width:${W + 120}px;height:${B.h}px;${F.card(t)};padding:40px 60px">
      <p style="font:700 34px '${t.head}';color:${t.ink}">${esc(p.chartT)}</p><svg width="${W}" height="${H + 70}" style="margin-top:20px">${p.bars.map((b, i) => { const bw = W / p.bars.length * .55, x = i * W / p.bars.length + bw * .4, bh = b[1] / mx * (H - 60); return `<rect x="${x}" y="${H - bh}" width="${bw}" height="${bh}" rx="10" fill="${i === (p.hi ?? p.bars.length - 1) ? t.main : t.soft}"/><text x="${x + bw / 2}" y="${H - bh - 14}" text-anchor="middle" font-size="28" font-family="Poppins" fill="${t.ink}">${esc(b[2] || b[1])}</text><text x="${x + bw / 2}" y="${H + 44}" text-anchor="middle" font-size="26" font-family="${t.body}" fill="#666">${esc(b[0])}</text>`; }).join('')}</svg></div>
    <div style="position:absolute;left:${B.x + W + 160}px;top:${B.y}px;right:${1920 - B.x - B.w}px">${p.notes.map((x) => `<div style="${F.card(t)};padding:30px 40px;margin-bottom:28px;display:flex;gap:26px;align-items:center">${S.node(t, ic(t, x[2], 40, t.main), 80)}<div><p style="font:700 34px '${t.head}';color:${t.main}">${esc(x[0])}</p><p style="font:400 24px/1.5 '${t.body}';color:#555;margin-top:6px">${esc(x[1])}</p></div></div>`).join('')}</div>`; },
  photoText: (t, F, S, p) => { const B = F.box; return `${F.bg(t, p)}${F.head(t, p)}<div style="position:absolute;left:${B.x + 40}px;top:${B.y - 10}px">${S.photo(t, p.photo, 620, 600)}</div>
    <div style="position:absolute;left:${B.x + 780}px;top:${B.y}px;width:${B.w - 780}px">${p.items.map((x, i) => `<div style="${F.card(t)};padding:30px 40px;margin-bottom:26px"><div style="display:flex;gap:20px;align-items:center">${S.badge(t, String(i + 1))}<span style="font:700 36px '${t.head}';color:${t.main}">${esc(x[0])}</span></div><p style="font:400 26px/1.6 '${t.body}';color:#444;margin-top:12px">${esc(x[1])}</p></div>`).join('')}</div>`; },
  closing: (t, F, S, p) => `${F.bg(t, { ...p, kick: t.brand })}<div style="position:absolute;left:0;right:0;top:300px;text-align:center"><p style="font:500 30px '${t.body}';color:${t.mid}">${esc(p.kick)}</p>
    <h1 style="font:${t.coverW || 700} 92px/1.25 '${t.head}';color:${t.ink};margin-top:20px">${esc(p.t1)}<br><span style="color:${t.main}">${esc(p.t2)}</span></h1></div>
    <div style="position:absolute;left:0;right:0;top:760px;display:flex;justify-content:center;gap:40px">${p.contacts.map((c) => `<div style="${F.card(t)};padding:22px 40px;display:flex;gap:16px;font:400 26px '${t.body}'"><b style="color:${t.main}">${esc(c[0])}</b><span style="color:#333">${esc(c[1])}</span></div>`).join('')}</div>`,
};
function css(t) { return `${fontFaces()} *{box-sizing:border-box;margin:0;word-break:keep-all} body{width:1920px;height:1080px;overflow:hidden;position:relative;font-family:'${t.body}',sans-serif;color:${t.ink}} .cr{position:absolute;right:60px;bottom:8px;font:400 15px '${t.body}';color:#888}`; }
export function pageHtml(t, frame, shape, p, dir = null) {
  const F = { ...FRAMES[frame], ...(dir?.card ? { card: dir.card } : {}), ...(dir?.head ? { head: dir.head } : {}) }, S = SHAPES[shape];
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css(t)}${dir?.css ? dir.css(t) : ''}</style></head><body>${(p.variant && p.variant !== 'base' ? VARIANTS[p.type][p.variant] : LAYOUTS[p.type])(t, F, S, p)}${p.credit ? `<p class="cr">${esc(p.credit)}</p>` : ''}</body></html>`;
}
export const LAYOUT_TYPES = Object.keys(LAYOUTS);
// 쪽 종류마다 고를 수 있는 구조 갈래: base(처음 것) + synth-layouts.mjs
export const VARIANT_NAMES = Object.fromEntries(Object.keys(LAYOUTS).map((k) => [k, ['base', ...Object.keys(VARIANTS[k] || {})]]));

// 색칠놀이 막기(12/22, 대표님 지적 뒤): 쪽마다 구조 갈래를 고르고, 덱끼리 구조가 절반 넘게 겹치면 버린다.
// usage: 지금까지 쓴 갈래 횟수 — 덜 쓴 갈래를 먼저 고른다(같은 수면 rnd로).
export function pickVariants(pages, usage, rnd = Math.random, allowed = null) {
  return pages.map((p) => { const names = (allowed?.[p.type] || VARIANT_NAMES[p.type]).filter((n) => VARIANT_NAMES[p.type].includes(n)); const min = Math.min(...names.map((n) => usage[`${p.type}:${n}`] || 0));
    const pool = names.filter((n) => (usage[`${p.type}:${n}`] || 0) === min); const v = pool[Math.floor(rnd() * pool.length)];
    return { ...p, variant: v }; });
}
export const signature = (pages) => pages.map((p) => `${p.type}:${p.variant || 'base'}`);
export function overlap(a, b) { const B = new Set(b); return a.filter((x) => B.has(x)).length / Math.min(a.length, b.length); }
export function countUse(usage, sig) { sig.forEach((k) => { usage[k] = (usage[k] || 0) + 1; }); }
