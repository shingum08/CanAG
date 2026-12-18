// 스윙댄스 시험 시안 4장(12/19): 포스터 · 리플릿 · 카드뉴스 · PPT 한 장씩, 구조를 서로 다르게.
// 사진 · GPU 없이(운영자: 언리얼 작업 중이라 GPU 부담 금지, 무료 사진 사이트는 요청 제한) — 글자 · 도형 · 스텝 발자국 그림을 코드로.
// 색: 창고 분위기 카드에 '스윙 · 1940년대 빅밴드'가 없어(네온 · 그래피티가 뽑힘) 주제에서 직접 정함 — 크림 · 남색 · 빨강 · 겨자 · 청록.
// PPT는 창고의 PT 쪽 구조(c01 cycle4)를 그대로 쓰고 내용 · 테마만 스윙으로.
// 실행: node scripts/swing/make.mjs → workspace/swing/*.html · *.png, 이어서 레이어 문서 workspace/swing/layer/*.json
import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright-core';
import { pageHtml } from '../pt/ptkit.mjs';
import { fromHtmlFile, renderDoc } from '../../src/layer/doc.mjs';
const ROOT = path.resolve(import.meta.dirname, '../..'); const OUT = path.join(ROOT, 'workspace/swing'); fs.mkdirSync(path.join(OUT, 'layer'), { recursive: true });
const F = (fam, file) => `@font-face{font-family:'${fam}';src:url('file://${ROOT}/assets/fonts/${file}')}`;
const FONTS = [F('Limelight', 'Limelight-Regular.ttf'), F('Lobster', 'Lobster-Regular.ttf'), F('BlackHanSans', 'BlackHanSans-Regular.ttf'), F('Bebas', 'BebasNeue-Regular.ttf'),
  F('Poiret', 'PoiretOne-Regular.ttf'), F('Noto', 'NotoSansKR_wght_.ttf'), F('Josefin', 'JosefinSans_wght_.ttf'), F('YeonSung', 'YeonSung-Regular.ttf'), F('Abril', 'AbrilFatface-Regular.ttf')].join('');
const C = { cream: '#f3e7cc', paper: '#f6eedb', navy: '#1b2442', navy2: '#25335c', red: '#c63a2f', mustard: '#e3a52b', teal: '#2c6e69', ink: '#1b2442' };
const doc = (W, H, body, css = '') => `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}*{box-sizing:border-box;margin:0;padding:0;word-break:keep-all}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;font-family:'Noto'}.ab{position:absolute}${css}</style></head><body>${body}</body></html>`;

// 발자국(신발 밑창) 한 짝: 앞꿈치 + 뒤꿈치. 스텝 그림에 쓴다
const foot = (x, y, rot, s, col, left = true, op = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${left ? -s : s} ${s})" opacity="${op}"><path d="M0,-34 C14,-34 18,-18 16,-4 C14,8 8,14 2,16 C-8,16 -14,8 -14,-6 C-14,-22 -10,-34 0,-34 Z" fill="${col}"/><ellipse cx="1" cy="30" rx="10" ry="11" fill="${col}"/></g>`;
// 스텝 그림: [x, y, 회전, 왼발?, 순서 글]
const steps = (list, s, col, num) => list.map(([x, y, r, l, n], i) => foot(x, y, r, s, col, l) + (n ? `<text x="${x + (l ? -34 : 34) * s}" y="${y + 6}" text-anchor="middle" font-family="Bebas" font-size="${26 * s}" fill="${num}">${n}</text>` : '')).join('');
const star = (x, y, r, col) => `<path d="M${x},${y - r} L${x + r * .28},${y - r * .28} L${x + r},${y} L${x + r * .28},${y + r * .28} L${x},${y + r} L${x - r * .28},${y + r * .28} L${x - r},${y} L${x - r * .28},${y - r * .28} Z" fill="${col}"/>`;
const note = (x, y, s, col) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${col}"><ellipse cx="0" cy="40" rx="13" ry="10" transform="rotate(-20 0 40)"/><rect x="10" y="-30" width="4" height="70"/><path d="M14,-30 C30,-20 34,-6 26,8 C30,-6 26,-14 14,-16 Z"/></g>`;

