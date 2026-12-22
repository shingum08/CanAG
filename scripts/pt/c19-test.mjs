// 콘셉트 c19 검증: 원본(의료 기업 소개서)에 없는 새 내용 3개 — 동네 커피 로스터리 · 자전거 수리 공방 · 1인 앱 스튜디오(회사 소개서).
// 회사 · 사람 이름은 모두 가상, 숫자는 예시. 색은 내용에서(커피=짙은 커피색, 자전거=짙은 청록, 앱=짙은 남보라).
import fs from 'fs';
import { renderWith } from './ptkit.mjs';
import { pageHtml } from './c19.mjs';
const W = '/home/claude/canag/workspace/photos';
function pic(n, pre) { const f = fs.readdirSync(`${W}/${n}`).find((x) => x.startsWith(pre)); const c = JSON.parse(fs.readFileSync(`${W}/${n}/candidates.json`)); const items = Array.isArray(c) ? c : c.items || c.candidates || [];
  const id = f.replace(/^\d+-/, '').replace(/\.[a-z]+$/i, '').split('_').slice(1).join('_'); const m = items.find((x) => JSON.stringify(x).includes(id));
  const who = m ? ((m.credit || '').match(/by (.+?)(,| is| licensed|$)/) || [, m.creator || ''])[1] : ''; return { src: `${W}/${n}/${f}`, cr: `${(who || '작가 미상').trim()} (${m ? (m.license || '').toUpperCase() : 'CC'})` }; }
