// 7차: 레퍼런스 → 틀 → 새 템플릿 (운영자 12/12: "수만 가지 레퍼런스로 새 템플릿을 만들어 창고를 늘리는 것")
// 레퍼런스 한 장(workspace/refs/*/one/*.html)을 틀로 보고, 매번
//   1) 글자 역할을 자동으로 찾아(제목·영문 제목·큰 숫자·날짜·가격·장소·목록·설명) 주제 문구로 바꾸고 원래 자리에 맞게 줄이고
//   2) 사진 칸(.slot)에 주제 사진을 넣고(칸 모양은 그대로)
//   3) 색은 밝기·채도는 두고 색상만 사진 쪽으로 돌린다(일부는 원래 색 그대로).
//   node scripts/templates/generate7.mjs --count 600 --keep 200 --seed v7 --prefix r --out workspace/tplgen-v7
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { openBrowser } from '../../src/browser.mjs';
import { checkFile } from '../qa/check.mjs';
import { rng } from '../../src/mood.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const a = Object.fromEntries(process.argv.slice(2).reduce((m, v, i, arr) => (v.startsWith('--') && m.push([v.slice(2), arr[i + 1]]), m), []));
const COUNT = +(a.count || 600), KEEP = +(a.keep || 200), SEED = a.seed || 'v7', PFX = a.prefix || 'r';
const OUT = path.resolve(ROOT, a.out || 'workspace/tplgen-v7');
for (const d of ['html', 'png', 'qa']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const r = rng(SEED); const pick = (arr) => arr[Math.floor(r() * arr.length)];
const shuffle = (arr) => { const x = [...arr]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

// ---- 레퍼런스(틀) 목록 ----
const SETS = (a.sets || 'genspark,set-B,set-C,set-H').split(',');
const refs = [];
for (const s of SETS) {
  const dir = path.join(ROOT, 'workspace/refs', s);
  for (const x of JSON.parse(fs.readFileSync(path.join(dir, 'all.json'), 'utf8'))) {
    const [W, H] = x.size.split('x').map(Number);
    refs.push({ id: s === 'genspark' ? 'A-' + x.id : x.id, file: path.join(dir, 'one', x.id + '.html'), W, H, slots: x.metrics.slots.filter((q) => !q.hidden).length, point: x.point, set: s, fonts: x.fonts || '' });
  }
}
const themes = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/templates/themes.json'), 'utf8')).themes;
const pool = JSON.parse(fs.readFileSync(path.join(ROOT, 'workspace/templates-pool.json'), 'utf8'));
const FOOD = new Set(themes.filter((t) => t.food).map((t) => t.id));

// ---- 색: hex/rgb를 찾아 색상만 돌린다 ----
const toHsl = (R, G, B) => { R /= 255; G /= 255; B /= 255; const mx = Math.max(R, G, B), mn = Math.min(R, G, B); let h = 0, s = 0; const l = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === R ? (G - B) / d + (G < B ? 6 : 0) : mx === G ? (B - R) / d + 2 : (R - G) / d + 4; h *= 60; } return [h, s, l]; };
const toRgb = (h, s, l) => { h = ((h % 360) + 360) % 360 / 360; if (!s) return [l, l, l].map((v) => Math.round(v * 255)); const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; const f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map((v) => Math.round(v * 255)); };
const hex2 = (n) => n.toString(16).padStart(2, '0');
const COLOR_RE = /#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b|rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)(?:[\s,/]+([\d.]+%?))?\s*\)/g;
function parseColor(m) {
  if (m[1]) { let h = m[1]; if (h.length === 3) h = [...h].map((c) => c + c).join(''); return { rgb: [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)), a: h.length === 8 ? h.slice(6) : null, hex: true }; }
  return { rgb: [+m[2], +m[3], +m[4]], a: m[5] ?? null, hex: false };
}
function refAccentHue(css) {
  const bins = new Array(12).fill(0);
  for (const m of css.matchAll(COLOR_RE)) { const { rgb } = parseColor(m); const [h, s, l] = toHsl(...rgb); if (s > .35 && l > .2 && l < .8) bins[Math.floor(h / 30) % 12] += s; }
  const i = bins.indexOf(Math.max(...bins)); return bins[i] ? i * 30 + 15 : null;
}
function rotateColors(css, delta) {
  if (!delta) return css;
  return css.replace(COLOR_RE, (...m) => { const c = parseColor(m); const [h, s, l] = toHsl(...c.rgb); if (s < .12) return m[0]; const [R, G, B] = toRgb(h + delta, s, l); return c.hex ? '#' + hex2(R) + hex2(G) + hex2(B) + (c.a || '') : c.a != null ? `rgba(${R},${G},${B},${c.a})` : `rgb(${R},${G},${B})`; });
}
function photoHue(theme, files) {
  let best = null;
  for (const f of files) { const it = (pool[theme.id] || []).find((x) => x.file === f); for (const c of it?.colors || []) if (c.s > .3 && c.l > .2 && c.l < .8 && c.share > .06 && (!best || c.s * c.share > best.w)) best = { h: c.h, w: c.s * c.share }; }
  return best?.h ?? null;
}

