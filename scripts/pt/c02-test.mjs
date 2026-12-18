// 콘셉트 c02 검증: 원본에 없는 "완료 보고" 3개. 색은 한 가지 색의 진하기 단계(내용에서 고름).
import fs from 'fs';
import { renderWith } from './ptkit.mjs';
import { pageHtml } from './c02.mjs';
const W = '/home/claude/canag/workspace/photos';
function pic(n, pre) { const f = fs.readdirSync(`${W}/${n}`).find((x) => x.startsWith(pre)); const c = JSON.parse(fs.readFileSync(`${W}/${n}/candidates.json`)); const items = Array.isArray(c) ? c : c.items || c.candidates || [];
  const id = f.split('-').slice(1).join('-').replace(/\.[a-z]+$/, '').split('_').slice(1).join('_'); const m = items.find((x) => JSON.stringify(x).includes(id)); return [`${W}/${n}/${f}`, m ? 'Photo: ' + (m.credit || '').split(' To view')[0] : ''];
}
const T = {
  cafe: { d0: '#24150d', d1: '#4a2c1b', main: '#9a6440', tint: '#e8d6c6', tint2: '#f7efe8', gray: '#f3f0ed', text: '#2d2420', sub: '#8b7d74', head: 'Noto Sans KR', body: 'Noto Sans KR', latin: 'Poppins', brand: 'BEAN NOTE' },
  library: { d0: '#0c2419', d1: '#1b4633', main: '#2f8059', tint: '#cfe6d9', tint2: '#eef7f1', gray: '#f1f4f2', text: '#1f2b25', sub: '#7d8c84', head: 'Gowun Batang', body: 'Noto Sans KR', latin: 'Source Sans 3', brand: 'TREE LIBRARY' },
  festival: { d0: '#2c0817', d1: '#5e1030', main: '#d22d5c', tint: '#f6cfdb', tint2: '#fdf0f4', gray: '#f5f1f3', text: '#2e1f25', sub: '#8e7a82', head: 'Do Hyeon', body: 'IBM Plex Sans KR', latin: 'Poppins', brand: 'STARLIGHT FEST' },
};
const [cafeP, cafeC] = pic('pt-cafe', '04'), [libP, libC] = pic('pt-library2', '01'), [lib2P] = pic('pt-library2', '06'), [fesP, fesC] = pic('pt-festival', '01');
const D = {
  cafe: [
    { type: 'cover', icon: 'heart', label: '동네 카페 ‘빈노트’', title: '주문 앱 리뉴얼 완료 보고', sub: '줄 서지 않고, 기다리지 않고', date: '2026. 12', who: '앱 리뉴얼 팀' },
    { type: 'toc', lead: '석 달 동안 바꾼 것과\n*숫자로 확인한 것*을 정리했습니다.', items: ['리뉴얼 개요', '일정과 방법', '바뀐 화면', '결과 숫자', '남은 과제'] },
    { type: 'photo_info', title: '석 달 만에\n*주문 앱*을 새로', rows: [['기간', '2026. 9 ~ 11월 (3개월)'], ['범위', '메뉴 · 주문 · *적립* 화면'], ['참여', '사장 1 · 직원 2 · 개발 1'], ['예산', '*480만 원*']], boxes: ['미리 주문 비율 *12% → 41%*', '점심 대기 *평균 6분 단축*'], photo: cafeP, credit: cafeC },
    { type: 'flow_v', title: '왜 *다시* 만들었나', lead: '손님 말과 매장 숫자에서 시작했습니다.', steps: [{ k: '문제', text: '점심 12시~1시, 주문 줄이 *평균 9분*' }, { k: '원인', text: '앱에서 주문하려면 *다섯 번* 눌러야 함' }], sum: '세 번 안에 주문이 끝나도록 *처음부터 다시*' },
    { type: 'branch', title: '무엇을 바꿨나', root: '주문을 *세 번* 안에', kids: [{ title: '메뉴', items: ['자주 먹는 메뉴 맨 위', '사진 크게'] }, { title: '주문', items: ['옵션 한 화면에', '*픽업 시간* 고르기'] }, { title: '적립', items: ['도장 자동', '쿠폰 한 번에'] }] },
    { type: 'side_ring3', no: '02', sec: '일정과 방법', title: '손님 · 직원 · 숫자\n세 가지로 확인', items: [{ title: '손님 테스트', text: '매주 단골 5명에게 *직접 써 보기*' }, { title: '직원 의견', text: '주문이 몰리는 *점심 화면*부터' }, { title: '숫자 보기', text: '누른 횟수와 *주문 완료율*' }] },
    { type: 'timeline4', no: '02', sec: '일정과 방법', title: '석 달 일정을\n*계획대로* 끝냈습니다', slogan: '*세 번 누르면* 커피가 나오는 앱', items: [{ date: '9월 1주', title: '손님 인터뷰', text: '단골 20명에게 묻기' }, { date: '9월 4주', title: '화면 설계', text: '종이로 먼저 그려 보기' }, { date: '10월', title: '만들기', text: '매주 직원이 써 보기' }, { date: '11월', title: '새 앱 열기', text: '옛 앱과 2주 함께 운영' }] },
    { type: 'cards4', no: '03', sec: '바뀐 화면', title: '새로 만든 화면 네 가지', items: [{ title: '메뉴', icon: 'star', text: '자주 먹는 메뉴가 맨 위' }, { title: '주문', icon: 'box', text: '옵션을 한 화면에서' }, { title: '픽업', icon: 'clock', text: '찾으러 올 시간 고르기' }, { title: '적립', icon: 'heart', text: '도장이 저절로 쌓임' }], sum: '네 화면 모두 *엄지 하나로* 누를 수 있게 아래쪽에 버튼을 모았습니다' },
    { type: 'shot_explain', no: '03', sec: '바뀐 화면', title: '주문 화면 하나로\n*고르고 · 담고 · 결제*', phone: { title: '오늘의 주문', card: ['픽업 12:20', '₩ 9,800'], rows: [['heart', '라떼 (따뜻하게)', '₩4,800'], ['star', '소금 크림 라떼', '₩5,000'], ['clock', '픽업 시간', '12:20']], button: '주문하기' }, head: '한 화면 주문', text: '메뉴 · 옵션 · 픽업 시간을 *한 화면*에서 정하고 바로 결제합니다.', sum: '누르는 횟수 *5번 → 3번*' },
    { type: 'process4', no: '03', sec: '바뀐 화면', title: '매주 한 바퀴씩\n*만들고 · 써 보고 · 고치기*', label: '한 주의 순서', steps: [{ title: '듣기', icon: 'people', note: '월요일 손님 의견' }, { title: '그리기', icon: 'bulb', on: true, note: '화요일 화면 수정' }, { title: '만들기', icon: 'box', on: true, note: '수~목 개발' }, { title: '써 보기', icon: 'heart', note: '금요일 직원 시험' }], sum: '석 달 동안 *열두 바퀴* — 매주 고친 것이 쌓였습니다' },
    { type: 'side_hub4', no: '03', sec: '바뀐 화면', title: '앱 하나에\n네 가지를 모았다', center: '빈노트 앱', items: [{ title: '주문', text: '세 번 눌러 끝' }, { title: '적립', text: '도장 자동 적립' }, { title: '알림', text: '커피가 나오면 진동' }, { title: '선물', text: '쿠폰 보내기' }] },
    { type: 'side_grid4', no: '03', sec: '바뀐 화면', title: '열기 전에\n네 번 확인했다', items: [{ icon: 'people', title: '단골 시험', text: '20명이 직접 주문' }, { icon: 'clock', title: '점심 시험', text: '12시에 30건 동시 주문' }, { icon: 'star', title: '글씨 크기', text: '부모님 세대도 읽히게' }, { icon: 'heart', title: '결제 시험', text: '카드 · 간편결제 모두' }] },
    { type: 'rows3', no: '04', sec: '결과 숫자', title: '화면별 결과', rows: [{ icon: 'box', name: '주문', text: '누르는 횟수가 *5번에서 3번*으로. 주문 완료율이 62%에서 *88%*로 올랐습니다.' }, { icon: 'heart', name: '적립', text: '도장을 직원이 찍지 않아도 *저절로* 쌓여 계산대가 빨라졌습니다.' }, { icon: 'clock', name: '픽업', text: '찾으러 올 시간을 고르니 *식은 커피*가 줄었습니다.' }] },
    { type: 'issues', no: '04', sec: '결과 숫자', title: '세 가지 문제를\n*일주일 안에* 해결', cols: ['생긴 문제', '해결한 방법', '걸린 시간'], rows: [['결제 오류', '첫 주 간편결제 *3%*가 실패', '결제 순서를 바꾸고 다시 시도 버튼 추가', .4, '3일'], ['글씨 작음', '50대 손님이 *메뉴가 안 보인다*', '글씨 크게 보기 단추를 맨 위에', .6, '5일'], ['알림 늦음', '커피가 나왔는데 *1분 늦게* 알림', '알림을 매장 기기에서 바로 보내기', .7, '6일']] },
    { type: 'before_after', no: '04', sec: '결과 숫자', title: '리뉴얼 전과 후', rows: [['주문까지 5번 누르기', '3번이면 주문 끝'], ['점심 줄 평균 9분', '평균 3분'], ['도장은 직원이 찍기', '저절로 적립'], ['미리 주문 12%', '미리 주문 41%']], sum: '가장 큰 변화는 *점심 줄*이 짧아진 것입니다' },
    { type: 'eval2', panels: [{ icon: 'star', k: '정리', lines: ['석 달 계획대로 주문 · 적립 · 픽업 화면을 새로 열었고,', '미리 주문 *41%*, 점심 대기 *3분*을 기록했습니다.'] }, { icon: 'bulb', k: '다음에', lines: ['*단체 주문*(10잔 이상) 화면이 필요합니다', '*메뉴 사진*을 계절마다 바꿉니다'] }] },
    { type: 'ring_compare', no: '05', sec: '남은 과제', title: '열고 한 달 뒤', left: { label: '미리 주문 비율', vals: [12, 41], caps: ['리뉴얼 전', '한 달 뒤'], sum: '점심 손님의 *절반 가까이*가 미리 주문' }, right: { label: '하루 주문 실수', what: '주문 실수', unit: '건', vals: ['7', '1'], caps: ['리뉴얼 전', '한 달 뒤'], sum: '말로 받던 주문이 줄어 *실수도 줄었습니다*' } },
    { type: 'roadmap', no: '05', sec: '남은 과제', title: '단기 과제와 다음 과제', ticks: 12, phases: [[0, 6, '단기 (3개월)'], [6, 12, '다음 (6개월)']], bars: [[0, 3, '메뉴 사진 바꾸기'], [1, 5, '단체 주문 화면'], [3, 7, '선물 쿠폰'], [6, 9, '두 번째 매장 연결'], [8, 12, '정기 구독 커피']], sum: '먼저 *단체 주문*부터 — 회사 손님 문의가 가장 많았습니다' },
  ],
  library: [
    { type: 'cover', icon: 'leaf', label: '나무숲 작은도서관', title: '리모델링 완료 보고', sub: '책장 사이에 햇빛을 들이다', date: '2026. 12', who: '도서관 운영위원회' },
    { type: 'toc', lead: '여섯 달 공사를 마치고\n*다시 문을 열었습니다*.', items: ['공사 개요', '일정', '바뀐 공간', '이용 숫자', '앞으로'] },
    { type: 'photo_info', title: '여섯 달,\n*공간을 새로*', rows: [['기간', '2026. 5 ~ 10월'], ['면적', '열람실 *240㎡*'], ['예산', '구청 지원 *1억 2천*'], ['책', '*1만 8천 권* 다시 정리']], boxes: ['좌석 *48 → 72석*', '어린이 방 *새로*'], photo: libP, credit: libC },
    { type: 'flow_v', title: '왜 *고쳤나*', lead: '주민 설문 312명의 답에서 시작했습니다.', steps: [{ k: '문제', text: '열람실이 *어둡고* 자리가 늘 모자람' }, { k: '원인', text: '창을 책장이 *막고* 있었음' }], sum: '책장을 안쪽으로, *창은 사람에게*' },
    { type: 'branch', title: '무엇을 바꿨나', root: '*햇빛*과 *자리*를 늘리기', kids: [{ title: '책장', items: ['창가에서 안쪽으로', '낮은 책장'] }, { title: '자리', items: ['창가 긴 책상', '*24석* 추가'] }, { title: '어린이', items: ['신발 벗는 방', '그림책 벽'] }] },
    { type: 'side_ring3', no: '02', sec: '일정', title: '주민 · 사서 · 아이들\n세 번 물었다', items: [{ title: '주민 설문', text: '*312명*이 답함' }, { title: '사서 회의', text: '책 옮기는 *동선*부터' }, { title: '아이 그림', text: '어린이 방을 *아이들이* 그림' }] },
    { type: 'timeline4', no: '02', sec: '일정', title: '여섯 달 공사를\n*계획대로* 마쳤습니다', slogan: '*창은 사람에게*, 책은 안쪽으로', items: [{ date: '5월', title: '책 옮기기', text: '1만 8천 권 임시 보관' }, { date: '6~7월', title: '공사', text: '책장 · 창 · 바닥' }, { date: '8~9월', title: '가구', text: '긴 책상 · 어린이 방' }, { date: '10월', title: '다시 열기', text: '주민 초대 행사' }] },
    { type: 'cards4', no: '03', sec: '바뀐 공간', title: '새로 생긴 공간 네 곳', items: [{ title: '창가 자리', photo: lib2P, text: '긴 책상 24석' }, { title: '낮은 책장', icon: 'box', text: '눈높이에 맞춘 높이' }, { title: '어린이 방', icon: 'heart', text: '신발 벗고 앉기' }, { title: '모임 방', icon: 'people', text: '독서 모임 예약' }], sum: '네 곳 모두 *창에서 들어오는 빛*을 기준으로 자리를 정했습니다' },
    { type: 'shot_explain', no: '03', sec: '바뀐 공간', title: '책장은 안쪽으로,\n*창가는 사람에게*', photo: libP, credit: libC, head: '책장 옮기기', text: '창을 막던 책장 *14개*를 안쪽 벽으로 옮겼습니다.', sum: '열람실 밝기 *두 배*' },
    { type: 'process4', no: '03', sec: '바뀐 공간', title: '책 1만 8천 권을\n*번호 순서대로* 다시', label: '책 정리 순서', steps: [{ title: '포장', icon: 'box', note: '책장 번호로 상자' }, { title: '보관', icon: 'clock', on: true, note: '석 달 임시 창고' }, { title: '정리', icon: 'star', on: true, note: '자원봉사 40명' }, { title: '확인', icon: 'chart', note: '빠진 책 12권' }], sum: '자원봉사 *40명*이 이틀 만에 다시 꽂았습니다' },
    { type: 'side_hub4', no: '03', sec: '바뀐 공간', title: '도서관 하나에\n네 가지 방', center: '나무숲 도서관', items: [{ title: '열람실', text: '창가 72석' }, { title: '어린이 방', text: '그림책 2천 권' }, { title: '모임 방', text: '8명 · 예약제' }, { title: '책 반납함', text: '24시간' }] },
    { type: 'side_grid4', no: '03', sec: '바뀐 공간', title: '열기 전에\n네 가지를 확인', items: [{ icon: 'leaf', title: '공기', text: '새 가구 냄새 측정' }, { icon: 'star', title: '밝기', text: '책상 위 밝기 두 배' }, { icon: 'people', title: '휠체어', text: '모든 통로 1.2m' }, { icon: 'heart', title: '어린이 안전', text: '모서리 덮개' }] },
    { type: 'rows3', no: '04', sec: '이용 숫자', title: '공간별 결과', rows: [{ icon: 'box', name: '열람실', text: '자리가 *48석에서 72석*으로. 주말 빈자리 기다림이 사라졌습니다.' }, { icon: 'heart', name: '어린이 방', text: '평일 오후 *아이들 방문*이 하루 평균 9명에서 26명으로.' }, { icon: 'people', name: '모임 방', text: '독서 모임 *11개*가 매달 예약하고 있습니다.' }] },
    { type: 'issues', no: '04', sec: '이용 숫자', title: '세 가지 문제를\n*빠르게* 해결', cols: ['생긴 문제', '해결한 방법', '걸린 시간'], rows: [['소리 울림', '높은 천장에서 *발소리*가 울림', '바닥에 얇은 매트, 천장에 흡음판', .5, '4일'], ['창가 더위', '오후 2시 창가가 *덥다*', '얇은 블라인드와 나무 그늘막', .7, '6일'], ['책 찾기', '책 위치가 바뀌어 *못 찾음*', '책장 번호 지도 붙이기', .3, '2일']] },
    { type: 'before_after', no: '04', sec: '이용 숫자', title: '공사 전과 후', rows: [['좌석 48석', '좌석 72석'], ['창을 막은 책장', '창가는 긴 책상'], ['어린이 책은 구석', '신발 벗는 어린이 방'], ['하루 방문 140명', '하루 방문 230명']], sum: '가장 큰 변화는 *빛*입니다 — 책상 위 밝기가 두 배' },
    { type: 'eval2', panels: [{ icon: 'leaf', k: '정리', lines: ['여섯 달 계획대로 공사를 마치고 좌석 *72석*,', '하루 방문 *230명*으로 다시 문을 열었습니다.'] }, { icon: 'bulb', k: '다음에', lines: ['*저녁 9시*까지 여는 날을 늘립니다', '어린이 방 *책 읽어 주기*를 매주 합니다'] }] },
    { type: 'ring_compare', no: '05', sec: '앞으로', title: '다시 열고 두 달 뒤', left: { label: '주말 좌석 사용률', vals: [96, 71], caps: ['공사 전', '두 달 뒤'], sum: '자리가 늘어 *기다리지 않고* 앉습니다' }, right: { label: '어린이 방문', what: '하루 평균', unit: '명', vals: ['9', '26'], caps: ['공사 전', '두 달 뒤'], sum: '평일 오후 *아이들*이 세 배' } },
    { type: 'roadmap', no: '05', sec: '앞으로', title: '다음 여섯 달', ticks: 12, phases: [[0, 6, '1단계 (상반기)'], [6, 12, '2단계 (하반기)']], bars: [[0, 3, '저녁 운영 늘리기'], [1, 5, '책 읽어 주기'], [3, 7, '옥상 정원 의자'], [6, 10, '어르신 큰 글씨 책'], [8, 12, '동네 작가 전시']], sum: '먼저 *저녁 운영* — 직장인 요청이 가장 많았습니다' },
  ],
  festival: [
    { type: 'cover', icon: 'star', label: '한빛고 학생회', title: '별빛제 운영 결과 보고', sub: '이틀 동안 운동장에 불을 켰다', date: '2026. 11', who: '학생회 축제부' },
    { type: 'toc', lead: '처음으로 *밤까지* 연 축제,\n무엇이 잘 됐는지 정리했습니다.', items: ['축제 개요', '준비 과정', '부스와 무대', '숫자로 본 결과', '내년에는'] },
    { type: 'photo_info', title: '처음으로\n*밤 9시까지*', rows: [['날짜', '11월 14~15일 (이틀)'], ['장소', '운동장 · 체육관'], ['부스', '반별 *24개*'], ['예산', '*620만 원*']], boxes: ['방문 *1,860명*', '쓰레기 *30% 줄임*'], photo: fesP, credit: fesC },
    { type: 'flow_v', title: '왜 *밤까지* 열었나', lead: '학생 설문 540명의 답에서 시작했습니다.', steps: [{ k: '문제', text: '낮 축제는 *가족*이 오기 어렵다' }, { k: '생각', text: '퇴근한 가족이 올 수 있는 *저녁 6시 이후*' }], sum: '불을 켜고 *밤 9시까지* 열기로' },
    { type: 'branch', title: '무엇을 준비했나', root: '*안전*하게 밤까지', kids: [{ title: '불빛', items: ['줄 전구 400m', '길마다 안내등'] }, { title: '안전', items: ['선생님 *20명* 순찰', '출구 네 곳'] }, { title: '쓰레기', items: ['다회용 컵', '분리 수거장 6곳'] }] },
    { type: 'side_ring3', no: '02', sec: '준비 과정', title: '학생 · 선생님 · 동네\n세 번 맞췄다', items: [{ title: '학생 회의', text: '반별 부스 *24개* 정하기' }, { title: '선생님 회의', text: '밤 *안전 계획*' }, { title: '동네 상점', text: '줄 전구 *빌려주기*' }] },
    { type: 'timeline4', no: '02', sec: '준비 과정', title: '두 달 준비를\n*계획대로* 마쳤습니다', slogan: '*밤에 켜지는* 우리 학교', items: [{ date: '9월', title: '설문', text: '540명 답' }, { date: '10월 1주', title: '부스 정하기', text: '반별 24개' }, { date: '10월 4주', title: '불빛 시험', text: '운동장 밤 점검' }, { date: '11월', title: '축제', text: '14~15일 이틀' }] },
    { type: 'cards4', no: '03', sec: '부스와 무대', title: '인기 부스 네 곳', items: [{ title: '별 사진관', photo: fesP, text: '줄 전구 앞 사진' }, { title: '야시장', icon: 'heart', text: '반별 먹거리' }, { title: '방탈출', icon: 'box', text: '과학실 30분' }, { title: '작은 무대', icon: 'star', text: '밴드 · 춤 12팀' }], sum: '사진관 줄이 가장 길었습니다 — *한 시간에 120팀*' },
    { type: 'shot_explain', no: '03', sec: '부스와 무대', title: '줄 전구 400m로\n*운동장을 밝히다*', photo: fesP, credit: fesC, head: '줄 전구', text: '동네 상점 *세 곳*이 빌려준 줄 전구로 길을 밝혔습니다.', sum: '빛 덕분에 *밤 9시까지* 안전하게' },
    { type: 'process4', no: '03', sec: '부스와 무대', title: '부스 하나가\n*열리기까지*', label: '부스 준비 순서', steps: [{ title: '아이디어', icon: 'bulb', note: '반 회의' }, { title: '심사', icon: 'chart', on: true, note: '학생회 안전 확인' }, { title: '준비', icon: 'box', on: true, note: '재료 · 연습' }, { title: '운영', icon: 'people', note: '두 조 교대' }], sum: '모든 부스가 *안전 확인표*를 통과해야 열었습니다' },
    { type: 'side_hub4', no: '03', sec: '부스와 무대', title: '운동장 하나에\n네 구역', center: '별빛제', items: [{ title: '무대', text: '체육관 앞' }, { title: '먹거리', text: '야시장 10곳' }, { title: '체험', text: '방탈출 · 공예' }, { title: '쉼터', text: '돗자리 · 담요' }] },
    { type: 'side_grid4', no: '03', sec: '부스와 무대', title: '밤 축제를 위해\n네 가지를 지켰다', items: [{ icon: 'people', title: '순찰', text: '선생님 20명 · 30분마다' }, { icon: 'flag', title: '출구', text: '네 곳 · 불 켜 두기' }, { icon: 'leaf', title: '다회용 컵', text: '컵 보증금 500원' }, { icon: 'heart', title: '쉼터', text: '추위에 담요 빌려주기' }] },
    { type: 'rows3', no: '04', sec: '숫자로 본 결과', title: '구역별 결과', rows: [{ icon: 'star', name: '무대', text: '공연 *12팀*, 저녁 7시 무대에 *가장 많은* 사람이 모였습니다.' }, { icon: 'heart', name: '먹거리', text: '다회용 컵으로 *일회용 컵 3천 개*를 쓰지 않았습니다.' }, { icon: 'people', name: '가족', text: '저녁 6시 이후 방문의 *절반*이 가족이었습니다.' }] },
    { type: 'issues', no: '04', sec: '숫자로 본 결과', title: '세 가지 문제를\n*그 자리에서* 해결', cols: ['생긴 문제', '해결한 방법', '걸린 시간'], rows: [['사진관 줄', '줄이 *한 시간* 넘게 늘어섬', '번호표를 나눠 주고 문자로 부르기', .3, '30분'], ['추위', '밤 8시 *기온 6도*', '쉼터 담요 · 따뜻한 차 부스', .5, '1시간'], ['길 찾기', '어두운 뒤뜰에서 *길을 헤맴*', '줄 전구를 출구 쪽으로 옮김', .4, '40분']] },
    { type: 'before_after', no: '04', sec: '숫자로 본 결과', title: '작년 축제와 올해', rows: [['오후 4시에 끝', '밤 9시까지'], ['방문 900명', '방문 1,860명'], ['일회용 컵', '다회용 컵 · 보증금'], ['가족 방문 적음', '저녁 방문 절반이 가족']], sum: '가장 큰 변화는 *가족*이 온 것입니다' },
    { type: 'eval2', panels: [{ icon: 'star', k: '정리', lines: ['처음으로 밤 9시까지 연 축제에 *1,860명*이 왔고,', '사고 없이 이틀을 마쳤습니다.'] }, { icon: 'bulb', k: '내년에', lines: ['사진관을 *두 곳*으로 늘립니다', '쉼터를 *체육관 안*에도 만듭니다'] }] },
    { type: 'ring_compare', no: '05', sec: '내년에는', title: '설문으로 본 만족도', left: { label: '“다시 오고 싶다”', vals: [64, 91], caps: ['작년', '올해'], sum: '밤 축제에 *열에 아홉*이 다시 오겠다고' }, right: { label: '쓰레기', what: '모은 쓰레기', unit: '봉', vals: ['42', '29'], caps: ['작년', '올해'], sum: '사람은 두 배, 쓰레기는 *30% 줄었습니다*' } },
    { type: 'roadmap', no: '05', sec: '내년에는', title: '내년 준비 순서', ticks: 12, phases: [[0, 6, '봄 학기'], [6, 12, '가을 학기']], bars: [[0, 3, '설문 다시 하기'], [2, 6, '줄 전구 사기'], [4, 8, '사진관 두 곳'], [7, 10, '부스 심사'], [9, 12, '별빛제 2회']], sum: '먼저 *줄 전구*를 학교 것으로 — 빌리는 데 가장 오래 걸렸습니다' },
  ],
};
const only = process.argv[2];
for (const [n, pages] of Object.entries(D)) {
  if (only && only !== n) continue;
  const r = await renderWith((p) => pageHtml(T[n], p), pages, `/home/claude/canag/workspace/pt/c02/${n}`);
  console.log(n, r.length, '넘침', r.filter((x) => x.over).map((x) => x.png.split('/').pop() + ':' + x.over).join(' ') || '없음');
}
