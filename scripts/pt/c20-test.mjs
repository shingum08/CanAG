// 콘셉트 c20 검증: 원본(의료 장비 공급 제안서)에 없는 새 내용 3개 — 작은도서관 열람실 새 단장 · 로스터리 로스팅 기계 교체 · 꽃집 냉장 진열 + 정기구독.
// 회사 · 사람 이름은 모두 가상, 숫자는 예시. 색은 내용에서 고른 한 색의 4단계(도서관=숲 초록, 로스터리=캐러멜 갈색, 꽃집=장미 분홍).
import fs from 'fs';
import { renderWith } from './ptkit.mjs';
import { pageHtml } from './c20.mjs';
const W = '/home/claude/canag/workspace/photos';
function pic(n, pre) { const f = fs.readdirSync(`${W}/${n}`).find((x) => x.startsWith(pre)); const c = JSON.parse(fs.readFileSync(`${W}/${n}/candidates.json`)); const items = Array.isArray(c) ? c : c.items || c.candidates || [];
  const id = f.replace(/^\d+-/, '').replace(/\.[a-z]+$/i, '').split('_').slice(1).join('_'); const m = items.find((x) => JSON.stringify(x).includes(id));
  const who = m ? ((m.credit || '').match(/by (.+?)(,| is| licensed|$)/) || [, m.creator || ''])[1] : ''; return { src: `${W}/${n}/${f}`, cr: `${(who || '작가 미상').trim()} (${m ? (m.license || '').toUpperCase() : 'CC'})` }; }