// ---- 브라우저 안에서: 글자 역할 찾기 → 바꾸기 → 자리에 맞게 줄이기 ----
const REPLACE = `(T)=>{
  const sec=document.querySelector('section.tpl'); const SW=sec.clientWidth, SH=sec.clientHeight; const S=sec.getBoundingClientRect();
  const own=(el)=>[...el.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim());
  const els=[...sec.querySelectorAll('*')].filter(el=>own(el).length&&!el.closest('svg,style,script')&&getComputedStyle(el).display!=='none');
  const info=els.map(el=>{const cs=getComputedStyle(el);const tx=own(el).map(n=>n.textContent).join('').trim();const rc=el.getBoundingClientRect();return{el,tx,fs:parseFloat(cs.fontSize),ko:/[가-힣]/.test(tx),lat:/[A-Za-z]/.test(tx),dig:(tx.match(/[0-9]/g)||[]).length,len:tx.length,w:rc.width,h:rc.height,x:rc.left-S.left,y:rc.top-S.top,hidden:el.closest('[aria-hidden="true"]')}});
  const used=new Set(); const log=[];
  const block=(el)=>{const b=el.closest('h1,h2,h3');return b&&sec.contains(b)?b:el;};
  // 바꾸기: 블록 안 글자 마디 수를 지키며 낱말을 나눠 넣는다
  const put=(el,text,role,upper)=>{
    const b=block(el); if(used.has(b))return; used.add(b);
    const nodes=[];const tw=document.createTreeWalker(b,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.textContent.trim()?1:3});while(tw.nextNode())nodes.push(tw.currentNode);
    if(!nodes.length)return;
    const r0=b.getBoundingClientRect(); const ow=Math.max(r0.width,8), oh=Math.max(r0.height,8);
    let t=String(text); if(upper)t=t.toUpperCase();
    let parts; const words=t.split(' ');
    if(nodes.length===1)parts=[t];
    else if(words.length>=nodes.length){const per=Math.ceil(words.length/nodes.length);parts=nodes.map((_,i)=>words.slice(i*per,(i+1)*per).join(' '));}
    else {const ch=[...t.replace(/ /g,'')];const per=Math.ceil(ch.length/nodes.length);parts=nodes.map((_,i)=>ch.slice(i*per,(i+1)*per).join(''));}
    nodes.forEach((n,i)=>{const lead=n.textContent.match(/^\\s*/)[0], tail=n.textContent.match(/\\s*$/)[0]; n.textContent=lead+(parts[i]||'')+tail;});
    // 원래 자리보다 넓거나 높아지면 글자를 줄인다(최소 45%)
    const cs=getComputedStyle(b); let f=parseFloat(cs.fontSize); const f0=f;
    const kids=[...b.querySelectorAll('*')].map(k=>[k,parseFloat(getComputedStyle(k).fontSize)/f0]);
    const over=()=>{const q=b.getBoundingClientRect();return q.width>ow*1.08+4||q.height>oh*1.12+4||q.right>S.right+1||q.left<S.left-1;};
    let guard=0; while(over()&&f>f0*.45&&guard++<40){f*=.94;b.style.fontSize=f+'px';for(const[k,ratio]of kids)if(Math.abs(ratio-1)>.02)k.style.fontSize=(f*ratio)+'px';}
    log.push(role+':'+t.slice(0,14)+(f<f0?'(줄임'+Math.round(f/f0*100)+'%)':''));
  };
  const vis=info.filter(i=>!i.hidden&&i.w>0);
  const koT=vis.filter(i=>i.ko).sort((p,q)=>q.fs-p.fs)[0];
  if(koT&&koT.fs>=SW*.045) put(koT.el,T.ko,'제목');
  const enT=vis.filter(i=>i.lat&&!i.ko&&i.dig<2&&i.len>=3&&!used.has(block(i.el))).sort((p,q)=>q.fs-p.fs)[0];
  if(enT&&enT.fs>=SW*.04) put(enT.el,T.en,'영문',enT.tx===enT.tx.toUpperCase());
  const numT=vis.filter(i=>i.dig>=1&&i.dig>=i.len*.5&&i.fs>=SW*.07&&!used.has(block(i.el))).sort((p,q)=>q.fs-p.fs)[0];
  if(numT) put(numT.el,T.num,'숫자');
  let ii=0, di=0;
  const items=T.items;
  for(const i of vis){
    const b=block(i.el); if(used.has(b))continue;
    const tx=i.tx;
    if(/(\\d{1,2}\\s*[.\\/월]\\s*\\d{1,2})|(\\d{4}\\s*[.\\-]\\s*\\d{1,2})|(\\d{1,2}:\\d{2})|요일|[0-9]+일/.test(tx)&&tx.length<=34){ put(i.el,(di++%2===0)?T.date:T.date.split(' ').slice(0,2).join(' '),'날짜'); continue; }
    if(/원|₩|\\$|%|만원/.test(tx)&&i.dig>=1&&tx.length<=18){ put(i.el,T.price,'가격'); continue; }
    if(i.ko&&/(관|홀|장|길|동|센터|광장|극장|창고|공원|층|역|섬|호수|회관|공방|서점|시장|점)\\b/.test(tx)&&tx.length<=26&&i.dig<=4){ put(i.el,T.place,'장소'); continue; }
    if(i.ko){
      if(tx.length<=9){ put(i.el,items[ii++%items.length],'목록'); continue; }
      if(tx.length<=22){ put(i.el,[T.sub,T.extra,items[ii++%items.length]][ii%3],'꼬리'); continue; }
      put(i.el,T.desc,'설명'); continue;
    }
    if(i.lat&&!i.ko&&i.len>=7&&/[a-z]{3,}/i.test(tx)&&i.dig<2){ const up=tx===tx.toUpperCase(); put(i.el,i.len>22?T.en+' · '+T.en2:T.en,'영문2',up); continue; }
  }
  return log;
}`;