// 1) 포스터 1080×1620 — 아르데코 햇살(빛살 무대) + 큰 영문 · 한글 제목 + 아래 크림 정보 띠(날짜 · 장소 크게)
function poster() {
  const W = 1080, H = 1620, cx = 540, cy = 1210; let rays = '';
  for (let i = 0; i < 36; i++) { const a0 = Math.PI + i * Math.PI / 18, a1 = a0 + Math.PI / 36, R = 1700; rays += `<path d="M${cx},${cy} L${cx + R * Math.cos(a0)},${cy + R * Math.sin(a0)} L${cx + R * Math.cos(a1)},${cy + R * Math.sin(a1)} Z" fill="${C.navy2}"/>`; }
  const arcs = [330, 372, 414].map((r, i) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.mustard}" stroke-width="${i === 0 ? 10 : 4}" opacity="${1 - i * .25}"/>`).join('');
  const deco = [star(130, 210, 26, C.mustard), star(950, 300, 20, C.cream), star(170, 760, 16, C.cream), star(905, 820, 30, C.mustard), note(880, 470, 1.4, C.mustard), note(110, 540, 1.1, C.cream)].join('');
  // 붉은 해 = 무대: 그 위에 스윙아웃처럼 원을 그리는 발자국(겨자색)
  const walk = steps([[400, 1060, -60, true], [470, 1000, -30, false], [560, 985, 10, true], [645, 1015, 45, false], [700, 1085, 80, true], [380, 1150, -100, false]], 1.1, C.mustard, null);
  const body = `<svg class="ab" width="${W}" height="${H}" style="left:0;top:0"><rect width="${W}" height="${H}" fill="${C.navy}"/>${rays}<circle cx="${cx}" cy="${cy}" r="300" fill="${C.red}"/>${arcs}${deco}${walk}</svg>
  <p class="ab" style="left:0;right:0;top:86px;text-align:center;font:400 30px 'Josefin';letter-spacing:.42em;color:${C.cream}">SWING &amp; STEP PRESENTS</p>
  <p class="ab" style="left:130px;top:150px;font:400 150px 'Lobster';color:${C.mustard};transform:rotate(-8deg);text-shadow:6px 6px 0 ${C.red}">Saturday</p>
  <p class="ab" style="left:0;right:0;top:280px;text-align:center;font:400 300px/1 'Abril';color:${C.cream};letter-spacing:.01em;text-shadow:10px 10px 0 ${C.red}">SWING</p>
  <p class="ab" style="left:0;right:0;top:600px;text-align:center;font:400 104px/1 'Limelight';color:${C.cream};letter-spacing:.36em;padding-left:.36em">SOCIAL</p>
  <p class="ab" style="left:0;right:0;top:760px;text-align:center;font:400 112px/1.05 'BlackHanSans';color:${C.mustard}">토요 스윙 파티</p>
  <p class="ab" style="left:0;right:0;top:890px;text-align:center;font:700 36px 'Noto';color:${C.cream};letter-spacing:.08em"><span style="background:${C.navy};padding:6px 22px">LIVE · 블루 문 빅밴드 7인조</span></p>
  <div class="ab" style="left:0;top:1270px;width:${W}px;height:350px;background:${C.cream}"></div>
  <p class="ab" style="left:70px;top:1300px;font:400 168px/1 'Bebas';color:${C.navy}">1.23 SAT</p>
  <p class="ab" style="left:620px;top:1300px;font:400 168px/1 'Bebas';color:${C.red}">7PM</p>
  <p class="ab" style="left:72px;top:1470px;font:400 60px/1 'BlackHanSans';color:${C.navy}">망원 스윙홀 B1</p>
  <p class="ab" style="left:72px;top:1548px;font:500 28px 'Noto';color:${C.navy}">입장 15,000원 · 입문자 환영 · 6:30 무료 맛보기 강습</p>`;
  return doc(W, H, body);
}

