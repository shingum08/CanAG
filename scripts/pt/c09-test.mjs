// 콘셉트 c09 검증: 원본에 없는 브랜드 소개 3개(꽃집 · 빈티지 옷가게 · 도예 공방). 꽃은 원래 색(흑백 금지 원칙), 나머지는 흑백 + 강조 한 칸.
import fs from 'fs';
import { renderWith } from './ptkit.mjs';
import { pageHtml } from './c09.mjs';
const W = '/home/claude/canag/workspace/photos';
function pic(n, pre) { const f = fs.readdirSync(`${W}/${n}`).find((x) => x.startsWith(pre)); const c = JSON.parse(fs.readFileSync(`${W}/${n}/candidates.json`)); const items = Array.isArray(c) ? c : c.items || c.candidates || [];
  const id = f.replace(/^\d+-/, '').replace(/\.[a-z]+$/i, '').split('_').slice(1).join('_'); const m = items.find((x) => JSON.stringify(x).includes(id));
  const who = m ? ((m.credit || '').match(/by (.+?)(,| is| licensed|$)/) || [, m.creator || ''])[1] : ''; return { src: `${W}/${n}/${f}`, cr: `${(who || '작가 미상').trim()} (${m ? (m.license || '').toUpperCase() : 'CC'})` }; }
const set = (n, ks) => ks.map((k) => pic(n, k));
const cred = (ps) => 'Photo: ' + [...new Set(ps.map((p) => p.cr))].join(' · ');
const T = {
  flower: { color: 1, ac: '#ff3d6e', disp: 'Gloock', latin: 'Marcellus', body: 'Noto Sans KR', brandEn: 'Flower Room', url: 'www.flowerroom.kr', nav: ['BOUQUET', 'WEDDING', 'CLASS', 'SEASON BOX'], sideL: 'FLOWER', sideR: 'SEASON' },
  vintage: { ac: '#e9b31c', disp: 'Limelight', latin: 'Marcellus', body: 'IBM Plex Sans KR', brandEn: 'Second Closet', url: 'www.secondcloset.kr', nav: ['JACKET', 'DENIM', 'KNIT', 'REPAIR'], sideL: 'VINTAGE', sideR: 'REWEAR' },
  clay: { ac: '#e2572b', disp: 'Bodoni Moda', latin: 'Marcellus', body: 'Noto Sans KR', brandEn: 'Clay & Fire', url: 'www.clayandfire.kr', nav: ['BOWL', 'CUP', 'CLASS', 'KILN'], sideL: 'CLAY', sideR: 'FIRE' },
};
const P = { flower: set('pt-flowers', ['01', '02', '03', '05', '06', '07', '08']), vintage: set('pt-vintage', ['01', '02', '03', '04', '06']), clay: set('pt-pottery', ['01', '02', '03', '04', '05', '06', '07']) };
const rows = (ps, labels) => { const g = (i) => ({ src: ps[i % ps.length].src }); return [
  { x: 120, items: [g(0), g(1), g(2), g(3), { label: labels[0][0], en: labels[0][1] }] },
  { x: 40, items: [g(4), g(5), { label: labels[1][0], en: labels[1][1], fill: 1 }, g(6), g(1), g(2)] },
  { x: 220, items: [{ label: labels[2][0], en: labels[2][1] }, g(3), g(0), g(5)] }]; };
