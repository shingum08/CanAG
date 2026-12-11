// 레이아웃 3차 — "자유 배치"(12/11 운영자: 사진 위치·모양이 다 거기서 거기) + "글자 연출"(폰트가 획일적)
// 고정 틀 대신 매번 사진 자리·크기·모양·기울기, 글 자리·정렬, 제목 연출을 새로 조합한다. 자동 검수가 걸러 낸다.
// ctx: layouts.mjs와 같음 (W,H,pal,f,fx,t,img,imgs,r,v, energy)

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
const between = (r, a, b) => a + r() * (b - a);
const R = Math.round;
import { headline, koLine, headPx, finishPal, mix } from './typeset.mjs';

// ---------- 사진 모양 ----------
function shapeCss(shape, w, h) {
  switch (shape) {
    case 'rounded': return `border-radius:${R(Math.min(w, h) * .06)}px`;
    case 'circle': return 'border-radius:50%';
    case 'arch': return `border-radius:${R(w / 2)}px ${R(w / 2)}px 0 0`;
    case 'pill': return `border-radius:${R(Math.min(w, h) / 2)}px`;
    case 'diag': return 'clip-path:polygon(0 0,100% 0,100% 82%,0 100%)';
    case 'diag2': return 'clip-path:polygon(0 12%,100% 0,100% 100%,0 100%)';
    case 'para': return 'clip-path:polygon(14% 0,100% 0,86% 100%,0 100%)';
    case 'corner': return 'clip-path:polygon(0 0,100% 0,100% 100%,18% 100%,0 82%)';
    default: return '';
  }
}

// ---------- 제목 연출 ----------
// 동적: skew(기울임), stretch(세로로 늘림), echo(외곽선 잔상), speed(속도 잔상), mixed(채움+외곽선), giant(화면 밖 거대 글자 배경)
// 정적: track(넓은 자간), italic(이탤릭 섞기), thin(가는 선 위아래)
export function pickTreatments(r, energy) {
  if (energy === 'static') return [pick(r, ['track', 'italic', 'thin', 'none', 'track'])];
  const pool = energy === 'dynamic' ? ['skew', 'stretch', 'echo', 'speed', 'mixed', 'giant', 'skew', 'echo'] : ['skew', 'mixed', 'stretch', 'track', 'giant', 'none'];
  const a = pick(r, pool); const b = r() < .45 ? pick(r, pool.filter((x) => x !== a && !(a === 'echo' && x === 'speed') && !(a === 'speed' && x === 'echo'))) : null;
  return [a, b].filter(Boolean);
}

