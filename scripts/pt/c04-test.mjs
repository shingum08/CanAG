// 콘셉트 c04 검증: 원본에 없는 회사 소개 3개(작은 출판사 · 자전거 수리점 · 1인 앱 스튜디오). 파스텔은 내용에서 고름.
import fs from 'fs';
import { renderWith } from './ptkit.mjs';
import { pageHtml } from './c04.mjs';
const W = '/home/claude/canag/workspace/photos';
function pic(n, pre) { const f = fs.readdirSync(`${W}/${n}`).find((x) => x.startsWith(pre)); const c = JSON.parse(fs.readFileSync(`${W}/${n}/candidates.json`)); const items = Array.isArray(c) ? c : c.items || c.candidates || [];
  const id = f.replace(/^\d+-/, '').replace(/\.[a-z]+$/i, '').split('_').slice(1).join('_'); const m = items.find((x) => JSON.stringify(x).includes(id)); return [`${W}/${n}/${f}`, m ? 'Photo: ' + (m.credit || '').split(' To view')[0] : '']; }
const T = {
  books: { g1: '#e9a08a', g2: '#c4688b', g3: '#f6d3b8', p1: '#fbe0e4', p2: '#fff0dc', accent: '#b23d63', accent2: '#c86a85', text: '#2b2228', sub: '#6f6268', gray: '#f7f4f4', line: '#e2d8da', head: 'Gowun Batang', body: 'Noto Sans KR', latin: 'Gowun Batang' },
  bike: { g1: '#58c4b5', g2: '#3a86c8', g3: '#bdeedd', p1: '#d7f2ee', p2: '#dceaf8', accent: '#11788a', accent2: '#2a8fa3', text: '#16262d', sub: '#5d6c72', gray: '#f3f6f7', line: '#d7e1e4', head: 'IBM Plex Sans KR', body: 'IBM Plex Sans KR', latin: 'Space Grotesk' },
  app: { onGrad: '#1c2130', g1: '#f1d35a', g2: '#8fcf8a', g3: '#fff1b0', p1: '#eef7c8', p2: '#fff3c4', accent: '#2c5bd1', accent2: '#3f6fe0', text: '#1c2130', sub: '#62697a', gray: '#f5f6f2', line: '#dfe2d8', head: 'Do Hyeon', body: 'Noto Sans KR', latin: 'Poppins' },
};
const [bk1, bk1c] = pic('pt-books', '01'), [bk2, bk2c] = pic('pt-library2', '01'), [bi1, bi1c] = pic('pt-bike', '03'), [bi2, bi2c] = pic('pt-bike', '05'), [ap1, ap1c] = pic('pt-desk', '02'), [ap2, ap2c] = pic('pt-desk', '06');
const D = {
  books: [
    { type: 'cover', title: 'Spring Day\nPress', sub: '작고 느린 책을 만드는 출판사,\n봄날책방을 소개합니다.', who: '봄날책방 편집부', mail: 'hello@springday.press', tel: '02-000-0000' },
    { type: 'intro', label: 'Intro', title: '한 권을 오래\n읽히게 만듭니다', text: '빠르게 팔리는 책보다 오래 곁에 두는 책을 만듭니다. 원고를 고르는 데 반년, 고치는 데 반년 — 일 년에 네 권만 냅니다.' },
    { type: 'toc', label: 'Index', title: 'Table of\nContents', items: ['출판사 소개', '우리의 꿈', '우리가 하는 일', '아끼는 가치', '만드는 책', '함께하는 이유', '숫자로 본 6년', '책이 나오는 길', '일하는 방식'] },
    { type: 'about', title: '출판사 소개', q: '봄날책방은 어떤 곳인가요?', text: '에세이와 그림책을 만드는 *작은 출판사*입니다. 편집자 둘, 디자이너 하나가 원고를 고르고, 종이를 고르고, 동네 서점에 직접 책을 들고 갑니다.', photo: bk1, credit: bk1c, facts: [['문 연 해', '2020년 3월'], ['만드는 책', '에세이 ·\n그림책'], ['있는 곳', '서울 마포구'], ['파는 곳', '동네 서점\n120곳']] },
    { type: 'banner', title: '우리의 꿈', q: '책장에 오래 남는 책이 더 많아지길 바랍니다.', text: '한 번 읽고 버려지는 대신, 다시 펼쳐지는 책. 그런 책을 *일 년에 네 권*씩 만듭니다.', photo: bk2, credit: bk2c },
    { type: 'cards3', title: '우리가 하는 일', kicker: '하는 일', items: [{ icon: 'star', title: '고르다', text: '한 해 200편의 원고 중 *네 편*을 고릅니다.' }, { icon: 'leaf', title: '다듬다', text: '작가와 반년 동안 *문장 하나하나*를 함께 고칩니다.' }, { icon: 'heart', title: '전하다', text: '동네 서점에 *직접* 책을 들고 가서 소개합니다.' }] },
    { type: 'check4', title: '우리가 아끼는 가치', items: [['느림', '서두르지 않고 *한 권에 일 년*을 씁니다.'], ['종이', '손에 닿는 *종이 질감*까지 고릅니다.'], ['작가', '작가에게 *인세를 먼저* 드립니다.'], ['동네', '큰 서점보다 *동네 서점*에 먼저 보냅니다.']] },
    { type: 'num4', title: '우리가 만드는 책', items: [['에세이', '하루를 천천히 들여다보는 *짧은 글*'], ['그림책', '어른도 함께 읽는 *그림 이야기*'], ['필사 노트', '좋은 문장을 *따라 쓰는* 노트'], ['작가 엽서', '책 속 그림으로 만든 *엽서 묶음*']] },
    { type: 'cols4', title: '함께해야 하는 이유', items: [{ icon: 'star', title: '꼼꼼한\n편집', text: '원고를 *세 번* 소리 내어 읽고 고칩니다.' }, { icon: 'leaf', title: '고른\n종이', text: '책마다 *다른 종이*를 시험해 봅니다.' }, { icon: 'people', title: '작가와\n함께', text: '표지 시안을 *작가와 함께* 고릅니다.' }, { icon: 'heart', title: '오래\n팔리는 책', text: '첫 책이 *6년째* 팔리고 있습니다.' }] },
    { type: 'growth', title: '숫자로 본 6년', items: [['24권', '만든 책', '6년 동안 *한 해 네 권*'], ['120곳', '함께하는 서점', '전국 *동네 서점*'], ['11쇄', '가장 많이 찍은 책', '첫 에세이'], ['6년', '출판 경험', '2020년부터']] },
    { type: 'steps6', title: '책이 나오는 길', lead: '원고가\n책이 되기까지', icon: 'box', items: [['원고 고르기', '편집자 둘이 *모두 좋다*고 할 때만'], ['다듬기', '작가와 반년 동안 문장 고치기'], ['디자인', '표지 시안 *세 가지*를 작가와 고르기'], ['인쇄', '종이 시험 후 *첫 쇄 1,500부*'], ['전하기', '동네 서점에 *직접* 들고 가기']] },
    { type: 'icon4', title: '우리가 일하는 방식', items: [['소리 내어 읽기', '원고는 *세 번* 소리 내어 읽고 고칩니다.', 'people'], ['종이 만져 보기', '인쇄 전에 *종이 견본*을 손으로 고릅니다.', 'leaf'], ['기록 남기기', '책 한 권의 *모든 결정*을 노트에 남깁니다.', 'box'], ['서점에 가기', '책이 나오면 *직접 들고* 서점에 갑니다.', 'heart']] },
    { type: 'thanks', title: '들어 주셔서\n감사합니다', sub: '다음 책도 천천히, 오래 읽히게 만들겠습니다.', who: '봄날책방 편집부', mail: 'hello@springday.press', tel: '02-000-0000' },
  ],
  bike: [
    { type: 'cover', title: 'Wheel\nWorkshop', sub: '고쳐서 오래 타는 자전거,\n바퀴공방을 소개합니다.', who: '바퀴공방', mail: 'fix@wheelworks.kr', tel: '02-000-0000' },
    { type: 'intro', label: 'Intro', title: '버리지 않고\n고쳐 탑니다', text: '바람 빠진 타이어부터 녹슨 체인까지, 동네 자전거를 다시 달리게 만드는 수리점입니다. 고치는 법도 함께 알려 드립니다.' },
    { type: 'toc', label: 'Index', title: 'Table of\nContents', items: ['공방 소개', '우리의 꿈', '우리가 하는 일', '아끼는 가치', '수리 메뉴', '함께하는 이유', '숫자로 본 4년', '수리 순서', '일하는 방식'] },
    { type: 'about', title: '공방 소개', q: '바퀴공방은 어떤 곳인가요?', text: '동네 골목에서 *자전거를 고치는* 작은 공방입니다. 정비사 셋이 수리하고, 주말에는 스스로 고치는 법을 가르칩니다.', photo: bi1, credit: bi1c, facts: [['문 연 해', '2022년 4월'], ['하는 일', '수리 ·\n정비 수업'], ['있는 곳', '서울 성동구'], ['한 달 수리', '평균 310대']] },
    { type: 'banner', title: '우리의 꿈', q: '창고에서 잠든 자전거가 다시 길로 나오길 바랍니다.', text: '고치면 *10년을 더* 탈 수 있는 자전거가 많습니다. 버려지는 자전거를 줄이는 것이 우리의 일입니다.', photo: bi2, credit: bi2c },
    { type: 'cards3', title: '우리가 하는 일', kicker: '하는 일', items: [{ icon: 'box', title: '고치다', text: '펑크부터 기어까지 *하루 안에* 고칩니다.' }, { icon: 'people', title: '가르치다', text: '주말 수업에서 *스스로 고치는 법*을 알려 줍니다.' }, { icon: 'leaf', title: '살리다', text: '버려진 자전거를 고쳐 *필요한 이웃*에게 드립니다.' }] },
    { type: 'check4', title: '우리가 아끼는 가치', items: [['정직한 견적', '고치기 전에 *사진으로* 먼저 보여 드립니다.'], ['빠른 수리', '간단한 수리는 *30분 안에*'], ['오래 타기', '새 부품보다 *고쳐 쓰기*를 먼저'], ['함께 배우기', '수리하는 모습을 *옆에서* 볼 수 있습니다.']] },
    { type: 'num4', title: '수리 메뉴', items: [['타이어 · 펑크', '튜브 교체 *20분*'], ['체인 · 기어', '녹 제거와 *기어 맞추기*'], ['브레이크', '패드 교체와 *제동 점검*'], ['전체 정비', '부품 *40곳* 한 번에 점검']] },
    { type: 'cols4', title: '함께해야 하는 이유', items: [{ icon: 'clock', title: '당일\n수리', text: '맡긴 날 *저녁까지* 찾아갈 수 있습니다.' }, { icon: 'chart', title: '사진\n견적', text: '고칠 곳을 *사진으로* 보여 드립니다.' }, { icon: 'people', title: '정비\n수업', text: '주말마다 *8명* 소규모 수업.' }, { icon: 'leaf', title: '되살린\n자전거', text: '지금까지 *280대*를 이웃에게.' }] },
    { type: 'growth', title: '숫자로 본 4년', items: [['1.4만', '고친 자전거', '4년 동안'], ['280대', '되살린 자전거', '이웃에게 나눔'], ['96%', '다시 찾는 손님', '두 번 이상 방문'], ['4년', '공방 경험', '2022년부터']] },
    { type: 'steps6', title: '수리 순서', lead: '맡긴 자전거가\n돌아가기까지', icon: 'box', items: [['살펴보기', '40곳을 *함께* 점검'], ['사진 견적', '고칠 곳과 값을 *사진으로*'], ['수리', '간단한 건 *30분 안에*'], ['시험 주행', '골목 *한 바퀴* 타 보기'], ['돌려 드리기', '관리법을 *한 장*으로 정리']] },
    { type: 'icon4', title: '우리가 일하는 방식', items: [['먼저 보여 주기', '고치기 전에 *사진과 값*을 먼저 보여 드립니다.', 'chart'], ['고쳐 쓰기', '새 부품은 *꼭 필요할 때만* 씁니다.', 'leaf'], ['같이 고치기', '원하시면 *옆에서 함께* 고칩니다.', 'people'], ['기록하기', '자전거마다 *수리 기록*을 남깁니다.', 'box']] },
    { type: 'thanks', title: '들어 주셔서\n감사합니다', sub: '오늘도 골목 어딘가의 바퀴를 고치고 있겠습니다.', who: '바퀴공방', mail: 'fix@wheelworks.kr', tel: '02-000-0000' },
  ],
  app: [
    { type: 'cover', title: 'Oneline\nLab', sub: '하루 한 줄을 기록하는 앱을 만드는\n1인 스튜디오, 한줄랩입니다.', who: '한줄랩', mail: 'hi@oneline.app', tel: '010-0000-0000' },
    { type: 'intro', label: 'Intro', title: '작은 기록이\n큰 습관이 됩니다', text: '거창한 일기 대신 하루 한 줄. 매일 30초면 끝나는 기록 앱을 혼자 만들고, 쓰는 사람들의 이야기를 들으며 고칩니다.' },
    { type: 'toc', label: 'Index', title: 'Table of\nContents', items: ['스튜디오 소개', '우리의 꿈', '우리가 하는 일', '아끼는 가치', '만든 앱', '함께하는 이유', '숫자로 본 3년', '앱이 나오는 길', '일하는 방식'] },
    { type: 'about', title: '스튜디오 소개', q: '한줄랩은 어떤 곳인가요?', text: '개발자 *한 명*이 기획부터 디자인, 개발, 고객 응대까지 하는 작은 스튜디오입니다. 쓰는 사람의 편지를 매주 읽습니다.', photo: ap1, credit: ap1c, facts: [['시작한 해', '2023년 1월'], ['만드는 것', '기록 ·\n습관 앱'], ['있는 곳', '어디서든 원격'], ['쓰는 사람', '월 4.2만 명']] },
    { type: 'banner', title: '우리의 꿈', q: '누구나 하루를 한 줄로 남기는 세상을 꿈꿉니다.', text: '쓰기 어려운 일기 대신 *30초 기록*. 쌓인 한 줄이 한 해를 돌아보게 합니다.', photo: ap2, credit: ap2c },
    { type: 'cards3', title: '우리가 하는 일', kicker: '하는 일', items: [{ icon: 'bulb', title: '줄이다', text: '기능을 더하기보다 *누르는 횟수*를 줄입니다.' }, { icon: 'heart', title: '듣다', text: '쓰는 사람의 편지를 *매주* 읽고 답합니다.' }, { icon: 'chart', title: '고치다', text: '2주마다 *작은 업데이트*를 냅니다.' }] },
    { type: 'check4', title: '우리가 아끼는 가치', items: [['단순함', '첫 화면에 *버튼 하나*'], ['개인정보', '기록은 *휴대폰 안에만*'], ['꾸준함', '2주마다 *한 번씩* 업데이트'], ['응답', '편지에는 *사흘 안에* 답장']] },
    { type: 'num4', title: '우리가 만든 앱', items: [['한줄일기', '하루 한 줄 *30초 기록*'], ['한줄습관', '습관을 *체크 한 번*으로'], ['한줄독서', '읽은 문장 *한 줄 저장*'], ['한줄회고', '한 해를 *한 장*으로 돌아보기']] },
    { type: 'cols4', title: '함께해야 하는 이유', items: [{ icon: 'bulb', title: '단순한\n화면', text: '처음 써도 *설명 없이* 씁니다.' }, { icon: 'heart', title: '직접\n답장', text: '만든 사람이 *직접* 답합니다.' }, { icon: 'clock', title: '빠른\n업데이트', text: '2주마다 *한 번*.' }, { icon: 'leaf', title: '광고\n없음', text: '광고 없이 *작은 구독료*로.' }] },
    { type: 'growth', title: '숫자로 본 3년', items: [['4.2만', '한 달 쓰는 사람', '2026년 12월'], ['78회', '업데이트', '3년 동안'], ['4.8', '앱 평점', '리뷰 3,100개'], ['3년', '스튜디오 경험', '2023년부터']] },
    { type: 'steps6', title: '앱이 나오는 길', lead: '편지 한 통이\n기능이 되기까지', icon: 'bulb', items: [['편지 읽기', '매주 *쓰는 사람 편지*'], ['고르기', '가장 많이 나온 *한 가지*'], ['그리기', '종이에 *세 가지* 화면'], ['만들기', '2주 안에 *작게*'], ['물어보기', '편지 쓴 사람에게 *먼저*']] },
    { type: 'icon4', title: '우리가 일하는 방식', items: [['작게 내기', '큰 기능도 *작게 나눠* 2주마다 냅니다.', 'box'], ['직접 답하기', '편지에는 *만든 사람이* 답합니다.', 'heart'], ['숫자 보기', '누른 횟수와 *그만둔 화면*을 봅니다.', 'chart'], ['쉬는 날', '금요일 오후는 *기록만* 합니다.', 'clock']] },
    { type: 'thanks', title: '들어 주셔서\n감사합니다', sub: '오늘의 한 줄, 한줄랩에 남겨 주세요.', who: '한줄랩', mail: 'hi@oneline.app', tel: '010-0000-0000' },
  ],
};
const only = process.argv[2];
for (const [n, pages] of Object.entries(D)) {
  if (only && only !== n) continue;
  const r = await renderWith((p) => pageHtml(T[n], p), pages, `/home/claude/canag/workspace/pt/c04/${n}`);
  console.log(n, r.length, '넘침', r.filter((x) => x.over).map((x) => x.png.split('/').pop() + ':' + x.over).join(' ') || '없음');
}
