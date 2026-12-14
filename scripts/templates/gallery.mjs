// 생성한 템플릿 고르기 화면 만들기: workspace/tplgen/manifest.json → workspace/tplgen/site/{index.html,data.json,img/*.jpg}
//   node scripts/templates/gallery.mjs [--out workspace/tplgen]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '../..');
const OUT = path.resolve(ROOT, process.argv[process.argv.indexOf('--out') + 1] && process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : 'workspace/tplgen');
const man = JSON.parse(fs.readFileSync(path.join(OUT, 'manifest.json'), 'utf8'));
const themes = Object.fromEntries(['themes.json', 'themes100.json'].flatMap((f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data/templates', f), 'utf8')).themes).map((t) => [t.id, t]));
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
  id: it.id, size: it.size, theme: it.theme, themeName: themes[it.theme]?.brief.split(',')[0] || it.theme, comp: it.comp, compName: it.transforms ? `${it.compName} · ${[...new Set(it.transforms.map((x) => x.split(':')[0]))].join('·')}${it.concept ? ' · 핵심어 ' + it.concept : ''}` : it.compName,
  mood: it.mood, moodName: it.moodName, category: it.category, fonts: it.fonts?.display ? `${it.fonts.display.family} / ${it.fonts.korean?.family || ""}` : (it.fontsText || ""),
}));
fs.writeFileSync(path.join(site, 'data.json'), JSON.stringify({ at: man.at, items }));
const arg = (k) => process.argv.includes('--' + k) ? process.argv[process.argv.indexOf('--' + k) + 1] : null;
let html = fs.readFileSync(path.join(ROOT, 'scripts/templates/gallery.html'), 'utf8');
const round = arg('round');
if (round === 'M1') {
  html = html.replace('고르기 2차</title>', '고르기 마스터 디자인 1차</title>').replace(/<h1 id="h1">[^<]*<\/h1>/, `<h1 id="h1">마스터 디자인 1차: 10종 × 주제 3개, ${items.length}장</h1>`)
    .replace(/<p>1차 고르기 때[\s\S]*?<\/p>/, '<p>말씀하신 <b>"같은 1장에 글자만 바꾼 색칠놀이"</b>를 벗어나려고, 핀 295장을 묶어 <b>완전히 다른 한 장짜리 디자인 10종</b>을 하나씩 직접 디자인했습니다. 디자인마다 구도, 글자 만드는 법, 색 쓰는 법이 다릅니다. <b>부푼 3D 글자</b>(three.js로 한글을 진짜 입체로), <b>깊이로 빨려 드는 글자</b>, <b>빈티지 필름 간판</b>, <b>찢긴 종이 그런지</b>, <b>인물 뒤로 지나가는 거대 글자</b>(사진에서 사람을 오려 냄), <b>그루비 70년대</b>, <b>빛으로 그린 글자</b>, <b>스위스 반복</b>, <b>자수 패치</b>, <b>팝아트 망점</b>입니다. 디자인마다 어울리는 주제 3개에 넣어 봤습니다. 카드의 "구성"에 디자인 이름이 있습니다. <b>좋은 것만 좋음</b>을 눌러 주시면, 뽑힌 방향으로 40종까지 늘리겠습니다. 문구는 지어낸 예시입니다.</p>');
} else if (round === 'B1') {
  html = html.replace('고르기 2차</title>', '고르기 채널 B 1차</title>').replace(/<h1 id="h1">[^<]*<\/h1>/, `<h1 id="h1">채널 B 1차 ${items.length}장 — 레퍼런스 없이 '구성법'으로</h1>`)
    .replace(/<p>1차 고르기 때[\s\S]*?<\/p>/, '<p>말씀하신 <b>투 채널</b>의 두 번째 채널입니다. 지금까지(채널 A)는 레퍼런스 틀을 변형했고, 채널 B는 <b>틀 없이</b> 핀터레스트 31장에서 뽑은 구성법 8개로 처음부터 만듭니다: <b>mega</b>(제목이 판을 꽉 채움, KASSEL·BORING), <b>mix</b>(글꼴 세 개 같은 폭 쌓기, Font Pairing), <b>corners</b>(네 귀퉁이 단어 + 가운데 사진, THIS MUST BE THE PLACE), <b>vertical</b>(사진 + 세운 제목, RAD HABITS), <b>repeat</b>(제목 세 번, New SERVICE TIMES), <b>interleave</b>(줄 사이 사진, SILLA PALMA), <b>doodle</b>(굵은 제목 위 필기체·낙서, DALSTON·AUTUMN), <b>cutedge</b>(가장자리에서 잘린 거대 단어, fonts). 주제 100가지 × 2장. 카드의 "구성"에 구성법 이름이 있습니다. 좋은 것만 좋음을 눌러 주시면, 구성법별로 좋음 비율을 보고 늘리거나 줄이겠습니다. 문구는 지어낸 예시입니다.</p>');
} else if (round === '10') {
  html = html.replace('고르기 2차</title>', '고르기 10차</title>').replace(/<h1 id="h1">[^<]*<\/h1>/, `<h1 id="h1">새 템플릿 10차 ${items.length}장 — 네온·필기체, 9차 투표 반영</h1>`)
    .replace(/<p>1차 고르기 때[\s\S]*?<\/p>/, '<p>9차와 같은 <b>주제 100가지 × 2장</b>입니다. 9차 투표(74장 좋음)를 반영해 한 번도 안 뽑힌 틀 19종은 빼고, 뽑힌 틀을 먼저 썼습니다. 새로 넣은 것: 어두운 바탕 주제의 <b>네온 레터링</b>(빛 번짐, 간판 테두리), 짧은 영문 제목의 <b>영문 필기체</b>(Great Vibes·Allura·Dancing Script 등, 첫 글자만 대문자), <b>한글 손글씨·붓글씨</b>(나눔손글씨 펜·붓, 개구, 감자꽃, 동해독도 — 전통·정적인 주제), 글자를 호로 휘는 레터링. 지키는 것: <b>단어 중간에서 줄 바꾸지 않기</b>(AFTE/RGL/OW 금지), <b>어두운·빨강·파랑 바탕 위 검정 글자 금지</b>, <b>일장기처럼 보이는 빨간 동그라미 금지</b>. 카드의 "구성"에 넣은 변형(레터링·필기체·장식 등)이 적혀 있습니다. 좋은 것만 좋음을 눌러 주세요. 문구는 지어낸 예시입니다.</p>');
} else if (round === '9') {
  html = html.replace('고르기 2차</title>', '고르기 9차</title>').replace(/<h1 id="h1">[^<]*<\/h1>/, `<h1 id="h1">새 템플릿 9차 ${items.length}장 — 주제 100가지, 주제마다 2장</h1>`)
    .replace(/<p>1차 고르기 때[\s\S]*?<\/p>/, '<p>말씀하신 대로 <b>주제를 100가지</b>로 늘리고, <b>주제마다 2장씩</b>만 만들었습니다. 같은 주제가 여러 번 반복되지 않으니, 한 장 한 장이 "이 주제를 이렇게 표현했다"는 하나의 답입니다. 이번에 주신 <b>컨셉 템플릿 30장</b>(포스터·카드뉴스·메뉴판)은 그림(트리·천막·먹산·식물·픽셀 인물 등)이 주제를 말하기 때문에, 틀마다 어울리는 주제를 미리 정해 두고 그 주제하고만 짝지었습니다(예: 서커스 천막 틀 ↔ 서커스·어린이날·뮤지컬, 수묵 틀 ↔ 서예전·찻집·등산). 그 밖의 틀은 주제 묶음(음악·스포츠·음식·나들이·문화·테크·생활)이 같은 것끼리만 짝지었고, 한 틀은 전체에서 4번까지만 씁니다. 색은 8차처럼 주제 핵심어에서 정했습니다. 발표 자료·리플릿·홈페이지 틀 30장은 이번 포스터 시험에서는 빼고 창고에만 넣었습니다. <b>좋은 것만 좋음</b>을 눌러 주시면 됩니다(주제·폰트 칸은 비워 두셔도 됩니다). 문구는 지어낸 예시입니다.</p>');
} else if (round === '8') {
  html = html.replace('고르기 2차</title>', '고르기 8차</title>').replace(/<h1 id="h1">[^<]*<\/h1>/, `<h1 id="h1">새 템플릿 8차 ${items.length}장 — 주제 먼저, 복사 대신 변형</h1>`)
    .replace(/<p>1차 고르기 때[\s\S]*?<\/p>/, '<p>말씀하신 대로 <b>"무엇을 표현할 것인가"</b>부터 정했습니다. 24개 주제마다 핵심어(캠핑=불, 봄꽃=알록달록, 클럽=밤·네온, 빵=구운 색 등)와 그 핵심어에서 떠오르는 색·모양을 적어 두고, 레퍼런스의 원래 색은 버리고 <b>주제 색으로 새로 칠했습니다</b>(불에 파랑, 빵에 보라 같은 색은 기계가 걸러 냄). 레퍼런스를 그대로 쓰지 않고 한 장마다 <b>변형</b>을 하나 이상 넣었습니다: 사진 칸 <b>모양 바꾸기</b>(세모·육각·별·물결·잎 등 30가지, 아치는 줄임), 제목 <b>레터링</b>(통통 튀기·계단·칸 글자·세로로 늘리기·속 비우기·끝 글자 강조·첫 글자 크게), <b>좌우 뒤집기</b>, 주제 모양 <b>장식</b>. 아래 카드의 "구성"에 어떤 변형을 넣었는지와 핵심어가 적혀 있습니다. 주제가 비슷한 틀끼리만 짝지었고(러닝 틀 ↔ 스키·요가), 안 읽히는 글꼴(흑자체·대문자 필기체)과 글자 가림은 기계가 먼저 걸렀습니다. 평가는 7차와 같습니다: <b>디자인</b>(좋음·애매·별로) · <b>주제</b>(어울림·애매·벗어남) · <b>폰트</b>(좋음·애매·별로). 문구는 지어낸 예시입니다. 큰 화면 단축키: 1·2·3 디자인, 4·5·6 주제, 7·8·9 폰트, →다음.</p>');
} else if (round === '7') {
  html = html.replace('고르기 2차</title>', '고르기 7차</title>').replace(/<h1 id="h1">[^<]*<\/h1>/, `<h1 id="h1">새 템플릿 7차 ${items.length}장 — 레퍼런스를 틀로 써서 만든 새 템플릿</h1>`)
    .replace(/<p>1차 고르기 때[\s\S]*?<\/p>/, '<p>받으신 레퍼런스 121장을 <b>그대로 틀</b>로 써서, 글자는 24개 주제 문구로, 사진 칸은 주제 사진으로, 색은 사진 쪽으로 바꿨습니다(열에 셋은 원래 색). 평가는 세 항목 × 세 단계입니다. <b>디자인</b>(좋음·애매·별로)은 주제와 상관없이 틀 자체가 좋은지, <b>주제</b>(어울림·애매·벗어남)는 색·선·구도·폰트가 이 주제와 맞는지, <b>폰트</b>(좋음·애매·별로)는 글자 자체입니다. 애매·별로·벗어남을 누르면 이유를 여러 개 고를 수 있습니다. <b>디자인은 좋은데 주제에서 벗어난 시안은 "디자인 좋음 + 주제 벗어남"</b>으로 주세요. 그러면 틀은 창고에 남기고, 그 주제와는 다시 짝짓지 않습니다. 문구는 지어낸 예시입니다. 큰 화면 단축키: 1·2·3 디자인, 4·5·6 주제, 7·8·9 폰트, →다음.</p>');
} else if (round === '6') {
  html = html.replace('고르기 2차</title>', '고르기 6차</title>').replace(/<h1 id="h1">[^<]*<\/h1>/, `<h1 id="h1">새 템플릿 6차 ${items.length}장 — 레퍼런스 121장 학습, 주제 24가지</h1>`)
    .replace(/<p>1차 고르기 때[\s\S]*?<\/p>/, '<p>레퍼런스 121장(1차 44장 + B안 21장 + C안 12장 + 핸드오프 44장)에서 배운 것을 넣었습니다. 주제는 24가지(새로 와인, 요가, 캠핑, 반려동물 입양, 벼룩시장, 크리스마스 마켓, 벚꽃, 수제맥주, 스키, 현악 공연). 글자 레시피는 27벌로 늘었습니다(새로 손글씨 펜, 굵은 마커, 연성체, 입체 한글, 빵빵한 둥근 글자, 큰 한글 그라데이션, 영문 필기체). 배치는 <b>폴라로이드</b>(종이테이프), <b>큰 숫자</b>, <b>카드</b> 등 9가지, 꾸밈은 <b>스티커</b>, <b>테두리선</b>, <b>티켓 띠</b>, <b>모눈·줄·점 종이</b>, <b>햇살 무늬</b>입니다. 세 가지로 평가해 주세요: <b>디자인</b> 좋음·별로 / <b>분위기</b> 어울림·어색함 / <b>폰트</b> 좋음·별로. 큰 화면에서는 키보드 1·2(디자인) 3·4(분위기) 5·6(폰트) →(다음).</p>');
} else if (round === '5') {
  html = html.replace('고르기 2차</title>', '고르기 5차</title>').replace(/<h1 id="h1">[^<]*<\/h1>/, `<h1 id="h1">새 템플릿 5차 ${items.length}장 — 레퍼런스 44장에서 배운 것 반영</h1>`)
    .replace(/<p>1차 고르기 때[\s\S]*?<\/p>/, '<p>보내 주신 레퍼런스 44장을 재 보니 35장이 <b>한글 제목이 주인공</b>이었고, 한글 굵은 제목은 자간을 -0.075em 정도로 바짝 좁혔습니다. 그래서 <b>한글 주인공 레시피 5벌</b>(검은고딕, 검은고딕 기울임, 본고딕 900, 본명조 900, 붓글씨)을 더하고, 위 머리 선·아래 선 틀을 넣었습니다. 제목이 작게 줄어든 시안은 자동으로 뺐습니다. 4차는 건너뛰고 이것만 평가하셔도 됩니다. 세 가지로 평가해 주세요: <b>디자인</b> 좋음·별로 / <b>분위기</b> 어울림·어색함 / <b>폰트</b> 좋음·별로. 큰 화면에서는 키보드 1·2(디자인) 3·4(분위기) 5·6(폰트) →(다음).</p>');
} else if (round === '4') {
  html = html.replace('고르기 2차</title>', '고르기 4차</title>').replace(/<h1 id="h1">[^<]*<\/h1>/, `<h1 id="h1">새 템플릿 4차 ${items.length}장 — 타이포 레시피 적용</h1>`)
    .replace(/<p>1차 고르기 때[\s\S]*?<\/p>/, '<p>견본으로 보신 <b>타이포 레시피 15벌</b>(글꼴·대소문자·자간·줄 간격·효과를 한 벌로 맞춘 것)을 주제에 맞게 골라 썼습니다. 색은 사진에서 뽑고, 사진 자리·모양은 매번 새로 조합했습니다. 아래 "구성" 고르기에서 레시피별로 볼 수 있습니다. 문구는 지어낸 예시입니다. 세 가지로 평가해 주세요: <b>디자인</b> 좋음·별로 / <b>분위기</b> 어울림·어색함 / <b>폰트</b> 좋음·별로. 애매하면 비워 두셔도 됩니다. 큰 화면에서는 키보드 1·2(디자인) 3·4(분위기) 5·6(폰트) →(다음).</p>');
} else if (round === '3') {
  html = html.replace('고르기 2차</title>', '고르기 3차</title>').replace(/<h1 id="h1">[^<]*<\/h1>/, `<h1 id="h1">새 템플릿 3차 ${items.length}장 — 사진 자리·모양과 글자 연출을 바꿨습니다</h1>`)
    .replace(/<p>1차 고르기 때[\s\S]*?<\/p>/, '<p>2차 평가(폰트가 획일적·씨티런이 맥을 못 잡음·사진 위치가 다 비슷함)를 반영했습니다. 절반가량은 <b>자유 배치</b>(사진 자리·크기·모양·기울기와 글 자리를 매번 새로 조합)이고, 공연·러닝·여행·클럽에는 <b>새 글꼴 묶음</b>과 <b>글자 연출</b>(기울임·늘림·잔상·외곽선 섞기·화면 밖 큰 글자)을 넣었습니다. 러닝 사진은 트랙·출발선·달리는 다리로 바꿨습니다. 문구는 지어낸 예시입니다. 세 가지로 평가해 주세요: <b>디자인</b> 좋음·별로 / <b>분위기</b> 어울림·어색함 / <b>폰트</b> 좋음·별로. 애매하면 비워 두셔도 됩니다. 큰 화면에서는 키보드 1·2(디자인) 3·4(분위기) 5·6(폰트) →(다음).</p>');
}
fs.writeFileSync(path.join(site, 'index.html'), html);
console.log('고르기 화면', items.length, '장 →', site);
