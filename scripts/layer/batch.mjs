// 그려진 HTML 여러 장 → 레이어 문서 + 다시 그린 PNG (12/19)
//   node scripts/layer/batch.mjs pt            # workspace/pt/cNN/<덱>/NN-type.html 534장
//   node scripts/layer/batch.mjs synth         # PT 합성 · 랜덤 합성 workspace/pt/synth*/<덱>/NN-type.html (12/22)
//   node scripts/layer/batch.mjs street        # 핀1 포스터 workspace/street/nc/out/*.html
// 결과: workspace/layer/<set>/<…>.json · .png, 목록 workspace/layer/<set>/index.json
import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright-core';
import { fromHtmlFile, renderDoc } from '../../src/layer/doc.mjs';
import { serve } from '../masters/lib.mjs';
const ROOT = path.resolve(import.meta.dirname, '../..');
const set = process.argv[2] || 'pt';
const SETS = {
  pt: () => fs.globSync('workspace/pt/c*/*/*.html', { cwd: ROOT }).sort().map((f) => ({ f, vp: { width: 1920, height: 1080 }, src: { kind: 'pt', concept: f.split('/')[2], deck: f.split('/')[3], page: path.basename(f, '.html') } })),
  synth: () => fs.globSync('workspace/pt/synth*/*/*.html', { cwd: ROOT }).sort().map((f) => ({ f, vp: { width: 1920, height: 1080 }, src: { kind: 'pt-synth', set: f.split('/')[2], deck: f.split('/')[3], page: path.basename(f, '.html') } })),
  street: () => fs.globSync('workspace/street/nc/out/*.html', { cwd: ROOT }).sort().map((f) => ({ f, vp: { width: 1080, height: 1620 }, src: { kind: 'pin1-poster', page: path.basename(f, '.html') } })),
};
const only = (process.argv[3] || '').split(',').filter(Boolean); // 콘셉트만 골라 레이어화: node scripts/layer/batch.mjs pt c20,c21
const items = SETS[set]().filter((it) => !only.length || only.includes(it.src.concept)); const OUT = path.join(ROOT, 'workspace/layer', set); const index = [];
const srv = set === 'street' ? await serve() : null;
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome' });
for (const [i, it] of items.entries()) {
  const rel = it.f.replace(/^workspace\/(pt|street\/nc\/out)\//, '').replace(/\.html$/, '');
  const out = path.join(OUT, rel); fs.mkdirSync(path.dirname(out), { recursive: true });
  try {
    const doc = srv ? await fromHtmlFile(b, '/' + it.f, it.vp, it.src, { base: srv.base, root: ROOT }) : await fromHtmlFile(b, path.join(ROOT, it.f), it.vp, it.src);
    fs.writeFileSync(out + '.json', JSON.stringify(doc));
    await renderDoc(b, doc, out + '.png');
    index.push({ id: rel, orig: it.f.replace(/\.html$/, '.png'), doc: path.relative(ROOT, out + '.json'), re: path.relative(ROOT, out + '.png'), layers: doc.layers.length, colors: Object.keys(doc.tokens.color).length, fonts: Object.keys(doc.tokens.font).length });
  } catch (e) { index.push({ id: rel, error: String(e).slice(0, 200) }); }
  if (i % 50 === 0) console.log(i, '/', items.length, rel);
}
await b.close(); if (srv) srv.srv.close();
const idxPath = path.join(OUT, 'index.json'); const prev = only.length && fs.existsSync(idxPath) ? JSON.parse(fs.readFileSync(idxPath)).filter((x) => !index.some((y) => y.id === x.id)) : [];
fs.writeFileSync(idxPath, JSON.stringify([...prev, ...index], null, 1));
console.log('done', index.length, 'errors', index.filter((x) => x.error).length);
