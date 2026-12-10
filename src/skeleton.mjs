// 뼈대 카드 만들기·고르기·글로 풀기. 다른 프로그램(TEAMAG 등)은 이 파일만 불러 쓰면 된다.
//   import { pickSkeletons, skeletonToPrompt } from 'canag/src/skeleton.mjs'
// 카드에는 숫자로 된 구조와 출처만 담는다. 원본의 글·그림·색 값(hex)·로고는 담지 않는다.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { IMAGE_TAGS } from './labels.mjs';
import { briefTraits, matchScore } from './traits.mjs';

const ROOT = resolve(import.meta.dirname, '..');
export const CARD_DIR = join(ROOT, 'library/skeletons');
export const KINDS = ['home', 'app', 'slide', 'poster'];

export const ROLE_KO = { nav: '메뉴', hero: '첫 화면', grid: '카드 격자', gallery: '그림 모음', split: '그림+글 2단', cta: '행동 유도', form: '입력 폼', text: '글', image: '큰 그림', strip: '짧은 띠', footer: '바닥글' };
const POS_KO = { none: '그림 없음', left: '그림 왼쪽', right: '그림 오른쪽', top: '그림 위', bottom: '그림 아래', background: '배경 그림' };
const CHROME_ROLES = new Set(['nav', 'footer', 'strip']); // 내용이 아닌 틀(메뉴·바닥글·띠)
const ALIGN_KO = { center: '가운데 정렬', left: '왼쪽 정렬', start: '왼쪽 정렬', right: '오른쪽 정렬', end: '오른쪽 정렬', justify: '양쪽 정렬' };

// 측정 결과 → 뼈대 카드
export function measurementToCard(m, extra = {}) {
  const pc = m.pc, mo = m.mobile;
  return {
    id: m.id,
    kind: m.kind || 'home',
    source: { site: m.source, name: m.name, page: m.page, license: m.license, attribution: m.attribution },
    tags: extra.tags || [],
    skeleton: {
      pc: {
        lengthScreens: pc.lengthScreens,
        sequence: pc.sequence,
        sections: pc.sections.map((s) => ({ role: s.role, hScreens: s.hScreens, columns: s.columns, imgPos: s.imgPos, imgShare: s.imgShare, align: s.align })),
        hero: pc.hero,
        type: { bodyPx: pc.type.body, ratio: pc.type.ratio, levels: pc.type.levels, weights: pc.type.weights, centerShare: pc.type.centerShare, upperShare: pc.type.upperShare, fontCount: pc.fonts.length },
        spacing: { padToBody: pc.spacing.padToBody },
        color: { dark: pc.color.dark, bgLightness: pc.color.bgLightness, accentShare: pc.color.accentShare, paletteSize: pc.color.paletteSize, imageShare: pc.color.imageShare },
        density: { charsPerScreen: pc.density.charsPerScreen },
        imageDesign: pc.imageDesign ? (({ items, ...d }) => d)(pc.imageDesign) : null, // 사진 처리 숫자와 꼬리표(원본 그림·주소는 없음)
      },
      mobile: mo ? { lengthScreens: mo.lengthScreens, sequence: mo.sequence, maxColumns: Math.max(1, ...mo.sections.filter((s) => !CHROME_ROLES.has(s.role)).map((s) => s.columns)), menu: mo.nav.menuToggle ? 'hamburger' : 'links', overflowX: mo.overflowX } : null,
    },
    vector: m.vector,
    chosenBy: extra.chosenBy || null,
    createdAt: extra.createdAt || new Date().toISOString().slice(0, 10),
  };
}

export function loadCards(dir = CARD_DIR) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')));
}

// 시드를 주면 같은 결과(재현 가능), 안 주면 무작위
function rng(seed) {
  if (seed == null) return Math.random;
  let s = [...String(seed)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 2166136261);
  return () => ((s = (s + 0x6d2b79f5) >>> 0), (((s ^ (s >>> 15)) * (s | 1)) >>> 0) / 4294967296);
}

