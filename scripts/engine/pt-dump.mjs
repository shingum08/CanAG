// PT 세트 25개의 덱 데이터(테마 + 쪽마다 넣은 값)를 그림 없이 꺼낸다 (12/23, AI 0).
//   node scripts/engine/pt-dump.mjs → data/engine/pt-decks.json { c01: { themes:{덱:테마}, decks:{덱:[쪽…]} }, … }
// cNN-test.mjs 끝의 '그리기' 줄만 빼고 돌린다. 이 결과로 pt-tag.mjs가 이름표(쓰임새 · 글 자리)를 만든다.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const ROOT = path.resolve(import.meta.dirname, '../..'), PT = path.join(ROOT, 'scripts/pt'); const out = {};
for (const f of fs.readdirSync(PT).filter((x) => /^c\d+-test\.mjs$/.test(x)).sort()) {
  const id = f.slice(0, 3), s = fs.readFileSync(path.join(PT, f), 'utf8'), i = s.search(/^const only\b/m);
  if (i < 0) { console.log(id, '끝 줄 못 찾음'); continue; }
  const T = /^const THEMES\b/m.test(s) ? 'THEMES' : 'T', D = /^const DECKS\b/m.test(s) ? 'DECKS' : 'D';
  const tmp = path.join(PT, `.dump-${id}.mjs`); fs.writeFileSync(tmp, s.slice(0, i) + `\nexport const __t=${T}, __d=${D};\n`);
  try { const m = await import(pathToFileURL(tmp)); out[id] = { themes: m.__t, decks: m.__d }; } catch (e) { console.log(id, String(e).slice(0, 160)); } finally { fs.rmSync(tmp); }
}
// 사진 길은 이 컴퓨터 것이라 '@photo/폴더/파일'로 바꿔 적는다. 글은 Claude가 쓴 시험용 글(원본 템플릿 글 아님)
fs.writeFileSync(path.join(ROOT, 'data/engine/pt-decks.json'), JSON.stringify(out).replaceAll(path.join(ROOT, 'workspace/photos') + '/', '@photo/'));
console.log(Object.entries(out).map(([k, v]) => k + ':' + Object.values(v.decks).reduce((a, d) => a + d.length, 0)).join(' '), '합', Object.values(out).flatMap((v) => Object.values(v.decks)).reduce((a, d) => a + d.length, 0));
