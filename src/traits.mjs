// 분위기 카드의 "성격"과 의뢰 글의 "원하는 성격"을 같은 잣대로 계산해서 맞춘다 (AI 0).
// 잣대 5개, 모두 -1 ~ +1
//   warm    차가움(-1) ↔ 따뜻함(+1)        — 바탕·강조색의 색상
//   energy  차분함(-1) ↔ 강렬함(+1)        — 채도, 바탕-강조 대비, 장식 글꼴, 표현 효과
//   playful 진지함(-1) ↔ 장난스러움(+1)    — 글꼴 성격(손글씨·둥근·만화체)
//   refined 날것(-1)   ↔ 세련됨(+1)        — 세리프·가는 글꼴, 차분한 색, 여백
//   light   어두움(-1) ↔ 밝음(+1)          — 바탕 밝기
// 1차 실험(2026-12-10)에서 갤러리 의뢰에 만화 글꼴, 빵집 의뢰에 검은 팔레트가 나온 문제를 막으려고 만들었다.

const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function hsl(hex) {
  const [r, g, b] = hexRgb(hex).map((v) => v / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s, l };
}
// 색상 → 따뜻함 (-1~+1). 빨강~노랑 따뜻, 청록~파랑 차가움, 채도가 낮으면 0 쪽으로
function hueWarmth(hex) {
  const { h, s, l } = hsl(hex);
  const w = Math.cos(((h - 40) * Math.PI) / 180); // 40°(주황)에서 +1, 220°(파랑)에서 -1
  return w * Math.min(1, s * 1.6) * (l > 0.92 || l < 0.08 ? 0.3 : 1);
}
const lum = (hex) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; const [r, g, b] = hexRgb(hex); return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const clamp = (v) => Math.max(-1, Math.min(1, v));

// ---- 글꼴 성격 ----
const PLAYFUL = /bangers|lobster|comfortaa|titan one|luckiest|chelsea market|creepster|fugaz|righteous|baloo|oleo script|playball|londrina|rammetto|lilita|passion one|fredoka|bowlby|knewave|freckle|cute font|jua|gaegu|gamja|hi melody|poor story|dongle|yeon sung|bagel fat|single day|kirang|dokdo|nanum pen|nanum brush|sunflower|stylish|gugi|rubik (spray|wet|dirt|moonrocks|beastly|glitch)|permanent marker|rock salt|sedgwick|caveat|nabla|honk|monoton|press start|silkscreen|pixelify|jersey|workbench|dotgothic|vt323|sixtyfour|neonderthaw|tilt neon|bungee|climate crisis|black and white picture|moirai|grandiflora|diphylleia|special elite|smooch|rowdies|audiowide|zen dots|major mono/i;
const REFINED = /cormorant|garamond|bodoni|playfair|instrument serif|fraunces|baskerville|baskervville|crimson|marcellus|cinzel|prata|forum|spectral|newsreader|literata|dm serif|gowun batang|nanum myeongjo|hahmlet|song myung|noto serif|shippori|frank ruhl|vollkorn|lora|source serif|ibm plex serif|roboto serif|andada|yeseva|poiret|old standard|libre caslon|faustina|domine|pt serif|amiri|syncopate|lexend zetta|bungee hairline|krona one/i;
export function fontTraits(f) {
  if (!f) return { playful: 0, refined: 0, energy: 0 };
  const n = f.family || '', c = f.category || '';
  let playful = 0, refined = 0, energy = 0;
  if (PLAYFUL.test(n)) { playful += 0.9; refined -= 0.6; energy += 0.4; }
  if (REFINED.test(n)) { refined += 0.8; playful -= 0.5; energy -= 0.3; }
  if (c === 'Handwriting') { playful += 0.5; refined -= 0.3; }
  if (c === 'Display' && !REFINED.test(n)) { energy += 0.4; refined -= 0.2; }
  if (c === 'Serif') { refined += 0.3; playful -= 0.2; }
  if (c === 'Monospace') { playful -= 0.1; refined -= 0.1; energy += 0.1; }
  if (f.group === 'myeongjo') { refined += 0.6; playful -= 0.4; }
  if (f.group === 'hand') { playful += 0.8; refined -= 0.5; }
  if (f.group === 'display') { energy += 0.3; playful += 0.3; }
  if (+f.weight >= 800) energy += 0.3;
  return { playful: clamp(playful), refined: clamp(refined), energy: clamp(energy) };
}

