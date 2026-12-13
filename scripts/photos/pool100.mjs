// 주제 100가지 사진 풀: 새 주제마다 Pixabay에서 7장 받아 workspace/templates-pool.json에 더한다 (AI 0).
//   node scripts/photos/pool100.mjs
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
const ROOT = path.resolve(import.meta.dirname, '../..');
const themes = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/templates/themes100.json'), 'utf8')).themes;
const poolF = path.join(ROOT, 'workspace/templates-pool.json'); const pool = JSON.parse(fs.readFileSync(poolF, 'utf8'));
for (const t of themes) {
  if (pool[t.id]?.length >= 4 || !t.pixabay) continue;
  const name = 'tpl-' + t.id; const must = [...new Set(t.pixabay.map((q) => q.split(' ')[0]))].join(',');
  const r = spawnSync('node', ['scripts/photos/search.mjs', '--name', name, '--q', t.pixabay.join(','), '--must', must, '--n', '12', '--sources', 'pixabay', '--min', '900', '--download', '7'], { cwd: ROOT, encoding: 'utf8' });
  const cf = path.join(ROOT, 'workspace/photos', name, 'candidates.json');
  if (!fs.existsSync(cf)) { console.log(t.id, '실패', (r.stderr || '').slice(0, 120)); continue; }
  const c = JSON.parse(fs.readFileSync(cf, 'utf8'));
  pool[t.id] = c.items.filter((x) => x.file).map((x) => ({ file: x.file, source: x.source, page: x.page || x.url, credit: x.credit, license: x.license }));
  console.log(t.id, pool[t.id].length);
  fs.writeFileSync(poolF, JSON.stringify(pool, null, 1));
}
