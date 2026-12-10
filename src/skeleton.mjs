// 뼈대 카드 만들기·고르기·글로 풀기. 다른 프로그램(TEAMAG 등)은 이 파일만 불러 쓰면 된다.
//   import { pickSkeletons, skeletonToPrompt } from 'canag/src/skeleton.mjs'
// 카드에는 숫자로 된 구조와 출처만 담는다. 원본의 글·그림·색 값(hex)·로고는 담지 않는다.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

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

// 종류가 맞는 뼈대 n장. 서로 다른 출처·서로 먼 것이 먼저 뽑히게 한다.
export function pickSkeletons({ kind = 'home', n = 3, seed, cards = loadCards() } = {}) {
  const r = rng(seed);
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
  if (m) lines.push(`- 모바일: 최대 ${m.maxColumns}단, 메뉴는 ${m.menu === 'hamburger' ? '접는 메뉴' : '링크 나열'}, 길이 ${m.lengthScreens}화면`);
  if (card.tags?.length) lines.push(`- 느낌: ${card.tags.join(', ')}`);
  lines.push('이 뼈대의 배치와 비율에서 출발하되, 원본의 글·그림·색·로고는 쓰지 않는다.');
  return lines.join('\n');
}
