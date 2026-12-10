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

// 카테고리 정보 (data/moods/styles.json): 클래식·빈티지, 네온, 사이버펑크, 힙합·스트릿, 그래피티, Y2K, 브루탈리즘, 애시드 그래픽, 베이퍼웨이브, 레트로 게임·픽셀
const STYLES_FILE = join(ROOT, 'data/moods/styles.json');
export const MOOD_CATEGORIES = existsSync(STYLES_FILE) ? JSON.parse(readFileSync(STYLES_FILE, 'utf8')).categories.map(({ id, name, keywords, desc }) => ({ id, name, keywords, desc })) : [];
const EFFECTS = existsSync(STYLES_FILE) ? JSON.parse(readFileSync(STYLES_FILE, 'utf8')).effects : {};

// 의뢰 글(브리프)에 든 낱말로 어울리는 카테고리를 고른다. 맞는 낱말이 없으면 빈 배열.
export function categoriesForBrief(brief = '') {
  const t = brief.toLowerCase();
  return MOOD_CATEGORIES.map((c) => ({ id: c.id, hits: c.keywords.filter((k) => t.includes(k.toLowerCase())).length })).filter((c) => c.hits).sort((a, b) => b.hits - a.hits).map((c) => c.id);
}

const toRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const near = (a, b) => Math.hypot(...toRgb(a).map((v, i) => v - toRgb(b)[i])) < 60;

// 서로 다른 분위기 n장.
// - category: 카테고리 id 또는 이름(하나 또는 배열). brief: 의뢰 글 — 낱말로 카테고리를 고름.
// - 둘 다 없으면 카테고리를 섞어서 (같은 카테고리가 겹치지 않게) 뽑는다.
// - 같은 제목 글꼴, 비슷한 바탕·강조색은 겹치지 않게 먼저 고른다.
// - chosenOnly: 대표님이 고른 것(chosen: true)이 n장 이상이면 그 안에서만.
export function pickMoods({ n = 3, seed, tone, category, brief, chosenOnly = true, moods = loadMoods() } = {}) {
  const r = rng(seed);
  let cats = category ? [].concat(category) : brief ? categoriesForBrief(brief) : [];
  cats = cats.map((c) => MOOD_CATEGORIES.find((x) => x.id === c || x.name === c)?.id || c);
  let pool = moods.filter((m) => (!tone || m.palette.tone === tone) && (!cats.length || cats.includes(m.category || 'classic')));
  const chosen = pool.filter((m) => m.chosen);
  if (chosenOnly && chosen.length >= n) pool = chosen;
  pool = [...pool].sort(() => r() - 0.5);
  const out = [];
  const mixCats = !cats.length || cats.length > 1;
  for (const m of pool) {
    if (out.length >= n) break;
    const clash = out.some((o) => o.fonts.display.family === m.fonts.display.family || (near(o.palette.bg, m.palette.bg) && near(o.palette.accent, m.palette.accent)) || (mixCats && (o.category || 'classic') === (m.category || 'classic')));
    if (!clash) out.push(m);
  }
  for (const m of pool) if (out.length < n && !out.includes(m)) out.push(m);
  return out;
}

const KO_GROUP = { myeongjo: '명조', gothic: '고딕', display: '제목용 개성체', hand: '손글씨', modern: '현대 스타일용' };
const CAT = { Serif: '세리프', 'Sans Serif': '산세리프', Display: '디스플레이', Monospace: '고정폭', Handwriting: '손글씨' };
export function moodToPrompt(m, label = 'A') {
  const p = m.palette, f = m.fonts;
  const lines = [
    `분위기 ${label} — "${m.name}" [${m.categoryName || '클래식·빈티지'}]`,
    ...(m.category && m.category !== 'classic' ? [`- 스타일: ${MOOD_CATEGORIES.find((c) => c.id === m.category)?.desc || ''}`] : []),
    `- 색 (출처: ${m.palette.source.credit} — ${m.palette.source.license}):`,
    `  바탕 ${p.bg} · 글자 ${p.ink} (대비 ${p.inkContrast}:1) · 강조 ${p.accent} · 보조 ${p.support}${p.third ? ` · 셋째 색 ${p.third}` : ''} · ${p.tone === 'dark' ? '어두운' : '밝은'} 바탕`,
    `  ${m.from === 'rule' ? '색 전체' : '작품 전체 색'}: ${p.colors.map((c) => `${c.hex} ${Math.round(c.share * 100)}%`).join(', ')}`,
    `- 글꼴 (Google Fonts): 제목 "${f.display.family}"(${CAT[f.display.category] || f.display.category}, ${f.display.weight}) · 본문 "${f.body.family}"(${CAT[f.body.category] || f.body.category}) · 한글 "${f.korean.family}"(${KO_GROUP[f.korean.group]})`,
    ...(m.effects?.length ? [`- 표현 효과: ${m.effects.map((e) => e.desc || EFFECTS[e.id] || e.id).join(' / ')}`] : []),
    `- 사진 처리: ${m.image.tags.length ? m.image.tags.map((t) => IMAGE_TAGS[t] || t).join(' + ') : '사진 없이 글자와 색면만'}`,
    `- 모서리: ${m.shape.corners}, 구분선: ${m.shape.rules}`,
    `- 쓰지 않을 글꼴: ${m.avoidFonts.slice(0, 12).join(', ')} 등`,
    m.from === 'rule' ? '이 분위기를 뼈대 위에 입힌다. 색 비율은 바탕이 가장 넓고 강조색은 좁게. 효과는 제목·사진·구분선 같은 몇 곳에만 쓰고 본문 읽기를 방해하지 않게.' : '이 분위기를 뼈대 위에 입힌다. 색 비율은 바탕이 가장 넓고 강조색은 좁게. 작품의 그림 자체는 쓰지 않는다.',
  ];
  return lines.join('\n');
}
