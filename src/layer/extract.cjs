// 브라우저 안에서 돌아가는 추출기: 그려진 HTML 쪽을 레이어 목록으로 바꾼다(12/19).
// page.evaluate(extractLayers) 로 부른다. 결과는 아직 토큰화 전의 '날' 레이어(색은 rgb 문자열).
// 레이어 종류: shape(배경 · 테두리 · 그림자가 있는 상자) · text(글 상자, 글 조각 runs) · image(<img>) · svg(벡터 묶음)
// 자리: cx · cy(가운데), w · h(돌리기 전 크기), rot(도) — 돌린 요소도 가운데 + 돌리기로 정확히 되살린다.
function extractLayers() {
  const out = []; let n = 0;
  const W = document.documentElement.scrollWidth, H = document.documentElement.scrollHeight;
  const root = document.querySelector('section.tpl') || document.body;
  const R0 = root.getBoundingClientRect();
  const fonts = [];
  for (const sh of document.styleSheets) {
    let rules; try { rules = sh.cssRules; } catch (e) { continue; }
    for (const r of rules) if (r.type === 5) fonts.push(r.cssText);
  }
  const num = (v) => parseFloat(v) || 0;
  const visible = (c) => c && c !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(c);
  // 조상까지 곱한 돌리기 · 크기
  function xform(el) {
    let rot = 0, sc = 1;
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      const t = getComputedStyle(e).transform;
      if (t && t !== 'none') {
        const m = t.match(/matrix\(([^)]+)\)/);
        if (m) { const [a, b] = m[1].split(',').map(Number); rot += Math.atan2(b, a) * 180 / Math.PI; sc *= Math.hypot(a, b); }
      }
    }
    return { rot: Math.round(rot * 100) / 100, sc };
  }
  function geom(el, inset) {
    const r = el.getBoundingClientRect(); const { rot, sc } = xform(el);
    let w = (el.offsetWidth ?? r.width), h = (el.offsetHeight ?? r.height);
    if (el instanceof SVGElement) { w = r.width; h = r.height; }
    w *= sc; h *= sc;
    if (Math.abs(rot) < 0.01) { w = r.width; h = r.height; }
    let cx = r.left + r.width / 2 - R0.left, cy = r.top + r.height / 2 - R0.top;
    if (inset) { // 글 상자: 안쪽 여백 · 테두리를 뺀 내용 상자
      const cs = getComputedStyle(el);
      const l = (num(cs.paddingLeft) + num(cs.borderLeftWidth)) * sc, rr = (num(cs.paddingRight) + num(cs.borderRightWidth)) * sc;
      const t = (num(cs.paddingTop) + num(cs.borderTopWidth)) * sc, b = (num(cs.paddingBottom) + num(cs.borderBottomWidth)) * sc;
      const a = rot * Math.PI / 180, dx = (l - rr) / 2, dy = (t - b) / 2;
      cx += dx * Math.cos(a) - dy * Math.sin(a); cy += dx * Math.sin(a) + dy * Math.cos(a);
      w -= l + rr; h -= t + b;
    }
    return { cx, cy, w, h, rot };
  }
  function opacityOf(el) { let o = 1; for (let e = el; e && e !== document.documentElement; e = e.parentElement) o *= num(getComputedStyle(e).opacity ?? 1) || (getComputedStyle(e).opacity === '0' ? 0 : 1); return o; }
  // 넘침을 자르는 조상(사진 틀 등): 돌리지 않은 경우만 자리 + 둥근 모서리를 기록
  function clipOf(el) {
    for (let e = el.parentElement; e && e !== root.parentElement; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.overflow === 'hidden' || cs.overflowX === 'hidden' || cs.clipPath !== 'none') {
        if (e === root || e === document.body) return null;
        const r = e.getBoundingClientRect();
        return { x: r.left - R0.left, y: r.top - R0.top, w: r.width, h: r.height, radius: cs.borderRadius, clipPath: cs.clipPath !== 'none' ? cs.clipPath : null };
      }
    }
    return null;
  }
  const z = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const v = getComputedStyle(e).zIndex; if (v !== 'auto' && getComputedStyle(e).position !== 'static') return +v; } return 0; };
  const isInline = (el) => { const d = getComputedStyle(el).display; return d === 'inline' || d === 'contents'; };
  const BOXKEYS = ['backgroundColor', 'backgroundImage', 'backgroundSize', 'backgroundPosition', 'backgroundRepeat', 'backgroundClip',
    'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth', 'borderTopStyle', 'borderRightStyle', 'borderBottomStyle', 'borderLeftStyle',
    'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor', 'borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius',
    'boxShadow', 'clipPath', 'filter', 'mixBlendMode', 'backdropFilter',
    'maskImage', 'maskSize', 'maskPosition', 'maskRepeat', 'webkitMaskImage', 'webkitMaskSize', 'webkitMaskPosition', 'webkitMaskRepeat',
    'borderImageSource', 'borderImageSlice', 'borderImageWidth', 'borderImageOutset', 'borderImageRepeat'];
  function boxStyle(cs) {
    const s = {};
    for (const k of BOXKEYS) {
      const v = cs[k];
      if (v == null || v === '' || v === 'none' || v === 'normal' || v === '0px' || v === 'rgba(0, 0, 0, 0)' || v === 'auto' || v === 'repeat' || v === '0% 0%' || v === 'border-box' || (k.endsWith('Style') && v === 'none')) continue;
      s[k] = v;
    }
    for (const side of ['Top', 'Right', 'Bottom', 'Left']) if (num(cs['border' + side + 'Width']) && cs['border' + side + 'Style'] !== 'none' && !s['border' + side + 'Color']) s['border' + side + 'Color'] = 'transparent';
    if (!s.borderImageSource) for (const k of ['borderImageSlice', 'borderImageWidth', 'borderImageOutset', 'borderImageRepeat']) delete s[k];
    if (!s.maskImage && !s.webkitMaskImage) for (const k of ['maskSize', 'maskPosition', 'maskRepeat', 'webkitMaskSize', 'webkitMaskPosition', 'webkitMaskRepeat']) delete s[k];
    for (const side of ['Top', 'Right', 'Bottom', 'Left']) if (!num(cs['border' + side + 'Width']) || cs['border' + side + 'Style'] === 'none') { delete s['border' + side + 'Width']; delete s['border' + side + 'Style']; delete s['border' + side + 'Color']; }
    return s;
  }
  const hasPaint = (cs) => visible(cs.backgroundColor) || cs.backgroundImage !== 'none' || cs.boxShadow !== 'none' ||
    ['Top', 'Right', 'Bottom', 'Left'].some((s) => num(cs['border' + s + 'Width']) > 0 && cs['border' + s + 'Style'] !== 'none' && visible(cs['border' + s + 'Color']));
  const TEXTKEYS = ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing', 'textAlign', 'whiteSpace', 'textTransform', 'writingMode',
    'textOrientation', 'textShadow', 'webkitTextStrokeWidth', 'webkitTextStrokeColor', 'textDecorationLine', 'wordBreak', 'fontVariantNumeric', 'fontFeatureSettings', 'textIndent', 'fontStretch', 'webkitBackgroundClip', 'webkitTextFillColor'];
  function textStyle(cs) {
    const s = { color: cs.color }; for (const k of TEXTKEYS) { const v = cs[k]; if (v && v !== 'normal' && v !== 'none' && v !== '0px' && v !== 'start' && v !== 'horizontal-tb' && v !== 'mixed') s[k] = v; }
    if (!num(cs.webkitTextStrokeWidth)) { delete s.webkitTextStrokeWidth; delete s.webkitTextStrokeColor; }
    if (s.webkitTextFillColor === cs.color) delete s.webkitTextFillColor;
    delete s.webkitBackgroundClip;
    // 글자 속을 그라데이션 · 그림으로 채운 글(background-clip: text)
    if (/text/.test(cs.backgroundClip + ' ' + (cs.webkitBackgroundClip || ''))) Object.assign(s, { backgroundImage: cs.backgroundImage, backgroundColor: cs.backgroundColor, backgroundSize: cs.backgroundSize, backgroundPosition: cs.backgroundPosition, backgroundRepeat: cs.backgroundRepeat, webkitBackgroundClip: 'text', backgroundClip: 'text', webkitTextFillColor: cs.webkitTextFillColor });
    // 표 칸: 세로 가운데 · 아래 맞춤
    if (cs.display === 'table-cell' && cs.verticalAlign !== 'top' && cs.verticalAlign !== 'baseline') Object.assign(s, { display: 'flex', flexDirection: 'column', justifyContent: cs.verticalAlign === 'bottom' ? 'flex-end' : 'center' });
    // 플렉스 · 그리드 상자 안의 글은 놓이는 자리가 정렬 규칙을 따른다 → 그 규칙도 함께 적는다
    if (/flex|grid/.test(cs.display)) for (const k of ['display', 'alignItems', 'justifyContent', 'flexDirection', 'alignContent', 'flexWrap', 'columnGap', 'rowGap']) { const v = cs[k]; if (v && v !== 'normal') s[k] = v === 'inline-flex' ? 'flex' : v === 'inline-grid' ? 'grid' : v; }
    return s;
  }
  // 글 조각: 인라인 자손만 모은다(블록 자손은 따로 레이어가 된다)
  function runs(el, base) {
    const rs = [];
    for (const c of el.childNodes) {
      if (c.nodeType === 3) { const t = c.textContent; if (t.length) rs.push({ text: t }); }
      else if (c.nodeType === 1) {
        if (c.tagName === 'BR') { rs.push({ text: '\n' }); continue; }
        if (!isInline(c)) { rs.push({ block: true }); continue; }
        const cs = getComputedStyle(c); const d = {};
        for (const k of ['color', 'fontWeight', 'fontStyle', 'fontFamily', 'fontSize', 'letterSpacing', 'textDecorationLine', 'backgroundColor', 'webkitTextStrokeWidth', 'webkitTextStrokeColor', 'textShadow']) if (cs[k] !== base[k] && !(k === 'backgroundColor' && !visible(cs[k]))) d[k] = cs[k];
        for (const k of ['marginLeft', 'marginRight', 'paddingLeft', 'paddingRight', 'borderRadius']) if (num(cs[k])) d[k] = cs[k];
        if (!num(cs.webkitTextStrokeWidth)) { delete d.webkitTextStrokeWidth; delete d.webkitTextStrokeColor; }
        if (/text/.test(cs.backgroundClip + ' ' + (cs.webkitBackgroundClip || ''))) Object.assign(d, { backgroundImage: cs.backgroundImage, webkitBackgroundClip: 'text', backgroundClip: 'text', webkitTextFillColor: cs.webkitTextFillColor, backgroundSize: cs.backgroundSize, backgroundPosition: cs.backgroundPosition });
        for (const r of runs(c, cs)) rs.push(r.block ? r : { ...r, style: { ...d, ...(r.style || {}) } });
      }
    }
    return rs;
  }
  function walk(el) {
    if (!(el instanceof Element)) return;
    const tag = el.tagName;
    if (['SCRIPT', 'STYLE', 'HEAD', 'META', 'LINK', 'TITLE', 'DEFS'].includes(tag)) return;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return;
    const op = opacityOf(el); if (op === 0) return;
    const g = geom(el); const base = { id: 'L' + (++n), z: z(el), op: Math.round(op * 1000) / 1000, clip: clipOf(el), cls: (typeof el.className === 'string' ? el.className : '') || undefined };
    if (tag === 'svg' || tag === 'SVG') {
      if (g.w > 0 && g.h > 0) out.push({ ...base, type: 'svg', ...g, markup: el.outerHTML, color: cs.color });
      return;
    }
    if (tag === 'IMG') {
      if (g.w > 0 && g.h > 0) out.push({ ...base, type: 'image', ...g, src: el.currentSrc || el.src, alt: el.alt || undefined, fit: cs.objectFit, pos: cs.objectPosition, style: boxStyle(cs) });
      return;
    }
    if (tag === 'CANVAS') { out.push({ ...base, type: 'image', ...g, src: el.toDataURL('image/png'), fit: 'fill' }); return; }
    const clipText = /text/.test(cs.backgroundClip + ' ' + (cs.webkitBackgroundClip || ''));
    if (el !== document.body && el !== root && hasPaint(cs) && g.w > 0 && g.h > 0 && !clipText) out.push({ ...base, type: 'shape', ...g, style: boxStyle(cs) });
    if ((el === document.body || el === root) && hasPaint(cs)) out.push({ ...base, type: 'bg', style: boxStyle(cs) });
    // 글이 있는 블록: 바로 아래 글, 또는 인라인 자식(span · b 등) 속 글
    const textIn = (e) => [...e.childNodes].some((c) => (c.nodeType === 3 && c.textContent.trim()) || (c.nodeType === 1 && c.tagName !== 'svg' && isInline(c) && textIn(c)));
    const hasText = textIn(el);
    if (hasText && !isInline(el)) {
      const rs = runs(el, cs).filter((r) => !r.block);
      let tg = geom(el, true); const ts = textStyle(cs);
      // 플렉스 · 그리드 상자에 글 말고 다른 자식(아이콘 등)이 같이 있으면 정렬 규칙만으로는 글 자리를 못 맞춘다 → 글이 실제로 그려진 자리를 잰다
      if (ts.display && [...el.children].some((c) => !isInline(c)) && !tg.rot) {
        const rg = document.createRange(); const rects = [];
        const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (t) => { for (let p = t.parentElement; p && p !== el; p = p.parentElement) if (!isInline(p)) return NodeFilter.FILTER_REJECT; return t.textContent.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
        for (let t = tw.nextNode(); t; t = tw.nextNode()) { rg.selectNodeContents(t); rects.push(...rg.getClientRects()); }
        if (rects.length) {
          const x0 = Math.min(...rects.map((r) => r.left)), x1 = Math.max(...rects.map((r) => r.right)), y0 = Math.min(...rects.map((r) => r.top)), y1 = Math.max(...rects.map((r) => r.bottom));
          const lines = new Set(rects.map((r) => Math.round(r.top))).size;
          tg = { cx: (x0 + x1) / 2 - R0.left + 1, cy: (y0 + y1) / 2 - R0.top, w: x1 - x0 + 2, h: y1 - y0, rot: 0 };
          for (const k of ['display', 'alignItems', 'justifyContent', 'flexDirection', 'alignContent', 'flexWrap', 'columnGap', 'rowGap']) delete ts[k];
          ts.lineHeight = 'normal'; if (lines === 1) ts.whiteSpace = 'nowrap'; ts.textAlign = 'left';
        }
      }
      if (tg.w > 0) out.push({ ...base, id: 'L' + (++n), type: 'text', ...tg, runs: rs, style: ts });
      for (const c of el.children) if (!isInline(c)) walk(c); else for (const cc of c.querySelectorAll('svg,img')) walk(cc);
      return;
    }
    for (const c of el.children) walk(c);
  }
  walk(root);
  // 쌓는 순서: z-index 먼저, 같으면 문서 순서
  const order = out.map((l, i) => [l, i]).sort((a, b) => (a[0].z - b[0].z) || (a[1] - b[1])).map((x) => x[0]);
  const rb = root.getBoundingClientRect();
  return { W: Math.round(rb.width), H: Math.round(rb.height), fonts, layers: order, pageW: W, pageH: H };
}
if (typeof module !== 'undefined') module.exports = { extractLayers };
