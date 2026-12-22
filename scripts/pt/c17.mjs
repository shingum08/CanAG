// 콘셉트 c17 — "서류철 교육 가이드": 옅은 색 종이 서류철(위에 색인 탭 3개, 지금 장 탭만 밝게) + 서류철을 묶는 세로 고무줄(짝색 한 줄).
// 표지에는 서류철 위에 놓인 사원증 소품(목줄 · 집게 · 사진 · 이름 띠)과 볼펜, 목차는 서류철을 연 안쪽 흰 종이 + 테이프 붙인 폴라로이드 두 장 + 문서 번호,
// 팀 소개는 알약 머리 + 얼굴 칸 4개. 색은 본색 한 가지의 옅은 · 본 · 짙은 단계 + 고무줄 짝색 하나.
// 원본(운영자가 미리캔버스에서 보낸 캡처 c17, 요양병원 친절 가이드 3장)에서 배운 것은 구조 · 비율 · 장치뿐. 글 · 그림 · 로고 · 색 값은 쓰지 않는다.
// theme: { brand, en, c0(바깥), c1(서류철), c2(본색), c3(짙은), band(고무줄), ink, head, body }
import { fontFaces, esc, icon } from './ptkit.mjs';

const cr = (p) => (p.credit ? `<p class="cr">${esc(p.credit)}</p>` : '');
const tabs = (t, on, y = 40, x = 130) => ['BASICS', 'CARE', 'PRACTICE'].map((s, i) => `<div style="position:absolute;left:${x + i * 220}px;top:${y}px;width:230px;height:70px;border-radius:22px 22px 0 0;background:${i === on ? '#fff' : t.c1};opacity:${i === on ? 1 : .9};box-shadow:0 -2px 6px rgba(0,0,0,.05);text-align:center;font:500 19px/56px 'Poppins';color:#6a7380;letter-spacing:.06em">${s}</div>`).join('');
const folder = (t, extra = '') => `<div style="position:absolute;left:60px;top:96px;right:60px;bottom:30px;background:linear-gradient(180deg,${t.c1},${t.c1}dd);border-radius:0 30px 30px 30px;box-shadow:0 16px 40px rgba(0,0,0,.10);${extra}"></div>`;
const band = (t, x) => `<div style="position:absolute;left:${x}px;top:70px;bottom:20px;width:16px;background:${t.band};border-radius:4px;box-shadow:2px 0 4px rgba(0,0,0,.18)"></div>`;
const polaroid = (src, x, y, w, rot, t) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;padding:14px 14px 40px;background:#fff;box-shadow:0 12px 30px rgba(0,0,0,.18);transform:rotate(${rot}deg)"><span style="position:absolute;left:50%;top:-16px;width:110px;height:30px;margin-left:-55px;background:${t.c2};opacity:.35;transform:rotate(${-rot}deg)"></span><div style="height:${w - 28}px;overflow:hidden"><img src="file://${src}" style="width:100%;height:100%;object-fit:cover"></div></div>`;