const deck = (n, x) => { const ps = P[n]; return [
  { type: 'cover', sub: x.sub },
  { type: 'intro', title: x.introTitle, lead: x.lead, text: x.text, photo: ps[x.i1].src, photo2: ps[x.i2].src, tag: x.tag },
  { type: 'keywords3', title: 'Our Keyword', items: x.kw },
  { type: 'team', title: 'Our Team', lead: x.lead2, groups: x.groups },
  { type: 'rows', title: x.rowsTitle, rows: rows(ps, x.rowLabels), credit: cred(ps) },
  { type: 'portfolio', title: 'Portfolios', items: x.pf.map((q, i) => ({ src: ps[q[0]].src, en: q[1], text: q[2] })), credit: cred(ps) },
  { type: 'process', title: 'Our Process', start: '주문', end: '받는 날', steps: x.steps },
  { type: 'thanks', l: x.thanksL, info: x.info, photo: ps[x.i3].src, credit: cred(ps) },
]; };
const D = {
  flower: deck('flower', { sub: '계절을 묶어 보내는 동네 꽃방', introTitle: 'Season\n& Flower', lead: '사계절 꽃방은\n그날 들어온 꽃으로만\n*한 다발을 묶습니다.*', text: '새벽 꽃시장에서 고른 꽃만 씁니다. 남은 꽃은 다음 날 팔지 않고 말려 엽서로 만듭니다.', i1: 1, i2: 6, i3: 4, tag: 'today', kw: [['Season', '그달 가장 예쁜 꽃 세 가지로만 묶습니다.'], ['Bouquet', '받는 사람 이야기를 듣고 색을 정합니다.'], ['Dry & Card', '남은 꽃은 말려 엽서로 다시 씁니다.']],
    lead2: '대표 플로리스트', groups: [{ name: '꽃다발팀', teams: [['새벽 시장', ['꽃 고르기 2명']], ['다발', ['플로리스트 3명']]] }, { name: '수업 · 배송팀', teams: [['꽃 수업', ['강사 2명']], ['배송', ['동네 배송 2명']], ['말린 꽃', ['엽서 1명']]] }],
    rowsTitle: 'Our Flowers', rowLabels: [['봄 꽃', 'spring'], ['여름 꽃', 'summer'], ['가을 꽃', 'autumn']],
    pf: [[2, 'Bouquet', '생일 · 감사 꽃다발 한 달 320개'], [4, 'Wedding', '작은 결혼식 꽃 장식 24번'], [1, 'Class', '주말 꽃 수업 수강 480명'], [6, 'Box', '계절 꽃 상자 구독 260명']],
    steps: [['이야기', 'people', '받는 사람과 날짜 듣기'], ['꽃 고르기', 'leaf', '새벽 시장에서'], ['색 정하기', 'star', '세 가지 색만'], ['묶기', 'heart', '플로리스트가 한 다발'], ['배송', 'flag', '동네는 직접 배달']],
    thanksL: 'FLOWER', info: ['대표 : 김꽃방', '주소 : 동네 골목 3', 'T : 02-000-0000', 'M : 010-0000-0000', 'hello@flowerroom.kr', 'Instagram : @flowerroom'] }),
  vintage: deck('vintage', { sub: '두 번째 주인을 찾아 주는 옷가게', introTitle: 'Second\n& Closet', lead: '두번째 옷장은\n한 번 입은 옷을 고쳐\n*두 번째 주인*에게 보냅니다.', text: '들어온 옷은 모두 빨고 고친 뒤에 겁니다. 단추 하나까지 새로 달아 다시 입을 수 있게 만듭니다.', i1: 1, i2: 2, i3: 0, tag: 'rewear', kw: [['Wash', '들어온 옷은 모두 빨고 말립니다.'], ['Repair', '단추 · 지퍼 · 솔기를 고칩니다.'], ['Rewear', '두 번째 주인을 찾아 겁니다.']],
    lead2: '대표', groups: [{ name: '옷 고르기팀', teams: [['받기', ['매입 2명']], ['빨래', ['세탁 2명']]] }, { name: '가게 · 수선팀', teams: [['수선', ['수선사 3명']], ['가게', ['판매 2명']], ['온라인', ['사진 1명']]] }],
    rowsTitle: 'Our Closet', rowLabels: [['재킷', 'jacket'], ['원피스', 'dress'], ['니트', 'knit']],
    pf: [[1, 'Jacket', '한 달 재킷 140벌 새 주인에게'], [2, 'Color', '색깔별로 거는 진열'], [3, 'Repair', '수선한 옷 한 달 380벌'], [4, 'Market', '주말 마당 장터 12번']],
    steps: [['받기', 'box', '옷 상태 살피기'], ['빨기', 'wave', '모두 빨고 말리기'], ['고치기', 'star', '단추 · 지퍼 · 솔기'], ['사진', 'heart', '앞 · 뒤 · 라벨'], ['걸기', 'flag', '색깔별로 진열']],
    thanksL: 'CLOSET', info: ['대표 : 박옷장', '주소 : 시장 골목 8', 'T : 02-000-0000', 'M : 010-0000-0000', 'hi@secondcloset.kr', 'Instagram : @secondcloset'] }),
  clay: deck('clay', { sub: '손으로 빚고 불로 굽는 도예 공방', introTitle: 'Clay\n& Fire', lead: '흙과 불 공방은\n매일 쓰는 그릇을\n*손으로 빚어 굽습니다.*', text: '흙을 고르는 일부터 가마에 굽는 일까지 한 사람이 끝까지 맡습니다. 한 달에 그릇 300개만 만듭니다.', i1: 1, i2: 4, i3: 2, tag: 'handmade', kw: [['Clay', '흙은 직접 반죽해 일주일 쉬게 합니다.'], ['Wheel', '물레로 하나씩 빚습니다.'], ['Kiln', '1,250도 가마에서 두 번 굽습니다.']],
    lead2: '대표 도예가', groups: [{ name: '빚는 팀', teams: [['흙', ['반죽 1명']], ['물레', ['도예가 3명']]] }, { name: '굽기 · 수업팀', teams: [['가마', ['굽기 2명']], ['수업', ['강사 2명']], ['가게', ['판매 1명']]] }],
    rowsTitle: 'Our Works', rowLabels: [['컵', 'cup'], ['그릇', 'bowl'], ['주전자', 'pot']],
    pf: [[2, 'Cup', '한 달 머그 120개'], [4, 'Bowl', '밥그릇 · 국그릇 세트 60벌'], [3, 'Glaze', '초록 유약 시리즈'], [6, 'Class', '물레 수업 수강 210명']],
    steps: [['주문', 'people', '쓰는 곳 · 크기 듣기'], ['반죽', 'box', '일주일 쉬게 하기'], ['빚기', 'star', '물레로 하나씩'], ['굽기', 'flag', '1,250도 두 번'], ['포장', 'heart', '종이로 한 겹씩']],
    thanksL: 'CLAY', info: ['대표 : 이흙불', '주소 : 공방 거리 21', 'T : 02-000-0000', 'M : 010-0000-0000', 'hello@clayandfire.kr', 'Instagram : @clayandfire'] }),
};
const only = process.argv[2];
for (const [n, pages] of Object.entries(D)) {
  if (only && only !== n) continue;
  const r = await renderWith((p) => pageHtml(T[n], p), pages, `/home/claude/canag/workspace/pt/c09/${n}`);
  console.log(n, r.length, '넘침', r.filter((x) => x.over).map((x) => x.png.split('/').pop() + ':' + x.over).join(' ') || '없음');
}
