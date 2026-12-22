// Figma 편집 화면(대표님 초안으로 복사한 파일) 안에서 돌리는 구조 숫자 뽑기 (12/22, AI 0).
// 왜: 무료(Starter) 계정은 Figma 공식 데이터 창구(REST)의 파일 읽기가 한 달 몇 번뿐이라 40장을 못 읽는다.
//     편집 화면에는 플러그인과 같은 `figma` 객체가 있어서, 같은 숫자를 횟수 제한 없이 읽을 수 있다.
// 쓰는 법: 크롬에서 https://www.figma.com/design/<파일키>/ 를 열고 이 글을 페이지에서 실행 → JSON 글자.
// 원본 글 · 그림 · 로고는 가져오지 않는다. 글은 글자 수만, 색은 원자료(workspace)용으로만.
(async () => {
  if (typeof figma === 'undefined') return JSON.stringify({ err: 'no-figma' });
  if (figma.loadAllPagesAsync) await figma.loadAllPagesAsync();
  const r = (v) => Math.round(v * 1000) / 1000;
  const frames = [];
  for (const p of figma.root.children) {
    for (const c of p.children) {
      if (c.type === 'SECTION') frames.push(...c.children.filter((g) => ['FRAME', 'COMPONENT', 'GROUP'].includes(g.type)));
      else if (['FRAME', 'COMPONENT', 'GROUP', 'COMPONENT_SET'].includes(c.type)) frames.push(c);
    }
  }
  const out = [];
  for (const f of frames.slice(0, 12)) {
    const fb = f.absoluteBoundingBox; if (!fb || !fb.width || !fb.height) continue;
    const els = [];
    const walk = (n) => {
      if (n.visible === false) return;
      if (n !== f && n.absoluteBoundingBox) {
        const b = n.absoluteBoundingBox;
        const fills = Array.isArray(n.fills) ? n.fills.filter((x) => x.visible !== false) : [];
        const kind = n.type === 'TEXT' ? 'text' : fills.some((x) => x.type === 'IMAGE') ? 'image'
          : ['RECTANGLE', 'ELLIPSE', 'VECTOR', 'BOOLEAN_OPERATION', 'STAR', 'POLYGON', 'LINE'].includes(n.type) ? 'shape' : null;
        if (kind) {
          const e = { k: kind, x: r((b.x - fb.x) / fb.width), y: r((b.y - fb.y) / fb.height), w: r(b.width / fb.width), h: r(b.height / fb.height) };
          if (kind === 'text') {
            const fs = typeof n.fontSize === 'number' ? n.fontSize : 0;
            const fn = typeof n.fontName === 'object' && n.fontName ? n.fontName : {};
            Object.assign(e, { s: r(fs / fb.height), f: fn.family || null, st: fn.style || null, a: n.textAlignHorizontal, n: (n.characters || '').length });
          }
          const sol = fills.find((x) => x.type === 'SOLID');
          if (sol) e.c = [sol.color.r, sol.color.g, sol.color.b].map((v) => Math.round(v * 255));
          els.push(e);
        }
      }
      if ('children' in n) for (const c of n.children) walk(c);
    };
    walk(f);
    out.push({ w: Math.round(fb.width), h: Math.round(fb.height), els: els.slice(0, 120) });
  }
  return JSON.stringify({ name: figma.root.name, frames: out });
})();
