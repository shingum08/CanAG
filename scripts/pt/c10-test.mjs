// 콘셉트 c10 검증: 원본에 없는 안내 발표 3개(북카페 · 요리 교실 · 자전거 안전 교실). 본색은 내용에서.
import fs from 'fs';
import { renderWith } from './ptkit.mjs';
import { pageHtml } from './c10.mjs';
const W = '/home/claude/canag/workspace/photos';
function pic(n, pre) { const f = fs.readdirSync(`${W}/${n}`).find((x) => x.startsWith(pre)); const c = JSON.parse(fs.readFileSync(`${W}/${n}/candidates.json`)); const items = Array.isArray(c) ? c : c.items || c.candidates || [];
  const id = f.replace(/^\d+-/, '').replace(/\.[a-z]+$/i, '').split('_').slice(1).join('_'); const m = items.find((x) => JSON.stringify(x).includes(id));
  const who = m ? ((m.credit || '').match(/by (.+?)(,| is| licensed|$)/) || [, m.creator || ''])[1] : ''; return { src: `${W}/${n}/${f}`, cr: `${(who || '작가 미상').trim()} (${m ? (m.license || '').toUpperCase() : 'CC'})` }; }
const cred = (ps) => 'Photo: ' + [...new Set(ps.map((p) => p.cr))].join(' · ');
const T = {
  book: { a: '#8a5a3c', d: '#4e2f1c', l1: '#f1e6dc', l2: '#e2cdb9', l3: '#c9a688', head: 'Noto Sans KR', body: 'Noto Sans KR', serif: 'Cormorant Garamond', latin: 'Lato' },
  cook: { a: '#d0502f', d: '#7d2a15', l1: '#fbe5dc', l2: '#f4c6b3', l3: '#e8957a', head: 'IBM Plex Sans KR', body: 'IBM Plex Sans KR', serif: 'Playfair Display', latin: 'Lato' },
  bike: { a: '#1f86a0', d: '#0d4b5c', l1: '#dff1f5', l2: '#b6dfe8', l3: '#6fbccd', head: 'Noto Sans KR', body: 'Noto Sans KR', serif: 'Cormorant Garamond', latin: 'Lato' },
};
const bk = [pic('pt-books', '01'), pic('pt-library2', '01'), pic('pt-cafe', '04'), pic('pt-cafe', '02'), pic('pt-library2', '06')];
const ck = [pic('pt-cook', '01'), pic('pt-cook', '05'), pic('pt-bakery', '02'), pic('pt-gelato', '04'), pic('pt-cafe', '01')];
const bi = [pic('pt-bike', '05'), pic('pt-bike', '01'), pic('pt-bike', '03'), pic('pt-run', '03'), pic('pt-bike', '06')];
const deck = (x, ps) => [
  { type: 'cover', l1: x.l1, l2: x.l2, contact: x.contact },
  { type: 'contents', lead: x.lead, items: x.toc },
  { type: 'text_photo', title: x.toc[0], text: x.long, photo: ps[0].src, credit: cred([ps[0]]) },
  { type: 'two_photos', title: x.toc[1], items: x.two.map((q, i) => ({ photo: ps[i + 1].src, k: q[0], text: q[1] })), credit: cred(ps.slice(1, 3)) },
  { type: 'three_pills', title: x.toc[2], items: x.three },
  { type: 'four_circle', title: x.toc[3], items: x.four },
  { type: 'process4', title: x.toc[4], items: x.proc.map((q, i) => ({ k: q[0], sub: q[1], text: q[2], photo: i < 2 ? ps[i + 3].src : null, icon: q[3] })), credit: cred(ps.slice(3, 5)) },
  { type: 'summary5', title: x.toc[5], photo: ps[2].src, items: x.sum, credit: cred([ps[2]]) },
  { type: 'thanks', w1: 'THANK', w2: 'YOU', contact: x.contact },
];
const D = {
  book: deck({ l1: '조용하고 따뜻한', l2: '북카페 ‘책과 차’', contact: '책과 차 운영팀  |  02.000.0000  |  hello@bookandtea.kr', lead: '책과 차가 어떤 곳인지,\n처음 오시는 분께 꼭 필요한 것만 정리했습니다.', toc: ['책과 차 이야기', '두 가지 공간', '세 가지 약속', '네 가지 서비스', '처음 오는 날', '한 장 요약'],
    long: '책과 차는 *말소리를 낮추는 카페*입니다. 창가 자리는 혼자 읽는 분을 위해, 안쪽 큰 탁자는 함께 읽는 모임을 위해 비워 둡니다. 책장에는 손님이 두고 간 책과 우리가 고른 책 *2,400권*이 있고, 차 한 잔이면 원하는 만큼 읽을 수 있습니다. 읽던 책은 책갈피를 꽂아 두면 다음에 와도 그 자리에 있습니다.',
    two: [['창가 혼자 자리', '말소리를 낮추는 자리, 콘센트와 스탠드가 있습니다.'], ['안쪽 모임 탁자', '8명까지, 독서 모임은 미리 예약해 주세요.']],
    three: [{ icon: 'clock', k: '조용히', text: '대화는 낮은 목소리로, 전화는 문 밖에서 부탁드립니다.' }, { icon: 'box', k: '제자리에', text: '읽은 책은 반납 바구니에 두면 저희가 꽂습니다.' }, { icon: 'heart', k: '오래 머물기', text: '차 한 잔이면 시간 제한 없이 읽으셔도 됩니다.' }],
    four: [{ icon: 'box', k: '책 빌리기', title: '책 빌리기', text: '단골 카드로 한 번에 두 권, 2주 동안' }, { icon: 'heart', k: '차 추천', title: '오늘의 차', text: '읽는 책 분위기에 맞춰 골라 드려요' }, { icon: 'people', k: '모임', title: '독서 모임', text: '매달 둘째 · 넷째 토요일 저녁' }, { icon: 'star', k: '책 기증', title: '책 기증', text: '두고 가신 책은 차 한 잔으로 바꿔 드려요' }],
    proc: [['차 고르기', '계산대에서', '오늘의 차를 고르고 자리 번호를 받습니다.'], ['책 고르기', '책장에서', '읽고 싶은 책을 골라 자리로 가져갑니다.'], ['읽기', '창가나 탁자', '원하는 만큼 읽습니다.', 'clock'], ['반납', '바구니에', '다 읽은 책은 반납 바구니에 둡니다.', 'box']],
    sum: ['*말소리를 낮추는* 북카페입니다.', '창가는 혼자, 안쪽 탁자는 *모임*을 위한 자리입니다.', '차 한 잔이면 *시간 제한 없이* 읽습니다.', '단골 카드로 책을 *두 권까지* 빌립니다.', '두고 가신 책은 *차 한 잔*으로 바꿔 드립니다.'] }, bk),
  cook: deck({ l1: '한 그릇이면 충분한', l2: '요리 교실 ‘한 그릇’', contact: '한 그릇 요리 교실  |  02.000.0000  |  class@hangureut.kr', lead: '처음 요리하는 분도 두 시간이면\n한 그릇을 완성하는 수업을 소개합니다.', toc: ['한 그릇 이야기', '두 가지 수업', '세 가지 약속', '네 가지 준비물', '수업 순서', '한 장 요약'],
    long: '한 그릇은 *두 시간에 한 그릇*을 끝까지 만드는 요리 교실입니다. 칼질부터 그릇에 담기까지 모두 직접 합니다. 재료는 그날 아침 시장에서 사 오고, 남은 재료는 수업이 끝나면 *나눠 가져갑니다*. 한 반은 8명까지라 선생님이 모든 사람의 냄비를 봅니다.',
    two: [['평일 저녁 반', '퇴근 후 7시, 국 · 찌개 · 덮밥 한 그릇'], ['주말 오전 반', '빵과 수프, 가족이 함께 듣는 수업']],
    three: [{ icon: 'people', k: '8명까지', text: '선생님이 모든 냄비를 볼 수 있게 작게 엽니다.' }, { icon: 'leaf', k: '그날 재료', text: '아침 시장에서 산 재료만 씁니다.' }, { icon: 'heart', k: '나눠 가기', text: '남은 재료는 모두 나눠 가져갑니다.' }],
    four: [{ icon: 'people', k: '앞치마', title: '앞치마', text: '없으면 빌려 드려요' }, { icon: 'star', k: '머리끈', title: '머리끈', text: '긴 머리는 묶어 주세요' }, { icon: 'box', k: '반찬통', title: '반찬통', text: '남은 재료를 담아 가요' }, { icon: 'heart', k: '편한 신발', title: '편한 신발', text: '두 시간 서서 요리해요' }],
    proc: [['재료 보기', '10분', '오늘 재료와 순서를 함께 봅니다.'], ['손질하기', '30분', '칼질과 밑간을 직접 합니다.'], ['끓이고 굽기', '60분', '선생님이 냄비를 하나씩 봅니다.', 'clock'], ['담고 먹기', '20분', '한 그릇에 담아 함께 먹습니다.', 'heart']],
    sum: ['*두 시간에 한 그릇*을 끝까지 만듭니다.', '한 반은 *8명까지*입니다.', '재료는 *그날 아침 시장*에서 삽니다.', '남은 재료는 *반찬통*에 담아 갑니다.', '평일 저녁 · 주말 오전 *두 가지 반*이 있습니다.'] }, ck),
  bike: deck({ l1: '넘어지지 않고 오래 타는', l2: '자전거 안전 교실', contact: '바퀴공방 안전 교실  |  02.000.0000  |  safe@wheelworks.kr', lead: '자전거를 처음 타거나 다시 타는 분을 위한\n두 시간 안전 교실을 소개합니다.', toc: ['안전 교실 이야기', '두 가지 반', '세 가지 약속', '네 가지 점검', '수업 순서', '한 장 요약'],
    long: '안전 교실은 *넘어지지 않는 법*보다 *넘어져도 다치지 않는 법*부터 배웁니다. 출발 전 점검 네 가지, 골목에서 멈추는 법, 수신호를 연습하고 마지막 30분은 공원 길을 함께 달립니다. 자전거가 없는 분은 공방 자전거를 빌려 드립니다.',
    two: [['어린이 반', '토요일 오전, 보호자와 함께 두 시간'], ['다시 타는 어른 반', '일요일 오후, 10년 만에 타는 분도 환영']],
    three: [{ icon: 'star', k: '헬멧 먼저', text: '헬멧을 쓰지 않으면 출발하지 않습니다.' }, { icon: 'clock', k: '천천히', text: '처음 한 시간은 걷는 속도로만 탑니다.' }, { icon: 'people', k: '함께', text: '강사 한 명이 네 명까지만 봅니다.' }],
    four: [{ icon: 'shoe', k: '바퀴 바람', title: '바퀴 바람', text: '엄지로 눌러 살짝 들어가면 알맞아요' }, { icon: 'clock', k: '브레이크', title: '브레이크', text: '두 손 모두 꽉 잡히는지 확인' }, { icon: 'bulb', k: '불빛', title: '앞뒤 불빛', text: '해 지기 전에도 켜 두기' }, { icon: 'box', k: '체인', title: '체인', text: '녹슬거나 빠지지 않았는지' }],
    proc: [['점검', '20분', '출발 전 네 가지를 함께 확인합니다.'], ['멈추기', '30분', '골목에서 멈추고 내리는 법을 연습합니다.'], ['수신호', '30분', '왼쪽 · 오른쪽 · 멈춤 손짓을 익힙니다.', 'flag'], ['함께 달리기', '40분', '공원 길을 천천히 함께 달립니다.', 'shoe']],
    sum: ['*넘어져도 다치지 않는 법*부터 배웁니다.', '출발 전 *네 가지 점검*을 습관으로.', '강사 한 명이 *네 명까지만* 봅니다.', '자전거가 없으면 *공방 자전거*를 빌려 드립니다.', '어린이 반 · 어른 반 *두 가지 반*이 있습니다.'] }, bi),
};
const only = process.argv[2];
for (const [n, pages] of Object.entries(D)) {
  if (only && only !== n) continue;
  const r = await renderWith((p) => pageHtml(T[n], p), pages, `/home/claude/canag/workspace/pt/c10/${n}`);
  console.log(n, r.length, '넘침', r.filter((x) => x.over).map((x) => x.png.split('/').pop() + ':' + x.over).join(' ') || '없음');
}
