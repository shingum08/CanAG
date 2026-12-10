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
const ORDER = ['classic', 'neon', 'cyberpunk', 'hiphop', 'graffiti', 'y2k', 'brutal', 'acid', 'vapor', 'pixel'];
const moods = loadMoods().sort((a, b) => ORDER.indexOf(a.category || 'classic') - ORDER.indexOf(b.category || 'classic') || a.id.localeCompare(b.id));
const artIds = moods.filter((m) => m.from === 'museum').map((m) => m.id);
const CATS = JSON.parse(readFileSync(join(ROOT, 'data/moods/styles.json'), 'utf8')).categories.map((c) => ({ id: c.id, name: c.name }));
const rows = moods.map((m, i) => ({
  id: m.id, no: i + 1, name: m.name, q: m.palette.query, tone: m.palette.tone,
  bg: m.palette.bg, ink: m.palette.ink, accent: m.palette.accent, support: m.palette.support,
  display: m.fonts.display.family, dcat: m.fonts.display.category, dw: m.fonts.display.weight,
  bodyName: m.fonts.body.family, body: m.fonts.body.family, korean: m.fonts.korean.family, kg: m.fonts.korean.group,
  tags: m.image.tags, corners: m.shape.corners, rules: m.shape.rules,
  fxNames: (m.effects || []).map((e) => (e.desc || '').split(' — ')[0]).join(', '),
  cat: m.category || 'classic', catName: m.categoryName || '클래식·빈티지', fx: (m.effects || []).map((e) => e.id), third: m.palette.third || null,
  // 현대 카드는 사진 처리를 보여 주려고 미술관 작품 사진 하나를 빌려 쓴다(견본용)
  artRef: m.from === 'rule' ? artIds[(i * 7) % artIds.length] : m.from === 'museum' ? m.id : null,
  from: m.from, vivid: m.palette.meanSat >= 0.35, cols: m.palette.colors.map((c) => c.hex), noImage: m.from === 'wada',
  credit: m.palette.source.credit, url: /^https:\/\//.test(m.palette.source.url) ? m.palette.source.url : '',
}));
const CH = 40;
const chunkOf = new Map();
for (let i = 0; i < artIds.length; i += CH) {
  const obj = {};
  for (const id of artIds.slice(i, i + CH)) {
    chunkOf.set(id, i / CH);
    const f = join(ART, `${id.replace(/^mood-/, '')}.jpg`);
    if (existsSync(f)) obj[id] = readFileSync(f).toString('base64');
  }
  writeFileSync(join(OUT, 'art', `a${String(i / CH).padStart(2, '0')}.json`), JSON.stringify(obj));
}
for (const r of rows) if (r.artRef) r.c = chunkOf.get(r.artRef);
writeFileSync(join(OUT, 'cats.json'), JSON.stringify(CATS));
writeFileSync(join(OUT, 'data.json'), '[\n' + rows.map((r) => JSON.stringify(r)).join(',\n') + '\n]\n');
writeFileSync(join(OUT, 'tags.json'), JSON.stringify(IMAGE_TAGS));
copyFileSync(join(ROOT, 'scripts/moods/mood-gallery.html'), join(OUT, 'index.html'));
console.log(`분위기 고르기 화면 데이터 ${rows.length}장, 그림 묶음 ${Math.ceil(artIds.length / CH)}개`, rows.reduce((m, r) => ((m[r.catName] = (m[r.catName] || 0) + 1), m), {}));
