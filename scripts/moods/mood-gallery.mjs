// 분위기 고르기 화면 데이터 (AI 0). 결과: workspace/moodgallery/ (index.html, data.json, tags.json, art/aNN.json)
// 사용: node scripts/moods/mood-gallery.mjs
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { loadMoods } from '../../src/mood.mjs';
import { IMAGE_TAGS } from '../../src/labels.mjs';

const ROOT = resolve(import.meta.dirname, '../..');
const OUT = join(ROOT, 'workspace/moodgallery');
const ART = join(ROOT, 'workspace/moods/art');
rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'art'), { recursive: true });
const moods = loadMoods().sort((a, b) => a.id.localeCompare(b.id));
const rows = moods.map((m, i) => ({
  id: m.id, no: i + 1, name: m.name, q: m.palette.query, tone: m.palette.tone,
  bg: m.palette.bg, ink: m.palette.ink, accent: m.palette.accent, support: m.palette.support,
  display: m.fonts.display.family, dcat: m.fonts.display.category, dw: m.fonts.display.weight,
  bodyName: m.fonts.body.family, body: m.fonts.body.family, korean: m.fonts.korean.family, kg: m.fonts.korean.group,
  tags: m.image.tags, corners: m.shape.corners, rules: m.shape.rules,
  from: m.from, vivid: m.palette.meanSat >= 0.35, cols: m.palette.colors.map((c) => c.hex), noImage: !!m.noImage,
  credit: m.palette.source.credit, url: /^https:\/\//.test(m.palette.source.url) ? m.palette.source.url : '',
}));
const CH = 40;
for (let i = 0; i < rows.length; i += CH) {
  const obj = {};
  for (const r of rows.slice(i, i + CH)) {
    r.c = i / CH;
    const f = join(ART, `${r.id.replace(/^mood-/, '')}.jpg`);
    if (existsSync(f)) obj[r.id] = readFileSync(f).toString('base64');
  }
  writeFileSync(join(OUT, 'art', `a${String(i / CH).padStart(2, '0')}.json`), JSON.stringify(obj));
}
writeFileSync(join(OUT, 'data.json'), '[\n' + rows.map((r) => JSON.stringify(r)).join(',\n') + '\n]\n');
writeFileSync(join(OUT, 'tags.json'), JSON.stringify(IMAGE_TAGS));
copyFileSync(join(ROOT, 'scripts/moods/mood-gallery.html'), join(OUT, 'index.html'));
console.log(`분위기 고르기 화면 데이터 ${rows.length}장, 묶음 ${Math.ceil(rows.length / CH)}개`);
