// PT 합성기 1차 시험(12/22): 원본에 없던 (판 × 도형) 짝 6개 × 새 주제 6개. 색 · 글꼴은 주제에서.
//   node scripts/pt/synth-run.mjs [h1]
// 결과: workspace/pt/synth/<id>/NN-type.png, 짝 기록 data/pt/synth-recipes.json(커밋)
import fs from 'fs';
import { renderWith } from './ptkit.mjs';
import { pageHtml, ORIGINAL, FRAMES, SHAPES } from './synth.mjs';
import { TOPICS as R } from './synth-topics.mjs';
const only = process.argv[2];
const rec = [];
for (const r of R) {
  if (ORIGINAL.includes(`${r.frame}|${r.shape}`)) { console.log(r.id, '원본과 같은 짝 → 건너뜀'); continue; }
  rec.push({ id: r.id, frame: r.frame, frameFrom: FRAMES[r.frame].from, shape: r.shape, shapeFrom: SHAPES[r.shape].from, topic: r.topic, why: r.why, theme: r.t });
  if (only && only !== r.id) continue;
  const t = { bgOut: r.t.bgOut || '#eef1f4', paper: r.t.paper || '#ffffff', tab: r.t.tab || r.t.soft, ...r.t };
  const out = await renderWith((p) => pageHtml(t, r.frame, r.shape, p), r.pages(r.photos), `/home/claude/canag/workspace/pt/synth/${r.id}`);
  console.log(r.id, `${r.frame}(${FRAMES[r.frame].from}) × ${r.shape}(${SHAPES[r.shape].from})`, out.length, '넘침', out.filter((x) => x.over).map((x) => x.png.split('/').pop()).join(' ') || '없음');
}
if (!only) fs.writeFileSync('/home/claude/canag/data/pt/synth-recipes.json', JSON.stringify({ note: 'PT 합성기 짝 기록(12/22). 원본에 없던 판 × 도형 + 주제에서 고른 색 · 글꼴.', original_pairs: ORIGINAL, recipes: rec }, null, 1));
