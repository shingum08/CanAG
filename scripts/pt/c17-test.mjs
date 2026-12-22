// 콘셉트 c17 검증: 원본(요양병원 친절 가이드 3장)에 없는 새 내용 3개 — 카페 신입 바리스타 · 수영장 안전요원 · 꽃집 신입 플로리스트 가이드.
// 이름은 모두 가상. 색은 내용에서(카페=라테 베이지 + 짙은 커피, 수영장=물빛 하늘 + 짙은 바다, 꽃집=연분홍 + 짙은 장미), 고무줄은 짝색.
import fs from 'fs';
import { renderWith } from './ptkit.mjs';
import { pageHtml } from './c17.mjs';
const W = '/home/claude/canag/workspace/photos';
function pic(n, pre) { const f = fs.readdirSync(`${W}/${n}`).find((x) => x.startsWith(pre)); const c = JSON.parse(fs.readFileSync(`${W}/${n}/candidates.json`)); const items = Array.isArray(c) ? c : c.items || c.candidates || [];
  const id = f.replace(/^\d+-/, '').replace(/\.[a-z]+$/i, '').split('_').slice(1).join('_'); const m = items.find((x) => JSON.stringify(x).includes(id));
  const who = m ? ((m.credit || '').match(/by (.+?)(,| is| licensed|$)/) || [, m.creator || ''])[1] : ''; return { src: `${W}/${n}/${f}`, cr: `${(who || '작가 미상').trim()} (${m ? (m.license || '').toUpperCase() : 'CC'})` }; }
