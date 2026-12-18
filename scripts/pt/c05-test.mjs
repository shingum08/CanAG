// 콘셉트 c05 검증: 원본에 없는 IR 3개(식물가게 · 젤라또 가게 · 로스터리). 그라데이션 두 색은 내용에서 고름.
import fs from 'fs';
import { renderWith } from './ptkit.mjs';
import { pageHtml } from './c05.mjs';
const W = '/home/claude/canag/workspace/photos';
function pic(n, pre) { const f = fs.readdirSync(`${W}/${n}`).find((x) => x.startsWith(pre)); const c = JSON.parse(fs.readFileSync(`${W}/${n}/candidates.json`)); const items = Array.isArray(c) ? c : c.items || c.candidates || [];
  const id = f.replace(/^\d+-/, '').replace(/\.[a-z]+$/i, '').split('_').slice(1).join('_'); const m = items.find((x) => JSON.stringify(x).includes(id)); return [`${W}/${n}/${f}`, m ? 'Photo: ' + (m.credit || '').split(' To view')[0].split(' is licensed')[0] + (m.license ? `, ${m.license}` : '') : '']; }
const T = {
  plants: { g1: '#1fae8c', g2: '#9bcf3c', soft: '#d8f1e6', text: '#1f2a26', sub: '#6b7670', head: 'Noto Sans KR', body: 'Noto Sans KR', latin: 'Montserrat', brand: 'GREEN DRAWER', url: 'www.greendrawer.kr' },
  gelato: { g1: '#ff6f9c', g2: '#ffad5c', soft: '#ffe1e8', text: '#2c2226', sub: '#786a6f', head: 'IBM Plex Sans KR', body: 'IBM Plex Sans KR', latin: 'Poppins', brand: 'SNOWFLAKE', url: 'www.snowflake-gelato.kr' },
  roastery: { g1: '#c98a4b', g2: '#7b3b2c', soft: '#f1e2d2', text: '#2a201b', sub: '#7a6c64', head: 'Gowun Batang', body: 'Noto Sans KR', latin: 'Source Sans 3', brand: 'BEAN NOTE', url: 'www.beannote.kr' },
};
const deck = (n, x) => [
  { type: 'cover', year: '2027', name: x.name, en: 'COMPANY BRIEF 2027', small: x.small, photo: x.p1[0], credit: x.p1[1] },
  { type: 'toc', en: 'COMPANY BRIEF 2027', ko: x.ko, items: ['PROLOGUE', 'COMPANY PROFILE', 'HISTORY', 'BRAND', 'NUMBERS', 'NEXT'], photo: x.p2[0], credit: x.p2[1] },
  { type: 'intro', no: '01', sec: 'PROLOGUE', title: x.introTitle, text: x.introText, words: x.words, info: x.info },
  { type: 'flow', no: '02', sec: 'COMPANY PROFILE', title: x.flowTitle, text: x.flowText, rows: x.rows },
  { type: 'history', no: '03', sec: 'HISTORY', title: x.histTitle, text: x.histText, items: x.hist },
  { type: 'hub', no: '04', sec: 'BRAND', title: x.hubTitle, items: x.hub, photo: x.p3[0], credit: x.p3[1] },
  { type: 'thanks', small: x.thanks, photo: x.p1[0] },
];
const D = {
  plants: deck('plants', { name: '초록서랍 IR', small: '동네 식물가게 초록서랍 투자 소개', ko: '식물을 서랍처럼 꺼내 쓰는 가게', p1: pic('pt-plants', '01'), p2: pic('pt-plants', '02'), p3: pic('pt-plants', '06'),
    introTitle: '*초록서랍*을\n소개합니다.', introText: '키우기 쉬운 식물만 골라, 처음 키우는 사람도 실패하지 않게 돕는 동네 식물가게입니다. 시든 식물은 가게로 가져오면 다시 살려 드립니다.', words: ['EASY', 'CARE', 'LOCAL'],
    info: [['회 사 명', '초록서랍'], ['본 사', '서울 은평구'], ['대 표', '김초록'], ['사업 영역', '식물 판매 · 돌봄'], ['설 립', '2023'], ['매 장', '2곳']],
    flowTitle: '시든 식물을\n*다시 살립니다.*', flowText: '사고, 키우고, 시들면 맡기는 순서를 하나로 묶었습니다.', rows: [['처음 사는 사람', '키우기 쉬운 식물', '실패 없는 첫 화분'], ['시든 화분', '식물 병원', '다시 집으로']],
    histTitle: '*초록서랍의 걸음*을 소개합니다.', histText: '작은 화분 가게에서 동네 식물 병원까지', hist: [['2023', '첫 가게 열기'], ['2024', '식물 병원 시작'], ['2025', '정기 화분 구독'], ['2026', '두 번째 가게'], ['2027', '학교 정원 수업']],
    hubTitle: '*초록서랍이 가진 힘*을 소개합니다.', hub: [['쉬운 식물', 'EASY', '처음 키워도 살아남는 40종만'], ['식물 병원', 'CARE', '시든 화분 회복률 72%'], ['구독', 'MONTHLY', '매달 한 화분, 1,200명'], ['동네', 'LOCAL', '학교 · 도서관 정원 12곳']], thanks: '식물을 서랍처럼, 초록서랍' }),
  gelato: deck('gelato', { name: '눈송이 젤라또', small: '수제 젤라또 가게 눈송이 회사 소개', ko: '매일 아침 만드는 동네 젤라또', p1: pic('pt-gelato', '04'), p2: pic('pt-gelato', '01'), p3: pic('pt-gelato', '04'),
    introTitle: '*눈송이*를\n소개합니다.', introText: '제철 과일과 우유로 매일 아침 그날 팔 만큼만 만드는 젤라또 가게입니다. 남은 젤라또는 다음 날 팔지 않습니다.', words: ['FRESH', 'SEASON', 'DAILY'],
    info: [['회 사 명', '눈송이'], ['본 사', '부산 수영구'], ['대 표', '이눈송'], ['사업 영역', '젤라또 · 디저트'], ['설 립', '2022'], ['맛', '계절마다 12가지']],
    flowTitle: '그날 만든 것만\n*그날 팝니다.*', flowText: '아침에 만들고, 오후에 팔고, 저녁에 비웁니다.', rows: [['제철 과일', '아침 7시 만들기', '오늘의 12가지'], ['남은 젤라또', '팔지 않음', '내일 새로 만들기']],
    histTitle: '*눈송이의 걸음*을 소개합니다.', histText: '바닷가 작은 가게에서 계절 젤라또 공방까지', hist: [['2022', '첫 가게'], ['2023', '제철 과일 농가 6곳'], ['2024', '젤라또 수업'], ['2025', '두 번째 가게'], ['2027', '계절 상자 배송']],
    hubTitle: '*눈송이가 가진 힘*을 소개합니다.', hub: [['제철 과일', 'SEASON', '농가 6곳과 직거래'], ['매일 만들기', 'DAILY', '아침 7시, 그날 양만'], ['우유', 'FRESH', '목장 우유 하루 80L'], ['수업', 'CLASS', '한 달 수강 240명']], thanks: '오늘 만든 맛, 눈송이' }),
  roastery: deck('roastery', { name: '빈노트 로스터리', small: '동네 로스터리 카페 빈노트 투자 소개', ko: '원두의 기록을 남기는 로스터리', p1: pic('pt-cafe', '06'), p2: pic('pt-cafe', '02'), p3: pic('pt-cafe', '04'),
    introTitle: '*빈노트*를\n소개합니다.', introText: '원두마다 볶은 날짜와 맛을 노트로 남기는 로스터리 카페입니다. 손님은 마신 커피를 노트에 기록하고, 다음 원두를 추천받습니다.', words: ['ROAST', 'NOTE', 'TASTE'],
    info: [['회 사 명', '빈노트'], ['본 사', '대전 유성구'], ['대 표', '박원두'], ['사업 영역', '로스팅 · 카페'], ['설 립', '2021'], ['원두', '한 달 1.2톤']],
    flowTitle: '마신 커피를\n*기록합니다.*', flowText: '볶은 날짜, 맛, 손님 기록을 하나의 노트로 잇습니다.', rows: [['원두 볶기', '볶은 날짜 기록', '맛 노트 카드'], ['손님 기록', '다음 원두 추천', '단골 원두 구독']],
    histTitle: '*빈노트의 걸음*을 소개합니다.', histText: '작은 로스터에서 원두 구독 카페까지', hist: [['2021', '첫 로스터'], ['2022', '맛 노트 카드'], ['2023', '원두 구독'], ['2025', '주문 앱'], ['2027', '두 번째 매장']],
    hubTitle: '*빈노트가 가진 힘*을 소개합니다.', hub: [['로스팅', 'ROAST', '주 3회, 볶은 지 7일 안에'], ['맛 노트', 'NOTE', '쌓인 기록 4.8만 장'], ['구독', 'MONTHLY', '원두 구독 2,300명'], ['앱', 'APP', '미리 주문 41%']], thanks: '오늘의 원두를 기록하다, 빈노트' }),
};
const only = process.argv[2];
for (const [n, pages] of Object.entries(D)) {
  if (only && only !== n) continue;
  const r = await renderWith((p) => pageHtml(T[n], p), pages, `/home/claude/canag/workspace/pt/c05/${n}`);
  console.log(n, r.length, '넘침', r.filter((x) => x.over).map((x) => x.png.split('/').pop() + ':' + x.over).join(' ') || '없음');
}
