// 콘셉트 c18 검증: 원본(병원 온보딩)에 없는 새 내용 3개 — 동네 도서관 자원봉사자 · 동네 빵집 새 제빵사 · 동네 꽃집 새 플로리스트.
// 기관 · 사람 이름은 모두 가상, 얼굴이 크게 나오는 사진은 쓰지 않음. 색은 내용에 맞춤(책=짙은 초록, 빵=밀 · 갈색, 꽃=꽃잎 분홍 · 잎 초록).
import fs from 'fs';
import { renderWith } from './ptkit.mjs';
import { pageHtml } from './c18.mjs';
const W = '/home/claude/canag/workspace/photos';
function pic(n, pre) { const f = fs.readdirSync(`${W}/${n}`).find((x) => x.startsWith(pre)); const c = JSON.parse(fs.readFileSync(`${W}/${n}/candidates.json`)); const items = Array.isArray(c) ? c : c.items || c.candidates || [];
  const id = f.replace(/^\d+-/, '').replace(/\.[a-z]+$/i, '').split('_').slice(1).join('_'); const m = items.find((x) => JSON.stringify(x).includes(id));
  const who = m ? ((m.credit || '').match(/by (.+?)(,| is| licensed|$)/) || [, m.creator || ''])[1] : ''; return { src: `${W}/${n}/${f}`, cr: `${(who || '작가 미상').trim()} (${m ? (m.license || '').toUpperCase() : 'CC'})` }; }
