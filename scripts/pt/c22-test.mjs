// 콘셉트 c22 검증: 원본(회사 분기 성과 브리핑)에 없는 새 내용 3개 — 도예 공방 · 요리 교실 · 자전거 공방의 분기 브리핑.
// 이름은 모두 가상, 숫자는 예시. 색은 내용에서 고른 한 색을 옅게 푼 단계(도예=흙빛 테라코타, 요리=올리브, 자전거=쇠빛 남청).
import fs from 'fs';
import { renderWith } from './ptkit.mjs';
import { pageHtml } from './c22.mjs';
const W = '/home/claude/canag/workspace/photos';
function pic(n, pre) { const f = fs.readdirSync(`${W}/${n}`).find((x) => x.startsWith(pre)); const c = JSON.parse(fs.readFileSync(`${W}/${n}/candidates.json`)); const items = Array.isArray(c) ? c : c.items || c.candidates || [];
  const id = f.replace(/^\d+-/, '').replace(/\.[a-z]+$/i, '').split('_').slice(1).join('_'); const m = items.find((x) => JSON.stringify(x).includes(id));
  const who = m ? ((m.credit || '').match(/by (.+?)(,| is| licensed|$)/) || [, m.creator || ''])[1] : ''; return { src: `${W}/${n}/${f}`, cr: `${(who || '작가 미상').trim()} (${m ? (m.license || '').toUpperCase() : 'CC'})` }; }
