// 콘셉트 c11 검증: 원본에 없는 안내 발표 3개(해변 정화 모임 · 봄 꽃시장 · 코딩 동아리). 본색은 내용에서.
import fs from 'fs';
import { renderWith } from './ptkit.mjs';
import { pageHtml } from './c11.mjs';
const W = '/home/claude/canag/workspace/photos';
function pic(n, pre) { const f = fs.readdirSync(`${W}/${n}`).find((x) => x.startsWith(pre)); const c = JSON.parse(fs.readFileSync(`${W}/${n}/candidates.json`)); const items = Array.isArray(c) ? c : c.items || c.candidates || [];
  const id = f.replace(/^\d+-/, '').replace(/\.[a-z]+$/i, '').split('_').slice(1).join('_'); const m = items.find((x) => JSON.stringify(x).includes(id));
  const who = m ? ((m.credit || '').match(/by (.+?)(,| is| licensed|$)/) || [, m.creator || ''])[1] : ''; return { src: `${W}/${n}/${f}`, cr: `${(who || '작가 미상').trim()} (${m ? (m.license || '').toUpperCase() : 'CC'})` }; }
const cred = (ps) => 'Photo: ' + [...new Set(ps.map((p) => p.cr))].join(' · ');
const T = {
  sea: { a: '#2f7fc1', d: '#1b4e7a', b: '#1f9aa8', bg: '#eef5fb', l1: '#d6e7f6', l2: '#b3d3ef', l3: '#7fb3e2', head: 'Noto Sans KR', body: 'Noto Sans KR', latin: 'Montserrat' },
  flower: { a: '#d6457a', d: '#8e2350', b: '#e98aa9', bg: '#fdf1f5', l1: '#f9dbe6', l2: '#f4bcd0', l3: '#ec93b3', head: 'Gothic A1', body: 'Gothic A1', latin: 'Poppins' },
  code: { a: '#4f55c9', d: '#2c2f7a', b: '#2fae94', bg: '#f0f1fb', l1: '#dcdef7', l2: '#bcc0f0', l3: '#8f95e3', head: 'IBM Plex Sans KR', body: 'IBM Plex Sans KR', latin: 'Space Grotesk' },
};
const deck = (x, ps) => [
  { type: 'cover', kicker: x.kicker, l1: x.l1, l2: x.l2, info: x.info },
  { type: 'contents', items: x.toc },
  { type: 'text_banner', title: x.toc[0][0], tag: x.toc[0][1], text: x.long, photo: ps[0].src, credit: cred([ps[0]]) },
  { type: 'image3', title: x.toc[1][0], tag: x.toc[1][1], items: x.three.map((q, i) => ({ photo: ps[i + 1].src, k: q[0], text: q[1] })), credit: cred(ps.slice(1, 4)) },
  { type: 'process4', title: x.toc[2][0], tag: x.toc[2][1], items: x.proc.map((q) => ({ k: q[0], text: q[1] })) },
  { type: 'keywords4', title: x.toc[3][0], tag: x.toc[3][1], items: x.kw.map((q) => ({ k: q[0], text: q[1] })) },
  { type: 'pins4', title: x.toc[4][0], tag: x.toc[4][1], items: x.pins.map((q) => ({ icon: q[0], k: q[1], text: q[2] })) },
  { type: 'pie3d', title: x.toc[5][0], tag: x.toc[5][1], slices: x.pie.map((q) => ({ k: q[0], v: q[1] })), text: x.pieText },
  { type: 'thanks', sub: x.thanks, info: x.info },
];
const D = {
  sea: deck({ kicker: 'BEACH CLEAN-UP', l1: '한 달에 한 번', l2: '파도 줍기 모임', info: [['Date', '2027. 03. 06'], ['Team', '파도 줍기'], ['Place', '모래내 해변']],
    toc: [['모임 소개', 'About'], ['함께 하는 일', 'What We Do'], ['하루 순서', 'Day Flow'], ['네 가지 약속', 'Promise'], ['준비물', 'Bring'], ['주운 것들', 'Data']],
    long: '파도 줍기는 *매달 첫 토요일 아침*, 두 시간 동안 해변을 걷으며 쓰레기를 줍는 모임입니다. 장갑과 자루는 모임에서 나눠 드리고, 주운 것은 종류별로 나눠 무게를 잽니다. 지난 1년 동안 *412명*이 함께 걸었고 *1.8톤*을 주웠습니다. 처음 오시는 분은 신청서 없이 시간에 맞춰 입구 천막으로 오시면 됩니다.',
    three: [['장갑 끼고 줍기', '모래 속 작은 조각까지,\n두 사람이 한 자루씩'], ['큰 것은 함께 옮기기', '떠밀려 온 나무와 그물은\n여럿이 들어 옮깁니다.'], ['물가 따라 걷기', '물이 빠지는 시간에 맞춰\n파도선을 따라 걷습니다.']],
    proc: [['모이기', '9시, 입구 천막에서\n장갑과 자루 받기'], ['줍기', '두 사람씩 짝지어\n한 시간 반 걷기'], ['나누기', '플라스틱 · 유리 · 그물\n종류별로 나누기'], ['재기', '무게를 재고\n사진 한 장 남기기']],
    kw: [['안전', '물에는 들어가지 않고, 날카로운 것은 집게로 줍습니다.'], ['둘씩', '혼자 걷지 않고 늘 두 사람이 한 자루를 듭니다.'], ['나누기', '주운 것은 그 자리에서 종류별로 나눕니다.'], ['기록', '무게와 사진을 남겨 다음 달과 비교합니다.']],
    pins: [['shoe', '편한 신발', '모래에서 오래 걸어도 괜찮은 운동화를 신어 주세요.'], ['wave', '물병', '두 시간 걷는 동안 마실 물을 챙겨 주세요.'], ['star', '모자', '햇빛을 가릴 모자와 겉옷이 있으면 좋습니다.'], ['heart', '가벼운 마음', '장갑 · 자루 · 집게는 모임에서 드립니다.']],
    pie: [['플라스틱', 61], ['그물·밧줄', 24], ['유리·캔', 15]], pieText: '지난 1년 동안 주운 *1.8톤* 가운데 *플라스틱이 61%*로 가장 많았습니다. 그다음은 그물과 밧줄(24%), 유리와 캔(15%) 순서입니다. 페트병 뚜껑과 작은 조각이 대부분이라, 올해는 *모래 속 작은 조각 줍기*에 시간을 더 쓰려고 합니다. 숫자는 매달 무게를 재서 더한 값입니다.', thanks: '함께 걸어 주셔서 고맙습니다' }, [pic('pt-sea', '02'), pic('pt-sea', '01'), pic('pt-sea', '04'), pic('pt-sea', '06')]),
  flower: deck({ kicker: 'SPRING FLOWER MARKET', l1: '봄이 오는 길목', l2: '동네 꽃시장', info: [['Date', '2027. 04. 03 – 04'], ['Team', '꽃길 상인회'], ['Place', '꽃길 광장']],
    toc: [['꽃시장 소개', 'About'], ['세 가지 구역', 'Zones'], ['꽃 고르는 순서', 'How to'], ['네 가지 즐길 거리', 'Highlights'], ['오시는 길', 'Info'], ['많이 팔린 꽃', 'Data']],
    long: '동네 꽃시장은 *4월 첫 주말 이틀 동안* 광장에 서는 봄 장터입니다. 농장에서 아침에 가져온 꽃을 한 단씩 팔고, 산 꽃은 그 자리에서 *무료로 포장*해 드립니다. 작년에는 이틀 동안 *3,200단*이 팔렸습니다. 올해는 화분 구역을 넓혀 오래 두고 볼 꽃도 함께 준비했습니다.',
    three: [['한 단 꽃 구역', '아침에 가져온 꽃을\n한 단씩 골라 담기'], ['꽃바구니 구역', '이미 꾸며 둔 바구니를\n바로 들고 가기'], ['화분 구역', '오래 두고 볼 꽃을\n흙째 데려가기']],
    proc: [['둘러보기', '광장 한 바퀴를 돌며\n오늘 꽃 보기'], ['고르기', '봉오리가 반쯤 열린\n꽃을 고르기'], ['포장하기', '포장 천막에서\n무료로 싸기'], ['물 주기', '집에 가자마자\n줄기 끝 잘라 꽂기']],
    kw: [['제철 꽃', '튤립 · 라넌큘러스 · 카네이션, 4월에 가장 예쁜 꽃만 모읍니다.'], ['한 단씩', '큰 꽃다발 대신 한 단씩 사서 섞어 꽂습니다.'], ['무료 포장', '산 꽃은 포장 천막에서 종이로 싸 드립니다.'], ['꽃 이야기', '농장 주인이 직접 키운 이야기를 들려줍니다.']],
    pins: [['clock', '시간', '토 · 일 오전 10시부터 오후 6시까지'], ['flag', '장소', '꽃길 광장, 지하철역 2번 출구 앞'], ['box', '들고 갈 것', '장바구니가 있으면 꽃이 덜 상합니다.'], ['people', '함께', '아이와 함께 오면 꽃 한 송이를 드립니다.']],
    pie: [['튤립', 48], ['카네이션', 32], ['라넌큘러스', 20]], pieText: '작년 꽃시장에서 팔린 *3,200단* 가운데 *튤립이 절반 가까이(48%)*였습니다. 카네이션이 32%, 라넌큘러스가 20%로 뒤를 이었습니다. 올해는 튤립을 색깔별로 나눠 놓고, 처음 보는 꽃도 고르기 쉽도록 *꽃마다 이름표*를 붙입니다. 숫자는 상인회가 이틀 동안 판 단 수를 모은 값입니다.', thanks: '꽃길에서 만나요' }, [pic('pt-flowers', '06'), pic('pt-flowers', '02'), pic('pt-flowers', '03'), pic('pt-flowers', '07')]),
  code: deck({ kicker: 'FIRST LINE CODING CLUB', l1: '처음 쓰는 코드 한 줄', l2: '코딩 동아리 ‘첫 줄’', info: [['Date', '2027. 03. 10'], ['Team', '첫 줄'], ['Room', '정보관 204호']],
    toc: [['동아리 소개', 'About'], ['세 가지 활동', 'Activities'], ['한 학기 순서', 'Semester'], ['네 가지 약속', 'Rules'], ['준비물', 'Bring'], ['만든 것들', 'Data']],
    long: '첫 줄은 *코딩을 한 번도 안 해 본 사람*을 위한 동아리입니다. 매주 수요일 저녁 두 시간, 선배 한 명이 세 명 옆에 앉아 같은 화면을 봅니다. 한 학기가 끝나면 모두 *자기 손으로 만든 작은 웹 페이지 하나*를 발표합니다. 지난 학기에는 *27명*이 들어와 25명이 발표까지 마쳤습니다.',
    three: [['수요일 모임', '선배 한 명이 세 명 옆에서\n같은 화면을 봅니다.'], ['혼자 해 보기', '집에서 30분,\n작은 숙제 하나'], ['발표의 날', '학기 끝, 만든 페이지를\n모두 앞에서 보여 주기']],
    proc: [['첫 줄', '1~4주\n화면에 글자 띄우기'], ['꾸미기', '5~8주\n색과 글꼴 바꾸기'], ['움직이기', '9~12주\n버튼 눌러 바뀌기'], ['발표', '13~16주\n내 페이지 보여 주기']],
    kw: [['모르면 묻기', '막히면 10분 넘게 혼자 붙잡지 말고 바로 손을 듭니다.'], ['같이 보기', '선배와 같은 화면을 보며 함께 고칩니다.'], ['작게 끝내기', '큰 계획보다 오늘 끝낼 작은 것 하나.'], ['보여 주기', '다 못 해도 만든 만큼 보여 줍니다.']],
    pins: [['box', '노트북', '없으면 동아리 노트북을 빌려 드립니다.'], ['bulb', '궁금한 것', '만들고 싶은 것을 하나 떠올려 오세요.'], ['clock', '두 시간', '수요일 저녁 7시부터 9시까지'], ['people', '친구', '둘이 함께 오면 같은 조에 넣어 드립니다.']],
    pie: [['소개 페이지', 52], ['작은 게임', 30], ['도구', 18]], pieText: '지난 학기 발표한 *25개* 페이지 가운데 *자기소개 페이지가 52%*로 가장 많았습니다. 작은 게임이 30%, 계산기 같은 도구가 18%였습니다. 이번 학기에는 *게임 만들기 조*를 따로 만들어 원하는 사람이 고를 수 있게 합니다. 숫자는 발표 목록을 세어 나눈 값입니다.', thanks: '첫 줄에서 기다릴게요' }, [pic('pt-desk', '01'), pic('pt-desk', '02'), pic('pt-desk', '04'), pic('pt-desk', '06')]),
};
const only = process.argv[2];
for (const [n, pages] of Object.entries(D)) {
  if (only && only !== n) continue;
  const r = await renderWith((p) => pageHtml(T[n], p), pages, `/home/claude/canag/workspace/pt/c11/${n}`);
  console.log(n, r.length, '넘침', r.filter((x) => x.over).map((x) => x.png.split('/').pop() + ':' + x.over).join(' ') || '없음');
}