// 2) 리플릿 A4 1240×1754 — 신문식 2단: 빨간 머리 띠(물방울 무늬) · 왼쪽 4주 커리큘럼(주마다 스텝 그림) · 오른쪽 남색 안내 카드 · 아래 청록 띠
function leaflet() {
  const W = 1240, H = 1754; let dots = '';
  for (let y = 30; y < 470; y += 54) for (let x = 880 + ((y / 54) % 2) * 27; x < W + 30; x += 54) dots += `<circle cx="${x}" cy="${y}" r="12" fill="${C.cream}" opacity=".9"/>`;
  const weeks = [
    ['01', '기본 리듬 익히기', '6카운트를 몸으로 세고, 록 스텝으로 체중을 뒤로 옮기는 연습부터.', [[60, 70, 0, true, '1'], [110, 80, 0, false, '2']]],
    ['02', '트리플 스텝과 첫 턴', '3&4 · 5&6, 발을 세 번씩. 손을 잡고 첫 언더암 턴까지.', [[40, 60, -10, true, '3'], [80, 70, 0, false, '&'], [120, 60, 10, true, '4']]],
    ['03', '8카운트 스윙아웃', '린디합의 꽃. 둘이 원을 그리며 나갔다 들어오는 기본 동작.', [[40, 90, 30, true, '1'], [90, 50, 60, false, '3'], [140, 80, 100, true, '5'], [100, 120, 150, false, '7']]],
    ['04', '소셜 데뷔', '마지막 주는 실제 소셜에서. 강사와 선배들이 먼저 신청해요.', [[50, 70, -20, true], [95, 60, 0, false], [140, 75, 20, true]]],
  ];
  const rows = weeks.map(([n, t, d, st], i) => { const y = 600 + i * 230; return `
    <div class="ab" style="left:80px;top:${y}px;width:110px;height:110px;border-radius:50%;background:${C.mustard};display:flex;align-items:center;justify-content:center;font:400 64px 'Bebas';color:${C.navy}">${n}</div>
    <p class="ab" style="left:222px;top:${y + 8}px;font:400 50px 'BlackHanSans';color:${C.navy}">${t}</p>
    <p class="ab" style="left:224px;top:${y + 78}px;width:420px;font:400 26px/1.55 'Noto';color:#3b3a3a">${d}</p>
    <svg class="ab" width="200" height="170" style="left:${640}px;top:${y - 10}px">${steps(st, .95, C.red, C.navy)}</svg>
    ${i < 3 ? `<div class="ab" style="left:80px;top:${y + 196}px;width:720px;border-top:2px dashed #cdbb93"></div>` : ''}`; }).join('');
  const info = [['일정', '2. 6 ~ 2. 27', '2027 · 매주 토요일'], ['시간', '오후 4 ~ 6시', '2시간 × 4회'], ['장소', '망원 스윙홀', '지하 1층'], ['수강료', '120,000원', '4주 · 혼자 신청 가능'], ['준비물', '매끈한 운동화', '편한 옷 · 물']].map(([k, v, s], i) => `
    <div class="ab" style="left:892px;top:${640 + i * 165}px;width:290px">
      <p style="font:700 22px 'Noto';letter-spacing:.2em;color:${C.mustard}">${k}</p><p style="font:400 38px/1.25 'BlackHanSans';color:${C.cream};margin-top:6px">${v}</p><p style="font:400 22px 'Noto';color:#c9cbd6;margin-top:4px">${s}</p></div>`).join('');
  const body = `<div class="ab" style="inset:0;background:${C.paper}"></div>
  <div class="ab" style="left:0;top:0;width:${W}px;height:470px;background:${C.red}"></div><svg class="ab" width="${W}" height="470" style="left:0;top:0">${dots}</svg>
  <p class="ab" style="left:80px;top:70px;font:400 34px 'Josefin';letter-spacing:.3em;color:${C.cream}">SWING &amp; STEP · 입문반</p>
  <p class="ab" style="left:76px;top:130px;font:400 128px/1.08 'BlackHanSans';color:${C.cream}">스윙댄스,<br>처음부터 4주</p>
  <p class="ab" style="left:80px;top:400px;font:500 30px 'Noto';color:${C.cream}">파트너 없이, 혼자 신청해도 괜찮아요</p>
  <p class="ab" style="left:80px;top:520px;font:400 34px 'Limelight';letter-spacing:.12em;color:${C.red}">4-WEEK CURRICULUM</p>
  ${rows}
  <div class="ab" style="left:860px;top:520px;width:330px;height:960px;background:${C.navy};border-radius:6px"></div>
  <p class="ab" style="left:900px;top:560px;font:400 34px 'Limelight';letter-spacing:.1em;color:${C.cream}">CLASS INFO</p>
  ${info}
  <div class="ab" style="left:0;top:1540px;width:${W}px;height:214px;background:${C.teal}"></div>
  <p class="ab" style="left:80px;top:1580px;font:700 26px 'Noto';letter-spacing:.2em;color:${C.mustard}">첫 수업</p>
  <p class="ab" style="left:76px;top:1616px;font:400 100px/1 'Bebas';color:${C.cream}">2027. 2. 6 SAT 4PM</p>
  <p class="ab" style="left:800px;top:1600px;width:380px;text-align:right;font:400 28px/1.6 'Noto';color:${C.cream}">신청 · 문의<br><b style="font-size:34px">swingnstep.example</b></p>`;
  return doc(W, H, body);
}

