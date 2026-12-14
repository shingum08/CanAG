// 10차(12/14): 9차 투표(74/194 좋음)와 운영자 지적 반영.
//   - 네온 레터링(인스타 스토리 'NEON' 글꼴처럼: 가는 둥근 획 + 빛 번짐, 간판 테두리) — 어두운 바탕 주제에서
//   - 글자를 호(arc)로 휘게 하는 레터링 추가, 9차에서 안 뽑힌 기법(slice 0/6) 빼고 잘 뽑힌 기법(끝 글자 강조 11/26, 통통 5/10) 늘림
//   - 검정 글자는 어두운·빨강·파랑 바탕에서 안 읽힘 → 검수 오류 + 흰 글자로 고침
//   - 빨간 동그라미(일장기 연상) → 검수에서 버림(scripts/qa/redcircle.py)
//   - 투표 반영: 9차에서 2번 이상 나와 하나도 안 뽑힌 틀은 쓰지 않고, 뽑힌 틀을 먼저 쓴다
//   node scripts/templates/generate10.mjs --per 6 --seed v10 --prefix t --out workspace/tplgen-v10
// 9차(12/13): 주제 100가지 × 주제마다 2장. 운영자: "한정된 주제에서 디자인이 랜덤하고 반복돼 투표 의미가 없다" →
//   주제를 먼저 정하고, 그 주제에 맞는 틀(컨셉 레퍼런스 set-K는 틀마다 어울리는 주제를 손으로 정함)만 골라 변형한다.
//   node scripts/templates/generate9.mjs --per 6 --seed v9 --prefix n --out workspace/tplgen-v9
// 8차: 레퍼런스를 '변형'해서 새 템플릿(12/13 운영자: 색칠·복사는 템플릿이 수만 개 쌓인 뒤에. 지금은 변형)
//  7차(글·사진·색 바꾸기) 위에: 주제가 가까운 틀끼리만 짝짓기, 사진 칸 도형 바꾸기(도형 창고), 좌우 뒤집기, 제목 레터링, 장식 도형, 안 읽히는 글꼴 막기.
// (아래는 7차 설명) 7차: 레퍼런스 → 틀 → 새 템플릿 (운영자 12/12: "수만 가지 레퍼런스로 새 템플릿을 만들어 창고를 늘리는 것")
// 레퍼런스 한 장(workspace/refs/*/one/*.html)을 틀로 보고, 매번
//   1) 글자 역할을 자동으로 찾아(제목·영문 제목·큰 숫자·날짜·가격·장소·목록·설명) 주제 문구로 바꾸고 원래 자리에 맞게 줄이고
//   2) 사진 칸(.slot)에 주제 사진을 넣고(칸 모양은 그대로)
//   3) 색은 밝기·채도는 두고 색상만 사진 쪽으로 돌린다(일부는 원래 색 그대로).
//   node scripts/templates/generate7.mjs --count 600 --keep 200 --seed v7 --prefix r --out workspace/tplgen-v7
import fs from 'node:fs';
import { PNG } from 'pngjs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { openBrowser } from '../../src/browser.mjs';
import { checkFile } from '../qa/check.mjs';
import { rng } from '../../src/mood.mjs';
import { pickShape, SHAPES } from './shapes.mjs';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '../..');
const a = Object.fromEntries(process.argv.slice(2).reduce((m, v, i, arr) => (v.startsWith('--') && m.push([v.slice(2), arr[i + 1]]), m), []));
const COUNT = +(a.count || 600), KEEP = +(a.keep || 200), SEED = a.seed || 'v7', PFX = a.prefix || 'r';
const OUT = path.resolve(ROOT, a.out || 'workspace/tplgen-v8');
for (const d of ['html', 'png', 'qa']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const r = rng(SEED); const pick = (arr) => arr[Math.floor(r() * arr.length)];
const shuffle = (arr) => { const x = [...arr]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

// ---- 레퍼런스(틀) 목록 ----
const SETS = (a.sets || 'genspark,set-B,set-C,set-H,set-K').split(',');
const refs = [];
for (const s of SETS) {
  const dir = path.join(ROOT, 'workspace/refs', s);
  for (const x of JSON.parse(fs.readFileSync(path.join(dir, 'all.json'), 'utf8'))) {
    if (s === 'set-K' && !/^K-[PCM]/.test(x.id)) continue; // 발표 자료·리플릿·홈페이지 틀은 이번 시험(포스터·SNS·메뉴)에서 뺀다
    const [W, H] = x.size.split('x').map(Number);
    refs.push({ id: s === 'genspark' ? 'A-' + x.id : x.id, file: path.join(dir, 'one', x.id + '.html'), W, H, slots: x.metrics.slots.filter((q) => !q.hidden).length, point: x.point, set: s, fonts: x.fonts || '', name: x.name || '' });
  }
}
const themes = JSON.parse(fs.readFileSync(path.join(ROOT, a.themes || 'data/templates/themes100.json'), 'utf8')).themes;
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
// 주제 색으로 다시 칠하기(12/13): 틀의 밝기 구조(대비)는 그대로 두고, 색상·채도는 주제에서 떠오르는 색에서 가져온다
const CONCEPTS = JSON.parse(fs.readFileSync(path.join(ROOT, a.concepts || 'data/templates/concepts100.json'), 'utf8')).themes;
const hexHsl = (h) => toHsl(...[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
function conceptRecolor(html, cc) {
  if (!cc) return html;
  // 틀의 유채색을 색상 묶음(30°)으로 나누고, 묶음마다 '밝기가 가장 가까운' 주제 색을 준다(짙은 초록은 짙은 색으로, 연한 색은 연한 색으로)
  const cnt = new Array(12).fill(0), lsum = new Array(12).fill(0);
  for (const m of html.matchAll(COLOR_RE)) { const { rgb } = parseColor(m); const [h, s2, l] = toHsl(...rgb); if (s2 >= .15 && l > .08 && l < .95) { const k = Math.floor(h / 30) % 12; cnt[k]++; lsum[k] += l; } }
  const pal = cc.colors.map(hexHsl); const dk = hexHsl(cc.dark), lt = hexHsl(cc.light);
  const order = cnt.map((n, i) => [n, i]).filter(([n]) => n).sort((a, b) => b[0] - a[0]).map(([, i]) => i);
  const assign = {}; const used = new Set();
  for (const k of order) { const ml = lsum[k] / cnt[k]; let best = 0, bd = 9; pal.forEach((p, i) => { const d = Math.abs(p[2] - ml) + (used.has(i) ? .12 : 0); if (d < bd) { bd = d; best = i; } }); assign[k] = best; used.add(best); }
  const rank = order;
  return html.replace(COLOR_RE, (...m) => {
    const c = parseColor(m); const [h, s2, l] = toHsl(...c.rgb); let nh, ns, nl = l;
    if (s2 >= .15 && l > .08 && l < .95) { const tc = pal[assign[Math.floor(h / 30) % 12] ?? 0]; nh = tc[0]; ns = Math.max(tc[1], .2); nl = l * .55 + tc[2] * .45; }
    else if (l <= .5) { nh = dk[0]; ns = Math.min(dk[1], .35); }
    else { nh = lt[0]; ns = Math.min(lt[1], .45) * (l > .9 ? .6 : 1); }
    const [R, G, B] = toRgb(nh, ns, nl);
    return c.hex ? '#' + hex2(R) + hex2(G) + hex2(B) + (c.a || '') : c.a != null ? `rgba(${R},${G},${B},${c.a})` : `rgb(${R},${G},${B})`;
  });
}
function refSegs(html) {
  const body = html.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, '').replace(/<head[\s\S]*?<\/head>/, '');
  return [...new Set(body.split(/<[^>]+>/).map((x) => x.replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()).filter((x) => /[가-힣]|[A-Za-z]{4,}/.test(x)))];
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
    else {parts=nodes.map((_,i)=>words[i]||'');} // 12/14: 단어를 글자 단위로 쪼개 여러 줄에 나누지 않는다(AFTE/RGL/OW 금지)
    nodes.forEach((n,i)=>{const lead=n.textContent.match(/^\\s*/)[0], tail=n.textContent.match(/\\s*$/)[0]; n.textContent=lead+(parts[i]||'')+tail;});
    // 원래 자리보다 넓거나 높아지면 글자를 줄인다(최소 45%)
    const cs=getComputedStyle(b); let f=parseFloat(cs.fontSize); const f0=f;
    const kids=[...b.querySelectorAll('*')].map(k=>[k,parseFloat(getComputedStyle(k).fontSize)/f0]);
    const over=()=>{const q=b.getBoundingClientRect();return q.width>ow*1.08+4||q.height>oh*1.12+4||q.right>S.right+1||q.left<S.left-1;};
    let guard=0; while(over()&&f>f0*.45&&guard++<40){f*=.94;b.style.fontSize=f+'px';for(const[k,ratio]of kids)if(Math.abs(ratio-1)>.02)k.style.fontSize=(f*ratio)+'px';}
    b.dataset.role=role;
    // 안 읽히는 글꼴 막기(12/13): 블랙레터·픽셀 장식체는 읽히는 글꼴로, 필기체는 대문자를 쓰지 않음
    const fam=getComputedStyle(b).fontFamily.split(',')[0].replace(/["']/g,'').trim();
    if(/^(Jacquard|Nabla|Rubik Moonrocks|Black And White Picture|Sixtyfour|Rampart One|Kirang Haerang|UnifrakturMaguntia|Pirata One|Monoton)/.test(fam)){b.style.fontFamily=(/[가-힣]/.test(t)?"'Noto Serif KR'":"'Bodoni Moda'")+',serif';b.style.fontWeight='800';}
    if(/^(Monsieur La Doulaise|Mrs Saint Delafield|Pinyon Script|Homemade Apple|Great Vibes|Italianno|Yellowtail|Kaushan Script|Lobster|Pacifico|Rock Salt|Shrikhand)/.test(fam)){b.style.textTransform='none';for(const n of nodes){n.textContent=n.textContent.toLowerCase().replace(/(^|\s)\S/g,m=>m.toUpperCase());} if(/^(Monsieur La Doulaise|Mrs Saint Delafield|Pinyon Script|Homemade Apple)/.test(fam)){b.style.fontFamily="'Instrument Serif',serif";b.style.fontStyle='italic';}}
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


// ---- 브라우저 안에서: 변형(도형 바꾸기 → 레터링 → 장식 → 뒤집기) ----
const TRANSFORM = `(X)=>{
  const sec=document.querySelector('section.tpl'); const S=sec.getBoundingClientRect(); const W=sec.clientWidth,H=sec.clientHeight; const log=[];
  sec.style.isolation='isolate'; if(getComputedStyle(sec).position==='static')sec.style.position='relative';
  const lum=(c)=>{const m=c.match(/\\d+(\\.\\d+)?/g);if(!m)return 1;const [r,g,b]=m.map(Number);return (r*299+g*587+b*114)/255000};
  const sat=(c)=>{const m=c.match(/\\d+(\\.\\d+)?/g);if(!m)return 0;const [r,g,b]=m.slice(0,3).map(Number);const mx=Math.max(r,g,b),mn=Math.min(r,g,b);return mx?(mx-mn)/mx:0};
  // 색 고르기: 바탕·글자·강조(가장 채도 높은 글자색·면색)
  // 바탕색: 틀이 안쪽 상자에 바탕을 칠한 경우(컨셉 60종)도 있어 투명이면 안쪽으로 내려가며 찾는다
  let bg=getComputedStyle(sec).backgroundColor;for(let q=sec.firstElementChild;q&&/rgba\(0, 0, 0, 0\)|transparent/.test(bg);q=q.firstElementChild)bg=getComputedStyle(q).backgroundColor;if(/rgba\(0, 0, 0, 0\)|transparent/.test(bg))bg='rgb(255, 255, 255)';
  const title=sec.querySelector('[data-role="제목"]');
  const ink=title?getComputedStyle(title).color:getComputedStyle(sec).color;
  let acc=null,accS=0;for(const el of sec.querySelectorAll('*')){const cs=getComputedStyle(el);for(const c of [cs.color,cs.backgroundColor]){if(!c||/, 0\\)$/.test(c))continue;const sv=sat(c);if(sv>accS&&Math.abs(lum(c)-lum(bg))>.15){accS=sv;acc=c}}}
  acc=acc||ink;
  // 1) 사진 칸 도형 바꾸기
  if(X.shapes){let i=0;for(const sl of sec.querySelectorAll('.slot')){if(sl.hidden)continue;const r=sl.getBoundingClientRect();if(r.width<W*.12||r.height<H*.08)continue;const sh=X.shapes[i++%X.shapes.length];
    sl.style.clipPath='';sl.style.borderRadius='';sl.style.webkitMask='';sl.style.mask='';sl.style.cssText+=';'+sh.css+(sh.rot?';rotate:'+sh.rot+'deg':'');log.push('도형:'+sh.kind);}}
  // 2) 제목 레터링
  if(X.letter&&title&&!getComputedStyle(title).writingMode.startsWith('vertical')){
    const rb=title.getBoundingClientRect(); const box={x:rb.left-S.left,y:rb.top-S.top,w:Math.max(rb.width,W*.45),h:Math.max(rb.height,H*.1)};
    if(box.x+box.w>W-W*.04)box.x=Math.max(W*.04,W-W*.04-box.w);
    box.x=Math.max(box.x,W*.04);box.w=Math.min(box.w,W*.96-box.x);box.h=Math.min(box.h,H*.6);
    const text=X.ko; const L=X.letter; const chars=[...text];
    const wrap=document.createElement('div'); wrap.dataset.unit='1'; wrap.dataset.role='레터링';
    wrap.style.cssText='position:absolute;left:'+box.x+'px;top:'+box.y+'px;width:'+box.w+'px;height:'+box.h+'px;display:flex;align-items:center;justify-content:'+(L.align||'flex-start')+';z-index:2';
    const inner=document.createElement('div'); inner.style.cssText="font-family:"+L.font+",'Noto Sans KR',sans-serif;font-weight:"+(L.weight||400)+";color:"+ink+";line-height:1.05;white-space:nowrap;letter-spacing:"+(L.track||'-0.03em')+";display:flex;flex-wrap:wrap;align-items:flex-end;";
    const words=text.split(' '); let ci=0;
    const mk=(ch,i)=>{const sp=document.createElement('span');sp.textContent=ch;sp.style.display='inline-block';
      if(L.tech==='bounce'){sp.style.transform='translateY('+(Math.sin(i*1.7)*.09).toFixed(3)+'em) rotate('+(Math.sin(i*2.3)*6).toFixed(1)+'deg) scale('+(1+Math.sin(i*1.1)*.1).toFixed(2)+')'}
      if(L.tech==='stair'){sp.style.transform='translateY('+(i*.12).toFixed(2)+'em)'}
      if(L.tech==='cells'){const on=i%2===0;sp.style.cssText+=';width:1.18em;height:1.18em;display:inline-grid;place-items:center;margin:.03em;border-radius:'+L.radius+';background:'+(on?ink:acc)+';color:'+bg+';font-size:.8em'}
      if(L.tech==='tall'){sp.style.transform='scaleY(1.45)';sp.style.transformOrigin='bottom';sp.style.marginTop='.45em'}
      if(L.tech==='outline'&&i%2===1){sp.style.color='transparent';sp.style.webkitTextStroke='.035em '+ink}
      if(L.tech==='accentlast'&&i>=chars.length-2){sp.style.color=acc}
      if(L.tech==='arc'){const mid=(chars.length-1)/2,k=i-mid;sp.style.transform='translateY('+(k*k*.035).toFixed(3)+'em) rotate('+(k*4.5).toFixed(1)+'deg)'}
      if(L.tech==='neon'||L.tech==='neonbox'){const nc=L.neon||acc;sp.style.color=L.core;sp.style.textShadow='0 0 .03em #fff,0 0 .08em '+nc+',0 0 .2em '+nc+',0 0 .45em '+nc+',0 0 .9em '+nc}
      return sp};
    if(L.tech==='bigfirst'&&chars.length>=3){
      const a=document.createElement('span');a.textContent=chars[0];a.style.cssText='font-size:2.3em;line-height:.9;color:'+acc+';margin-right:.08em';
      const b=document.createElement('span');b.style.cssText='display:flex;flex-direction:column;justify-content:center;line-height:1.02';
      const rest=chars.slice(1).join('').trim().split(' ');const half=Math.ceil(rest.length/2);
      [rest.slice(0,half).join(' '),rest.slice(half).join(' ')].filter(Boolean).forEach(t=>{const d=document.createElement('span');d.textContent=t.length?t:chars.slice(1).join('');b.appendChild(d)});
      if(rest.length===1){b.innerHTML='';const t=chars.slice(1).join('');[t.slice(0,Math.ceil(t.length/2)),t.slice(Math.ceil(t.length/2))].filter(Boolean).forEach(q=>{const d=document.createElement('span');d.textContent=q;b.appendChild(d)})}
      inner.style.alignItems='center';inner.appendChild(a);inner.appendChild(b);
    } else if(L.tech==='slice'){
      inner.style.position='relative';const base=document.createElement('span');base.textContent=text;inner.appendChild(base);
      const top=document.createElement('span');top.textContent=text;top.setAttribute('aria-hidden','true');top.style.cssText='position:absolute;left:.07em;top:0;color:'+acc+';clip-path:polygon(0 0,100% 0,100% 47%,0 53%)';inner.appendChild(top);
    } else {
      words.forEach((w,wi)=>{const g=document.createElement('span');g.style.cssText='display:inline-flex;align-items:flex-end;white-space:nowrap;margin-right:'+(L.tech==='cells'?'.15em':'.22em');
        for(const ch of [...w])g.appendChild(mk(ch,ci++));inner.appendChild(g);
        if(L.motif&&wi<words.length-1){const m=document.createElement('span');m.setAttribute('aria-hidden','true');m.style.cssText='display:inline-block;width:.55em;height:.55em;margin:0 .2em .25em 0;background:'+acc+';'+L.motif;inner.appendChild(m)}});
      if(words.length>1&&box.h>box.w*.35)inner.style.flexDirection='column',inner.style.alignItems=L.align==='center'?'center':'flex-start';
    }
    if(L.tech==='neonbox'){const nc=L.neon||acc;inner.style.border='.06em solid '+L.core;inner.style.borderRadius='.35em';inner.style.padding='.18em .32em';inner.style.boxShadow='0 0 .1em '+nc+',0 0 .35em '+nc+',inset 0 0 .1em '+nc+',inset 0 0 .3em '+nc}
    wrap.appendChild(inner);sec.appendChild(wrap);title.style.visibility='hidden';
    // 네온: 영문 제목도 같은 빛으로(Tilt Neon)
    if(L.tech==='neon'||L.tech==='neonbox'){const nc=L.neon||acc;for(const e of sec.querySelectorAll('[data-role="영문"]')){e.style.fontFamily="'Tilt Neon',sans-serif";e.style.color=L.core;e.style.textShadow='0 0 .04em #fff,0 0 .15em '+nc+',0 0 .4em '+nc}}
    // 맞추기: 상자 안에 들어가는 가장 큰 크기
    let f=box.h*.9;inner.style.fontSize=f+'px';let g=0;
    while((inner.scrollWidth>box.w+2||inner.getBoundingClientRect().height>box.h*1.05)&&f>8&&g++<80){f*=.95;inner.style.fontSize=f+'px'}
    log.push('레터링:'+L.tech+'/'+L.font.replace(/'/g,'')+'('+Math.round(f)+'px)');
    window.__letterPx=f;
  }
  // 2-1) 영문 필기체: 짧은 영문 제목만, 첫 글자만 대문자로, 상자를 넘으면 줄인다
  if(X.script){for(const e of sec.querySelectorAll('[data-role="영문"]')){const t0=e.textContent.trim();if(!t0||t0.length>22||e.closest('[data-unit]'))continue;
    const nodes=[...e.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim());if(nodes.length!==1)continue;
    nodes[0].textContent=nodes[0].textContent.toLowerCase().replace(/(^|\s)([a-z])/g,(m,a,b)=>a+b.toUpperCase());
    const fs0=parseFloat(getComputedStyle(e).fontSize);e.style.fontFamily=X.script+",cursive";e.style.textTransform='none';e.style.letterSpacing='0';e.style.fontWeight='400';e.style.whiteSpace='nowrap';e.style.fontSize=(fs0*1.35)+'px';e.style.lineHeight='1.2';
    const R=()=>{const r=e.getBoundingClientRect();return r.right>S.right-W*.03||r.left<S.left+W*.03||e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'};let f=fs0*1.35,g=0;while(R()&&g++<40){f*=.94;e.style.fontSize=f+'px'}
    log.push('필기체:'+X.script.replace(/'/g,'')+'('+Math.round(f)+'px)')}}
  // 3) 장식 도형(뒤에 깔기)
  for(const d of X.deco||[]){const el=document.createElement('div');el.setAttribute('aria-hidden','true');const sz=W*d.size;
    el.style.cssText='position:absolute;z-index:-1;pointer-events:none;width:'+sz+'px;height:'+sz+'px;left:'+(d.x*W-sz/2)+'px;top:'+(d.y*H-sz/2)+'px;background:'+acc+';opacity:'+d.op+';'+d.css+(d.rot?';rotate:'+d.rot+'deg':'');sec.appendChild(el);log.push('장식:'+d.kind)}
  // 4) 좌우 뒤집기: 판 전체를 뒤집고, 글자 덩어리는 다시 뒤집어 읽히게
  if(X.mirror&&sec.querySelector('h1 svg,h2 svg,h3 svg'))X.mirror=false;
  if(X.mirror){
    sec.style.setProperty('transform','scaleX(-1)','important'); // 틀 CSS의 transform:none!important를 이긴다
    const isText=(el)=>[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
    const blocks=new Set();
    for(const el of sec.querySelectorAll('*')){if(!isText(el)&&el.tagName.toLowerCase()!=='svg')continue;if(el.tagName.toLowerCase()==='svg'&&!el.querySelector('text'))continue;
      let b=el.closest('[data-unit]')||el; if(!b.dataset.unit){while(b.parentElement&&b.parentElement!==sec&&getComputedStyle(b).display.startsWith('inline'))b=b.parentElement;}
      if(b.closest('svg')&&b.tagName.toLowerCase()!=='svg')b=b.closest('svg');blocks.add(b)}
    const list=[...blocks].filter(b=>![...blocks].some(o=>o!==b&&o.contains(b)));
    for(const b of list){const t=getComputedStyle(b).transform;b.style.transform=(t==='none'?'':t+' ')+'scaleX(-1)'}
    log.push('뒤집기');
  }
  return log;
}`;

// ---- 주제 묶음: 레퍼런스의 원래 주제(이름·설명 글)와 가까운 주제끼리만 짝짓는다(12/13: 주제와 상관없는 디자인이 많음) ----
const FAM = {
  music: { kw: /음악|공연|레코드|음반|클럽|디스코|파티|라인업|페스티벌|축제|사중주|전자|밴드|LP|바이닐|DJ|주파수|야간|노래|소리/, themes: ['hiphop', 'club', 'rock-fest', 'classical'] },
  sport: { kw: /러닝|마라톤|트레일|달리|농구|경기|서핑|클라이밍|볼더|스키|운동|km|레이스|기록/, themes: ['running', 'ski'] },
  food: { kw: /빵|베이커리|카페|커피|버거|젤라또|메뉴|국밥|레스토랑|다방|와인|식탁|소금|음식|맥주|브런치|디저트|굴|레시피/, themes: ['bakery', 'coffee', 'wine', 'beer'] },
  outing: { kw: /장터|마켓|시장|팝업|여행|바다|섬|캠핑|피크닉|단풍|여름|겨울|봄|크리스마스|벼룩|산책|해변|승선/, themes: ['flea', 'christmas', 'blossom', 'camping', 'travel'] },
  culture: { kw: /전시|책|서점|강연|건축|영화|상영|사진|공예|출판|편지|시|도서|필름|극장|미술|갤러리|아카이브|연혁|수료/, themes: ['book', 'photo-exhibit', 'architecture', 'film', 'classical'] },
  tech: { kw: /콘퍼런스|컨퍼런스|해커톤|기술|앱|출시|데이터|리포트|핀테크|제품|인프라|코딩|빌드|인포그래픽|통계/, themes: ['tech'] },
  life: { kw: /요가|반려|입양|옷|패션|꽃|정원|식물|물|명상|건강|세일|할인|의복|컬렉션|뷰티/, themes: ['yoga', 'pets', 'fashion', 'flower'] },
};
const THEME_FAM = {}; for (const [k, v] of Object.entries(FAM)) for (const t of v.themes) (THEME_FAM[t] ||= []).push(k);
for (const t of themes) if (t.fam && !THEME_FAM[t.id]) THEME_FAM[t.id] = [t.fam];
for (const ref of refs) { const txt = (ref.name || '') + ' ' + (ref.point || ''); ref.fams = Object.entries(FAM).filter(([, v]) => v.kw.test(txt)).map(([k]) => k); }
// 컨셉 레퍼런스(set-K): 그림(트리·천막·먹산·식물·픽셀 인물 등)이 주제를 말하므로, 어울리는 주제를 손으로 정한다
const K_ONLY = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/templates/refs-k-topics.json'), 'utf8')).refs;
for (const ref of refs) if (K_ONLY[ref.id]) { ref.only = K_ONLY[ref.id]; ref.fams = []; }
// 9차 투표: 2번 이상 나와 하나도 안 뽑힌 틀은 빼고, 뽑힌 틀은 먼저
const SCORE = {}; { const pk = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/templates/picks-v9-2026-12-14.json'), 'utf8')).picks; const g9 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/templates/generated-v9-2026-12-13.json'), 'utf8')).items;
  for (const it of g9) { const s0 = (SCORE[it.ref] ||= { n: 0, g: 0 }); s0.n++; if (pk[it.id] === 'g') s0.g++; } }
const BANNED = new Set(Object.entries(SCORE).filter(([, v]) => v.n >= 2 && !v.g).map(([k]) => k));
refs.splice(0, refs.length, ...refs.filter((x) => !BANNED.has(x.id)));
const goodRate = (ref) => SCORE[ref.id] ? SCORE[ref.id].g / SCORE[ref.id].n : .35;
const fits = (ref, t) => ref.only ? ref.only.includes(t.id) : !ref.fams.length || (THEME_FAM[t.id] || []).some((f) => ref.fams.includes(f));
const ENERGY = Object.fromEntries(themes.map((t) => [t.id, t.energy]));
// 레터링 글꼴(읽히는 것만): 주제 묶음별
const LFONT = {
  // 12/14: 손글씨·붓글씨(나눔손글씨 펜·붓, 감자꽃, 개구, 연성, 동해독도) 추가 — 정적인 주제에서 제목을 손으로 쓴 느낌으로
  music: [["'Black Han Sans'", 400], ["'Dela Gothic One'", 400], ["'Do Hyeon'", 400]], sport: [["'Black Han Sans'", 400], ["'Dela Gothic One'", 400], ["'Noto Sans KR'", 900]],
  food: [["'Jua'", 400], ["'Bagel Fat One'", 400], ["'Black Han Sans'", 400], ["'Do Hyeon'", 400], ["'Gaegu'", 700], ["'Yeon Sung'", 400]], outing: [["'Jua'", 400], ["'Bagel Fat One'", 400], ["'Black Han Sans'", 400], ["'Dela Gothic One'", 400], ["'Gamja Flower'", 400], ["'Hi Melody'", 400]],
  culture: [["'Noto Serif KR'", 900], ["'Song Myung'", 400], ["'Noto Sans KR'", 900], ["'Nanum Brush Script'", 400], ["'Yeon Sung'", 400]], tech: [["'Noto Sans KR'", 900], ["'Dela Gothic One'", 400]], life: [["'Jua'", 400], ["'Noto Serif KR'", 900], ["'Bagel Fat One'", 400], ["'Nanum Pen Script'", 400], ["'Gaegu'", 700], ["'Gamja Flower'", 400]],
};
// 9차 투표: accentlast 11/26, bounce 5/10, tall 4/12, stair 4/14, outline 3/14, cells 2/9, bigfirst 2/9, slice 0/6
const LTECH = { dynamic: ['accentlast', 'accentlast', 'bounce', 'arc', 'stair', 'tall', 'outline'], mid: ['accentlast', 'accentlast', 'bounce', 'bounce', 'arc', 'tall', 'outline', 'cells'], static: ['accentlast', 'accentlast', 'bounce', 'arc', 'tall'] };
// 네온: 가는·둥근 획 글꼴(빛 번짐이 획을 따라가야 간판처럼 보인다)
// 전통 주제는 붓글씨
const BRUSH = new Set(['gugak', 'calligraphy', 'teahouse', 'chuseok', 'hansik', 'poetry', 'ceramics', 'sunrise', 'lantern', 'maple']);
const BRUSH_FONTS = [["'Nanum Brush Script'", 400], ["'East Sea Dokdo'", 400], ["'Song Myung'", 400]];
// 영문 필기체(읽히는 것만, 짧은 영문 제목에만, 대문자로만 쓰지 않음)
const SCRIPT_EN = { formal: ["'Great Vibes'", "'Allura'", "'Alex Brush'", "'Parisienne'", "'Petit Formal Script'"], casual: ["'Dancing Script'", "'Sacramento'", "'Cookie'", "'Kaushan Script'", "'Marck Script'"] };
const NEON_FONTS = [["'Gowun Dodum'", 400], ["'Jua'", 400], ["'Hi Melody'", 400], ["'Sunflower'", 500]];
const MOTIF = [SHAPES.circle(r), SHAPES.star(r), SHAPES.diamond(r), SHAPES.hexagon(r), SHAPES.burst(r)];
const LETTER_FONTS = 'family=Great+Vibes&family=Allura&family=Alex+Brush&family=Parisienne&family=Petit+Formal+Script&family=Dancing+Script:wght@600&family=Sacramento&family=Cookie&family=Kaushan+Script&family=Marck+Script&family=Nanum+Pen+Script&family=Nanum+Brush+Script&family=Gaegu:wght@700&family=Gamja+Flower&family=Yeon+Sung&family=East+Sea+Dokdo&family=Gowun+Dodum&family=Hi+Melody&family=Sunflower:wght@500&family=Tilt+Neon&family=Black+Han+Sans&family=Dela+Gothic+One&family=Do+Hyeon&family=Jua&family=Bagel+Fat+One&family=Song+Myung&family=Noto+Serif+KR:wght@800;900&family=Noto+Sans+KR:wght@700;900&family=Instrument+Serif:ital@1&family=Bodoni+Moda:wght@800';

// ---- 후보 만들기 ----
const cands = [];
// 주제마다 PER장: 그 주제를 '이름으로 고른' 틀(set-K)을 먼저, 나머지는 묶음이 맞는 틀에서 덜 쓴 것부터
const PER = +(a.per || 6); const used = {};
const RUN = a.only ? themes.filter((t) => a.only.split(',').includes(t.id)) : themes; // --only: 모자란 주제만 다시
let n = 0;
for (const t of RUN) {
  const hasPhoto = (pool[t.id] || []).length > 0;
  const ok = refs.filter((ref) => fits(ref, t) && (hasPhoto || !ref.slots));
  const named = shuffle(ok.filter((ref) => ref.only)).sort((p, q) => goodRate(q) - goodRate(p)); const rest = shuffle(ok.filter((ref) => !ref.only)).sort((p, q) => (used[p.id] || 0) - (used[q.id] || 0) || goodRate(q) - goodRate(p));
  const chosen = [...named.slice(0, Math.ceil(PER / 2)), ...rest].slice(0, PER);
  for (const ref of chosen) { used[ref.id] = (used[ref.id] || 0) + 1; n++; makeCand(ref, t, n); }
}
function makeCand(ref, t, n) {
  const fam = (THEME_FAM[t.id] || ['life'])[0]; const en = ENERGY[t.id] || 'mid';
  const photos = shuffle((pool[t.id] || []).map((x) => x.file));
  // 변형 고르기: 도형·레터링은 자주, 뒤집기·장식은 가끔, 색 돌림은 적게(색칠놀이 지양)
  const X = { ko: t.ko };
  const motif = CONCEPTS[t.id]?.motif || [];
  const motifShape = () => { const k = pick(motif); return { kind: k, css: SHAPES[k](r), rot: en === 'static' ? 0 : Math.round((r() - .5) * 10) }; };
  if (r() < .45) { // 9차 투표: 도형 바꾸기 15/47로 낮음 → 덜 쓴다. 사진 칸에는 십자 모양을 쓰지 않는다(종교·의료 기호로 읽힘)
    let s1 = motif.length && r() < .5 ? motifShape() : pickShape(r, en, ['arch', 'cross']); if (s1.kind === 'cross') s1 = pickShape(r, en, ['arch', 'cross']); const s2 = pickShape(r, en, ['arch', 'cross', s1.kind]); X.shapes = [s1, s2]; }
  const cc = CONCEPTS[t.id]; const neonOk = cc?.bg === 'dark';
  if (neonOk && r() < .55) { // 네온 레터링: 어두운 바탕 주제(밤·클럽·포차·재즈·불꽃 등)
    const [font, weight] = pick(NEON_FONTS); const nh = (cc.colors || []).map((h) => [h, ...hexHsl(h)]).filter((x) => x[2] > .45).sort((p, q) => q[2] - p[2])[0];
    const neon = nh ? (() => { const [R, G, B] = toRgb(nh[1], Math.max(nh[2], .85), .58); return `rgb(${R},${G},${B})`; })() : 'rgb(255,60,170)';
    const core = nh ? (() => { const [R, G, B] = toRgb(nh[1], .6, .93); return `rgb(${R},${G},${B})`; })() : '#fff';
    X.letter = { font, weight, tech: r() < .45 ? 'neonbox' : 'neon', neon, core, radius: '0', motif: null, track: '0.02em', align: pick(['flex-start', 'center']) };
  } else if (r() < .7) { const [font, weight] = BRUSH.has(t.id) && r() < .6 ? pick(BRUSH_FONTS) : pick(LFONT[fam]); const tech = pick(LTECH[en]); X.letter = { font, weight, tech, radius: pick(['0', '50%', '22%']), motif: r() < .4 ? pick(MOTIF) : null, track: tech === 'cells' ? '0' : '-0.04em', align: pick(['flex-start', 'flex-start', 'center']) }; }
  if (en !== 'dynamic' && fam !== 'tech' && r() < .45) X.script = pick(['culture', 'life'].includes(fam) || en === 'static' ? SCRIPT_EN.formal.concat(SCRIPT_EN.casual) : SCRIPT_EN.casual);
  if (r() < .45) X.mirror = true;
  if (r() < .55) { const k = r() < .5 ? 1 : 2; X.deco = Array.from({ length: k }, () => { const sh = motif.length ? motifShape() : pickShape(r, en, ['rect', 'ticket']); return { kind: sh.kind, css: sh.css, rot: sh.rot, size: .2 + r() * .35, x: pick([.08, .92, .5, .85, .15]), y: pick([.1, .9, .5, .2, .8]), op: .18 + r() * .25 }; }); }
  const recolor = r() < .3;
  if (!X.shapes && !X.letter && !X.mirror && !X.deco && !X.script) X.mirror = true; // 최소 한 가지는 바꾼다
  cands.push({ id: PFX + String(n).padStart(3, '0'), ref, theme: t, photos, recolor, X });
}

// ---- 그리기·검수 ----
let b = await openBrowser(); // 메모리가 새지 않도록 60장마다 브라우저를 새로 연다
let done = 0;
for (const c of cands) {
  if (done && done % 60 === 0 || !b.isConnected()) { await b.close().catch(() => {}); b = await openBrowser(); }
  const { ref, theme: t } = c;
  let html = fs.readFileSync(ref.file, 'utf8'); const html0 = html;
  const css = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
  const rh = refAccentHue(css); const ph = photoHue(t, c.photos.slice(0, 3));
  c.delta = 0; c.concept = CONCEPTS[t.id]?.key || null;
  html = conceptRecolor(html, CONCEPTS[t.id]);
  // 사진 칸 채우기
  const slotCss = `section.tpl,section.tpl *{word-break:keep-all!important;overflow-wrap:normal!important;hyphens:manual!important}.slot.fill{background-size:cover!important;background-position:center!important}.slot.fill::before,.slot.fill::after{display:none!important}`;
  const fillJs = `const ps=${JSON.stringify(c.photos.map((f) => pathToFileURL(path.resolve(ROOT, f)).href))};[...document.querySelectorAll('.slot')].forEach((s,i)=>{if(s.hidden)return;s.classList.add('fill');s.style.backgroundImage='url("'+ps[i%ps.length]+'")';s.style.backgroundColor='transparent';});`;
  const T = { ko: t.ko, en: t.en, en2: t.sub, num: t.num || '01', date: t.date, place: t.place, price: t.price, sub: t.sub, extra: t.extra, items: t.items, desc: t.desc };
  html = html.replace('</style>', slotCss + '</style>').replace(/<script>document\.fonts\.ready[\s\S]*?<\/script>/, `<script>document.fonts.ready.then(()=>{${fillJs}window.__log=(${REPLACE})(${JSON.stringify(T)});document.fonts.load('400 40px "Black Han Sans"').then(()=>document.fonts.ready).then(()=>{window.__log=window.__log.concat((${TRANSFORM})(${JSON.stringify(c.X)}));document.body.dataset.ready=1})})</script>`);
  html = html.replace('</head>', `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${LETTER_FONTS}&display=swap"></head>`);
  const f = path.join(OUT, 'html', c.id + '.html'); fs.writeFileSync(f, html);
  try {
    const page = await b.newPage({ viewport: { width: ref.W, height: ref.H } });
    await page.goto(pathToFileURL(f).href, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 20000 });
    await page.waitForTimeout(300);
    c.log = await page.evaluate(() => window.__log || []);
    // 원래 레퍼런스 문구가 큰 글자로 남아 있으면(예: 책 주제에 'HANGANG HALF MARATHON') 버린다
    c.left = await page.evaluate(([segs, keep, W]) => {
      const S = new Set(segs), K = new Set(keep); const out = [];
      for (const el of document.body.querySelectorAll('*')) {
        const own = [...el.childNodes].filter((x) => x.nodeType === 3).map((x) => x.textContent).join('').replace(/\s+/g, ' ').trim();
        if (!own || !S.has(own) || K.has(own) || /^[A-Za-z]{1,6}[!.]?$/.test(own)) continue; /* TOTAL·SALE 같은 한 단어는 괜찮다 */ const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
        // 장식으로 숨긴(aria-hidden) 글자도 아주 크게 보이는 한글 두 글자 이상이면 원래 주제 문구가 남은 것(예: 타이포 틀의 '글자 한')
        const hidden = el.closest('[aria-hidden="true"]'); const big = parseFloat(cs.fontSize) >= W * (hidden ? .08 : .025);
        if (big && r.width > 2 && cs.visibility !== 'hidden' && +cs.opacity > .15 && (!hidden || /[가-힣]{1}/.test(own))) out.push(own);
      }
      return out;
    }, [refSegs(html0), [t.ko, t.en, t.sub, t.extra, t.place, t.date, t.price, t.desc, ...(t.items || [])].filter(Boolean).map((x) => String(x).replace(/\s+/g, ' ').trim()), ref.W]);
    // 바뀐 글자 그대로 굳혀서 검수(다시 바꾸지 않도록)
    const frozen = await page.evaluate(() => { document.querySelector('script:last-of-type')?.remove(); return '<!doctype html>' + document.documentElement.outerHTML; });
    await page.screenshot({ path: path.join(OUT, 'png', c.id + '.png') });
    await page.close();
    fs.writeFileSync(f, frozen.replace('<body', '<body data-ready="1"'));
    let q = await checkFile(b, f, { size: [ref.W, ref.H], outDir: path.join(OUT, 'qa') });
    let errs = q.issues.filter((i) => i.level === 'error');
    // 대비 고치기(12/13): 주제 색으로 칠한 뒤 글자와 바탕 밝기가 비슷해진 곳은, 글자 색만 주제의 '짙은 색↔밝은 색'으로 뒤집는다
    for (let pass = 0; pass < 2; pass++) {
    const low = errs.filter((i) => i.kind === '대비 부족' || i.kind === '검정 글자 가독성').map((i) => i.msg.match(/^"(.*)" (글자 대비|짙은 글자가)/)?.[1]).filter(Boolean);
    const forceLight = new Set(errs.filter((i) => i.kind === '검정 글자 가독성').map((i) => i.msg.match(/^"(.*)" 짙은/)?.[1]));
    if (!low.length || !CONCEPTS[t.id]) break;
    {
      const cc = CONCEPTS[t.id]; const ex = (hx, lo) => { const [h, s2, l] = hexHsl(hx); const [R, G, B] = toRgb(h, Math.min(s2, .5), lo ? Math.min(l, .14) : Math.max(l, .94)); return `rgb(${R},${G},${B})`; };
      const page = await b.newPage({ viewport: { width: ref.W, height: ref.H } });
      await page.goto(pathToFileURL(f).href, { waitUntil: 'networkidle' }); await page.evaluate(() => document.fonts.ready);
      // 1) 고칠 글자에 표시 2) 글자를 지운 화면을 찍어 글자 밑 바탕 밝기를 잰다 3) 바탕이 밝으면 짙은 색, 어두우면 밝은 색
      const rects = await page.evaluate((low) => {
        const out = [];
        for (const el of document.body.querySelectorAll('*')) {
          const own = [...el.childNodes].filter((x) => x.nodeType === 3).map((x) => x.textContent).join('').replace(/\s+/g, ' ').trim().slice(0, 60);
          if (!own || !low.includes(own)) continue;
          el.dataset.fix = out.length; const r = el.getBoundingClientRect(); out.push([r.left, r.top, r.right, r.bottom, own]);
        }
        return out;
      }, low);
      const fixTexts = rects.map((x) => x[4]);
      const hide = await page.addStyleTag({ content: '*{color:transparent!important;-webkit-text-fill-color:transparent!important;-webkit-text-stroke-color:transparent!important;text-shadow:none!important}' });
      const shot = PNG.sync.read(await page.screenshot()); await hide.evaluate((e) => e.remove());
      const lumAt = (x, y) => { x = Math.max(0, Math.min(shot.width - 1, x | 0)); y = Math.max(0, Math.min(shot.height - 1, y | 0)); const i = (y * shot.width + x) * 4; return (.299 * shot.data[i] + .587 * shot.data[i + 1] + .114 * shot.data[i + 2]) / 255; };
      const pick2 = rects.map(([x0, y0, x1, y1], ri) => { const v = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) v.push(lumAt(x0 + (x1 - x0) * (i + .5) / 6, y0 + (y1 - y0) * (j + .5) / 4)); v.sort((p, q2) => p - q2); const med = v[v.length >> 1], spread = v[Math.floor(v.length * .9)] - v[Math.floor(v.length * .1)]; return { dark: med > .5 && !forceLight.has(fixTexts[ri]), busy: spread > .35 }; });
      const n = await page.evaluate(([pk, dk, lt]) => {
        let n = 0;
        for (const el of document.querySelectorAll('[data-fix]')) {
          const p = pk[+el.dataset.fix]; const nc = p.dark ? dk : lt; const cs = getComputedStyle(el);
          const strokeOnly = /rgba\(0, 0, 0, 0\)|transparent/.test(cs.webkitTextFillColor) || cs.color === 'rgba(0, 0, 0, 0)';
          if (strokeOnly) { el.style.setProperty('-webkit-text-fill-color', nc, 'important'); el.style.setProperty('-webkit-text-stroke-color', nc, 'important'); }
          el.style.setProperty('color', nc, 'important'); el.style.setProperty('-webkit-text-fill-color', nc, 'important');
          el.style.setProperty('text-shadow', p.busy ? `0 0 .25em ${p.dark ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.55)'}` : 'none', 'important');
          if (+cs.opacity < .9) el.style.setProperty('opacity', '1', 'important');
          el.removeAttribute('data-fix'); n++;
        }
        return n;
      }, [pick2, ex(cc.dark, true), ex(cc.light, false)]);
      if (n) {
        const fz = await page.evaluate(() => '<!doctype html>' + document.documentElement.outerHTML);
        await page.screenshot({ path: path.join(OUT, 'png', c.id + '.png') }); fs.writeFileSync(f, fz);
        q = await checkFile(b, f, { size: [ref.W, ref.H], outDir: path.join(OUT, 'qa') }); errs = q.issues.filter((i) => i.level === 'error');
        c.log.push(`대비 고침:${n}곳`);
      }
      await page.close();
    }
    }
    c.qa = { pass: q.pass, errors: errs.length, warns: q.issues.length - errs.length, kinds: [...new Set(errs.map((i) => i.kind))] };
    // 제목을 못 찾았거나 거의 안 바뀐 틀은 떨어뜨린다
    if (!c.log.some((x) => x.startsWith('제목') || x.startsWith('영문'))) { c.qa.pass = false; c.qa.kinds.push('제목 못 찾음'); }
    if (c.log.some((x) => /^(제목|영문):.*줄임(4|5)\d%/.test(x)) && !c.X.letter) { c.qa.pass = false; c.qa.kinds.push('제목이 너무 줄어듦'); }
    if (c.left?.length) { c.qa.pass = false; c.qa.kinds.push('원래 문구 남음'); c.log.push('남은 문구:' + c.left.slice(0, 3).join(' / ')); }
    // 변형이 하나도 안 먹은 것(그대로 복사)은 버린다(운영자 12/13: 복사 붙여넣기 금지)
    if (!c.log.some((x) => /^(도형|레터링|장식|뒤집기|필기체)/.test(x))) { c.qa.pass = false; c.qa.kinds.push('변형 없음'); }
    const lp = c.log.find((x) => x.startsWith('레터링:')); if (lp && +lp.match(/\((\d+)px\)/)[1] < ref.W * (/cells|bigfirst/.test(lp) ? .09 : .07)) { c.qa.pass = false; c.qa.kinds.push('레터링이 너무 작음'); }
  } catch (e) { c.qa = { pass: false, errors: 1, warns: 0, kinds: ['그리기 실패: ' + String(e).slice(0, 60)] }; for (const ctx of b.contexts()) await ctx.close().catch(() => {}); }
  if (++done % 25 === 0) console.log('검수', done, '/', cands.length, '통과', cands.filter((x) => x.qa?.pass).length);
}
await b.close();

// ---- 주제 색 검수(12/13): 화면에서 '쓰면 안 되는 색'이 차지한 넓이, 바탕 밝기 ----
{
  const jobs = cands.filter((c) => c.qa?.pass && CONCEPTS[c.theme.id]).map((c) => ({ id: c.id, png: path.join(OUT, 'png', c.id + '.png'), ban: CONCEPTS[c.theme.id].ban, bg: CONCEPTS[c.theme.id].bg }));
  const py = `
import sys,json
from PIL import Image
import numpy as np
jobs=json.load(open(sys.argv[1]));out={}
for j in jobs:
  im=Image.open(j['png']).convert('RGB');im.thumbnail((160,160));a=np.asarray(im).astype(float)/255
  mx=a.max(2);mn=a.min(2);d=mx-mn;s=np.where(mx>0,d/np.maximum(mx,1e-6),0)
  r,g,b=a[...,0],a[...,1],a[...,2]
  h=np.where(d==0,0,np.where(mx==r,((g-b)/np.maximum(d,1e-6))%6,np.where(mx==g,(b-r)/np.maximum(d,1e-6)+2,(r-g)/np.maximum(d,1e-6)+4)))*60
  sat=(s>.3)&(mx>.22)
  bad=np.zeros_like(sat)
  for lo,hi in j['ban']: bad|=sat&(h>=lo)&(h<=hi)
  border=np.concatenate([a[:4].reshape(-1,3),a[-4:].reshape(-1,3),a[:,:4].reshape(-1,3),a[:,-4:].reshape(-1,3)])
  lum=float(np.median(border@[.299,.587,.114]))
  out[j['id']]={'ban':float(bad.mean()),'lum':lum}
print(json.dumps(out))`;
  const jf = path.join(OUT, 'colorjobs.json'); fs.writeFileSync(jf, JSON.stringify(jobs));
  const res = spawnSync('python3', ['-c', py, jf], { encoding: 'utf8', maxBuffer: 1 << 26 });
  const cr = res.status ? {} : JSON.parse(res.stdout);
  for (const c of cands) { const v = cr[c.id]; if (!v) continue; c.color = v; const cc = CONCEPTS[c.theme.id];
    if (v.ban > .12) { c.qa.pass = false; c.qa.kinds.push('주제와 안 맞는 색'); }
    if (cc.bg === 'dark' && v.lum > .62) { c.qa.pass = false; c.qa.kinds.push('주제는 어두운 바탕인데 밝음'); }
    if (cc.bg === 'light' && v.lum < .3) { c.qa.pass = false; c.qa.kinds.push('주제는 밝은 바탕인데 어두움'); } }
}

// ---- 빨간 동그라미(일장기 연상) 검수 ----
{
  const ps = cands.filter((c) => c.qa?.pass).map((c) => path.join(OUT, 'png', c.id + '.png'));
  for (let i = 0; i < ps.length; i += 200) {
    const res = spawnSync('python3', [path.join(ROOT, 'scripts/qa/redcircle.py'), ...ps.slice(i, i + 200)], { encoding: 'utf8', maxBuffer: 1 << 26 });
    const rc = res.status ? {} : JSON.parse(res.stdout);
    for (const c of cands) { const v = rc[path.join(OUT, 'png', c.id + '.png')]; if (v > 0) { c.qa.pass = false; c.qa.kinds.push('빨간 동그라미(일장기 연상)'); } }
  }
}

// ---- 고르기: 틀마다 고르게, 주제도 고르게 ----
const passed = cands.filter((c) => c.qa.pass);
// 주제마다 2장(서로 다른 틀). 이름으로 고른 틀 우선, 한 틀은 전체에서 4번까지
const TAKE = +(a.take || 2); const kept = []; const refUse = {};
for (const t of RUN) {
  const q = passed.filter((c) => c.theme.id === t.id).sort((p, q2) => (q2.ref.only ? 1 : 0) - (p.ref.only ? 1 : 0) || p.qa.warns - q2.qa.warns);
  const got = [];
  for (const c of q) { if (got.length >= TAKE) break; if (got.some((x) => x.ref.id === c.ref.id) || (refUse[c.ref.id] || 0) >= 4) continue; got.push(c); refUse[c.ref.id] = (refUse[c.ref.id] || 0) + 1; }
  kept.push(...got);
}
const byRef = refUse;
const items = kept.map((c) => ({ id: c.id, theme: c.theme.id, themeName: c.theme.ko, comp: c.ref.id, compName: `틀 ${c.ref.id} 변형`, concept: c.concept, transforms: c.log.filter((x) => /^(도형|레터링|장식|뒤집기|필기체)/.test(x)), size: `${c.ref.W}x${c.ref.H}`, ref: c.ref.id, refSet: c.ref.set, delta: c.delta, log: c.log, photos: c.photos.slice(0, 3), qa: c.qa, spec: { ref: c.ref.id, recolor: !!c.delta, X: c.X }, category: { genspark: '레퍼런스 1차', 'set-B': 'B안', 'set-C': 'C안', 'set-H': '핸드오프', 'set-K': '컨셉 60종' }[c.ref.set], fonts: { display: { family: c.ref.fonts.split(',')[0]?.trim() || '' }, korean: { family: c.ref.fonts.split(',')[1]?.trim() || '' } } }));
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify({ version: 10, made: new Date().toISOString(), seed: SEED, note: '주제 100가지 × 2장. 주제에 맞는 틀만 골라 변형(도형·레터링·뒤집기·장식)', count: cands.length, passed: passed.length, items }, null, 1));
fs.writeFileSync(path.join(OUT, 'all.json'), JSON.stringify(cands.map((c) => ({ id: c.id, ref: c.ref.id, theme: c.theme.id, delta: c.delta, log: c.log, qa: c.qa })), null, 1));
const kinds = {}; for (const c of cands) if (!c.qa.pass) for (const k of c.qa.kinds) kinds[k] = (kinds[k] || 0) + 1;
console.log(`끝: 후보 ${cands.length} 통과 ${passed.length} 고름 ${kept.length} 틀 ${Object.keys(byRef).length}/${refs.length}`, JSON.stringify(kinds));
