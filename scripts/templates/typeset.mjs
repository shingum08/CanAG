// 타이포 레시피 (12/11 운영자: "그림판으로 글자만 띡 적은 느낌, 폰트를 디자인한 느낌이 없다")
// 글꼴 이름만 고르는 게 아니라, 사람이 한 번 손으로 맞춘 "글자 한 벌"을 통째로 쓴다:
//   글꼴·굵기·기울기 / 대소문자 / 자간 / 줄 간격 / 크기 / 효과(빛·그림자·형광펜·외곽선·그라데이션)
//   + 짝이 되는 한글 글꼴과 자간 + 작은 글자 글꼴.
// 색은 콘텐츠를 따른다(디자인 원칙): 효과 색은 팔레트(p.bg·ink·accent)에서 계산한다. sample은 견본용 색 한 벌.
// tone: 'dark' = 어두운 바탕(또는 사진 위)에서만, 'light' = 밝은 바탕에서만, 'any'.
// 크기·그림자는 em 단위 → 감싼 상자(.fit)의 글자 크기만 바꾸면 통째로 줄어든다.
// 운영자 평가(12/11 견본): 전반적으로 좋음. 2번(이탤릭 세리프)은 세로로 찌부된 느낌 → DM Serif Display 이탤릭으로,
//   5번(좁은 자간)은 단조로움 → 둘째 줄을 세리프 이탤릭 강조색으로 섞음, 13번(외곽선 쌓기)은 선이 얇아 안 보임 → 두께 2배.
// 모든 글꼴은 data/moods/fonts.json(라이선스 확인) 또는 data/templates/fonts.json의 _licenses에 있다.

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hex = (h) => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map((c) => c + c).join(''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
export const alpha = (h, a) => { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a})`; };
export const mix = (h1, h2, k) => { const a = hex(h1), b = hex(h2); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join(''); };

export const RECIPES = [
  {
    id: 'neon', name: '네온사인', energy: ['dynamic', 'mid'], tone: 'dark',
    fonts: ['Lexend:wght@300;400;500', 'Gothic+A1:wght@500;700'],
    sample: { bg: '#15101a', ink: '#ffe3f1', accent: '#ff4fa3' },
    disp: { f: "'Lexend'", w: 500, size: .118, lh: 1.02, tr: '-0.01em', case: 'title', style: (p) => `color:${mix(p.accent, '#ffffff', .82)};text-shadow:0 0 .03em #fff,0 0 .09em ${p.accent},0 0 .22em ${p.accent},0 0 .5em ${alpha(p.accent, .6)}` },
    ko: { f: "'Gothic A1'", w: 700, tr: '-0.02em', style: (p) => `color:${mix(p.accent, '#ffffff', .4)};text-shadow:0 0 .25em ${alpha(p.accent, .7)}` },
    small: "'Lexend'", koSmall: "'Gothic A1'",
  },
  {
    id: 'jazz-italic', name: '이탤릭 세리프', energy: ['static', 'mid'], tone: 'any',
    fonts: ['DM+Serif+Display:ital@0;1', 'Newsreader:wght@400;500', 'Song+Myung', 'Nanum+Myeongjo:wght@400;700'],
    sample: { bg: '#1a1510', ink: '#f2e6c9', accent: '#d9b45a' },
    disp: { f: "'DM Serif Display'", w: 400, it: true, size: .15, lh: 1.02, tr: '-0.01em', case: 'title', style: (p) => `color:${p.dark ? mix(p.accent, '#fff4d6', .45) : p.ink}` },
    ko: { f: "'Song Myung'", w: 400, tr: '0.02em', style: (p) => `color:${p.accent}` },
    small: "'Newsreader'", koSmall: "'Nanum Myeongjo'",
  },
  {
    id: 'soft-serif', name: '부드러운 세리프 + 그림자', energy: ['static', 'mid'], tone: 'light',
    fonts: ['Fraunces:opsz,wght,SOFT@9..144,400..900,0..100', 'Newsreader:wght@400;500', 'Hahmlet:wght@500;700'],
    sample: { bg: '#efe4cb', ink: '#3a2414', accent: '#8a3b12' },
    disp: { f: "'Fraunces'", w: 700, size: .14, lh: 1.0, tr: '-0.025em', case: 'title', style: (p) => `font-variation-settings:'opsz' 144,'SOFT' 50;color:${p.ink};text-shadow:0 .07em .17em ${alpha(p.ink, .22)}` },
    ko: { f: "'Hahmlet'", w: 700, tr: '-0.03em', style: (p) => `color:${p.accent}` },
    small: "'Newsreader'", koSmall: "'Hahmlet'",
  },
  {
    id: 'wide-pop', name: '넓은 굵은 글자 + 그림자', energy: ['dynamic', 'mid'], tone: 'light',
    fonts: ['Rammetto+One', 'Instrument+Sans:wght@400;600', 'Dela+Gothic+One', 'Gothic+A1:wght@500'],
    sample: { bg: '#fbeef6', ink: '#5c0f3d', accent: '#d81b84' },
    disp: { f: "'Rammetto One'", w: 400, size: .094, lh: 1.08, tr: '0', case: 'title', style: (p) => `color:${mix(p.accent, p.ink, .3)};text-shadow:.05em .05em 0 ${mix(p.accent, p.bg, .72)}` },
    ko: { f: "'Dela Gothic One'", w: 400, tr: '-0.02em', style: (p) => `color:${p.accent}` },
    small: "'Instrument Sans'", koSmall: "'Gothic A1'",
  },
  {
    id: 'tight-grotesk', name: '좁은 자간 + 세리프 이탤릭 섞기', energy: ['mid', 'static', 'dynamic'], tone: 'any',
    fonts: ['Schibsted+Grotesk:wght@400;500;800;900', 'Instrument+Serif:ital@1', 'Gothic+A1:wght@500;800'],
    sample: { bg: '#e7e0fb', ink: '#12163a', accent: '#4b3cff' },
    disp: { f: "'Schibsted Grotesk'", w: 800, size: .135, lh: .92, tr: '-0.045em', case: 'sentence', style: (p) => `color:${p.ink}`,
      last: (p) => `font-family:'Instrument Serif',serif;font-style:italic;font-weight:400;font-size:1.18em;letter-spacing:-0.01em;color:${p.accent}` },
    ko: { f: "'Gothic A1'", w: 800, tr: '-0.05em', style: (p) => `color:${p.accent}` },
    small: "'Schibsted Grotesk'", koSmall: "'Gothic A1'",
  },
  {
    id: 'poster-condensed', name: '좁고 높은 포스터 글자', energy: ['dynamic'], tone: 'any',
    fonts: ['Anton', 'Archivo:wght@500;700', 'Black+Han+Sans', 'Gothic+A1:wght@500'],
    sample: { bg: '#111111', ink: '#f4efe6', accent: '#ff4a1c' },
    disp: { f: "'Anton'", w: 400, size: .215, lh: .88, tr: '0.005em', case: 'upper', style: (p) => `color:${p.ink}`, last: (p) => `color:${p.accent}` },
    ko: { f: "'Black Han Sans'", w: 400, tr: '0', style: (p) => `color:${p.accent}` },
    small: "'Archivo'", koSmall: "'Gothic A1'",
  },
  {
    id: 'retro-wonk', name: '레트로 둥근 세리프', energy: ['mid', 'dynamic'], tone: 'dark',
    fonts: ['Fraunces:ital,opsz,wght,SOFT,WONK@1,9..144,900,100,1', 'Fredoka:wght@400;500', 'Jua'],
    sample: { bg: '#6b3a1f', ink: '#fbe7c6', accent: '#ffb347' },
    disp: { f: "'Fraunces'", w: 900, it: true, size: .128, lh: 1.0, tr: '0.005em', case: 'title', style: (p) => `font-variation-settings:'opsz' 144,'SOFT' 100,'WONK' 1;color:${p.ink};text-shadow:.03em .03em 0 ${mix(p.bg, '#000', .5)}` },
    ko: { f: "'Jua'", w: 400, tr: '0', style: (p) => `color:${p.accent};text-shadow:.05em .05em 0 ${mix(p.bg, '#000', .5)}` },
    small: "'Fredoka'", koSmall: "'Jua'",
  },
  {
    id: 'light-humanist', name: '가는 글자 크게', energy: ['static', 'mid'], tone: 'any',
    fonts: ['Lexend:wght@200;300;400', 'Gothic+A1:wght@300;500'],
    sample: { bg: '#eaf2fb', ink: '#10264d', accent: '#2457d6' },
    disp: { f: "'Lexend'", w: 200, size: .15, lh: .98, tr: '-0.035em', case: 'title', style: (p) => `color:${p.ink}` },
    ko: { f: "'Gothic A1'", w: 300, tr: '-0.03em', style: (p) => `color:${p.accent}` },
    small: "'Lexend'", koSmall: "'Gothic A1'",
  },
  {
    id: 'didone', name: '디돈(패션 잡지)', energy: ['static', 'mid'], tone: 'any',
    fonts: ['Bodoni+Moda:ital,opsz,wght@0,6..96,500;1,6..96,700', 'Libre+Caslon+Text', 'Song+Myung', 'Nanum+Myeongjo:wght@400'],
    sample: { bg: '#f4f1ea', ink: '#111111', accent: '#c8102e' },
    disp: { f: "'Bodoni Moda'", w: 700, size: .19, lh: .88, tr: '-0.02em', case: 'didone', style: (p) => `font-variation-settings:'opsz' 96;color:${p.ink}` },
    ko: { f: "'Song Myung'", w: 400, tr: '0.04em', style: (p) => `color:${p.accent}` },
    small: "'Libre Caslon Text'", koSmall: "'Nanum Myeongjo'",
  },
  {
    id: 'chrome', name: '그라데이션 글자', energy: ['dynamic', 'mid'], tone: 'dark',
    fonts: ['Gabarito:wght@400;900', 'Black+Han+Sans', 'Gothic+A1:wght@500'],
    sample: { bg: '#0b0d1a', ink: '#e8ecff', accent: '#8f7bff' },
    disp: { f: "'Gabarito'", w: 900, size: .14, lh: .92, tr: '-0.035em', case: 'title', grad: (p) => `linear-gradient(180deg,#ffffff 0%,${mix(p.accent, '#ffffff', .65)} 45%,${p.accent} 100%)` },
    ko: { f: "'Black Han Sans'", w: 400, tr: '0', grad: (p) => `linear-gradient(90deg,${mix(p.accent, '#ffffff', .65)},${p.accent})` },
    small: "'Gabarito'", koSmall: "'Gothic A1'",
  },
  {
    id: 'slab-print', name: '슬랩 + 인쇄 어긋남', energy: ['dynamic', 'mid'], tone: 'any',
    fonts: ['Alfa+Slab+One', 'Archivo:wght@500;700', 'Do+Hyeon', 'Gothic+A1:wght@500'],
    sample: { bg: '#0f4c5c', ink: '#f6e7c8', accent: '#e4572e' },
    disp: { f: "'Alfa Slab One'", w: 400, size: .135, lh: .95, tr: '0.015em', case: 'upper', style: (p) => `color:${p.ink};text-shadow:.05em .05em 0 ${p.accent}` },
    ko: { f: "'Do Hyeon'", w: 400, tr: '0', style: (p) => `color:${p.accent}` },
    small: "'Archivo'", koSmall: "'Gothic A1'",
  },
  {
    id: 'highlighter', name: '형광펜', energy: ['mid', 'static', 'dynamic'], tone: 'light',
    fonts: ['Instrument+Sans:wght@400;700', 'IBM+Plex+Sans+KR:wght@400;700'],
    sample: { bg: '#fffdf6', ink: '#141414', accent: '#f2c200' },
    disp: { f: "'Instrument Sans'", w: 700, size: .13, lh: 1.08, tr: '-0.035em', case: 'sentence', style: (p) => `color:${p.ink}`, mark: (p) => mix(p.accent, '#ffffff', .35) },
    ko: { f: "'IBM Plex Sans KR'", w: 700, tr: '-0.04em', style: (p) => `color:${p.ink}`, mark: (p) => mix(p.accent, '#ffffff', .65) },
    small: "'Instrument Sans'", koSmall: "'IBM Plex Sans KR'",
  },
  {
    id: 'stacked-outline', name: '외곽선 쌓기', energy: ['dynamic'], tone: 'dark',
    fonts: ['Bebas+Neue', 'Archivo:wght@500', 'Black+Han+Sans', 'Gothic+A1:wght@500'],
    sample: { bg: '#0e0e10', ink: '#ffffff', accent: '#c6ff3d' },
    disp: { f: "'Bebas Neue'", w: 400, size: .23, lh: .82, tr: '0.01em', case: 'stack', style: (p) => `color:${p.ink}`, stroke: .018 },
    ko: { f: "'Black Han Sans'", w: 400, tr: '0', style: (p) => `color:${p.accent}` },
    small: "'Archivo'", koSmall: "'Gothic A1'",
  },
  {
    id: 'ko-mincho', name: '한글 명조가 주인공', energy: ['static'], tone: 'any', koHero: true,
    fonts: ['Nanum+Myeongjo:wght@400;800', 'Cormorant+Garamond:ital,wght@1,500'],
    sample: { bg: '#f3efe6', ink: '#1d1a16', accent: '#9c2b1e' },
    disp: { f: "'Cormorant Garamond'", w: 500, it: true, size: .062, lh: 1.1, tr: '0.01em', case: 'title', style: (p) => `color:${p.accent}` },
    ko: { f: "'Nanum Myeongjo'", w: 800, tr: '-0.06em', size: .135, lh: 1.12, style: (p) => `color:${p.ink}` },
    small: "'Cormorant Garamond'", koSmall: "'Nanum Myeongjo'",
  },
  {
    id: 'ko-gothic', name: '한글 고딕이 주인공', energy: ['dynamic', 'mid'], tone: 'any', koHero: true,
    fonts: ['Dela+Gothic+One', 'Archivo:wght@500;900', 'Gothic+A1:wght@500'],
    sample: { bg: '#c6ff3d', ink: '#111111', accent: '#111111' },
    disp: { f: "'Archivo'", w: 900, size: .052, lh: 1.0, tr: '0.18em', case: 'upper', style: (p) => `color:${p.ink}` },
    ko: { f: "'Dela Gothic One'", w: 400, tr: '-0.04em', size: .15, lh: 1.08, style: (p) => `color:${p.ink}` },
    small: "'Archivo'", koSmall: "'Gothic A1'",
  },
  // ---- 12/12: 레퍼런스 44장(Genspark, 운영자 의뢰)에서 뽑은 수치로 만든 '한글이 주인공' 레시피 ----
  // 레퍼런스 44장 중 35장이 한글 제목이 주인공, 한글 굵은 제목의 자간 중앙값 -0.075em(-0.12~-0.05), 줄 간격 중앙값 1.04,
  // 제목 글꼴은 검은고딕 13·Noto Sans KR 900 12·Noto Serif KR 900 9장. 숫자·라벨은 Barlow Condensed·Space Mono.
  {
    id: 'ko-black', name: '검은고딕 꽉 찬 한글', energy: ['dynamic', 'mid'], tone: 'any', koHero: true,
    fonts: ['Black+Han+Sans', 'Barlow+Condensed:ital,wght@1,800', 'Noto+Sans+KR:wght@500;700;900'],
    sample: { bg: '#f1e9d7', ink: '#1c3280', accent: '#b43d26' },
    disp: { f: "'Barlow Condensed'", w: 800, it: true, size: .046, lh: 1.0, tr: '0.02em', case: 'upper', style: (p) => `color:${p.accent}` },
    ko: { f: "'Black Han Sans'", w: 400, tr: '-0.07em', size: .2, lh: .92, split: true, style: (p) => `color:${p.ink}`, last: (p) => `color:${p.accent}` },
    small: "'Noto Sans KR'", koSmall: "'Noto Sans KR'",
  },
  {
    id: 'ko-black-skew', name: '검은고딕 기울임 + 찍힌 그림자', energy: ['dynamic'], tone: 'any', koHero: true,
    fonts: ['Black+Han+Sans', 'Barlow+Condensed:ital,wght@1,800', 'Noto+Sans+KR:wght@500;700;900'],
    sample: { bg: '#173bbc', ink: '#fffde9', accent: '#e7fb71' },
    disp: { f: "'Barlow Condensed'", w: 800, it: true, size: .046, lh: 1.0, tr: '0.02em', case: 'upper', style: (p) => `color:${p.accent}` },
    ko: { f: "'Black Han Sans'", w: 400, tr: '-0.08em', size: .2, lh: .88, split: true, skew: -8, style: (p) => `color:${p.ink};text-shadow:.03em .035em 0 ${mix(p.bg, '#000000', .45)}`, last: (p) => `color:${p.accent}` },
    small: "'Noto Sans KR'", koSmall: "'Noto Sans KR'",
  },
  {
    id: 'ko-sans-900', name: '본고딕 900 좁은 자간', energy: ['mid', 'static', 'dynamic'], tone: 'any', koHero: true,
    fonts: ['Noto+Sans+KR:wght@500;700;900', 'Space+Mono:wght@700'],
    sample: { bg: '#eef7ef', ink: '#183b32', accent: '#2f8f5b' },
    disp: { f: "'Space Mono'", w: 700, size: .03, lh: 1.2, tr: '0.1em', case: 'upper', style: (p) => `color:${p.accent}` },
    ko: { f: "'Noto Sans KR'", w: 900, tr: '-0.1em', size: .14, lh: 1.08, split: true, style: (p) => `color:${p.ink}` },
    small: "'Noto Sans KR'", koSmall: "'Noto Sans KR'",
  },
  {
    id: 'ko-serif-900', name: '본명조 900 좁은 자간', energy: ['static', 'mid'], tone: 'any', koHero: true,
    fonts: ['Noto+Serif+KR:wght@700;900', 'Space+Mono:wght@700', 'Noto+Sans+KR:wght@500;700'],
    sample: { bg: '#f5c9a5', ink: '#272d69', accent: '#8c4a3a' },
    disp: { f: "'Space Mono'", w: 700, size: .028, lh: 1.2, tr: '0.08em', case: 'upper', style: (p) => `color:${p.accent}` },
    ko: { f: "'Noto Serif KR'", w: 900, tr: '-0.075em', size: .145, lh: 1.1, split: true, style: (p) => `color:${p.ink}` },
    small: "'Noto Sans KR'", koSmall: "'Noto Sans KR'",
  },
  {
    id: 'ko-brush', name: '읽히는 붓글씨', energy: ['static', 'mid'], tone: 'light', koHero: true,
    fonts: ['Nanum+Brush+Script', 'Noto+Sans+KR:wght@500;700;900'],
    sample: { bg: '#f5e7c5', ink: '#234629', accent: '#83412f' },
    disp: { f: "'Noto Sans KR'", w: 700, size: .03, lh: 1.2, tr: '0.12em', case: 'upper', style: (p) => `color:${p.accent}` },
    ko: { f: "'Nanum Brush Script'", vis: 1.4, w: 400, tr: '-0.03em', size: .3, lh: .8, split: true, brush: true, style: (p) => `color:${p.ink}` },
    small: "'Noto Sans KR'", koSmall: "'Noto Sans KR'",
  },
  // ---- 12/12 2차 레퍼런스(B안 21장·C안 12장·핸드오프 44장, Genspark): 손글씨·입체·그라데이션·영문 필기체 ----
  {
    id: 'ko-pen', name: '손글씨 펜(노트 느낌)', energy: ['static', 'mid'], tone: 'light', koHero: true, scribble: true,
    fonts: ['Nanum+Pen+Script', 'Gaegu:wght@400;700', 'Instrument+Serif:ital@1'],
    sample: { bg: '#f7e7b4', ink: '#2a2118', accent: '#e5462b' },
    disp: { f: "'Instrument Serif'", w: 400, it: true, size: .06, lh: 1.0, tr: '0', case: 'title', style: (p) => `color:${p.accent}` },
    ko: { f: "'Nanum Pen Script'", vis: 1.6, w: 400, tr: '-0.02em', size: .27, lh: .9, split: true, style: (p) => `color:${p.ink}`, last: (p) => `color:${p.accent}` },
    small: "'Gaegu'", koSmall: "'Gaegu'",
  },
  {
    id: 'ko-marker', name: '굵은 마커 손글씨', energy: ['dynamic', 'mid'], tone: 'any', koHero: true, scribble: true,
    fonts: ['East+Sea+Dokdo', 'Gaegu:wght@400;700', 'IBM+Plex+Mono:wght@500'],
    sample: { bg: '#141414', ink: '#f6f1e3', accent: '#ffd23f' },
    disp: { f: "'IBM Plex Mono'", w: 500, size: .03, lh: 1.2, tr: '0.14em', case: 'upper', style: (p) => `color:${p.accent}` },
    ko: { f: "'East Sea Dokdo'", vis: 1.5, w: 400, tr: '-0.01em', size: .3, lh: .8, split: true, brush: true, style: (p) => `color:${p.ink}`, last: (p) => `color:${p.accent}` },
    small: "'Gaegu'", koSmall: "'Gaegu'",
  },
  {
    id: 'ko-yeonsung', name: '연성체 레트로', energy: ['mid', 'static'], tone: 'any', koHero: true,
    fonts: ['Yeon+Sung', 'Instrument+Serif:ital@1', 'Gowun+Dodum'],
    sample: { bg: '#112a46', ink: '#ffe3a3', accent: '#ff8c5a' },
    disp: { f: "'Instrument Serif'", w: 400, it: true, size: .055, lh: 1.0, tr: '0', case: 'title', style: (p) => `color:${p.accent}` },
    ko: { f: "'Yeon Sung'", w: 400, tr: '-0.04em', size: .19, lh: .98, split: true, style: (p) => `color:${p.ink};text-shadow:.03em .03em 0 ${p.accent}` },
    small: "'Gowun Dodum'", koSmall: "'Gowun Dodum'",
  },
  {
    id: 'ko-extrude', name: '입체로 튀어나온 한글', energy: ['dynamic', 'mid'], tone: 'any', koHero: true,
    fonts: ['Black+Han+Sans', 'Instrument+Serif:ital@1', 'Noto+Sans+KR:wght@500;700'],
    sample: { bg: '#2c4a32', ink: '#ffb23e', accent: '#e8542f' },
    disp: { f: "'Instrument Serif'", w: 400, it: true, size: .055, lh: 1.0, tr: '0', case: 'title', style: (p) => `color:${p.ink}` },
    ko: { f: "'Black Han Sans'", w: 400, tr: '-0.06em', size: .2, lh: .95, split: true,
      style: (p) => { const d = mix(p.accent, '#000000', .35); return `color:${p.ink};text-shadow:${[1, 2, 3, 4, 5, 6, 7, 8].map((i) => `${(i * .006).toFixed(3)}em ${(i * .006).toFixed(3)}em 0 ${i < 8 ? p.accent : d}`).join(',')}`; } },
    small: "'Noto Sans KR'", koSmall: "'Noto Sans KR'",
  },
  {
    id: 'ko-bagel', name: '빵빵한 둥근 한글', energy: ['mid', 'dynamic'], tone: 'light', koHero: true,
    fonts: ['Bagel+Fat+One', 'Noto+Sans+KR:wght@500;700', 'Space+Mono:wght@700'],
    sample: { bg: '#ff8fc8', ink: '#1d1b6b', accent: '#ffe14d' },
    disp: { f: "'Space Mono'", w: 700, size: .03, lh: 1.2, tr: '0.1em', case: 'upper', style: (p) => `color:${p.ink}` },
    ko: { f: "'Bagel Fat One'", w: 400, tr: '-0.04em', size: .2, lh: 1.0, split: true, style: (p) => `color:${p.ink};text-shadow:.04em .05em 0 ${p.accent}` },
    small: "'Noto Sans KR'", koSmall: "'Noto Sans KR'",
  },
  {
    id: 'ko-gradient', name: '큰 한글 + 그라데이션', energy: ['mid', 'static', 'dynamic'], tone: 'any', koHero: true,
    fonts: ['Noto+Sans+KR:wght@500;700;900', 'IBM+Plex+Mono:wght@500'],
    sample: { bg: '#e8f6c9', ink: '#2a3a1a', accent: '#ff5d8f' },
    disp: { f: "'IBM Plex Mono'", w: 500, size: .028, lh: 1.2, tr: '0.12em', case: 'upper', style: (p) => `color:${p.ink}` },
    ko: { f: "'Noto Sans KR'", w: 900, tr: '-0.09em', size: .24, lh: 1.0, split: true, grad: (p) => `linear-gradient(180deg,${p.accent} 0%,${mix(p.accent, '#ffb36b', .55)} 100%)` },
    small: "'Noto Sans KR'", koSmall: "'Noto Sans KR'",
  },
  {
    id: 'script-pop', name: '영문 필기체 + 굵은 한글', energy: ['mid', 'dynamic'], tone: 'any',
    fonts: ['Yellowtail', 'Black+Han+Sans', 'Noto+Sans+KR:wght@500;700'],
    sample: { bg: '#fde8e4', ink: '#2c2a6b', accent: '#e84a3a' },
    disp: { f: "'Yellowtail'", w: 400, size: .15, lh: 1.0, tr: '0', case: 'title', style: (p) => `color:${p.accent}`, rot: -6 },
    ko: { f: "'Black Han Sans'", w: 400, tr: '-0.04em', style: (p) => `color:${p.ink}` },
    small: "'Noto Sans KR'", koSmall: "'Noto Sans KR'",
  },
];



