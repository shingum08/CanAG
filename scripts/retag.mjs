// 사진 처리 다시 판정 (AI 0, 페이지를 다시 열지 않음). 저장된 사진별 원시 숫자로 꼬리표와 거리 벡터를 다시 계산한다.
// 판정 기준(src/measure.mjs 의 classifyItem·deriveImageDesign)을 바꾼 뒤 실행: node scripts/retag.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { deriveImageDesign, featureVector } from '../src/measure.mjs';

const ROOT = resolve(import.meta.dirname, '..');
const MDIR = join(ROOT, 'data/measurements');
let n = 0, old = 0;
for (const f of readdirSync(MDIR).filter((x) => x.endsWith('.json'))) {
  const p = join(MDIR, f);
  const m = JSON.parse(readFileSync(p, 'utf8'));
  const d = m.pc?.imageDesign;
  if (!d?.items || d.items.some((i) => i.uniq != null && i.edgeTot == null)) { old++; continue; } // 옛 형식은 다시 재야 함
  m.pc.imageDesign = deriveImageDesign(d.items, d.overlapPairs || 0);
  m.vector = featureVector(m);
  writeFileSync(p, JSON.stringify(m, null, 1));
  n++;
}
console.log(`다시 판정 ${n}개, 옛 형식(다시 재야 함) ${old}개`);
