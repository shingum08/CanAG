// 콘셉트 c13 검증: 원본에 없는 귀여운 발표 3개(디저트 탐방 · 반려식물 교실 · 독서 동아리). 바깥색 · 캐릭터 모양은 내용에서.
import fs from 'fs';
import { renderWith } from './ptkit.mjs';
import { pageHtml } from './c13.mjs';
const W = '/home/claude/canag/workspace/photos';
function pic(n, pre) { const f = fs.readdirSync(`${W}/${n}`).find((x) => x.startsWith(pre)); const c = JSON.parse(fs.readFileSync(`${W}/${n}/candidates.json`)); const items = Array.isArray(c) ? c : c.items || c.candidates || [];
  const id = f.replace(/^\d+-/, '').replace(/\.[a-z]+$/i, '').split('_').slice(1).join('_'); const m = items.find((x) => JSON.stringify(x).includes(id));
  const who = m ? ((m.credit || '').match(/by (.+?)(,| is| licensed|$)/) || [, m.creator || ''])[1] : ''; return { src: `${W}/${n}/${f}`, cr: `${(who || '작가 미상').trim()} (${m ? (m.license || '').toUpperCase() : 'CC'})` }; }
const cred = (ps) => 'Photo: ' + [...new Set(ps.map((p) => p.cr))].join(' · ');
const T = {
  sweet: { out: '#ffd9c2', tabs: ['#ffb8a8', '#ffe39a', '#fff3d6', '#f7c9de'], a: '#ff7a45', b: '#e8833a', l1: '#ffe3d3', l2: '#ffd2b0', heart: '#ff6b6b', layers: ['#ff8a65', '#ffb74d', '#ffd54f', '#f8a5c2'], mascotTop: 'bun', mTop: '#f3c27a', mascotBot: 'cloud', mBot: '#fff1e0', body: 'Noto Sans KR' },
  plant: { out: '#cdeccf', tabs: ['#b9e4a8', '#d8f0c2', '#fff6c8', '#cfe9f2'], a: '#38a85a', b: '#6dbb4b', l1: '#e3f6d8', l2: '#c8eab0', heart: '#ff7aa2', layers: ['#5cbf6a', '#9ad46b', '#d6e86a', '#8fd3c7'], mascotTop: 'sprout', mTop: '#c8ecc0', mascotBot: 'cloud', mBot: '#e9f7dd', body: 'Gothic A1' },
  book: { out: '#dcd2f5', tabs: ['#c9b8f2', '#b8d4f5', '#fde7b0', '#f5c7da'], a: '#7a5cd6', b: '#6d79d8', l1: '#ece6fb', l2: '#d5ccf6', heart: '#e85d8f', layers: ['#9b7ff0', '#7fa8f0', '#f0b97f', '#f07fa8'], mascotTop: 'book', mTop: '#fff3c4', mascotBot: 'cloud', mBot: '#eae4fb', body: 'IBM Plex Sans KR' },
};
const deck = (x, ps) => [
  { type: 'cover', search: x.search, l1: x.l1, l2: x.l2 },
  { type: 'contents', title: '목차', lead: x.lead, items: x.toc },
  { type: 'keyword', title: x.kwTitle, msg: x.msg, text: x.msgText },
  { type: 'image', title: x.imgTitle, text: x.imgText, photo: ps[0].src, credit: cred([ps[0]]) },
  { type: 'compare', title: x.cmpTitle, items: x.cmp },
  { type: 'points', title: x.ptTitle, items: x.pts.map((q) => ({ k: q[0], text: q[1] })) },
  { type: 'graph', title: x.gTitle, labels: x.g.map((q) => q[0]), vals: x.g.map((q) => q[1]), text: x.gText },
  { type: 'image3', title: x.i3Title, items: x.i3.map((q, i) => ({ photo: ps[i + 1].src, k: q[0], text: q[1] })), credit: cred(ps.slice(1, 4)) },
  { type: 'layers', title: x.lyTitle, items: x.ly.map((q) => ({ k: q[0], text: q[1] })) },
  { type: 'end', l1: x.e1, l2: x.e2, url: x.url },
];
const D = {
  sweet: deck({ search: '우리 동네 디저트 지도', l1: '달콤한 골목', l2: '디저트 탐방기', lead: '토요일 오후 세 시간,\n골목 다섯 곳을 걸으며\n맛본 것만 적었어요.',
    toc: [['탐방 규칙', '세 시간 · 다섯 곳 · 한 입씩'], ['가게 둘 비교', '빵집과 젤라또 가게'], ['한 입 점수', '줄 서는 시간과 만족도'], ['다음 탐방', '가을에 가 볼 곳']],
    kwTitle: '*한 줄* 결론', msg: '줄이 짧은 집이 더 맛있었다!', msgText: '다섯 곳 중 줄이 가장 짧았던 두 곳이 점수도 가장 높았어요. 유명한 가게보다 동네 사람들이 자주 가는 집을 먼저 들러 보세요.',
    imgTitle: '*첫* 번째 가게', imgText: '골목 입구 빵집은 아침 7시에 문을 열어요. 껍질이 바삭한 시골빵이 대표 메뉴라 오후 두 시면 다 팔리니 일찍 가야 해요. 한 덩이를 넷이 나눠 먹으니 딱 알맞았어요. 버터 대신 올리브유를 조금 찍어 먹는 걸 가게에서 추천해 주었어요.',
    cmpTitle: '*두* 가게 비교', cmp: [{ k: '빵집', head: '아침에 가면 좋은 곳', list: ['오전 7시 오픈, 오후 2시 품절', '시골빵 한 덩이를 넷이 나눠 먹기', '창가 자리 4개뿐'] }, { k: '젤라또', head: '오후에 가면 좋은 곳', list: ['오후 1시 오픈, 저녁 9시까지', '맛 두 가지를 한 컵에', '줄이 짧아 바로 먹을 수 있음'] }],
    ptTitle: '*탐방* 규칙 세 가지', pts: [['한 입씩만', '다섯 곳을 다 맛보려면 한 곳에서 한 가지만 시켜요.'], ['걸어서 이동', '골목 사이는 걸어서 10분 안이에요.'], ['점수는 바로', '먹자마자 5점 만점으로 적어요.']],
    gTitle: '*가게별* 점수', g: [['빵집', 92], ['젤라또', 88], ['카페', 70], ['떡집', 64], ['과자점', 75]], gText: '다섯 명이 매긴 점수의 평균(100점 만점)이에요. 빵집과 젤라또 가게가 가장 높았어요.',
    i3Title: '*오늘* 먹은 것', i3: [['젤라또 두 맛', '피스타치오와 딸기'], ['라테 한 잔', '쉬어 가는 카페에서'], ['샐러드 한 그릇', '마지막 가게에서']],
    lyTitle: '*점수* 매기는 법', ly: [['맛', '한 입 먹고 바로 적는 첫인상'], ['가격', '한 사람 5천 원 안인지'], ['기다림', '줄 서는 시간이 10분 안인지'], ['다시 갈까', '다음에 또 오고 싶은지']],
    e1: '달콤하게', e2: '들어주셔서 고마워요', url: 'sweet-map.example' }, [pic('pt-bakery', '02'), pic('pt-gelato', '04'), pic('pt-cafe', '04'), pic('pt-cook', '05')]),
  plant: deck({ search: '처음 키우는 반려식물', l1: '초록 친구', l2: '반려식물 교실', lead: '물 주기만 알면\n식물은 오래 살아요.\n한 시간 수업을 소개해요.',
    toc: [['수업 소개', '한 시간 · 화분 하나'], ['두 식물 비교', '빛을 좋아하는 · 그늘을 좋아하는'], ['물 주는 법', '손가락으로 흙 확인'], ['데려가기', '내 화분 하나']],
    kwTitle: '*가장* 중요한 것', msg: '물은 흙이 마르면 듬뿍!', msgText: '식물이 시드는 가장 흔한 까닭은 물을 너무 자주 주는 거예요. 손가락 한 마디만큼 흙이 말랐을 때, 화분 아래로 물이 흐를 만큼 듬뿍 주세요.',
    imgTitle: '*수업*하는 곳', imgText: '수업은 볕이 잘 드는 작은 온실에서 해요. 한 반은 여덟 명이고, 모두 같은 화분 하나를 직접 심어 집으로 데려가요. 흙과 화분, 식물 한 포기는 수업비에 들어 있어요. 앞치마와 장갑은 빌려 드려요.',
    cmpTitle: '*두* 식물 비교', cmp: [{ k: '해 좋아', head: '창가에 두는 식물', list: ['하루 네 시간 넘게 볕', '흙이 마르면 바로 물', '잎이 두꺼워요'] }, { k: '그늘 좋아', head: '방 안쪽에 두는 식물', list: ['밝은 그늘이면 충분', '열흘에 한 번 물', '잎이 얇고 넓어요'] }],
    ptTitle: '*오늘* 배우는 것', pts: [['흙 확인하기', '손가락 한 마디를 넣어 흙이 말랐는지 봐요.'], ['물 듬뿍 주기', '화분 아래로 흐를 만큼 한 번에 줘요.'], ['자리 정하기', '볕을 좋아하는지 그늘을 좋아하는지 보고 자리를 골라요.']],
    gTitle: '*수강생* 수', g: [['1월', 24], ['2월', 32], ['3월', 56], ['4월', 72], ['5월', 64]], gText: '봄이 되면 수강생이 늘어요. 4월 반은 일찍 마감되니 미리 신청해 주세요. (숫자는 예시예요)',
    i3Title: '*교실* 둘러보기', i3: [['선반 위 화분', '작은 화분 세 개'], ['벽 화분', '벽에 기대 키우는 화분'], ['내 화분', '수업에서 심는 화분 하나']],
    lyTitle: '*건강*한 화분 층', ly: [['흙', '물이 잘 빠지는 흙'], ['자갈', '화분 바닥에 한 줌'], ['뿌리', '흙 속에 숨을 쉬게'], ['잎', '먼지는 젖은 천으로']],
    e1: '초록초록', e2: '들어주셔서 고마워요', url: 'green-friend.example' }, [pic('pt-plants', '01'), pic('pt-plants', '04'), pic('pt-plants', '02'), pic('pt-plants', '06')]),
  book: deck({ search: '한 달에 한 권 읽기', l1: '책벌레', l2: '독서 동아리', lead: '한 달에 한 권,\n다 못 읽어도 괜찮아요.\n같이 이야기하는 모임이에요.',
    toc: [['모임 소개', '한 달에 한 권'], ['두 모임 비교', '평일 저녁 · 주말 낮'], ['책 고르는 법', '돌아가며 한 권씩'], ['같이 하는 일', '도서관 책장 정리']],
    kwTitle: '*모임*의 약속', msg: '다 못 읽어도 와도 돼요!', msgText: '끝까지 읽지 못했어도 괜찮아요. 읽은 곳까지 이야기하고, 나머지는 다른 사람 이야기로 채우면 돼요.',
    imgTitle: '*모이는* 곳', imgText: '동네 도서관 3층 작은 방에서 모여요. 책은 각자 빌리거나 사서 읽고, 모임 날에는 마음에 남은 한 문장씩 가져와요. 차와 과자는 돌아가며 준비해요. 처음 오는 분도 이름만 말하면 바로 같이 앉을 수 있어요.',
    cmpTitle: '*두* 모임 비교', cmp: [{ k: '평일 반', head: '수요일 저녁 7시', list: ['퇴근하고 오는 분이 많아요', '한 시간 반 동안 이야기', '짧은 소설을 주로 읽어요'] }, { k: '주말 반', head: '토요일 오후 2시', list: ['가족과 함께 오는 분도', '두 시간 동안 이야기', '두꺼운 책도 읽어요'] }],
    ptTitle: '*모임* 순서', pts: [['한 문장 읽기', '마음에 남은 문장을 돌아가며 읽어요.'], ['이야기하기', '왜 그 문장이 남았는지 말해요.'], ['다음 책 정하기', '돌아가며 한 사람이 다음 책을 골라요.']],
    gTitle: '*함께* 읽은 책', g: [['1월', 1], ['3월', 3], ['6월', 6], ['9월', 9], ['12월', 12]], gText: '한 달에 한 권씩, 일 년이면 열두 권을 함께 읽어요.',
    i3Title: '*우리* 책장', i3: [['도서관 책장', '모임 책을 빌리는 곳'], ['작은 책방', '돌아가며 한 권씩 사요'], ['쌓인 책', '다 읽은 책은 나눠요']],
    lyTitle: '*한* 권 읽는 법', ly: [['고르기', '돌아가며 한 사람이'], ['나눠 읽기', '일주일에 4분의 1씩'], ['한 문장', '남은 문장 하나 적기'], ['이야기', '모임에서 나누기']],
    e1: '다음 책에서', e2: '또 만나요', url: 'bookworm.example' }, [pic('pt-library2', '03'), pic('pt-books', '02'), pic('pt-books', '01'), pic('pt-library2', '06')]),
};
const only = process.argv[2];
for (const [n, pages] of Object.entries(D)) {
  if (only && only !== n) continue;
  const r = await renderWith((p) => pageHtml(T[n], p), pages, `/home/claude/canag/workspace/pt/c13/${n}`);
  console.log(n, r.length, '넘침', r.filter((x) => x.over).map((x) => x.png.split('/').pop() + ':' + x.over).join(' ') || '없음');
}
