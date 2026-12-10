// 측정 결과 점검 (AI 0): 봇 확인 화면·없는 페이지·빈 화면을 경고로 표시한다. 경고가 붙은 것은 고르기 화면과 중복 묶기에서 빠진다.
// 사용: node scripts/validate.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { BAD_TITLE, titleWarnings } from './validate-rules.mjs';

const ROOT = resolve(import.meta.dirname, '..');
const MDIR = join(ROOT, 'data/measurements');
let n = 0;
for (const f of readdirSync(MDIR).filter((x) => x.endsWith('.json'))) {
  const p = join(MDIR, f);
  const m = JSON.parse(readFileSync(p, 'utf8'));
  // 템플릿 자체가 '404 페이지' 디자인인 것은 경고 대상이 아니다 (FreeHTML5의 404 페이지 부품 등)
  const own404 = /404 Page by|404 template/i.test(m.title || '');
  const w = new Set((m.warnings || []).filter((x) => !BAD_TITLE.some(([, t]) => t === x)));
  if (!own404) for (const x of titleWarnings(m.title)) w.add(x);
  const next = [...w];
  if (JSON.stringify(next) !== JSON.stringify(m.warnings || [])) { m.warnings = next; writeFileSync(p, JSON.stringify(m, null, 1)); }
  if (next.length) n++;
}
console.log(`경고 붙은 측정: ${n}개`);