const cred = (ps) => 'Photo: ' + [...new Set(ps.map((p) => p.cr))].join(' · ');
const T = {
  cafe: { brand: '라떼정원 카페', en: 'LATTE GARDEN CAFE', c0: '#f3ede6', c1: '#e2d0bd', c2: '#a9744a', c3: '#4f3122', band: '#3f6f5a', ink: '#24170f', head: 'IBM Plex Sans KR', body: 'Noto Sans KR' },
  pool: { brand: '물결 수영장', en: 'MULGYEOL POOL', c0: '#eaf4f8', c1: '#bfe0ee', c2: '#2a8fb8', c3: '#164f6b', band: '#f08a3c', ink: '#0f2430', head: 'IBM Plex Sans KR', body: 'Noto Sans KR' },
  flower: { brand: '봄결 꽃집', en: 'BOMGYEOL FLOWERS', c0: '#fbf0f3', c1: '#f3cfdb', c2: '#cf5b86', c3: '#7c2347', band: '#5f8a4f', ink: '#2a1019', head: 'IBM Plex Sans KR', body: 'Noto Sans KR' },
};
const C = { a: pic('pt-cafe', '06'), b: pic('pt-cafe', '04'), c: pic('pt-cafe', '01') };
const P = { a: pic('pt-sea', '02'), b: pic('pt-sea', '06'), c: pic('pt-sea', '05') };
const F = { a: pic('pt-flowers', '08'), b: pic('pt-flowers', '03'), c: pic('pt-flowers', '02') };
const D = {
  cafe: [
    { type: 'cover', t1: '카페 신입', t2: '바리스타 가이드', sub: '첫 잔부터 단골의 한 잔까지, 함께 지킬 약속', dept: '신입 교육 자료', code: 'BARISTA TRAINING  /  01', photo: C.a.src, badge: ['바리스타', '김라떼', '이달의 친절 바리스타'], credit: cred([C.a]) },
    { type: 'contents', file: 'BR-002', dept: '매장 교육실', photos: [C.b.src, C.c.src], items: ['카페 소개와 하루 흐름', '원두와 그라인더 알기', '에스프레소 한 잔 내리기', '우유 데우기와 라테 아트', '주문 받기와 인사', '바쁜 시간 순서 정하기', '단골 이름 기억하기', '청소와 마감 순서', '불편한 일이 생겼을 때', '선배 바리스타 이야기'], credit: cred([C.b, C.c]) },
    { type: 'team', title: '신입 교육 함께하는 사람들', lead: '라떼정원은 첫 주 동안 선배 바리스타가 한 명씩 짝이 되어 손님 맞는 법과 한 잔 내리는 법을 함께 익힙니다.', dept: '신입 교육 자료', code: 'BARISTA TRAINING / 03', members: [['매장 관리', '박원두', '점장', 'star', '매장 하루 흐름과 마감 순서를 맡습니다.'], ['에스프레소', '이크레마', '선배', 'clock', '추출 시간과 맛 보기를 함께 익힙니다.'], ['라테 아트', '최우유', '선배', 'heart', '우유 데우기와 하트 그리기를 가르칩니다.'], ['손님 맞이', '한미소', '선배', 'people', '인사와 주문 받기, 단골 기억하기를 맡습니다.']] },
  ],
  pool: [
    { type: 'cover', t1: '수영장 안전', t2: '친절 가이드', sub: '물놀이가 즐거운 이유는 지켜보는 눈 덕분입니다', dept: '안전요원 교육 자료', code: 'LIFEGUARD TRAINING  /  01', photo: P.a.src, badge: ['안전요원', '정물결', '이달의 안전 지킴이'], credit: cred([P.a]) },
    { type: 'contents', file: 'LG-002', dept: '안전관리팀', photos: [P.b.src, P.c.src], items: ['수영장 소개와 구역', '지켜보는 자리와 시간', '조용한 허우적임 알아보기', '부르고 · 던지고 · 들어가기', '숨 · 맥 확인하기', '아이와 처음 온 손님', '미끄러운 곳 살피기', '사고 기록 쓰기', '손님과 말하는 법', '선배 안전요원 이야기'], credit: cred([P.b, P.c]) },
    { type: 'team', title: '안전 교육 함께하는 사람들', lead: '물결 수영장은 첫 달 동안 선배 안전요원과 한 구역씩 함께 지키며, 구조 순서와 손님 안내를 몸에 익힙니다.', dept: '안전요원 교육 자료', code: 'LIFEGUARD TRAINING / 03', members: [['안전 총괄', '강파도', '팀장', 'flag', '구역 배치와 비상 연락을 맡습니다.'], ['구조 교육', '윤튜브', '선배', 'heart', '부르고 던지고 들어가는 순서를 익힙니다.'], ['응급 처치', '서숨결', '간호사', 'clock', '숨 · 맥 확인과 응급 처치를 가르칩니다.'], ['손님 안내', '임미소', '선배', 'people', '아이와 처음 온 손님 안내를 맡습니다.']] },
  ],
  flower: [
    { type: 'cover', t1: '꽃집 신입', t2: '플로리스트 가이드', sub: '꽃 한 송이를 고르는 손님의 마음까지 담는 법', dept: '신입 교육 자료', code: 'FLORIST TRAINING  /  01', photo: F.a.src, badge: ['플로리스트', '이꽃잎', '이달의 친절 플로리스트'], credit: cred([F.a]) },
    { type: 'contents', file: 'FL-002', dept: '작업실', photos: [F.b.src, F.c.src], items: ['꽃집 소개와 하루 흐름', '새벽 꽃시장 따라가기', '꽃 손질과 물 올리기', '계절 꽃 이름 익히기', '다발 짓기 기본', '손님 이야기 듣기', '포장과 리본 묶기', '배달과 시간 약속', '시든 꽃 돌보기', '선배 플로리스트 이야기'], credit: cred([F.b, F.c]) },
    { type: 'team', title: '신입 교육 함께하는 사람들', lead: '봄결 꽃집은 첫 달 동안 선배 플로리스트와 짝이 되어 꽃시장부터 다발 짓기, 손님 이야기 듣기까지 함께 익힙니다.', dept: '신입 교육 자료', code: 'FLORIST TRAINING / 03', members: [['가게 운영', '봄결', '대표', 'star', '꽃시장 들이기와 하루 흐름을 맡습니다.'], ['다발 짓기', '한송이', '선배', 'leaf', '계절 꽃 고르기와 다발 짓기를 가르칩니다.'], ['포장', '오리본', '선배', 'box', '포장과 리본 묶기를 함께 익힙니다.'], ['손님 맞이', '정미소', '선배', 'people', '손님 이야기 듣기와 배달 약속을 맡습니다.']] },
  ],
};
const only = process.argv[2];
for (const [n, pages] of Object.entries(D)) {
  if (only && only !== n) continue;
  const r = await renderWith((p) => pageHtml(T[n], p), pages, `/home/claude/canag/workspace/pt/c17/${n}`);
  console.log(n, r.length, '넘침', r.filter((x) => x.over).map((x) => x.png.split('/').pop() + ':' + x.over).join(' ') || '없음');
}
