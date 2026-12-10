// 대표님 고르기 화면(온라인용) 데이터 만들기 (AI 0). 결과: workspace/gallery/data.json
// 화면(index.html)은 scripts/gallery.html 을 그대로 복사한다. 작은 캡처는 scripts/thumbs.py
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ROLE_KO } from '../src/skeleton.mjs';
import { IMAGE_TAGS } from '../src/labels.mjs';

const ROOT = resolve(import.meta.dirname, '..');
const MDIR = join(ROOT, 'data/measurements');
const OUT = join(ROOT, 'workspace/gallery');
mkdirSync(OUT, { recursive: true });
const dd = existsSync(join(ROOT, 'data/dedupe.json')) ? JSON.parse(readFileSync(join(ROOT, 'data/dedupe.json'), 'utf8')) : null;
const kept = new Set(dd?.kept || []);
const dupOf = {};
for (const g of dd?.groups || []) for (const d of g.drop) dupOf[d.id] = g.keep;
const SITE = { html5up: 'HTML5 UP', startbootstrap: 'Start Bootstrap', htmldesign: 'html.design', bootstrap: 'Bootstrap 예제', untree: 'Untree', freehtml5: 'FreeHTML5', hugo: 'Hugo 테마', github: 'GitHub' };

const rows = [];
for (const f of readdirSync(MDIR).filter((x) => x.endsWith('.json'))) {
  const m = JSON.parse(readFileSync(join(MDIR, f), 'utf8'));
  if ((m.warnings || []).length) continue;
  if (!existsSync(join(OUT, 'thumbs', `${m.id}.jpg`))) continue;
  const p = m.pc;
  rows.push({
    id: m.id, site: SITE[m.source] || m.source, name: m.name, kind: m.kind || 'home', lic: m.license,
    page: /^https:\/\//.test(m.page || '') ? m.page : null, demo: /^https:\/\//.test(m.url || '') ? m.url : null,
    seq: p.sequence.map((r) => ROLE_KO[r] || r).join(' › '), len: p.lengthScreens, ratio: p.type.ratio,
    dark: p.color.dark, img: Math.round(p.color.imageShare * 100), cols: p.columns.max,
    rep: dd ? kept.has(m.id) : true, dup: dupOf[m.id] || null,
    tags: p.imageDesign?.tags || [], nimg: p.imageDesign?.count ?? null,
  });
}
rows.sort((a, b) => a.site.localeCompare(b.site) || a.name.localeCompare(b.name));
// 사진 처리 드문 정도: 꼬리표마다 -log(전체 중 비율)을 더한다 ('사진 거의 없음'은 0점). 예쁜지가 아니라 흔하지 않은지를 뜻한다.
const freq = {};
for (const r of rows) for (const t of r.tags) freq[t] = (freq[t] || 0) + 1;
for (const r of rows) r.rare = +r.tags.filter((t) => t !== 'none').reduce((s, t) => s + Math.log(rows.length / freq[t]), 0).toFixed(2);
const tagNames = Object.fromEntries(Object.entries(IMAGE_TAGS).map(([k, v]) => [k, { name: v, count: freq[k] || 0 }]));
writeFileSync(join(OUT, 'tags.json'), JSON.stringify(tagNames));
// 작은 캡처를 40장씩 묶음 파일로 (파일 수를 줄이려고). 화면이 스크롤할 때 필요한 묶음만 받는다.
const CH = 40;
rmSync(join(OUT, 'chunks'), { recursive: true, force: true });
mkdirSync(join(OUT, 'chunks'), { recursive: true });
for (let i = 0; i < rows.length; i += CH) {
  const part = rows.slice(i, i + CH);
  const obj = {};
  part.forEach((r) => { r.c = i / CH; obj[r.id] = readFileSync(join(OUT, 'thumbs', `${r.id}.jpg`)).toString('base64'); });
  writeFileSync(join(OUT, 'chunks', `c${String(i / CH).padStart(2, '0')}.json`), JSON.stringify(obj));
}
writeFileSync(join(OUT, 'data.json'), '[\n' + rows.map((r) => JSON.stringify(r)).join(',\n') + '\n]\n');
copyFileSync(join(ROOT, 'scripts/gallery.html'), join(OUT, 'index.html'));
const by = rows.reduce((m, r) => ((m[r.site] = (m[r.site] || 0) + 1), m), {});
console.log(`고르기 화면 데이터 ${rows.length}개`, by);
