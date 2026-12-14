// 9차: 여러 번 돌린 결과(all.json)를 합쳐 주제마다 2장(서로 다른 틀, 이름으로 고른 틀 우선, 한 틀은 4번까지)을 고른다.
//   node scripts/templates/merge9.mjs --runs workspace/tplgen-v9,workspace/tplgen-v9b --out workspace/tplgen-v9all [--short]
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '../..');
const a = Object.fromEntries(process.argv.slice(2).reduce((m, v, i, arr) => (v.startsWith('--') && m.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]), m), []));
const themes = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/templates/themes100.json'), 'utf8')).themes;
const named = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/templates/refs-k-topics.json'), 'utf8')).refs;
const REF = {}; const SETN = { genspark: '레퍼런스 1차', 'set-B': 'B안', 'set-C': 'C안', 'set-H': '핸드오프', 'set-K': '컨셉 60종' };
for (const s of Object.keys(SETN)) for (const x of JSON.parse(fs.readFileSync(path.join(ROOT, 'workspace/refs', s, 'all.json'), 'utf8'))) REF[s === 'genspark' ? 'A-' + x.id : x.id] = { set: s, size: x.size, fonts: x.fonts || '' };
const CON = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/templates/concepts100.json'), 'utf8')).themes; const TN = Object.fromEntries(themes.map((t) => [t.id, t.ko]));
const mk = (c) => { const R = REF[c.ref]; return { id: c.id, theme: c.theme, themeName: TN[c.theme], comp: c.ref, compName: `틀 ${c.ref} 변형`, concept: CON[c.theme]?.key, transforms: c.log.filter((x) => /^(도형|레터링|장식|뒤집기|필기체)/.test(x)), size: R.size, ref: c.ref, refSet: R.set, log: c.log, qa: c.qa, category: SETN[R.set], fonts: { display: { family: R.fonts.split(',')[0]?.trim() || '' }, korean: { family: R.fonts.split(',')[1]?.trim() || '' } } }; };
const cands = [];
for (const run of a.runs.split(',')) {
  const dir = path.resolve(ROOT, run); const bad = fs.existsSync(path.join(dir, 'recheck.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'recheck.json'), 'utf8')) : {};
  const man = fs.existsSync(path.join(dir, 'manifest.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8')) : { items: [] };
  const full = Object.fromEntries(man.items.map((x) => [x.id, x]));
  for (const c of JSON.parse(fs.readFileSync(path.join(dir, 'all.json'), 'utf8'))) if (c.qa.pass && !bad[c.id]) cands.push({ ...c, dir, item: full[c.id] || mk(c) });
}
const kept = []; const use = {}; const short = [];
for (const t of themes) {
  const q = cands.filter((c) => c.theme === t.id).sort((p, q2) => (named[q2.ref] ? 1 : 0) - (named[p.ref] ? 1 : 0) || p.qa.warns - q2.qa.warns);
  const got = [];
  for (const c of q) { if (got.length >= 2) break; if (got.some((x) => x.ref === c.ref) || (use[c.ref] || 0) >= 4) continue; got.push(c); use[c.ref] = (use[c.ref] || 0) + 1; }
  if (got.length < 2) short.push(t.id);
  kept.push(...got);
}
if (a.short) { console.log(short.join(',')); process.exit(0); }
const OUT = path.resolve(ROOT, a.out); for (const d of ['html', 'png']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const items = [];
for (const c of kept) {
  if (!c.item) { console.warn('manifest에 없음', c.id); continue; }
  for (const [d, ext] of [['html', 'html'], ['png', 'png']]) fs.copyFileSync(path.join(c.dir, d, `${c.id}.${ext}`), path.join(OUT, d, `${c.id}.${ext}`));
  items.push(c.item);
}
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify({ version: a.version ? +a.version : 9, made: new Date().toISOString(), note: '주제 100가지 × 2장. 주제에 맞는 틀만 골라 변형(도형·레터링·뒤집기·장식)', runs: a.runs, candidates: cands.length, items }, null, 1));
console.log('고름', items.length, '모자란 주제', short.length, short.join(' '));