// 한 장짜리(포스터·SNS) 구성 카드 — data/compositions.json (0.7.0, 1차 실험 반영: 웹페이지 뼈대는 한 장 디자인에 맞지 않음)
export const ONE_PAGE_KINDS = new Set(['poster', 'sns', 'flyer', 'banner', 'card', 'thumbnail']);
const COMP_FILE = join(ROOT, 'data/compositions.json');
export function loadCompositions() { return existsSync(COMP_FILE) ? JSON.parse(readFileSync(COMP_FILE, 'utf8')).compositions.map((c) => ({ ...c, type: 'composition' })) : []; }

// 종류가 맞는 뼈대 n장. 서로 다른 출처·서로 먼 것이 먼저 뽑히게 한다.
// kind가 poster·sns 같은 한 장짜리면 구성 카드에서 뽑고, brief(의뢰 글)의 성격(차분·세련·강렬 등)에 맞는 것을 먼저.
export function pickSkeletons({ kind = 'home', n = 3, seed, brief, cards } = {}) {
  const r = rng(seed);
  if (ONE_PAGE_KINDS.has(kind)) {
    const want = brief ? briefTraits(brief) : {};
    const ks = ['energy', 'refined', 'playful'];
    const w = Object.fromEntries(Object.entries(want).filter(([k]) => ks.includes(k)));
    const comps = loadCompositions().map((c) => ({ c, s: matchScore(c.traits, w) })).sort((a, b) => b.s - a.s);
    const top = comps.slice(0, Math.max(n * 2, 6)).sort(() => r() - 0.5).slice(0, n).map((x) => ({ ...x.c, fit: x.s }));
    return top;
  }
  cards ||= loadCards();
  let pool = cards.filter((c) => c.kind === kind);
  if (pool.length < n) pool = cards; // 그 종류가 모자라면 전체에서
  pool = [...pool].sort(() => r() - 0.5);
  const out = [];
  for (const c of pool) {
    if (out.length >= n) break;
    const far = out.every((o) => dist(o, c) > 0.15);
    const newSite = out.every((o) => o.source.site !== c.source.site) || out.length >= 2;
    if (far && newSite) out.push(c);
  }
  for (const c of pool) if (out.length < n && !out.includes(c)) out.push(c);
  return out;
}
function dist(a, b) { return Math.sqrt(a.vector.reduce((s, x, i) => s + (x - b.vector[i]) ** 2, 0) / a.vector.length); }

