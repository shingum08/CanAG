// 의뢰 문장 읽기 — 낱말 규칙판(12/23, AI 0). 언어 모델이 없을 때의 기본 머리, 있을 때는 견줄 기준.
//   node scripts/engine/understand.mjs → 시험지 30문장 채점 / node scripts/engine/understand.mjs "문장" → 읽은 결과
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '../..'), S = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/engine/pt-sets.json')));
export function understand(b) {
  const t = b + ' ', esc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // '화려하지 않게' · '자극적이지 않게'처럼 바로 뒤에서 뒤집힌 낱말은 버린다. 낱말 자체가 뒤집는 말('튀지 않')이면 그대로 읽는다
  const on = (w) => t.includes(w) && (/않|없/.test(w) || !new RegExp(esc(w.trim()) + '[가-힣]{0,3}(지 ?않|지 ?말|지는 ?않| 말고|보다는)').test(t));
  const hit = (M) => Object.entries(M).filter(([, ws]) => ws.some(on)).map(([k]) => k), first = (M) => Object.entries(M).map(([k, ws]) => [k, Math.max(-1, ...ws.filter(on).map((w) => t.lastIndexOf(w)))]).filter((x) => x[1] >= 0).sort((a, z) => z[1] - a[1])[0]?.[0];
  const h = S.hues, col = Object.entries(h.colors).find(([w]) => on(w)) || Object.entries(h.topics).find(([w]) => t.includes(w));
  let feel = hit(S.feelWords); const guess = !feel.length; if (guess) feel = hit(S.topicFeel || {}); // 느낌 말이 없으면 주제에서 짐작
  return { kind: first(S.kindWords || {}), feel, guess: guess && feel.length > 0, use: hit(S.useWords), hue: col?.[1], hueFrom: col?.[0], photo: Object.entries(S.photos).find(([w]) => t.includes(w))?.[1] };
}
if (process.argv[1].endsWith('understand.mjs')) {
  if (process.argv[2]) console.log(understand(process.argv[2])); else { const I = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/engine/briefs/understand-30.json'))).items;
    for (const s of ['A', 'B']) { const q = I.filter((x) => x.set === s); let k = 0, f = 0; for (const x of q) { const u = understand(x.brief), a = u.kind === x.kind, c = x.feel.some((y) => u.feel.includes(y)); k += a; f += c; if (!a || !c) console.log(s, x.brief, '→', u.kind, u.feel.join('·') || '없음', '| 정답', x.kind, x.feel.join('·')); } console.log(`${s}: 종류 ${k}/${q.length} · 느낌 ${f}/${q.length}`); } }
}
