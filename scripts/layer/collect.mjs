// 레이어 문서를 창고(data/layers/)로 모으기 + 목록 · 숫자(12/19). 경로는 @root로 바꿔 저장.
//   node scripts/layer/collect.mjs
import fs from 'node:fs'; import path from 'node:path';
import { portable } from '../../src/layer/doc.mjs';
const ROOT = path.resolve(import.meta.dirname, '../..'); const OUT = path.join(ROOT, 'data/layers');
fs.rmSync(OUT, { recursive: true, force: true }); const summary = { made: '2026-12-19', sets: {} };
for (const set of ['pt', 'street']) {
  const idx = JSON.parse(fs.readFileSync(path.join(ROOT, 'workspace/layer', set, 'index.json')));
  const rows = [];
  for (const x of idx) {
    if (!x.doc) continue;
    const doc = portable(JSON.parse(fs.readFileSync(path.join(ROOT, x.doc))));
    const f = path.join(OUT, set, x.id + '.json'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(doc));
    rows.push({ id: x.id, layers: doc.layers.length, text: doc.layers.filter((l) => l.type === 'text').length, colors: Object.keys(doc.tokens.color).length, fonts: Object.keys(doc.tokens.font).length, diff: x.diff, ssim: x.ssim });
  }
  summary.sets[set] = { count: rows.length, level: 'full', rows };
}
const li = JSON.parse(fs.readFileSync(path.join(ROOT, 'workspace/layer/lettering/index.json')));
const rows = [];
for (const x of li) {
  if (x.error) { rows.push({ id: x.id, error: x.error }); continue; }
  const doc = portable(JSON.parse(fs.readFileSync(path.join(ROOT, 'workspace/layer/lettering', x.id, 'doc.json'))));
  const f = path.join(OUT, 'lettering', x.id + '.json'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(doc, null, 1));
  rows.push({ id: x.id, name: x.name, level: doc.level, texts: x.texts, diff: x.diff, ssim: x.ssim });
}
summary.sets.lettering = { count: rows.filter((r) => !r.error).length, rows, note: '판 · 오린 글 그림은 workspace/layer/lettering/<tid>/ (scripts/layer/lettering.py로 다시 만듦)' };
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(summary, null, 1));
for (const [k, v] of Object.entries(summary.sets)) console.log(k, v.count);
