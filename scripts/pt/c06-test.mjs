// 콘셉트 c06 검증: 원본에 없는 회사 소개 3개(사진관 · 팟캐스트 제작팀 · 공연 기획사). 방 색 · 소품 · 표지 장식은 주제에서 고름.
import fs from 'fs';
import { renderWith } from './ptkit.mjs';
import { pageHtml } from './c06.mjs';
const W = '/home/claude/canag/workspace/photos';
function pic(n, pre) { const f = fs.readdirSync(`${W}/${n}`).find((x) => x.startsWith(pre)); const c = JSON.parse(fs.readFileSync(`${W}/${n}/candidates.json`)); const items = Array.isArray(c) ? c : c.items || c.candidates || [];
  const id = f.replace(/^\d+-/, '').replace(/\.[a-z]+$/i, '').split('_').slice(1).join('_'); const m = items.find((x) => JSON.stringify(x).includes(id));
  const who = m ? ((m.credit || '').match(/by (.+?)(,| is| licensed|$)/) || [, m.creator || ''])[1] : ''; return { src: `${W}/${n}/${f}`, who: who.trim(), lic: m ? (m.license || '').toUpperCase() : '' }; }
const credits = (ps) => 'Photo: ' + ps.map((p) => `${p.who || '작가 미상'} (${p.lic || 'CC'})`).join(' · ');
const T = {
  studio: { brand: '한컷 사진관', tagline: 'LOCAL PHOTO STUDIO', logoIcon: 'star', prop: 'camera', deco: 'viewfinder', wall1: '#3a2a22', wall2: '#7c5c48', floor1: '#8c6b55', floor2: '#4a3428', g1: '#f2a24c', g2: '#e05a7c', g3: '#8a3f8f', accent: '#b5452f', hl: '#ffd27a', tint: '#f6e6da', head: 'Black Han Sans', body: 'Noto Sans KR', latin: 'Space Grotesk' },
  podcast: { brand: '소리상자', tagline: 'PODCAST PRODUCTION TEAM', logoIcon: 'wave', prop: 'mic', deco: 'wave', wall1: '#0f2f2a', wall2: '#2c6b5e', floor1: '#3a7a6b', floor2: '#163a33', g1: '#46d3a8', g2: '#2b8fd6', g3: '#1b3f7a', accent: '#137a63', hl: '#b6ffdf', tint: '#dff5ec', head: 'Do Hyeon', body: 'IBM Plex Sans KR', latin: 'Space Grotesk' },
  stage: { brand: '무대위', tagline: 'LIVE STAGE PRODUCTION', logoIcon: 'flag', prop: 'spot', deco: 'lights', wall1: '#2a0b12', wall2: '#6b1a2a', floor1: '#5a1622', floor2: '#200810', g1: '#ff9a3c', g2: '#e8284f', g3: '#6a0f3a', accent: '#b0173a', hl: '#ffd35c', tint: '#fbe3e7', head: 'Black Han Sans', body: 'Noto Sans KR', latin: 'Montserrat' },
};
const cover = (t, title, sub, i, w = 330, h = 186) => `<div style="width:${w}px;height:${h}px;border-radius:6px;background:linear-gradient(${120 + i * 40}deg,${[t.g1, t.g2, t.g3][i % 3]},${[t.g2, t.g3, t.g1][i % 3]});display:flex;flex-direction:column;justify-content:flex-end;padding:${w > 400 ? 34 : 16}px;color:#fff"><p style="font:400 ${w > 400 ? 26 : 16}px '${t.latin}';opacity:.85">${sub}</p><p style="font:400 ${w > 400 ? 64 : 32}px '${t.head}';line-height:1.1">${title}</p></div>`;
const S = { ph: ['bakery:03', 'cafe:02', 'plants:06', 'gelato:04', 'books:01', 'bike:05', 'library2:01', 'desk:02'].map((x) => { const [n, k] = x.split(':'); return pic('pt-' + n, k); }), w2: [pic('pt-bakery', '02'), pic('pt-cafe', '04')], fest: pic('pt-festival', '01') };
const base = (t, x) => [
  { type: 'cover', sub: x.sub, title: x.title },
  { type: 'contents', items: ['회사 소개', '함께한 곳', '사람들', '작업 사례', '작업 순서', '문의'] },
  { type: 'about', side: '회사 소개', lead: x.lead, histTitle: '걸어온 길', hist: x.hist, kpiTitle: '숫자로', kpi: x.kpi },
  { type: 'clients', side: '함께한 곳', lead: x.clLead, clients: x.clients },
  { type: 'members', side: '사람들', lead: `*${t.brand}*의 사람들을 소개합니다!`, members: x.members },
  { type: 'strengths', side: '우리의 강점', lead: x.stLead, items: x.strengths },
  { type: 'work2', side: '작업 사례', en: 'PROJECT', ko: x.w2ko, meta: x.w2meta, photos: x.w2photos, credit: x.w2credit },
  { type: 'work8', side: '작업 사례', en: 'WORKS', ko: x.w8ko, items: x.w8, credit: x.w8credit },
  { type: 'process5', side: '작업 순서', lead: x.prLead, steps: x.steps },
  { type: 'contact', lead: x.ctLead, rows: x.rows },
];
const D = {
  studio: base(T.studio, { sub: '동네 가게를 찍는 사진관', title: '한컷 사진관\n소개', lead: '골목 가게의 빵 · 커피 · 화분을 찍는 *동네 사진관*입니다.\n가게 주인의 *첫 메뉴판 사진*부터 함께합니다.', hist: [['2021', '골목 작은 사진관\n문 열기'], ['2023', '*동네 가게 사진*\n100곳 돌파'], ['2026', '사진 수업\n시작']], kpi: ['다시 찾는 가게 *87%*', '한 해 촬영 *420건*'],
    clLead: '빵집부터 서점까지\n*동네 가게 140곳*의 사진을 찍었습니다.', clients: ['밀과 결', '빈노트', '초록서랍', '눈송이', '봄날책방', '바퀴공방', '나무숲 도서관', '한줄랩', '파도 줍기', 'DAWN 10K', '별빛제', '작은 꽃집'],
    members: [{ icon: 'star', name: '김한컷', role: '대표 · 촬영' }, { icon: 'bulb', name: '이빛', role: '조명' }, { icon: 'heart', name: '박보정', role: '보정' }, { icon: 'people', name: '최예약', role: '상담' }],
    stLead: '가게 사진은\n*한컷 사진관*에 맡겨 주세요!', strengths: [{ icon: 'clock', title: '하루 안에\n촬영 · 보정', text: '가게가 쉬는 날 하루면 *메뉴 사진 30장*을 끝냅니다.' }, { icon: 'bulb', title: '자연광\n그대로', text: '창가 빛으로 찍어 *실제 색*이 그대로 보입니다.' }, { icon: 'heart', title: '동네 가격', text: '첫 촬영은 *메뉴 10장 기준*으로 부담 없이.' }],
    w2ko: '빵집 메뉴판 사진', w2meta: [['고객', '밀과 결'], ['목적', '새 메뉴판'], ['기간', '하루'], ['결과', '메뉴 30장']], w2photos: S.w2, w2credit: credits(S.w2),
    w8ko: '빵 · 커피 · 화분 · 책 — 동네 가게 사진', w8: S.ph.map((p, i) => ({ src: p.src, cap: ['빵집', '카페', '꽃집', '젤라또', '서점', '자전거 공방', '도서관', '작업실'][i] })), w8credit: credits(S.ph),
    prLead: '촬영 하루, 보정 이틀', steps: [{ wk: '1일', icon: 'people', title: '상담', text: '찍을 메뉴 고르기' }, { wk: '1일', icon: 'star', title: '촬영', text: '가게 쉬는 날 하루' }, { wk: '2일', icon: 'bulb', title: '보정', text: '실제 색 맞추기' }, { wk: '1일', icon: 'chart', title: '고르기', text: '사장님과 함께' }, { wk: '1일', icon: 'box', title: '전달', text: '메뉴판 크기로' }],
    ctLead: '*한컷 사진관*과 함께\n가게의 첫 장면을 남겨 보세요!', rows: [['홈페이지', 'www.hancut.kr'], ['전화', '02-000-0000'], ['주소', '동네 골목 7, 2층']] }),
  podcast: base(T.podcast, { sub: '이야기를 소리로 만드는 팀', title: '소리상자\n소개', lead: '기획부터 녹음 · 편집 · 배포까지\n*팟캐스트 한 편*을 처음부터 끝까지 만드는 팀입니다.', hist: [['2022', '첫 방송\n‘동네 라디오’'], ['2024', '*누적 300화*\n제작'], ['2026', '작은 녹음실\n열기']], kpi: ['완주 듣기 비율 *64%*', '한 달 제작 *48화*'],
    clLead: '작은 가게부터 도서관까지\n*42곳*의 이야기를 소리로 만들었습니다.', clients: ['나무숲 도서관', '봄날책방', '바퀴공방', '빈노트', '파도 줍기', '한줄랩', '별빛제', '밀과 결', '초록서랍', '눈송이', 'DAWN 10K', '동네 라디오'],
    members: [{ icon: 'bulb', name: '정기획', role: '기획' }, { icon: 'people', name: '한목소리', role: '진행' }, { icon: 'wave', name: '오녹음', role: '녹음' }, { icon: 'chart', name: '유편집', role: '편집' }],
    stLead: '듣고 싶은 이야기는\n*소리상자*에 맡겨 주세요!', strengths: [{ icon: 'bulb', title: '30분짜리\n대본', text: '한 편을 *세 장면*으로 나눠 끝까지 듣게 만듭니다.' }, { icon: 'wave', title: '작은\n녹음실', text: '울림을 줄인 방에서 *깨끗한 소리*로.' }, { icon: 'chart', title: '듣는 숫자', text: '어디서 *그만 듣는지* 매주 확인합니다.' }],
    w2ko: '도서관 책 이야기 시즌 1', w2meta: [['고객', '나무숲 도서관'], ['목적', '책 소개'], ['기간', '12주'], ['결과', '완주율 71%']], w2photos: [{ code: cover(T.podcast, '책장 사이<br>시즌 1', 'EP 01–12', 0, 680, 380) }, { code: cover(T.podcast, '사서가<br>고른 책', 'BONUS', 1, 680, 380) }],
    w8ko: '도서관 · 서점 · 가게 · 캠페인 이야기', w8: ['책장 사이', '서점 밤', '자전거 고치는 법', '원두 노트', '바다 기록', '하루 한 줄', '축제 뒷이야기', '빵 굽는 새벽'].map((x, i) => ({ code: cover(T.podcast, x, `EP ${String(i + 1).padStart(2, '0')}`, i), cap: ['도서관', '서점', '공방', '카페', '캠페인', '앱', '학교', '빵집'][i] })), w8credit: '* 표지 그림은 코드로 만든 예시입니다.',
    prLead: '한 편이 나오기까지 3주', steps: [{ wk: '1주', icon: 'bulb', title: '기획', text: '세 장면 대본' }, { wk: '반나절', icon: 'wave', title: '녹음', text: '작은 녹음실' }, { wk: '1주', icon: 'chart', title: '편집', text: '군더더기 빼기' }, { wk: '2일', icon: 'people', title: '듣기 시험', text: '다섯 명이 먼저' }, { wk: '1일', icon: 'flag', title: '배포', text: '앱 다섯 곳' }],
    ctLead: '*소리상자*와 함께\n당신의 이야기를 들려주세요!', rows: [['홈페이지', 'www.soundbox.fm'], ['전화', '010-0000-0000'], ['녹음실', '동네 상가 3층']] }),
  stage: base(T.stage, { sub: '작은 무대를 크게 만드는 기획사', title: '무대위\n소개', lead: '학교 축제부터 동네 공연까지\n*무대 하나*를 처음부터 끝까지 준비하는 공연 기획사입니다.', hist: [['2020', '첫 동네 공연\n기획'], ['2023', '*학교 축제*\n30곳'], ['2026', '야외 무대\n장비 마련']], kpi: ['관객 만족도 *4.7 / 5*', '한 해 공연 *64회*'],
    clLead: '학교와 동네에서\n*90번의 무대*를 함께 만들었습니다.', clients: ['별빛제', '한빛고', '나무숲 도서관', 'DAWN 10K', '파도 줍기', '봄날책방', '동네 합창단', '작은 밴드', '밀과 결', '빈노트', '눈송이', '구청 문화과'],
    members: [{ icon: 'flag', name: '윤무대', role: '총감독' }, { icon: 'bulb', name: '서조명', role: '조명' }, { icon: 'wave', name: '문음향', role: '음향' }, { icon: 'people', name: '강안전', role: '안전' }],
    stLead: '오래 기억될 무대는\n*무대위*에 맡겨 주세요!', strengths: [{ icon: 'bulb', title: '빛으로\n만드는 무대', text: '줄 전구 하나로도 *밤 무대*를 만듭니다.' }, { icon: 'people', title: '안전 먼저', text: '출구 · 순찰 · 날씨를 *공연 전날* 모두 점검.' }, { icon: 'heart', title: '작은 예산', text: '빌릴 수 있는 장비는 *동네에서* 빌립니다.' }],
    w2ko: '학교 축제 ‘별빛제’ 밤 무대', w2meta: [['고객', '한빛고'], ['목적', '밤 축제'], ['기간', '두 달'], ['결과', '관객 1,860명']], w2photos: [{ src: S.fest.src }, { code: cover(T.stage, '별빛제<br>NIGHT STAGE', '2026.11.14–15', 1, 680, 380) }], w2credit: credits([S.fest]),
    w8ko: '축제 · 공연 · 캠페인 무대 포스터', w8: ['별빛제', '강변 콘서트', '책 낭독 밤', '새벽 런 파티', '바다 공연', '합창 무대', '밴드 경연', '겨울 장터'].map((x, i) => ({ code: cover(T.stage, x, ['NOV', 'MAY', 'OCT', 'DEC', 'AUG', 'MAR', 'JUN', 'JAN'][i], i), cap: ['학교', '동네', '도서관', '크루', '캠페인', '합창단', '밴드', '장터'][i] })), w8credit: '* 포스터 그림은 코드로 만든 예시입니다.',
    prLead: '공연 하나를 두 달 동안', steps: [{ wk: '2주', icon: 'bulb', title: '기획', text: '무대 · 순서 정하기' }, { wk: '2주', icon: 'flag', title: '장소 준비', text: '전기 · 출구 점검' }, { wk: '2주', icon: 'people', title: '연습', text: '팀별 리허설' }, { wk: '1일', icon: 'star', title: '공연', text: '안전 순찰 30분마다' }, { wk: '1주', icon: 'chart', title: '정리', text: '설문과 결과 보고' }],
    ctLead: '*무대위*와 함께\n당신의 무대를 켜 보세요!', rows: [['홈페이지', 'www.onstage.kr'], ['전화', '02-000-0000'], ['사무실', '동네 문화센터 1층']] }),
};
const only = process.argv[2];
for (const [n, pages] of Object.entries(D)) {
  if (only && only !== n) continue;
  const r = await renderWith((p) => pageHtml(T[n], p), pages, `/home/claude/canag/workspace/pt/c06/${n}`);
  console.log(n, r.length, '넘침', r.filter((x) => x.over).map((x) => x.png.split('/').pop() + ':' + x.over).join(' ') || '없음');
}