// ---- 후보 만들기 ----
const cands = [];
const refOrder = shuffle(refs);
for (let n = 0; n < COUNT; n++) {
  const ref = refOrder[n % refOrder.length];
  const t = themes[Math.floor(r() * themes.length)];
  const photos = shuffle((pool[t.id] || []).map((x) => x.file));
  const recolor = r() < .7;
  cands.push({ id: PFX + String(n + 1).padStart(3, '0'), ref, theme: t, photos, recolor });
}

// ---- 그리기·검수 ----
const b = await openBrowser();
let done = 0;
for (const c of cands) {
  const { ref, theme: t } = c;
  let html = fs.readFileSync(ref.file, 'utf8');
  const css = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
  const rh = refAccentHue(css); const ph = photoHue(t, c.photos.slice(0, 3));
  c.delta = c.recolor && rh != null && ph != null ? Math.round(ph - rh) : 0;
  html = rotateColors(html, c.delta);
  // 사진 칸 채우기
  const slotCss = `.slot.fill{background-size:cover!important;background-position:center!important}.slot.fill::before,.slot.fill::after{display:none!important}`;
  const fillJs = `const ps=${JSON.stringify(c.photos.map((f) => pathToFileURL(path.resolve(ROOT, f)).href))};[...document.querySelectorAll('.slot')].forEach((s,i)=>{if(s.hidden)return;s.classList.add('fill');s.style.backgroundImage='url("'+ps[i%ps.length]+'")';s.style.backgroundColor='transparent';});`;
  const T = { ko: t.ko, en: t.en, en2: t.sub, num: t.num || '01', date: t.date, place: t.place, price: t.price, sub: t.sub, extra: t.extra, items: t.items, desc: t.desc };
  html = html.replace('</style>', slotCss + '</style>').replace(/<script>document\.fonts\.ready[\s\S]*?<\/script>/, `<script>document.fonts.ready.then(()=>{${fillJs}window.__log=(${REPLACE})(${JSON.stringify(T)});document.body.dataset.ready=1})</script>`);
  const f = path.join(OUT, 'html', c.id + '.html'); fs.writeFileSync(f, html);
  try {
    const page = await b.newPage({ viewport: { width: ref.W, height: ref.H } });
    await page.goto(pathToFileURL(f).href, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 20000 });
    await page.waitForTimeout(300);
    c.log = await page.evaluate(() => window.__log || []);
    // 바뀐 글자 그대로 굳혀서 검수(다시 바꾸지 않도록)
    const frozen = await page.evaluate(() => { document.querySelector('script:last-of-type')?.remove(); return '<!doctype html>' + document.documentElement.outerHTML; });
    await page.screenshot({ path: path.join(OUT, 'png', c.id + '.png') });
    await page.close();
    fs.writeFileSync(f, frozen.replace('<body', '<body data-ready="1"'));
    const q = await checkFile(b, f, { size: [ref.W, ref.H], outDir: path.join(OUT, 'qa') });
    const errs = q.issues.filter((i) => i.level === 'error');
    c.qa = { pass: q.pass, errors: errs.length, warns: q.issues.length - errs.length, kinds: [...new Set(errs.map((i) => i.kind))] };
    // 제목을 못 찾았거나 거의 안 바뀐 틀은 떨어뜨린다
    if (!c.log.some((x) => x.startsWith('제목') || x.startsWith('영문'))) { c.qa.pass = false; c.qa.kinds.push('제목 못 찾음'); }
    if (c.log.some((x) => /^(제목|영문):.*줄임(4|5)\d%/.test(x))) { c.qa.pass = false; c.qa.kinds.push('제목이 너무 줄어듦'); }
  } catch (e) { c.qa = { pass: false, errors: 1, warns: 0, kinds: ['그리기 실패: ' + String(e).slice(0, 60)] }; }
  if (++done % 25 === 0) console.log('검수', done, '/', cands.length, '통과', cands.filter((x) => x.qa?.pass).length);
}
await b.close();