const LOUD = new Set(['neon', 'cyberpunk', 'hiphop', 'graffiti', 'acid', 'pixel', 'y2k', 'vapor', 'brutal']);
export function moodTraits(m) {
  const p = m.palette;
  const warm = clamp(0.6 * hueWarmth(p.bg) + 0.4 * hueWarmth(p.accent) + 0.2 * hueWarmth(p.support || p.accent));
  const accSat = hsl(p.accent).s, bgSat = hsl(p.bg).s;
  const d = fontTraits(m.fonts.display), k = fontTraits(m.fonts.korean), b = fontTraits(m.fonts.body);
  const effectsLoud = (m.effects || []).length ? 0.25 * m.effects.length : 0;
  let energy = -0.6 + 0.9 * (p.meanSat ?? accSat) + 0.4 * bgSat + 0.08 * Math.min(8, contrast(p.bg, p.accent)) + 0.5 * d.energy + 0.2 * k.energy + effectsLoud + (LOUD.has(m.category) ? 0.3 : 0);
  const playful = 0.55 * d.playful + 0.35 * k.playful + 0.1 * b.playful;
  let refined = 0.5 * d.refined + 0.3 * k.refined + 0.2 * b.refined - 0.4 * Math.max(0, (p.meanSat ?? 0) - 0.45) - (LOUD.has(m.category) ? 0.3 : 0) - 0.2 * effectsLoud;
  const light = clamp((lum(p.bg) - 0.35) * 2.2);
  return { warm: +warm.toFixed(2), energy: +clamp(energy).toFixed(2), playful: +clamp(playful).toFixed(2), refined: +clamp(refined).toFixed(2), light: +light.toFixed(2) };
}

// ---- 의뢰 글 → 원하는 성격 ----
const WORDS = [
  [/따뜻|포근|정감|아늑|훈훈|정겨|온기/, { warm: 0.8, energy: -0.3, light: 0.4 }],
  [/차분|조용|고요|잔잔|담백|편안|평온/, { energy: -0.9, playful: -0.3 }],
  [/세련|고급|우아|품격|미니멀|깔끔|모던한|단정|격조/, { refined: 0.9, playful: -0.7 }],
  [/강렬|젊|힙|대담|에너지|화려|파워|폭발|역동|트렌디/, { energy: 0.9, refined: -0.2 }],
  [/귀여|발랄|재미|유쾌|명랑|아기자기|키즈|어린이|장난/, { playful: 0.9, refined: -0.4 }],
  [/진지|신뢰|전문|공식|법률|금융|의료|정부/, { playful: -0.8, energy: -0.3 }],
  [/시원|청량|산뜻|상쾌|여름/, { warm: -0.7, light: 0.5 }],
  [/밤|어두운|다크|야간|클럽/, { light: -0.8 }],
  [/밝|화사|환한|봄/, { light: 0.7 }],
  [/빈티지|레트로|복고|고전/, { refined: 0.2, energy: -0.2 }],
  [/자연|친환경|숲|유기농/, { energy: -0.4, refined: 0.2 }],
  [/빵|베이커리|카페|디저트|커피/, { warm: 0.5 }],
  [/미술|갤러리|전시|사진전|박물관/, { refined: 0.6, playful: -0.5 }],
];
export function briefTraits(brief = '') {
  const t = {};
  for (const [re, add] of WORDS) if (re.test(brief)) for (const [k, v] of Object.entries(add)) t[k] = clamp((t[k] || 0) + v);
  return t; // 언급된 잣대만 들어 있다
}

// 카드가 의뢰와 얼마나 맞나: 0(안 맞음) ~ 1(잘 맞음). 의뢰가 말하지 않은 잣대는 따지지 않는다.
export function matchScore(traits, want) {
  const ks = Object.keys(want);
  if (!ks.length) return 1;
  const d = ks.reduce((s, k) => s + Math.abs((traits[k] ?? 0) - want[k]) * Math.abs(want[k]), 0) / ks.reduce((s, k) => s + Math.abs(want[k]), 0);
  return +(1 - d / 2).toFixed(3);
}
// 절대 안 되는 조합 (1차 실험에서 나온 것)
export function vetoes(traits, want, m) {
  if ((want.refined ?? 0) >= 0.5 && traits.playful >= 0.4) return '세련 의뢰에 장난스러운 글꼴';
  if ((want.energy ?? 0) <= -0.5 && traits.energy >= 0.5) return '차분 의뢰에 강렬한 분위기';
  if ((want.warm ?? 0) >= 0.5 && (traits.warm <= -0.2 || traits.light <= -0.6)) return '따뜻 의뢰에 차갑거나 아주 어두운 색';
  if ((want.energy ?? 0) >= 0.5 && traits.energy <= -0.3) return '강렬 의뢰에 너무 차분한 분위기';
  if ((want.playful ?? 0) <= -0.5 && traits.playful >= 0.5) return '진지한 의뢰에 장난스러운 글꼴';
  if (m && (want.energy ?? 0) <= -0.5 && LOUD.has(m.category)) return '차분 의뢰에 현대 강렬 스타일';
  return null;
}