// 3) 카드뉴스 표지 1080×1350 — 청록 물방울 무늬 + 오른쪽 아래로 크게 걸친 레코드판(라벨에 '3') + 왼쪽 위 큰 제목
function cardnews() {
  const W = 1080, H = 1350, cx = 760, cy = 1040, R = 480; let dots = '', grooves = '';
  for (let y = 20; y < H; y += 72) for (let x = 20 + ((y / 72) % 2) * 36; x < W; x += 72) dots += `<circle cx="${x}" cy="${y}" r="9" fill="${C.mustard}" opacity=".35"/>`;
  for (let r = 200; r < R; r += 14) grooves += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#2f2f35" stroke-width="2"/>`;
  const body = `<svg class="ab" width="${W}" height="${H}" style="left:0;top:0"><rect width="${W}" height="${H}" fill="${C.teal}"/>${dots}
    <circle cx="${cx + 14}" cy="${cy + 18}" r="${R}" fill="#0f1a1a" opacity=".35"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="#141418"/>${grooves}
    <path d="M${cx - 380},${cy - 300} A480,480 0 0 1 ${cx + 60},${cy - 470}" stroke="#ffffff" stroke-opacity=".14" stroke-width="40" fill="none"/>
    <circle cx="${cx}" cy="${cy}" r="190" fill="${C.red}"/><circle cx="${cx}" cy="${cy}" r="176" fill="none" stroke="${C.cream}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="12" fill="#141418"/></svg>
  <p class="ab" style="left:${cx - 190}px;top:${cy - 168}px;width:380px;text-align:center;font:400 30px 'Josefin';letter-spacing:.3em;color:${C.cream}">SIDE A</p>
  <p class="ab" style="left:${cx - 190}px;top:${cy - 140}px;width:380px;text-align:center;font:400 220px/1 'Limelight';color:${C.cream}">3</p>
  <p class="ab" style="left:${cx - 190}px;top:${cy + 78}px;width:380px;text-align:center;font:400 30px 'BlackHanSans';color:${C.cream}">입문 가이드</p>
  <p class="ab" style="left:72px;top:90px;font:400 34px 'Josefin';letter-spacing:.3em;color:${C.cream}">SWING &amp; STEP</p>
  <p class="ab" style="left:66px;top:150px;font:400 150px/1.05 'BlackHanSans';color:${C.cream}">스윙댄스,</p>
  <p class="ab" style="left:68px;top:312px;font:400 92px/1.1 'BlackHanSans';color:${C.mustard}">처음이라면<br>딱 3가지만</p>
  <p class="ab" style="left:72px;top:540px;width:430px;font:500 30px/1.6 'Noto';color:${C.cream}">혼자 와도 괜찮고,<br>박자를 몰라도 되고,<br>운동화면 충분해요.</p>
  <p class="ab" style="left:72px;top:1250px;font:400 40px 'Bebas';letter-spacing:.1em;color:${C.cream}">1 / 4 &nbsp; 넘겨 보세요 →</p>`;
  return doc(W, H, body);
}

// 4) PPT 1920×1080 — 창고 PT 구조(c01 cycle4, 4단계 순환)를 그대로: 스윙 기본 6카운트
function ppt() {
  const t = { mode: 'light', motif: 'corner', bg: C.paper, bgCss: `linear-gradient(135deg,#f8f1e0,#efe1c2)`, bg2: '#efe3c6', panel: '#fffaf0', line: '#d6c39b', text: C.navy, sub: '#6b6052',
    warm: C.red, cool: C.teal, head: 'Black Han Sans', body: 'Noto Sans KR', latin: 'Limelight', latinWeight: 400 };
  return pageHtml(t, { type: 'cycle4', no: '02', cat: '입문 커리큘럼', chapter: 'CHAPTER 02', title: '스윙 기본 리듬, *네 가지*면 된다',
    center: '6카운트', centerSub: '모든 동작의 바탕',
    items: [{ icon: 'shoe', title: '록 스텝 · 1, 2', text: '뒤로 살짝 체중을 옮겼다가 돌아오기' }, { icon: 'clock', title: '트리플 스텝 · 3&4', text: '왼발로 작게 세 번, 박자를 쪼개서' },
      { icon: 'star', title: '트리플 스텝 · 5&6', text: '오른발로 세 번, 몸은 위아래로 바운스' }, { icon: 'people', title: '커넥션', text: '손끝 힘으로 리드하고 따라가기' }] });
}

const pages = { poster: [poster(), 1080, 1620], leaflet: [leaflet(), 1240, 1754], cardnews: [cardnews(), 1080, 1350], ppt: [ppt(), 1920, 1080] };
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome' });
for (const [k, [html, w, h]] of Object.entries(pages)) {
  const f = path.join(OUT, k + '.html'); fs.writeFileSync(f, html);
  const pg = await b.newPage({ viewport: { width: w, height: h } }); await pg.goto('file://' + f); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(300);
  const over = await pg.evaluate(([W, H]) => [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > W + 2 || r.bottom > H + 2) && !e.closest('svg'); }).map((e) => e.textContent.slice(0, 20)), [w, h]);
  await pg.screenshot({ path: path.join(OUT, k + '.png') }); await pg.close();
  const d = await fromHtmlFile(b, f, { width: w, height: h }, { kind: 'swing-test', page: k });
  fs.writeFileSync(path.join(OUT, 'layer', k + '.json'), JSON.stringify(d)); await renderDoc(b, d, path.join(OUT, 'layer', k + '.png'));
  console.log(k, 'over', over.length ? over : 0, 'layers', d.layers.length);
}
await b.close();