const pct = (v) => `${Math.round(v * 100)}%`;
// 카드 → 컨셉 카드 단계에 넣을 글
export function skeletonToPrompt(card, label = 'A') {
  if (card.type === 'composition') {
    const z = Object.entries(card.zones).map(([k, [x, y, w, h]]) => `${k}(가로 ${x}~${x + w}%, 세로 ${y}~${y + h}%)`).join(', ');
    return [`구성 ${label} — "${card.name}" (CanAG 구성 규칙, 한 장짜리용)`, ...card.rules.map((t) => `- ${t}`), `- 대략의 자리: ${z}`, '이 구성은 출발점 후보다. 의뢰에 맞지 않으면 자리를 옮기거나 버린다.'].join('\n');
  }
  const p = card.skeleton.pc, m = card.skeleton.mobile;
  const seq = p.sections.map((s) => {
    const bits = [];
    if (CHROME_ROLES.has(s.role)) return ROLE_KO[s.role];
    if (s.hScreens >= 0.4) bits.push(`화면의 ${pct(s.hScreens)}`);
    if (s.columns >= 2) bits.push(`${s.columns}단`);
    if (s.imgPos !== 'none' && s.imgShare >= 0.1) bits.push(POS_KO[s.imgPos]);
    if (s.role === 'hero') bits.push(ALIGN_KO[s.align] || s.align);
    return ROLE_KO[s.role] + (bits.length ? `(${bits.join(', ')})` : '');
  }).join(' → ');
  const lines = [
    `뼈대 ${label} — 출처: ${card.source.site} "${card.source.name}" (${card.source.license})`,
    `- 길이: PC 화면 ${p.lengthScreens}장 분량`,
    `- 구역 순서: ${seq}`,
    `- 글자: 가장 큰 제목이 본문의 ${p.type.ratio}배, 크기 ${p.type.levels}단계, 굵기 ${p.type.weights.join('/')}, 가운데 정렬 ${pct(p.type.centerShare)}, 대문자 ${pct(p.type.upperShare)}, 글꼴 ${p.type.fontCount}종`,
    p.spacing.padToBody > 0 ? `- 여백: 구역 위아래 여백이 본문 글자 크기의 약 ${p.spacing.padToBody}배` : '- 여백: 구역에 따로 준 위아래 여백 없음(한 화면형이거나 안쪽 상자에 여백)',
    `- 색 비율: ${p.color.dark ? '어두운' : '밝은'} 바탕, 강조색 ${pct(p.color.accentShare)}, 눈에 띄는 색 ${p.color.paletteSize}개, 그림이 차지하는 면적 ${pct(p.color.imageShare)}`,
    `- 밀도: 한 화면에 글자 약 ${p.density.charsPerScreen}자`,
  ];
  const d = p.imageDesign;
  if (d) {
    const bits = [];
    if (d.count <= 1) bits.push('사진을 거의 쓰지 않음');
    else {
      bits.push(`사진 ${d.count}장 중 일러스트 ${pct(d.illus)}`);
      const shape = [d.circle >= 0.1 && `원형 ${pct(d.circle)}`, d.rounded >= 0.1 && `둥근 모서리 ${pct(d.rounded)}`, d.shaped > 0 && `도형으로 자름 ${pct(d.shaped)}`].filter(Boolean);
      bits.push(shape.length ? `모양: ${shape.join(', ')}` : '모양: 모두 직각');
      if (d.overlapPairs) bits.push(`사진끼리 겹친 곳 ${d.overlapPairs}군데`);
      if (d.rotated) bits.push(`기울인 사진 ${pct(d.rotated)}`);
      if (d.textOn) bits.push(`글자를 얹은 사진 ${pct(d.textOn)}`);
      if (d.overlay) bits.push(`색을 덮은 사진 ${pct(d.overlay)}`);
      if (d.gray) bits.push(`흑백 ${pct(d.gray)}`);
      if (d.tinted) bits.push(`한 색조 ${pct(d.tinted)}`);
      if (d.cutout) bits.push(`배경 없는 누끼 ${pct(d.cutout)}`);
      if (d.shadow) bits.push(`그림자·액자 ${pct(d.shadow)}`);
      bits.push(`비율 세로 ${pct(d.portrait)}·정사각 ${pct(d.square)}·가로 ${pct(d.landscape)}, 가장 큰 사진이 보통 사진의 ${d.sizeContrast}배`);
    }
    lines.push(`- 사진 처리: ${bits.join(' / ')}`);
    if (d.tags?.length) lines.push(`- 사진 특징: ${d.tags.map((t) => IMAGE_TAGS[t] || t).join(', ')}`);
  }
  if (m) lines.push(`- 모바일: 최대 ${m.maxColumns}단, 메뉴는 ${m.menu === 'hamburger' ? '접는 메뉴' : '링크 나열'}, 길이 ${m.lengthScreens}화면`);
  if (card.tags?.length) lines.push(`- 느낌: ${card.tags.join(', ')}`);
  lines.push('이 뼈대는 출발점 후보다. 배치와 비율에서 출발하되 의뢰에 맞지 않는 구역은 빼고, 원본의 글·그림·색·로고는 쓰지 않는다.');
  return lines.join('\n');
}