const cred = (ps) => 'Photo: ' + [...new Set(ps.map((p) => p.cr))].join(' · ');
const T = {
  coffee: { brand: 'DUSK ROASTERS', main: '#4a2f25', mid: '#8a5a43', soft: '#d9c2b0', grey: '#9b8f88', ink: '#1e1512', bgOut: '#e6e2df', head: 'IBM Plex Sans KR', body: 'Noto Sans KR' },
  bike: { brand: 'SPOKE LAB', main: '#174a52', mid: '#2f7f86', soft: '#bcdcdc', grey: '#8d9a9b', ink: '#10201f', bgOut: '#e2e8e8', head: 'Gothic A1', body: 'Noto Sans KR' },
  app: { brand: 'NIGHTOWL APPS', main: '#2b2a6b', mid: '#5b58b0', soft: '#cfcdf0', grey: '#9393a8', ink: '#161530', bgOut: '#e5e5ee', head: 'IBM Plex Sans KR', body: 'Noto Sans KR' },
};
const deck = (x, ps) => [
  { type: 'cover', t1: x.cover[0], t2: x.cover[1], sub: x.cover[2], badge: 'COMPANY INTRODUCTION', date: '2027년 3월', by: x.cover[3], photo: ps[0].src, credit: cred([ps[0]]) },
  { type: 'contents', lead: x.tocLead, items: x.toc, photo: ps[1].src, credit: cred([ps[1]]) },
  { type: 'overview', title: '회사 개요', facts: x.facts, cards: x.cards, nodes: x.nodes },
  { type: 'mission', title: '비전과 사명', lead: x.mLead, mission: x.mission, vision: x.vision, valuesTitle: '핵심 가치', values: x.values },
  { type: 'history', title: '걸어온 길', lead: x.hLead, rows: x.hist, photo: ps[2].src, credit: cred([ps[2]]) },
  { type: 'areas', title: '하는 일', lead: x.aLead, items: x.areas, photo: ps[3].src, credit: cred([ps[3]]) },
  { type: 'charts', title: '숫자로 본 한 해', lead: '숫자는 모두 예시입니다.', left: x.where, barT: x.barT, bars: x.bars, pieT: x.pieT, pie: x.pie },
  { type: 'pillar', title: x.pTitle, lead: x.pLead, items: x.strong, photo: ps[4].src, credit: cred([ps[4]]) },
  { type: 'stats', title: x.sTitle, lead: x.sLead, stats: x.stats, steps: x.steps },
  { type: 'closing', contacts: x.contacts, lead: x.cLead, badge: 'COMPANY INTRODUCTION', photo: ps[5].src, credit: cred([ps[5]]) },
];
const D = {
  coffee: deck({ cover: ['DUSK ROASTERS', '로스터리 소개서', '해 질 녘까지 볶고, 다음 날 아침 문 앞에 둡니다.', '로스팅팀'], tocLead: '작은 로스터리가 일하는 방식을 소개합니다.', toc: ['회사 소개 및 사람들', '하는 일', '콩과 볶기', '숫자로 본 한 해', '함께하는 곳'],
    facts: [['회사명', '더스크 로스터스'], ['사람', '7명'], ['문 연 해', '2021년'], ['볶는 양', '주 400kg (예시)'], ['거래처', '동네 카페 38곳']], cards: [['직접 고른 생두', '산지 네 곳과 해마다 직접 거래', 'leaf'], ['당일 로스팅', '주문받은 날 볶아 다음 날 배송', 'clock'], ['커피 교실', '한 달 두 번 동네 수업', 'people']],
    nodes: [['문 연 해', '2021년'], ['자리', '가상시 노을길'], ['대표', '서하람'], ['한 줄', '저녁에 볶는 집']],
    mLead: '우리가 매일 볶는 이유입니다.', mission: '한 잔에 산지의 계절을 그대로 담습니다.', vision: '동네마다 단골 로스터리가 있는 도시.', values: ['신선함', '정직한 거래', '꾸준함', '나눔'],
    hLead: '작은 볶음기 한 대에서 시작했습니다.', hist: [['2021', ['03. 5kg 볶음기 한 대로 시작', '09. 첫 거래 카페 3곳']], ['2023', ['05. 15kg 볶음기 들임', '11. 커피 교실 시작']], ['2025', ['04. 산지 직접 거래 4곳', '10. 거래 카페 30곳']], ['2027', ['03. 두 번째 작업장 (예정)']]],
    aLead: '볶고, 나누고, 가르칩니다.', areas: [['원두 납품', '동네 카페에 주 2회 볶은 원두를 배달합니다.'], ['정기 배송', '집으로 2주마다 200g 두 봉지를 보냅니다.'], ['커피 교실', '내리는 법 · 맛보는 법을 가르칩니다.'], ['맞춤 블렌드', '카페마다 맞춘 블렌드를 만듭니다.'], ['생두 나눔', '작은 로스터리와 생두를 나눕니다.']],
    where: [['노을동', '거래 카페 14곳'], ['강변동', '거래 카페 11곳'], ['언덕동', '거래 카페 9곳']], barT: '분기별 납품(kg)', bars: [['1분기', 3.6, '3.6t'], ['2분기', 4.2, '4.2t'], ['3분기', 4.8, '4.8t'], ['4분기', 5.5, '5.5t']], pieT: '판매 길', pie: [62, '카페 납품', '정기 배송'],
    pTitle: '우리가 잘하는 것', pLead: '세 가지만 잘하려고 합니다.', strong: [['산지 직접 거래', '생두를 산지에서 직접 사서 값을 정직하게 나눕니다.'], ['다음 날 도착', '볶은 지 하루 안에 카페 문 앞에 둡니다.'], ['맛 기록', '볶을 때마다 온도 곡선과 맛을 적어 둡니다.']],
    sTitle: '새 볶음기 준비', sLead: '두 번째 작업장을 여는 순서입니다.', stats: [['한 해 볶은 양', '18t'], ['거래 카페', '38곳'], ['교실 수강생', '420명']], steps: [['자리 찾기', '2026 Q3 완료', '강변동 작업장 계약'], ['볶음기 설치', '2027 Q1', '30kg 볶음기 · 연기 거르개'], ['시험 볶기', '2027 Q2', '블렌드 맛 맞추기'], ['문 열기', '2027 Q3', '두 번째 작업장 시작']],
    contacts: [['Email', 'hello@dusk.example'], ['Phone', '02-0000-0000 · 평일 09:00~18:00'], ['Web', 'dusk.example — 원두 목록 · 교실 신청']], cLead: '납품 · 교실 문의는 메일로 주세요. 맛보기 원두를 함께 보내 드립니다.' }, [pic('pt-cafe', '01'), pic('pt-cafe', '02'), pic('pt-cafe', '04'), pic('pt-cafe', '05'), pic('pt-cafe', '04'), pic('pt-cafe', '01')]),
  bike: deck({ cover: ['SPOKE LAB', '자전거 공방 소개서', '고장 난 자전거를 다시 길 위로 보냅니다.', '정비팀'], tocLead: '동네 자전거 공방을 소개합니다.', toc: ['공방 소개', '하는 일', '정비 과정', '숫자로 본 한 해', '함께하는 곳'],
    facts: [['회사명', '스포크 랩'], ['사람', '5명'], ['문 연 해', '2019년'], ['한 해 정비', '2,300대 (예시)'], ['자리', '가상시 바큇길']], cards: [['당일 수리', '펑크 · 체인은 그날 고칩니다', 'clock'], ['중고 되살리기', '버려진 자전거를 고쳐 나눕니다', 'leaf'], ['정비 교실', '타는 사람이 직접 고치게', 'people']],
    nodes: [['문 연 해', '2019년'], ['자리', '가상시 바큇길'], ['대표', '문이건'], ['한 줄', '길 위로 다시']],
    mLead: '공방이 하는 일의 이유입니다.', mission: '누구나 자전거를 오래 탈 수 있게 돕습니다.', vision: '버려지는 자전거가 없는 동네.', values: ['안전', '오래 쓰기', '쉬운 설명', '이웃'],
    hLead: '골목 작은 차고에서 시작했습니다.', hist: [['2019', ['04. 차고 공방 문 엶', '08. 첫 정비 교실']], ['2021', ['06. 중고 자전거 나눔 시작', '10. 정비사 3명으로']], ['2024', ['03. 지금 자리로 옮김', '09. 학교 자전거 점검 협약']], ['2027', ['04. 이동 정비차 (예정)']]],
    aLead: '고치고, 되살리고, 가르칩니다.', areas: [['정비', '브레이크 · 기어 · 바퀴를 점검하고 고칩니다.'], ['되살리기', '버려진 자전거를 고쳐 이웃에 나눕니다.'], ['정비 교실', '펑크 때우기부터 체인 갈기까지.'], ['학교 점검', '학교 자전거를 학기마다 봅니다.'], ['맞춤 조립', '몸에 맞는 자전거를 조립합니다.']],
    where: [['바큇동', '정비 1,100대'], ['강가동', '정비 700대'], ['학교 3곳', '점검 500대']], barT: '분기별 정비(대)', bars: [['1분기', 380], ['2분기', 640], ['3분기', 720], ['4분기', 560]], pieT: '정비 종류', pie: [55, '수리', '점검 · 조립'],
    pTitle: '공방의 힘', pLead: '작지만 빠르고 꼼꼼합니다.', strong: [['당일 수리', '흔한 고장은 그날 고쳐 돌려 드립니다.'], ['사진 기록', '고친 곳을 사진으로 남겨 보내 드립니다.'], ['되살림 나눔', '한 해 120대를 고쳐 이웃에게 나눕니다.']],
    sTitle: '이동 정비차 준비', sLead: '공방이 직접 찾아가는 날을 준비합니다.', stats: [['한 해 정비', '2,300대'], ['되살린 자전거', '120대'], ['교실 수강생', '310명']], steps: [['차 고르기', '2026 Q4 완료', '작은 화물차 한 대'], ['장비 싣기', '2027 Q1', '작업대 · 공기 펌프'], ['시험 운행', '2027 Q2', '학교 두 곳'], ['정식 운행', '2027 Q3', '주 3회 동네 순회']],
    contacts: [['Email', 'fix@spoke.example'], ['Phone', '02-0000-0000 · 화~일 10:00~19:00'], ['Web', 'spoke.example — 예약 · 교실 신청']], cLead: '정비 예약과 학교 점검 문의를 받습니다. 사진을 보내 주시면 먼저 살펴봅니다.' }, [pic('pt-bike', '01'), pic('pt-bike', '02'), pic('pt-bike', '03'), pic('pt-bike', '04'), pic('pt-bike', '05'), pic('pt-bike', '06')]),
  app: deck({ cover: ['NIGHTOWL APPS', '앱 스튜디오 소개서', '밤에도 켜 두고 싶은 작은 앱을 만듭니다.', '제작팀'], tocLead: '세 사람이 만드는 앱 스튜디오입니다.', toc: ['스튜디오 소개', '만든 앱', '만드는 방식', '숫자로 본 한 해', '함께 일하기'],
    facts: [['회사명', '나이트아울 앱스'], ['사람', '3명'], ['문 연 해', '2022년'], ['만든 앱', '7개'], ['자리', '가상시 별빛로']], cards: [['작은 앱', '한 가지 일을 잘하는 앱', 'box'], ['빠른 고침', '문의 다음 날 고친 판 배포', 'clock'], ['쉬운 화면', '설명서 없이 쓰는 화면', 'bulb']],
    nodes: [['문 연 해', '2022년'], ['자리', '가상시 별빛로'], ['대표', '윤새벽'], ['한 줄', '작고 오래 쓰는 앱']],
    mLead: '우리가 앱을 만드는 이유입니다.', mission: '하루의 작은 불편 하나를 덜어 드립니다.', vision: '설명서가 필요 없는 앱.', values: ['단순함', '빠른 고침', '배려', '꾸준함'],
    hLead: '밤마다 만든 첫 앱에서 시작했습니다.', hist: [['2022', ['02. 첫 앱 “물 마시기” 출시', '09. 스튜디오 등록']], ['2023', ['05. 동네 가게 예약 앱', '12. 사용자 1만 명']], ['2025', ['04. 접근성 다시 짜기', '10. 앱 7개']], ['2027', ['03. 가게용 묶음 (예정)']]],
    aLead: '앱을 만들고, 고치고, 함께 씁니다.', areas: [['내 앱', '생활 도구 앱을 직접 만들어 냅니다.'], ['가게 앱', '동네 가게 예약 · 주문 앱을 만듭니다.'], ['고치기', '오래된 앱을 다시 짜 줍니다.'], ['접근성 점검', '글자 크기 · 색 대비를 봅니다.'], ['작은 강의', '앱 만들기 첫걸음 강의.']],
    where: [['생활 앱', '사용자 2.1만 명'], ['가게 앱', '가게 46곳'], ['강의', '수강 180명']], barT: '분기별 새 사용자(명)', bars: [['1분기', 2.1, '2.1천'], ['2분기', 3.4, '3.4천'], ['3분기', 4.0, '4.0천'], ['4분기', 5.2, '5.2천']], pieT: '수입 길', pie: [48, '내 앱', '가게 앱 · 강의'],
    pTitle: '작아서 빠릅니다', pLead: '세 사람이라 결정이 빠릅니다.', strong: [['다음 날 고침', '문의가 오면 다음 날 고친 판을 냅니다.'], ['쉬운 화면', '처음 쓰는 사람과 함께 시험합니다.'], ['오래 돌봄', '출시한 앱을 3년 넘게 고칩니다.']],
    sTitle: '가게용 묶음 준비', sLead: '가게 앱을 한 번에 쓰는 묶음을 만듭니다.', stats: [['만든 앱', '7개'], ['사용자', '2.1만 명'], ['함께한 가게', '46곳']], steps: [['설계', '2026 Q4 완료', '가게 열 곳과 인터뷰'], ['시험판', '2027 Q1', '다섯 가게에서 시험'], ['다듬기', '2027 Q2', '문의 반영'], ['출시', '2027 Q3', '가게용 묶음 공개']],
    contacts: [['Email', 'hoot@nightowl.example'], ['Phone', '02-0000-0000 · 평일 13:00~22:00'], ['Web', 'nightowl.example — 앱 목록 · 문의']], cLead: '가게 앱이 필요하시면 하는 일을 세 줄로 적어 보내 주세요. 일주일 안에 답합니다.' }, [pic('pt-desk', '01'), pic('pt-desk', '02'), pic('pt-desk', '03'), pic('pt-desk', '04'), pic('pt-desk', '05'), pic('pt-desk', '06')]),
};
const only = process.argv[2];
for (const [n, pages] of Object.entries(D)) {
  if (only && only !== n) continue;
  const r = await renderWith((p) => pageHtml(T[n], p), pages, `/home/claude/canag/workspace/pt/c19/${n}`);
  console.log(n, r.length, '넘침', r.filter((x) => x.over).map((x) => x.png.split('/').pop() + ':' + x.over).join(' ') || '없음');
}
