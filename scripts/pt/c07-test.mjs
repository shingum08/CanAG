// 콘셉트 c07 검증: 원본에 없는 반기 타운홀 3개(앱 스튜디오 · 자전거 공방 · 식물가게). 쪽 구조 30가지를 세 덱에 나눠 모두 한 번 이상.
import fs from 'fs';
import { renderWith } from './ptkit.mjs';
import { pageHtml } from './c07.mjs';
const W = '/home/claude/canag/workspace/photos';
const ph = (n, k) => `${W}/${n}/${fs.readdirSync(`${W}/${n}`).find((x) => x.startsWith(k))}`;
const T = {
  app: { a: '#3d6bff', a2: '#a9bdff', deep: '#122a80', tint: '#e3e9ff', brand: '한줄랩', url: 'www.oneline.app', latin: 'Poppins', body: 'Noto Sans KR' },
  bike: { a: '#ff7a1a', a2: '#ffc690', deep: '#7a2e00', tint: '#ffe9d8', brand: '바퀴공방', url: 'www.wheelworks.kr', latin: 'Space Grotesk', body: 'IBM Plex Sans KR' },
  plant: { a: '#25c47f', a2: '#a6f0cb', deep: '#0b5a38', tint: '#dff8ec', brand: '초록서랍', url: 'www.greendrawer.kr', latin: 'Montserrat', body: 'Noto Sans KR' },
};
const H1 = (t, title, tag) => ({ type: 'cover', title, tag });
const toc = (items) => ({ type: 'toc', items });
const bye = (mail) => ({ type: 'thanks', tag: '2027 H1 TOWNHALL', mail, date: '2027.07.03' });
const pot = (t) => `<svg width="520" height="600" viewBox="0 0 520 600"><path d="M120,330 L400,330 L360,580 L160,580 Z" fill="${t.a}"/><rect x="100" y="300" width="320" height="50" rx="10" fill="${t.deep}"/>${[[-40, 200], [-10, 120], [20, 60], [50, 140], [80, 220]].map(([a, l], i) => `<path d="M260,300 Q${260 + a * 2},${300 - l} ${260 + a * 4},${300 - l - 60}" stroke="${t.deep}" stroke-width="8" fill="none"/><ellipse cx="${260 + a * 4}" cy="${300 - l - 70}" rx="46" ry="24" transform="rotate(${a} ${260 + a * 4} ${300 - l - 70})" fill="${i % 2 ? t.a : t.a2}"/>`).join('')}</svg>`;
const D = {
  app: [H1(T.app, 'We Write,\nWe Ship.', '2027 H1 TOWNHALL'), toc([['H1 Review', '상반기 돌아보기'], ['Key Results', '주요 성과'], ['Users', '쓰는 사람'], ['H2 Plan', '하반기 계획'], ['Team', '함께하는 사람'], ['Q&A', '묻고 답하기']]),
    { type: 'message', no: '01', sec: '상반기 돌아보기', topic: '여는 말', photo: ph('pt-desk', '02'), text: '지난 6개월,\n*한줄랩이 낸 업데이트 13번*은\n쓰는 분들의 편지 덕분이었습니다.', sub: '편지 1,240통을 모두 읽었습니다.', role: 'MAKER', name: '한줄' },
    { type: 'agenda', no: '01', sec: '상반기 돌아보기', topic: '오늘의 순서', items: ['상반기 성과', '쓰는 사람', '하반기 계획', '팀별 목표'] },
    { type: 'metrics', no: '01', sec: '상반기 돌아보기', topic: '숫자로 보는 상반기', title: 'Key\nmetrics\n2027 h1', items: [['한 달 쓰는 사람', '4.2', '만명'], ['업데이트', '13', '번'], ['앱 평점', '4.8', '점']] },
    { type: 'growth', no: '01', sec: '상반기 돌아보기', topic: '쓰는 사람 흐름', title: 'Users &\ngrowth', text: '한 달 쓰는 사람이 작년보다 *62%* 늘었습니다.', callout: '4.2만 명' },
    { type: 'kpi2', no: '02', sec: '주요 성과', topic: '주요 성과 I', title: 'Key result I', items: [['새 구독', '3,100', '명'], ['작년 대비', '62', '%']] },
    { type: 'people', no: '02', sec: '주요 성과', topic: '주요 성과 II', title: 'Key result II', text: '한 번 써 본 사람 열 명 중 일곱 명이 *한 달 뒤에도* 씁니다.', n: 7, big: '70%', label: '한 달 뒤에도 쓰는 사람' },
    { type: 'market', no: '03', sec: '쓰는 사람', topic: '기록 앱 시장', title: 'Market insights', k: ['기록 앱\n쓰는 사람', '1,200만'], values: [180, 140, 330, 360, 470, 560], xs: ['2023', '2024', '2025', '2026'], big: '18%', text: '기록 앱은 해마다 18% 늘고 있습니다.' },
    { type: 'cards3', no: '03', sec: '쓰는 사람', topic: '달라진 점', title: 'What changed', items: [['짧게 쓰기', '세 줄보다 한 줄 기록이 오래 갑니다'], ['밤에 쓰기', '기록의 61%가 밤 10시 이후'], ['다시 읽기', '1년 전 오늘 알림을 가장 좋아함']] },
    { type: 'quadrant', no: '03', sec: '쓰는 사람', topic: '우리의 자리', title: 'Where\nwe stand', axes: ['쉬운 기록', '긴 기록', '혼자', '함께'], us: [1290, 170], others: [['일기 앱', 1030, 380], ['메모 앱', 560, 760], ['블로그', 1450, 760]] },
    bye('hi@oneline.app')],
  bike: [H1(T.bike, 'We Fix,\nWe Ride.', '2027 H1 TOWNHALL'), toc([['H1 Review', '상반기 돌아보기'], ['Key Results', '주요 성과'], ['Neighbors', '동네 손님'], ['H2 Plan', '하반기 계획'], ['Team', '정비사들'], ['Q&A', '묻고 답하기']]),
    { type: 'photo_quote', no: '01', sec: '상반기 돌아보기', photo: ph('pt-bike', '05'), text: '*바퀴공방은*\n버리려던 자전거를\n다시 길로 보냈습니다.' },
    { type: 'photo_band', no: '02', sec: '주요 성과', topic: '주요 성과 III', photo: ph('pt-bike', '03'), title: 'Key result III', text: '구청과 함께 *버려진 자전거 140대*를\n고쳐 이웃에게 보냈습니다.' },
    { type: 'teams', no: '02', sec: '주요 성과', topic: '팀별 하이라이트', title: 'Team\nhighlights', items: [['Repair', '수리팀', '수리 7,200대 | 당일 수리 82%'], ['Class', '수업팀', '정비 수업 48회 | 수강 384명'], ['Reuse', '나눔팀', '되살린 자전거 140대 | 나눔 12곳']] },
    { type: 'challenges', no: '02', sec: '주요 성과', topic: '어려웠던 점', title: 'Challenges', items: [{ photo: ph('pt-bike', '02'), k: '부품 늦게 옴', v: '자주 쓰는 부품 두 달치 미리 쌓기' }, { photo: ph('pt-bike', '06'), k: '봄철 몰림', v: '예약제와 토요일 오후 운영' }] },
    { type: 'photo_split', no: '03', sec: '동네 손님', topic: '하반기를 향한 말', photo: ph('pt-bike', '01'), en: 'Looking ahead', text: '*하반기*가 기다려지는\n이유가 있습니다.', sub: '두 번째 공방이 9월에 문을 엽니다.' },
    { type: 'photo_list', no: '04', sec: '하반기 계획', topic: '하반기 핵심', title: 'h2 Plan', photo: ph('pt-bike', '03'), text: '하반기, 우리는 세 가지에 집중합니다.', items: [['두 번째 공방', '9월, 강 건너 동네에 문 열기'], ['출장 수리', '골목으로 가는 수리 트럭'], ['학교 수업', '중학교 정비 동아리 4곳']] },
    { type: 'hub3', no: '04', sec: '하반기 계획', topic: '계획 I', title: 'Plan I', center: '두 번째\n공방', items: [['장소\n정하기', '강 건너 상가 1층, 7월 계약'], ['정비사\n뽑기', '정비사 2명 · 수업 강사 1명'], ['문 열기', '9월 첫 주, 무료 점검 행사']] },
    { type: 'violet_split', no: '04', sec: '하반기 계획', topic: '계획 II', photo: ph('pt-bike', '05'), en: 'Plan II', text: '기다리지 않게 하면\n동네가 달라집니다.', sub: '예약 앱으로 대기 시간을 절반으로 줄입니다.' },
    { type: 'pill_tree', no: '04', sec: '하반기 계획', topic: '계획 III', title: 'Plan III', k: '출장 수리', v: '수리 트럭이 골목으로 갑니다.\n어르신 댁 자전거부터 먼저.', items: ['트럭\n마련 완료', '시범 운행\n준비 중', '10월\n본격 운행'] },
    bye('fix@wheelworks.kr')],
  plant: [H1(T.plant, 'We Grow,\nWe Care.', '2027 H1 TOWNHALL'), toc([['H1 Review', '상반기 돌아보기'], ['Key Results', '주요 성과'], ['Customers', '식물 손님'], ['H2 Plan', '하반기 계획'], ['Team', '팀별 목표'], ['Q&A', '묻고 답하기']]),
    { type: 'diagonal', no: '04', sec: '하반기 계획', topic: '먼저 할 일', title: 'Key\npriorities', items: [['식물 병원\n두 배로', '회복 화분 한 달 300개'], ['구독\n늘리기', '매달 한 화분 2,000명'], ['학교 정원\n수업', '초등학교 8곳']] },
    { type: 'hub4', no: '05', sec: '팀별 목표', topic: '팀별 하반기 목표', center: 'Team\ngoals', items: [['Shop', '가게팀', '두 번째 가게 손님 월 3천 명'], ['Care', '식물 병원팀', '회복률 72% → 80%'], ['Box', '구독팀', '구독 2,000명'], ['Class', '수업팀', '학교 정원 8곳']] },
    { type: 'venn_line', no: '05', sec: '팀별 목표', topic: '우리에게 필요한 것', photo: ph('pt-plants', '01'), title: 'What we need', words: ['물', '빛', '기다림'] },
    { type: 'project', no: '05', sec: '팀별 목표', topic: '새로운 도전', name: 'PROJECT POT', en: ': New initiatives', text: '하반기에 새로 시작하는 ‘다시 쓰는 화분’입니다.\n돌아온 화분을 씻어 새 식물을 심어 보냅니다.', steps: ['화분\n모으기', '시범\n100개', '모든 가게\n확대'], object: pot(T.plant) },
    { type: 'goals', no: '05', sec: '팀별 목표', topic: '함께 만들 숫자', items: [['구독', '2,000', '명', '매달 한 화분'], ['식물 병원', '300', '개', '한 달 회복 화분'], ['만족도', '96', '점', '손님 설문']], year: '2027', label: 'H2 GOALS' },
    { type: 'believe', no: '05', sec: '팀별 목표', topic: '우리가 믿는 것', title: 'What we believe', items: ['*식물*은 천천히 자랍니다.', '*시든 화분*도 다시 살릴 수 있습니다.', '*처음 키우는 사람*이 우리의 손님입니다.'] },
    { type: 'quote_band', photo: ph('pt-plants', '02'), quote: '물 주기를 잊지 않은\n반년이었습니다.', text: '시든 화분 하나까지 다시 살려 준\n여러분 덕분에 여기까지 왔습니다.', label: 'To our team', msg: '하반기에도 천천히, 그러나 꾸준히 키워 봅시다.' },
    { type: 'qa', no: '06', sec: 'Q&A', topic: '묻고 답하기', text: '편하게 물어봐 주세요.', sub: '쪽지로 남겨도 모두 답합니다.' },
    { type: 'two_notes', title: 'To our team', items: [{ photo: ph('pt-plants', '06'), msg: '가게 문을 여는 아침마다 화분에 먼저 인사해 준 덕분에 손님이 늘었습니다.', role: 'SHOP', name: '가게팀장' }, { photo: ph('pt-plants', '04'), msg: '돌아온 화분 하나하나를 끝까지 돌봐 준 병원팀에 고맙습니다.', role: 'CARE', name: '식물 병원팀장' }] },
    bye('hello@greendrawer.kr')],
};
const only = process.argv[2];
for (const [n, pages] of Object.entries(D)) {
  if (only && only !== n) continue;
  const r = await renderWith((p) => pageHtml(T[n], p), pages, `/home/claude/canag/workspace/pt/c07/${n}`);
  console.log(n, r.length, '넘침', r.filter((x) => x.over).map((x) => x.png.split('/').pop() + ':' + x.over).join(' ') || '없음');
}
