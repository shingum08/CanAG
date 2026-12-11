// 타이포 레시피 (12/11 운영자: "그림판으로 글자만 띡 적은 느낌, 폰트를 디자인한 느낌이 없다")
// 글꼴 이름만 고르는 게 아니라, 사람이 한 번 손으로 맞춘 "글자 한 벌"을 통째로 쓴다:
//   글꼴·굵기·기울기 / 대소문자 / 자간 / 줄 간격 / 크기 / 효과(빛·그림자·형광펜·외곽선·그라데이션)
//   + 짝이 되는 한글 글꼴과 자간 + 작은 글자 글꼴 + 그 글자에 맞는 색 한 벌(배경·빛 번짐·글자·강조).
// 같은 구성이라도 레시피만 바꾸면 느낌이 완전히 달라져야 한다(운영자가 보여 준 레퍼런스).
// 모든 글꼴은 data/moods/fonts.json(라이선스 확인) 또는 data/templates/fonts.json의 _licenses에 있다.

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// head(lines, W): 제목 줄들을 받아 HTML. 크기는 W 비율. energy: 어울리는 기운.
export const RECIPES = [
  {
    id: 'neon', name: '네온사인', energy: ['dynamic', 'mid'],
    fonts: ['Lexend:wght@300;400;500', 'Gothic+A1:wght@500;700'],
    pal: { bg: '#15101a', glow: 'rgba(255,61,154,.22)', ink: '#ffe3f1', accent: '#ff4fa3', muted: '#c9a9bb' },
    disp: { f: "'Lexend'", w: 500, size: .118, lh: 1.02, tr: '-0.01em', case: 'title', css: 'color:#fff0f7;text-shadow:0 0 3px #fff,0 0 10px #ff4fa3,0 0 26px #ff4fa3,0 0 60px rgba(255,79,163,.6)' },
    ko: { f: "'Gothic A1'", w: 700, tr: '-0.02em', css: 'color:#ff8cc6;text-shadow:0 0 14px rgba(255,79,163,.7)' },
    small: "'Lexend'", koSmall: "'Gothic A1'",
  },
  {
    id: 'jazz-italic', name: '이탤릭 세리프(금색)', energy: ['static', 'mid'],
    fonts: ['Instrument+Serif:ital@0;1', 'Newsreader:wght@400;500', 'Song+Myung', 'Nanum+Myeongjo:wght@400;700'],
    pal: { bg: '#1a1510', glow: 'rgba(201,162,74,.2)', ink: '#f2e6c9', accent: '#d9b45a', muted: '#b9a888' },
    disp: { f: "'Instrument Serif'", w: 400, it: true, size: .165, lh: .95, tr: '-0.015em', case: 'title', css: 'color:#f1dca6' },
    ko: { f: "'Song Myung'", w: 400, tr: '0.02em', css: 'color:#d9b45a' },
    small: "'Newsreader'", koSmall: "'Nanum Myeongjo'",
  },
  {
    id: 'soft-serif', name: '부드러운 세리프 + 그림자', energy: ['static', 'mid'],
    fonts: ['Fraunces:opsz,wght,SOFT@9..144,400..900,0..100', 'Newsreader:wght@400;500', 'Hahmlet:wght@500;700'],
    pal: { bg: '#efe4cb', glow: 'rgba(255,255,255,.55)', ink: '#3a2414', accent: '#8a3b12', muted: '#6e5843' },
    disp: { f: "'Fraunces'", w: 700, size: .14, lh: 1.0, tr: '-0.025em', case: 'title', css: "font-variation-settings:'opsz' 144,'SOFT' 50;color:#3a2414;text-shadow:0 10px 24px rgba(70,40,10,.25)" },
    ko: { f: "'Hahmlet'", w: 700, tr: '-0.03em', css: 'color:#8a3b12' },
    small: "'Newsreader'", koSmall: "'Hahmlet'",
  },
  {
    id: 'wide-pop', name: '넓은 굵은 글자 + 그림자', energy: ['dynamic', 'mid'],
    fonts: ['Rammetto+One', 'Instrument+Sans:wght@400;600', 'Dela+Gothic+One'],
    pal: { bg: '#fbeef6', glow: 'rgba(255,154,212,.45)', ink: '#5c0f3d', accent: '#d81b84', muted: '#8a5574' },
    disp: { f: "'Rammetto One'", w: 400, size: .094, lh: 1.08, tr: '0', case: 'title', css: 'color:#b0137a;text-shadow:5px 5px 0 #f4b8d8' },
    ko: { f: "'Dela Gothic One'", w: 400, tr: '-0.02em', css: 'color:#d81b84' },
    small: "'Instrument Sans'", koSmall: "'Gothic A1'", extraFonts: ['Gothic+A1:wght@500'],
  },
  {
    id: 'tight-grotesk', name: '좁은 자간 그로테스크', energy: ['mid', 'static', 'dynamic'],
    fonts: ['Schibsted+Grotesk:wght@400;500;800;900', 'Gothic+A1:wght@500;800'],
    pal: { bg: '#e7e0fb', glow: 'rgba(160,140,255,.45)', ink: '#12163a', accent: '#4b3cff', muted: '#4d527a' },
    disp: { f: "'Schibsted Grotesk'", w: 800, size: .135, lh: .92, tr: '-0.045em', case: 'sentence', css: 'color:#12163a' },
    ko: { f: "'Gothic A1'", w: 800, tr: '-0.05em', css: 'color:#4b3cff' },
    small: "'Schibsted Grotesk'", koSmall: "'Gothic A1'",
  },
  {
    id: 'poster-condensed', name: '좁고 높은 포스터 글자', energy: ['dynamic'],
    fonts: ['Anton', 'Archivo:wght@500;700', 'Black+Han+Sans', 'Gothic+A1:wght@500'],
    pal: { bg: '#111111', glow: 'rgba(255,74,28,.18)', ink: '#f4efe6', accent: '#ff4a1c', muted: '#a8a29a' },
    disp: { f: "'Anton'", w: 400, size: .215, lh: .88, tr: '0.005em', case: 'upper', css: 'color:#f4efe6', last: 'color:#ff4a1c' },
    ko: { f: "'Black Han Sans'", w: 400, tr: '0', css: 'color:#ff4a1c' },
    small: "'Archivo'", koSmall: "'Gothic A1'",
  },
  {
    id: 'retro-wonk', name: '레트로 둥근 세리프', energy: ['mid', 'dynamic'],
    fonts: ['Fraunces:ital,opsz,wght,SOFT,WONK@1,9..144,900,100,1', 'Fredoka:wght@400;500', 'Jua'],
    pal: { bg: '#6b3a1f', glow: 'rgba(240,162,74,.28)', ink: '#fbe7c6', accent: '#ffb347', muted: '#e3c39a' },
    disp: { f: "'Fraunces'", w: 900, it: true, size: .128, lh: 1.0, tr: '0.005em', case: 'title', css: "font-variation-settings:'opsz' 144,'SOFT' 100,'WONK' 1;color:#fbe7c6;text-shadow:4px 4px 0 #3b1d0c" },
    ko: { f: "'Jua'", w: 400, tr: '0', css: 'color:#ffb347;text-shadow:3px 3px 0 #3b1d0c' },
    small: "'Fredoka'", koSmall: "'Jua'",
  },
  {
    id: 'light-humanist', name: '가는 글자 크게', energy: ['static', 'mid'],
    fonts: ['Lexend:wght@200;300;400', 'Gothic+A1:wght@300;500'],
    pal: { bg: '#eaf2fb', glow: 'rgba(130,180,255,.45)', ink: '#10264d', accent: '#2457d6', muted: '#4b5f80' },
    disp: { f: "'Lexend'", w: 200, size: .15, lh: .98, tr: '-0.035em', case: 'title', css: 'color:#10264d' },
    ko: { f: "'Gothic A1'", w: 300, tr: '-0.03em', css: 'color:#2457d6' },
    small: "'Lexend'", koSmall: "'Gothic A1'",
  },
  {
    id: 'didone', name: '디돈(패션 잡지)', energy: ['static', 'mid'],
    fonts: ['Bodoni+Moda:ital,opsz,wght@0,6..96,500;1,6..96,700', 'Libre+Caslon+Text', 'Song+Myung', 'Nanum+Myeongjo:wght@400'],
    pal: { bg: '#f4f1ea', glow: 'rgba(255,255,255,.6)', ink: '#111111', accent: '#c8102e', muted: '#555' },
    disp: { f: "'Bodoni Moda'", w: 700, size: .19, lh: .88, tr: '-0.02em', case: 'didone', css: "font-variation-settings:'opsz' 96;color:#111" },
    ko: { f: "'Song Myung'", w: 400, tr: '0.04em', css: 'color:#c8102e' },
    small: "'Libre Caslon Text'", koSmall: "'Nanum Myeongjo'",
  },
  {
    id: 'chrome', name: '그라데이션 글자', energy: ['dynamic', 'mid'],
    fonts: ['Gabarito:wght@400;900', 'Black+Han+Sans', 'Gothic+A1:wght@500'],
    pal: { bg: '#0b0d1a', glow: 'rgba(91,44,255,.35)', ink: '#e8ecff', accent: '#8f7bff', muted: '#9aa3c7' },
    disp: { f: "'Gabarito'", w: 900, size: .14, lh: .92, tr: '-0.035em', case: 'title', grad: 'linear-gradient(180deg,#ffffff 0%,#c9d3ff 45%,#7a5cff 100%)' },
    ko: { f: "'Black Han Sans'", w: 400, tr: '0', grad: 'linear-gradient(90deg,#c9d3ff,#8f7bff)' },
    small: "'Gabarito'", koSmall: "'Gothic A1'",
  },
  {
    id: 'slab-print', name: '슬랩 + 인쇄 어긋남', energy: ['dynamic', 'mid'],
    fonts: ['Alfa+Slab+One', 'Archivo:wght@500;700', 'Do+Hyeon', 'Gothic+A1:wght@500'],
    pal: { bg: '#0f4c5c', glow: 'rgba(242,169,59,.18)', ink: '#f6e7c8', accent: '#f2a93b', muted: '#bcd0c9' },
    disp: { f: "'Alfa Slab One'", w: 400, size: .135, lh: .95, tr: '0.015em', case: 'upper', css: 'color:#f6e7c8;text-shadow:7px 7px 0 #e4572e' },
    ko: { f: "'Do Hyeon'", w: 400, tr: '0', css: 'color:#f2a93b' },
    small: "'Archivo'", koSmall: "'Gothic A1'",
  },
  {
    id: 'highlighter', name: '형광펜', energy: ['mid', 'static', 'dynamic'],
    fonts: ['Instrument+Sans:wght@400;700', 'IBM+Plex+Sans+KR:wght@400;700'],
    pal: { bg: '#fffdf6', glow: 'rgba(255,225,77,.25)', ink: '#141414', accent: '#141414', muted: '#555' },
    disp: { f: "'Instrument Sans'", w: 700, size: .13, lh: 1.08, tr: '-0.035em', case: 'sentence', css: 'color:#141414', mark: '#ffe14d' },
    ko: { f: "'IBM Plex Sans KR'", w: 700, tr: '-0.04em', css: 'color:#141414', mark: '#bde7ff' },
    small: "'Instrument Sans'", koSmall: "'IBM Plex Sans KR'",
  },
  {
    id: 'stacked-outline', name: '외곽선 쌓기', energy: ['dynamic'],
    fonts: ['Bebas+Neue', 'Archivo:wght@500', 'Black+Han+Sans', 'Gothic+A1:wght@500'],
    pal: { bg: '#0e0e10', glow: 'rgba(198,255,61,.14)', ink: '#ffffff', accent: '#c6ff3d', muted: '#a9a9ad' },
    disp: { f: "'Bebas Neue'", w: 400, size: .23, lh: .82, tr: '0.01em', case: 'stack', css: 'color:#fff' },
    ko: { f: "'Black Han Sans'", w: 400, tr: '0', css: 'color:#c6ff3d' },
    small: "'Archivo'", koSmall: "'Gothic A1'",
  },
  {
    id: 'ko-mincho', name: '한글 명조가 주인공', energy: ['static'], koHero: true,
    fonts: ['Nanum+Myeongjo:wght@400;800', 'Cormorant+Garamond:ital,wght@1,500'],
    pal: { bg: '#f3efe6', glow: 'rgba(255,255,255,.6)', ink: '#1d1a16', accent: '#9c2b1e', muted: '#5f584f' },
    disp: { f: "'Cormorant Garamond'", w: 500, it: true, size: .062, lh: 1.1, tr: '0.01em', case: 'title', css: 'color:#9c2b1e' },
    ko: { f: "'Nanum Myeongjo'", w: 800, tr: '-0.06em', size: .135, lh: 1.12, css: 'color:#1d1a16' },
    small: "'Cormorant Garamond'", koSmall: "'Nanum Myeongjo'",
  },
  {
    id: 'ko-gothic', name: '한글 고딕이 주인공', energy: ['dynamic', 'mid'], koHero: true,
    fonts: ['Dela+Gothic+One', 'Archivo:wght@500;900', 'Gothic+A1:wght@500'],
    pal: { bg: '#c6ff3d', glow: 'rgba(255,255,255,.4)', ink: '#111111', accent: '#111111', muted: '#2c3a10' },
    disp: { f: "'Archivo'", w: 900, size: .052, lh: 1.0, tr: '0.18em', case: 'upper', css: 'color:#111' },
    ko: { f: "'Dela Gothic One'", w: 400, tr: '-0.04em', size: .15, lh: 1.08, css: 'color:#111' },
    small: "'Archivo'", koSmall: "'Gothic A1'",
  },
];

