// 콘셉트 c12 검증: 원본에 없는 가상 회사 소개서 3개(실내 정원 · 도자기 · 자전거 이동). 본색은 내용에서, 협력사는 가상 이름.
import fs from 'fs';
import { renderWith } from './ptkit.mjs';
import { pageHtml } from './c12.mjs';
const W = '/home/claude/canag/workspace/photos';
function pic(n, pre) { const f = fs.readdirSync(`${W}/${n}`).find((x) => x.startsWith(pre)); const c = JSON.parse(fs.readFileSync(`${W}/${n}/candidates.json`)); const items = Array.isArray(c) ? c : c.items || c.candidates || [];
  const id = f.replace(/^\d+-/, '').replace(/\.[a-z]+$/i, '').split('_').slice(1).join('_'); const m = items.find((x) => JSON.stringify(x).includes(id));
  const who = m ? ((m.credit || '').match(/by (.+?)(,| is| licensed|$)/) || [, m.creator || ''])[1] : ''; return { src: `${W}/${n}/${f}`, cr: `${(who || '작가 미상').trim()} (${m ? (m.license || '').toUpperCase() : 'CC'})` }; }
const cred = (ps) => 'Photo: ' + [...new Set(ps.map((p) => p.cr))].join(' · ');
const T = {
  green: { co: 'GREENROOM', doc: '2027 회사 소개서', s1: '#3e5a4a', s2: '#6a9478', s3: '#3fa765', bg: '#d6eedd', bgl: '#e8f6ec', head: 'Noto Sans KR', body: 'Noto Sans KR', latin: 'Montserrat' },
  clay: { co: 'HEUKBIT CERAMICS', doc: '2027 브랜드 소개서', s1: '#5a4a44', s2: '#a0705a', s3: '#c9643a', bg: '#f2dfd3', bgl: '#f9ede5', head: 'IBM Plex Sans KR', body: 'IBM Plex Sans KR', latin: 'Poppins' },
  bike: { co: 'DUBAKWI MOBILITY', doc: '2027 회사 소개서', s1: '#4a4f5a', s2: '#7a8796', s3: '#ec7a2c', bg: '#fbe6d4', bgl: '#fdf1e6', head: 'Gothic A1', body: 'Gothic A1', latin: 'Space Grotesk' },
};
const deck = (x, ps) => [
  { type: 'cover', kicker: x.kicker, sub: x.sub, title: x.title, url: x.url },
  { type: 'contents', ko: '목차', items: x.toc, photo: ps[0].src, credit: cred([ps[0]]) },
  { type: 'intro', title: x.toc[0], lead: x.lead, keys: x.keys, text: x.introText, photo: ps[1].src, credit: cred([ps[1]]) },
  { type: 'biz3', title: x.toc[1], items: x.biz.map((q, i) => ({ k: q[0], icon: q[1], text: q[2], photo: ps[2 + i].src })), credit: cred(ps.slice(2, 5)) },
  { type: 'history5', title: x.toc[2], items: x.hist.map((q) => ({ date: q[0], icon: q[1], text: q[2] })) },
  { type: 'model6', title: x.toc[3], center: x.center, photo: ps[5].src, items: x.model.map((q) => ({ icon: q[0], k: q[1], text: q[2] })), credit: cred([ps[5]]) },
  { type: 'ring4', title: x.toc[4], lead: x.ringLead, items: x.ring.map((q) => ({ k: q[0], icon: q[1], text: q[2] })) },
  { type: 'perf', title: x.toc[5], series: x.series, bars: x.bars.map((q) => ({ k: q[0], a: q[1], b: q[2] })), notes: x.notes.map((q) => ({ k: q[0], text: q[1] })), gauge: x.gauge.map((q) => ({ k: q[0], icon: q[1] })), points: x.points },
  { type: 'partners', title: '함께하는 곳', lead: x.pLead, logos: x.logos, photo: ps[6].src, credit: cred([ps[6]]) },
];
const D = {
  green: deck({ kicker: '사무실에 숲을 들이는 실내 정원 회사', sub: '일하는 자리에 초록을', title: 'GREENROOM\nCOMPANY', url: 'www.greenroom.example',
    toc: ['그린룸 소개', '세 가지 일', '걸어온 길', '일하는 방식', '정원이 생기는 순서', '숫자로 본 그린룸'],
    lead: '사무실 한 칸을 작은 숲으로 바꿉니다.', keys: ['고르기', '심기', '돌보기'], introText: '그린룸은 빛과 바람, 일하는 사람 수를 재서 그 자리에 맞는 식물을 고르고 심은 뒤 매달 돌봅니다. 식물이 시들면 같은 식물로 바꿔 드립니다.',
    biz: [['벽 정원', 'leaf', '벽 한 면을 화분 선반으로 채워 자리를 덜 차지합니다.'], ['매달 돌봄', 'clock', '정원사가 한 달에 두 번 물 · 흙 · 잎을 봅니다.'], ['식물 수업', 'people', '직원들이 직접 키울 수 있게 한 시간 수업을 엽니다.']],
    hist: [['2022.03', 'flag', '작은 화분 가게로\n첫 문을 열다'], ['2023.06', 'leaf', '첫 사무실 벽 정원\n12곳 완성'], ['2024.09', 'people', '정원사 10명으로\n돌봄 팀 만들기'], ['2025.11', 'box', '화분 선반을\n직접 만들기 시작'], ['2026.12', 'star', '돌보는 정원\n150곳 넘음']],
    center: '자리에 맞는 숲', model: [['bulb', '빛 재기', '창 방향과 밝기를 재서 식물을 고릅니다.'], ['people', '사람 세기', '사람이 많은 곳엔 튼튼한 잎을 둡니다.'], ['box', '선반 짜기', '자리에 맞춰 선반을 직접 짭니다.'], ['leaf', '심기', '하루 안에 심고 정리까지 끝냅니다.'], ['clock', '돌보기', '한 달에 두 번, 같은 정원사가 갑니다.'], ['heart', '바꿔 주기', '시든 식물은 같은 것으로 바꿉니다.']],
    ringLead: '상담부터 첫 돌봄까지 3주면 사무실에 정원이 생깁니다.', ring: [['둘러보기', 'up', '자리의 빛 · 바람 · 넓이를 잽니다.'], ['그리기', 'bulb', '식물과 선반 배치를 그려 보여 드립니다.'], ['심기', 'leaf', '하루 안에 심고 치웁니다.'], ['돌보기', 'clock', '한 달에 두 번 찾아갑니다.']],
    series: ['2025년', '2026년'], bars: [['1분기', 22, 38], ['2분기', 30, 52], ['3분기', 41, 70], ['4분기', 55, 88]], notes: [['돌보는 정원', '2026년 말 150곳, 한 해 사이 1.6배'], ['다시 맡기는 곳', '계약이 끝난 곳의 9할이 다시 맡깁니다.']],
    gauge: [['벽 정원', 'leaf'], ['매달 돌봄', 'clock'], ['식물 수업', 'people']], points: ['분기마다 새로 정원을 들인 곳의 수입니다.', '돌봄 계약이 가장 크게 늘었습니다.', '숫자는 예시입니다.'],
    pLead: '그린룸은 화분을 굽는 공방, 흙을 만드는 농장과 함께 일합니다. (모두 가상의 이름입니다.)', logos: ['SOILWORKS', '풀빛농장', 'POTLAB', 'leafy', '초록상회', 'Rootline'] },
    [pic('pt-plants', '01'), pic('pt-plants', '06'), pic('pt-plants', '02'), pic('pt-plants', '04'), pic('pt-plants', '05'), pic('pt-plants', '06'), pic('pt-plants', '04')]),
  clay: deck({ kicker: '매일 쓰는 그릇을 굽는 도자기 브랜드', sub: '손으로 빚은 매일의 그릇', title: 'HEUKBIT\nCERAMICS', url: 'www.heukbit.example',
    toc: ['흙빛 소개', '세 가지 그릇', '걸어온 길', '그릇이 되기까지', '주문 순서', '숫자로 본 흙빛'],
    lead: '하루 세 번 손에 쥐는 그릇을 만듭니다.', keys: ['빚기', '굽기', '쓰기'], introText: '흙빛은 물레로 하나씩 빚고 두 번 구운 그릇만 팝니다. 같은 모양이라도 조금씩 다르고, 금이 가면 1년 안에 새 그릇으로 바꿔 드립니다.',
    biz: [['밥그릇 · 국그릇', 'heart', '손에 쏙 들어오는 크기, 식기세척기에 넣어도 됩니다.'], ['찻잔 · 주전자', 'clock', '유약을 두 번 입혀 차 색이 배지 않습니다.'], ['식당 그릇', 'people', '식당에 맞춰 같은 모양을 100개까지 굽습니다.']],
    hist: [['2021.04', 'flag', '물레 두 대로\n작은 공방 열기'], ['2022.08', 'heart', '첫 밥그릇 세트\n장터에서 팔기'], ['2023.10', 'box', '가마를 넓혀\n한 번에 300점'], ['2025.02', 'people', '식당 그릇\n주문 받기 시작'], ['2026.09', 'star', '한 해 판 그릇\n1만 점 넘음']],
    center: '하나씩 빚는 그릇', model: [['leaf', '흙 고르기', '가까운 산의 흙을 섞어 씁니다.'], ['people', '물레 빚기', '한 사람이 하루 40점을 빚습니다.'], ['clock', '말리기', '그늘에서 일주일 천천히 말립니다.'], ['star', '두 번 굽기', '초벌 · 재벌, 두 번 굽습니다.'], ['box', '싸서 보내기', '종이로만 싸서 보냅니다.'], ['heart', '바꿔 주기', '금이 가면 1년 안에 바꿉니다.']],
    ringLead: '주문부터 받기까지 4주, 그릇마다 빚는 시간이 들어갑니다.', ring: [['고르기', 'heart', '모양 · 색 · 개수를 고릅니다.'], ['빚기', 'people', '물레로 하나씩 빚습니다.'], ['굽기', 'star', '두 번 구워 단단하게.'], ['보내기', 'box', '종이로 싸서 보냅니다.']],
    series: ['2025년', '2026년'], bars: [['1분기', 1200, 1900], ['2분기', 1500, 2400], ['3분기', 1700, 2600], ['4분기', 2300, 3300]], notes: [['한 해 판 그릇', '2026년 1만 200점, 한 해 사이 1.5배'], ['식당 주문', '2026년 새로 18곳이 그릇을 맡겼습니다.']],
    gauge: [['밥그릇', 'heart'], ['찻잔', 'clock'], ['식당 그릇', 'people']], points: ['분기마다 판 그릇 수입니다.', '4분기는 선물 주문이 많습니다.', '숫자는 예시입니다.'],
    pLead: '흙빛은 흙을 캐는 농가, 유약을 만드는 연구소, 그릇을 쓰는 식당과 함께 일합니다. (모두 가상의 이름입니다.)', logos: ['CLAYHILL', '산흙농가', 'GLAZE LAB', 'kiln & co', '한상식당', 'Wheelhouse'] },
    [pic('pt-pottery', '06'), pic('pt-pottery', '03'), pic('pt-pottery', '01'), pic('pt-pottery', '04'), pic('pt-pottery', '07'), pic('pt-pottery', '05'), pic('pt-pottery', '02')]),
  bike: deck({ kicker: '동네 자전거를 고치고 빌려주는 회사', sub: '가까운 길은 두 바퀴로', title: 'DUBAKWI\nMOBILITY', url: 'www.dubakwi.example',
    toc: ['두바퀴 소개', '세 가지 일', '걸어온 길', '일하는 방식', '빌리는 순서', '숫자로 본 두바퀴'],
    lead: '집에서 역까지, 가까운 길을 자전거로 잇습니다.', keys: ['고치기', '빌리기', '배우기'], introText: '두바퀴는 동네 수리점 다섯 곳을 묶어 자전거를 고치고 빌려줍니다. 고장 난 자전거는 30분 안에 고치고, 빌린 자전거는 아무 수리점에나 돌려주면 됩니다.',
    biz: [['30분 수리', 'clock', '바퀴 · 브레이크 · 체인, 기다리는 동안 고칩니다.'], ['동네 빌리기', 'shoe', '하루 · 한 달 단위로 빌리고 아무 곳에나 돌려줍니다.'], ['타는 법 교실', 'people', '처음 타는 어른을 위한 두 시간 수업을 엽니다.']],
    hist: [['2020.05', 'flag', '골목 수리점\n한 곳으로 시작'], ['2021.09', 'shoe', '자전거 빌리기\n시작'], ['2023.03', 'people', '수리점 다섯 곳\n하나로 묶기'], ['2024.07', 'bulb', '앱으로 빌리고\n돌려주기'], ['2026.10', 'star', '빌린 횟수\n10만 번 넘음']],
    center: '가까운 길, 두 바퀴', model: [['clock', '빨리 고치기', '흔한 고장은 30분 안에.'], ['shoe', '어디서나 반납', '다섯 곳 어디에 돌려줘도 됩니다.'], ['star', '헬멧 무료', '빌리면 헬멧을 함께 드립니다.'], ['people', '동네 정비사', '그 동네에 사는 정비사가 고칩니다.'], ['box', '부품 다시 쓰기', '쓸 만한 부품은 닦아서 다시 씁니다.'], ['heart', '타는 법 교실', '처음 타는 어른도 두 시간이면.']],
    ringLead: '앱에서 고르고, 타고, 아무 수리점에나 돌려주면 끝입니다.', ring: [['고르기', 'bulb', '가까운 수리점의 자전거를 고릅니다.'], ['점검', 'clock', '정비사가 1분 점검을 해 줍니다.'], ['타기', 'shoe', '헬멧을 쓰고 출발합니다.'], ['반납', 'flag', '아무 수리점에나 돌려줍니다.']],
    series: ['2025년', '2026년'], bars: [['1분기', 8, 12], ['2분기', 14, 21], ['3분기', 16, 26], ['4분기', 10, 17]], notes: [['빌린 횟수(천 번)', '2026년 7만 6천 번, 한 해 사이 1.6배'], ['수리 건수', '한 달 평균 900대를 고칩니다.']],
    gauge: [['수리', 'clock'], ['빌리기', 'shoe'], ['교실', 'people']], points: ['분기마다 빌린 횟수(천 번)입니다.', '봄 · 가을에 가장 많이 탑니다.', '숫자는 예시입니다.'],
    pLead: '두바퀴는 부품 가게, 동네 카페, 구청 자전거 길 모임과 함께 일합니다. (모두 가상의 이름입니다.)', logos: ['SPOKE PARTS', '골목카페', 'RIDE ON', 'chainline', '길벗모임', 'Pedalworks'] },
    [pic('pt-bike', '06'), pic('pt-bike', '03'), pic('pt-bike', '01'), pic('pt-bike', '05'), pic('pt-bike', '03'), pic('pt-bike', '01'), pic('pt-bike', '06')]),
};
const only = process.argv[2];
for (const [n, pages] of Object.entries(D)) {
  if (only && only !== n) continue;
  const r = await renderWith((p) => pageHtml(T[n], p), pages, `/home/claude/canag/workspace/pt/c12/${n}`);
  console.log(n, r.length, '넘침', r.filter((x) => x.over).map((x) => x.png.split('/').pop() + ':' + x.over).join(' ') || '없음');
}
