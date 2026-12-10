// 분위기 카드용 색 조합 2: 와다 산조(和田三造, 1883–1967) 『배색총감(A Dictionary of Colour Combinations)』의 348가지 배색.
// 데이터: github.com/mattdesl/dictionary-of-colour-combinations (MIT). 원작은 1933–34년 일본 출판, 저자 1967년 사망 →
// 일본 기준 보호기간(사후 50년, 2017년 말) 만료. 색 조합은 사실 정보에 가깝다. (미국 등 다른 나라 기준은 확인 필요)
// 결과: data/moods/palettes-wada.json
import { writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '../..');
const SRC = 'https://raw.githubusercontent.com/mattdesl/dictionary-of-colour-combinations/HEAD/colors.json';
const colors = await (await fetch(SRC)).json();
const combos = new Map();
for (const c of colors) for (const k of c.combinations) (combos.get(k) || combos.set(k, []).get(k)).push(c);
const sat = ([r, g, b]) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b); return mx ? (mx - mn) / mx : 0; };
const L = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const out = [];
for (const [k, cs] of [...combos.entries()].sort((a, b) => a[0] - b[0])) {
  if (cs.length < 3) continue; // 두 색 조합은 바탕·글자·강조를 나누기 어려워 뺀다
  const byL = [...cs].sort((a, b) => L(b.rgb) - L(a.rgb));
  // 바탕: 조합에서 가장 밝은 색 또는 가장 어두운 색 (번호가 짝수면 밝은 쪽)
  const bg = k % 2 === 0 ? byL[0] : byL[byL.length - 1];
  const rest = cs.filter((c) => c !== bg);
  const accent = [...rest].sort((a, b) => sat(b.rgb) - sat(a.rgb))[0];
  const support = rest.find((c) => c !== accent) || accent;
  const ink = [...rest].sort((a, b) => Math.abs(L(b.rgb) - L(bg.rgb)) - Math.abs(L(a.rgb) - L(bg.rgb)))[0];
  out.push({
    id: `wada-${k}`, query: `와다 배색 ${k}`,
    colors: cs.map((c) => ({ hex: c.hex, name: c.name, share: +(1 / cs.length).toFixed(3) })),
    roles: { tone: L(bg.rgb) >= 0.4 ? 'light' : 'dark', bg: bg.hex, ink: ink.hex, accent: accent.hex, support: support.hex },
    meanSat: +(cs.reduce((s, c) => s + sat(c.rgb), 0) / cs.length).toFixed(2),
    artwork: { id: k, title: `배색 ${k}: ${cs.map((c) => c.name).join(' · ')}`, artist: 'Sanzo Wada', date: '1933–34',
      url: 'https://github.com/mattdesl/dictionary-of-colour-combinations', license: '데이터 MIT, 원작 일본 기준 저작권 만료(저자 1967년 사망)',
      credit: `Sanzo Wada, A Dictionary of Colour Combinations, combination ${k} (data: mattdesl/dictionary-of-colour-combinations, MIT)` },
    noImage: true,
  });
}
writeFileSync(join(ROOT, 'data/moods/palettes-wada.json'), JSON.stringify(out, null, 1));
console.log('와다 배색', out.length, '평균 채도', (out.reduce((s, p) => s + p.meanSat, 0) / out.length).toFixed(2));
