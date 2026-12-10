// 출처 표기 줄 만들기. 뼈대·분위기 카드를 써서 만든 결과물의 바닥글이나 README에 넣는다.
// CC BY(HTML5 UP·html.design·FreeHTML5·Untree)는 표기가 의무이고, MIT는 저작권 표시 유지, 미술관(CC0)은 표기 요청.
//   import { creditLines } from 'canag/src/credits.mjs'
//   creditLines({ skeletons: [card], moods: [mood] })  → ['Design based on ...', ...]
export function creditLines({ skeletons = [], moods = [] } = {}) {
  const lines = new Set();
  for (const s of skeletons) if (s?.source?.attribution) lines.add(s.source.attribution);
  for (const m of moods) {
    if (!m) continue;
    if (m.from === 'museum' && m.palette?.source?.credit) lines.add(`Colours from: ${m.palette.source.credit} (CC0)`);
    if (m.from === 'wada' && m.palette?.source?.credit) lines.add(`Colours from: ${m.palette.source.credit}`);
    for (const f of Object.values(m.fonts || {})) if (f?.family && f.license) lines.add(`Font: ${f.family} (${f.license}, Google Fonts)`);
  }
  return [...lines];
}
