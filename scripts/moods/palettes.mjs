// 분위기 카드용 색 팔레트 (AI 0). 시카고 미술관(Art Institute of Chicago)의 퍼블릭 도메인 작품(CC0)에서 색을 뽑는다.
// 라이선스: https://www.artic.edu/image-licensing — 퍼블릭 도메인 작품 이미지는 CC0, API 데이터도 CC0.
// 결과: data/moods/palettes.json, 작은 그림은 workspace/moods/art/<id>.jpg (커밋하지 않음)
// 사용: node scripts/moods/palettes.mjs [--max 320]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import jpeg from 'jpeg-js';

const ROOT = resolve(import.meta.dirname, '../..');
const OUT = join(ROOT, 'data/moods');
const ART = join(ROOT, 'workspace/moods/art');
mkdirSync(OUT, { recursive: true }); mkdirSync(ART, { recursive: true });
const UA = 'CanAG mood cards (github.com/shingum08/CanAG)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const args = process.argv.slice(2);
const MAX = +(args[args.indexOf('--max') + 1] || 0) || 320;

// 분위기가 서로 다른 갈래에서 고르게: 포스터·판화·직물·도자기·사진·추상·민속·동아시아·이슬람·아르데코 등
const QUERIES = ['poster', 'lithograph poster', 'woodblock print', 'ukiyo-e', 'textile', 'tapestry', 'kimono', 'batik', 'ceramic glaze', 'stained glass',
  'bauhaus', 'art deco', 'art nouveau', 'abstract', 'geometric', 'cubism', 'impressionism', 'pointillism', 'fauvism', 'expressionism',
  'still life', 'landscape', 'seascape', 'night', 'snow', 'garden', 'flowers', 'botanical illustration', 'bird', 'interior',
  'portrait', 'photograph', 'cyanotype', 'map', 'book cover', 'illuminated manuscript', 'persian miniature', 'chinese painting', 'korean', 'folk art',
  'quilt', 'rug', 'mosaic', 'enamel', 'lacquer', 'wallpaper', 'pattern', 'typography', 'architecture drawing', 'fashion plate'];

async function api(q, page) {
  const body = { q, limit: 30, page, fields: ['id', 'title', 'artist_title', 'date_display', 'image_id', 'is_public_domain', 'classification_title', 'style_title', 'place_of_origin', 'color'],
    query: { bool: { must: [{ term: { is_public_domain: true } }, { exists: { field: 'image_id' } }] } } };
  const r = await fetch('https://api.artic.edu/api/v1/artworks/search', { method: 'POST', headers: { 'content-type': 'application/json', 'user-agent': UA, 'AIC-User-Agent': UA }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`${r.status} search ${q}`);
  return (await r.json()).data;
}

// --- k-평균으로 대표색 6개 ---
function kmeans(px, k = 6, iter = 12) {
  let cs = [];
  for (let i = 0; i < k; i++) cs.push(px[Math.floor((i + 0.5) * px.length / k)].slice());
  let lab = new Array(px.length).fill(0);
  for (let t = 0; t < iter; t++) {
    for (let i = 0; i < px.length; i++) { let b = 0, bd = 1e9; for (let j = 0; j < k; j++) { const d = (px[i][0] - cs[j][0]) ** 2 + (px[i][1] - cs[j][1]) ** 2 + (px[i][2] - cs[j][2]) ** 2; if (d < bd) { bd = d; b = j; } } lab[i] = b; }
    const s = Array.from({ length: k }, () => [0, 0, 0, 0]);
    for (let i = 0; i < px.length; i++) { const c = s[lab[i]]; c[0] += px[i][0]; c[1] += px[i][1]; c[2] += px[i][2]; c[3]++; }
    cs = s.map((c, j) => (c[3] ? [c[0] / c[3], c[1] / c[3], c[2] / c[3]] : cs[j]));
  }
  const cnt = new Array(k).fill(0); lab.forEach((l) => cnt[l]++);
  return cs.map((c, j) => ({ rgb: c.map(Math.round), share: cnt[j] / px.length })).filter((c) => c.share > 0.01).sort((a, b) => b.share - a.share);
}
const hex = (rgb) => '#' + rgb.map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const sat = ([r, g, b]) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b); return mx ? (mx - mn) / mx : 0; };

