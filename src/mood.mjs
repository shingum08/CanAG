// 분위기 카드: 글꼴 조합·색 팔레트·사진 처리·모서리를 뼈대와 따로 묶은 카드.
// 구조는 뼈대 카드에서, 겉모습의 분위기는 분위기 카드에서 가져와 섞는다 (무료 템플릿의 획일적인 글꼴·색에서 벗어나려고).
//   import { pickMoods, moodToPrompt } from 'canag/src/mood.mjs'
// 출처: 색 — 시카고 미술관 퍼블릭 도메인 작품(CC0), 글꼴 — Google Fonts(OFL/Apache, 파일마다 확인).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { IMAGE_TAGS } from './labels.mjs';
import { moodTraits, briefTraits, matchScore, vetoes } from './traits.mjs';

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
  // 12/19: 낱말 길이만큼 점수(구체적인 낱말이 이긴다 — '스윙댄스 파티'는 스윙이지 네온이 아니다), 1등의 절반이 안 되는 카테고리는 뺀다
  const sc = MOOD_CATEGORIES.map((c) => ({ id: c.id, hits: c.keywords.filter((k) => t.includes(k.toLowerCase())).reduce((a, k) => a + k.length, 0) })).filter((c) => c.hits).sort((a, b) => b.hits - a.hits);
  return sc.filter((c) => c.hits >= sc[0].hits / 2).map((c) => c.id);
}

const toRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const near = (a, b) => Math.hypot(...toRgb(a).map((v, i) => v - toRgb(b)[i])) < 60;

// 서로 다른 분위기 n장.
// - category: 카테고리 id 또는 이름(하나 또는 배열). brief: 의뢰 글 — 낱말로 카테고리를, 형용사(따뜻한·차분한·세련된·강렬한…)로 성격을 고름.
// - 성격이 의뢰와 크게 어긋나는 카드(예: 세련 의뢰에 만화 글꼴)는 빼고, 맞는 정도가 높은 후보 안에서 무작위로 고른다(0.7.0, 1차 실험 반영).
// - 같은 제목 글꼴, 비슷한 바탕·강조색은 겹치지 않게. 카테고리를 여럿 쓸 때는 같은 카테고리도 겹치지 않게.
// - chosenOnly: 대표님이 고른 것(chosen: true)이 n장 이상이면 그 안에서만.
export function pickMoods({ n = 3, seed, tone, category, brief, chosenOnly = true, moods = loadMoods() } = {}) {
  const r = rng(seed);
  let cats = category ? [].concat(category) : brief ? categoriesForBrief(brief) : [];
  cats = cats.map((c) => MOOD_CATEGORIES.find((x) => x.id === c || x.name === c)?.id || c);
  const want = brief ? briefTraits(brief) : {};
  let pool = moods.filter((m) => (!tone || m.palette.tone === tone) && (!cats.length || cats.includes(m.category || 'classic')));
  const chosen = pool.filter((m) => m.chosen);
  if (chosenOnly && chosen.length >= n) pool = chosen;
  // 성격 맞추기
  let scored = pool.map((m) => { const t = moodTraits(m); return { m, t, s: matchScore(t, want) - (m.palette.accentContrast != null && m.palette.accentContrast < 1.3 ? 0.08 : 0), veto: vetoes(t, want, m) }; });
  const ok = scored.filter((x) => !x.veto);
  if (ok.length >= n) scored = ok;
  scored.sort((a, b) => b.s - a.s);
  // 상위 후보(최고점에서 0.08 안쪽, 최소 n*6장)에서 무작위
  const top = scored[0]?.s ?? 1;
  let cand = scored.filter((x) => x.s >= top - 0.08);
  if (cand.length < n * 6) cand = scored.slice(0, Math.max(n * 6, cand.length));
  cand = [...cand].sort(() => r() - 0.5);
  const out = [];
  const mixCats = !cats.length || cats.length > 1;
  for (const { m, t, s } of cand) {
    if (out.length >= n) break;
    const clash = out.some((o) => o.fonts.display.family === m.fonts.display.family || (near(o.palette.bg, m.palette.bg) && near(o.palette.accent, m.palette.accent)) || (mixCats && Object.keys(want).length === 0 && (o.category || 'classic') === (m.category || 'classic')));
    if (!clash) out.push({ ...m, traits: t, fit: s });
  }
  for (const { m, t, s } of cand) if (out.length < n && !out.some((o) => o.id === m.id)) out.push({ ...m, traits: t, fit: s });
  return out;
}

export function traitWords(t) {
  const w = (v, neg, pos) => (v >= 0.35 ? pos : v <= -0.35 ? neg : null);
  return [w(t.warm, '차가움', '따뜻함'), w(t.energy, '차분함', '강렬함'), w(t.playful, '진지함', '장난스러움'), w(t.refined, '날것', '세련됨'), w(t.light, '어두움', '밝음')].filter(Boolean).join(' · ') || '중간';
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
    ...(m.traits ? [`- 성격: ${traitWords(m.traits)}${m.fit != null ? ` (의뢰와 맞는 정도 ${Math.round(m.fit * 100)}%)` : ''}`] : []),
    '이 분위기는 출발점 후보다. 의뢰와 어울리는 요소(색·글꼴·효과)만 골라 쓰고, 어긋나는 요소는 버리거나 바꾼다. 색 비율은 바탕이 가장 넓고 강조색은 좁게.' + (m.from === 'rule' ? ' 효과는 제목·사진·구분선 같은 몇 곳에만 쓰고 본문 읽기를 방해하지 않게.' : ' 작품의 그림 자체는 쓰지 않는다.'),
  ];
  return lines.join('\n');
}