const cred = (ps) => 'Photo: ' + [...new Set(ps.map((p) => p.cr))].join(' · ');
const T = {
  lib: { brand: 'SOOP LIBRARY LAB', c1: '#86d3ad', c2: '#3fa877', c3: '#1f7350', c4: '#0f3a29', bg: '#eef4f0', ink: '#13241c', grey: '#b5c2bb', head: 'IBM Plex Sans KR', body: 'Noto Sans KR' },
  roast: { brand: 'EMBER ROAST WORKS', c1: '#e7b77f', c2: '#c4834a', c3: '#8b4f2b', c4: '#45261a', bg: '#f5f0ea', ink: '#24170f', grey: '#c6b8ac', head: 'Gothic A1', body: 'Noto Sans KR' },
  flower: { brand: 'PETAL COLD ROOM', c1: '#f2a9c3', c2: '#df6895', c3: '#b23468', c4: '#661539', bg: '#fbf0f4', ink: '#2a1019', grey: '#d3b8c2', head: 'IBM Plex Sans KR', body: 'Noto Sans KR' },
};
const L = { a: pic('pt-library2', '04'), b: pic('pt-library2', '06'), c: pic('pt-library2', '01'), d: pic('pt-books', '01'), e: pic('pt-library2', '03'), f: pic('pt-books', '04') };
const R = { a: pic('pt-cafe', '06'), b: pic('pt-cafe', '04'), c: pic('pt-cafe', '01'), d: pic('pt-cafe', '05'), e: pic('pt-cafe', '02') };
const F = { a: pic('pt-flowers', '03'), b: pic('pt-flowers', '07'), c: pic('pt-flowers', '02'), d: pic('pt-flowers', '06'), e: pic('pt-flowers', '08'), f: pic('pt-flowers', '05') };
const D = {
  lib: [
    { type: 'cover', badge: 'Space Proposal', t1: '조용히 오래 머무는', t2: '작은도서관 열람실 새 단장', sub: '[솔숲 작은도서관]의 열람실을 다시 짓기 위한 공간 · 가구 · 조명 제안', year: '2027', photo: L.a.src, credit: cred([L.a]) },
    { type: 'contents', tag: 'Space Proposal', lead: '열람실을 다시 꾸미는 까닭과 순서, 들어가는 것과 달라지는 것을 차례로 정리했습니다.', items: [['지금 열람실', '자리 · 빛 · 소리'], ['이용자 이야기', '설문 212명'], ['새 단장 제안', '가구 · 조명 · 흡음'], ['공사 순서', '6주, 문 닫는 날 0'], ['달라지는 것', '머무는 시간 · 자리']] },
    { type: 'plus', tag: '01. 제안 까닭', title: '두 가지를 함께 바꾸면 열람실이 달라집니다.', circles: [['빛과 자리', 'bulb'], ['조용한 소리', 'wave']], banner: '이 두 가지 까닭으로 새 단장을 제안드립니다.', cols: [['낡은 가구', '20년 된 책상 · 의자, 흔들림과 삐걱임 많음'], ['어두운 창가', '오후 4시 뒤 창가 자리 밝기가 절반'], ['소리 울림', '책장 사이 걸음 소리가 열람석까지 울림']] },
    { type: 'table', tag: '02. 지금 열람실', title: '열람실의 지금 모습을 다섯 가지로 살펴보았습니다.', rows: [['자리 수', '열람석 48석, 1인 칸막이 없음 · 창가 12석에 몰림', 'people'], ['조명', '천장 형광등 한 줄, 책상 위 밝기 고르지 않음', 'bulb'], ['소리', '바닥 타일 · 높은 천장으로 울림이 큼', 'wave'], ['전원', '콘센트 6곳뿐, 노트북 자리 다툼', 'box'], ['머문 시간', '평균 52분, 2시간 넘는 이용자 18%', 'clock']], cards: [['열람실 연식', '책상 · 의자 2007년 들임', '20년'], ['한 주 이용자', '평일 오후에 이용자 몰림', '640명'], ['불편 신고', '소음 · 조명 신고가 가장 많음', '37건']] },
    { type: 'capsules', tag: '03. 새 단장 제안', title: '빛 · 자리 · 소리를 한꺼번에 다시 짭니다.', arrows: ['자리 다시 놓기', '소리 줄이기'], items: [['창가 긴 책상', '창을 따라 긴 책상 하나, 칸마다 작은 등', L.c.src], ['가운데 큰 서가', '서가를 섬처럼 놓아 걸음 소리를 막음', L.b.src], ['구석 1인 칸', '흡음판으로 둘러싼 1인 칸 8곳', L.d.src]], credit: cred([L.c, L.b, L.d]) },
    { type: 'beforeAfter', tag: '04. 바뀐 뒤', title: '같은 열람실, 다른 하루가 됩니다.', lead: '새 단장 앞뒤 이용자의 하루를 비교했습니다.', a: ['붐비는 창가, 비는 안쪽', '창가 열두 자리에 사람이 몰리고 안쪽 자리는 어두워 비어 있습니다.', L.e.src], b: ['고르게 밝은 자리', '자리마다 등과 콘센트가 있어 어느 자리든 오래 머물 수 있습니다.', L.a.src], credit: cred([L.e, L.a]) },
    { type: 'effect', tag: '05. 달라지는 것', title: '새 단장은 머무는 시간과 자리를 함께 늘립니다.', rows: [['자리', '열람석 48 → 60석', '1인 칸 8곳 새로', 'people'], ['빛', '책상마다 고른 밝기', '오후에도 창가와 안쪽이 같게', 'bulb'], ['소리', '울림 시간 절반으로', '흡음판 · 바닥 깔개', 'wave']], big: [['평균 머문 시간', '+40분'], ['열람석', '60석']] },
    { type: 'process', tag: '06. 공사 순서', title: '문을 닫지 않고 여섯 주에 나눠 바꿉니다.', steps: [['둘러보기', '열람실 빛 · 소리 재기', '이용자 설문 정리', L.b.src], ['설계', '가구 · 조명 배치도', '운영위원회 확인', L.f.src], ['나눠 공사', '반쪽씩 3주 · 3주', '휴관일 없이 진행', L.c.src], ['함께 쓰기', '첫 달 의견 받기', '자리 다시 손보기', L.a.src]], credit: cred([L.b, L.f, L.c, L.a]) },
    { type: 'contact', lead: '열람실 새 단장에 궁금한 점이 있으면 언제든 연락 주세요. 현장 둘러보기도 함께 잡아 드립니다.', rows: [['E-mail', 'hello@sooplab.example'], ['Phone', '02-0000-0000'], ['Web', 'sooplab.example'], ['담당', '공간기획팀 김숲']], photo: L.b.src, credit: cred([L.b]) },
  ],
  roast: [
    { type: 'cover', badge: 'Equipment Proposal', t1: '한 배치씩 정확하게', t2: '로스팅 기계 교체 제안', sub: '[동네 로스터리 엠버]의 생산량과 맛을 함께 지키기 위한 기계 · 공정 제안', year: '2027', photo: R.a.src, credit: cred([R.a]) },
    { type: 'contents', tag: 'Equipment Proposal', lead: '지금 기계의 한계, 새 기계, 바뀌는 공정과 들어가는 돈을 차례로 정리했습니다.', items: [['지금 로스팅', '배치 · 시간 · 불량'], ['문제 세 가지', '맛 · 시간 · 열'], ['새 기계', '12kg 열풍식'], ['공정 순서', '생두에서 포장까지'], ['돌봄', '청소 · 점검 주기']] },
    { type: 'chart', tag: '01. 지금 로스팅', title: '그래프로 본 지난 다섯 해의 로스팅 양입니다.', points: [['주문량이 기계를 넘음', '도매 주문이 3년 사이 두 배', '하루 배치 수가 이미 한계'], ['배치마다 맛이 다름', '온도 기록이 손으로만 남음', '같은 원두도 배치마다 차이']], legend: ['로스팅 양(kg)', '도매 주문(곳)'], bars: [['2023', 320], ['2024', 410], ['2025', 520], ['2026', 640], ['2027', 760]], line: [180, 300, 420, 560, 700] },
    { type: 'problems', tag: '02. 문제 세 가지', title: '로스터리가 지금 당장 풀어야 할 문제입니다.', items: [['맛 차이', '배치마다 볶음 정도가 달라 단골의 문의가 늘었습니다.', 'heart', '같은 원두, 다른 맛 — 단골이 먼저 압니다'], ['긴 작업 시간', '5kg 기계로 하루 9배치, 밤 10시에 끝납니다.', 'clock', '하루 아홉 배치, 사람이 지칩니다'], ['열과 연기', '작은 가게 안 온도가 여름엔 34도까지 오릅니다.', 'wave', '연기 · 열을 빼는 길이 하나뿐']] },
    { type: 'product', tag: '03. 새 기계', title: '새 기계가 로스터리에 맞는 까닭입니다.', label: 'ROASTER 12', photo: R.a.src, items: [['열풍식 12kg', '한 배치 두 배 양', '하루 배치 9 → 5'], ['온도 기록', '배치마다 곡선 자동 저장', '같은 곡선 다시 부르기'], ['연기 거르기', '애프터버너로 연기 줄임', '골목 냄새 민원 걱정 덜기'], ['작은 자리', '지금 자리 그대로', '전기 · 가스 공사 하루']], credit: cred([R.a]) },
    { type: 'compare', tag: '04. 지금 기계와 비교', title: '지금 기계와 새 기계를 나란히 보았습니다.', colA: '지금 기계', rows: [['한 배치', '5kg', '12kg'], ['하루 배치', '9배치', '5배치'], ['온도 기록', '손으로', '자동 저장'], ['연기', '그대로 밖으로', '거른 뒤 밖으로'], ['일 끝나는 때', '밤 10시', '저녁 6시']], photo: R.c.src, credit: cred([R.c]) },
    { type: 'process', tag: '05. 공정 순서', title: '생두에서 포장까지 네 단계로 다시 짭니다.', steps: [['생두 고르기', '수분 · 크기 재기', '배치 이름 붙이기', R.e.src], ['볶기', '저장한 곡선 불러오기', '첫 크랙 시각 기록', R.a.src], ['맛보기', '배치마다 커핑', '점수 표에 남기기', R.b.src], ['포장', '볶은 날 찍기', '하루 쉬고 보내기', R.c.src]], credit: cred([R.e, R.a, R.b, R.c]) },
    { type: 'cycle', tag: '06. 돌봄', title: '기계를 오래 쓰도록 네 가지를 돌립니다.', items: [['매일 청소', '채프 통 비우기', '드럼 솔질', 'clock'], ['매주 점검', '온도 센서 맞추기', '벨트 · 팬 소리 듣기', 'chart'], ['매달 교육', '새 직원 곡선 읽기', '불 조절 연습', 'people'], ['매해 정비', '버너 · 배관 점검', '부품 미리 바꾸기', 'box']] },
    { type: 'contact', lead: '로스팅 기계 교체에 대해 더 궁금한 점이 있으면 편하게 말씀해 주세요. 시험 로스팅 날도 잡아 드립니다.', rows: [['E-mail', 'roast@ember.example'], ['Phone', '031-000-0000'], ['Web', 'ember.example'], ['담당', '생산팀 박불씨']], photo: R.b.src, credit: cred([R.b]) },
  ],
  flower: [
    { type: 'cover', badge: 'Service Proposal', t1: '오래 싱싱하게', t2: '꽃집 냉장 진열 · 정기구독', sub: '[동네 꽃집 봄결]의 꽃 버림을 줄이고 단골을 늘리기 위한 진열 · 구독 제안', year: '2027', photo: F.b.src, credit: cred([F.b]) },
    { type: 'contents', tag: 'Service Proposal', lead: '꽃이 버려지는 까닭, 냉장 진열과 정기구독, 들어가는 것과 달라지는 것을 정리했습니다.', items: [['지금 꽃집', '버림 · 손님 · 계절'], ['문제 세 가지', '시듦 · 들쭉날쭉 · 동선'], ['냉장 진열', '유리 진열장 2칸'], ['정기구독', '격주 한 다발'], ['달라지는 것', '버림 · 단골']] },
    { type: 'plus', tag: '01. 제안 까닭', title: '진열과 구독을 함께 바꾸면 꽃이 덜 버려집니다.', circles: [['차갑게 진열', 'leaf'], ['미리 주문', 'heart']], banner: '이 두 가지를 함께 하면 버리는 꽃이 줄어듭니다.', cols: [['시드는 꽃', '여름엔 이틀 만에 고개를 숙이는 꽃이 많음'], ['들쭉날쭉 주문', '날씨 · 기념일에 따라 주문이 세 배 차이'], ['남는 꽃', '한 주 들인 꽃의 22%를 버림']] },
    { type: 'venn', tag: '02. 핵심 방향', title: '세 가지가 겹치는 곳이 이번 제안의 가운데입니다.', circles: [['싱싱함', 'leaf'], ['미리 주문', 'clock'], ['단골', 'heart']], photos: [[F.c.src, '냉장 진열'], [F.e.src, '격주 꽃다발']], box: ['봄결 냉장 · 구독 묶음', '유리 냉장 진열장으로 꽃을 오래 두고, 정기구독으로 들일 양을 미리 알아 남는 꽃을 줄입니다.'], credit: cred([F.c, F.e]) },
    { type: 'problems', tag: '03. 문제 세 가지', title: '꽃집이 지금 풀어야 할 문제입니다.', items: [['빠른 시듦', '여름 가게 안 28도, 꽃이 이틀이면 지칩니다.', 'leaf', '들인 꽃의 22%가 팔리기 전에 시듦'], ['들쭉날쭉 주문', '기념일 주에는 모자라고, 평일엔 남습니다.', 'chart', '얼마나 들일지 매번 감으로'], ['좁은 동선', '양동이가 바닥을 차지해 손님이 비켜 다닙니다.', 'people', '손님 한 명이 들어오면 꽉 참']] },
    { type: 'capsules', tag: '04. 제안 세 가지', title: '진열 · 구독 · 동선을 함께 바꿉니다.', arrows: ['오래 두기', '미리 알기'], items: [['유리 냉장 진열장', '5도로 맞춘 진열장 두 칸, 손님이 보며 고름', F.a.src], ['격주 정기구독', '두 주마다 계절 꽃 한 다발을 집으로', F.e.src], ['벽 쪽 양동이 선반', '바닥 양동이를 벽 선반으로 올려 길을 엶', F.d.src]], credit: cred([F.a, F.e, F.d]) },
    { type: 'effect', tag: '05. 달라지는 것', title: '버리는 꽃은 줄고 다시 오는 손님은 늘어납니다.', rows: [['싱싱함', '꽃 수명 이틀 → 닷새', '5도 냉장 진열', 'leaf'], ['주문', '구독으로 들일 양 미리 앎', '격주 120다발 예상', 'chart'], ['동선', '바닥 양동이 0개', '손님 세 명이 함께 고름', 'people']], big: [['버리는 꽃', '-15%p'], ['정기 구독', '120명']] },
    { type: 'compare', tag: '06. 지금과 비교', title: '지금 꽃집과 제안 뒤를 나란히 보았습니다.', colA: '지금 꽃집', rows: [['꽃 수명', '이틀', '닷새'], ['버리는 꽃', '22%', '7%'], ['주문 알기', '감으로', '구독 수로'], ['진열', '바닥 양동이', '냉장 진열장'], ['단골', '들쭉날쭉', '격주로 만남']], photo: F.f.src, credit: cred([F.f]) },
    { type: 'cycle', tag: '07. 구독 돌보기', title: '구독은 네 단계로 돌아갑니다.', items: [['꽃 고르기', '두 주 앞 계절 꽃', '시장 들이기 예약', 'leaf'], ['다발 짓기', '전날 오후 손질', '냉장 진열장에 하룻밤', 'heart'], ['보내기', '토요일 오전 배달', '받는 시간 문자', 'box'], ['의견 듣기', '받은 꽃 사진 받기', '다음 다발에 반영', 'people']] },
    { type: 'contact', lead: '냉장 진열과 정기구독에 대해 궁금한 점이 있으면 언제든 말씀해 주세요. 가게에서 진열장 크기도 함께 재어 드립니다.', rows: [['E-mail', 'petal@coldroom.example'], ['Phone', '02-0000-0000'], ['Web', 'coldroom.example'], ['담당', '현장팀 이꽃잎']], photo: F.d.src, credit: cred([F.d]) },
  ],
};
const only = process.argv[2];
for (const [n, pages] of Object.entries(D)) {
  if (only && only !== n) continue;
  const r = await renderWith((p) => pageHtml(T[n], p), pages, `/home/claude/canag/workspace/pt/c20/${n}`);
  console.log(n, r.length, '넘침', r.filter((x) => x.over).map((x) => x.png.split('/').pop() + ':' + x.over).join(' ') || '없음');
}
