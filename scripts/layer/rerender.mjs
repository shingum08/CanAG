// 이미 만든 레이어 문서를 다시 그리기만(렌더러를 고친 뒤). node scripts/layer/rerender.mjs pt
import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright-core';
import { renderDoc } from '../../src/layer/doc.mjs';
const ROOT = path.resolve(import.meta.dirname, '../..'); const set = process.argv[2] || 'pt';
const idx = JSON.parse(fs.readFileSync(path.join(ROOT, 'workspace/layer', set, 'index.json')));
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome' });
for (const x of idx) if (x.doc) await renderDoc(b, JSON.parse(fs.readFileSync(path.join(ROOT, x.doc))), path.join(ROOT, x.re));
await b.close(); console.log('rerendered', idx.length);
