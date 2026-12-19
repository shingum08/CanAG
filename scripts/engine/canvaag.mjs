// CanvaAG 엔진 v0 (12/19) — Claude 없이: 의뢰 글 + 내용(카피) → 시안 여러 장.
// 운영자 방향(12/19): 시험은 CanvaAG로, Claude가 없어도 같은 결과물이 나와야 한다. 모델 호출 0.
//   node scripts/engine/canvaag.mjs --content data/engine/briefs/swing-1219.json --kind all --n 3
//   (--brief 로 의뢰 글을 바꿀 수 있다. 없으면 content 파일의 brief)
// 하는 일
//   1) 판단: 의뢰 글 → 분위기 카테고리(구체적인 낱말이 이김) → 분위기 카드 n장(src/mood.mjs)
//   2) 구조: 형식(kind)에 맞고 카테고리에 어울리는 템플릿 카드(data/engine/templates.json). 어울리는 구조가 없으면 만들지 않고 '없음'을 기록 — 아무 틀에 색만 바꾸지 않는다(색칠놀이 금지)
//   3) 채우기: 글 자리(slots)에 내용 · 넘치면 상자 안으로 줄이기, 배색은 첫 장 = 템플릿 원래 색, 다음 장들 = 분위기 카드 색(밝기 관계 유지)
//   4) 그리기 + 기록: workspace/engine/<run>/<kind>-vN.png · .json, 실행 기록 data/engine/runs.jsonl(나중 모델의 학습 자료)
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright-core';
import { renderDoc, fromHtmlFile, portable } from '../../src/layer/doc.mjs';
import { recolor, imageShare, toLab, fromLab } from '../../src/layer/recolor.mjs';
import { pickMoods, categoriesForBrief } from '../../src/mood.mjs';
import { pageHtml, FONTS } from '../pt/ptkit.mjs';
const ROOT = path.resolve(import.meta.dirname, '../..');
const arg = (k, d) => (process.argv.includes('--' + k) ? process.argv[process.argv.indexOf('--' + k) + 1] : d);
const content = JSON.parse(fs.readFileSync(path.resolve(ROOT, arg('content', 'data/engine/briefs/swing-1219.json'))));
const brief = arg('brief', content.brief); const N = +arg('n', 3);
const kinds = arg('kind', 'all') === 'all' ? ['poster', 'leaflet', 'cardnews', 'ppt'] : arg('kind').split(',');
const run = arg('run', new Date().toISOString().slice(0, 16).replace(/[-:T]/g, ''));
const OUT = path.join(ROOT, 'workspace/engine', run); fs.mkdirSync(OUT, { recursive: true });
const T = [...JSON.parse(fs.readFileSync(path.join(ROOT, 'data/engine/templates.json'))).cards,
  ...(fs.existsSync(path.join(ROOT, 'data/engine/cards-lettering.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'data/engine/cards-lettering.json'))).cards : [])];
// 주제 맞추기: data/remix/topics100.txt 주제 이름 · 낱말이 의뢰 글에 있으면 그 주제(템플릿 카드의 fitsTopics와 비교)
const TOPICS = fs.readFileSync(path.join(ROOT, 'data/remix/topics100.txt'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('|')).map((c) => ({ name: c[1], words: [c[1], ...c[1].split(/[·\s]/), ...(c[8] || '').split(',')].map((w) => w.trim()).filter((w) => w.length >= 2) }));
// 디자인 원칙(12/11): 정적인 주제(카페 · 책 · 전시)는 여백 있는 조용한 틀, 록 · 힙합 · 러닝 · 바다는 꽉 차고 동적인 틀.
// 주제가 직접 맞는 틀이 모자라면 같은 성격(정적/동적)의 행사 틀까지 넓힌다(12/19: 카페 오픈 후보 3개뿐)
const STATIC = ['카페', '베이커리', '책 리뷰', '북토크 초대', '북페어', '전시', '전시 오프닝', '감사 모임', '결혼', '약혼식', 'ASMR·힐링', '식물 생활', '향수·캔들', '꽃집', '클래스 초대', '시음회', '개업', '집들이', '명언', '홈 인테리어', '문구·다이어리', '취미 공방'];
const DYNAMIC = ['공연', '음악', '스포츠', '스포츠 대회', '파티', '축제', '게임', '할인 행사', '패션 세일', '운동', '라이브 예고', '무용 공연', '여행', '캠핑 아웃도어', '자동차 라이프', '영화'];
const SYN = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/engine/synonyms.json')));
const topicsFor = (b) => [...new Set([...TOPICS.filter((t) => t.words.some((w) => b.includes(w))).map((t) => t.name), ...Object.entries(SYN).filter(([w]) => !w.startsWith('_') && b.includes(w)).flatMap(([, ts]) => ts)])];

const cats = categoriesForBrief(brief); const cat = cats[0] || 'classic'; const topics = topicsFor(brief);
const log = (o) => fs.appendFileSync(path.join(ROOT, 'data/engine/runs.jsonl'), JSON.stringify({ at: new Date().toISOString(), run, brief, ...o }) + '\n');
console.log('의뢰:', brief, '→ 분위기 카테고리', cats.length ? cats.join(', ') : '(맞는 낱말 없음 → classic)', '· 주제', topics.join(', ') || '-');
// 내용 → 글자 템플릿용 주제 묶음(remix.assign 형식)
function topicOf(v) {
  const ko = { t: String(v.title || '').replace(/\n/g, ' '), s: v.sub || '', i: v.info || [[v.date, v.time].filter(Boolean).join(' '), v.place, v.note, v.lineup].filter(Boolean), k: v.keywords || String(v.title || '').split(/\s+/).filter(Boolean) };
  const en = { t: v.title_en || ko.t, s: v.sub_en || ko.s, i: v.info_en || ko.i, k: v.keywords_en || (v.title_en ? v.title_en.split(/\s+/) : ko.k) };
  return { t_ko: ko.t, s_ko: ko.s, i_ko: ko.i, k_ko: ko.k, t_en: en.t, s_en: en.s, i_en: en.i, k_en: en.k };
}
const seeded = (str) => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) / 4294967296); };

// 글 자리 채우기: 줄바꿈(\n)은 글 조각으로, 첫 조각 모양을 이어 쓴다. 바꾼 글은 상자에 맞춰 줄인다(fit)
function fill(doc, slots, values) {
  const flat = {}; const walk = (o, p = '') => { for (const [k, v] of Object.entries(o)) if (v && typeof v === 'object') walk(v, p + k + '.'); else flat[p + k] = v; }; walk(values);
  const used = [];
  for (const [k, v] of Object.entries(flat)) {
    const id = slots[k]; if (!id) continue; const l = doc.layers.find((x) => x.id === id); if (!l) continue;
    const st = (l.runs.find((r) => r.style) || {}).style; const last = (l.runs.filter((r) => r.text !== '\n').at(-1) || {}).style;
    const parts = String(v).split('\n'); l.runs = parts.flatMap((t, i) => [...(i ? [{ text: '\n' }] : []), { text: t, ...((i ? last : st) ? { style: i ? last : st } : {}) }]);
    if (l.text !== String(v).replace(/\n/g, '')) l.fit = true; l.text = String(v); used.push(k);
  }
  return used;
}
// 분위기 카드 → PT 테마
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const hx = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => hx(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));
const lumi = (h) => { const v = rgb(h).map((c) => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
const cr = (a, b) => { const x = lumi(a), y = lumi(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
function ptTheme(m) {
  const P = m.palette, dark = P.tone === 'dark';
  // 강조색은 바탕과도, 그 위에 얹는 흰 글자와도 대비 3 이상(12/19: 흰 원 위 흰 글자 사고)
  const warm = [P.accent, P.support, P.third, P.ink].find((c) => c && cr(c, P.bg) >= 3 && cr(c, '#ffffff') >= 3) || (lumi(P.bg) > .4 ? '#1b1b1b' : P.accent);
  const cool = [P.support, P.third, P.accent].find((c) => c && c !== warm && cr(c, '#ffffff') >= 3) || mix(P.ink, P.bg, .3);
  const font = (f, d) => (FONTS[f] ? f : d);
  return { mode: dark ? 'dark' : 'light', motif: 'corner', bg: P.bg, bgCss: `linear-gradient(135deg,${mix(P.bg, '#ffffff', dark ? .04 : .25)},${mix(P.bg, P.ink, .06)})`, bg2: mix(P.bg, P.ink, .07),
    panel: dark ? mix(P.bg, '#ffffff', .07) : mix(P.bg, '#ffffff', .65), line: mix(P.bg, P.ink, .2), text: P.ink, sub: mix(P.ink, P.bg, .4), warm, cool,
    head: font(m.fonts.korean.family, 'Black Han Sans'), body: 'Noto Sans KR', latin: font(m.fonts.display.family, 'Limelight'), latinWeight: 400 };
}

const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome' });
const moods = pickMoods({ brief, n: N * 4, seed: brief, chosenOnly: false }); // 검수에서 떨어지면 다음 카드로
// 검수: 글을 숨긴 그림과 비교해 글마다 대비를 잰다(scripts/engine/qa.py). 3 미만이 하나라도 있으면 탈락
async function qa(doc, f) {
  fs.writeFileSync(f + '.qa.json', JSON.stringify(doc)); await renderDoc(b, doc, f + '-bg.png', undefined, { hideText: true });
  const r = JSON.parse(execFileSync('python3', [path.join(ROOT, 'scripts/engine/qa.py'), f + '.qa.json', f + '.png', f + '-bg.png']).toString());
  fs.rmSync(f + '.qa.json'); fs.rmSync(f + '-bg.png'); fs.rmSync(f + '-bg.html', { force: true }); return r;
}
const report = [];
for (const kind of kinds) {
  const values0 = content[kind] || {};
  const rnd = seeded(brief + kind);
  const energy = topics.some((x) => DYNAMIC.includes(x)) ? DYNAMIC : topics.some((x) => STATIC.includes(x)) ? STATIC : null;
  // 시대가 가까운 카테고리(스윙 ≈ 클래식 · 빈티지). 틀의 꾸밈(styles)이 의뢰 분위기와 다르면 주제 1개만큼 뒤로, 같으면 앞으로
  const NEAR = { swing: ['classic'], classic: ['swing'], hiphop: ['graffiti'], graffiti: ['hiphop'], neon: ['cyberpunk', 'vapor'], cyberpunk: ['neon'], vapor: ['neon', 'y2k'], y2k: ['vapor'] };
  const styleAdj = (t) => !t.styles || !t.styles.length ? 0 : t.styles.some((x) => x === cat || (NEAR[cat] || []).includes(x)) ? 4 : -6;
  // 주제 사진 재료(data/comfy/topic-photos.json → workspace/comfy/topic/<id>.png). 의뢰 주제 중 사진이 있는 첫 주제의 주인공 · 장면 컷
  const TP = fs.existsSync(path.join(ROOT, 'data/comfy/topic-photos.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'data/comfy/topic-photos.json'))).items : [];
  const TPQA = fs.existsSync(path.join(ROOT, 'data/comfy/topic-photos-qa.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'data/comfy/topic-photos-qa.json'))) : {};
  const have = (it) => TPQA[it.id]?.ok && fs.existsSync(path.join(ROOT, 'workspace/comfy/topic', it.id + '.png')); // 가짜 글씨 걸린 사진은 안 씀
  const photoTopic = topics.find((x) => TP.some((it) => it.topic === x && it.shot === 'hero' && have(it)));
  const photos = photoTopic ? ['hero', 'scene'].map((sh) => TP.find((it) => it.topic === photoTopic && it.shot === sh)).filter((it) => it && have(it)).map((it) => 'workspace/comfy/topic/' + it.id + '.png') : [];
  const photoScore = (t) => !t.photo ? null : !photos.length ? 0 : Math.max(0.5, 3 + t.fitsTopics.filter((x) => topics.includes(x)).length * 5 + styleAdj(t));
  // 대표님 등급(data/engine/likes.jsonl, 고르기 화면): 틀마다 더하고 뺀다. 같은 분위기 카테고리의 등급은 두 배로 친다
  const LK = fs.existsSync(path.join(ROOT, 'data/engine/likes.jsonl')) ? fs.readFileSync(path.join(ROOT, 'data/engine/likes.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
  const GW = { '바로 사용': 3, '나쁘지 않음': 1, '다듬기': 0, '별로': -5 };
  const likeAdj = (t) => LK.filter((r) => r.template === t.id).reduce((a, r) => a + (GW[r.grade] || 0) * (r.cat === cat ? 2 : 1), 0);
  const fitScore = (t) => { const b = fitScore0(t); return b > 0 ? Math.max(0.5, b + likeAdj(t)) : b; };
  const fitScore0 = (t) => photoScore(t) ?? ((t.fits && (t.fits.includes(cat) ? 100 : t.fits.includes('*') ? 1 : 0)) || (t.fitsTopics ? Math.max(0.5, t.fitsTopics.filter((x) => topics.includes(x)).length * 5 + (energy && t.fitsTopics.some((x) => energy.includes(x)) && !t.fitsTopics.some((x) => (energy === STATIC ? DYNAMIC : STATIC).includes(x)) ? 1 : 0) + styleAdj(t)) * (t.fitsTopics.some((x) => topics.includes(x)) || (energy && t.fitsTopics.some((x) => energy.includes(x))) ? 1 : 0) : 0));
  // 행사 정보(날짜 · 장소)가 있으면 행사 포스터 용도(event)이고 정보 자리가 2개 이상인 틀만
  const isEvent = !!(values0.date || values0.place); const needInfo = [values0.date, values0.place].filter(Boolean).length;
  const cand = T.filter((t) => t.kind === kind && fitScore(t) > 0 && !(t.lang === 'en' && !values0.title_en) && !t.fixedText && (!t.use || !isEvent || t.use === 'event') && (!t.infoSlots || t.infoSlots >= needInfo))
    .map((t) => ({ t, s: fitScore(t) + rnd() })).sort((a, b) => b.s - a.s).map((x) => x.t)
    .filter((t, i, a) => !t.tpl || a.findIndex((u) => u.tpl && u.tpl.replace(/(ko|en|v|a|b)$/, '') === t.tpl.replace(/(ko|en|v|a|b)$/, '')) === i); // 같은 틀의 한글 · 영문 · 변형판은 하나만
  if (!cand.length) { console.log(kind, '→ 어울리는 구조 없음(만들지 않음)'); log({ kind, cat, status: 'no-template' }); report.push({ kind, status: 'no-template' }); continue; }
  const values = content[kind];
  if (!values) { console.log(kind, '→ 내용(카피) 없음(만들지 않음)'); log({ kind, cat, status: 'no-content' }); report.push({ kind, status: 'no-content' }); continue; }
  // 후보 순서대로 장마다 다른 구조(같은 틀 색만 바꾼 장은 구조 후보가 모자랄 때만). 분위기 카테고리용으로 만든 틀이 먼저(fitScore 100)
  const list = cand.slice(0, N * 3); const made = [];
  // ① 글자 템플릿은 파이썬으로 한꺼번에
  const lt = list.filter((t) => t.engine === 'py-lettering');
  const ltRes = new Map();
  if (lt.length) {
    const jobs = lt.map((t, i) => ({ tpl: t.tpl, card: t.id, photos: t.photo ? photos : undefined, topic: topicOf(values), must: [[values.date, values.time].filter(Boolean).join(' '), values.place].filter(Boolean),
      palette: i % 2 === 0 ? null : ['bg', 'ink', 'accent', 'support', 'third'].map((k) => moods[i % moods.length].palette[k]).filter(Boolean), mood: i % 2 === 0 ? 'template' : moods[i % moods.length].id, seed: i + 1, out: path.join(OUT, `${kind}-c-${t.tpl}.png`) }));
    fs.writeFileSync(path.join(OUT, kind + '-jobs.json'), JSON.stringify({ jobs }));
    const res = execFileSync('python3', [path.join(ROOT, 'scripts/engine/lettering_render.py'), path.join(OUT, kind + '-jobs.json')], { maxBuffer: 1 << 26 }).toString().trim().split('\n').filter((l) => l.startsWith('{')).map((l) => JSON.parse(l));
    res.forEach((r, i) => {
      const j = jobs[i]; const missing = j.must.filter((m) => !(r.placed || []).some((p) => String(p).includes(m.split(' ')[0])));
      if (missing.length && !r.error) r.error = '정보 빠짐: ' + missing.join(', ');
      // 글자 먹힘(12/20): 제목 글자 속살의 가장 나쁜 10% 대비. 등급 16건으로 맞춤 — '별로 · 글자가 먹힘'은 모두 2.2 이하, 좋은 판은 4.9 이상
      const eaten = r.legibP10 != null && r.legibP10 < 3;
      const ok = !r.error && (r.titleContrast == null || r.titleContrast >= 2.5) && !eaten;
      ltRes.set(j.card, { ok, png: r.out, palette: j.mood, qaMin: r.legibP10 ?? r.titleContrast, why: r.error || (ok ? '' : eaten ? '글자 먹힘 ' + r.legibP10 : '제목 대비 ' + r.titleContrast) });
    });
  }
  // ② 레이어 문서 틀 · PT: 첫 장은 틀 원래 색(PT는 분위기 카드), 검수 · 고치기 포함
  let mi = 0;
  async function makeLayer(tpl, useMood, tag) {
    const f = path.join(OUT, `${kind}-c-${tpl.id}${tag}`); let doc, palette = 'template', check, tries = 0;
    while (true) {
      tries++;
      const mood = tpl.engine === 'ptkit' || useMood ? moods[mi++ % moods.length] : null; palette = mood ? mood.id : 'template';
      if (tpl.engine === 'ptkit') {
        fs.writeFileSync(f + '-src.html', pageHtml(ptTheme(mood), values));
        doc = await fromHtmlFile(b, f + '-src.html', { width: 1920, height: 1080 }, { kind: 'engine', template: `pt:${values.type}`, mood: mood.id });
      } else {
        doc = JSON.parse(fs.readFileSync(path.join(ROOT, tpl.doc)));
        const used = fill(doc, tpl.slots, values);
        if (mood) {
          const keepK = Object.entries(doc.tokens.color).filter(([, h]) => (tpl.keep || []).includes(h)).map(([k]) => k);
          const rc = recolor(Object.fromEntries(Object.entries(doc.tokens.color).filter(([k]) => !keepK.includes(k))), mood.palette, { allowFlip: imageShare(doc) < 0.25 }).color;
          doc.tokens.color = { ...doc.tokens.color, ...rc };
        }
        doc.source = { kind: 'engine', template: tpl.id, mood: palette, filled: used };
      }
      await renderDoc(b, doc, f + '.png'); check = await qa(doc, f);
      for (let k = 0; k < 5 && check.fails.length; k++) {
        for (const [id, , , bg] of check.fails) {
          const l = doc.layers.find((x) => x.id === id); const tok = String(l?.style?.color || '').match(/--(c\d+)/)?.[1]; if (!tok) continue;
          const lab = toLab(doc.tokens.color[tok]); const bgL = toLab('#' + bg.map((v) => v.toString(16).padStart(2, '0')).join(''))[0];
          lab[0] = Math.max(0, Math.min(100, lab[0] + (lab[0] >= bgL ? 7 : -7))); doc.tokens.color[tok] = fromLab(lab);
        }
        await renderDoc(b, doc, f + '.png'); check = await qa(doc, f);
      }
      if (!check.fails.length || !mood || tries >= 6) break;
      log({ kind, cat, template: tpl.id, palette, status: 'qa-fail', qa: check });
    }
    fs.writeFileSync(f + '.json', JSON.stringify(portable(doc)));
    return { ok: !check.fails.length, png: f + '.png', palette, qaMin: check.min, why: check.fails.length ? '대비 ' + check.fails.map((x) => x[2]).join(',') : '' };
  }
  for (const t of list) {
    if (made.length >= N) break;
    const r = t.engine === 'py-lettering' ? ltRes.get(t.id) : await makeLayer(t, false, '');
    log({ kind, cat, topics, template: t.id, palette: r.palette, out: path.relative(ROOT, r.png), status: r.ok ? 'made' : 'qa-fail', why: r.why, qaMin: r.qaMin });
    if (r.ok) made.push({ t, ...r }); else console.log(kind, t.id, '탈락', r.why);
  }
  // 구조 후보가 모자라면 레이어 틀에 분위기 카드 색을 입힌 장으로 채운다
  const base = list.find((t) => t.engine !== 'py-lettering');
  for (let k = 1; made.length < N && base && k <= N; k++) { const r = await makeLayer(base, true, '-m' + k); log({ kind, cat, template: base.id, palette: r.palette, status: r.ok ? 'made' : 'qa-fail' }); if (r.ok) made.push({ t: base, ...r }); }
  made.forEach((m, i) => { const f = path.join(OUT, `${kind}-v${i + 1}.png`); fs.copyFileSync(m.png, f); report.push({ kind, variant: i + 1, template: m.t.id, palette: m.palette, png: path.relative(ROOT, f), qaMin: m.qaMin }); console.log(kind, 'v' + (i + 1), m.t.id, m.palette, '최저 대비', m.qaMin); });
}
await b.close();
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify({ brief, cats, report }, null, 1));