function titleHtml(ctx, text, { w, h, color, align, treat, size }) {
  const { f, pal } = ctx; const T = new Set(treat);
  const lines = text.split(' ');
  const twoLine = lines.length > 1 && (h / w > .32);
  const words = twoLine ? [lines.slice(0, Math.ceil(lines.length / 2)).join(' '), lines.slice(Math.ceil(lines.length / 2)).join(' ')] : [text];
  const tr = [];
  if (T.has('skew')) tr.push('skewX(-11deg)');
  if (T.has('stretch')) tr.push('scaleY(1.28)');
  const outline = (c, wpx) => `color:transparent;-webkit-text-stroke:${wpx}px ${c}`;
  const sw = Math.max(2, R(ctx.W / 330));
  let shadow = '';
  if (T.has('speed')) shadow = `text-shadow:${[1, 2, 3, 4].map((i) => `${-i * R(ctx.W / 60)}px 0 0 ${color}${['55', '33', '22', '11'][i - 1]}`).join(',')};`;
  const inner = words.map((wd, i) => {
    let st = `display:block;white-space:nowrap;color:${color}`;
    if (T.has('mixed') && i === words.length - 1 && words.length > 1) st = `display:block;white-space:nowrap;${outline(color, sw)}`;
    if (T.has('italic') && i === words.length - 1) st += ';font-style:italic';
    return `<span style="${st}">${esc(wd)}</span>`;
  }).join('');
  // 늘림은 위로 28% 커지고, 기울임은 오른쪽으로 밀리므로 그만큼 상자를 줄여 둔다
  const top = T.has('stretch') ? '22%' : '0'; const right = T.has('skew') || T.has('speed') ? '12%' : '0'; const left = T.has('speed') ? '8%' : '0';
  const box = `position:absolute;top:${top};right:${right};bottom:0;left:${left}`;
  const tf = `transform:${tr.join(' ') || 'none'};transform-origin:${align === 'right' ? 'right' : 'left'} bottom`;
  const echo = T.has('echo') ? [2, 1].map((k) => `<div aria-hidden="true" class="echo" style="${box};translate:${k * R(ctx.W / 90)}px ${k * R(ctx.W / 90)}px;text-align:${align};font:${f.dispW} ${size}px/0.95 ${f.disp};${outline(pal.accent, sw)};${tf};opacity:${k === 2 ? .45 : .8};display:flex;flex-direction:column;justify-content:flex-end"><span style="display:block">${words.map((wd) => `<span style="display:block;white-space:nowrap">${esc(wd)}</span>`).join('')}</span></div>`).join('') : '';
  const track = T.has('track') ? 'letter-spacing:.14em;' : '';
  const thin = T.has('thin') ? `border-top:2px solid ${color};border-bottom:2px solid ${color};padding:${R(h * .04)}px 0;` : '';
  return `<div class="tbox" style="position:relative;width:100%;flex:1 1 ${h}px;min-height:${R(h * .45)}px">${echo}<div class="fit" style="${box};text-align:${align};font:${f.dispW} ${size}px/0.95 ${f.disp};${track}${thin}${shadow}${tf};display:flex;flex-direction:column;justify-content:flex-end"><span style="display:block">${inner}</span></div></div>
<script>(()=>{const s=document.currentScript.previousElementSibling;document.fonts.ready.then(()=>requestAnimationFrame(()=>{const fit=s.querySelector('.fit');for(const e of s.querySelectorAll('.echo'))e.style.fontSize=fit.style.fontSize||getComputedStyle(fit).fontSize}))})()</script>`;
}

