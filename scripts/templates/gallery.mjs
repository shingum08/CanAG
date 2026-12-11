// 생성한 템플릿 고르기 화면 만들기: workspace/tplgen/manifest.json → workspace/tplgen/site/{index.html,data.json,img/*.jpg}
//   node scripts/templates/gallery.mjs [--out workspace/tplgen]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '../..');
const OUT = path.resolve(ROOT, process.argv[process.argv.indexOf('--out') + 1] && process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : 'workspace/tplgen');
const man = JSON.parse(fs.readFileSync(path.join(OUT, 'manifest.json'), 'utf8'));
const themes = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/templates/themes.json'), 'utf8')).themes.map((t) => [t.id, t]));
const site = path.join(OUT, 'site'); fs.mkdirSync(path.join(site, 'img'), { recursive: true });
const py = `
import sys
from PIL import Image
for src,dst in zip(sys.argv[1::2],sys.argv[2::2]):
    im=Image.open(src).convert('RGB'); im.thumbnail((640,960)); im.save(dst,quality=80)
`;
const args = man.items.flatMap((it) => [path.join(OUT, 'png', it.id + '.png'), path.join(site, 'img', it.id + '.jpg')]);
const res = spawnSync('python3', ['-c', py, ...args], { encoding: 'utf8' });
if (res.status) throw new Error(res.stderr);
const items = man.items.map((it) => ({
  id: it.id, size: it.size, theme: it.theme, themeName: themes[it.theme]?.brief.split(',')[0] || it.theme, comp: it.comp, compName: it.compName,
  mood: it.mood, moodName: it.moodName, category: it.category, fonts: `${it.fonts.display.family} / ${it.fonts.korean.family}`,
}));
fs.writeFileSync(path.join(site, 'data.json'), JSON.stringify({ at: man.at, items }));
fs.copyFileSync(path.join(ROOT, 'scripts/templates/gallery.html'), path.join(site, 'index.html'));
console.log('고르기 화면', items.length, '장 →', site);