const cred = (ps) => 'Photo: ' + [...new Set(ps.map((p) => p.cr))].join(' · ');
const T = {
  lib: { brand: '솔빛도서관', main: '#2f7a6b', dark: '#1d5247', pale: '#eef5f2', pale2: '#b9d8cf', grey: '#5d6b68', ink: '#1f2a28', bgOut: '#e7eeeb', head: 'IBM Plex Sans KR', body: 'Noto Sans KR' },
  bread: { brand: '밀과결 베이커리', short: '밀과결', main: '#b07a3c', dark: '#6e4522', pale: '#f8f1e7', pale2: '#e6cfa9', grey: '#6b5f55', ink: '#2e2219', bgOut: '#efe8de', head: 'Gothic A1', body: 'Noto Sans KR' },
  flower: { brand: '들꽃가게 봄결', short: '봄결', main: '#c45b7c', dark: '#4f7a4a', pale: '#fbf1f4', pale2: '#efc6d3', grey: '#5f6b5c', ink: '#2b2326', bgOut: '#f1ebed', head: 'Gothic A1', body: 'Noto Sans KR' },
};
const lib = (ps) => [
  { type: 'cover', sub: '처음 오신 자원봉사자를 위한 안내', t1: '솔빛도서관', t2: '자원봉사 첫날', who: ['함께 읽는 솔빛도서관', '이용자지원팀'], meta: ['안내 담당', '2027.03.02'], photo: ps[0].src, credit: cred([ps[0]]) },
  { type: 'contents', sub: '오늘 안내 순서', photo: ps[1].src, credit: cred([ps[1]]), items: [['도서관 알기', ['층별 안내', '자료실 이용', '봉사 신청']], ['하는 일', ['책 정리', '반납 처리', '어린이실 돕기']], ['이용자 응대', ['길 안내', '조용한 공간', '분실물']], ['안전', ['비상구', '응급 연락', '마감 점검']]] },
  { type: 'about', kick: 'About Solbit Library', title: '책과 이웃을 잇는 동네 서재', desc: '솔빛도서관은 누구나 머물다 가는 열린 서재입니다.', secTitle: '도서관 개요', facts: [['문 연 해', '2009년'], ['자료', '책 8만 권 · 잡지 120종'], ['공간', '종합자료실 · 어린이실 · 열람실'], ['운영 시간', '09:00 ~ 22:00 (월요일 쉼)'], ['위치', '가상시 솔빛로 00']], pair: [['Mission', '누구나 책을 만나는 가까운 도서관'], ['Vision', '이웃이 서로 배우는 동네 서재']], quote: '조용히, 그러나 따뜻하게' },
  { type: 'rules', kick: 'Volunteer Guide', title: '봉사 전 꼭 알아 둘 것', desc: '즐거운 봉사를 위해 기본 약속을 확인해 주세요.', secA: '봉사 시간', big: '10:00 - 13:00', bigSub: '하루 3시간 · 중간 쉼 15분', secB: '기본 약속', cols: ['구분', '기본', '안내'], rows: [['출석', '봉사 수첩 기록', '시작 전 안내데스크에 서명'], ['복장', '편한 신발', '조끼는 도서관에서 빌려 드림'], ['휴대폰', '무음', '자료실 안에서는 통화하지 않음'], ['결석', '하루 전 연락', '대체 봉사자를 함께 찾음'], ['인계', '수첩에 메모', '못 끝낸 일은 다음 분께 적어 둠']], note: '봉사 시간은 신청한 요일에 따라 다를 수 있습니다.' },
  { type: 'dodont', kick: 'Reader Service', title: '이용자를 맞는 기본 태도', desc: '도서관은 조용히 머무는 곳입니다. 작은 목소리로 크게 돕습니다.', do: [['먼저 눈 맞추기', '"찾는 책이 있으세요?" 하고 작게 묻습니다.'], ['직접 데려가기', '서가 번호만 말하지 않고 함께 걸어갑니다.'], ['끝까지 기다리기', '고르는 동안 서두르지 않습니다.']], dont: [['큰 소리 안내', '멀리서 부르지 않고 가까이 가서 말합니다.'], ['개인 정보 묻기', '대출 기록을 다른 사람에게 말하지 않습니다.'], ['혼자 판단하기', '모르는 일은 직원에게 넘깁니다.']] },
  { type: 'process', kick: 'Book Shelving', title: '책 정리 네 단계', desc: '반납된 책이 제자리를 찾는 순서입니다.', steps: [['Sort', '나누기', '반납 수레의 책을 분류 번호로 나눕니다.', '000 ~ 900 번호대'], ['Check', '살피기', '찢어진 곳 · 낙서가 있는 책을 골라 냅니다.', '고칠 책은 노란 상자'], ['Shelve', '꽂기', '번호 순서대로 서가에 꽂습니다.', '왼쪽 위 → 오른쪽 아래'], ['Tidy', '맞추기', '책등을 앞쪽 끝에 가지런히 맞춥니다.', '마감 30분 전']] },
  { type: 'benefits', kick: 'Volunteer Benefits', title: '봉사자 혜택', desc: '함께해 주시는 분께 작은 고마움을 드립니다.', items: [['clock', '봉사 시간 인정', '봉사 포털 시간 기록'], ['star', '대출 늘리기', '한 번에 10권까지'], ['bulb', '독서 모임', '봉사자 모임 매달'], ['people', '함께 배우기', '사서 교육 참여'], ['heart', '감사 행사', '연말 봉사자의 밤'], ['flag', '추천서', '1년 이상 봉사 시']] },
  { type: 'closing', kick: 'Welcome to Solbit Library', t1: '오늘부터 함께', t2: '책 곁을 지켜요', who: ['솔빛도서관 이용자지원팀', '가상시 솔빛로 00'], meta: ['02-0000-0000', 'help@solbit.example'], photo: ps[2].src, credit: cred([ps[2]]) },
];
const bread = (ps) => [
  { type: 'cover', sub: '새로 온 제빵사를 위한 첫 주 안내', t1: '밀과결', t2: '첫 반죽 가이드', who: ['아침을 굽는 밀과결', '주방팀'], meta: ['안내 담당', '2027.04.01'], photo: ps[0].src, credit: cred([ps[0]]) },
  { type: 'contents', sub: '첫 주에 배울 것', photo: ps[1].src, credit: cred([ps[1]]), items: [['가게 알기', ['우리 빵', '하루 흐름', '팀 소개']], ['주방 규칙', ['위생', '재료 보관', '오븐']], ['손님 맞기', ['진열', '추천', '포장']], ['성장', ['반죽 연습', '새 빵 시식', '평가']]] },
  { type: 'org', kick: 'Our Team', title: '밀과결 사람들', desc: '작은 가게지만 맡은 일이 분명합니다.', top: '대표 제빵사', cols: [['반죽', ['발효 관리', '빵 반죽']], ['굽기', ['오븐 담당', '식힘 · 진열']], ['디저트', ['케이크', '쿠키']], ['매장', ['계산 · 포장', '주문 예약']]] },
  { type: 'timeline', kick: 'One Day in Bakery', title: '하루의 흐름', desc: '새벽 반죽부터 저녁 마감까지 시간을 맞춰 움직입니다.', cols: ['05시', '07시', '09시', '12시', '15시', '18시'], rowHead: '주방\n하루', bars: [['반죽 · 1차 발효', 0, 2], ['성형 · 굽기', 1, 3], ['진열 · 판매', 2, 6], ['다음 날 반죽 준비', 4, 6]], band: '★ 마감 기준 — 오븐 청소 · 재료 기록 · 남은 빵 나눔 상자' },
  { type: 'cards4', kick: 'Kitchen Hygiene', title: '주방 위생 네 가지', desc: '빵은 손으로 만듭니다. 손과 도구가 먼저 깨끗해야 합니다.', items: [['손 씻기', '반죽 전 · 화장실 뒤 · 돈 만진 뒤 30초.', 'heart'], ['머리 · 앞치마', '모자와 앞치마는 주방 안에서만 씁니다.', 'shoe'], ['재료 날짜', '연 날짜를 적고 오래된 것부터 씁니다.', 'clock'], ['도구 소독', '저울 · 칼 · 틀은 쓰고 바로 닦습니다.', 'box']], band: '깨끗한 주방은 맛보다 먼저 지키는 약속입니다.' },
  { type: 'cols3', kick: 'Emergency', title: '이럴 땐 이렇게', desc: '뜨거운 오븐과 칼을 쓰는 주방입니다. 당황하지 말고 순서대로.', cols: [['Burn', '화상', [['찬물 15분', '흐르는 찬물에 바로 식힙니다.'], ['보고', '작은 화상도 선배에게 알립니다.']]], ['Fire', '오븐 불', [['문 닫기', '오븐 문을 열지 말고 전원을 끕니다.'], ['소화기', '출입문 옆 소화기를 씁니다.']]], ['Cut', '베임', [['눌러 막기', '깨끗한 천으로 눌러 피를 멈춥니다.'], ['구급함', '선반 위 구급함을 씁니다.']]]] },
  { type: 'values', kick: 'Our Values', title: '우리가 굽는 마음', desc: '밀과결이 매일 지키는 네 가지입니다.', items: [['Honest', '정직', '좋은 재료만 씁니다.', 'leaf'], ['Daily', '매일', '오늘 구운 빵만 팝니다.', 'clock'], ['Warm', '따뜻함', '손님 이름을 기억합니다.', 'heart'], ['Together', '함께', '남은 빵은 이웃과 나눕니다.', 'people']] },
  { type: 'closing', kick: 'Welcome to Milgwagyeol', t1: '내일 아침의 빵을', t2: '함께 구워요', who: ['밀과결 베이커리 주방팀', '가상시 밀밭길 00'], meta: ['02-0000-0000', 'hello@milgyeol.example'], photo: ps[2].src, credit: cred([ps[2]]) },
];
const flower = (ps) => [
  { type: 'cover', sub: '새로 온 플로리스트를 위한 첫 주 안내', t1: '봄결 꽃집', t2: '첫 다발 가이드', who: ['계절을 묶는 봄결', '매장운영팀'], meta: ['안내 담당', '2027.03.15'], photo: ps[0].src, credit: cred([ps[0]]) },
  { type: 'contents', sub: '첫 주에 함께 볼 것', photo: ps[1].src, credit: cred([ps[1]]), items: [['가게 알기', ['계절 꽃', '하루 흐름', '단골']], ['꽃 다루기', ['물올림', '컨디셔닝', '보관']], ['손님 맞기', ['상담', '포장', '배달']], ['함께 크기', ['다발 연습', '꽃 시장', '평가']]] },
  { type: 'values', kick: 'Our Values', title: '꽃을 건네는 마음', desc: '봄결이 매일 지키는 네 가지입니다.', items: [['Season', '제철', '그 계절에 피는 꽃을 먼저 씁니다.', 'leaf'], ['Fresh', '싱싱함', '사흘 넘은 꽃은 팔지 않습니다.', 'clock'], ['Story', '이야기', '누구에게 주는지 먼저 묻습니다.', 'heart'], ['Kind', '다정함', '포장은 줄이고 마음은 더합니다.', 'people']] },
  { type: 'process', kick: 'Flower Care', title: '꽃이 들어오면 네 단계', desc: '시장에서 온 꽃이 진열대에 서기까지의 순서입니다.', steps: [['Unpack', '풀기', '상자를 열고 상한 꽃을 골라 냅니다.', '들어온 지 30분 안'], ['Cut', '자르기', '줄기 끝을 사선으로 2cm 자릅니다.', '물속에서 자르기'], ['Drink', '물올림', '찬물 통에 두 시간 세워 둡니다.', '그늘 · 서늘한 곳'], ['Display', '진열', '색이 비슷한 꽃끼리 모아 세웁니다.', '앞은 낮게 · 뒤는 높게']] },
  { type: 'about', kick: 'About Bomgyeol', title: '계절을 한 다발로 묶는 가게', desc: '봄결은 동네 골목의 작은 꽃집입니다.', secTitle: '가게 개요', facts: [['문 연 해', '2019년'], ['하루 다발', '평균 40다발 (예시)'], ['꽃 시장', '화 · 목 · 토 새벽'], ['영업 시간', '10:00 ~ 20:00 (일요일 쉼)'], ['위치', '가상시 들꽃길 00']], pair: [['Mission', '오늘의 마음을 꽃으로 전합니다'], ['Vision', '골목마다 꽃이 있는 동네']], quote: '작은 다발, 큰 마음' },
  { type: 'benefits', kick: 'Florist Benefits', title: '함께하는 분께', desc: '좋은 다발을 위해 가게가 돕습니다.', items: [['leaf', '꽃 시장 동행', '새벽 시장 함께 가기'], ['bulb', '수업비 지원', '한 해 두 번'], ['star', '내 다발 진열', '이달의 다발 코너'], ['clock', '쉬는 날', '명절 뒤 사흘'], ['heart', '꽃 선물', '생일에 한 다발'], ['people', '서로 배우기', '주 1회 다발 연습']] },
  { type: 'closing', kick: 'Welcome to Bomgyeol', t1: '오늘의 계절을', t2: '함께 묶어요', who: ['들꽃가게 봄결 매장운영팀', '가상시 들꽃길 00'], meta: ['02-0000-0000', 'hello@bomgyeol.example'], photo: ps[2].src, credit: cred([ps[2]]) },
];
const D = {
  lib: lib([pic('pt-library2', '01'), pic('pt-books', '02'), pic('pt-library2', '04')]),
  bread: bread([pic('pt-bakery', '01'), pic('pt-bakery', '03'), pic('pt-cake', '02')]),
  flower: flower([pic('pt-flowers', '01'), pic('pt-flowers', '03'), pic('pt-flowers', '06')]),
};
const only = process.argv[2];
for (const [n, pages] of Object.entries(D)) {
  if (only && only !== n) continue;
  const r = await renderWith((p) => pageHtml(T[n], p), pages, `/home/claude/canag/workspace/pt/c18/${n}`);
  console.log(n, r.length, '넘침', r.filter((x) => x.over).map((x) => x.png.split('/').pop() + ':' + x.over).join(' ') || '없음');
}