// 팔레트 보강: 견본 색이든 생성기 색이든 같은 모양으로
export function finishPal(p) {
  const [r, g, b] = hex(p.bg); const dark = (r * 299 + g * 587 + b * 114) / 1000 < 128;
  return { ...p, dark, muted: p.muted || mix(p.ink, p.bg, .25), glow: p.glow || alpha(p.accent, dark ? .2 : .3) };
}
// 주제별로 어울리는 레시피(운영자 원칙: 글꼴은 사진·주제와 맞아야 한다). 없으면 기운(energy)으로 고른다.
export const AFFINITY = {
  hiphop: ['poster-condensed', 'stacked-outline', 'slab-print', 'chrome', 'neon', 'ko-gothic', 'tight-grotesk', 'ko-black-skew', 'ko-black', 'ko-sans-900', 'ko-marker', 'ko-extrude', 'script-pop'],
  'rock-fest': ['poster-condensed', 'stacked-outline', 'slab-print', 'retro-wonk', 'tight-grotesk', 'wide-pop', 'ko-black-skew', 'ko-black', 'ko-extrude', 'ko-marker'],
  running: ['poster-condensed', 'stacked-outline', 'ko-gothic', 'tight-grotesk', 'slab-print', 'chrome', 'ko-black-skew', 'ko-sans-900', 'ko-marker', 'ko-extrude'],
  club: ['neon', 'chrome', 'stacked-outline', 'poster-condensed', 'tight-grotesk', 'ko-black', 'ko-sans-900', 'ko-gradient', 'script-pop'],
  tech: ['tight-grotesk', 'light-humanist', 'chrome', 'highlighter', 'ko-gothic', 'ko-sans-900', 'ko-gradient'],
  travel: ['wide-pop', 'highlighter', 'retro-wonk', 'tight-grotesk', 'light-humanist', 'ko-gothic', 'poster-condensed', 'ko-black-skew', 'ko-black', 'script-pop', 'ko-gradient', 'ko-bagel'],
  film: ['jazz-italic', 'didone', 'ko-mincho', 'neon', 'light-humanist', 'poster-condensed', 'retro-wonk', 'ko-serif-900', 'ko-black', 'ko-yeonsung', 'ko-gradient'],
  bakery: ['soft-serif', 'jazz-italic', 'retro-wonk', 'ko-mincho', 'didone', 'highlighter', 'ko-brush', 'ko-serif-900', 'ko-pen', 'ko-bagel', 'ko-yeonsung'],
  coffee: ['soft-serif', 'jazz-italic', 'light-humanist', 'ko-mincho', 'tight-grotesk', 'retro-wonk', 'ko-brush', 'ko-serif-900', 'ko-sans-900', 'ko-pen', 'ko-yeonsung'],
  flower: ['soft-serif', 'jazz-italic', 'didone', 'light-humanist', 'ko-mincho', 'wide-pop', 'ko-serif-900', 'ko-brush', 'ko-gradient', 'ko-pen'],
  book: ['jazz-italic', 'ko-mincho', 'soft-serif', 'highlighter', 'didone', 'tight-grotesk', 'ko-serif-900', 'ko-sans-900', 'ko-pen', 'ko-yeonsung'],
  'photo-exhibit': ['didone', 'light-humanist', 'ko-mincho', 'tight-grotesk', 'jazz-italic', 'ko-serif-900', 'ko-sans-900', 'ko-gradient'],
  architecture: ['light-humanist', 'didone', 'tight-grotesk', 'ko-mincho', 'ko-sans-900', 'ko-serif-900', 'ko-gradient'],
  wine: ['jazz-italic', 'didone', 'soft-serif', 'ko-serif-900', 'ko-mincho', 'retro-wonk', 'ko-yeonsung', 'script-pop'],
  yoga: ['light-humanist', 'soft-serif', 'ko-sans-900', 'ko-mincho', 'tight-grotesk', 'ko-pen', 'ko-gradient'],
  camping: ['retro-wonk', 'slab-print', 'ko-black', 'tight-grotesk', 'ko-brush', 'wide-pop', 'ko-extrude', 'ko-marker', 'ko-pen'],
  pets: ['wide-pop', 'highlighter', 'retro-wonk', 'ko-black', 'tight-grotesk', 'ko-sans-900', 'ko-bagel', 'ko-pen', 'ko-marker'],
  flea: ['retro-wonk', 'slab-print', 'highlighter', 'ko-brush', 'ko-black', 'didone', 'ko-extrude', 'ko-pen', 'ko-bagel', 'ko-yeonsung'],
  christmas: ['retro-wonk', 'jazz-italic', 'slab-print', 'ko-serif-900', 'didone', 'neon', 'ko-extrude', 'ko-yeonsung', 'script-pop'],
  blossom: ['soft-serif', 'light-humanist', 'jazz-italic', 'ko-serif-900', 'ko-brush', 'wide-pop', 'ko-gradient', 'ko-pen', 'script-pop'],
  beer: ['poster-condensed', 'slab-print', 'wide-pop', 'ko-black-skew', 'ko-black', 'stacked-outline', 'ko-extrude', 'ko-marker', 'script-pop', 'ko-bagel'],
  ski: ['poster-condensed', 'stacked-outline', 'ko-black-skew', 'tight-grotesk', 'chrome', 'ko-sans-900', 'ko-gradient', 'ko-marker', 'script-pop'],
  classical: ['didone', 'jazz-italic', 'ko-mincho', 'ko-serif-900', 'light-humanist', 'ko-yeonsung'],
  fashion: ['didone', 'jazz-italic', 'tight-grotesk', 'chrome', 'wide-pop', 'light-humanist', 'ko-black', 'ko-serif-900', 'script-pop', 'ko-gradient'],
};
export const fits = (rc, energy, dark) => rc.energy.includes(energy) && (rc.tone === 'any' || (rc.tone === 'dark') === dark);