const PAGES = {
  cover: (t, p) => `<div style="position:absolute;inset:0;background:${t.c0}"></div>${tabs(t, -1)}${folder(t)}${band(t, 1180)}
    <p style="position:absolute;left:220px;top:250px;font:700 30px '${t.head}';color:${t.c3}"><span style="color:${t.c2}">✚</span> ${esc(t.brand)}</p>
    <h1 style="position:absolute;left:214px;top:300px;font:700 128px/1.12 '${t.head}';color:${t.c3}">${esc(p.t1)}<br><span style="font-weight:500">${esc(p.t2)}</span></h1>
    <p style="position:absolute;left:220px;top:640px;font:400 32px '${t.body}';color:#5d6a78">${esc(p.sub)}</p>
    <div style="position:absolute;left:220px;top:780px;width:420px;height:200px;background:#ffffffcc;border-radius:18px;padding:30px 34px"><p style="font:700 22px 'Poppins';color:${t.c3}">${esc(t.en)}</p><p style="font:400 20px '${t.body}';color:#5d6a78;margin-top:4px">${esc(p.dept)}</p><p style="font:500 18px 'Poppins';color:#5d6a78;margin-top:40px">${esc(p.code)}</p></div>
    <div style="position:absolute;left:1440px;top:-40px;width:70px;height:420px;background:linear-gradient(90deg,${t.c3},${t.c2});transform:rotate(18deg);transform-origin:top;border-radius:8px"></div>
    <div style="position:absolute;left:1290px;top:300px;width:520px;height:700px;transform:rotate(-8deg)"><div style="position:absolute;left:220px;top:-50px;width:80px;height:80px;border:10px solid #b9c0c8;border-radius:50%"></div>
      <div style="position:absolute;left:0;top:0;width:520px;height:700px;border-radius:28px;background:rgba(255,255,255,.55);border:3px solid rgba(255,255,255,.9);box-shadow:0 20px 40px rgba(0,0,0,.15)"></div>
      <div style="position:absolute;left:40px;top:70px;width:440px;height:500px;border-radius:16px;background:#fff;overflow:hidden"><div style="height:330px;overflow:hidden"><img src="file://${p.photo}" style="width:100%;height:100%;object-fit:cover"></div>
        <p style="text-align:center;margin-top:24px;font:400 22px '${t.body}';color:#5d6a78">${esc(p.badge[0])}</p><p style="text-align:center;font:700 44px '${t.head}';color:${t.ink}">${esc(p.badge[1])}</p>
        <span style="position:absolute;right:30px;top:290px;width:90px;height:90px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3c4,#d9a521 70%);box-shadow:0 4px 10px rgba(0,0,0,.2)"></span></div>
      <div style="position:absolute;left:40px;top:590px;width:440px;height:70px;background:${t.c3};color:#fff;text-align:center;font:700 26px/70px '${t.head}';transform:rotate(0deg)">★ ${esc(p.badge[2])} ★</div></div>
    <div style="position:absolute;left:1800px;top:560px;width:34px;height:560px;background:linear-gradient(90deg,#fff,#dfe5ea);border-radius:17px;transform:rotate(-16deg);box-shadow:4px 6px 10px rgba(0,0,0,.15)"><span style="position:absolute;left:0;top:0;width:34px;height:150px;background:${t.c2};border-radius:17px 17px 0 0"></span></div>${cr(p)}`,
  contents: (t, p) => `<div style="position:absolute;inset:0;background:${t.c0}"></div><div style="position:absolute;left:60px;top:60px;right:60px;bottom:-40px;background:${t.c1};border-radius:30px"></div>
    <h2 style="position:absolute;left:150px;top:150px;font:400 78px 'Poppins';color:${t.c3}">CONTENTS <span style="font:600 40px '${t.head}'">목차 안내</span></h2>
    <p style="position:absolute;left:1630px;top:110px;font:500 19px/2 'Poppins','${t.body}';color:${t.c3}">FILE NO.<br><b>${esc(p.file)}</b><br>DEPT.<br><b>${esc(p.dept)}</b></p>
    ${tabs(t, 0, 300, 120)}<div style="position:absolute;left:110px;top:368px;right:110px;bottom:-40px;background:#fff;border-radius:0 26px 0 0"></div>${band(t, 1830)}
    ${polaroid(p.photos[0], 1040, 120, 320, -4, t)}${polaroid(p.photos[1], 1300, 190, 300, 6, t)}
    ${p.items.map((x, i) => `<div style="position:absolute;left:${i < 5 ? 200 : 940}px;top:${430 + (i % 5) * 120}px;width:700px;height:90px;background:${t.c0};border-left:6px solid ${t.c2};display:flex;align-items:center;gap:26px;padding:0 30px"><span style="background:${t.c2};color:#fff;border-radius:20px;padding:2px 16px;font:700 18px 'Poppins'">${String(i + 1).padStart(2, '0')}</span><span style="font:500 25px '${t.body}';color:${t.ink}">${esc(x)}</span></div>`).join('')}${cr(p)}`,
  team: (t, p) => `<div style="position:absolute;inset:0;background:${t.c0}"></div>${tabs(t, 2)}<div style="position:absolute;left:60px;top:96px;right:60px;bottom:30px;background:#fff;border-radius:0 30px 30px 30px;box-shadow:0 16px 40px rgba(0,0,0,.10);border:14px solid ${t.c1}"></div>${band(t, 1830)}
    <h2 style="position:absolute;left:140px;top:200px;font:500 66px '${t.head}';color:${t.c3}">${esc(p.title)}</h2><p style="position:absolute;left:1000px;top:190px;width:780px;font:400 22px/1.7 '${t.body}';color:#5d6a78">${esc(p.lead)}</p>
    <div style="position:absolute;left:140px;right:140px;top:390px;border-top:2px solid ${t.c1}"></div>
    ${p.members.map((m, i) => { const L = 150 + i * 410; return `<div style="position:absolute;left:${L + 60}px;top:370px;width:270px;text-align:center;background:${t.c3};color:#fff;border-radius:30px;padding:8px;font:700 22px '${t.head}'">${esc(m[0])}</div>
      <div style="position:absolute;left:${L}px;top:450px;width:390px;height:330px;background:${t.c0};display:flex;align-items:center;justify-content:center"><span style="display:inline-flex;width:210px;height:210px;border-radius:50%;background:#fff;align-items:center;justify-content:center">${icon(t, m[3], 110, t.c2)}</span></div>
      <p style="position:absolute;left:${L}px;top:810px;width:390px;text-align:center;font:700 40px '${t.head}';color:${t.c2}">${esc(m[1])} <span style="font:400 20px '${t.body}';color:#7a8590">| ${esc(m[2])}</span></p>
      <p style="position:absolute;left:${L + 20}px;top:880px;width:350px;text-align:center;font:400 20px/1.6 '${t.body}';color:#5d6a78">${esc(m[4])}</p>`; }).join('')}
    <p style="position:absolute;left:150px;top:980px;font:700 20px '${t.head}';color:${t.c3}">✚ ${esc(t.brand)} <span style="font-weight:400;color:#7a8590">| ${esc(p.dept)}</span></p><p style="position:absolute;right:220px;top:982px;font:500 18px 'Poppins';color:#7a8590">${esc(p.code)}</p>`,
};
function css(t) {
  return `${fontFaces()} *{box-sizing:border-box;margin:0;word-break:keep-all} body{width:1920px;height:1080px;overflow:hidden;position:relative;font-family:'${t.body}',sans-serif;color:${t.ink}}
  .cr{position:absolute;right:60px;bottom:8px;font:400 15px '${t.body}';color:#888}`;
}
export const pageHtml = (t, p) => `<!doctype html><html><head><meta charset="utf-8"><style>${css(t)}</style></head><body>${PAGES[p.type](t, p)}</body></html>`;
export const PAGE_TYPES = Object.keys(PAGES);
