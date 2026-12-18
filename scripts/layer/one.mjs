// 시험: HTML 한 장 → 레이어 문서 → 다시 그리기. node scripts/layer/one.mjs <html> <w> <h> <out-dir>
import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright-core';
import { fromHtmlFile, renderDoc } from '../../src/layer/doc.mjs';
const [file, w, h, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome' });
const doc = await fromHtmlFile(b, path.resolve(file), { width: +w, height: +h }, { file });
fs.writeFileSync(path.join(out, 'doc.json'), JSON.stringify(doc, null, 1));
await renderDoc(b, doc, path.join(out, 're.png'));
await b.close(); console.log('layers', doc.layers.length, 'colors', Object.keys(doc.tokens.color).length, 'fonts', Object.keys(doc.tokens.font).length);