const caseOf = (s, c) => c === 'upper' || c === 'stack' ? s.toUpperCase() : c === 'sentence' ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : s.toLowerCase().replace(/\b\w/g, (m) => m.toUpperCase());

export function fontHref(rc) { return 'https://fonts.googleapis.com/css2?' + [...rc.fonts, 'IBM+Plex+Sans+KR:wght@400;500;700'].map((f) => 'family=' + f).join('&') + '&display=swap'; }

// 제목 한 벌(크기는 1em = 감싼 상자의 글자 크기). px: 기본 크기 = W*size
export const headPx = (rc, W) => Math.round(W * rc.disp.size);
export function headline(rc, en, p) {
  const d = rc.disp;
  const base = `font-family:${d.f},'IBM Plex Sans KR',sans-serif;font-weight:${d.w};${d.it ? 'font-style:italic;' : ''}line-height:${d.lh};letter-spacing:${d.tr};`;
  const fill = d.grad ? `background:${d.grad(p)};-webkit-background-clip:text;background-clip:text;color:transparent;` : d.style(p);
  const words = en.split(' ');
  let lines;
  if (d.case === 'didone') {
    lines = [`<span style="display:block;font-style:normal;font-weight:500;font-size:.26em;letter-spacing:.32em;line-height:1.6">${esc(words[0].toUpperCase())}</span>`, `<span style="display:block;font-style:italic;white-space:nowrap">${esc(caseOf(words.slice(1).join(' ') || words[0], 'title'))}</span>`];
  } else if (d.case === 'stack') {
    const last = caseOf(words.at(-1), 'upper'); const first = caseOf(words.slice(0, -1).join(' '), 'upper');
    const ol = `color:transparent;-webkit-text-stroke:${d.stroke}em ${p.ink}`;
    lines = [first && `<span style="display:block;white-space:nowrap">${esc(first)}</span>`, `<span style="display:block;white-space:nowrap;${ol}" aria-hidden="true">${esc(last)}</span>`, `<span style="display:block;white-space:nowrap;color:${p.accent}">${esc(last)}</span>`].filter(Boolean);
  } else {
    const t = caseOf(en, d.case).split(' ');
    const split = t.length > 1 ? [t.slice(0, Math.ceil(t.length / 2)).join(' '), t.slice(Math.ceil(t.length / 2)).join(' ')] : t;
    lines = split.map((s, i) => {
      const mk = d.mark ? `background:linear-gradient(transparent 58%,${d.mark(p)} 58%,${d.mark(p)} 94%,transparent 94%);-webkit-box-decoration-break:clone;box-decoration-break:clone;padding:0 .06em;` : '';
      return `<span style="display:block;white-space:nowrap"><span style="${mk}${i === split.length - 1 && split.length > 1 && d.last ? d.last(p) : ''}">${esc(s)}</span></span>`;
    });
  }
  const rot = d.rot ? `transform:rotate(${d.rot}deg);transform-origin:left bottom;padding:0 .1em .08em 0;` : '';
  return `<div class="hl" style="${base}${fill}${rot}">${lines.join('')}</div>`;
}