const cred = (ps) => 'Photo: ' + [...new Set(ps.map((p) => p.cr))].join(' · ');
const T = {
  clay: { brand: 'HEUKGYEOL STUDIO', url: 'heukgyeol.example', c0: '#faf3ee', c1: '#ebc4ad', c2: '#c4683f', c3: '#88401f', ink: '#2a1a12', grey: '#8a7f78', head: 'IBM Plex Sans KR', body: 'Noto Sans KR' },
  cook: { brand: 'HANKKI KITCHEN', url: 'hankki.example', c0: '#f5f6ee', c1: '#d3d9ad', c2: '#7a8a2c', c3: '#4b5517', ink: '#1f2410', grey: '#8a8c7c', head: 'Gothic A1', body: 'Noto Sans KR' },
  bike: { brand: 'DUBAKWI WORKS', url: 'dubakwi.example', c0: '#f1f3f8', c1: '#c5cce4', c2: '#5766a6', c3: '#2e3a70', ink: '#161a2c', grey: '#7d8190', head: 'IBM Plex Sans KR', body: 'Noto Sans KR' },
};
const C = { a: pic('pt-pottery', '02'), b: pic('pt-pottery', '01'), c: pic('pt-pottery', '03'), d: pic('pt-pottery', '06'), e: pic('pt-pottery', '05') };
const K = { a: pic('pt-cook', '03'), b: pic('pt-cook', '05'), c: pic('pt-cook', '01') };
const B = { a: pic('pt-bike', '05'), b: pic('pt-bike', '01'), c: pic('pt-bike', '02'), d: pic('pt-bike', '03'), e: pic('pt-bike', '06') };
const D = {
  clay: [
    { type: 'cover', t1: '3분기', t2: '공방 성과 브리핑', sub: '흙결 도예 공방 · 2027' },
    { type: 'contents', lead: '세 달 동안 빚고 구운 것을 짧게 정리했습니다.', items: [['3분기 한 일', 'What we made'], ['수업 이야기', 'Classes'], ['가마 · 작품', 'Kiln & Works'], ['숫자로 본 3분기', 'In numbers'], ['다음 분기', 'Next quarter']] },
    { type: 'section', num: '01', t1: '3분기', t2: '한 일', en: 'What we made\nin the 3rd quarter' },
    { type: 'info', num: '01', chap: '3분기 한 일', title: '공방 소개', lead: '흙결은 손으로 빚고 장작 가마로 굽는 작은 도예 공방입니다. 숫자는 모두 예시입니다.', photo: C.a.src, credit: cred([C.a]), facts: [['공방 이름', '흙결'], ['대표', '오흙결'], ['연 해', '2021'], ['수강생', '86명'], ['가마', '장작 1기'], ['한 해 작품', '1,200점']], list: [['자리', '골목 2층, 볕 드는 작업실'], ['하는 일', '물레 수업 · 그릇 판매'], ['자랑', '장작 가마의 재 무늬'], ['바라는 것', '매일 쓰는 그릇 만들기']] },
    { type: 'stairs', num: '01', chap: '3분기 한 일', title: '진행한 일', lead: '세 달 동안 크게 세 가지를 차례로 해냈습니다.', items: [['물레 기초반', '주말 기초반을 두 반으로 늘리고 수강생 32명이 첫 그릇을 구웠습니다.'], ['가마 수리', '장작 가마 문을 고쳐 온도가 고르게 올라가도록 했습니다.'], ['작은 전시', '골목 카페에서 수강생 그릇 40점을 걸었습니다.']] },
    { type: 'field', num: '01', chap: '3분기 한 일', title: '현장 스케치', lead: '수업과 작업실의 한 장면씩을 남깁니다.', items: [['물레 앞 첫날', C.b.src, '흙을 처음 만지는 손이 가장 바쁜 날입니다.'], ['모양 잡기', C.c.src, '벽 두께를 고르게 하는 데 한 달이 걸립니다.'], ['마무리 손질', C.d.src, '굽을 깎고 말리면 가마에 들어갈 준비가 끝납니다.']], credit: cred([C.b, C.c, C.d]) },
    { type: 'section', num: '02', t1: '숫자로 본', t2: '3분기', en: 'The 3rd quarter\nin numbers' },
    { type: 'growth', num: '02', chap: '숫자로 본 3분기', title: '자라는 것들', lead: '수업 · 가마 · 판매 · 사람 네 갈래가 함께 자랐습니다.', items: [['수강생 86명', '기초반 두 반으로 늘림', 'people'], ['가마 4번', '한 번에 그릇 120점', 'clock'], ['판매 380점', '카페 전시 뒤 주문 늘어남', 'chart'], ['다시 온 손님', '다음 반 신청 41%', 'heart']] },
    { type: 'venn2', num: '02', chap: '숫자로 본 3분기', title: '수업과 판매', lead: '수업에서 만든 그릇이 판매로 이어지는 흐름을 보았습니다.', sets: [['#수업', ['기초반', '심화반', '원데이']], ['#판매', ['카페 전시', '온라인', '주문 그릇']]], side: [['수업에서', '수강생이 쓰는 그릇을 직접 만들며 단골이 됩니다.'], ['판매에서', '전시를 본 손님이 다음 수업을 신청합니다.']], foot: '두 갈래가 겹치는 곳(수강생 전시)이 3분기에 가장 큰 힘이 되었습니다.' },
    { type: 'area', num: '02', chap: '숫자로 본 3분기', title: '달별 그릇 판매', lead: '달마다 판 그릇 수입니다.', vals: [['7월', 92, '92'], ['8월', 118, '118'], ['9월', 170, '170']].concat([]), foot: '9월 카페 전시 뒤 판매가 크게 늘었습니다.', notes: [['전시 효과', '9월 판매가 7월의 두 배 가까이'], ['다음 분기', '연말 선물 그릇 준비']] },
    { type: 'stats4', num: '02', chap: '숫자로 본 3분기', title: '한눈에 보기', lead: '3분기를 네 숫자로 줄였습니다.', photo: C.e.src, credit: cred([C.e]), items: [['수강생', '86명', '기초반 두 반, 심화반 한 반'], ['가마', '4번', '한 번에 그릇 120점'], ['판매', '380점', '카페 전시 뒤 늘어남'], ['만족도', '4.9점', '5점 만점, 수강생 설문']] },
  ],
  cook: [
    { type: 'cover', t1: '2분기', t2: '요리교실 브리핑', sub: '한끼 요리교실 · 2027' },
    { type: 'contents', lead: '봄 학기 요리교실을 짧게 정리했습니다.', items: [['2분기 한 일', 'What we cooked'], ['수업 장면', 'In the kitchen'], ['수강생 이야기', 'Voices'], ['숫자로 본 2분기', 'In numbers'], ['다음 학기', 'Next term']] },
    { type: 'section', num: '01', t1: '2분기', t2: '한 일', en: 'What we cooked\nin spring' },
    { type: 'checkpoints', num: '01', chap: '2분기 한 일', title: '확인한 것', lead: '봄 학기에 꼭 지키려 했던 세 가지를 돌아봅니다.', banner: '모든 수업은 "집에 가서 다시 만들 수 있는가"를 먼저 묻습니다.', items: [['확인 1', '재료는 동네에서', '시장에서 살 수 있는 재료만 썼고, 남은 재료는 나눠 가져갔습니다.'], ['확인 2', '한 시간 안에', '모든 요리를 한 시간 안에 끝낼 수 있게 순서를 다시 짰습니다.'], ['확인 3', '설거지까지', '치우는 법까지 함께 익혀 부엌이 무섭지 않게 했습니다.']] },
    { type: 'photoRows', num: '01', chap: '2분기 한 일', title: '수업 장면', lead: '두 가지 수업을 사진과 함께 남깁니다.', rows: [['칼질 기초반', '감자 · 양파 · 당근을 같은 크기로 써는 데 두 시간을 썼습니다. 손 다치는 사람이 한 명도 없었습니다.', K.a.src], ['봄 샐러드반', '제철 채소로 소스 세 가지를 만들고, 한 그릇에 담는 법을 익혔습니다.', K.b.src]], credit: cred([K.a, K.b]) },
    { type: 'interview', num: '01', chap: '2분기 한 일', title: '수강생 이야기', lead: '수업이 끝나고 남긴 말을 옮깁니다.', items: [['처음 무엇이 걱정이었나요?', '칼이 무서웠는데, 쥐는 법부터 알려 줘서 금방 익숙해졌어요.'], ['가장 좋았던 수업은?', '봄 샐러드요. 소스 하나로 매일 다른 샐러드를 만들고 있어요.'], ['집에서 해 본 요리는?', '감자조림이요. 가족이 학원 다녀야겠다고 했어요.'], ['다음에 배우고 싶은 것은?', '한 번에 세 가지 반찬을 만드는 순서를 배우고 싶어요.']] },
    { type: 'section', num: '02', t1: '숫자로 본', t2: '2분기', en: 'Spring term\nin numbers' },
    { type: 'dome', num: '02', chap: '숫자로 본 2분기', title: '기대 효과', lead: '수업이 집 부엌까지 이어지는 여섯 갈래를 정리했습니다.', core: '집에서 다시\n만드는 한 끼', items: [['장보기', '시장에서 재료 고르기'], ['손질', '같은 크기로 썰기'], ['순서', '한 시간 안에 끝내기'], ['맛', '간을 보며 고치기'], ['나눔', '이웃과 한 그릇'], ['치우기', '설거지까지 한 번에']] },
    { type: 'bars', num: '02', chap: '숫자로 본 2분기', title: '수업별 만족도', lead: '수업마다 수강생 만족도(점, 100점 만점)입니다.', bars: [['봄 샐러드', 96], ['칼질 기초', 91], ['국 · 찌개', 84], ['반찬 셋', 80], ['빵 굽기', 72]], notes: ['봄 샐러드반이 가장 높았습니다.', '빵 굽기는 오븐이 모자라 낮았습니다.', '다음 학기에 오븐 한 대를 더 둡니다.'] },
    { type: 'donut', num: '02', chap: '숫자로 본 2분기', title: '수강생 구성', lead: '봄 학기 수강생 112명을 나눠 보았습니다.', chartT: '수강생 비중', parts: [['혼자 사는 분', 46, '가장 많음', '퇴근 뒤 저녁반을 많이 찾았습니다.'], ['아이 키우는 분', 32, '주말 낮', '아이와 함께 오는 주말반이 인기였습니다.'], ['어르신', 22, '평일 오전', '국 · 찌개 수업을 가장 많이 들었습니다.']] },
    { type: 'results', num: '02', chap: '숫자로 본 2분기', title: '학기 성과', lead: '봄 학기를 네 줄로 정리했습니다.', photo: K.c.src, credit: cred([K.c]), items: [['수강생 112명', '지난 학기보다 28명 늘었습니다. 저녁반을 하나 더 열었습니다.'], ['다시 신청 58%', '절반 넘게 여름 학기를 다시 신청했습니다.'], ['재료 나눔', '남은 재료를 모두 나눠 버린 재료가 거의 없었습니다.'], ['다친 사람 0', '칼 · 불 안전 수업을 첫날 꼭 넣었습니다.']] },
  ],
  bike: [
    { type: 'cover', t1: '4분기', t2: '공방 성과 브리핑', sub: '두바퀴 자전거 공방 · 2027' },
    { type: 'contents', lead: '겨울 수리철을 짧게 정리했습니다.', items: [['4분기 한 일', 'What we fixed'], ['공방 현장', 'In the workshop'], ['손님 이야기', 'Voices'], ['숫자로 본 4분기', 'In numbers'], ['다음 해', 'Next year']] },
    { type: 'section', num: '01', t1: '4분기', t2: '한 일', en: 'What we fixed\nin winter' },
    { type: 'info', num: '01', chap: '4분기 한 일', title: '공방 소개', lead: '두바퀴는 동네 자전거를 고치고 빌려주는 작은 공방입니다. 숫자는 모두 예시입니다.', photo: B.a.src, credit: cred([B.a]), facts: [['공방 이름', '두바퀴'], ['대표', '윤바퀴'], ['연 해', '2019'], ['정비사', '4명'], ['빌려주는 차', '30대'], ['한 해 수리', '2,400대']], list: [['자리', '강변 자전거길 입구'], ['하는 일', '수리 · 대여 · 정비 교실'], ['자랑', '30분 안에 끝내는 간단 수리'], ['바라는 것', '오래 타는 동네 자전거']] },
    { type: 'checkpoints', num: '01', chap: '4분기 한 일', title: '확인한 것', lead: '겨울에 꼭 챙긴 세 가지를 돌아봅니다.', banner: '모든 수리는 "다음 봄까지 안전하게 탈 수 있는가"를 먼저 봅니다.', items: [['확인 1', '브레이크 먼저', '들어온 자전거는 모두 브레이크부터 점검했습니다.'], ['확인 2', '체인 기름', '겨울 소금기에 녹슨 체인을 닦고 기름을 먹였습니다.'], ['확인 3', '빌려주는 차 점검', '대여 자전거 30대를 한 대씩 다시 맞췄습니다.']] },
    { type: 'field', num: '01', chap: '4분기 한 일', title: '현장 스케치', lead: '공방의 한 장면씩을 남깁니다.', items: [['손님 차 걸어 두기', B.b.src, '들어온 자전거는 벽에 걸어 순서대로 고칩니다.'], ['공구 벽', B.c.src, '공구는 크기 순서로 걸어 바로 찾습니다.'], ['대여 자전거', B.d.src, '겨울에도 매일 아침 열 대씩 손봅니다.']], credit: cred([B.b, B.c, B.d]) },
    { type: 'section', num: '02', t1: '숫자로 본', t2: '4분기', en: 'Winter quarter\nin numbers' },
    { type: 'interview', num: '02', chap: '숫자로 본 4분기', title: '손님 이야기', lead: '수리를 맡긴 손님이 남긴 말을 옮깁니다.', items: [['왜 두바퀴를 찾았나요?', '30분이면 끝난다고 해서 출근길에 맡겼어요.'], ['고친 뒤 무엇이 달랐나요?', '브레이크 소리가 사라지고 언덕에서도 편했어요.'], ['정비 교실은 어땠나요?', '타이어 갈기를 처음 해 봤는데 혼자서도 할 수 있겠어요.'], ['바라는 것이 있다면?', '겨울 동안 자전거를 맡아 주는 보관 서비스요.']] },
    { type: 'bars', num: '02', chap: '숫자로 본 4분기', title: '수리 종류', lead: '4분기에 고친 자전거를 수리 종류로 나눴습니다(대).', bars: [['브레이크', 220], ['체인', 180], ['타이어', 150], ['기어', 90], ['바퀴 살', 40]], notes: ['브레이크 수리가 가장 많았습니다.', '겨울 소금기로 체인 녹이 늘었습니다.', '봄 전에 정비 교실을 두 번 엽니다.'] },
    { type: 'stats4', num: '02', chap: '숫자로 본 4분기', title: '한눈에 보기', lead: '4분기를 네 숫자로 줄였습니다.', photo: B.e.src, credit: cred([B.e]), items: [['수리', '680대', '지난 분기보다 12% 늘어남'], ['간단 수리', '30분', '평균 걸린 시간'], ['정비 교실', '6번', '수강생 54명'], ['만족도', '4.8점', '5점 만점, 손님 설문']] },
    { type: 'donut', num: '02', chap: '숫자로 본 4분기', title: '손님 구성', lead: '4분기 손님을 나눠 보았습니다.', chartT: '손님 비중', parts: [['출퇴근', 52, '가장 많음', '아침에 맡기고 저녁에 찾아가는 손님이 많았습니다.'], ['주말 나들이', 30, '주말', '강변길 나들이 전에 점검하는 손님입니다.'], ['배달 일', 18, '평일 낮', '하루 종일 타는 자전거라 자주 옵니다.']] },
  ],
};
const only = process.argv[2];
for (const [n, pages] of Object.entries(D)) {
  if (only && only !== n) continue;
  const r = await renderWith((p) => pageHtml(T[n], p), pages, `/home/claude/canag/workspace/pt/c22/${n}`);
  console.log(n, r.length, '넘침', r.filter((x) => x.over).map((x) => x.png.split('/').pop() + ':' + x.over).join(' ') || '없음');
}
