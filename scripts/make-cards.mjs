// 고른 목록 → 뼈대 카드 (AI 0). library/skeletons/<id>.json
// 사용: node scripts/make-cards.mjs selection.json
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { CARD_DIR, measurementToCard } from '../src/skeleton.mjs';

const ROOT = resolve(import.meta.dirname, '..');
const file = process.argv[2];
if (!file) { console.error('사용: node scripts/make-cards.mjs selection.json'); process.exit(1); }
const sel = JSON.parse(readFileSync(file, 'utf8'));
const tags = existsSync(join(ROOT, 'data/tags.json')) ? JSON.parse(readFileSync(join(ROOT, 'data/tags.json'), 'utf8')) : {};
mkdirSync(CARD_DIR, { recursive: true });
let ok = 0; const missing = [], noLicense = [];
for (const id of sel.ids) {
  const p = join(ROOT, 'data/measurements', `${id}.json`);
  if (!existsSync(p)) { missing.push(id); continue; }
  const m = JSON.parse(readFileSync(p, 'utf8'));
  const card = measurementToCard(m, { tags: tags[id] || [], chosenBy: sel.chosenBy || null });
  if (!card.source.license || !card.source.attribution) { noLicense.push(id); continue; } // 출처 없는 카드는 만들지 않는다
  writeFileSync(join(CARD_DIR, `${id}.json`), JSON.stringify(card, null, 1));
  ok++;
}
console.log(`카드 ${ok}개 만듦`, missing.length ? `측정 없음: ${missing.join(', ')}` : '', noLicense.length ? `출처 빠짐(제외): ${noLicense.join(', ')}` : '');
