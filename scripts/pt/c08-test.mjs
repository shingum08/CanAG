// 콘셉트 c08 검증: 원본에 없는 모집 설명회 3개(앱 스튜디오 첫 팀원 · 도서관 자원봉사 · 러닝 크루 페이서). 그라데이션 두 색은 내용에서.
import fs from 'fs';
import { renderWith } from './ptkit.mjs';
import { pageHtml } from './c08.mjs';
const W = '/home/claude/canag/workspace/photos';
function pic(n, pre) { const f = fs.readdirSync(`${W}/${n}`).find((x) => x.startsWith(pre)); const c = JSON.parse(fs.readFileSync(`${W}/${n}/candidates.json`)); const items = Array.isArray(c) ? c : c.items || c.candidates || [];
  const id = f.replace(/^\d+-/, '').replace(/\.[a-z]+$/i, '').split('_').slice(1).join('_'); const m = items.find((x) => JSON.stringify(x).includes(id));
  const who = m ? ((m.credit || '').match(/by (.+?)(,| is| licensed|$)/) || [, m.creator || ''])[1] : ''; return { src: `${W}/${n}/${f}`, cr: `${(who || '작가 미상').trim()} (${m ? (m.license || '').toUpperCase() : 'CC'})` }; }
const T = {
  app: { g1: '#ff5f6d', g2: '#ffb347', brand: 'ONELINE LAB', latin: 'Poppins', body: 'Noto Sans KR' },
  lib: { g1: '#11998e', g2: '#38ef7d', brand: 'TREE LIBRARY', latin: 'Source Sans 3', body: 'IBM Plex Sans KR' },
  run: { g1: '#0091ff', g2: '#7dfc4a', brand: 'DAWN 10K', latin: 'Space Grotesk', body: 'Noto Sans KR' },
};
const lp = ['01', '04', '06'].map((k) => pic('pt-library2', k)).concat(['01'].map((k) => pic('pt-books', k)), [pic('pt-cafe', '04'), pic('pt-plants', '06')]);
const D = {
  app: [{ type: 'cover', en1: 'FIRST TEAM', en2: 'BRIEFING', ko: '2027 한줄랩 첫 팀원 채용설명회', sub: '오늘은 한줄랩이 어떤 곳인지,\n누구와 일하고 어떤 기회가 있는지 소개합니다.' },
    { type: 'welcome', en: 'WELCOME', ko: '오늘, 한줄랩을 만나는 시간', items: [['스튜디오 소개', 'About'], ['일하는 방식', 'How We Work'], ['숫자', 'Numbers'], ['하루', 'A Day'], ['맡을 일', 'Roles'], ['지원 방법', 'Apply']] },
    { type: 'chapter', chapter: 'CHAPTER.01', en: 'Studio', text: '먼저 한줄랩이 무엇을 만들고\n어디로 가는지 소개합니다.' },
    { type: 'circles3', chapter: 'CHAPTER.01', title: '우리는 더 짧은 기록을 만듭니다', items: [['bulb', '문 제'], ['heart', '해 결'], ['chart', '남는 것']], text: '한줄랩은 하루 30초면 끝나는 기록 앱을 만듭니다.\n쓰는 사람이 오래 쓰도록 버튼은 줄이고 기록은 남깁니다.' },
    { type: 'diamonds', chapter: 'CHAPTER.01', title: '숫자로 보는\n한줄랩', items: [['쓰는 사람', '4.2만 명'], ['업데이트', '78번'], ['앱 평점', '4.8점']], text: '작년보다 쓰는 사람이 *62%* 늘었습니다.' },
    { type: 'table_side', chapter: 'CHAPTER.01', title: '최근 3년\n성장 흐름', head: ['해', '구독', '한 달 쓰는 사람'], rows: [['2024', '400명', '0.8만'], ['2025', '1,300명', '2.1만'], ['2026', '3,100명', '4.2만']], text: '구독과 쓰는 사람이 함께 늘며\n*혼자 만든 앱*이 팀이 필요해졌습니다.' },
    { type: 'steps5', chapter: 'CHAPTER.02', title: '들어온 뒤 석 달', items: [['Week 1', '앱 써 보기', '첫 주는 한 줄 기록을 직접 써 보기'], ['Week 2', '편지 읽기', '쓰는 사람 편지 100통 읽기'], ['Month 1', '첫 수정', '작은 화면 하나 고쳐 내기'], ['Month 2', '첫 기능', '편지에서 고른 기능 하나'], ['Month 3', '돌아보기', '함께 정하는 다음 석 달']] },
    { type: 'chart', chapter: 'CHAPTER.02', title: '기능별 쓰는 비율과\n만족도', legend: ['쓰는 비율', '만족도'], head: ['기능', '쓰는 비율', '만족도'], rows: [['한줄 기록', 92, 4.7], ['습관', 64, 4.4], ['독서', 41, 4.5], ['회고', 33, 4.8], ['위젯', 58, 4.2]], text: '가장 적게 쓰지만 *만족도가 가장 높은* 회고를\n다음 석 달에 키웁니다.' },
    { type: 'jobs6', chapter: 'CHAPTER.03', title: '맡을 일', text: '첫 팀원은 두 명을 뽑습니다. 아래 일 중 잘하는 것을 골라 지원해 주세요.', items: [['앱 개발', '경력', '화면 만들기와 기록 저장', '앱 1개 이상 낸 분'], ['서버', '경력', '구독 · 백업 서버', '작은 서버 운영 경험'], ['디자인', '신입/경력', '버튼을 줄이는 화면 설계', '포트폴리오'], ['편지 답장', '신입', '쓰는 사람 편지 읽고 답하기', '글쓰기를 좋아하는 분'], ['기록 분석', '경력', '그만두는 화면 찾기', '숫자 보는 습관'], ['콘텐츠', '신입', '기록 습관 글 · 영상', '기록하는 사람']], sum: '두 명을 뽑고, 석 달 동안 함께 일한 뒤 정식으로 합류합니다.' },
    { type: 'closing', en1: 'YOUR FIRST', en2: 'LINE HERE', ko: '당신의 첫 줄을 한줄랩에서 써 보세요', rows: [['문의', '한줄랩'], ['메일', 'hi@oneline.app'], ['마감', '2027. 8. 31']] }],
  lib: [{ type: 'cover', en1: 'VOLUNTEER', en2: 'BRIEFING', ko: '나무숲 도서관 자원봉사자 설명회', sub: '도서관에서 어떤 일을 하는지,\n누구와 함께하는지 소개합니다.' },
    { type: 'welcome', en: 'WELCOME', ko: '오늘, 도서관 사람들을 만나는 시간', items: [['도서관 소개', 'About'], ['하는 일', 'Tasks'], ['공간', 'Space'], ['하루', 'A Day'], ['함께하는 법', 'Together'], ['신청', 'Apply']] },
    { type: 'chapter', chapter: 'CHAPTER.01', en: 'Library', text: '먼저 다시 문을 연\n나무숲 도서관을 소개합니다.' },
    { type: 'icons3', chapter: 'CHAPTER.01', title: '책과 사람을 잇습니다', items: [['box', '책 정리', '반납된 책을 번호 순서대로 꽂고 빠진 책을 찾습니다.'], ['heart', '책 읽어 주기', '토요일 오전, 어린이 방에서 그림책을 읽어 줍니다.'], ['people', '안내', '처음 온 분께 자리와 책 찾는 법을 알려 줍니다.']] },
    { type: 'roles', chapter: 'CHAPTER.01', title: '맡는 일은 달라도 목표는 하나', center: '책을 더 많은\n사람에게', items: [['책 정리', '반납 책 꽂기 · 빠진 책 찾기'], ['어린이 방', '그림책 읽어 주기'], ['안내', '처음 온 분 돕기'], ['행사', '작가 낭독 밤 준비'], ['기록', '오늘 읽은 책 세기']] },
    { type: 'photos6', chapter: 'CHAPTER.01', title: '함께 일하는 공간', text: '창가 열람실부터 어린이 방까지, 자원봉사자는 여섯 공간 중 한 곳을 맡습니다.', items: lp.map((p, i) => [p.src, ['책장', '열람실', '창가 자리', '정리 책상', '쉬는 곳', '정원 의자'][i]]), credit: 'Photo: ' + lp.map((p) => p.cr).join(' · ') },
    { type: 'table_full', chapter: 'CHAPTER.02', title: '맡는 일과 함께하는 곳', head: ['맡는 일', '하는 것', '함께하는 사람'], rows: [['책 정리', '반납 책 꽂기 · 빠진 책 찾기', '사서'], ['어린이 방', '그림책 읽어 주기', '어린이 사서'], ['안내', '자리 · 책 찾기 안내', '안내 데스크'], ['행사', '낭독 밤 · 전시 준비', '운영위원'], ['기록', '읽은 책 세기', '사서']], sum: '처음 한 달은 사서와 함께, 그다음부터 혼자 맡습니다.' },
    { type: 'timetable', chapter: 'CHAPTER.02', title: '자원봉사자의 하루', head: ['시간', '할 일', '내용'], rows: [['10:00', 'Check-in', '오늘 맡을 공간과 일을 사서와 함께 확인합니다.'], ['10:30', 'Shelving', '반납된 책을 번호 순서대로 꽂습니다.'], ['12:00', 'Lunch', '쉬는 곳에서 점심을 먹습니다.'], ['13:00', 'Story Time', '어린이 방에서 그림책을 읽어 줍니다.'], ['15:00', 'Wrap-up', '오늘 읽은 책 수를 기록하고 마칩니다.']], sum: '한 번에 다섯 시간, 한 달에 두 번이면 됩니다.' },
    { type: 'ring4', chapter: 'CHAPTER.03', title: '우리가 함께하는 방식', items: [['천천히', 'clock', '서두르지 않고 한 권씩'], ['함께', 'people', '처음엔 사서와 둘이'], ['기록', 'chart', '읽은 책을 세어 남기기'], ['쉼', 'heart', '힘든 날은 쉬어도 돼요']], sum: '“책을 좋아하는 마음만 있으면 됩니다.”' },
    { type: 'closing', en1: 'SEE YOU', en2: 'AT THE SHELF', ko: '책장 사이에서 만나요', rows: [['문의', '나무숲 도서관'], ['전화', '02-000-0000'], ['신청', '안내 데스크']] }],
  run: [{ type: 'cover', en1: 'PACER', en2: 'BRIEFING', ko: '새벽 10K 페이서 모집 설명회', sub: '조를 이끄는 페이서가 무슨 일을 하는지,\n어떻게 함께 달리는지 소개합니다.' },
    { type: 'welcome', en: 'WELCOME', ko: '오늘, 페이서를 만나는 시간', items: [['크루 소개', 'About'], ['페이서란', 'Pacer'], ['목소리', 'Voices'], ['방식', 'Way'], ['도움', 'Support'], ['신청 순서', 'Process']] },
    { type: 'chapter', chapter: 'CHAPTER.01', en: 'Pacer', text: '페이서는 조의 속도를 지키고\n아무도 뒤처지지 않게 돕습니다.' },
    { type: 'bubbles', chapter: 'CHAPTER.01', title: '페이서들이 말하는 새벽', items: ['처음엔 내 기록만 봤는데, 지금은 조원 숨소리를 듣게 됐어요.', '35km 벽에서 “같이 가요” 한마디가 제일 힘이 됐대요.', '속도를 지키는 게 빨리 달리는 것보다 어렵더라고요.', '조원이 첫 풀코스를 완주한 날을 잊지 못해요.'] },
    { type: 'scurve', chapter: 'CHAPTER.01', title: '페이서가 지키는 두 가지', items: [{ icon: 'clock', k: '일정한 속도', text: '조 페이스를 1km마다 확인하고 10초 안으로 지킵니다.' }, { icon: 'heart', k: '아무도 혼자 두지 않기', text: '뒤처진 사람이 있으면 조 전체가 기다립니다.' }] },
    { type: 'icons6', chapter: 'CHAPTER.02', title: '페이서를\n돕는 것들', text: '페이서에게 *대회 참가비 · 러닝화*를 지원합니다.', items: [['flag', '대회 지원', '봄 · 가을 대회 참가비'], ['shoe', '러닝화', '1년에 한 켤레'], ['heart', '부상 관리', '재활 조 상담'], ['people', '페이서 모임', '한 달에 한 번'], ['clock', '쉬는 주', '석 달에 한 주'], ['star', '기록 코칭', '하프 · 풀코스 계획']] },
    { type: 'circles3', chapter: 'CHAPTER.02', title: '페이서는 이렇게 달립니다', items: [['flag', '출발 전'], ['shoe', '달리는 중'], ['heart', '끝나고']], text: '출발 전에 조원 컨디션을 묻고, 달리는 중엔 속도를 지키고,\n끝나면 오늘 기록을 함께 남깁니다.' },
    { type: 'steps5', chapter: 'CHAPTER.03', title: '페이서가 되기까지', items: [['Apply', '신청', '조와 원하는 페이스 적기'], ['Run', '함께 달리기', '지금 페이서와 두 번'], ['Talk', '이야기', '운영진과 20분'], ['Try', '시범', '한 달 동안 부페이서'], ['Pacer', '페이서', '조 하나를 맡기']] },
    { type: 'process', chapter: 'CHAPTER.03', title: '하반기 페이서 모집 순서', steps: ['신청', '함께 달리기', '이야기', '시범 한 달', '페이서'], rows: [['뽑는 수', '6명 (페이스별 조 하나씩)'], ['신청', '7월 1일 ~ 7월 20일'], ['함께 달리기', '7월 넷째 주 화 · 목 새벽'], ['시범', '8월 한 달'], ['시작', '9월 첫 주']] },
    { type: 'closing', en1: 'YOUR PACE', en2: 'STARTS HERE', ko: '당신의 페이스로 조를 이끌어 주세요', rows: [['문의', '새벽 10K'], ['메일', 'dawn10k.crew@mail.com'], ['모임', '화 · 목 · 토 06:00']] }],
};
const only = process.argv[2];
for (const [n, pages] of Object.entries(D)) {
  if (only && only !== n) continue;
  const r = await renderWith((p) => pageHtml(T[n], p), pages, `/home/claude/canag/workspace/pt/c08/${n}`);
  console.log(n, r.length, '넘침', r.filter((x) => x.over).map((x) => x.png.split('/').pop() + ':' + x.over).join(' ') || '없음');
}
