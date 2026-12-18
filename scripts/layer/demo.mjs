// 레이어 문서 고치기 시험(12/19): ① 그대로 ② 분위기 카드 배색으로 토큰만 바꾸기 ③ 제목 글 바꾸기
//   node scripts/layer/demo.mjs <doc.json> <의뢰 글> <새 제목> <out-prefix>
import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright-core';
import { renderDoc } from '../../src/layer/doc.mjs';
import { pickMoods } from '../../src/mood.mjs';
import { recolor, imageShare } from '../../src/layer/recolor.mjs';
const [file, brief, title, out] = process.argv.slice(2);
const doc = JSON.parse(fs.readFileSync(file));
const lum = (h) => { const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
// 배색 바꾸기: src/layer/recolor.mjs(밝기는 지키고 색감만 새 배색에서)
const mood = pickMoods({ brief, n: 1, seed: brief, chosenOnly: false })[0];
const { color } = recolor(doc.tokens.color, mood.palette, { allowFlip: imageShare(doc) < 0.25 });
// 제목 바꾸기: 글자가 가장 큰 글 레이어
const big = doc.layers.filter((l) => l.type === 'text').sort((a, b) => parseFloat(b.style.fontSize) - parseFloat(a.style.fontSize))[0];
const edited = structuredClone(doc); const t = edited.layers.find((l) => l.id === big.id);
const keep = (t.runs.find((r) => r.style) || t.runs[0]).style; t.runs = [{ text: title, ...(keep ? { style: keep } : {}) }]; t.text = title; t.fit = true; // 바꾼 글은 원래 상자 안으로 줄여 맞춘다
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome' });
await renderDoc(b, doc, out + '-0.png'); await renderDoc(b, doc, out + '-1.png', { color }); await renderDoc(b, edited, out + '-2.png', { color });
await b.close(); console.log(JSON.stringify({ mood: mood.id, title: big.text, color }));