// 한글 줄. hero면 크게(제목 역할). 크기는 em(감싼 상자 기준) 또는 px
export function koLine(rc, ko, p, sizeCss) {
  const k = rc.ko;
  const fill = k.grad ? `background:${k.grad(p)};-webkit-background-clip:text;background-clip:text;color:transparent;` : k.style(p);
  const words = String(ko).split(' ');
  // 한글 주인공 제목은 두 줄로(레퍼런스: "저녁빛/채집하기"). 낱말 수를 반씩
  const lines = k.split && words.length > 1 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [String(ko)];
  const inner = lines.map((ln, i) => {
    let st = 'display:block;white-space:nowrap;';
    if (k.brush) st += `transform:rotate(${i ? -9 : -6}deg);transform-origin:left center;${i ? 'margin-left:.3em;' : ''}`;
    if (i === lines.length - 1 && lines.length > 1 && k.last) st += k.last(p);
    const body = k.mark ? `<span style="background:linear-gradient(transparent 55%,${k.mark(p)} 55%,${k.mark(p)} 92%,transparent 92%);padding:0 .08em">${esc(ln)}</span>` : esc(ln);
    return lines.length > 1 || k.brush ? `<span style="${st}">${body}</span>` : body;
  }).join('');
  const skew = k.skew ? `display:inline-block;transform:skewX(${k.skew}deg);transform-origin:left bottom;padding-right:.18em;` : '';
  return `<div class="ko" style="font-family:${k.f},'IBM Plex Sans KR',sans-serif;font-weight:${k.w};${sizeCss};line-height:${k.lh || 1.2};letter-spacing:${k.tr};white-space:nowrap;${skew}${fill}">${inner}</div>`;
}