const caseOf = (s, c) => c === 'upper' || c === 'stack' ? s.toUpperCase() : c === 'sentence' ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : s.toLowerCase().replace(/\b\w/g, (m) => m.toUpperCase());

export function fontHref(rc) { return 'https://fonts.googleapis.com/css2?' + [...rc.fonts, ...(rc.extraFonts || [])].map((f) => 'family=' + f).join('&') + '&display=swap'; }

// 제목 한 벌. en: "NIGHT CINEMA", W: 화면 폭.
export function headline(rc, en, W) {
  const d = rc.disp; const px = Math.round(W * d.size);
  const words = en.split(' ');
  const base = `font-family:${d.f},sans-serif;font-weight:${d.w};${d.it ? 'font-style:italic;' : ''}font-size:${px}px;line-height:${d.lh};letter-spacing:${d.tr};`;
  const fill = d.grad ? `background:${d.grad};-webkit-background-clip:text;background-clip:text;color:transparent;` : (d.css || '');
  let lines;
  if (d.case === 'didone') {
    lines = [`<span style="display:block;font-style:normal;font-weight:500;font-size:${Math.round(px * .26)}px;letter-spacing:.32em;line-height:1.6">${esc(words[0].toUpperCase())}</span>`, `<span style="display:block;font-style:italic">${esc(caseOf(words.slice(1).join(' ') || words[0], 'title'))}</span>`];
  } else if (d.case === 'stack') {
    const last = caseOf(words.at(-1), 'upper'); const first = caseOf(words.slice(0, -1).join(' '), 'upper');
    const ol = `color:transparent;-webkit-text-stroke:2px ${rc.pal.ink}`;
    lines = [first && `<span style="display:block">${esc(first)}</span>`, `<span style="display:block;${ol}" aria-hidden="true">${esc(last)}</span>`, `<span style="display:block;color:${rc.pal.accent}">${esc(last)}</span>`].filter(Boolean);
  } else {
    const t = caseOf(en, d.case).split(' ');
    const split = t.length > 1 ? [t.slice(0, Math.ceil(t.length / 2)).join(' '), t.slice(Math.ceil(t.length / 2)).join(' ')] : t;
    lines = split.map((s, i) => {
      const mk = d.mark ? `background:linear-gradient(transparent 58%,${d.mark} 58%,${d.mark} 94%,transparent 94%);-webkit-box-decoration-break:clone;box-decoration-break:clone;padding:0 .06em;` : '';
      return `<span style="display:block;white-space:nowrap"><span style="${mk}${i === split.length - 1 && d.last ? d.last : ''}">${esc(s)}</span></span>`;
    });
  }
  return `<div class="hl" style="${base}${fill}">${lines.join('')}</div>`;
}

export function koLine(rc, ko, W, hero = false) {
  const k = rc.ko; const px = Math.round(W * (hero ? k.size || .13 : .058));
  const fill = k.grad ? `background:${k.grad};-webkit-background-clip:text;background-clip:text;color:transparent;` : (k.css || '');
  const inner = k.mark ? `<span style="background:linear-gradient(transparent 55%,${k.mark} 55%,${k.mark} 92%,transparent 92%);padding:0 .08em">${esc(ko)}</span>` : esc(ko);
  return `<div class="ko" style="font-family:${k.f},sans-serif;font-weight:${k.w};font-size:${px}px;line-height:${hero ? k.lh || 1.1 : 1.2};letter-spacing:${k.tr};white-space:nowrap;${fill}">${inner}</div>`;
}
