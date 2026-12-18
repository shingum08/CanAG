// 레이어 문서 → 템플릿 카드(엔진이 쓰는 구조 + 글 자리 이름표). 글 자리는 원래 글로 찾는다(12/19).
//   node scripts/engine/tag.mjs   → data/layers/designs/*.json(문서) + data/engine/templates.json(카드)
import fs from 'node:fs'; import path from 'node:path';
import { portable } from '../../src/layer/doc.mjs';
const ROOT = path.resolve(import.meta.dirname, '../..');
const norm = (s) => String(s).replace(/\s+/g, ' ').trim();
// 원래 글 → 자리 이름. 목록 자리는 이름.번호.칸
const SETS = [
  { id: 'swing-poster', kind: 'poster', doc: 'workspace/swing/layer/poster.json', fits: ['swing'], energy: 'dynamic', motifs: ['sunburst', 'footprints', 'stars'], made: '12/19 스윙 시험(손으로 짠 첫 판)',
    slots: { kicker: 'SWING & STEP PRESENTS', script: 'Saturday', title_en: 'SWING', title_en2: 'SOCIAL', title: '토요 스윙 파티', lineup: 'LIVE · 블루 문 빅밴드 7인조', date: '1.23 SAT', time: '7PM', place: '망원 스윙홀 B1', note: '입장 15,000원 · 입문자 환영 · 6:30 무료 맛보기 강습' } },
  { id: 'swing-leaflet', kind: 'leaflet', doc: 'workspace/swing/layer/leaflet.json', fits: ['swing'], energy: 'calm-grid', motifs: ['polka', 'footprints'], made: '12/19 스윙 시험',
    slots: { kicker: 'SWING & STEP · 입문반', title: '스윙댄스, 처음부터 4주', sub: '파트너 없이, 혼자 신청해도 괜찮아요', section: '4-WEEK CURRICULUM', side: 'CLASS INFO',
      'items.0.no': '01', 'items.0.title': '기본 리듬 익히기', 'items.0.text': '6카운트를 몸으로 세고, 록 스텝으로 체중을 뒤로 옮기는 연습부터.',
      'items.1.no': '02', 'items.1.title': '트리플 스텝과 첫 턴', 'items.1.text': '3&4 · 5&6, 발을 세 번씩. 손을 잡고 첫 언더암 턴까지.',
      'items.2.no': '03', 'items.2.title': '8카운트 스윙아웃', 'items.2.text': '린디합의 꽃. 둘이 원을 그리며 나갔다 들어오는 기본 동작.',
      'items.3.no': '04', 'items.3.title': '소셜 데뷔', 'items.3.text': '마지막 주는 실제 소셜에서. 강사와 선배들이 먼저 신청해요.',
      'info.0.k': '일정', 'info.0.v': '2. 6 ~ 2. 27', 'info.0.s': '2027 · 매주 토요일', 'info.1.k': '시간', 'info.1.v': '오후 4 ~ 6시', 'info.1.s': '2시간 × 4회',
      'info.2.k': '장소', 'info.2.v': '망원 스윙홀', 'info.2.s': '지하 1층', 'info.3.k': '수강료', 'info.3.v': '120,000원', 'info.3.s': '4주 · 혼자 신청 가능',
      'info.4.k': '준비물', 'info.4.v': '매끈한 운동화', 'info.4.s': '편한 옷 · 물', foot_label: '첫 수업', foot_date: '2027. 2. 6 SAT 4PM', contact: '신청 · 문의 swingnstep.example' } },
  { id: 'swing-cardnews', kind: 'cardnews', doc: 'workspace/swing/layer/cardnews.json', fits: ['swing'], energy: 'bold-centered', motifs: ['record', 'polka'], keep: ['#141418', '#2f2f35', '#0f1a1a'], /* 레코드판은 검정(사물 고유색: 배색을 바꿔도 그대로) */ made: '12/19 스윙 시험',
    slots: { kicker: 'SWING & STEP', title: '스윙댄스,', title2: '처음이라면 딱 3가지만', sub: '혼자 와도 괜찮고, 박자를 몰라도 되고, 운동화면 충분해요.', label_top: 'SIDE A', big: '3', label: '입문 가이드', page: '1 / 4 넘겨 보세요 →' } },
];
const cards = [];
for (const S of SETS) {
  const doc = portable(JSON.parse(fs.readFileSync(path.join(ROOT, S.doc))));
  const byText = new Map(); for (const l of doc.layers) if (l.type === 'text') byText.set(norm(l.text), [...(byText.get(norm(l.text)) || []), l.id]);
  const slots = {}; const miss = [];
  for (const [k, t] of Object.entries(S.slots)) { const ids = byText.get(norm(t)); if (ids) slots[k] = ids.shift(); else miss.push(k); }
  const f = `data/layers/designs/${S.id}.json`; fs.writeFileSync(path.join(ROOT, f), JSON.stringify(doc));
  cards.push({ id: S.id, kind: S.kind, size: doc.canvas, doc: f, fits: S.fits, energy: S.energy, motifs: S.motifs, made: S.made, slots, ...(S.keep ? { keep: S.keep } : {}) });
  console.log(S.id, 'slots', Object.keys(slots).length, 'missing', miss);
}
// PPT: 창고 PT 쪽 구조는 코드(ptkit)가 내용 칸을 받아 그린다 → 쪽 종류만 적는다
cards.push({ id: 'pt-kit', kind: 'ppt', size: { w: 1920, h: 1080 }, engine: 'ptkit', fits: ['*'], pageTypes: 'scripts/pt/ptkit.mjs PAGE_TYPES', made: 'PT 콘셉트 c01에서 배운 쪽 구조' });
fs.mkdirSync(path.join(ROOT, 'data/engine'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'data/engine/templates.json'), JSON.stringify({ _설명: '엔진이 고르는 구조(템플릿 카드). fits = 어울리는 분위기 카테고리(styles.json id), "*"는 모두. slots = 글 자리 이름 → 레이어 id.', cards }, null, 1));
