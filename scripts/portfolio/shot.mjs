// workspace/portfolio/html/*.html → workspace/portfolio/png/*.png (1440×960)
//   node scripts/portfolio/shot.mjs [이름 앞부분...]
import { chromium } from 'playwright-core';
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '../..');
const dir = path.join(ROOT, 'workspace/portfolio/html'), out = path.join(ROOT, 'workspace/portfolio/png'); fs.mkdirSync(out, { recursive: true });
const want = process.argv.slice(2);
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.html') && (!want.length || want.some((w) => f.startsWith(w)))).sort();
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
const p = await b.newPage({ viewport: { width: 1440, height: 960 } });
for (const f of files) {
  await p.goto('file://' + path.join(dir, f), { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(120);
  await p.screenshot({ path: path.join(out, f.replace('.html', '.png')) }); console.log('찍음', f);
}
await b.close();