function roles(cols) {
  // 바탕: 가장 넓은 색 중 아주 밝거나 아주 어두운 쪽, 글자: 바탕과 대비가 가장 큰 색(모자라면 흑/백으로), 강조: 가장 진한 색
  const byL = [...cols].sort((a, b) => lum(b.rgb) - lum(a.rgb));
  const light = byL[0], dark = byL[byL.length - 1];
  const tone = light.share >= dark.share ? 'light' : 'dark';
  const bg = tone === 'light' ? light : dark;
  let ink = cols.filter((c) => c !== bg).sort((a, b) => contrast(b.rgb, bg.rgb) - contrast(a.rgb, bg.rgb))[0];
  let inkRgb = ink?.rgb || (tone === 'light' ? [20, 20, 20] : [245, 245, 240]);
  if (contrast(inkRgb, bg.rgb) < 7) inkRgb = tone === 'light' ? inkRgb.map((v) => Math.round(v * 0.25)) : inkRgb.map((v) => Math.round(v + (255 - v) * 0.85));
  if (contrast(inkRgb, bg.rgb) < 7) inkRgb = tone === 'light' ? [17, 17, 17] : [246, 244, 238];
  const rest = cols.filter((c) => c !== bg && c !== ink);
  const accent = [...rest].sort((a, b) => sat(b.rgb) - sat(a.rgb))[0] || ink;
  const support = rest.filter((c) => c !== accent)[0] || accent;
  return { tone, bg: hex(bg.rgb), ink: hex(inkRgb), accent: hex(accent.rgb), support: hex(support.rgb), inkContrast: +contrast(inkRgb, bg.rgb).toFixed(1), accentContrast: +contrast(accent.rgb, bg.rgb).toFixed(1) };
}

const seen = new Set();
const prev = existsSync(join(OUT, 'palettes.json')) ? JSON.parse(readFileSync(join(OUT, 'palettes.json'), 'utf8')) : [];
const out = [...prev];
prev.forEach((p) => seen.add(p.artwork.id));
const perQuery = Math.ceil(MAX / QUERIES.length) + 1;
for (const q of QUERIES) {
  if (out.length >= MAX) break;
  let got = 0;
  for (let page = 1; page <= 2 && got < perQuery; page++) {
    let list;
    try { list = await api(q, page); } catch (e) { console.warn(e.message); break; }
    for (const a of list) {
      if (got >= perQuery || out.length >= MAX) break;
      if (!a.is_public_domain || !a.image_id || seen.has(a.id)) continue;
      seen.add(a.id);
      const file = join(ART, `aic-${a.id}.jpg`);
      try {
        let buf;
        if (existsSync(file)) buf = readFileSync(file);
        else {
          const r = await fetch(`https://www.artic.edu/iiif/2/${a.image_id}/full/200,/0/default.jpg`, { headers: { 'AIC-User-Agent': UA } }); // 미술관 안내대로 연락처는 AIC-User-Agent에
          if (!r.ok) throw new Error(`${r.status} image ${a.id}`);
          buf = Buffer.from(await r.arrayBuffer());
          writeFileSync(file, buf);
          await sleep(350);
        }
        const img = jpeg.decode(buf, { useTArray: true });
        const px = [];
        const step = Math.max(1, Math.floor((img.width * img.height) / 6000));
        for (let i = 0; i < img.width * img.height; i += step) px.push([img.data[i * 4], img.data[i * 4 + 1], img.data[i * 4 + 2]]);
        const cols = kmeans(px);
        if (cols.length < 3) continue;
        const spread = Math.max(...cols.map((c) => lum(c.rgb))) - Math.min(...cols.map((c) => lum(c.rgb)));
        if (spread < 0.08) continue; // 거의 한 색이면 팔레트로 쓰기 어렵다
        out.push({
          id: `aic-${a.id}`, query: q,
          colors: cols.map((c) => ({ hex: hex(c.rgb), share: +c.share.toFixed(3) })),
          roles: roles(cols),
          meanSat: +(cols.reduce((s, c) => s + sat(c.rgb) * c.share, 0)).toFixed(2),
          artwork: { id: a.id, title: a.title, artist: a.artist_title || '작자 미상', date: a.date_display, classification: a.classification_title, style: a.style_title, place: a.place_of_origin,
            url: `https://www.artic.edu/artworks/${a.id}`, license: 'CC0 (Art Institute of Chicago, public domain)', credit: `${a.artist_title || 'Unknown'}. ${a.title}, ${a.date_display}. The Art Institute of Chicago.` },
        });
        got++;
      } catch (e) { console.warn(e.message); }
    }
    await sleep(500);
  }
  console.log(`${q}: ${got}`);
}
writeFileSync(join(OUT, 'palettes.json'), JSON.stringify(out, null, 1));
console.log('팔레트', out.length, '밝은/어두운', out.filter((p) => p.roles.tone === 'light').length, '/', out.filter((p) => p.roles.tone === 'dark').length);