// ---------- 자유 배치 ----------
export function freeLayout(ctx) {
  const { W, H, pal, f, t, r } = ctx; const energy = ctx.energy;
  const P = R(W * between(r, .05, .075));
  // 1) 사진 배치
  let arrs = energy === 'dynamic' ? ['full', 'full', 'half', 'block-bleed', 'band', 'tiles', 'block', 'card', 'polaroid', 'bignum'] : energy === 'static' ? ['block', 'half', 'block', 'tiles', 'band', 'full', 'card', 'card', 'polaroid', 'bignum'] : ['full', 'half', 'block', 'block-bleed', 'tiles', 'band', 'card', 'polaroid', 'bignum'];
  if (!t.num || String(t.num).length > 3) arrs = arrs.filter((x) => x !== 'bignum');
  if (ctx.rc?.tone === 'light') arrs = arrs.filter((x) => x !== 'full');
  if (ctx.rc?.tone === 'dark' && !ctx.palDark) arrs = ['full'];
  const arr = pick(r, arrs);
  const shapesFor = energy === 'dynamic' ? ['rect', 'diag', 'diag2', 'para', 'corner', 'rect'] : energy === 'static' ? ['rect', 'rounded', 'arch', 'circle', 'pill', 'rect'] : ['rect', 'rounded', 'arch', 'diag', 'pill', 'para'];
  let imgs = []; let free; let over = false; let overSide = 'bottom';
  if (arr === 'full') {
    imgs.push({ x: 0, y: 0, w: W, h: H, shape: 'rect' }); over = true; overSide = pick(r, ['bottom', 'top', 'left']);
    free = overSide === 'bottom' ? { x: P, y: R(H * .5), w: W - 2 * P, h: R(H * .5) - P } : overSide === 'top' ? { x: P, y: P, w: W - 2 * P, h: R(H * .48) } : { x: P, y: P, w: R(W * .62), h: H - 2 * P };
  } else if (arr === 'half') {
    const side = pick(r, ['top', 'bottom', 'left', 'right']); const k = between(r, .45, .62);
    const shape = pick(r, shapesFor.filter((s) => s !== 'circle'));
    if (side === 'top') { imgs.push({ x: 0, y: 0, w: W, h: R(H * k), shape: shape === 'diag2' ? 'diag' : shape }); free = { x: P, y: R(H * k) + R(P * .6), w: W - 2 * P, h: H - R(H * k) - R(P * 1.6) }; }
    if (side === 'bottom') { imgs.push({ x: 0, y: H - R(H * k), w: W, h: R(H * k), shape: shape === 'diag' ? 'diag2' : shape }); free = { x: P, y: P, w: W - 2 * P, h: H - R(H * k) - R(P * 1.6) }; }
    if (side === 'left') { imgs.push({ x: 0, y: 0, w: R(W * k), h: H, shape: 'rect' }); free = { x: R(W * k) + R(P * .7), y: P, w: W - R(W * k) - R(P * 1.7), h: H - 2 * P }; }
    if (side === 'right') { imgs.push({ x: W - R(W * k), y: 0, w: R(W * k), h: H, shape: 'rect' }); free = { x: P, y: P, w: W - R(W * k) - R(P * 1.7), h: H - 2 * P }; }
  } else if (arr === 'polaroid') {
    // 레퍼런스 R32·R34: 흰 테두리 사진 2~3장을 기울여 흩뿌림(절반은 종이테이프)
    ctx.tapeOn = r() < .55;
    const n = Math.min(ctx.imgs.length, pick(r, [2, 3, 3])); const top = r() < .6;
    const zone = top ? { x: P, y: P, w: W - 2 * P, h: R(H * .5) } : { x: P, y: R(H * .46), w: W - 2 * P, h: R(H * .5) - P };
    const pw = R(W * between(r, .4, .48)); const ph = R(pw * between(r, .95, 1.15));
    for (let i = 0; i < n; i++) {
      const fx = n === 2 ? [0.02, 0.5][i] : [0, .3, .56][i]; const fy = n === 2 ? [0.04, 0.28][i] : [.02, .3, .06][i];
      imgs.push({ x: R(zone.x + fx * zone.w), y: R(zone.y + fy * (zone.h - ph * .7)), w: pw, h: ph, shape: 'rect', rot: R(between(r, -9, 9)), polaroid: true, tape: ctx.tapeOn, src: ctx.imgs[i % ctx.imgs.length] });
    }
    free = top ? { x: P, y: R(H * .6), w: W - 2 * P, h: R(H * .4) - P } : { x: P, y: P, w: W - 2 * P, h: R(H * .4) };
  } else if (arr === 'bignum') {
    // 레퍼런스 R31·R15: 숫자 하나가 주인공 + 작은 사진
    const bw = R(W * between(r, .36, .46)); const shape = pick(r, ['circle', 'arch', 'rounded']); const bh = shape === 'circle' ? bw : R(bw * 1.2);
    const right = r() < .65; imgs.push({ x: right ? W - P - bw : P, y: P + R(H * .04), w: bw, h: bh, shape, shadow: true });
    ctx.bignum = { right, y: P, h: R(H * .5) };
    free = { x: P, y: R(H * .56), w: W - 2 * P, h: R(H * .44) - P };
  } else if (arr === 'card') {
    const bw = R(W * between(r, .44, .54)), bh = R(H * between(r, .36, .44)); const side = pick(r, ['r', 'r', 'l']);
    imgs.push({ x: side === 'r' ? W - P - bw : P, y: H - P - bh, w: bw, h: bh, shape: 'rounded', shadow: true });
    free = { x: P, y: P, w: W - 2 * P, h: H - P - bh - R(P * 1.4) };
  } else if (arr === 'block' || arr === 'block-bleed') {
    const bw = R(W * between(r, .5, .78)), shape = pick(r, shapesFor); const bh = shape === 'circle' ? bw : R(bw * between(r, .8, 1.35));
    const ax = pick(r, ['l', 'c', 'r']), ay = pick(r, ['t', 'm', 'b']);
    let x = ax === 'l' ? P : ax === 'r' ? W - P - bw : R((W - bw) / 2); let y = ay === 't' ? P : ay === 'b' ? H - P - bh : R((H - bh) / 2);
    if (arr === 'block-bleed') { if (ax === 'l') x = -R(bw * .12); if (ax === 'r') x = W - bw + R(bw * .12); if (ay === 't') y = -R(bh * .1); if (ay === 'b') y = H - bh + R(bh * .1); }
    const rot = energy !== 'static' && r() < .45 ? R(between(r, -6, 6)) : 0;
    imgs.push({ x, y, w: bw, h: bh, shape, rot, frame: energy === 'dynamic' && r() < .3 });
    // 남은 큰 빈 곳: 위·아래 중 큰 쪽, 아니면 옆
    const cand = [{ x: P, y: P, w: W - 2 * P, h: y - P * 1.6 }, { x: P, y: y + bh + P * .6, w: W - 2 * P, h: H - (y + bh) - P * 1.6 }, { x: P, y: P, w: x - P * 1.6, h: H - 2 * P }, { x: x + bw + P * .6, y: P, w: W - (x + bw) - P * 1.6, h: H - 2 * P }].filter((c) => c.w > W * .3 && c.h > H * .18);
    free = cand.sort((p, q) => q.w * q.h - p.w * p.h)[0];
    if (!free) { over = true; overSide = 'bottom'; free = { x: P, y: R(H * .55), w: W - 2 * P, h: R(H * .45) - P }; imgs[0] = { x: 0, y: 0, w: W, h: H, shape: 'rect' }; }
  } else if (arr === 'band') {
    const bh = R(H * between(r, .3, .42)); const y = R(between(r, .12, .5) * (H - bh));
    imgs.push({ x: 0, y, w: W, h: bh, shape: energy === 'static' ? 'rect' : pick(r, ['rect', 'diag', 'diag2']) });
    const above = y - P, below = H - (y + bh) - P;
    free = above > below ? { x: P, y: P, w: W - 2 * P, h: above - P * .6 } : { x: P, y: y + bh + P * .6, w: W - 2 * P, h: below - P * .6 };
  } else { // tiles
    const n = Math.min(ctx.imgs.length, pick(r, [2, 3, 3, 4])); const stripH = R(H * between(r, .4, .55)); const y = r() < .5 ? P : H - P - stripH;
    const gap = R(W * .02); const tw = R((W - 2 * P - gap * (n - 1)) / n);
    const stagger = energy !== 'static' && r() < .6;
    for (let i = 0; i < n; i++) imgs.push({ x: P + i * (tw + gap), y: y + (stagger ? R((i % 2) * stripH * .12) : 0), w: tw, h: stagger ? R(stripH * .88) : stripH, shape: energy === 'static' ? pick(r, ['rect', 'rounded', 'arch']) : 'rect', src: ctx.imgs[i % ctx.imgs.length] });
    free = y === P ? { x: P, y: y + stripH + P * .6, w: W - 2 * P, h: H - (y + stripH) - P * 1.6 } : { x: P, y: P, w: W - 2 * P, h: y - P * 1.6 };
  }
  if (!free || free.w < W * .3 || free.h < H * .16) { free = { x: P, y: R(H * .55), w: W - 2 * P, h: R(H * .45) - P }; over = true; overSide = 'bottom'; imgs = [{ x: 0, y: 0, w: W, h: H, shape: 'rect' }]; }

  // 2) 사진 그리기
  const imgHtml = imgs.map((m, i) => m.polaroid ? `<div style="position:absolute;left:${R(m.x)}px;top:${R(m.y)}px;width:${R(m.w)}px;height:${R(m.h)}px;background:#fbfaf6;padding:${R(m.w * .045)}px ${R(m.w * .045)}px ${R(m.w * .16)}px;box-shadow:6px 12px 24px rgba(0,0,0,.28);transform:rotate(${m.rot}deg)"><img src="${m.src || ctx.img}" style="width:100%;height:100%;object-fit:cover">${m.tape ? `<i style="position:absolute;left:50%;top:${-R(m.w * .05)}px;width:${R(m.w * .34)}px;height:${R(m.w * .1)}px;margin-left:${-R(m.w * .17)}px;background:rgba(246,232,196,.82);transform:rotate(${(i % 2 ? 4 : -5)}deg);box-shadow:0 1px 2px rgba(0,0,0,.15)"></i>` : ''}</div>` : `<div style="position:absolute;left:${R(m.x)}px;top:${R(m.y)}px;width:${R(m.w)}px;height:${R(m.h)}px;overflow:hidden;${shapeCss(m.shape, m.w, m.h)};${m.rot ? `transform:rotate(${m.rot}deg);` : ''}${m.frame ? `border:${R(W / 70)}px solid #fafaf8;box-shadow:10px 14px 0 rgba(0,0,0,.3);` : ''}${m.shadow ? 'box-shadow:0 30px 60px rgba(0,0,0,.28);' : ''}"><img src="${m.src || (i === 0 ? ctx.img : ctx.imgs[i % ctx.imgs.length])}" style="width:100%;height:100%;object-fit:cover"></div>`).join('');
  // 사진 위 글자면 읽히게 어둡게
  const shade = over ? `<div style="position:absolute;inset:0;background:linear-gradient(${overSide === 'bottom' ? '0deg' : overSide === 'top' ? '180deg' : '90deg'},rgba(0,0,0,.86) 0%,rgba(0,0,0,.72) ${overSide === 'left' ? 60 : 50}%,rgba(0,0,0,0) ${overSide === 'left' ? 92 : 80}%)"></div>` : '';
  const ink = over ? '#fafaf8' : pal.ink, acc = over ? pal.accentOnDark : pal.accent;

  // 3) 글 배치
  if (ctx.rc) return recipeText(ctx, { free, over, imgHtml, shade, ink, acc, arr, imgs, P });
  const align = energy === 'static' ? pick(r, ['left', 'center', 'left']) : pick(r, ['left', 'left', 'right', 'center']);
  const treat = pickTreatments(r, energy);
  const titleH = R(free.h * between(r, .42, .58)); const size = R(Math.min(titleH * (treat.includes('stretch') ? .5 : .62), W / 3));
  const giant = treat.includes('giant') ? `<div aria-hidden="true" style="position:absolute;left:${-R(W * .05)}px;top:${R(between(r, .05, .6) * H)}px;font:${f.dispW} ${R(H * .42)}px/0.8 ${f.disp};white-space:nowrap;color:${over ? '#ffffff' : pal.accent};opacity:.13;pointer-events:none">${esc(t.en.split(' ')[0])}</div>` : '';
  const speedLines = energy === 'dynamic' && ctx.t.id === 'running' ? `<div aria-hidden="true" style="position:absolute;inset:0;background:repeating-linear-gradient(-24deg,transparent 0 ${R(W / 18)}px,${acc}22 ${R(W / 18)}px ${R(W / 18) + 6}px);pointer-events:none"></div>` : '';
  const sub = `<div style="flex:none;font:600 ${R(W / 40)}px ${f.small};letter-spacing:.2em;color:${acc};margin-bottom:${R(free.h * .03)}px">${esc(t.sub)}</div>`;
  const title = titleHtml(ctx, t.en, { w: R(free.w), h: titleH, color: ink, align, treat, size });
  const koS = R(Math.min(W / 13, free.w / Math.max(5, t.ko.length * 1.05)));
  const ko = `<div style="flex:none;font:400 ${koS}px/1.15 ${f.ko};color:${acc};margin-top:${R(free.h * .04)}px;white-space:nowrap">${esc(t.ko)}</div>`;
  const infoS = R(W / 30);
  const info = `<div style="flex:none;margin-top:auto;padding-top:${R(free.h * .04)}px;color:${ink}"><div style="font:400 ${infoS}px/1.25 ${f.koRead}">${esc(t.date)}</div><div style="font:500 ${R(infoS * .62)}px/1.5 ${f.small};opacity:.92;margin-top:4px">${esc(t.place)} · ${esc(t.extra)}</div></div>`;
  const textBlock = `<div style="position:absolute;left:${R(free.x)}px;top:${R(free.y)}px;width:${R(free.w)}px;height:${R(free.h)}px;display:flex;flex-direction:column;text-align:${align};align-items:${align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start'}">${sub}${title}${ko}${info}</div>`;
  return { css: '', html: giant + imgHtml + shade + speedLines + textBlock, spec: { arr, shapes: imgs.map((m) => m.shape), align, treat, over } };
}

// 타이포 레시피로 글 놓기(4차~). 레시피가 글꼴·대소문자·자간·줄 간격·효과를 정하고, 색은 팔레트에서 온다.
function recipeText(ctx, { free, over, imgHtml, shade, ink, acc, arr, imgs, P }) {
  const { W, H, pal, f, t, r, rc } = ctx; const energy = ctx.energy;
  const p = finishPal({ bg: over ? '#141414' : pal.bg, ink, accent: acc });
  const align = rc.disp.case === 'stack' || rc.koHero ? 'left' : energy === 'static' ? pick(r, ['left', 'center', 'left']) : pick(r, ['left', 'left', 'right']);
  const items = align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start';
  const titleH = R(free.h * between(r, .48, .62));
  // 머리 선(레퍼런스 44장 대부분: 위에 두 꼬리표 + 선, 아래에 선 + 정보). 사진 위가 아니면 60%
  const mast = !over && r() < .6;
  const sub = mast
    ? `<div style="flex:none;align-self:stretch;display:flex;justify-content:space-between;gap:16px;font:700 ${R(W / 44)}px ${f.small};letter-spacing:.04em;color:${p.ink};border-bottom:2px solid ${p.ink};padding-bottom:${R(W / 70)}px;margin-bottom:${R(free.h * .05)}px;white-space:nowrap"><span>${esc(t.sub)}</span><span style="color:${p.muted};font-weight:500">${esc(t.place)}</span></div>`
    : `<div style="flex:none;font:500 ${R(W / 42)}px ${f.small};letter-spacing:.16em;color:${p.muted};margin-bottom:${R(free.h * .035)}px">${esc(t.sub)}</div>`;
  const box = (inner, px) => `<div class="tbox" style="position:relative;width:100%;flex:1 1 ${titleH}px;min-height:${R(titleH * .5)}px"><div class="fit" style="position:absolute;inset:0;font-size:${px}px;display:flex;flex-direction:column;justify-content:flex-end;text-align:${align}"><span style="display:block">${inner}</span></div></div>`;
  const grow = energy === 'dynamic' ? between(r, 1.05, 1.3) : between(r, .95, 1.12);
  let head;
  if (rc.koHero) {
    const en = `<div style="flex:none;font-size:${R(headPx(rc, W))}px;margin-bottom:${R(free.h * .02)}px">${headline(rc, t.en, p)}</div>`;
    head = en + box(koLine(rc, t.ko, p, 'font-size:1em'), R(W * rc.ko.size * grow));
    if (rc.scribble) head += `<svg aria-hidden="true" viewBox="0 0 400 40" preserveAspectRatio="none" style="flex:none;width:${R(free.w * between(r, .4, .65))}px;height:${R(W * .03)}px;margin-top:${R(W * .01)}px"><path d="M4 26 C60 6 110 34 170 18 S280 6 396 22" fill="none" stroke="${p.accent}" stroke-width="7" stroke-linecap="round"/></svg>`;
  } else {
    const koS = R(Math.min(W * .058, free.w / Math.max(5, t.ko.length * 1.05)));
    head = box(headline(rc, t.en, p), R(headPx(rc, W) * grow)) + `<div style="flex:none;margin-top:${R(free.h * .045)}px">${koLine(rc, t.ko, p, `font-size:${koS}px`)}</div>`;
  }
  const giant = energy === 'dynamic' && !over && r() < .25 ? `<div aria-hidden="true" style="position:absolute;left:${-R(W * .05)}px;top:${R(between(r, .3, .6) * H)}px;font:${rc.disp.w} ${R(H * .42)}px/0.8 ${rc.disp.f},sans-serif;white-space:nowrap;color:${p.accent};opacity:.1;pointer-events:none">${esc(t.en.split(' ')[0])}</div>` : '';
  const speedLines = energy === 'dynamic' && t.id === 'running' ? `<div aria-hidden="true" style="position:absolute;inset:0;background:repeating-linear-gradient(-24deg,transparent 0 ${R(W / 18)}px,${alpha2(p.accent)} ${R(W / 18)}px ${R(W / 18) + 6}px);pointer-events:none"></div>` : '';
  const infoS = R(W / 31);
  // 카드 구성에서 사진이 아래 한쪽을 차지하면 날짜는 사진 반대쪽 아래에
  const card = arr === 'card' ? imgs[0] : null;
  const infoHtml = `<div style="font:700 ${infoS}px/1.25 ${f.koRead};letter-spacing:-.02em;color:${p.ink}">${esc(t.date)}</div><div style="font:500 ${R(infoS * .64)}px/1.5 ${f.small};color:${p.muted};margin-top:6px">${esc(t.place)} · ${esc(t.extra)}</div>`;
  const ticket = !card && !over && !mast && r() < .35;
  const info = card ? '' : ticket
    ? `<div style="flex:none;margin-top:auto;align-self:stretch;text-align:left;border-top:3px dashed ${p.ink};background:${mix(p.bg, p.ink, .06)};padding:${R(W / 40)}px ${R(W / 34)}px">${infoHtml}</div>`
    : `<div style="flex:none;margin-top:auto;padding-top:${R(free.h * .04)}px;${mast ? `align-self:stretch;border-top:2px solid ${p.ink};text-align:left;` : ''}">${infoHtml}</div>`;
  const cardInfo = card ? `<div style="position:absolute;${card.x + card.w / 2 > W / 2 ? `left:${P}px` : `right:${P}px;text-align:right`};bottom:${P}px;width:${R(W - card.w - P * 2.6)}px">${infoHtml}</div>` : '';
  const textBlock = `<div style="position:absolute;left:${R(free.x)}px;top:${R(free.y)}px;width:${R(free.w)}px;height:${R(free.h)}px;display:flex;flex-direction:column;text-align:${align};align-items:${items}">${sub}${head}${info}</div>`;
  let glow = !over ? `<div aria-hidden="true" style="position:absolute;inset:0;background:radial-gradient(60% 45% at 78% 22%,${p.glow},transparent 70%),radial-gradient(50% 40% at 10% 90%,${p.glow},transparent 70%)"></div>` : '';
  // 2차 레퍼런스: 종이 무늬(모눈·줄·점), 햇살 무늬
  const deco0 = [];
  if (!over && !p.dark && r() < .28) {
    const k = pick(r, ['grid', 'lined', 'dots']); const c = alphaHex(p.ink, .09); const g = R(W / 22);
    const bg = k === 'grid' ? `repeating-linear-gradient(0deg,${c} 0 1px,transparent 1px ${g}px),repeating-linear-gradient(90deg,${c} 0 1px,transparent 1px ${g}px)` : k === 'lined' ? `repeating-linear-gradient(0deg,${c} 0 2px,transparent 2px ${R(g * 1.3)}px)` : `radial-gradient(${alphaHex(p.ink, .16)} 1.6px,transparent 2px) 0 0/${R(g * .7)}px ${R(g * .7)}px`;
    glow += `<div aria-hidden="true" style="position:absolute;inset:0;background:${bg}"></div>`; deco0.push(k);
  } else if (!over && energy !== 'static' && r() < .14) {
    glow += `<div aria-hidden="true" style="position:absolute;left:50%;top:40%;width:${R(H * 2)}px;height:${R(H * 2)}px;margin:${-R(H)}px 0 0 ${-R(H)}px;background:repeating-conic-gradient(${alphaHex(p.accent, .11)} 0 7deg,transparent 7deg 18deg);pointer-events:none"></div>`; deco0.push('sunburst');
  }
  // ---- 꾸밈(레퍼런스에서): 큰 숫자, 스티커, 안쪽 테두리선 ----
  const deco = [];
  let bignum = '';
  if (ctx.bignum) {
    const b = ctx.bignum; const outline = r() < .4;
    bignum = `<div aria-hidden="true" style="position:absolute;${b.right ? `left:${P}px` : `right:${P}px;text-align:right`};top:${b.y}px;height:${b.h}px;width:${R(W * .62)}px;display:flex;align-items:center;${b.right ? '' : 'justify-content:flex-end;'}font:${rc.disp.w} ${R(Math.min(b.h * .78, W * .62 / (String(t.num).length * .62)))}px/0.8 ${rc.disp.f},'Anton',sans-serif;letter-spacing:-0.04em;white-space:nowrap;${outline ? `color:transparent;-webkit-text-stroke:${R(W / 160)}px ${p.accent}` : `color:${p.accent}`}">${esc(t.num)}</div>`;
    deco.push('bignum');
  }
  let sticker = '';
  const m0 = imgs[0];
  if (t.num && !ctx.bignum && !over && m0 && m0.w < W * .9 && r() < .3) {
    const d = R(W * .17); const sx = Math.min(W - d - R(P * .4), Math.max(R(P * .4), R(m0.x + m0.w - d * .7))); const sy = Math.min(H - d - P, Math.max(R(P * .4), R(m0.y - d * .3)));
    const [rr, gg, bb] = [1, 3, 5].map((i) => parseInt(p.accent.slice(i, i + 2), 16)); const on = (rr * 299 + gg * 587 + bb * 114) / 1000 > 140 ? '#141414' : '#fafaf8';
    const star = r() < .5 ? 'clip-path:polygon(50% 0,62% 30%,91% 12%,81% 43%,100% 50%,80% 62%,90% 90%,61% 80%,50% 100%,39% 78%,9% 90%,21% 62%,0 50%,21% 39%,9% 10%,39% 24%);' : 'border-radius:50%;';
    sticker = `<div style="position:absolute;left:${sx}px;top:${sy}px;width:${d}px;height:${d}px;${star}background:${p.accent};color:${on};display:grid;place-items:center;transform:rotate(${R(between(r, -14, 14))}deg);font:${rc.disp.w} ${R(d * (String(t.num).length > 2 ? .26 : .36))}px/1 ${rc.disp.f},sans-serif;z-index:3">${esc(t.num)}</div>`;
    deco.push('sticker');
  }
  const frameLine = !over && r() < .2 ? `<div aria-hidden="true" style="position:absolute;inset:${R(P * .42)}px;border:2px solid ${p.ink};opacity:.55;pointer-events:none"></div>` : '';
  if (frameLine) deco.push('frame');
  return { css: '', html: glow + bignum + giant + imgHtml + shade + speedLines + frameLine + textBlock + cardInfo + sticker, spec: { arr, shapes: imgs.map((m) => m.shape), align, recipe: rc.id, over, deco: [...deco0, ...deco] } };
}
const alpha2 = (h) => h + '22';
const alphaHex = (h, a) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return `rgba(${r},${g},${b},${a})`; };
