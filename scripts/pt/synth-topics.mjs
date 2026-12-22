// PT 합성기 주제 묶음(12/22): 원본에 없는 새 주제. 쪽 내용 · 사진 · 주제 색(hue) · 어울리는 글꼴. 판 · 도형 짝(frame/shape)은 손으로 고른 1차 시험 짝.
import fs from 'fs';
const W = '/home/claude/canag/workspace/photos';
export function pic(n, pre) { const f = fs.readdirSync(`${W}/${n}`).find((x) => x.startsWith(pre)); const c = JSON.parse(fs.readFileSync(`${W}/${n}/candidates.json`)); const items = Array.isArray(c) ? c : c.items || c.candidates || [];
  const id = f.replace(/^\d+-/, '').replace(/\.[a-z]+$/i, '').split('_').slice(1).join('_'); const m = items.find((x) => JSON.stringify(x).includes(id));
  const who = m ? ((m.credit || '').match(/by (.+?)(,| is| licensed|$)/) || [, m.creator || ''])[1] : ''; return { src: `${W}/${n}/${f}`, cr: `Photo: ${(who || '작가 미상').trim()} (${m ? (m.license || '').toUpperCase() : 'CC'})` }; }

export const TOPICS = [
  { id: 'h1', frame: 'glass', shape: 'diamond', topic: '동네 수영장 여름 안전 교육', why: '물 · 여름 → 유리 물결 판, 안전 단계는 또렷한 마름모',
    t: { brand: '물결수영장', main: '#0f6e8c', mid: '#2fa3c4', soft: '#bfe6f2', soft2: '#9fd3e6', pale: '#eaf7fb', ink: '#0c2a36', ink2: '#3d5a66', accent: '#f2a33a', head: 'Gothic A1', body: 'Noto Sans KR' },
    photos: [pic('pt-sea', '02'), pic('pt-sea', '06')],
    pages: (ps) => [
      { type: 'cover', sub: '여름 시즌 안전요원 교육', t1: '물결수영장', t2: '여름 안전 가이드', lead: '즐거운 물놀이는 지켜보는 눈에서 시작합니다.', badge: 'SAFETY 2027', meta: '안전관리팀 · 2027.06.01', photo: ps[0].src, credit: ps[0].cr },
      { type: 'contents', kick: 'Contents', title: '오늘 배울 것', items: [['수영장 알기', '레인 · 깊이 · 시간표'], ['지켜보기', '구역 나눠 살피기'], ['위험 신호', '조용한 허우적임'], ['구조 순서', '부르고 · 던지고 · 들어가기'], ['응급 처치', '숨 · 맥 확인'], ['기록', '사고 일지 쓰기']] },
      { type: 'process', kick: 'Rescue Steps', title: '구조 네 단계', lead: '물에 들어가는 것은 마지막입니다.', steps: [['부르기', '호루라기 두 번, 이름을 부릅니다.', '10초 안'], ['던지기', '구명 튜브를 손 앞에 던집니다.', '머리 쪽 금지'], ['당기기', '줄을 천천히 당겨 벽으로.', '흔들지 않기'], ['들어가기', '두 사람이 함께 들어갑니다.', '혼자 금지']] },
      { type: 'center', kick: 'Watch Zones', title: '네 구역 나눠 보기', core: '한 사람 한 구역', items: [['얕은 물', '아이 · 처음 오는 분을 먼저 봅니다.'], ['깊은 물', '10초마다 머리 수를 셉니다.'], ['다이빙대', '한 번에 한 사람만.'], ['물 밖', '뛰는 사람 · 미끄러운 곳을 봅니다.']] },
      { type: 'compare', kick: 'Danger Signal', title: '허우적임은 조용합니다', a: ['흔한 생각', '소리치며 손을 흔든다', ['큰 소리로 도와 달라 한다', '손을 높이 흔든다', '멀리서도 눈에 띈다']], b: ['실제 모습', '조용히 가라앉는다', ['입이 물에 잠겨 소리가 없다', '팔로 물을 누른다', '머리가 뒤로 젖혀진다']] },
      { type: 'chart', kick: 'Last Summer', title: '지난여름 숫자', chartT: '달별 구조 출동(번, 예시)', hi: 2, bars: [['6월', 4], ['7월', 9], ['8월', 12], ['9월', 3]], notes: [['8월이 가장 많음', '오후 2~4시에 몰립니다.', 'clock'], ['아이가 절반', '얕은 물 구역을 늘립니다.', 'people'], ['큰 사고 0', '두 사람 구조 원칙 덕분.', 'heart']] },
      { type: 'closing', kick: 'Thank you', t1: '지켜보는 눈이', t2: '여름을 지킵니다', contacts: [['안전관리팀', '02-0000-0000'], ['메일', 'safe@mulgyeol.example']] },
    ] },
  { id: 'h2', frame: 'folder', shape: 'slant', topic: '작은 출판사 2027 출간 계획', why: '책 → 서류 폴더 탭(원고 묶음), 사선 띠는 책등 기울기',
    t: { brand: '여름책방 출판', main: '#24365c', mid: '#4b6596', soft: '#c9d3e6', soft2: '#aab8d4', pale: '#eef1f7', paper: '#f7f3ea', tab: '#e3dccb', bgOut: '#d9d3c4', ink: '#1b2335', ink2: '#4a5163', accent: '#b8472f', head: 'Hahmlet', body: 'Noto Sans KR', coverW: 500 },
    photos: [pic('pt-books', '01'), pic('pt-books', '03')],
    pages: (ps) => [
      { type: 'cover', tabs: ['PLAN', 'BOOKS', 'PEOPLE'], sub: '2027 출간 계획 회의', t1: '여름책방 출판', t2: '올해 펴낼 책들', lead: '작은 출판사가 한 해 동안 만들 여섯 권.', badge: 'PLAN 2027', meta: '편집팀 · 2027.01.10', photo: ps[0].src, credit: ps[0].cr, photoRight: 260 },
      { type: 'cards', tabs: ['PLAN', 'BOOKS', 'PEOPLE'], tabOn: 1, kick: 'BOOKS', title: '올해 펴낼 책', lead: '분야마다 두 권씩, 계절에 맞춰 냅니다.', items: [['산문 두 권', '바닷가 마을 이야기 · 걷기 일기', 'leaf'], ['그림책 두 권', '첫 동네 작가와 함께', 'heart'], ['번역 두 권', '옛 정원 책 · 손바느질 책', 'star']] },
      { type: 'process', tabs: ['PLAN', 'BOOKS', 'PEOPLE'], tabOn: 0, kick: 'FLOW', title: '한 권이 나오기까지', steps: [['원고', '작가와 석 달 동안 다듬습니다.', '1~3월'], ['편집', '교정 세 번, 제목 회의.', '4~5월'], ['디자인', '표지 시안 세 개 중 고르기.', '6월'], ['인쇄', '종이 고르고 인쇄소 확인.', '7월']] },
      { type: 'stats', tabs: ['PLAN', 'BOOKS', 'PEOPLE'], tabOn: 0, kick: 'NUMBERS', title: '지난해 숫자', items: [['BOOKS', '4권', '펴낸 책', '산문 2 · 그림책 2'], ['COPIES', '9천', '팔린 부수', '숫자는 예시'], ['EVENTS', '18번', '북토크', '동네 서점 12곳']] },
      { type: 'compare', tabs: ['PLAN', 'BOOKS', 'PEOPLE'], tabOn: 0, kick: 'CHANGE', title: '올해 바꾸는 것', a: ['지난해', '혼자 하던 일', ['표지 외부 맡김', '서점 연락은 대표만', '재고는 손으로 셈']], b: ['올해', '나눠 하는 일', ['표지는 디자이너와 함께', '서점마다 담당 한 명', '재고 표를 매주 확인']] },
      { type: 'photoText', tabs: ['PLAN', 'BOOKS', 'PEOPLE'], tabOn: 2, kick: 'PEOPLE', title: '함께 만드는 사람들', photo: ps[1].src, credit: ps[1].cr, items: [['편집 두 명', '원고와 교정을 맡습니다.'], ['디자이너 한 명', '표지와 본문 꼴을 맡습니다.'], ['서점 담당', '동네 서점 연락과 북토크.']] },
      { type: 'closing', tabs: ['PLAN', 'BOOKS', 'PEOPLE'], kick: 'See you in print', t1: '올해도', t2: '천천히, 좋은 책', contacts: [['편집팀', '02-0000-0000'], ['메일', 'edit@summerbook.example']] },
    ] },
  { id: 'h3', frame: 'halo', shape: 'polaroid', topic: '동네 플리마켓 가을 결산', why: '장터 사진 · 추억 → 폴라로이드, 부드러운 둥근 빛 판이 사진을 돋보이게',
    t: { brand: '골목장터', url: 'golmok.example', main: '#c0592f', mid: '#d98a3d', soft: '#f3d9c2', soft2: '#efc9a6', pale: '#fbf3ec', paper: '#fdf9f4', bgOut: '#efe6dc', ink: '#2e2018', ink2: '#6b5a4e', accent: '#e0a83c', head: 'Jua', body: 'Noto Sans KR', coverW: 400 },
    photos: [pic('pt-vintage', '01'), pic('pt-festival', '02'), pic('pt-vintage', '04')],
    pages: (ps) => [
      { type: 'cover', sub: '2026 가을 시즌 결산', t1: '골목장터', t2: '가을 이야기', lead: '열두 번의 토요일, 골목이 장터가 됐습니다.', badge: 'AUTUMN', meta: '운영팀 · 2026.12.05', photo: ps[0].src, credit: ps[0].cr },
      { type: 'stats', num: '01', title: '숫자로 본 가을', lead: '숫자는 모두 예시입니다.', items: [['SELLERS', '86팀', '참여 판매자', '처음 온 팀 31'], ['VISITORS', '1.2만', '다녀간 이웃', '토요일 평균 1천'], ['SHARE', '340kg', '다시 쓴 물건', '버려질 뻔한 옷 · 그릇']] },
      { type: 'photoText', num: '02', title: '가장 붐빈 순간', photo: ps[1].src, credit: ps[1].cr, items: [['10월 둘째 주', '음악 공연과 함께 가장 붐빔.'], ['어린이 장터', '아이가 직접 파는 칸이 인기.'], ['비 오는 날', '천막 덕분에 끝까지 열림.']] },
      { type: 'cards', num: '03', title: '잘한 것 · 아쉬운 것', items: [['잘한 것', '판매자 사전 모임으로 칸 배치가 빨라짐', 'star'], ['아쉬운 것', '쓰레기 분리 안내판이 부족', 'flag'], ['다음엔', '물 마시는 곳을 두 곳 더', 'bulb'], ['고마운 분', '골목 상인회 · 자원봉사 14명', 'heart']] },
      { type: 'center', num: '04', title: '겨울 장터 준비', core: '따뜻한 골목', items: [['장소', '실내 체육관 반쪽'], ['날짜', '12월 셋째 · 넷째 토요일'], ['새 칸', '뜨개 · 수선 칸'], ['나눔', '남은 물건은 나눔 상자로']] },
      { type: 'closing', kick: 'See you next season', t1: '다음 토요일에도', t2: '골목에서 만나요', contacts: [['운영팀', '010-0000-0000'], ['메일', 'hello@golmok.example']] },
    ] },
  { id: 'h4', frame: 'bracket', shape: 'pill', topic: '러닝 크루 상반기 결산', why: '달리기 기록표 → 대괄호 제목 · 바닥 화살 선(앞으로), 알약은 운동화 밑창처럼 둥글게',
    t: { brand: 'DAWN RUNNERS', main: '#e2542b', mid: '#f08a4b', soft: '#fbd3bd', soft2: '#f6b896', pale: '#fff3ec', paper: '#fffaf6', bgOut: '#f6ebe4', ink: '#2a1a14', ink2: '#6d5a52', accent: '#2b6fd6', head: 'Do Hyeon', body: 'Noto Sans KR', coverW: 400 },
    photos: [pic('pt-track', '04'), pic('pt-run', '03')],
    pages: (ps) => [
      { type: 'cover', shards: true, sub: '2027 상반기 결산 모임', t1: '새벽 러너스', t2: '반년의 발자국', lead: '여섯 달, 함께 달린 거리와 마음.', badge: 'H1 2027', meta: '운영진 · 2027.07.02', photo: ps[0].src, credit: ps[0].cr },
      { type: 'contents', page: '01', title: 'CONTENTS', items: [['우리 기록', '함께 달린 거리'], ['대회 참가', '하프 · 10km'], ['새 식구', '처음 온 러너'], ['하반기 계획', '가을 마라톤']] },
      { type: 'chart', page: '02', title: '달별 함께 달린 거리', lead: '숫자는 모두 예시입니다.', chartT: '달별 거리(km)', hi: 4, bars: [['1월', 420], ['2월', 380], ['3월', 610], ['4월', 720], ['5월', 810], ['6월', 690]], notes: [['5월 최고', '봄 대회 준비 덕분.', 'up'], ['새벽 6시', '평일 세 번 모임.', 'clock'], ['다친 사람 0', '준비 운동 10분 지킴.', 'heart']] },
      { type: 'process', page: '03', title: '처음 온 러너 네 걸음', steps: [['걷기', '첫 주는 빨리 걷기만.', '30분'], ['섞기', '1분 뛰고 2분 걷기.', '2~3주'], ['5km', '쉬지 않고 5km.', '한 달'], ['짝 달리기', '선배와 짝을 지어.', '두 달']] },
      { type: 'compare', page: '04', title: '하반기에 바꿀 것', a: ['상반기', '모두 같은 속도', ['한 줄로 같이 달림', '빠른 사람이 기다림', '기록은 각자']], b: ['하반기', '속도별 세 무리', ['느림 · 보통 · 빠름 무리', '무리마다 길잡이', '기록표를 함께 씀']] },
      { type: 'closing', shards: true, kick: 'Keep running', t1: '내일 새벽 6시', t2: '강변에서 만나요', contacts: [['운영진', '010-0000-0000'], ['메일', 'run@dawn.example']] },
    ] },
  { id: 'h5', frame: 'sheet', shape: 'orb', topic: '실내 식물 가게 정기 구독 제안', why: '식물 · 물방울 → 유리 구슬 도형, 차분한 흰 판(기관 서류 느낌)으로 제안서의 신뢰',
    t: { brand: '초록창고', main: '#2f7a4f', mid: '#5aa67a', soft: '#cfe8d8', soft2: '#b3dbc2', pale: '#eef7f1', bgOut: '#e5eee8', ink: '#16281e', ink2: '#4d6155', accent: '#d9a441', head: 'IBM Plex Sans KR', body: 'Noto Sans KR' },
    photos: [pic('pt-plants', '01'), pic('pt-plants', '04')],
    pages: (ps) => [
      { type: 'cover', sub: '사무실을 위한 식물 정기 구독', t1: '초록창고', t2: '한 달에 한 번, 초록', lead: '고르고, 들이고, 돌보는 일을 저희가 합니다.', badge: 'PROPOSAL', meta: '영업팀 · 2027.04', photo: ps[0].src, credit: ps[0].cr },
      { type: 'cards', kick: 'What we do', title: '구독에 들어 있는 것', lead: '사무실 크기에 맞춰 세 가지를 드립니다.', items: [['식물 고르기', '햇빛 · 바람에 맞는 식물 추천', 'leaf'], ['한 달 방문', '물 · 잎 · 흙을 직접 돌봄', 'clock'], ['바꿔 드리기', '시든 식물은 무료로 교체', 'heart']] },
      { type: 'process', kick: 'How it works', title: '시작하는 네 단계', steps: [['둘러보기', '사무실 빛과 자리를 봅니다.', '30분'], ['제안', '식물 목록 · 자리 그림.', '3일 안'], ['들이기', '화분째 옮겨 놓습니다.', '반나절'], ['돌보기', '한 달에 한 번 방문.', '매달']] },
      { type: 'stats', kick: 'Plans', title: '구독 세 가지', items: [['SMALL', '5개', '작은 사무실', '월 00만 원 (예시)'], ['MEDIUM', '12개', '보통 사무실', '월 00만 원 (예시)'], ['LARGE', '25개', '넓은 사무실', '월 00만 원 (예시)']] },
      { type: 'center', kick: 'Why plants', title: '식물이 바꾸는 것', core: '초록 한 칸', items: [['눈의 쉼', '화면 사이로 초록을 봅니다.'], ['대화', '물 주며 나누는 짧은 말.'], ['계절', '계절마다 바뀌는 잎.'], ['정성', '돌봄을 함께 나눕니다.']] },
      { type: 'closing', kick: 'Grow together', t1: '사무실에도', t2: '계절이 들어옵니다', contacts: [['영업팀', '02-0000-0000'], ['메일', 'green@chorok.example']] },
    ] },
  { id: 'h6', frame: 'slash', shape: 'pill', topic: '젤라또 가게 여름 신메뉴 제안', why: '둥근 컵 · 숟가락 → 알약 도형, 사선 띠로 여름의 속도감. 색은 초콜릿 + 피스타치오 (아치는 12/22 대표님 금지)',
    t: { brand: 'GELATO LUNA', main: '#5a3324', mid: '#7fae8a', soft: '#d8ead9', soft2: '#c4dfc7', pale: '#f6f9f3', bgOut: '#ece6df', ink: '#2a1a12', ink2: '#6a5a50', accent: '#f0a3b5', head: 'Gowun Dodum', body: 'Noto Sans KR', coverW: 400 },
    photos: [pic('pt-gelato', '01'), pic('pt-gelato', '04')],
    pages: (ps) => [
      { type: 'cover', sub: '2027 여름 신메뉴 회의', t1: '젤라또 루나', t2: '여름의 세 가지 맛', lead: '제철 과일로 만드는 세 가지 새 맛을 제안합니다.', badge: 'SUMMER', meta: '주방팀 · 2027.05.12', photo: ps[0].src, credit: ps[0].cr },
      { type: 'cards', kick: 'New Flavors', title: '새 맛 세 가지', lead: '모두 동네 과일 가게에서 받는 재료입니다.', items: [['복숭아 요거트', '여름 복숭아 + 새콤한 요거트', 'heart'], ['피스타치오 소금', '고소함 위에 소금 한 꼬집', 'star'], ['수박 민트', '씨 없는 수박 + 민트 잎', 'leaf']] },
      { type: 'process', kick: 'Kitchen', title: '한 통이 나오기까지', steps: [['고르기', '아침에 과일 맛보기.', '07시'], ['섞기', '베이스와 과일 섞기.', '08시'], ['얼리기', '천천히 저어 얼리기.', '40분'], ['진열', '맛 이름표 붙이기.', '11시']] },
      { type: 'chart', kick: 'Last Summer', title: '지난여름 많이 팔린 맛', chartT: '한 달 판매(컵, 예시)', hi: 1, bars: [['바닐라', 820], ['딸기', 760], ['초코', 690], ['레몬', 540]], notes: [['과일 맛이 오름', '7월부터 딸기가 바닐라를 따라잡음.', 'up'], ['오후 3시', '가장 붐비는 시간.', 'clock'], ['두 맛 컵', '절반이 두 맛을 고름.', 'people']] },
      { type: 'photoText', kick: 'Tasting', title: '맛보기 날', photo: ps[1].src, credit: ps[1].cr, items: [['6월 첫 토요일', '단골 30명과 맛보기.'], ['한 표씩', '가장 좋은 맛에 스티커.'], ['바로 반영', '표가 적은 맛은 다시 다듬기.']] },
      { type: 'closing', kick: 'Taste the summer', t1: '올여름은', t2: '세 가지 맛으로', contacts: [['주방팀', '02-0000-0000'], ['메일', 'scoop@luna.example']] },
    ] },
];
