// 비교 실험: HTML 시안을 PNG로 찍기. 사용: node scripts/bench-render.mjs <designs 폴더> <출력 폴더>
import { mkdirSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { openBrowser } from '../src/browser.mjs';
const [src, out] = process.argv.slice(2).map((p) => resolve(p));
const SIZE = { poster: [1080, 1620], sns: [1080, 1080], web: [1440, 810] };
const b = await openBrowser();
for (const arm of readdirSync(src)) {
  mkdirSync(join(out, arm), { recursive: true });
  for (const f of readdirSync(join(src, arm)).filter((x) => x.endsWith('.html'))) {
    const [w, h] = SIZE[f.split('-')[0]];
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto(pathToFileURL(join(src, arm, f)).href, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(400);
    await p.screenshot({ path: join(out, arm, f.replace('.html', '.png')) });
    await p.close();
  }
}
await b.close();
console.log('완료');
