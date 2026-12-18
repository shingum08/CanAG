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
const T = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/engine/templates.json'))).cards;

const cats = categoriesForBrief(brief); const cat = cats[0] || 'classic';
const log = (o) => fs.appendFileSync(path.join(ROOT, 'data/engine/runs.jsonl'), JSON.stringify({ at: new Date().toISOString(), run, brief, ...o }) + '\n');
console.log('의뢰:', brief, '→ 분위기 카테고리', cats.length ? cats.join(', ') : '(맞는 낱말 없음 → classic)');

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
  const cand = T.filter((t) => t.kind === kind && (t.fits.includes('*') || t.fits.includes(cat)));
  if (!cand.length) { console.log(kind, '→ 어울리는 구조 없음(만들지 않음)'); log({ kind, cat, status: 'no-template' }); report.push({ kind, status: 'no-template' }); continue; }
  const tpl = cand[0]; const values = content[kind];
  if (!values) { console.log(kind, '→ 내용(카피) 없음(만들지 않음)'); log({ kind, cat, status: 'no-content' }); report.push({ kind, status: 'no-content' }); continue; }
  let mi = 0;
  for (let v = 0; v < N; v++) {
    const f = path.join(OUT, `${kind}-v${v + 1}`); let doc, palette = 'template', check, tries = 0;
    while (true) {
      tries++;
      const mood = tpl.engine === 'ptkit' || v > 0 ? moods[mi++ % moods.length] : null; palette = mood ? mood.id : 'template';
      if (tpl.engine === 'ptkit') { // PT: 쪽 종류 + 내용 → HTML → 레이어 문서
        fs.writeFileSync(f + '-src.html', pageHtml(ptTheme(mood), values));
        doc = await fromHtmlFile(b, f + '-src.html', { width: 1920, height: 1080 }, { kind: 'engine', template: `pt:${values.type}`, mood: mood.id });
      } else {
        doc = JSON.parse(fs.readFileSync(path.join(ROOT, tpl.doc)));
        const used = fill(doc, tpl.slots, values);
        if (mood) { // 사물 고유색(keep)은 그대로 두고 나머지 토큰만 새 배색으로
          const keepK = Object.entries(doc.tokens.color).filter(([, h]) => (tpl.keep || []).includes(h)).map(([k]) => k);
          const rc = recolor(Object.fromEntries(Object.entries(doc.tokens.color).filter(([k]) => !keepK.includes(k))), mood.palette, { allowFlip: imageShare(doc) < 0.25 }).color;
          doc.tokens.color = { ...doc.tokens.color, ...rc };
        }
        doc.source = { kind: 'engine', template: tpl.id, mood: palette, filled: used };
      }
      await renderDoc(b, doc, f + '.png'); check = await qa(doc, f);
      // 고치기: 대비가 모자란 글은 그 글 색 토큰의 밝기만 바탕 반대쪽으로 조금씩(최대 5번) — 색감은 그대로
      for (let k = 0; k < 5 && check.fails.length; k++) {
        for (const [id, , , bg] of check.fails) {
          const l = doc.layers.find((x) => x.id === id); const tok = String(l?.style?.color || '').match(/--(c\d+)/)?.[1]; if (!tok) continue;
          const lab = toLab(doc.tokens.color[tok]); const bgL = toLab('#' + bg.map((v) => v.toString(16).padStart(2, '0')).join(''))[0];
          lab[0] = Math.max(0, Math.min(100, lab[0] + (lab[0] >= bgL ? 7 : -7))); doc.tokens.color[tok] = fromLab(lab);
        }
        await renderDoc(b, doc, f + '.png'); check = await qa(doc, f);
      }
      if (!check.fails.length || !mood || tries >= 6) break;
      console.log(kind, 'v' + (v + 1), palette, '검수 탈락(대비)', check.fails.slice(0, 2).map((x) => x[1] + ' ' + x[2]).join(', '), '→ 다음 배색');
      log({ kind, cat, template: tpl.id, variant: v + 1, palette, status: 'qa-fail', qa: check });
    }
    fs.writeFileSync(f + '.json', JSON.stringify(portable(doc)));
    log({ kind, cat, template: tpl.id, variant: v + 1, palette, out: path.relative(ROOT, f + '.png'), status: check.fails.length ? 'made-with-warnings' : 'made', qa: { min: check.min, fails: check.fails.length } });
    report.push({ kind, variant: v + 1, template: tpl.id, palette, png: path.relative(ROOT, f + '.png'), qaMin: check.min, qaFails: check.fails });
    console.log(kind, 'v' + (v + 1), tpl.id, palette, '최저 대비', check.min, check.fails.length ? '경고 ' + check.fails.length : '통과');
  }
}
await b.close();
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify({ brief, cats, report }, null, 1));
