// 콘셉트 c03 검증: 가상 브랜드 3개의 CI 가이드라인. 색 코드(RGB·CMYK)는 코드로 계산.
import fs from 'fs';
import { renderWith } from './ptkit.mjs';
import { pageHtml } from './c03.mjs';
const W = '/home/claude/canag/workspace/photos';
const pick = (n, pre) => `${W}/${n}/${fs.readdirSync(`${W}/${n}`).find((f) => f.startsWith(pre))}`;
function col(name, hex, light) { const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); const k = 1 - Math.max(...v) / 255;
  const cmyk = v.map((x) => k >= 1 ? 0 : Math.round((1 - x / 255 - k) / (1 - k) * 100)).concat(Math.round(k * 100)).join('/'); return { name, hex: hex.toUpperCase(), rgb: v.join('/'), cmyk, light }; }
const T = {
  bakery: { symbol: 'loaf', brand: 'MIL & GYEOL', brandKo: '밀과 결', url: 'www.milgyeol.kr', d0: '#3b2416', main: '#c4532b', main2: '#e08a4f', tint: '#f6e6d8', gray: '#f5f1ec', text: '#3a2a1c', sub: '#9a8672', head: 'Hahmlet', body: 'Noto Sans KR', latin: 'DM Serif Display', wordWeight: 400 },
  running: { symbol: 'sun', brand: 'DAWN 10K', brandKo: '새벽 10K', url: 'www.dawn10k.run', d0: '#121214', main: '#ff6a1f', main2: '#ffb21f', tint: '#ffe8da', gray: '#f3f3f4', text: '#1d1d20', sub: '#8d8d96', head: 'IBM Plex Sans KR', body: 'IBM Plex Sans KR', latin: 'Unbounded', wordWeight: 700, bigSize: 70 },
  sea: { symbol: 'wave', brand: 'WAVE PICK', brandKo: '파도 줍기', url: 'www.wavepick.org', d0: '#05303d', main: '#17a3a6', main2: '#7fe0d0', tint: '#dcf3f1', gray: '#f0f6f6', text: '#173238', sub: '#7d9ba1', head: 'IBM Plex Sans KR', body: 'IBM Plex Sans KR', latin: 'Montserrat', wordWeight: 700 },
};
const deck = (n, x) => { const t = T[n]; return [
  { type: 'cover', l1: 'Brand Identity', l2: 'Guidelines', ko: `${t.brandKo} 브랜드 디자인 가이드라인` },
  { type: 'contents', foot: 'Contents', pageNo: '02', items: [['Brand Story', [x.story]], ['Basic System', ['BS 01 로고 조합', 'BS 02 색 · 색 조합표']], ['Application', ['AS 01 화면에 쓸 때', 'AS 02 인쇄물에 쓸 때']], ['Do Not', ['잘못 쓴 예']]] },
  { type: 'intro', foot: 'Brand Story', pageNo: '03', big: 'Brand\nStory', head: `${t.brandKo} 소개`, text: x.intro, photo: x.photo, credit: x.credit, cards: [{ icon: x.icons[0], en: 'Vision', ko: `${t.brandKo}의 꿈`, text: x.vision }, { icon: x.icons[1], en: 'Mission', ko: `${t.brandKo}가 하는 일`, text: x.mission }] },
  { type: 'signature', foot: 'Basic System', pageNo: '04', code: 'BS 01', title: 'Signature', ko: '로고 조합', text: `${t.brandKo}의 로고는 상징과 영문 글자를 함께 씁니다. 둘레에 상징 높이(X)의 0.3배만큼 빈 공간을 두고, 비율을 바꾸지 않습니다.` },
  { type: 'colors', foot: 'Basic System', pageNo: '05', code: 'BS 02', title: 'Color', ko: '색', text: x.colorText, main: [col(x.cn[0], t.main), col(x.cn[1], t.d0)], sub: [col(x.cn[2], t.tint, true), col('GRAY', t.sub)] },
  { type: 'matrix', foot: 'Basic System', pageNo: '06', code: 'BS 02', title: 'Color Pairs', ko: '색 조합표', text: '로고는 흰 바탕에 주 색으로 쓰는 것이 기본입니다. 진한 바탕에는 흰 로고, 본색 바탕에는 흰색이나 가장 진한 색 로고를 씁니다. 빈칸은 쓰지 않는 조합입니다.', logos: [['White', '#ffffff'], [x.cn[0], t.main], [x.cn[1], t.d0], [x.cn[2], t.tint]], bgs: [[x.cn[1], t.d0], [x.cn[0], t.main], ['Light', t.tint], ['White', '#ffffff']], skip: [`Light/${x.cn[2]}`, `White/White`, `${x.cn[0]}/${x.cn[2]}`, `Light/White`] },
  { type: 'web', foot: 'Application', pageNo: '07', code: 'AS 01', title: 'Web', ko: '화면에 쓸 때', head: x.webHead, sub: x.webSub, btn: x.btn },
  { type: 'print', foot: 'Application', pageNo: '08', code: 'AS 02', title: 'Print', ko: '인쇄물에 쓸 때', inside: x.inside, cover: x.coverText },
  { type: 'dont', foot: 'Do Not', pageNo: '09', title: 'Do Not', ko: '잘못 쓴 예', text: '로고 모양과 색을 바꾸면 사람들이 같은 브랜드로 알아보지 못합니다. 아래처럼 쓰지 않습니다.', shape: [{ c: t.main, tf: 'scaleX(1.5)', cap: '가로로 늘림' }, { c: t.main, tf: 'rotate(-14deg)', cap: '기울임' }, { c: t.main, tf: 'scale(.6)', cap: '너무 작게' }, { c: t.main, fx: 'blur(1.5px)', cap: '흐리게' }], color: [{ c: '#2e7d32', cap: '다른 색' }, { c: t.main, bg: t.main2, cap: '비슷한 바탕' }, { c: t.d0, bg: t.d0, cap: '같은 색 바탕' }, { c: '#ffffff', bg: '#e5484d', cap: '빨간 바탕' }] },
  { type: 'thanks', ko: '감사합니다.', contacts: [['flag', x.addr], ['people', x.tel], ['heart', x.mail]] },
]; };
const D = {
  bakery: deck('bakery', { story: '밀과 결 이야기', intro: '전날 저녁 반죽해 16시간 천천히 발효한 빵을 굽는 동네 빵집입니다. 빵의 결과 시간을 지키는 브랜드를 만듭니다.', photo: pick('pt-bakery', '02'), credit: 'Photo: Stacy Spensley, CC BY 2.0', icons: ['leaf', 'clock'], vision: '동네마다 천천히 구운 빵이 있는 아침', mission: '매일 같은 시간, 같은 결의 빵을 굽습니다', colorText: '구운 빵 껍질의 주황과 깊은 밤색을 주 색으로, 밀가루 크림색을 보조 색으로 씁니다.', cn: ['CRUST', 'COCOA', 'CREAM'], webHead: 'Fresh at 7AM', webSub: '오늘 구운 빵을 미리 예약하세요', btn: ['예약하기', '메뉴 보기'], inside: 'Today’s Bread', coverText: 'ONE YEAR\nOF BREAD', addr: '서울 어딘가 동네 골목 12', tel: '02-000-0000', mail: 'hello@milgyeol.kr' }),
  running: deck('running', { story: '새벽 10K 이야기', intro: '화·목·토 새벽 6시에 같은 강변을 달리는 러닝 크루입니다. 해 뜨는 시간의 에너지를 브랜드로 만듭니다.', photo: pick('pt-run', '03'), credit: 'Photo: Stevie Rocco, CC BY 2.0', icons: ['shoe', 'people'], vision: '누구나 새벽을 달릴 수 있는 동네', mission: '같은 시간, 같은 페이스로 함께 달립니다', colorText: '해 뜨는 주황과 새벽 검정을 주 색으로, 아침 빛의 옅은 살구색을 보조 색으로 씁니다.', cn: ['SUNRISE', 'NIGHT', 'DAWN'], webHead: 'Run at 6AM', webSub: '이번 주 새벽 런에 신청하세요', btn: ['신청하기', '코스 보기'], inside: 'Weekly Run Plan', coverText: 'DAWN 10K\nRECAP 2026', addr: '강변 공원 입구 앞', tel: '010-0000-0000', mail: 'dawn10k.crew@mail.com' }),
  sea: deck('sea', { story: '파도 줍기 이야기', intro: '한 달에 한 번, 두 시간 동안 해변 쓰레기를 줍고 종류별로 세는 캠페인입니다. 바다를 기록하는 브랜드를 만듭니다.', photo: pick('pt-sea', '02'), credit: 'Photo: Cape Hatteras NPS, Public Domain', icons: ['wave', 'chart'], vision: '쓰레기 대신 파도만 남는 해변', mission: '매달 줍고, 세고, 지도로 남깁니다', colorText: '맑은 물빛 청록과 깊은 바다 남청을 주 색으로, 모래빛 옅은 청록을 보조 색으로 씁니다.', cn: ['AQUA', 'DEEP', 'FOAM'], webHead: 'Pick Up the Wave', webSub: '셋째 주 토요일, 해변에서 만나요', btn: ['참여하기', '지도 보기'], inside: 'Beach Map 2027', coverText: 'PICK UP\nTHE WAVE', addr: '바닷가 주차장 앞', tel: '010-0000-0000', mail: 'wave.pick@mail.com' }),
};
const only = process.argv[2];
for (const [n, pages] of Object.entries(D)) {
  if (only && only !== n) continue;
  const r = await renderWith((p) => pageHtml(T[n], p), pages, `/home/claude/canag/workspace/pt/c03/${n}`);
  console.log(n, r.length, '넘침', r.filter((x) => x.over).map((x) => x.png.split('/').pop() + ':' + x.over).join(' ') || '없음');
}
