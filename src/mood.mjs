// 분위기 카드: 글꼴 조합·색 팔레트·사진 처리·모서리를 뼈대와 따로 묶은 카드.
// 구조는 뼈대 카드에서, 겉모습의 분위기는 분위기 카드에서 가져와 섞는다 (무료 템플릿의 획일적인 글꼴·색에서 벗어나려고).
//   import { pickMoods, moodToPrompt } from 'canag/src/mood.mjs'
// 출처: 색 — 시카고 미술관 퍼블릭 도메인 작품(CC0), 글꼴 — Google Fonts(OFL/Apache, 파일마다 확인).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { IMAGE_TAGS } from './labels.mjs';

const ROOT = resolve(import.meta.dirname, '..');
export const MOOD_DIR = join(ROOT, 'library/moods');

export function loadMoods(dir = MOOD_DIR) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')));
}

export function rng(seed) {
  if (seed == null) return Math.random;
  let s = [...String(seed)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 2166136261);
  return () => ((s = (s + 0x6d2b79f5) >>> 0), (((s ^ (s >>> 15)) * (s | 1)) >>> 0) / 4294967296);
}

// 서로 다른 분위기 n장: 같은 글꼴·같은 바탕 밝기·같은 한글 글꼴 갈래가 겹치지 않게 먼저 고른다.
// chosenOnly: 대표님이 고른 것만 (chosen: true). 고른 것이 n장보다 적으면 전체에서 채운다.
export function pickMoods({ n = 3, seed, tone, chosenOnly = true, moods = loadMoods() } = {}) {
  const r = rng(seed);
  let pool = moods.filter((m) => (!tone || m.palette.tone === tone));
  const chosen = pool.filter((m) => m.chosen);
  if (chosenOnly && chosen.length >= n) pool = chosen;
  pool = [...pool].sort(() => r() - 0.5);
  const out = [];
  for (const m of pool) {
    if (out.length >= n) break;
    const clash = out.some((o) => o.fonts.display.family === m.fonts.display.family || o.fonts.korean.group === m.fonts.korean.group || (out.length < 2 && o.palette.tone === m.palette.tone));
    if (!clash) out.push(m);
  }
  for (const m of pool) if (out.length < n && !out.includes(m)) out.push(m);
  return out;
}

const KO_GROUP = { myeongjo: '명조', gothic: '고딕', display: '제목용 개성체', hand: '손글씨' };
const CAT = { Serif: '세리프', 'Sans Serif': '산세리프', Display: '디스플레이', Monospace: '고정폭', Handwriting: '손글씨' };
export function moodToPrompt(m, label = 'A') {
  const p = m.palette, f = m.fonts;
  const lines = [
    `분위기 ${label} — "${m.name}"`,
    `- 색 (출처: ${m.palette.source.credit} — ${m.palette.source.license}):`,
    `  바탕 ${p.bg} · 글자 ${p.ink} (대비 ${p.inkContrast}:1) · 강조 ${p.accent} · 보조 ${p.support} · ${p.tone === 'dark' ? '어두운' : '밝은'} 바탕`,
    `  작품 전체 색: ${p.colors.map((c) => `${c.hex} ${Math.round(c.share * 100)}%`).join(', ')}`,
    `- 글꼴 (Google Fonts): 제목 "${f.display.family}"(${CAT[f.display.category] || f.display.category}, ${f.display.weight}) · 본문 "${f.body.family}"(${CAT[f.body.category] || f.body.category}) · 한글 "${f.korean.family}"(${KO_GROUP[f.korean.group]})`,
    `- 사진 처리: ${m.image.tags.length ? m.image.tags.map((t) => IMAGE_TAGS[t] || t).join(' + ') : '사진 없이 글자와 색면만'}`,
    `- 모서리: ${m.shape.corners}, 구분선: ${m.shape.rules}`,
    `- 쓰지 않을 글꼴: ${m.avoidFonts.slice(0, 12).join(', ')} 등`,
    '이 분위기를 뼈대 위에 입힌다. 색 비율은 바탕이 가장 넓고 강조색은 좁게. 작품의 그림 자체는 쓰지 않는다.',
  ];
  return lines.join('\n');
}