// ---- 고르기: 틀마다 고르게, 주제도 고르게 ----
const passed = cands.filter((c) => c.qa.pass);
const byRef = {}; for (const c of passed) (byRef[c.ref.id] ||= []).push(c);
const kept = []; const cntT = {}; const capT = Math.ceil(KEEP / themes.length) + 4;
for (let round = 0; kept.length < KEEP && round < 20; round++) {
  let added = 0;
  for (const id of Object.keys(byRef)) {
    const q = byRef[id]; const i = q.findIndex((c) => (cntT[c.theme.id] || 0) < capT);
    if (i < 0 || kept.length >= KEEP) continue;
    const [c] = q.splice(i, 1); kept.push(c); cntT[c.theme.id] = (cntT[c.theme.id] || 0) + 1; added++;
  }
  if (!added) break;
}
const items = kept.map((c) => ({ id: c.id, theme: c.theme.id, themeName: c.theme.ko, comp: c.ref.id, compName: `틀 ${c.ref.id}${c.delta ? ' · 색 돌림' : ''}`, size: `${c.ref.W}x${c.ref.H}`, ref: c.ref.id, refSet: c.ref.set, delta: c.delta, log: c.log, photos: c.photos.slice(0, 3), qa: c.qa, spec: { ref: c.ref.id, recolor: !!c.delta }, category: { genspark: '레퍼런스 1차', 'set-B': 'B안', 'set-C': 'C안', 'set-H': '핸드오프' }[c.ref.set], fonts: { display: { family: c.ref.fonts.split(',')[0]?.trim() || '' }, korean: { family: c.ref.fonts.split(',')[1]?.trim() || '' } } }));
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify({ version: 7, made: new Date().toISOString(), seed: SEED, note: '레퍼런스(Genspark, 운영자 의뢰)를 틀로 써서 글·사진·색을 바꾼 템플릿', count: cands.length, passed: passed.length, items }, null, 1));
fs.writeFileSync(path.join(OUT, 'all.json'), JSON.stringify(cands.map((c) => ({ id: c.id, ref: c.ref.id, theme: c.theme.id, delta: c.delta, log: c.log, qa: c.qa })), null, 1));
const kinds = {}; for (const c of cands) if (!c.qa.pass) for (const k of c.qa.kinds) kinds[k] = (kinds[k] || 0) + 1;
console.log(`끝: 후보 ${cands.length} 통과 ${passed.length} 고름 ${kept.length} 틀 ${Object.keys(byRef).length}/${refs.length}`, JSON.stringify(kinds));
