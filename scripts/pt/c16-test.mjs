// 콘셉트 c16 검증: 원본에 없는 가상 인물 포트폴리오 3개(웹 개발자 · 도예 작가 · 풍경 사진가). 이름 · 연락처는 모두 가상, 얼굴 사진 없음.
import fs from 'fs';
import { renderWith } from './ptkit.mjs';
import { pageHtml } from './c16.mjs';
const W = '/home/claude/canag/workspace/photos';
function pic(n, pre) { const f = fs.readdirSync(`${W}/${n}`).find((x) => x.startsWith(pre)); const c = JSON.parse(fs.readFileSync(`${W}/${n}/candidates.json`)); const items = Array.isArray(c) ? c : c.items || c.candidates || [];
  const id = f.replace(/^\d+-/, '').replace(/\.[a-z]+$/i, '').split('_').slice(1).join('_'); const m = items.find((x) => JSON.stringify(x).includes(id));
  const who = m ? ((m.credit || '').match(/by (.+?)(,| is| licensed|$)/) || [, m.creator || ''])[1] : ''; return { src: `${W}/${n}/${f}`, cr: `${(who || '작가 미상').trim()} (${m ? (m.license || '').toUpperCase() : 'CC'})` }; }
const cred = (ps) => 'Photo: ' + [...new Set(ps.map((p) => p.cr))].join(' · ');
const T = {
  dev: { works: '2024 - 2027 Works', name: 'HAN JIWOO', short: "JIWOO'S PORTFOLIO", contact: ['010-0000-0000', 'jiwoo@mail.example', 'jiwoo_code'], body: 'Noto Sans KR' },
  clay: { works: '2021 - 2027 Works', name: 'OH SEURIN', short: "SEURIN'S PORTFOLIO", contact: ['010-0000-0000', 'seurin@mail.example', 'seurin_clay'], body: 'IBM Plex Sans KR' },
  photo: { works: '2019 - 2027 Works', name: 'YOON BADA', short: "BADA'S PORTFOLIO", contact: ['010-0000-0000', 'bada@mail.example', 'bada_frames'], body: 'Gothic A1' },
};
const deck = (x, ps, seed) => [
  { type: 'cover', seed, sub: x.sub, t1: x.t1, t2: x.t2 },
  { type: 'contents', seed, page: '1 / 5', photo: ps[0].src, items: x.toc, credit: cred([ps[0]]) },
  { type: 'profile', seed, page: '2 / 5', photo: ps[1].src, since: x.since, sections: x.prof.map((q) => ({ k: q[0], list: q[1] })), credit: cred([ps[1]]) },
  { type: 'skills', seed, page: '3 / 5', left: '보유 기술', right: '강점', skills: x.skills.map((q) => ({ icon: q[0], k: q[1], n: q[2] })), text: x.skillText, pies: x.pies.map((q) => ({ k: q[0], v: q[1] })) },
  { type: 'project', seed, page: '4 / 5', name: x.proj[0], text: x.proj[1], rows: x.proj[2], photos: [ps[2].src, ps[3].src], credit: cred(ps.slice(2, 4)) },
  { type: 'intro3', seed, page: '5 / 5', sub: '자기소개', items: x.intro.map((q) => ({ k: q[0], text: q[1] })) },
  { type: 'thanks', seed, sub: '봐 주셔서 고맙습니다' },
];
const D = {
  dev: deck({ sub: '작은 가게의 웹을 만드는 개발자', t1: 'WEB', t2: 'PORTFOLIO', toc: ['이력', '기술과 강점', '만든 것', '자기소개'], since: '2024.03 ~',
    prof: [['학력', ['2023.02 가상대학교 컴퓨터공학과 졸업']], ['경력', ['2024.03~2025.12 동네웹 스튜디오 개발', '2026.01~지금 혼자 일하는 웹 개발자']], ['자격', ['정보처리기사 (2023.11)', '웹 접근성 교육 수료 (2025.06)']]],
    skills: [['box', '화면 만들기', 4], ['chart', '데이터 정리', 4], ['bulb', '접근성', 3], ['people', '함께 일하기', 5]], skillText: '작은 가게 누리집 20곳을 만들었습니다. 페이지가 뜨는 시간을 절반으로 줄인 일이 가장 자랑스럽습니다. (숫자는 예시)',
    pies: [['꼼꼼함', 80], ['속도', 65], ['설명', 75], ['끈기', 90]],
    proj: ['동네 빵집 주문 페이지', '전화로만 받던 빵 예약을 웹으로 옮겼습니다. 주문 화면을 세 단계로 줄여, 처음 쓰는 손님도 1분 안에 예약할 수 있게 했습니다.', [['가게', '가상 빵집 “밀과 결”'], ['기간', '2026.03 ~ 2026.05'], ['사용 기술', '화면 · 예약 · 알림']]],
    intro: [['작게 시작하기', '큰 기능보다 오늘 쓸 수 있는 작은 화면부터 만듭니다. 쓰는 사람이 바로 고칠 점을 말해 줍니다.'], ['쉽게 설명하기', '가게 주인이 이해하는 말로 설명합니다. 어려운 말은 한 번 풀어서 씁니다.'], ['오래 돌보기', '만든 뒤에도 한 달에 한 번 들러 고장 난 곳이 없는지 봅니다.']] }, [pic('pt-desk', '01'), pic('pt-desk', '05'), pic('pt-desk', '02'), pic('pt-desk', '04')], 3),
  clay: deck({ sub: '매일 쓰는 그릇을 빚는 도예 작가', t1: 'CLAY', t2: 'PORTFOLIO', toc: ['이력', '손기술', '작업', '자기소개'], since: '2021.05 ~',
    prof: [['학력', ['2020.02 가상대학교 도예과 졸업']], ['경력', ['2021.05~2023.12 흙빛 공방 조수', '2024.01~지금 개인 공방 운영']], ['전시', ['작은 그릇 전 (2025.04)', '동네 공예 장터 (2026.10)']]],
    skills: [['heart', '물레 빚기', 5], ['star', '유약', 4], ['clock', '가마 굽기', 4], ['people', '수업', 3]], skillText: '한 해 1,200점의 그릇을 빚고 굽습니다. 같은 모양을 100개까지 맞춰 굽는 손이 가장 큰 자랑입니다. (숫자는 예시)',
    pies: [['손 감각', 90], ['꾸준함', 85], ['색 감각', 70], ['가르치기', 60]],
    proj: ['식당 밥그릇 100개', '동네 식당의 밥그릇을 같은 크기 · 같은 색으로 100개 빚었습니다. 손에 쥐기 쉽게 굽을 조금 높였습니다.', [['식당', '가상 식당 “한상”'], ['기간', '2026.05 ~ 2026.07'], ['재료', '산흙 · 회색 유약']]],
    intro: [['손으로 쓰는 그릇', '보기 좋은 그릇보다 매일 손에 쥐는 그릇을 먼저 생각합니다.'], ['같은 모양 여러 개', '식당이 쓸 수 있도록 크기와 색을 맞춰 여러 개를 굽습니다.'], ['배우는 자리', '한 달에 두 번 물레 수업을 열어 이웃과 흙을 만집니다.']] }, [pic('pt-pottery', '04'), pic('pt-pottery', '02'), pic('pt-pottery', '03'), pic('pt-pottery', '07')], 7),
  photo: deck({ sub: '바다와 길을 찍는 풍경 사진가', t1: 'PHOTO', t2: 'PORTFOLIO', toc: ['이력', '사진 기술', '작업', '자기소개'], since: '2019.06 ~',
    prof: [['학력', ['2018.02 가상예술대학 사진과 졸업']], ['경력', ['2019.06~2022.12 지역 신문 사진 기자', '2023.01~지금 풍경 사진가']], ['전시', ['바닷길 전 (2024.08)', '아침 바다 전 (2026.03)']]],
    skills: [['star', '빛 읽기', 5], ['box', '현상 · 보정', 4], ['flag', '장소 찾기', 4], ['bulb', '이야기 짜기', 3]], skillText: '한 장소를 열 번 넘게 찾아가 같은 자리에서 다른 빛을 기다립니다. 한 해 사진집 두 권을 냅니다. (숫자는 예시)',
    pies: [['기다림', 95], ['빛 읽기', 85], ['편집', 70], ['기록', 75]],
    proj: ['사진집 “아침 바다”', '이른 아침 바닷가로 가는 길과 바닷가의 하루를 모았습니다. 같은 자리를 계절마다 찾아가 네 번 찍었습니다.', [['출판', '가상 출판사 “여름책”'], ['기간', '2025.03 ~ 2026.02'], ['사진', '흑백 48장']]],
    intro: [['기다리는 사진', '좋은 빛이 올 때까지 같은 자리에서 기다립니다.'], ['다시 찾는 장소', '한 장소를 계절마다 다시 찾아가 같은 자리에서 찍습니다.'], ['멀리서 담기', '바닷가의 사람들은 얼굴이 보이지 않게 멀리서 담습니다.']] }, [pic('pt-sea', '02'), pic('pt-run', '03'), pic('pt-track', '01'), pic('pt-sea', '06')], 11),
};
const only = process.argv[2];
for (const [n, pages] of Object.entries(D)) {
  if (only && only !== n) continue;
  const r = await renderWith((p) => pageHtml(T[n], p), pages, `/home/claude/canag/workspace/pt/c16/${n}`);
  console.log(n, r.length, '넘침', r.filter((x) => x.over).map((x) => x.png.split('/').pop() + ':' + x.over).join(' ') || '없음');
}
