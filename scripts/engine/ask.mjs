// AG에게 바로 묻는 입구(12/23): 문장 하나 → AG가 스스로 할 수 있는지 답한다. Claude가 대신 만들지 않는다.
//   node scripts/engine/ask.mjs "의뢰 문장" [--content 내용.json]
import fs from 'node:fs'; import path from 'node:path'; import { understand } from './understand.mjs';
const ROOT = path.resolve(import.meta.dirname, '../..'), b = process.argv[2], ci = process.argv.indexOf('--content'), content = ci > 0 ? process.argv[ci + 1] : null;
// 지금 엔진이 실제로 만들 수 있는 종류만 적는다. 새로 되면 여기에 더한다
const CAN = { PT: 'pt-deck.mjs', '포스터': 'canvaag.mjs --kind poster', '전단': 'canvaag.mjs --kind leaflet', '카드뉴스': 'canvaag.mjs --kind cardnews' };
const NEED = { '엠블럼': '그림 모델을 부르는 길', '캐릭터 말': '그림 모델을 부르는 길', '앱 화면': '앱 화면 세트(입력칸 · 단추 · 재생바 · 시간표 부품)와 채우는 엔진. 창고의 웹 뼈대는 거의 소개 페이지' };
const u = understand(b), why = []; let r0 = '';
if (!u.kind) why.push('무엇을 만들어 달라는 건지 못 알아들었어요'); else if (!CAN[u.kind]) why.push(`'${u.kind}'은(는) 만드는 기능이 없어요${NEED[u.kind] ? ` (필요한 것: ${NEED[u.kind]})` : ' (필요한 것: 이 종류의 틀)'}`);
else if (u.kind !== 'PT' && !fs.existsSync(path.join(ROOT, 'workspace/remix/records.json'))) why.push(`'${u.kind}' 재료가 이 컴퓨터에 없어요 (저장소만 받아서 되는 건 아직 PT뿐)`); else if (!content) r0 = '부르는 쪽(Claude · GPT)이 글을 써서 --content로 넘기면 됨';
const r = { brief: b, kind: u.kind || null, feel: u.feel, guess: u.guess, hue: u.hue || null, ok: !why.length, why };
console.log(`의뢰: ${b}\n알아들은 것: 종류 ${u.kind || '모름'} · 느낌 ${u.feel.join('·') || '모름'}${u.guess ? '(짐작)' : ''}\nAG: ${r.ok ? `만들 수 있어요 → ${CAN[u.kind]}${r0 ? ` (${r0})` : ''}` : '못 만들어요. ' + why.join(' / ')}\n`);
fs.appendFileSync(path.join(ROOT, 'data/engine/asks.jsonl'), JSON.stringify({ at: new Date().toISOString(), ...r }) + '\n');
