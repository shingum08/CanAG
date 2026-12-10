// 템플릿 한 장을 열어 "뼈대" 숫자를 잰다. AI를 쓰지 않는다.
// 재는 것: 화면 나누기(구역 순서·단 수·큰 그림 위치), 글자 크기 비율, 여백, 색 비율, 밀도.
// PC 1440px, 모바일 390px 두 가지로 연다.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { openBrowser } from './browser.mjs';
export { IMAGE_TAGS } from './labels.mjs';

export const VIEWPORTS = { pc: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };
const MAX_SHOT_HEIGHT = 14000; // 너무 긴 페이지는 여기까지만 캡처

// ---------- 페이지 안에서 도는 측정 ----------
function inPageMeasure() {
  const vw = innerWidth, vh = innerHeight;
  const docH = Math.max(document.documentElement.scrollHeight, document.body?.scrollHeight || 0);
  const rect = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; };
  const cs = (e) => getComputedStyle(e);
  const visible = (e) => {
    const s = cs(e);
    if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false;
    const r = e.getBoundingClientRect();
    return r.width > 2 && r.height > 2;
  };
  const ownText = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').replace(/\s+/g, ' ').trim();
  const ATOMIC = new Set(['SECTION', 'HEADER', 'FOOTER', 'NAV', 'ARTICLE', 'ASIDE', 'FORM', 'MAIN_LEAF']);

  // 1) 구역 나누기: 화면 폭의 60% 이상, 높이 40px 이상인 덩어리를 위에서 아래로
  const isBlock = (c) => visible(c) && c.getBoundingClientRect().width >= vw * 0.6 && c.getBoundingClientRect().height >= 40;
  function split(el, depth) {
    const kids = [...el.children].filter(isBlock);
    if (!kids.length) return [el];
    if (kids.length === 1 && depth < 14 && !ATOMIC.has(kids[0].tagName)) return split(kids[0], depth + 1);
    if (kids.length === 1) return [kids[0]];
    const out = [];
    for (const k of kids) {
      const sub = [...k.children].filter(isBlock);
      if (!ATOMIC.has(k.tagName) && sub.length >= 2 && ownText(k).length < 20 && depth < 14) out.push(...split(k, depth + 1));
      else out.push(k);
    }
    return out;
  }
  let blocks = split(document.body, 0).filter((e) => e !== document.body || true);
  // 안에 든 것 제거 + 위치순 정렬
  blocks = blocks.filter((b) => !blocks.some((o) => o !== b && o.contains(b)));
  blocks.sort((a, b) => rect(a).y - rect(b).y);

  // 그림 영역(사진·영상·배경 그림)
  const imgRects = [];
  const imgEls = [];
  for (const e of document.querySelectorAll('*')) {
    const tag = e.tagName;
    if (tag === 'PICTURE' && e.querySelector('img')) continue; // 안의 img로 센다
    if (!visible(e)) continue;
    const r = rect(e);
    if (r.w < 60 || r.h < 60) continue;
    const isMedia = ['IMG', 'VIDEO', 'PICTURE', 'CANVAS', 'IFRAME'].includes(tag) || (tag === 'svg' && r.w >= 120);
    const bgi = isMedia ? '' : cs(e).backgroundImage;
    const bg = !isMedia && bgi.includes('url(');
    if (isMedia || bg) { imgRects.push({ ...r, kind: isMedia ? tag.toLowerCase() : 'bg' }); imgEls.push({ el: e, bgi }); }
  }
  const overlap = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

  // ---- 사진 처리: 사진 하나하나를 어떻게 다뤘는지 (모양·겹침·색·틀) ----
  const transparent = (c) => !c || c === 'transparent' || /rgba\([^)]*,\s*0(\.0+)?\)$/.test(c);
  const alphaOf = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return 0; const p = m[1].split(',').map((x) => parseFloat(x)); return p.length > 3 ? p[3] : 1; };
  const radiusRatio = (el, r) => {
    const v = cs(el).borderTopLeftRadius || '0px';
    const n = parseFloat(v) || 0;
    const px = v.includes('%') ? (n / 100) * Math.min(r.w, r.h) : n;
    return px / Math.max(1, Math.min(r.w, r.h));
  };
  const similar = (a, b) => Math.abs(a.w - b.w) <= Math.max(a.w, b.w) * 0.25 && Math.abs(a.h - b.h) <= Math.max(a.h, b.h) * 0.25;
  const angleOf = (t) => { const m = t.match(/matrix\(([^)]+)\)/); if (!m) return 0; const [a, b, c, d] = m[1].split(',').map(parseFloat); const rot = Math.atan2(b, a) * 180 / Math.PI; const skew = Math.abs(a * c + b * d) > 0.03 ? 5 : 0; return Math.max(Math.abs(rot), skew); };
  const imgInfo = [];
  imgEls.forEach(({ el, bgi }, k) => {
    const r = imgRects[k];
    if (r.w < 120 || r.h < 90) return; // 로고·아이콘은 뺀다
    const chain = [el];
    for (let p = el.parentElement, i = 0; p && i < 3; p = p.parentElement, i++) chain.push(p);
    const near = chain.filter((x, i) => i === 0 || similar(rect(x), r)); // 사진과 거의 같은 크기의 감싸개
    let radius = 0, shaped = false, shadow = false, frame = false, rotated = 0, filter = '', blend = false, op = 1;
    for (const x of near) {
      const s = cs(x);
      if (x === el || s.overflow !== 'visible' || s.overflowX !== 'visible') radius = Math.max(radius, radiusRatio(x, r));
      if ((s.clipPath && s.clipPath !== 'none') || (s.maskImage && s.maskImage !== 'none') || (s.webkitMaskImage && s.webkitMaskImage !== 'none')) shaped = true;
      if (s.boxShadow && s.boxShadow !== 'none') shadow = true;
      if (/drop-shadow/.test(s.filter)) shadow = true;
      if (parseFloat(s.borderTopWidth) >= 3 && !transparent(s.borderTopColor)) frame = true;
    }
    for (const x of chain.slice(0, 3)) {
      const s = cs(x);
      rotated = Math.max(rotated, angleOf(s.transform || ''));
      if (s.filter && s.filter !== 'none' && !/drop-shadow/.test(s.filter)) filter += s.filter + ' ';
      if (s.mixBlendMode && s.mixBlendMode !== 'normal') blend = true;
      op *= +s.opacity;
    }
    // 액자: 바로 위 감싸개가 사진보다 조금 크고 배경색이 있음(폴라로이드식 여백)
    const par = el.parentElement;
    if (par) { const pr = rect(par), ps = cs(par); if (pr.w > r.w + 8 && pr.w < r.w * 1.35 && pr.h > r.h + 8 && pr.h < r.h * 1.5 && !transparent(ps.backgroundColor)) frame = true; }
    // 색 덮기: 감싸개의 ::before/::after 또는 형제 상자가 사진을 70% 이상 덮고 배경이 있음
    let overlay = false;
    for (const x of chain) {
      for (const pseudo of ['::before', '::after']) {
        const s = getComputedStyle(x, pseudo);
        if (s.content === 'none' || s.content === 'normal') continue;
        if (s.position !== 'absolute' && s.position !== 'fixed') continue;
        if ((!transparent(s.backgroundColor) && alphaOf(s.backgroundColor) >= 0.12) || /gradient/.test(s.backgroundImage)) {
          const xr = rect(x); if (xr.w * xr.h >= r.w * r.h * 0.7 && overlap(xr, r) >= r.w * r.h * 0.6) overlay = true;
        }
      }
      if (overlay) break;
    }
    if (!overlay && par) {
      for (const sib of par.children) {
        if (sib === el || sib.contains(el)) continue;
        const s = cs(sib);
        if (s.position !== 'absolute') continue;
        if ((!transparent(s.backgroundColor) && alphaOf(s.backgroundColor) >= 0.12) || /gradient/.test(s.backgroundImage)) {
          if (overlap(rect(sib), r) >= r.w * r.h * 0.7) { overlay = true; break; }
        }
      }
    }
    if (bgi && /gradient/.test(bgi) && /url\(/.test(bgi)) overlay = true; // 배경 그림 위에 그라데이션을 겹친 경우
    const src = el.tagName === 'IMG' ? (el.currentSrc || el.src || '') : (bgi.match(/url\(["']?([^"')]+)/)?.[1] || '');
    const ext = (src.split('?')[0].match(/\.(svg|png|webp|jpe?g|gif|avif)$/i)?.[1] || (el.tagName === 'svg' ? 'svg' : '')).toLowerCase();
    imgInfo.push({
      k, x: r.x, y: r.y, w: r.w, h: r.h, kind: r.kind, ext,
      radius: +Math.min(0.5, radius).toFixed(3), shaped, shadow, frame, rotated: +rotated.toFixed(1),
      filter: filter.trim().slice(0, 60), blend, opacity: +op.toFixed(2), overlay,
      fullBleed: r.w >= vw * 0.98,
      textChars: 0,
    });
  });
  // 사진 위에 놓인 글자 수
  {
    const tnodes = [];
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
    for (let e = tw.currentNode; e; e = tw.nextNode()) { const t = ownText(e); if (t && visible(e)) { const r0 = rect(e); tnodes.push({ cx: r0.x + r0.w / 2, cy: r0.y + r0.h / 2, n: t.length }); } }
    for (const im of imgInfo) for (const t of tnodes) if (t.cx > im.x && t.cx < im.x + im.w && t.cy > im.y && t.cy < im.y + im.h) im.textChars += t.n;
  }
  // 사진끼리 겹침 (한쪽이 다른 쪽을 통째로 품은 것은 제외: 배경 위 사진 등)
  let overlapPairs = 0;
  const fg = imgInfo.filter((i) => i.kind !== 'bg');
  for (let a = 0; a < fg.length; a++) for (let b = a + 1; b < fg.length; b++) {
    const A = fg[a], B = fg[b];
    const o = overlap(A, B), small = Math.min(A.w * A.h, B.w * B.h);
    if (o > small * 0.12 && o < small * 0.9) overlapPairs++;
  }

  // 글자들
  const texts = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
  for (let e = walker.currentNode; e; e = walker.nextNode()) {
    if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'svg'].includes(e.tagName)) continue;
    const t = ownText(e);
    if (!t || !visible(e)) continue;
    const s = cs(e);
    const r = rect(e);
    texts.push({ el: e, chars: t.length, size: parseFloat(s.fontSize), weight: +s.fontWeight || 400,
      family: s.fontFamily.split(',')[0].replace(/["']/g, '').trim(), align: s.textAlign, upper: s.textTransform === 'uppercase', y: r.y, x: r.x, w: r.w });
  }

  // 단 수: 같은 부모 아래에서 나란히 놓인 큰 상자의 개수 (최대값)
  function columnsOf(block) {
    const bw = block.getBoundingClientRect().width;
    let best = 1;
    const stack = [[block, 0]];
    while (stack.length) {
      const [el, d] = stack.pop();
      if (d > 7) continue;
      const kids = [...el.children].filter((c) => visible(c) && c.getBoundingClientRect().width >= bw * 0.14 && c.getBoundingClientRect().height >= 40);
      if (kids.length >= 2) {
        // 첫 줄(top이 가장 작은 것과 같은 높이)에 있는 상자 수
        const tops = kids.map((k) => k.getBoundingClientRect().top);
        const t0 = Math.min(...tops);
        const row = kids.filter((k) => Math.abs(k.getBoundingClientRect().top - t0) < 12);
        const lefts = new Set(row.map((k) => Math.round(k.getBoundingClientRect().left / 8)));
        best = Math.max(best, Math.min(lefts.size, 8));
      }
      for (const k of kids) stack.push([k, d + 1]);
    }
    return best;
  }

  const sections = blocks.map((b, i) => {
    const r = rect(b);
    const area = Math.max(1, r.w * r.h);
    let imgArea = 0; for (const ir of imgRects) imgArea += overlap(r, ir);
    const inside = texts.filter((t) => b.contains(t.el));
    const chars = inside.reduce((s, t) => s + t.chars, 0);
    const heads = [...b.querySelectorAll('h1,h2,h3')].filter(visible);
    const topHead = heads.sort((a, c) => parseFloat(cs(c).fontSize) - parseFloat(cs(a).fontSize))[0];
    const buttons = [...b.querySelectorAll('button,a.button,a.btn,[class*="btn"],[class*="button"],input[type=submit]')].filter(visible).length;
    const inputs = [...b.querySelectorAll('input:not([type=hidden]):not([type=submit]),textarea,select')].filter(visible).length;
    const imgs = imgRects.filter((ir) => overlap(r, ir) > ir.w * ir.h * 0.5).length;
    const links = [...b.querySelectorAll('a')].filter(visible).length;
    const s = cs(b);
    const pos = s.position;
    // 큰 그림 위치(이 구역 안에서): 왼쪽/오른쪽/배경/위/없음
    let imgPos = 'none';
    // 그림의 절반 이상이 이 구역 안에 있어야 이 구역의 그림으로 본다 (위에 겹친 메뉴가 첫 화면 사진을 가져가지 않게)
    const big = imgRects.filter((ir) => overlap(r, ir) > area * 0.12 && overlap(r, ir) > ir.w * ir.h * 0.5).sort((a, c) => c.w * c.h - a.w * a.h)[0];
    if (big) {
      if (big.w >= r.w * 0.85 && big.h >= r.h * 0.7) imgPos = 'background';
      else if (big.w >= r.w * 0.6) imgPos = big.y + big.h / 2 < r.y + r.h / 2 ? 'top' : 'bottom';
      else imgPos = big.x + big.w / 2 < r.x + r.w / 2 ? 'left' : 'right';
    }
    return {
      i, tag: b.tagName.toLowerCase(), y: Math.round(r.y), h: Math.round(r.h), hScreens: +(r.h / vh).toFixed(2),
      columns: columnsOf(b), imgShare: +Math.min(1, imgArea / area).toFixed(2), imgs, imgPos, chars, buttons, inputs, links,
      fixed: pos === 'fixed' || pos === 'sticky',
      topHeadSize: topHead ? Math.round(parseFloat(cs(topHead).fontSize)) : 0,
      topHeadTag: topHead ? topHead.tagName.toLowerCase() : null,
      align: topHead ? cs(topHead).textAlign : (inside[0]?.align || 'start'),
      padTop: Math.round(parseFloat(s.paddingTop)), padBottom: Math.round(parseFloat(s.paddingBottom)),
    };
  });

  // 메뉴: 모바일에서 숨긴 링크 + 메뉴 단추가 있으면 'hamburger'
  const navLinksVisible = [...document.querySelectorAll('nav a, header a')].filter(visible).length;
  const navLinksAll = document.querySelectorAll('nav a, header a').length;
  const menuToggle = [...document.querySelectorAll('[class*="toggle"],[class*="hamburger"],[aria-label*="menu" i],[href="#menu"],[class*="navbar-toggler"]')].some(visible);

  const fonts = new Map();
  for (const t of texts) fonts.set(t.family, (fonts.get(t.family) || 0) + t.chars);

  return {
    vw, vh, docH, overflowX: document.documentElement.scrollWidth > vw + 4,
    sections,
    texts: texts.map(({ el, ...t }) => t),
    imgRects,
    imgInfo,
    overlapPairs,
    nav: { linksVisible: navLinksVisible, linksAll: navLinksAll, menuToggle },
    fonts: [...fonts.entries()].sort((a, b) => b[1] - a[1]),
    title: document.title,
    // html.design 등에서 '미리보기 없음' 안내 화면이 뜨는 경우
    placeholder: /live preview is not available|preview is not available/i.test(document.body?.innerText || ''),
  };
}

// ---------- 화면 준비: 스크롤해서 늦게 나타나는 것까지 띄우기 ----------
async function settle(page) {
  await page.waitForTimeout(1200);
  await page.evaluate(async () => {
    const step = innerHeight * 0.8;
    const max = Math.min(document.documentElement.scrollHeight, 30000);
    for (let y = 0; y < max; y += step) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
    scrollTo(0, 0);
  });
  await page.addStyleTag({ content: '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition-duration:0s!important;transition-delay:0s!important;caret-color:transparent!important}' }).catch(() => {});
  await page.waitForTimeout(700);
}

// ---------- 캡처 픽셀로 색 비율 ----------
// ---------- 사진 하나하나의 픽셀: 사진인가 일러스트인가, 흑백·한 색조, 배경과 이어지나(누끼) ----------
function imagePixels(png, im) {
  const { width: W, height: H, data } = png;
  const px = (x, y) => { x = Math.max(0, Math.min(W - 1, Math.round(x))); y = Math.max(0, Math.min(H - 1, Math.round(y))); const i = (y * W + x) * 4; return [data[i], data[i + 1], data[i + 2]]; };
  if (im.y + im.h > H || im.w < 20 || im.h < 20) return null;
  const N = 28, ix = im.w * 0.04, iy = im.h * 0.04;
  const keys = new Map(); let satSum = 0, n = 0, hx = 0, hy = 0, hn = 0;
  for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) {
    const [r, g, bl] = px(im.x + ix + (im.w - 2 * ix) * (a + 0.5) / N, im.y + iy + (im.h - 2 * iy) * (b + 0.5) / N);
    const k = ((r >> 4) << 8) | ((g >> 4) << 4) | (bl >> 4);
    keys.set(k, (keys.get(k) || 0) + 1);
    const mx = Math.max(r, g, bl), mn = Math.min(r, g, bl), sat = mx ? (mx - mn) / mx : 0;
    satSum += sat; n++;
    if (sat > 0.15 && mx > 40) {
      let h; const d = mx - mn;
      if (mx === r) h = ((g - bl) / d) % 6; else if (mx === g) h = (bl - r) / d + 2; else h = (r - g) / d + 4;
      const ang = h * Math.PI / 3; hx += Math.cos(ang); hy += Math.sin(ang); hn++;
    }
  }
  const counts = [...keys.values()].sort((a, b) => b - a);
  const top5 = counts.slice(0, 5).reduce((s, c) => s + c, 0) / n;
  const uniq = keys.size / n;
  // 가장자리 안쪽과 바깥쪽 색이 같으면 배경과 이어진 그림(누끼·투명 배경)
  let same = 0, tot = 0;
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  for (let t = 0.1; t <= 0.9; t += 0.1) {
    const pairs = [
      [[im.x + im.w * t, im.y + 2], [im.x + im.w * t, im.y - 4]],
      [[im.x + im.w * t, im.y + im.h - 3], [im.x + im.w * t, im.y + im.h + 4]],
      [[im.x + 2, im.y + im.h * t], [im.x - 4, im.y + im.h * t]],
      [[im.x + im.w - 3, im.y + im.h * t], [im.x + im.w + 4, im.y + im.h * t]],
    ];
    for (const [a, b] of pairs) { if (b[0] < 0 || b[1] < 0 || b[0] >= W || b[1] >= H) continue; tot++; if (dist(px(...a), px(...b)) < 18) same++; }
  }
  // 모서리만 배경과 이어지고 변의 가운데는 다르면: 그림 파일 자체가 둥글게(원형) 잘려 있음
  const o = 5, ci = Math.min(im.w, im.h) * 0.04;
  const corner = [[im.x + ci, im.y + ci, im.x - o, im.y - o], [im.x + im.w - ci, im.y + ci, im.x + im.w + o, im.y - o], [im.x + ci, im.y + im.h - ci, im.x - o, im.y + im.h + o], [im.x + im.w - ci, im.y + im.h - ci, im.x + im.w + o, im.y + im.h + o]];
  const mid = [[im.x + im.w / 2, im.y + 2, im.x + im.w / 2, im.y - o], [im.x + im.w / 2, im.y + im.h - 3, im.x + im.w / 2, im.y + im.h + o], [im.x + 2, im.y + im.h / 2, im.x - o, im.y + im.h / 2], [im.x + im.w - 3, im.y + im.h / 2, im.x + im.w + o, im.y + im.h / 2]];
  const sameAt = (a) => a.filter(([x1, y1, x2, y2]) => x2 >= 0 && y2 >= 0 && x2 < W && y2 < H && dist(px(x1, y1), px(x2, y2)) < 18).length;
  const meanSat = satSum / n;
  const hueR = hn ? Math.hypot(hx, hy) / hn : 0;
  // 원시 숫자만 저장한다. 판정(사진/일러스트·누끼 등)은 classifyItem에서 — 나중에 기준만 바꿔 다시 판정할 수 있게.
  return {
    meanSat: +meanSat.toFixed(3), uniq: +uniq.toFixed(3), top5: +top5.toFixed(3), hueR: +hueR.toFixed(3), hueShare: +(hn / n).toFixed(3),
    edgeSame: tot ? +(same / tot).toFixed(3) : 0, edgeTot: tot, cornerSame: sameAt(corner), midSame: sameAt(mid),
  };
}

// 사진 하나 판정 (기준을 바꾸면 scripts/retag.mjs 로 전체를 다시 판정)
export function classifyItem(i) {
  if (i.uniq == null) return i;
  const jpg = /^jpe?g$/.test(i.ext || '');
  // jpg는 대개 사진. 색을 덮은 사진은 픽셀이 단조로워 보이므로 일러스트로 치지 않는다.
  i.illus = i.ext === 'svg' || (!i.overlay && (jpg ? i.uniq < 0.04 && i.top5 > 0.85 : i.uniq < 0.1 && i.top5 > 0.62));
  i.gray = !i.illus && i.meanSat < 0.07;
  i.tinted = !i.illus && ((i.uniq > 0.12 && i.hueShare > 0.6 && i.hueR > 0.93 && i.meanSat >= 0.15 && i.meanSat <= 0.75) || (i.overlay && i.hueShare > 0.5 && i.hueR > 0.85));
  i.cutout = i.edgeTot >= 12 && i.edgeSame >= 0.8 && !i.fullBleed && i.kind !== 'bg';
  i.bakedRound = i.cornerSame >= 3 && i.midSame <= 1 && i.kind !== 'bg';
  return i;
}

// 사진 목록 → 페이지 단위 사진 처리 숫자와 꼬리표
export function deriveImageDesign(items, overlapPairs = 0) {
  const ims = items.map(classifyItem);
  const n = ims.length;
  const share = (f) => (n ? +(ims.filter(f).length / n).toFixed(2) : 0);
  const areas = ims.map((i) => i.w * i.h).sort((a, b) => a - b);
  const med = areas.length ? areas[Math.floor(areas.length / 2)] : 0;
  const d = {
    count: n,
    illus: share((i) => i.illus), photo: share((i) => !i.illus),
    rounded: share((i) => i.radius >= 0.04 && i.radius < 0.4),
    circle: share((i) => i.radius >= 0.4 || (i.bakedRound && Math.abs(i.w - i.h) < Math.max(i.w, i.h) * 0.15)),
    shaped: share((i) => i.shaped),
    overlapPairs, rotated: share((i) => i.rotated > 1.5),
    textOn: share((i) => i.textChars >= 20), overlay: share((i) => i.overlay || i.blend || /sepia|hue-rotate|saturate|contrast|brightness/.test(i.filter || '')),
    gray: share((i) => i.gray || /grayscale/.test(i.filter || '')), tinted: share((i) => i.tinted), cutout: share((i) => i.cutout),
    shadow: share((i) => i.shadow || i.frame), fullBleed: share((i) => i.fullBleed), faded: share((i) => i.opacity < 0.95),
    portrait: share((i) => i.h > i.w * 1.15), square: share((i) => i.h <= i.w * 1.15 && i.h >= i.w * 0.87), landscape: share((i) => i.h < i.w * 0.87),
    sizeContrast: med ? +(areas[areas.length - 1] / med).toFixed(1) : 0,
  };
  const c = (k) => Math.round(d[k] * n); // 개수
  const tags = [];
  if (n <= 1) tags.push('none');
  if (c('circle') >= 2 || (n >= 2 && d.circle >= 0.3)) tags.push('circle');
  if (d.rounded >= 0.4 && n >= 2) tags.push('rounded');
  if (c('shaped') >= 1) tags.push('shaped');
  if (d.overlapPairs >= 1) tags.push('overlap');
  if (c('rotated') >= 1) tags.push('rotated');
  if (c('textOn') >= 2 || (n >= 2 && d.textOn >= 0.3)) tags.push('textOn');
  if (c('overlay') >= 1) tags.push('overlay');
  if (n >= 2 && d.gray >= 0.3) tags.push('gray');
  if (c('tinted') >= 2 && d.tinted >= 0.25) tags.push('tinted');
  if (c('cutout') >= 2 || (n >= 2 && d.cutout >= 0.3)) tags.push('cutout');
  if (n >= 2 && d.illus >= 0.4) tags.push('illus');
  if (n >= 2 && d.shadow >= 0.4) tags.push('shadow');
  if (c('fullBleed') >= 1) tags.push('fullBleed');
  if (n >= 3 && d.portrait >= 0.5) tags.push('portrait');
  if (n >= 3 && d.sizeContrast >= 8) tags.push('contrast');
  d.tags = tags;
  d.items = ims.map(({ k, x, y, ...rest }) => ({ ...rest, w: Math.round(rest.w), h: Math.round(rest.h) }));
  return d;
}

function imageDesign(raw, png) {
  const ims = (raw.imgInfo || []).slice(0, 80);
  for (const im of ims) Object.assign(im, imagePixels(png, im) || {});
  return deriveImageDesign(ims, raw.overlapPairs || 0);
}

function colorStats(pngBuf, imgRects, scaleY = 1) {
  const png = PNG.sync.read(pngBuf);
  const { width: W, height: H, data } = png;
  const masks = imgRects.map((r) => ({ x0: r.x, x1: r.x + r.w, y0: r.y * scaleY, y1: (r.y + r.h) * scaleY }));
  const inImg = (x, y) => masks.some((m) => x >= m.x0 && x < m.x1 && y >= m.y0 && y < m.y1);
  const bins = new Map();
  let n = 0, nImg = 0;
  const STEP = 3;
  for (let y = 0; y < H; y += STEP) {
    for (let x = 0; x < W; x += STEP) {
      if (inImg(x, y)) { nImg++; continue; }
      const i = (y * W + x) * 4;
      const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
      bins.set(key, (bins.get(key) || 0) + 1);
      n++;
    }
  }
  const total = n + nImg;
  const toRgb = (k) => [((k >> 8) & 15) * 17, ((k >> 4) & 15) * 17, (k & 15) * 17];
  const sorted = [...bins.entries()].sort((a, b) => b[1] - a[1]);
  // 비슷한 색 합치기
  const groups = [];
  for (const [k, c] of sorted) {
    const rgb = toRgb(k);
    const g = groups.find((g) => Math.hypot(g.rgb[0] - rgb[0], g.rgb[1] - rgb[1], g.rgb[2] - rgb[2]) < 48);
    if (g) g.count += c; else groups.push({ rgb, count: c });
  }
  groups.sort((a, b) => b.count - a.count);
  const hex = (rgb) => '#' + rgb.map((v) => v.toString(16).padStart(2, '0')).join('');
  const sat = ([r, g, b]) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b); return mx === 0 ? 0 : (mx - mn) / mx; };
  const lum = ([r, g, b]) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  const bg = groups[0] || { rgb: [255, 255, 255], count: 0 };
  const share = (c) => +(c / Math.max(1, total)).toFixed(3);
  const palette = groups.filter((g) => g.count / Math.max(1, total) >= 0.01).slice(0, 8).map((g) => ({ hex: hex(g.rgb), share: share(g.count) }));
  const accents = groups.filter((g) => g !== bg && sat(g.rgb) >= 0.35 && lum(g.rgb) > 0.12);
  const accentCount = accents.reduce((s, g) => s + g.count, 0);
  return {
    bg: hex(bg.rgb), bgShare: share(bg.count), bgLightness: +lum(bg.rgb).toFixed(2), dark: lum(bg.rgb) < 0.35,
    imageShare: share(nImg), accentShare: share(accentCount), accent: accents[0] ? hex(accents[0].rgb) : null,
    palette, paletteSize: palette.length,
  };
}

// ---------- 숫자 정리 ----------
function typeStats(texts) {
  const total = texts.reduce((s, t) => s + t.chars, 0) || 1;
  const bySize = new Map();
  for (const t of texts) { const k = Math.round(t.size); bySize.set(k, (bySize.get(k) || 0) + t.chars); }
  const sizes = [...bySize.entries()].sort((a, b) => b[1] - a[1]);
  const body = sizes[0]?.[0] || 16;
  const maxSize = Math.max(...texts.map((t) => t.size), body);
  const levels = sizes.filter(([, c]) => c / total >= 0.02).length;
  const weights = new Set(texts.filter((t) => t.chars >= 3).map((t) => Math.round(t.weight / 100) * 100));
  const center = texts.filter((t) => t.align === 'center').reduce((s, t) => s + t.chars, 0) / total;
  const upper = texts.filter((t) => t.upper).reduce((s, t) => s + t.chars, 0) / total;
  return {
    body, max: Math.round(maxSize), ratio: +(maxSize / body).toFixed(2), levels,
    scale: sizes.slice(0, 8).map(([s, c]) => ({ px: s, share: +(c / total).toFixed(3) })),
    weights: [...weights].sort((a, b) => a - b), centerShare: +center.toFixed(2), upperShare: +upper.toFixed(2), chars: total,
  };
}

function median(a) { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; }

function roleOf(s, i, all, vh) {
  if (s.tag === 'footer' || (i === all.length - 1 && s.links >= 3 && s.hScreens < 0.8)) return 'footer';
  if ((s.tag === 'nav' || s.tag === 'header') && s.h < vh * 0.25) return 'nav';
  if (i === 0 && s.h < vh * 0.2 && s.links >= 2) return 'nav';
  const earlyHero = all.slice(0, i).every((p) => p.h < vh * 0.25 || p.tag === 'nav');
  if (earlyHero && (s.topHeadTag === 'h1' || s.hScreens >= 0.55)) return 'hero';
  if (s.inputs >= 2) return 'form';
  if (s.hScreens < 0.2 && !s.topHeadTag) return 'strip'; // 로고 띠·짧은 알림 줄
  if (s.imgs >= 4 && s.imgShare >= 0.4) return 'gallery';
  if (s.columns >= 3) return 'grid';
  if (s.columns === 2 && s.imgShare >= 0.2) return 'split';
  if (s.buttons >= 1 && s.chars < 400 && s.hScreens < 0.9) return 'cta';
  if (s.imgShare >= 0.6) return 'image';
  return 'text';
}

function summarize(raw, colors, vpName) {
  const vh = raw.vh;
  const sections = raw.sections.filter((s) => s.h >= 40);
  sections.forEach((s, i) => { s.role = roleOf(s, i, sections, vh); });
  const type = typeStats(raw.texts);
  const pads = sections.flatMap((s) => [s.padTop, s.padBottom]).filter((p) => p >= 8);
  const hero = sections.find((s) => s.role === 'hero') || null;
  const screens = raw.docH / vh;
  return {
    viewport: vpName,
    lengthScreens: +screens.toFixed(1),
    overflowX: raw.overflowX,
    sections: sections.map(({ y, ...s }) => s),
    sequence: sections.map((s) => s.role),
    hero: hero ? { hScreens: hero.hScreens, imgPos: hero.imgPos, align: hero.align, headSize: hero.topHeadSize, columns: hero.columns } : null,
    columns: { max: Math.max(1, ...sections.map((s) => s.columns)), mean: +(sections.reduce((a, s) => a + s.columns, 0) / Math.max(1, sections.length)).toFixed(2) },
    type,
    fonts: raw.fonts.slice(0, 4).map(([f]) => f),
    spacing: { sectionPadMedian: median(pads), padToBody: +(median(pads) / type.body).toFixed(1), pads: pads.slice(0, 30) },
    color: colors,
    density: { charsPerScreen: Math.round(type.chars / Math.max(1, screens)), imageShare: colors.imageShare, whitespace: colors.bgShare },
    nav: raw.nav,
  };
}

// ---------- 거리 계산용 벡터 (0~1 근처) ----------
export function imageVector(d) {
  if (!d) return Array(12).fill(0);
  const c = (v, max) => Math.max(0, Math.min(1, v / max));
  return [d.illus, d.rounded, Math.min(1, d.circle + d.shaped), c(d.overlapPairs, 3), d.textOn, d.overlay,
    d.cutout, Math.min(1, d.gray + d.tinted), Math.min(1, d.rotated * 3), d.shadow, d.portrait, c(Math.log10(Math.max(1, d.sizeContrast)), 1.5)];
}
export function featureVector(m) {
  const pc = m.pc, mo = m.mobile;
  const c = (v, max) => Math.max(0, Math.min(1, v / max));
  return [
    c(pc.lengthScreens, 15), c(pc.sections.length, 16), c(pc.columns.mean, 4), c(pc.columns.max, 6),
    c(pc.hero?.hScreens || 0, 1.2), pc.hero ? ({ none: 0, left: 0.25, right: 0.5, top: 0.6, bottom: 0.7, background: 1 }[pc.hero.imgPos] ?? 0) : 0,
    c(pc.type.ratio, 6), c(pc.type.levels, 8), c(pc.fonts.length, 4), pc.type.centerShare, pc.type.upperShare,
    pc.color.bgLightness, c(pc.color.accentShare, 0.25), c(pc.color.paletteSize, 8), pc.color.imageShare,
    c(pc.density.charsPerScreen, 2500), c(pc.spacing.padToBody, 10),
    c(mo?.lengthScreens || 0, 30),
    // 사진 처리 (0.3.0부터). 없으면 0으로 채운다.
    ...imageVector(pc.imageDesign),
  ].map((v) => +v.toFixed(3));
}

// ---------- 한 장 재기 ----------
export async function measureUrl(url, { browser, captureDir, id } = {}) {
  const own = !browser;
  browser ||= await openBrowser();
  const out = { url, measuredAt: new Date().toISOString() };
  try {
    for (const [name, vp] of Object.entries(VIEWPORTS)) {
      const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: name === 'mobile', hasTouch: name === 'mobile', reducedMotion: 'reduce' });
      const page = await ctx.newPage();
      try {
        await page.goto(url, { waitUntil: 'load', timeout: 45000 });
        await settle(page);
        const raw = await page.evaluate(inPageMeasure);
        const shotH = Math.min(raw.docH, MAX_SHOT_HEIGHT);
        const png = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: vp.width, height: shotH }, fullPage: true });
        const colors = colorStats(png, raw.imgRects.filter((r) => r.y < shotH));
        out[name] = summarize(raw, colors, name);
        if (name === 'pc') {
          // 사진 처리(모양·겹침·색·틀·사진/일러스트)는 PC 화면에서만 잰다. 캡처 범위 안의 사진만.
          raw.imgInfo = (raw.imgInfo || []).filter((i) => i.y + i.h <= shotH);
          out.pc.imageDesign = imageDesign(raw, PNG.sync.read(png));
        }
        if (name === 'pc') { out.title = raw.title; out.placeholder = raw.placeholder; }
        if (captureDir && id) {
          mkdirSync(captureDir, { recursive: true });
          await page.screenshot({ path: join(captureDir, `${id}.${name}.full.jpg`), type: 'jpeg', quality: 70, clip: { x: 0, y: 0, width: vp.width, height: shotH }, fullPage: true });
          await page.screenshot({ path: join(captureDir, `${id}.${name}.first.jpg`), type: 'jpeg', quality: 80 });
        }
      } finally { await ctx.close(); }
    }
    out.vector = featureVector(out);
  } finally { if (own) await browser.close(); }
  return out;
}

// 명령줄에서: node src/measure.mjs <주소> [id]
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('measure.mjs')) {
  const [url, id = 'probe'] = process.argv.slice(2);
  if (url) {
    const m = await measureUrl(url, { captureDir: 'workspace/captures', id });
    writeFileSync(`workspace/${id}.json`, JSON.stringify(m, null, 2));
    console.log(JSON.stringify({ title: m.title, pc: { seq: m.pc.sequence, len: m.pc.lengthScreens, type: m.pc.type.ratio, color: m.pc.color.bg, accent: m.pc.color.accent }, mobile: { len: m.mobile.lengthScreens, overflow: m.mobile.overflowX }, vector: m.vector }, null, 1));
  }
}
