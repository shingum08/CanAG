// 후보 전체 재기 (AI 0). 결과: data/measurements/<id>.json (숫자만), 캡처: workspace/captures/
// 사용: node scripts/measure-all.mjs [--source html5up] [--limit 10] [--force] [--jobs 3]
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { openBrowser } from '../src/browser.mjs';
import { measureUrl } from '../src/measure.mjs';
import { titleWarnings } from './validate-rules.mjs';

const ROOT = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i < 0 ? d : args[i + 1]; };
const force = args.includes('--force');
const jobs = +opt('jobs', 3);
const limit = +opt('limit', 0);
const only = opt('source', null);
const ids = opt('ids', null)?.split(',');

const MDIR = join(ROOT, 'data/measurements');
const CAP = join(ROOT, 'workspace/captures');
const FAIL = join(ROOT, 'data/failures.jsonl');
mkdirSync(MDIR, { recursive: true });

let list = JSON.parse(readFileSync(join(ROOT, 'data/candidates.json'), 'utf8'));
if (only) list = list.filter((c) => c.source === only);
if (ids) list = list.filter((c) => ids.includes(c.id));
list = list.filter((c) => force || !existsSync(join(MDIR, `${c.id}.json`)));
if (limit) list = list.slice(0, limit);
console.log(`잴 것: ${list.length}개 (동시 ${jobs})`);

const toUrl = (c) => (c.url.startsWith('./') ? pathToFileURL(join(ROOT, c.url)).href : c.url);
const browser = await openBrowser();
let done = 0, failed = 0;
const queue = [...list];
async function worker() {
  while (queue.length) {
    const c = queue.shift();
    const t0 = Date.now();
    try {
      const m = await measureUrl(toUrl(c), { browser, captureDir: CAP, id: c.id });
      const bad = [];
      if ((m.pc.type.chars || 0) < 40) bad.push('글자가 거의 없음(빈 화면?)');
      if (m.pc.sections.length < 1) bad.push('구역 없음');
      if (m.placeholder) bad.push('미리보기 없음 안내 화면');
      if (!/404 Page by|404 template/i.test(m.title || '')) bad.push(...titleWarnings(m.title));
      const rec = { id: c.id, source: c.source, name: c.name, kind: c.kind, page: c.page, license: c.license, attribution: c.attribution, ...m, url: c.url, warnings: bad };
      writeFileSync(join(MDIR, `${c.id}.json`), JSON.stringify(rec, null, 1));
      done++;
      console.log(`✓ ${c.id} ${((Date.now() - t0) / 1000).toFixed(1)}s ${m.pc.sequence.join('>')}${bad.length ? ' ⚠ ' + bad.join(',') : ''}`);
    } catch (e) {
      failed++;
      appendFileSync(FAIL, JSON.stringify({ id: c.id, url: c.url, error: String(e.message).slice(0, 300), at: new Date().toISOString() }) + '\n');
      console.log(`✗ ${c.id} ${String(e.message).split('\n')[0]}`);
    }
  }
}
await Promise.all(Array.from({ length: jobs }, worker));
await browser.close();
console.log(`끝: 성공 ${done}, 실패 ${failed}`);
