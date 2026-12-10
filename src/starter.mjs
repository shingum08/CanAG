// 컨셉 카드 단계에 넣을 출발점 묶음을 한 번에 만든다 (0.7.0).
//   import { starterPrompt } from 'canag/src/starter.mjs'
//   const { text, skeletons, moods, credits } = starterPrompt({ brief, kind: 'poster', n: 3, seed })
// kind: 'home'|'blog'|'docs'|'app' (웹페이지 뼈대) 또는 'poster'|'sns'|'flyer'|'banner' (한 장 구성 카드)
import { pickSkeletons, skeletonToPrompt } from './skeleton.mjs';
import { pickMoods, moodToPrompt } from './mood.mjs';
import { creditLines } from './credits.mjs';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const CRAFT = join(resolve(import.meta.dirname, '..'), 'data/craft-rules.json');
// 디자인 기본기 점검표 (1차 실험에서 이긴 캔바 시안을 분석한 원칙, data/craft-rules.json)
export function craftChecklist(kind = 'home') {
  if (!existsSync(CRAFT)) return '';
  const c = JSON.parse(readFileSync(CRAFT, 'utf8'));
  const k = c.byKind[kind] || c.byKind[kind === 'flyer' || kind === 'banner' ? 'poster' : 'home'] || [];
  return ['## 기본기 점검표 (어느 출발점을 쓰든 지킨다)', ...c.rules.map((r) => `- ${r.text}`), ...(k.length ? [`- ${kind}일 때: ${k.join(' / ')}`] : [])].join('\n');
}

export function starterPrompt({ brief = '', kind = 'home', n = 3, seed, category } = {}) {
  const skeletons = pickSkeletons({ kind, n, seed, brief });
  const moods = pickMoods({ n, seed, brief, category });
  const L = 'ABCDEFGH';
  const pairs = skeletons.map((s, i) => `### 출발점 ${L[i]}\n${skeletonToPrompt(s, L[i])}\n\n${moodToPrompt(moods[i], L[i])}`);
  const text = [
    `아래는 서로 다른 출발점 후보 ${n}쌍이다 (구조 카드 + 분위기 카드).`,
    '- 의뢰에 어울리는 쌍을 쓰고, 어울리지 않는 쌍이나 요소는 버린다. 두 쌍의 좋은 점을 섞어도 된다.',
    '- 카드는 지시가 아니라 출발점이다. 의뢰의 내용·분위기·읽기 쉬움이 카드보다 먼저다.',
    '- 시안끼리는 서로 확실히 다르게 만든다 (배치·색·글꼴 중 둘 이상이 다르게).',
    '',
    ...pairs,
    '',
    craftChecklist(kind),
  ].join('\n');
  return { text, skeletons, moods, credits: creditLines({ skeletons, moods }) };
}
