// 참고 시안 5장에서 뽑은 '글자 = 디자인' 기법 5가지 × 새 주제 2장 = 10장 (12/16, 운영자 요청)
// node scripts/lettering/designs.mjs [이름…]  → workspace/lettering/<이름>.png
// 기법(원본의 글·그림은 쓰지 않음, 구성 원리만):
//  T1 모듈 블록 글자: 굵은 글자를 칸마다 꽉 채워 격자로 쌓고, 굵은 필기체 리본이 그 위를 가로지른다. 2색.
//  T2 입체로 뽑아 쌓은 세리프: 크기가 다른 세리프 글자를 비스듬한 입체로 뽑아 맞물리게 쌓는다. 단색 바탕 + 흰 글자.
//  T3 잘린 거대 세리프 + 정보 격자: 큰 세리프를 화면 끝에서 자르고, 작은 정보 글씨를 격자에, 가는 십자선과 큰 점.
//  T4 모양을 채운 글자: 사물 실루엣 안을 굵은 글자 줄로 꽉 채워 사물 자체가 글자가 된다. 파스텔 풍경.
//  T5 줄마다 꽉 맞춘 빈티지 레터링: 굵고 좁은 큰 줄과 작은 장식 줄을 번갈아 같은 폭에 맞추고, 어긋난 그림자.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { txt, line, shape, font, fit, extrude, grain, render, adv } from './lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const W = 1200, H = 1600;
const svg = (body, bg, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${grain(0.1)}${defs}</defs><rect width="${W}" height="${H}" fill="${bg}"/>${body}<rect width="${W}" height="${H}" filter="url(#gr)"/></svg>`;
const SANS = 'IBMPlexSansKR-Regular', SANSB = 'IBMPlexSansKR-SemiBold';

// ---------- T1 모듈 블록 + 필기체 리본 ----------
function t1({ ink, paper, rows, top, ribbon, side, bottom, bottomScript }) {
  const gx = 90, gw = 920, gy = 330, gh = 920, rh = gh / rows.length;
  let o = '';
  // 위: 속이 빈 필기체 큰 낱말 (원본의 고리 장식 역할)
  o += txt('MonsieurLaDoulaise-Regular', top, 90, 90, 900, 230, `fill="none" stroke="${ink}" stroke-width="3" vector-effect="non-scaling-stroke"`, 'fill', 0, 1.6);
  rows.forEach((r, i) => {
    const cw = gw / r.length;
    [...r].forEach((ch, j) => { if (ch !== ' ') o += txt('RubikMonoOne-Regular', ch, gx + j * cw + 6, gy + i * rh + 8, cw - 12, rh - 16, `fill="${ink}"`); });
  });
  // 리본: 굵은 필기 획(잉크 테두리 + 바탕색 속)
  o += `<path d="${ribbon}" fill="none" stroke="${ink}" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/><path d="${ribbon}" fill="none" stroke="${paper}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>`;
  const end = ribbon.trim().split(/[ ,]+/).slice(-2).map(Number);
  const star = Array.from({ length: 24 }, (_, k) => { const a = (k / 24) * Math.PI * 2, r = k % 2 ? 30 : 68; return `${(end[0] + r * Math.cos(a)).toFixed(1)},${(end[1] + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
  o += `<polygon points="${star}" fill="${ink}"/>`;
  // 아래: 굵은 낱말 + 속 빈 필기체
  o += txt('RubikMonoOne-Regular', bottom, 90, 1330, 380, 90, `fill="${ink}"`, 'fill', 0, 1.3);
  o += txt('PinyonScript-Regular', bottomScript, 490, 1300, 470, 150, `fill="none" stroke="${ink}" stroke-width="2.5" vector-effect="non-scaling-stroke"`, 'fill', 0, 1.4);
  // 오른쪽 세로 정보
  o += `<g transform="translate(1138 1450) rotate(-90)">${txt('RubikMonoOne-Regular', side[0], 0, -44, 760, 44, `fill="${ink}"`, 'fill', 0, 1.2)}${txt('PinyonScript-Regular', side[1], 790, -70, 330, 76, `fill="${ink}"`, 'fill', 0, 1.3)}</g>`;
  return svg(o, paper);
}

// ---------- T5 줄마다 꽉 맞춘 빈티지 ----------
function swirl(x, y, dir, c, s = 1) {
  const d = `M ${x} ${y} c ${dir * 40 * s} ${-2 * s}, ${dir * 80 * s} ${-26 * s}, ${dir * 110 * s} ${-6 * s} c ${dir * 24 * s} ${16 * s}, ${dir * 6 * s} ${40 * s}, ${dir * -14 * s} ${30 * s} c ${dir * -16 * s} ${-8 * s}, ${dir * -6 * s} ${-26 * s}, ${dir * 10 * s} ${-22 * s}`;
  return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${5 * s}" stroke-linecap="round"/><circle cx="${x + dir * 150 * s}" cy="${y - 6 * s}" r="${7 * s}" fill="none" stroke="${c}" stroke-width="${4 * s}"/>`;
}
function t5({ bg, big, shadow, small, lines, foot, bigFont = 'Anton-Regular', smallFont = 'AlfaSlabOne-Regular', footFont = SANSB }) {
  const x = 110, w = 980; let y = 110, o = '';
  for (const L of lines) {
    if (L.kind === 'big') {
      o += txt(bigFont, L.text, x + 12, y + 10, w, L.h, `fill="${shadow}"`, 'fill', 0, 2.2);
      o += txt(bigFont, L.text, x, y, w, L.h, `fill="${big}"`, 'fill', 0, 2.2);
    } else if (L.kind === 'small') {
      const tw = L.w || 420; const tx = x + (w - tw) / 2;
      o += txt(smallFont, L.text, tx, y, tw, L.h, `fill="${small}"`, 'fill', 0, 2);
      o += swirl(tx - 30, y + L.h * 0.6, -1, small, L.h / 70) + swirl(tx + tw + 30, y + L.h * 0.6, 1, small, L.h / 70);
    } else if (L.kind === 'rule') {
      const tw = L.w || 360; const tx = x + (w - tw) / 2;
      o += txt(smallFont, L.text, tx, y, tw, L.h, `fill="${small}"`, 'fill', 0, 2);
      o += `<rect x="${x + 40}" y="${y + L.h / 2 - 3}" width="${tx - x - 70}" height="5" fill="${small}"/><rect x="${tx + tw + 30}" y="${y + L.h / 2 - 3}" width="${x + w - 40 - tx - tw - 30}" height="5" fill="${small}"/>`;
    }
    y += L.h + (L.gap ?? 26);
  }
  o += line(footFont, foot, W / 2, H - 70, 30, `fill="${small}"`, 'middle', 2);
  return svg(o, bg);
}

// ---------- T3 잘린 거대 세리프 + 정보 격자 ----------
function star4(x, y, r, c) { return `<path d="M ${x} ${y - r} Q ${x} ${y} ${x + r} ${y} Q ${x} ${y} ${x} ${y + r} Q ${x} ${y} ${x - r} ${y} Q ${x} ${y} ${x} ${y - r} Z" fill="${c}"/>`; }
function t3({ bg, ink, top, krBig, enBig, dateTop, info, info2, dateMid }) {
  let o = '';
  const serif = 'BodoniModa_opsz_wght_';
  o += txt(serif, top[0], 320, -40, 860, 230, `fill="${ink}"`, 'fill', 0, 1.25);
  o += txt(serif, top[1], 320, 205, 760, 200, `fill="${ink}"`, 'fill', 0, 1.25);
  o += `<circle cx="1125" cy="262" r="30" fill="${ink}"/><circle cx="1125" cy="365" r="30" fill="${ink}"/>`;
  // 위 날짜 줄
  o += line(SANS, dateTop, 40, 455, 19, `fill="${ink}"`, 'start', 1);
  // 정보 격자 (라벨 · 값)
  const block = (bx, by, rows) => rows.map(([k, v], i) => line(SANSB, k, bx, by + i * 74, 18, `fill="${ink}"`) + v.split('\n').map((vv, j) => line(SANS, vv, bx + 120, by + i * 74 + j * 24, 18, `fill="${ink}"`)).join('')).join('');
  o += block(340, 520, info);
  o += block(700, 1150, info2);
  o += line(SANS, dateMid, 40, 1100, 19, `fill="${ink}"`, 'start', 1);
  // 가는 십자선 + 네 갈래 별
  o += `<g stroke="${ink}" stroke-width="1.6"><line x1="190" y1="600" x2="190" y2="960"/><line x1="40" y1="820" x2="420" y2="820"/><line x1="190" y1="1160" x2="190" y2="1360"/><line x1="140" y1="1260" x2="660" y2="1260"/></g>`;
  o += star4(190, 820, 26, ink) + star4(190, 1260, 26, ink);
  // 아래: 한글 큰 글자(왼쪽) + 영문 거대 세리프(오른쪽 끝에서 잘림)
  o += txt('NanumMyeongjo-ExtraBold', krBig[0], 30, 1395, 300, 92, `fill="${ink}"`, 'fill', 0, 1.3);
  o += txt('NanumMyeongjo-ExtraBold', krBig[1], 30, 1500, 300, 92, `fill="${ink}"`, 'fill', 0, 1.3);
  o += `<circle cx="372" cy="1560" r="22" fill="${ink}"/>`;
  o += txt(serif, enBig[0], 560, 1390, 700, 110, `fill="${ink}"`, 'fill', 0, 1.6);
  o += txt(serif, enBig[1], 410, 1500, 840, 110, `fill="${ink}"`, 'fill', 0, 1.6);
  return svg(o, bg);
}


// ---------- T2 입체로 뽑아 쌓은 세리프 ----------
// rows: [{ letters: [[글자, 높이, 글꼴?, 위아래 어긋남?]], y: 바닥선 }], 글자끼리 폭의 8% 겹쳐 맞물림, 오른쪽 아래부터 그려 왼쪽 위 글자가 앞에
function t2({ bg, front, side, stroke, rows, vert, foot, fnt = 'DMSerifDisplay-Regular' }) {
  let o = ''; const items = [];
  for (const r of rows) {
    const shp = r.letters.map(([c, h, f, dy]) => { const s = shape(font(f || fnt), c, 100); const k = h / s.h; return { s, k, w: s.w * k, h, dy: dy || 0 }; });
    const ov = r.ov ?? 0.1; let tot = shp.reduce((a, q) => a + q.w, 0) - ov * shp.slice(1).reduce((a, q) => a + q.w, 0);
    const sc = Math.min(1, 900 / tot); let x = (W - tot * sc) / 2 + (r.dx || 0);
    shp.forEach((q, i) => { const k = q.k * sc; items.push({ d: q.s.d, t: `translate(${(x - q.s.x1 * k).toFixed(1)} ${(r.y + q.dy - q.s.y2 * k).toFixed(1)}) scale(${k.toFixed(4)})`, z: r.y * 10 - i }); x += q.w * sc * (1 - ov); });
  }
  items.sort((a, b) => b.z - a.z).forEach((it) => { o += extrude(it.d, it.t, 22, 1.5, -1.1, side, front, stroke, 2); });
  if (vert) o += `<g transform="translate(${vert.x} ${vert.y}) rotate(-90)">${txt(vert.f || fnt, vert.text, 0, -vert.h, vert.w, vert.h, '', 'fill', 0, 1.2).replace('<path', `<path fill="${front}" stroke="${stroke}" stroke-width="2" vector-effect="non-scaling-stroke"`)}</g>`;
  o += line(SANSB, foot, W / 2, H - 70, 28, `fill="${front}"`, 'middle', 3);
  return svg(o, bg);
}

// ---------- T4 사물 모양을 채운 글자 ----------
// half(y) = 그 높이에서 사물 실루엣의 반폭(중심 cx). 글자 줄을 실루엣 폭에 맞춰 꽉 채우고 실루엣으로 자른다
function t4({ sky, ground, sun, cx, outline, half, y0, rows, gapFill, letter, extra, foot, footColor, fnt = 'BlackHanSans-Regular' }) {
  let o = '', clip = '';
  const pts = []; for (let y = y0; y <= y0 + rows.reduce((a, r) => a + r.h, 0) + 40; y += 6) pts.push([y, half(y)]);
  clip = `M ${pts.map(([y, h]) => `${(cx - h).toFixed(1)} ${y}`).join(' L ')} L ${pts.slice().reverse().map(([y, h]) => `${(cx + h).toFixed(1)} ${y}`).join(' L ')} Z`;
  o += `<rect width="${W}" height="${H}" fill="url(#sky)"/>${ground}`;
  if (sun) o += `<circle cx="${sun[0]}" cy="${sun[1]}" r="${sun[2]}" fill="url(#sun)"/>`;
  o += extra.back || '';
  o += `<ellipse cx="${cx}" cy="${pts.at(-1)[0] + 18}" rx="${half(pts.at(-1)[0]) * 1.6 + 40}" ry="26" fill="#000" opacity="0.10"/>`;
  o += `<path d="${clip}" fill="${gapFill}"/>`;
  let y = y0; let body = '';
  for (const r of rows) { const hw = Math.min(half(y + 4), half(y + r.h - 4)); body += txt(fnt, r.text, cx - hw - 10, y + 4, hw * 2 + 20, r.h - 8, `fill="${letter}"`, 'fill', 0, 2.4); y += r.h; }
  o += `<g clip-path="url(#obj)">${body}<rect x="${cx - 400}" y="${y0 - 10}" width="180" height="1200" fill="#fff" opacity="0.10" transform="rotate(8 ${cx} ${y0})"/></g>`;
  o += `<path d="${clip}" fill="none" stroke="${outline}" stroke-width="5"/>`;
  o += extra.front || '';
  o += line(SANSB, foot, W / 2, H - 64, 28, `fill="${footColor}"`, 'middle', 2);
  const defs = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">${sky.map((c, i) => `<stop offset="${i / (sky.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient><radialGradient id="sun"><stop offset="0" stop-color="#fff6ec"/><stop offset="1" stop-color="${sun ? sun[3] : '#fff'}"/></radialGradient><clipPath id="obj"><path d="${clip}"/></clipPath>`;
  return svg(o, sky[0], defs);
}

const D = {
  // T1 a: 스케이트 공원 개장 / b: 클럽 나이트
  't1a-skate': () => t1({ ink: '#0f5c3a', paper: '#f3eee2', rows: ['PLAY', 'PARK'], top: 'weekend', side: ['SKATE PARK OPEN DAY', 'march 21'],
    bottom: 'RIDE', bottomScript: 'freely', ribbon: 'M 560 250 C 430 210, 420 420, 540 560 S 780 880, 660 1000 S 420 1090, 560 1190 S 860 1290, 830 1440' }),
  't1b-club': () => t1({ ink: '#d7361b', paper: '#fde9de', rows: ['BEAT', 'DROP'], top: 'all night', side: ['CLUB NIGHT 01.17 SAT', 'basement'],
    bottom: 'DANCE', bottomScript: 'loudly', ribbon: 'M 300 240 C 520 200, 700 380, 560 560 S 300 820, 520 960 S 900 1060, 700 1220 S 500 1330, 820 1440' }),

  // T2 a: 책 축제 / b: 건축 주간
  't2a-books': () => t2({ bg: '#a3241c', front: '#f7efe2', side: '#d9c3a6', stroke: '#6e140f', foot: 'SEOUL BOOK FAIR 2027 · 05.14–05.18 · 코엑스 B홀',
    rows: [{ y: 560, letters: [['R', 380], ['E', 270, 'AbrilFatface-Regular', -40], ['A', 330], ['D', 390, 'Gloock-Regular']] },
      { y: 900, ov: 0.05, dx: -90, letters: [['m', 250, 'DMSerifDisplay-Italic'], ['o', 220, 'DMSerifDisplay-Italic'], ['r', 220, 'DMSerifDisplay-Italic'], ['e', 230, 'DMSerifDisplay-Italic']] },
      { y: 1330, letters: [['B', 380, 'Gloock-Regular'], ['O', 300, 'AbrilFatface-Regular', -60], ['O', 340], ['K', 400, 'Gloock-Regular'], ['S', 330, 'AbrilFatface-Regular', -30]] }],
    vert: { text: 'BOOK FAIR', x: 1120, y: 1000, w: 330, h: 58, f: 'AbrilFatface-Regular' } }),
  't2b-city': () => t2({ bg: '#123f47', front: '#f1efe6', side: '#9fc2bb', stroke: '#0a2a30', foot: 'ARCHITECTURE WEEK · 10.02–10.11 · 을지로 일대',
    rows: [{ y: 520, letters: [['B', 360, 'Gloock-Regular'], ['U', 300, 'DMSerifDisplay-Regular', -50], ['I', 380, 'Gloock-Regular'], ['L', 320, 'AbrilFatface-Regular', -20], ['D', 370]] },
      { y: 820, ov: 0.04, dx: 120, letters: [['t', 230, 'DMSerifDisplay-Italic'], ['h', 250, 'DMSerifDisplay-Italic'], ['e', 200, 'DMSerifDisplay-Italic']] },
      { y: 1300, letters: [['C', 420, 'AbrilFatface-Regular'], ['I', 330, 'Gloock-Regular', -70], ['T', 400], ['Y', 440, 'Gloock-Regular']] }],
    vert: { text: 'WEEK', x: 150, y: 1000, w: 280, h: 90, f: 'AbrilFatface-Regular' } }),
  // T4 a: 여름 소다 축제(유리잔) / b: 여행 사진전(열기구)
  't4a-soda': () => { const cx = 600, y0 = 560;
    const half = (y) => { const t = (y - y0) / 640; return t < 0 ? 0 : 230 - 40 * t - (t > 0.93 ? (t - 0.93) * 900 : 0); };
    return t4({ sky: ['#8fd0ef', '#c9e9f5', '#f8e5ef'], sun: [930, 330, 120, '#ffc9a6'], cx, half, y0, outline: '#ffffff', gapFill: '#ff8fb0', letter: '#ffffff', fnt: 'BlackHanSans-Regular',
      ground: '<rect y="1000" width="1200" height="280" fill="#5fbfd6"/><path d="M0 1040 Q 150 1025 300 1040 T 600 1040 T 900 1040 T 1200 1040 M0 1100 Q 150 1085 300 1100 T 600 1100 T 900 1100 T 1200 1100" fill="none" stroke="#e9fbff" stroke-width="3" opacity=".7"/><rect y="1250" width="1200" height="350" fill="#f3d6b4"/><path d="M0 1250 Q 300 1225 600 1255 T 1200 1245 L1200 1270 L0 1270Z" fill="#fff" opacity=".6"/>',
      rows: [{ text: '여름을', h: 170 }, { text: '마시자', h: 170 }, { text: '레몬', h: 150 }, { text: '소다', h: 150 }], foot: 'SUMMER SODA FESTA · 07.19–07.21 · 해변 공원', footColor: '#7a4a2a',
      extra: { back: '<rect x="640" y="380" width="26" height="420" rx="13" fill="#ff8fb1" transform="rotate(18 653 590)"/><rect x="640" y="380" width="26" height="420" rx="13" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="18 18" transform="rotate(18 653 590)"/>',
        front: '<ellipse cx="600" cy="560" rx="232" ry="26" fill="none" stroke="#ffffff" stroke-width="5"/><circle cx="790" cy="555" r="62" fill="#ffe36e" stroke="#fff" stroke-width="8"/><path d="M790 555 L790 497 M790 555 L840 525 M790 555 L840 585 M790 555 L790 613 M790 555 L740 585 M790 555 L740 525" stroke="#fff" stroke-width="5"/>' } }); },
  't4b-balloon': () => { const cx = 600, y0 = 330, R = 330, cy = 640;
    const half = (y) => { if (y <= cy) { const d = cy - y; return d >= R ? 0 : Math.sqrt(R * R - d * d); } const t = Math.min(1, (y - cy) / 400); return 70 + (R - 70) * Math.cos((t * Math.PI) / 2) ** 0.8; };
    return t4({ sky: ['#b9a7e8', '#f3c7d6', '#ffe1c2'], sun: null, cx, half, y0, outline: '#ffffff', gapFill: '#ff7f6e', letter: '#fff7ee', fnt: 'BlackHanSans-Regular',
      ground: '<ellipse cx="200" cy="420" rx="160" ry="44" fill="#fff" opacity=".55"/><ellipse cx="1010" cy="1150" rx="200" ry="52" fill="#fff" opacity=".55"/><ellipse cx="320" cy="1260" rx="240" ry="50" fill="#fff" opacity=".45"/>',
      rows: [{ text: '어디든', h: 190 }, { text: '가볍게', h: 190 }, { text: '떠나자', h: 190 }, { text: '여행', h: 130 }], foot: '여행 사진전 「떠나는 마음」 · 2027.04.05–04.30', footColor: '#5a3e7a',
      extra: { front: '<path d="M530 1040 L560 1150 M670 1040 L640 1150" stroke="#7a4b35" stroke-width="5"/><rect x="545" y="1150" width="110" height="90" rx="10" fill="#b5764f" stroke="#7a4b35" stroke-width="5"/><path d="M548 1180 H652 M548 1210 H652" stroke="#7a4b35" stroke-width="3"/><path d="M860 300 q 14 -12 28 0 q 14 -12 28 0 M930 360 q 10 -9 20 0 q 10 -9 20 0" fill="none" stroke="#5a3e7a" stroke-width="4"/>' } }); },
  // T5 a: 빵집 / b: 동네 책방 심야 낭독회(한글)
  't5a-bakery': () => t5({ bg: '#e9b44c', big: '#3a1d12', shadow: '#c4552b', small: '#fff4dc', foot: 'OAK STREET BAKERY · 매일 아침 7시',
    lines: [{ kind: 'rule', text: 'SINCE 1987', h: 56, w: 300 }, { kind: 'big', text: 'GOOD', h: 250 }, { kind: 'small', text: 'THINGS', h: 80, w: 360 },
      { kind: 'big', text: 'TAKE', h: 250 }, { kind: 'small', text: 'A LITTLE', h: 70, w: 380 }, { kind: 'big', text: 'TIME', h: 300, gap: 0 }] }),
  't5b-night': () => t5({ bg: '#1f6a64', big: '#fff1d6', shadow: '#0d3b37', small: '#f2a65a', foot: '동네 책방 심야 낭독회 · 12.19 FRI 21:00', bigFont: 'BlackHanSans-Regular', smallFont: 'DoHyeon-Regular',
    lines: [{ kind: 'rule', text: '금요일 밤의 인사', h: 60, w: 340 }, { kind: 'big', text: '오늘도', h: 270 }, { kind: 'small', text: '정말', h: 84, w: 200 },
      { kind: 'big', text: '수고했어', h: 270 }, { kind: 'small', text: '우리 모두', h: 76, w: 300 }, { kind: 'big', text: '푹 쉬자', h: 290, gap: 0 }] }),
  // T3 a: 새벽 피아노 연주회 / b: 종이 공예 전시
  't3a-piano': () => t3({ bg: '#f1f1ee', ink: '#111111', top: ['SLOW', 'PIANO'], krBig: ['새벽', '연주회'], enBig: ['DAWN', 'RECITAL'],
    dateTop: '02.06.2027     토요일     SATURDAY     05:30', dateMid: '02.07.2027     일요일     SUNDAY     05:30',
    info: [['장소', '서촌 작은 홀 2층\nSEOCHON SMALL HALL'], ['연주', '한소리 · 이도윤\nHAN SORI · LEE DOYUN'], ['곡목', '사티 짐노페디 · 쇼팽 야상곡\nSATIE · CHOPIN NOCTURNES'], ['입장', '사전 예약 2만 원\nPRE-BOOK 20,000 KRW']],
    info2: [['장소', '같은 곳\nSAME VENUE'], ['연주', '김하람 솔로\nKIM HARAM SOLO'], ['입장', '현장 2만5천 원\nDOOR 25,000 KRW']] }),
  't3c-lecture': () => t3({ bg: '#edeff2', ink: '#1c2f8f', top: ['NIGHT', 'TALKS'], krBig: ['한밤의', '강연'], enBig: ['LATE', 'LECTURE'],
    dateTop: '11.12.2027     금요일     FRIDAY     22:00', dateMid: '11.19.2027     금요일     FRIDAY     22:00',
    info: [['장소', '연남동 지하 극장\nYEONNAM UNDERGROUND'], ['연사', '우주 · 바다 · 잠의 과학\nSPACE · SEA · SLEEP'], ['진행', '서다인\nSEO DAIN'], ['입장', '1만 원 · 음료 포함\n10,000 KRW WITH A DRINK']],
    info2: [['연사', '정윤재 해양학자\nJUNG YUNJAE, OCEANOGRAPHER'], ['주제', '깊은 바다의 밤\nNIGHT IN THE DEEP SEA'], ['입장', '1만 원\n10,000 KRW']] }),
  't3d-jazz': () => t3({ bg: '#1d2430', ink: '#e9dcc0', top: ['BLUE', 'NOTES'], krBig: ['겨울', '재즈'], enBig: ['WINTER', 'JAZZ'],
    dateTop: '01.15.2027     금요일     FRIDAY     20:00', dateMid: '01.16.2027     토요일     SATURDAY     20:00',
    info: [['장소', '을지로 지하 재즈 바\nEULJIRO BASEMENT BAR'], ['연주', '트리오 소금\nTRIO SOGEUM'], ['곡목', '스탠더드 · 발라드\nSTANDARDS · BALLADS'], ['입장', '3만 원 · 한 잔 포함\n30,000 KRW WITH A DRINK']],
    info2: [['연주', '한밤의 잼 세션\nLATE JAM SESSION'], ['시간', '밤 11시부터\nFROM 11PM'], ['입장', '무료\nFREE']] }),
  't3b-paper': () => t3({ bg: '#f1ebe0', ink: '#8e1b1b', top: ['PAPER', 'CUTS'], krBig: ['종이의', '시간'], enBig: ['OPEN', 'STUDIO'],
    dateTop: '04.10–04.25.2027     화–일     TUE–SUN     11:00', dateMid: '매주 토요일     SATURDAYS     14:00 워크숍',
    info: [['장소', '성수동 공방 거리 17\nSEONGSU WORKSHOP ROW 17'], ['작가', '오지민 · 류세아 · 박노을\nOH JIMIN · RYU SEA · PARK NOEUL'], ['내용', '종이 접기 · 오리기 · 제본\nFOLD · CUT · BIND'], ['입장', '무료\nFREE ENTRY']],
    info2: [['워크숍', '나만의 노트 만들기\nMAKE YOUR NOTEBOOK'], ['인원', '회당 12명\n12 PER SESSION'], ['참가', '1만5천 원\n15,000 KRW']] }),
};

const only = process.argv.slice(2);
const pages = Object.entries(D).filter(([k]) => !only.length || only.some((o) => k.startsWith(o))).map(([name, f]) => ({ name, svg: f(), W, H }));
await render(pages, path.join(ROOT, 'workspace/lettering'));
