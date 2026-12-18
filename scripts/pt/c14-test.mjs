// 콘셉트 c14 검증: 원본에 없는 발표 3개(딸기 케이크 주문 · 연말 선물 포장 교실 · 한 달 꽃 구독). 색은 내용에서, 음식 · 꽃은 사진.
import fs from 'fs';
import { renderWith } from './ptkit.mjs';
import { pageHtml } from './c14.mjs';
const W = '/home/claude/canag/workspace/photos';
function pic(n, pre) { const f = fs.readdirSync(`${W}/${n}`).find((x) => x.startsWith(pre)); const c = JSON.parse(fs.readFileSync(`${W}/${n}/candidates.json`)); const items = Array.isArray(c) ? c : c.items || c.candidates || [];
  const id = f.replace(/^\d+-/, '').replace(/\.[a-z]+$/i, '').split('_').slice(1).join('_'); const m = items.find((x) => JSON.stringify(x).includes(id));
  const who = m ? ((m.credit || '').match(/by (.+?)(,| is| licensed|$)/) || [, m.creator || ''])[1] : ''; return { src: `${W}/${n}/${f}`, cr: `${(who || '작가 미상').trim()} (${m ? (m.license || '').toUpperCase() : 'CC'})` }; }
const cred = (ps) => 'Photo: ' + [...new Set(ps.map((p) => p.cr))].join(' · ');
const T = {
  cake: { bg1: '#ffc9d6', bg2: '#ffe6d8', bg3: '#fff4e4', p1: '#ff9fb6', p1d: '#f0708f', p2: '#ffd9e2', g1: '#fff1c9', g1d: '#f5c15b', g2: '#ffe0e8', g3: '#fff8ea', line: '#6b3a45', body: 'Noto Sans KR', latin: 'Poppins' },
  wrap: { bg1: '#cfe8d8', bg2: '#f3e7e7', bg3: '#f7cfcf', p1: '#f2848a', p1d: '#d9474f', p2: '#fbe0e0', g1: '#a9dcb9', g1d: '#3f9a63', g2: '#fff', g3: '#e6f4ea', line: '#3d3a3a', body: 'Gothic A1', latin: 'Poppins' },
  bloom: { bg1: '#f9cfe2', bg2: '#fdf0c4', bg3: '#e4d6fb', p1: '#f59ac3', p1d: '#e0609b', p2: '#fde3ee', g1: '#ffe48a', g1d: '#e8b623', g2: '#fff', g3: '#efe6ff', line: '#5a4050', body: 'Noto Sans KR', latin: 'Poppins' },
};
const deck = (x, ps) => [
  { type: 'cover', script: x.script, title: x.title, sub: x.sub },
  { type: 'contents', items: x.toc },
  { type: 'photos3', n: '01', title: x.toc[0], items: x.p3.map((q, i) => ({ photo: ps[i].src, k: q[0], text: q[1] })), credit: cred(ps.slice(0, 3)) },
  { type: 'photo1', n: '02', title: x.toc[1], sub: x.p1[0], text: x.p1[1], text2: x.p1[2], photo: ps[3].src, credit: cred([ps[3]]) },
  { type: 'heart4', n: '03', title: x.toc[2], items: x.h4.map((q) => ({ l: q[0], k: q[1], text: q[2] })) },
  { type: 'section', num: '04', title: x.toc[3], text: x.secText },
  { type: 'longtext', n: '04', title: x.toc[3], paras: x.long },
  { type: 'compare', n: '05', title: x.toc[4], before: x.cmp[0], after: x.cmp[1], rows: x.rows },
  { type: 'process', n: '06', title: x.toc[5], items: x.proc.map((q) => ({ icon: q[0], text: q[1] })) },
  { type: 'thanks', text: x.thanks },
];
const D = {
  cake: deck({ script: 'Strawberry Cake', title: '딸기 케이크 주문', sub: '생일 · 기념일 케이크를 사흘 전에 예약하세요',
    toc: ['오늘의 케이크', '가장 많이 찾는 케이크', '좋은 점 네 가지', '주문 전에 읽어 주세요', '예전과 달라진 점', '주문 순서'],
    p3: [['딸기 듬뿍', '생크림 위에 딸기를\n가득 올린 케이크'], ['딸기 롤', '부드러운 시트에\n딸기를 말아 넣은 롤'], ['분홍 크림', '딸기 크림으로\n꽃처럼 짠 케이크']],
    p1: ['한 판에 딸기 서른 알', '가장 많이 찾는 케이크는 생크림 위에 딸기를 서른 알 넘게 올린 둥근 케이크예요. 지름 18cm, 네 명이 먹기 알맞아요.', '딸기는 그날 아침에 받은 것만 쓰고, 크림은 주문이 들어오면 그때 쳐요. 초와 작은 칼은 함께 넣어 드려요.'],
    h4: [['S', 'Strengths', '그날 받은 딸기만 써요.'], ['W', 'Weaknesses', '하루 20개만 만들어요.'], ['O', 'Opportunities', '봄에는 딸기가 가장 달아요.'], ['T', 'Threats', '여름엔 딸기 대신 복숭아.']],
    secText: '주문하기 전에 꼭 알아 두실 것을 정리했어요.',
    long: ['케이크는 사흘 전까지 예약해 주세요. 딸기는 그날 아침에 들어오는 만큼만 쓰기 때문에 하루에 스무 개까지만 만들어요. 예약이 다 차면 그날은 받을 수 없어요.', '찾으러 오실 때는 차에 에어컨을 켜 두시면 좋아요. 생크림은 따뜻하면 녹기 때문에, 들고 가는 시간이 한 시간이 넘으면 아이스팩을 넣어 드려요.', '글씨 판은 열 글자까지 써 드려요. 알레르기가 있으면 주문할 때 꼭 알려 주세요.'],
    cmp: ['Before', 'After'], rows: [['전화로만 예약', '메시지로도 예약'], ['찾는 시간 아무 때나', '30분 단위로 찾는 시간 정하기'], ['글씨 판 다섯 글자', '글씨 판 열 글자'], ['초는 따로 사기', '초 · 칼 함께 넣기']],
    proc: [['box', '케이크 고르기'], ['clock', '찾는 날 · 시간 정하기'], ['heart', '글씨 판 문구 적기'], ['star', '찾으러 오기']], thanks: '맛있는 날 되세요.\n주문은 사흘 전까지 받아요.' }, [pic('pt-cake', '03'), pic('pt-cake', '04'), pic('pt-cake', '05'), pic('pt-cake', '02')]),
  wrap: deck({ script: 'Gift Wrapping', title: '선물 포장 교실', sub: '연말 선물을 직접 예쁘게 싸 보는 두 시간',
    toc: ['교실 둘러보기', '오늘 싸 볼 선물', '이 수업의 좋은 점', '수업 전에 읽어 주세요', '예전 포장과 비교', '포장 순서'],
    p3: [['나무 아래 선물', '다 싼 선물은\n트리 아래에'], ['무늬 종이', '눈사람 · 줄무늬\n종이를 골라요'], ['쌓인 선물', '크기별로\n쌓아 두기']],
    p1: ['종이 한 장으로 상자 싸기', '오늘은 신발 상자 크기 선물을 종이 한 장으로 싸요. 종이는 상자 둘레보다 손가락 두 마디만큼 길게 자르면 남지도 모자라지도 않아요.', '테이프는 세 조각만 써요. 마지막에 리본을 묶고 이름표를 달면 끝이에요.'],
    h4: [['S', 'Strengths', '재료는 모두 준비해 드려요.'], ['W', 'Weaknesses', '한 반은 열 명까지예요.'], ['O', 'Opportunities', '12월엔 선물이 많아요.'], ['T', 'Threats', '큰 상자는 따로 연습해요.']],
    secText: '오시기 전에 알아 두면 좋은 것을 정리했어요.',
    long: ['싸 볼 선물은 직접 가져오셔도 되고, 교실에 있는 빈 상자로 연습해도 돼요. 가져오실 때는 신발 상자보다 작은 크기가 좋아요.', '종이, 리본, 테이프, 이름표는 모두 준비해 드려요. 다 싼 선물은 쇼핑백에 넣어 가져가실 수 있어요.', '수업은 두 시간이고, 중간에 따뜻한 차를 마시며 10분 쉬어요.'],
    cmp: ['Before', 'After'], rows: [['종이를 대충 잘라 남음', '둘레 + 두 마디만큼 자르기'], ['테이프를 여러 번', '테이프는 세 조각만'], ['리본이 금방 풀림', '두 번 감아 나비 묶기'], ['이름을 종이에 직접', '작은 이름표 달기']],
    proc: [['box', '상자 크기 재기'], ['star', '종이 고르고 자르기'], ['heart', '접어서 테이프 세 조각'], ['flag', '리본 · 이름표 달기']], thanks: '따뜻한 연말 보내세요.\n다 싼 선물은 쇼핑백에 담아 가세요.' }, [pic('pt-gift', '02'), pic('pt-gift', '03'), pic('pt-gift', '05'), pic('pt-gift', '04')]),
  bloom: deck({ script: 'Monthly Flowers', title: '한 달 꽃 구독', sub: '매주 금요일, 제철 꽃 한 다발이 문 앞에',
    toc: ['이번 달 꽃', '첫 주 꽃다발', '구독의 좋은 점', '받기 전에 읽어 주세요', '한 번 사기와 비교', '받는 순서'],
    p3: [['꽃시장에서', '새벽 꽃시장에서\n직접 골라요'], ['장미 · 카네이션', '둘째 주에는\n붉은 꽃'], ['꽃밭의 튤립', '셋째 주에는\n색색의 튤립']],
    p1: ['봄을 여는 분홍 튤립', '첫 주에는 분홍 튤립 열 송이를 보내 드려요. 봉오리가 반쯤 열린 꽃이라 일주일 내내 조금씩 피어나요.', '받자마자 줄기 끝을 비스듬히 자르고, 물은 이틀에 한 번 갈아 주세요. 꽃병이 없으면 첫 주에 작은 유리병을 함께 보내 드려요.'],
    h4: [['S', 'Strengths', '매주 다른 제철 꽃.'], ['W', 'Weaknesses', '고르는 꽃은 정할 수 없어요.'], ['O', 'Opportunities', '봄에는 꽃 종류가 많아요.'], ['T', 'Threats', '날이 더우면 빨리 시들어요.']],
    secText: '처음 받기 전에 알아 두면 좋은 것을 모았어요.',
    long: ['꽃은 매주 금요일 오전에 문 앞으로 가요. 집에 사람이 없어도 상자 안에 물주머니가 있어 저녁까지 괜찮아요.', '한 달은 네 번이고, 어떤 꽃이 올지는 그 주 꽃시장에 따라 달라요. 받기 싫은 꽃이 있으면 처음에 알려 주세요.', '여행으로 한 주 쉬고 싶으면 수요일까지 말씀해 주시면 그 주는 건너뛰어요.'],
    cmp: ['Before', 'After'], rows: [['그때그때 꽃집 가기', '매주 금요일 문 앞에'], ['같은 꽃만 사게 됨', '매주 다른 제철 꽃'], ['꽃병 따로 사기', '첫 주에 유리병 함께'], ['한 다발씩 값 치르기', '한 달 네 번을 한 번에']],
    proc: [['heart', '좋아하는 색 고르기'], ['clock', '받을 요일 확인'], ['box', '금요일 문 앞 상자'], ['leaf', '줄기 자르고 물 갈기']], thanks: '꽃 같은 한 주 보내세요.\n다음 금요일에 또 만나요.' }, [pic('pt-flowers', '02'), pic('pt-flowers', '07'), pic('pt-flowers', '06'), pic('pt-flowers', '08')]),
};
const only = process.argv[2];
for (const [n, pages] of Object.entries(D)) {
  if (only && only !== n) continue;
  const r = await renderWith((p) => pageHtml(T[n], p), pages, `/home/claude/canag/workspace/pt/c14/${n}`);
  console.log(n, r.length, '넘침', r.filter((x) => x.over).length);
}
