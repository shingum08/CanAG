// 콘셉트 c15 검증: 원본에 없는 마케팅 발표 3개(동네 서점 · 새벽 러닝 크루 · 자전거 출퇴근 앱). 번짐 색은 내용에서, 사진은 흑백.
import fs from 'fs';
import { renderWith } from './ptkit.mjs';
import { pageHtml } from './c15.mjs';
const W = '/home/claude/canag/workspace/photos';
function pic(n, pre) { const f = fs.readdirSync(`${W}/${n}`).find((x) => x.startsWith(pre)); const c = JSON.parse(fs.readFileSync(`${W}/${n}/candidates.json`)); const items = Array.isArray(c) ? c : c.items || c.candidates || [];
  const id = f.replace(/^\d+-/, '').replace(/\.[a-z]+$/i, '').split('_').slice(1).join('_'); const m = items.find((x) => JSON.stringify(x).includes(id));
  const who = m ? ((m.credit || '').match(/by (.+?)(,| is| licensed|$)/) || [, m.creator || ''])[1] : ''; return { src: `${W}/${n}/${f}`, cr: `${(who || '작가 미상').trim()} (${m ? (m.license || '').toUpperCase() : 'CC'})` }; }
const cred = (ps) => 'Photo: ' + [...new Set(ps.map((p) => p.cr))].join(' · ');
const T = {
  books: { co: 'Corner Books', glow: '#b9dcae', tint: '#e5f1df', mid: '#b4d4a8', ink: '#3f4a40', body: 'Noto Sans KR' },
  run: { co: 'Dawn Runners', glow: '#ffc79e', tint: '#ffeadb', mid: '#ffbd8c', ink: '#4a423c', body: 'Noto Sans KR' },
  bike: { co: 'Pedal Commute', glow: '#9fd9e4', tint: '#def1f4', mid: '#9cd0da', ink: '#3b4a4e', body: 'Noto Sans KR' },
};
function deck(x, ps) {
  const P = (i) => ps[i % ps.length];
  return [
    { type: 'cover', date: x.date, t1: x.t1, t2: x.t2, desc: x.desc, info: x.info },
    { type: 'agenda', title: 'Agenda', sub: x.agendaSub, text: x.agendaText, items: x.parts },
    { type: 'chapter', n: '02', title: 'Chapter 1', sub: x.parts[0], text: x.ch1, tag: x.tag },
    { type: 'values', n: '03', title: 'Mission & Values', text: x.mission, keys: x.values },
    { type: 'quote', n: '04', quote: x.quote, text: x.quoteText, photo: P(0).src, credit: cred([P(0)]) },
    { type: 'objectives4', n: '05', title: 'Defining\nObjectives', sub: x.objSub, text: x.objText, items: x.obj.map((q) => ({ k: q[0], text: q[1] })) },
    { type: 'brand2', n: '06', title: 'The Brand', text: x.brandText, items: x.brand.map((q, i) => ({ k: q[0], text: q[1], photo: P(1 + i).src })), credit: cred([P(1), P(2)]) },
    { type: 'audience3', n: '07', title: 'Target Audience', tag: x.audTag, items: x.aud.map((q) => ({ k: q[0], text: q[1] })) },
    { type: 'mindmap4', n: '08', center: x.center, text: x.centerText, items: x.mm.map((q) => ({ k: q[0], text: q[1] })) },
    { type: 'pains3', n: '09', title: 'Pain Points', text: x.painText, items: x.pains.map((q) => ({ k: q[0], text: q[1] })) },
    { type: 'venn3', n: '10', title: 'Pain Points', sub: '서로 겹치는 문제', items: x.venn, text: x.vennText, list: x.vennList },
    { type: 'solutions', n: '11', title: 'Solutions', sub: x.solSub, text: x.solText, list: x.solList, photos: [P(3).src, P(4).src], credit: cred([P(3), P(4)]) },
    { type: 'process4', n: '12', title: 'Service Process', items: x.proc.map((q, i) => ({ k: `Step ${i + 1}`, text: q, photo: P(i + 1).src })), credit: cred([1, 2, 3, 4].map(P)) },
    { type: 'visual2', n: '13', title: 'Visual Style', sub: x.visSub, text: x.visText, items: x.vis.map((q) => ({ k: q[0], text: q[1] })) },
    { type: 'donut', n: '14', title: 'Content Strategy', sub: x.dSub, text: x.dText, legend: x.legend, pct: x.pct, cardTitle: x.dCard[0], cardSub: x.dCard[1] },
    { type: 'triangle', n: '15', title: 'Business Model', sub: x.bmSub, center: x.bmCenter, items: x.bm.map((q) => ({ icon: q[0], k: q[1], text: q[2] })) },
    { type: 'strategy', n: '16', title: 'Marketing\nStrategy', text: x.mkText, list: x.mkList, photo: P(5).src, credit: cred([P(5)]) },
    { type: 'question', n: '17', tag: 'Conclusion', title: 'Question?', text: x.qText, photo: P(0).src, credit: cred([P(0)]) },
    { type: 'goals2', n: '18', title: 'Goals', sub: x.goalSub, cols: x.goals.map((q) => ({ k: q[0], list: q[1] })) },
    { type: 'thanks', date: x.date, tag: x.tag, text: x.thanksText, info: x.info },
  ];
}
const D = {
  books: deck({ date: '2027. 03. 02', t1: 'CORNER', t2: 'BOOKS', desc: '골목 서점을 다시 동네의 거실로. 한 해 동안 할 일을 정리한 발표입니다.', info: [['발표', '운영팀 한서윤'], ['연락', '02-000-0000'], ['누리집', 'cornerbooks.example']],
    agendaSub: '동네 서점 다시 알리기', agendaText: '올해 서점을 어떻게 알리고, 누구를 다시 부를지 정리했습니다.', parts: ['서점이 지금 어디에 있나', '누구에게 알릴까', '무엇이 어려운가', '올해 할 일'],
    ch1: '골목 서점의 지금을 숫자와 손님 이야기로 살펴봅니다.', tag: '2027 1분기',
    mission: '책 한 권으로 이웃이 만나는 곳. 사러 오지 않아도 들르고 싶은 서점이 되려 합니다.', values: ['동네 거실', '골라 주는 책', '작은 모임', '오래 머물기', '손글씨 추천'],
    quote: '책을 팔기보다 머물게 한다', quoteText: '손님이 가장 많이 남긴 말은 “오래 있어도 눈치 안 보여서 좋다”였습니다.',
    objSub: '올해의 네 가지 목표', objText: '모든 목표는 분기마다 숫자로 확인합니다. 숫자는 예시입니다.', obj: [['다시 오는 손님', '한 달에 두 번 오는 손님 300명'], ['작은 모임', '한 달에 모임 네 번'], ['추천 카드', '매주 손글씨 추천 열 장'], ['동네 소식', '한 달에 한 번 소식지']],
    brandText: '서점의 얼굴은 책장과 사람입니다. 두 가지를 중심으로 서점을 소개합니다.', brand: [['책장', '주인이 직접 고른 책 2,400권'], ['머무는 자리', '창가와 큰 탁자, 시간 제한 없이']],
    audTag: '누구에게 알릴까', aud: [['이웃', '걸어서 10분 안에 사는 사람'], ['학생', '방과 후 갈 곳이 필요한 학생'], ['모임', '책 모임을 열고 싶은 사람']],
    center: '동네\n거실', centerText: '네 가지가 이어져 서점이 동네의 거실이 됩니다.', mm: [['책 고르기', '주인이 골라 주는 책'], ['머물기', '시간 제한 없는 자리'], ['모이기', '작은 책 모임'], ['다시 오기', '단골 카드와 소식지']],
    painText: '손님 인터뷰에서 가장 많이 나온 세 가지 어려움입니다.', pains: [['몰라요', '골목 안이라 서점이 있는지 모릅니다.'], ['비싸요', '큰 서점보다 책값이 비싸다고 느낍니다.'], ['어색해요', '사지 않고 머물기가 어색합니다.']],
    venn: ['위치', '가격', '분위기'], vennText: '세 문제는 따로가 아니라 서로 이어져 있습니다. 모르니 오지 않고, 오지 않으니 분위기를 모릅니다.', vennList: ['골목 입구에 작은 간판', '단골 카드로 열 번에 한 권', '“머물러도 돼요” 안내판'],
    solSub: '세 가지 해결', solText: '어려움 하나마다 한 가지씩, 바로 할 수 있는 일부터 합니다.', solList: ['골목 입구 간판과 바닥 화살표', '단골 카드 · 책 한 권 선물', '창가 자리 “머물러도 돼요”'],
    proc: ['서점 찾기', '책 고르기', '자리에 머물기', '다시 오기'],
    visSub: '서점이 보이는 방식', visText: '종이와 나무, 손글씨. 차갑지 않게 보이도록 두 가지를 지킵니다.', vis: [['손글씨', '추천 카드는 모두 손으로'], ['나무색', '간판과 안내판은 나무색으로']],
    dSub: '알리는 곳 나누기', dText: '알리는 힘의 대부분은 동네 안에 씁니다. 온라인은 소식지를 대신하는 정도로만 씁니다.', legend: [['동네', '간판 · 소식지 · 모임'], ['온라인', '동네 소식 계정']], pct: 70, dCard: ['알리는 힘 나누기', '한 해 계획 기준'],
    bmSub: '서점이 버는 방법', bmCenter: '동네\n서점', bm: [['chart', '책 판매', '골라 주는 책'], ['people', '모임', '작은 참가비'], ['heart', '단골', '단골 카드 혜택']],
    mkText: '올해는 큰 광고 대신 동네 안에서 한 사람씩 다시 부르는 데 집중합니다.', mkList: ['골목 입구 간판', '한 달 한 번 소식지', '매주 손글씨 추천', '분기마다 작은 축제'],
    qText: '궁금한 점은 언제든 서점 계산대에서 물어보세요.', goalSub: '올해 숫자 목표 (예시)', goals: [['손님', ['한 달 두 번 오는 손님 300명', '모임 참가자 한 달 40명', '단골 카드 500장']], ['서점', ['추천 카드 한 해 500장', '소식지 열두 번', '작은 축제 네 번']]],
    thanksText: '골목 끝 작은 서점에서 기다릴게요.' }, [pic('pt-books', '01'), pic('pt-library2', '03'), pic('pt-books', '02'), pic('pt-library2', '04'), pic('pt-books', '03'), pic('pt-library2', '06')]),
  run: deck({ date: '2027. 04. 05', t1: 'DAWN', t2: 'RUNNERS', desc: '새벽 6시에 함께 달리는 러닝 크루. 올봄 새 회원을 모으는 계획입니다.', info: [['발표', '크루장 박지호'], ['연락', '010-0000-0000'], ['모임', 'dawnrunners.example']],
    agendaSub: '새벽 러닝 크루 회원 모집', agendaText: '올봄 새 회원 30명을 모으기 위한 계획을 정리했습니다.', parts: ['크루가 지금 어디에 있나', '누구를 부를까', '왜 망설일까', '봄 모집 계획'],
    ch1: '지난 1년 동안의 크루를 숫자와 회원 이야기로 돌아봅니다.', tag: '2027 봄',
    mission: '혼자서는 못 일어나는 새벽을 함께 여는 크루. 빠르기보다 꾸준히 달립니다.', values: ['같이 출발', '아무도 안 남기기', '천천히 꾸준히', '인사 먼저', '기록은 나만'],
    quote: '빨리보다 같이 달린다', quoteText: '회원들이 크루에 남는 가장 큰 까닭은 “기다려 주는 사람이 있어서”였습니다.',
    objSub: '봄 모집의 네 가지 목표', objText: '목표는 모두 예시 숫자이며 매달 확인합니다.', obj: [['새 회원', '봄에 30명'], ['첫 달 남기', '새 회원 8할이 한 달 넘게'], ['페이서', '속도별 페이서 4명'], ['안전', '다치는 사람 0명']],
    brandText: '크루는 사람과 길로 기억됩니다. 두 가지를 중심으로 소개합니다.', brand: [['새벽 길', '강변 5km 고리 코스'], ['함께 출발', '속도별 네 무리로 같이 출발']],
    audTag: '누구를 부를까', aud: [['직장인', '출근 전 한 시간이 있는 사람'], ['초보', '5km가 아직 어려운 사람'], ['복귀자', '오랜만에 다시 달리는 사람']],
    center: '새벽\n크루', centerText: '네 가지가 이어져 새벽 달리기가 습관이 됩니다.', mm: [['같이 일어나기', '전날 밤 출석 알림'], ['같이 출발', '속도별 네 무리'], ['같이 마무리', '스트레칭 10분'], ['다시 오기', '한 달 출석 배지']],
    painText: '가입을 망설인 사람들에게 들은 세 가지 까닭입니다.', pains: [['못 따라가요', '다른 사람보다 느릴까 걱정합니다.'], ['못 일어나요', '새벽 6시가 너무 이릅니다.'], ['어색해요', '모르는 사람과 달리기가 어색합니다.']],
    venn: ['속도', '시간', '사람'], vennText: '세 걱정은 서로 이어져 있습니다. 느릴까 봐 늦게 가고, 늦으니 더 어색해집니다.', vennList: ['가장 느린 무리부터 출발', '전날 밤 출석 알림', '첫날은 페이서가 옆에'],
    solSub: '세 가지 해결', solText: '걱정 하나마다 한 가지씩 바로 할 수 있는 일을 정했습니다.', solList: ['걷기 섞인 초보 무리 만들기', '출석 알림과 짝꿍 깨우기', '첫날 짝꿍 페이서'],
    proc: ['신청하기', '짝꿍 만나기', '같이 달리기', '한 달 배지'],
    visSub: '크루가 보이는 방식', visText: '새벽빛 주황 하나만 씁니다. 옷과 깃발, 안내판 모두 같은 주황으로.', vis: [['주황 하나', '깃발 · 조끼 · 안내판'], ['큰 숫자', '거리와 시간은 크게']],
    dSub: '모집 알리기 나누기', dText: '대부분은 회원이 친구를 데려오는 방식으로 알립니다. 동네 게시판은 보조로 씁니다.', legend: [['친구 초대', '회원 한 명이 한 명씩'], ['동네 게시판', '공원 · 아파트 게시판']], pct: 65, dCard: ['알리는 힘 나누기', '봄 모집 기준'],
    bmSub: '크루가 꾸려지는 방법', bmCenter: '새벽\n크루', bm: [['people', '회비', '한 달 만 원'], ['shoe', '대회', '함께 나가는 대회'], ['heart', '후원', '동네 가게 물 · 간식']],
    mkText: '봄 모집은 큰 광고 대신 회원이 한 명씩 데려오는 방식으로 합니다.', mkList: ['회원마다 초대 카드 두 장', '공원 게시판 포스터', '첫날 짝꿍 페이서', '한 달 출석 배지'],
    qText: '궁금한 점은 토요일 새벽 6시, 강변 입구에서 물어보세요.', goalSub: '봄 숫자 목표 (예시)', goals: [['회원', ['새 회원 30명', '첫 달 남기 8할', '친구 초대 40명']], ['크루', ['페이서 4명', '다치는 사람 0명', '봄 대회 함께 나가기']]],
    thanksText: '토요일 새벽, 강변에서 만나요.' }, [pic('pt-track', '04'), pic('pt-shoe', '02'), pic('pt-run', '03'), pic('pt-track', '03'), pic('pt-shoe', '05'), pic('pt-track', '01')]),
  bike: deck({ date: '2027. 05. 10', t1: 'PEDAL', t2: 'COMMUTE', desc: '자전거 출퇴근을 쉽게 만드는 앱. 첫 해 알리기 계획입니다.', info: [['발표', '기획 이도윤'], ['연락', '02-000-0000'], ['누리집', 'pedalcommute.example']],
    agendaSub: '자전거 출퇴근 앱 알리기', agendaText: '첫 해에 누구에게, 어떻게 앱을 알릴지 정리했습니다.', parts: ['앱이 하는 일', '누구에게 알릴까', '왜 망설일까', '첫 해 계획'],
    ch1: '자전거 출퇴근이 왜 어려운지, 앱이 무엇을 돕는지 봅니다.', tag: '2027 2분기',
    mission: '차 대신 자전거로 가는 출근길을 쉽고 안전하게. 길 찾기부터 주차까지 돕습니다.', values: ['안전한 길', '짧은 준비', '주차 걱정 0', '날씨 알림', '함께 출근'],
    quote: '출근길을 조금 더 가볍게', quoteText: '시험 사용자가 가장 많이 남긴 말은 “길만 알면 탈 수 있겠다”였습니다.',
    objSub: '첫 해의 네 가지 목표', objText: '목표는 모두 예시 숫자이며 분기마다 확인합니다.', obj: [['사용자', '첫 해 1만 명'], ['매주 출근', '한 주에 두 번 타는 사람 3천 명'], ['안전 길', '자전거 길 지도 200곳'], ['주차', '자전거 주차 자리 500곳']],
    brandText: '앱은 길과 주차, 두 가지로 기억됩니다.', brand: [['안전한 길', '차가 적은 길만 이어 붙인 지도'], ['주차 자리', '회사 근처 빈 자리 알림']],
    audTag: '누구에게 알릴까', aud: [['가까운 출근', '회사까지 5km 안'], ['처음 타는', '자전거 출근이 처음'], ['회사', '직원 출근을 돕고 싶은 회사']],
    center: '가벼운\n출근', centerText: '네 가지가 이어져 자전거 출근이 습관이 됩니다.', mm: [['길 찾기', '차 적은 길'], ['날씨', '비 오기 전 알림'], ['주차', '빈 자리 알림'], ['기록', '한 달 출근 기록']],
    painText: '시험 사용자에게 들은 세 가지 어려움입니다.', pains: [['길이 무서워요', '차가 많은 길이 무섭습니다.'], ['둘 곳이 없어요', '회사 앞에 자전거를 둘 곳이 없습니다.'], ['땀이 나요', '도착하면 땀이 나서 곤란합니다.']],
    venn: ['길', '주차', '준비'], vennText: '세 문제가 겹쳐서 “다음에 타자”가 됩니다. 하나만 풀려도 타는 날이 늘어납니다.', vennList: ['차 적은 길만 잇는 지도', '회사 근처 주차 자리 알림', '천천히 가는 15분 코스'],
    solSub: '세 가지 해결', solText: '어려움 하나마다 앱이 할 수 있는 일을 하나씩 정했습니다.', solList: ['안전한 길 지도', '주차 빈 자리 알림', '땀 안 나는 속도 안내'],
    proc: ['길 고르기', '자전거 점검', '출근하기', '주차하기'],
    visSub: '앱이 보이는 방식', visText: '하늘색 하나와 흑백 사진. 길 안내는 크게, 나머지는 조용하게.', vis: [['하늘색', '안전한 길만 하늘색'], ['큰 글씨', '남은 거리 · 시간은 크게']],
    dSub: '알리는 곳 나누기', dText: '회사와 함께 직원에게 알리는 데 가장 많이 씁니다. 나머지는 동네 자전거 가게와 함께 합니다.', legend: [['회사와 함께', '직원 출근 지원'], ['자전거 가게', '점검 할인 카드']], pct: 60, dCard: ['알리는 힘 나누기', '첫 해 계획 기준'],
    bmSub: '앱이 버는 방법', bmCenter: '자전거\n출근', bm: [['people', '회사 요금', '직원 수만큼'], ['box', '주차 자리', '주차 제휴'], ['star', '가게 제휴', '점검 할인']],
    mkText: '첫 해는 회사 열 곳과 함께 직원 출근을 돕는 데 집중합니다.', mkList: ['회사 열 곳과 함께 시작', '자전거 가게 점검 할인', '한 달 출근 기록 배지', '비 오는 날 미리 알림'],
    qText: '궁금한 점은 앱 안 “물어보기”로 남겨 주세요.', goalSub: '첫 해 숫자 목표 (예시)', goals: [['사용자', ['사용자 1만 명', '한 주 두 번 3천 명', '회사 열 곳']], ['지도', ['안전 길 200곳', '주차 자리 500곳', '자전거 가게 30곳']]],
    thanksText: '내일 출근길은 자전거로 가 볼까요.' }, [pic('pt-bike', '05'), pic('pt-bike', '01'), pic('pt-bike', '06'), pic('pt-bike', '03'), pic('pt-desk', '01'), pic('pt-desk', '04')]),
};
const only = process.argv[2];
for (const [n, pages] of Object.entries(D)) {
  if (only && only !== n) continue;
  const r = await renderWith((p) => pageHtml(T[n], p), pages, `/home/claude/canag/workspace/pt/c15/${n}`);
  console.log(n, r.length, '넘침', r.filter((x) => x.over).map((x) => x.png.split('/').pop() + ':' + x.over).join(' ') || '없음');
}
