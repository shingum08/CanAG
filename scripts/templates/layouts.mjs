// 한 장짜리 템플릿 레이아웃 16종 — data/compositions.json의 구성 카드를 코드로 옮긴 것.
// 각 함수는 ctx를 받아 { css, html } 을 돌려준다. 색·글꼴·효과는 분위기 카드에서, 문구는 주제에서 온다.
// ctx: { W, H, pal:{bg,ink,accent,support,tone}, f:{disp,ko,small,dispW}, fx:Set, t:주제, img, imgs:[], cut, r:난수 }

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// 글자 효과(분위기 카드의 effects)를 제목 스타일로
export function titleFx(ctx, base = 'ink') {
  const { pal, fx } = ctx; const c = pal[base] || base;
  const s = [];
  if (fx.has('outline')) s.push(`color:transparent;-webkit-text-stroke:${Math.max(2, Math.round(ctx.W / 360))}px ${c}`);
  else if (fx.has('chrome')) s.push(`background:linear-gradient(180deg,#ffffff 0%,#c9ced6 38%,#6b7280 50%,#e5e7eb 62%,#9ca3af 100%);-webkit-background-clip:text;background-clip:text;color:transparent`);
  else s.push(`color:${c}`);
  if (fx.has('offsetShadow') && !fx.has('chrome')) s.push(`text-shadow:${Math.round(ctx.W / 120)}px ${Math.round(ctx.W / 120)}px 0 ${pal.accent === c ? pal.ink : pal.accent}`);
  else if (fx.has('glow')) s.push(`text-shadow:0 0 12px ${pal.accent},0 0 32px ${pal.accent}`);
  else if (fx.has('glitch')) s.push(`text-shadow:-5px 0 #ff2a6d,5px 0 #05d9e8`);
  if (fx.has('wideType')) s.push('letter-spacing:.18em');
  if (fx.has('condensed')) s.push('letter-spacing:-.02em');
  return s.join(';');
}

// 공통 바탕 장식
export function bgFx(ctx) {
  const { pal, fx, W, H } = ctx; const out = [];
  if (fx.has('gradientMesh')) out.push(`<div style="position:absolute;inset:0;background:radial-gradient(60% 50% at 20% 20%,${pal.accent}66,transparent 70%),radial-gradient(50% 45% at 85% 70%,${pal.support}66,transparent 70%)"></div>`);
  if (fx.has('scanline')) out.push(`<div style="position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 2px,transparent 2px 6px);pointer-events:none;z-index:50"></div>`);
  if (fx.has('grain')) out.push(`<div class="grain"></div>`);
  if (fx.has('hud')) out.push(`<div style="position:absolute;left:${W * .04}px;top:${H * .03}px;width:${W * .92}px;height:${H * .94}px;border:1px solid ${pal.ink}55;z-index:40"></div>`);
  if (fx.has('starSparkle')) for (let i = 0; i < 4; i++) out.push(`<div style="position:absolute;left:${Math.round((0.1 + ctx.r() * 0.8) * W)}px;top:${Math.round((0.1 + ctx.r() * 0.8) * H)}px;font-size:${Math.round(W / 22)}px;color:${pal.accent};z-index:41">✦</div>`);
  return out.join('');
}

const imgCss = (ctx) => {
  const { fx, pal } = ctx; const s = [];
  if (fx.has('sticker')) s.push(`border:${Math.round(ctx.W / 70)}px solid #fff;box-shadow:8px 10px 0 ${pal.ink}55`);
  if (fx.has('thickBorder')) s.push(`border:4px solid ${pal.ink}`);
  if (fx.has('glowLine')) s.push(`box-shadow:0 0 0 2px ${pal.accent},0 0 24px ${pal.accent}`);
  if (fx.has('cutCorner')) s.push('clip-path:polygon(0 0,88% 0,100% 12%,100% 100%,12% 100%,0 88%)');
  return s.join(';');
};

const shapeOf = (ctx) => {
  const tags = ctx.tags;
  if (tags.has('circle')) return 'border-radius:50%';
  if (tags.has('rounded')) return `border-radius:${Math.round(ctx.W / 30)}px`;
  if (tags.has('shaped')) return `border-radius:${Math.round(ctx.W / 3)}px ${Math.round(ctx.W / 3)}px ${Math.round(ctx.W / 40)}px ${Math.round(ctx.W / 40)}px`;
  return '';
};

const info = (ctx, { color, align = 'left', size = 1 } = {}) => {
  const { t, f, W } = ctx; const c = color || ctx.pal.ink; const s = Math.round(W / 26 * size);
  return `<div style="text-align:${align};color:${c}"><div style="font:400 ${s}px/1.25 ${f.koRead};">${esc(t.date)}</div><div style="font:500 ${Math.round(s * 0.62)}px/1.5 ${f.small};margin-top:${Math.round(s * .25)}px">${esc(t.place)}<br>${esc(t.extra)}</div></div>`;
};

export const LAYOUTS = {
  'comp-top-title'(ctx) {
    const { W, H, pal, f, t } = ctx; const P = Math.round(W * .065);
    return { css: '', html: `
<div style="position:absolute;left:${P}px;top:${P}px;width:${W - 2 * P}px;font:500 ${Math.round(W / 40)}px ${f.small};letter-spacing:.2em;color:${pal.accent}">${esc(t.sub)}</div>
<div class="fit" style="position:absolute;left:${P}px;top:${Math.round(H * .07)}px;width:${W - 2 * P}px;height:${Math.round(H * .2)}px;font:${f.dispW} ${Math.round(W / 5.2)}px/0.95 ${f.disp};white-space:nowrap;${titleFx(ctx)}">${esc(t.en)}</div>
<div style="position:absolute;left:${P}px;top:${Math.round(H * .27)}px;font:400 ${Math.round(W / 14)}px/1.1 ${f.ko};color:${pal.ink}">${esc(t.ko)}</div>
<div style="position:absolute;left:0;top:${Math.round(H * .37)}px;width:${W}px;height:${Math.round(H * .48)}px;overflow:hidden"><img src="${ctx.img}" style="width:100%;height:100%;object-fit:cover"></div>
<div style="position:absolute;left:${P}px;right:${P}px;bottom:${Math.round(H * .03)}px;height:${Math.round(H * .12)}px;display:flex;justify-content:space-between;align-items:center">${info(ctx)}<div style="font:${f.dispW} ${Math.round(W / 8)}px ${f.disp};color:${pal.accent}">${esc(t.num)}</div></div>` };
  },
  'comp-full-bleed-band'(ctx) {
    const { W, H, pal, f, t } = ctx; const P = Math.round(W * .065); const bandH = Math.round(H * .3);
    return { css: '', html: `
<div style="position:absolute;inset:0;bottom:${bandH}px;overflow:hidden"><img src="${ctx.img}" style="width:100%;height:100%;object-fit:cover"></div>
<div style="position:absolute;left:${P}px;top:${P}px;padding:${Math.round(W / 90)}px ${Math.round(W / 45)}px;background:${pal.bg};font:500 ${Math.round(W / 42)}px ${f.small};letter-spacing:.15em;color:${pal.ink}">${esc(t.sub)}</div>
<div style="position:absolute;left:0;right:0;bottom:0;height:${bandH}px;background:${pal.bg};padding:${Math.round(H * .03)}px ${P}px;display:flex;flex-direction:column;justify-content:space-between">
 <div class="fit" style="width:${W - 2 * P}px;height:${Math.round(bandH * .42)}px;font:${f.dispW} ${Math.round(W / 6)}px/1 ${f.disp};white-space:nowrap;${titleFx(ctx)}">${esc(t.en)}</div>
 <div style="display:flex;justify-content:space-between;align-items:flex-end"><div style="font:400 ${Math.round(W / 16)}px/1.1 ${f.ko};color:${pal.accent}">${esc(t.ko)}</div>${info(ctx, { align: 'right', size: .8 })}</div>
</div>` };
  },
  'comp-split-vertical'(ctx) {
    const { W, H, pal, f, t } = ctx; const half = Math.round(W * .5); const P = Math.round(W * .05);
    return { css: '', html: `
<div style="position:absolute;left:0;top:0;width:${half}px;height:${H}px;overflow:hidden"><img src="${ctx.img}" style="width:100%;height:100%;object-fit:cover"></div>
<div style="position:absolute;left:${half}px;top:0;width:${W - half}px;height:${H}px;padding:${Math.round(H * .06)}px ${P}px;display:flex;flex-direction:column;justify-content:space-between">
 <div style="font:500 ${Math.round(W / 40)}px ${f.small};letter-spacing:.15em;color:${pal.accent}">${esc(t.sub)}</div>
 <div><div class="fit" style="width:${W - half - 2 * P}px;height:${Math.round(H * .42)}px;font:${f.dispW} ${Math.round(W / 7)}px/0.95 ${f.disp};${titleFx(ctx)}">${esc(t.en).replace(/ /g, '<br>')}</div>
 <div style="font:400 ${Math.round(W / 18)}px/1.15 ${f.ko};color:${pal.ink};margin-top:${Math.round(H * .02)}px">${esc(t.ko)}</div></div>
 ${info(ctx, { size: .85 })}
</div>` };
  },
  'comp-center-symmetric'(ctx) {
    const { W, H, pal, f, t } = ctx; const iw = Math.round(W * .6); const ih = ctx.tags.has('circle') ? iw : Math.round(iw * 1.15);
    return { css: '', html: `
<div style="position:absolute;left:0;right:0;top:${Math.round(H * .05)}px;text-align:center;font:500 ${Math.round(W / 38)}px ${f.small};letter-spacing:.3em;color:${pal.ink}">${esc(t.sub)}</div>
<div style="position:absolute;left:${(W - iw) / 2}px;top:${Math.round(H * .1)}px;width:${iw}px;height:${ih}px;overflow:hidden;${shapeOf(ctx) || `border-radius:${iw / 2}px ${iw / 2}px 0 0`};${imgCss(ctx)}"><img src="${ctx.img}" style="width:100%;height:100%;object-fit:cover"></div>
<div class="fit" style="position:absolute;left:${Math.round(W * .06)}px;width:${Math.round(W * .88)}px;top:${Math.round(H * .12 + ih)}px;height:${Math.round(H * .13)}px;text-align:center;font:${f.dispW} ${Math.round(W / 8)}px/1 ${f.disp};white-space:nowrap;${titleFx(ctx)}">${esc(t.en)}</div>
<div style="position:absolute;left:0;right:0;top:${Math.round(H * .26 + ih)}px;text-align:center;font:400 ${Math.round(W / 17)}px/1.1 ${f.ko};color:${pal.accent}">${esc(t.ko)}</div>
<div style="position:absolute;left:0;right:0;bottom:${Math.round(H * .045)}px">${info(ctx, { align: 'center', size: .8 })}</div>` };
  },
  'comp-type-only'(ctx) {
    const { W, H, pal, f, t } = ctx; const P = Math.round(W * .06);
    const ws = t.en.split(' '); const words = ws.length <= 2 ? ws : [ws.slice(0, Math.ceil(ws.length / 2)).join(' '), ws.slice(Math.ceil(ws.length / 2)).join(' ')];
    return { css: '', html: `
<div style="position:absolute;left:${P}px;top:${P}px;font:500 ${Math.round(W / 36)}px ${f.small};letter-spacing:.2em;color:${pal.accent}">${esc(t.sub)}</div>
${words.map((w, i) => `<div class="fit" style="position:absolute;left:${P}px;width:${W - 2 * P}px;top:${Math.round(H * (.1 + i * .17))}px;height:${Math.round(H * .17)}px;font:${f.dispW} ${Math.round(W / 3)}px/1 ${f.disp};white-space:nowrap;${titleFx(ctx, i % 2 ? 'accent' : 'ink')}">${esc(w)}</div>`).join('')}
<div style="position:absolute;left:${P}px;top:${Math.round(H * (.12 + words.length * .17))}px;font:400 ${Math.round(W / 12)}px/1.1 ${f.ko};color:${pal.ink}">${esc(t.ko)}</div>
<div style="position:absolute;left:${P}px;right:${P}px;bottom:${P}px;border-top:3px solid ${pal.ink};padding-top:${Math.round(H * .02)}px;display:flex;justify-content:space-between;align-items:flex-end">${info(ctx)}<div style="font:${f.dispW} ${Math.round(W / 7)}px/1 ${f.disp};color:${pal.accent}">${esc(t.num)}</div></div>` };
  },
  'comp-diagonal'(ctx) {
    const { W, H, pal, f, t, fx } = ctx; const P = Math.round(W * .065);
    const band = fx.has('marquee') ? `${(esc(t.extra) + ' ✦ ').repeat(6)}` : `${esc(t.sub)} ✦ ${esc(t.sub)} ✦ ${esc(t.sub)}`;
    return { css: '', html: `
<div style="position:absolute;left:0;top:0;width:${W}px;height:${Math.round(H * .58)}px;clip-path:polygon(0 0,100% 0,100% 72%,0 100%);overflow:hidden"><img src="${ctx.img}" style="width:100%;height:100%;object-fit:cover"></div>
<div style="position:absolute;left:-60px;width:${W + 120}px;top:${Math.round(H * .53)}px;height:${Math.round(H * .055)}px;background:${pal.accent};transform:rotate(-7deg);overflow:hidden;white-space:nowrap;font:${f.dispW} ${Math.round(H * .032)}px/${Math.round(H * .055)}px ${f.disp};color:${pal.bg}">${band}</div>
<div class="fit" style="position:absolute;left:${P}px;width:${W - 2 * P}px;top:${Math.round(H * .64)}px;height:${Math.round(H * .14)}px;font:${f.dispW} ${Math.round(W / 6)}px/1 ${f.disp};white-space:nowrap;${titleFx(ctx)}">${esc(t.en)}</div>
<div style="position:absolute;left:${P}px;right:${P}px;bottom:${Math.round(H * .04)}px;display:flex;justify-content:space-between;align-items:flex-end"><div style="font:400 ${Math.round(W / 15)}px/1.1 ${f.ko};color:${pal.ink}">${esc(t.ko)}</div>${info(ctx, { align: 'right', size: .8 })}</div>` };
  },
  'comp-grid-info'(ctx) {
    const { W, H, pal, f, t } = ctx; const P = Math.round(W * .05); const L = `3px solid ${pal.ink}`;
    return { css: '', html: `
<div style="position:absolute;left:${P}px;top:${P}px;width:${W - 2 * P}px;height:${H - 2 * P}px;border:${L};display:grid;grid-template-columns:1fr 1fr;grid-template-rows:${Math.round(H * .1)}px 1fr ${Math.round(H * .2)}px ${Math.round(H * .13)}px">
 <div style="grid-column:1/3;border-bottom:${L};display:flex;align-items:center;justify-content:space-between;padding:0 ${P}px;font:500 ${Math.round(W / 34)}px ${f.small};letter-spacing:.15em"><span>${esc(t.sub)}</span><span style="color:${pal.accent}">${esc(t.num)}</span></div>
 <div style="grid-column:1/3;border-bottom:${L};overflow:hidden"><img src="${ctx.img}" style="width:100%;height:100%;object-fit:cover;display:block"></div>
 <div style="grid-column:1/3;border-bottom:${L};padding:${Math.round(H * .02)}px ${P}px;display:flex;flex-direction:column;justify-content:center"><div class="fit" style="width:${W - 4 * P}px;height:${Math.round(H * .1)}px;font:${f.dispW} ${Math.round(W / 7)}px/1 ${f.disp};white-space:nowrap;${titleFx(ctx)}">${esc(t.en)}</div><div style="font:400 ${Math.round(W / 22)}px ${f.ko};color:${pal.accent};margin-top:6px">${esc(t.ko)}</div></div>
 <div style="border-right:${L};padding:${Math.round(H * .02)}px ${P}px;font:400 ${Math.round(W / 26)}px/1.3 ${f.ko}">${esc(t.date)}</div>
 <div style="padding:${Math.round(H * .02)}px ${P}px;font:500 ${Math.round(W / 36)}px/1.5 ${f.small}">${esc(t.place)}<br>${esc(t.extra)}</div>
</div>` };
  },
  'comp-collage'(ctx) {
    const { W, H, pal, f, t } = ctx; const P = Math.round(W * .065); const im = ctx.imgs.length >= 3 ? ctx.imgs : [ctx.img, ctx.img, ctx.img];
    const bd = `border:${Math.round(W / 70)}px solid #fafaf8;box-shadow:10px 14px 0 rgba(0,0,0,.35)`;
    return { css: '', html: `
<div class="fit" style="position:absolute;left:${P}px;width:${W - 2 * P}px;top:${Math.round(H * .05)}px;height:${Math.round(H * .15)}px;font:${f.dispW} ${Math.round(W / 6)}px/1 ${f.disp};white-space:nowrap;${titleFx(ctx)}">${esc(t.en)}</div>
<div style="position:absolute;left:${P}px;top:${Math.round(H * .2)}px;font:400 ${Math.round(W / 16)}px ${f.ko};color:${pal.accent}">${esc(t.ko)}</div>
<div style="position:absolute;left:${Math.round(W * .06)}px;top:${Math.round(H * .3)}px;width:${Math.round(W * .48)}px;height:${Math.round(H * .34)}px;transform:rotate(-5deg);${bd};overflow:hidden"><img src="${im[0]}" style="width:100%;height:100%;object-fit:cover"></div>
<div style="position:absolute;left:${Math.round(W * .48)}px;top:${Math.round(H * .28)}px;width:${Math.round(W * .44)}px;height:${Math.round(H * .25)}px;transform:rotate(4deg);${bd};overflow:hidden"><img src="${im[1]}" style="width:100%;height:100%;object-fit:cover"></div>
<div style="position:absolute;left:${Math.round(W * .36)}px;top:${Math.round(H * .52)}px;width:${Math.round(W * .52)}px;height:${Math.round(H * .26)}px;transform:rotate(-2deg);${bd};overflow:hidden"><img src="${im[2]}" style="width:100%;height:100%;object-fit:cover"></div>
<div style="position:absolute;left:${Math.round(W * .2)}px;top:${Math.round(H * .285)}px;width:${Math.round(W * .15)}px;height:${Math.round(H * .025)}px;background:rgba(250,250,248,.8);transform:rotate(-12deg)"></div>
<div style="position:absolute;left:${P}px;right:${P}px;bottom:${Math.round(H * .04)}px;border-top:4px solid ${pal.ink};padding-top:${Math.round(H * .02)}px;display:flex;justify-content:space-between;align-items:flex-end">${info(ctx)}<div style="font:${f.dispW} ${Math.round(W / 9)}px ${f.disp};color:${pal.accent}">${esc(t.num)}</div></div>` };
  },
  'comp-frame'(ctx) {
    const { W, H, pal, f, t } = ctx; const P = Math.round(W * .05); const Q = Math.round(W * .1);
    return { css: '', html: `
<div style="position:absolute;inset:${P}px;border:${Math.round(W / 200) + 2}px solid ${pal.ink}"></div>
<div style="position:absolute;inset:${P + 14}px;border:1px solid ${pal.ink}"></div>
<div style="position:absolute;left:0;right:0;top:${Math.round(H * .075)}px;text-align:center;font:500 ${Math.round(W / 38)}px ${f.small};letter-spacing:.3em;color:${pal.ink}">${esc(t.sub)}</div>
<div class="fit" style="position:absolute;left:${Q}px;width:${W - 2 * Q}px;top:${Math.round(H * .11)}px;height:${Math.round(H * .12)}px;text-align:center;font:${f.dispW} ${Math.round(W / 8)}px/1 ${f.disp};white-space:nowrap;${titleFx(ctx)}">${esc(t.en)}</div>
<div style="position:absolute;left:${Q}px;top:${Math.round(H * .26)}px;width:${W - 2 * Q}px;height:${Math.round(H * .46)}px;overflow:hidden;${shapeOf(ctx)};${imgCss(ctx)}"><img src="${ctx.img}" style="width:100%;height:100%;object-fit:cover"></div>
<div style="position:absolute;left:0;right:0;top:${Math.round(H * .75)}px;text-align:center;font:400 ${Math.round(W / 15)}px ${f.ko};color:${pal.accent}">${esc(t.ko)}</div>
<div style="position:absolute;left:0;right:0;bottom:${Math.round(H * .075)}px">${info(ctx, { align: 'center', size: .75 })}</div>` };
  },
  'comp-big-number'(ctx) {
    const { W, H, pal, f, t } = ctx; const P = Math.round(W * .065);
    const hero = ctx.cut ? `<img src="${ctx.cut}" style="position:absolute;left:${Math.round(W * .2)}px;top:${Math.round(H * .33)}px;width:${Math.round(W * .7)}px;height:${Math.round(H * .45)}px;object-fit:contain;filter:drop-shadow(10px 16px 0 rgba(0,0,0,.25))">` : `<div style="position:absolute;left:${Math.round(W * .38)}px;top:${Math.round(H * .4)}px;width:${Math.round(W * .52)}px;height:${Math.round(H * .36)}px;overflow:hidden;${shapeOf(ctx)};${imgCss(ctx)}"><img src="${ctx.img}" style="width:100%;height:100%;object-fit:cover"></div>`;
    return { css: '', html: `
<div class="fit" style="position:absolute;left:${-Math.round(W * .02)}px;width:${Math.round(W * 1.04)}px;top:${Math.round(H * .22)}px;height:${Math.round(H * .56)}px;font:${f.dispW} ${Math.round(H * .5)}px/1 ${f.disp};white-space:nowrap;text-align:center;${titleFx(ctx, 'accent')}">${esc(t.num)}</div>
${hero}
<div class="fit" style="position:absolute;left:${P}px;width:${W - 2 * P}px;top:${P}px;height:${Math.round(H * .12)}px;font:${f.dispW} ${Math.round(W / 7)}px/1 ${f.disp};white-space:nowrap;color:${pal.ink}">${esc(t.en)}</div>
<div style="position:absolute;left:${P}px;top:${Math.round(P + H * .13)}px;font:400 ${Math.round(W / 18)}px ${f.ko};color:${pal.ink}">${esc(t.ko)} · ${esc(t.sub)}</div>
<div style="position:absolute;left:0;right:0;bottom:0;height:${Math.round(H * .17)}px;background:${pal.ink};padding:0 ${P}px;display:flex;align-items:center">${info(ctx, { color: pal.bg })}</div>` };
  },
  'comp-circle-focus'(ctx) {
    const { W, H, pal, f, t } = ctx; const P = Math.round(W * .065); const d = Math.round(W * .78);
    return { css: '', html: `
<div style="position:absolute;left:${Math.round(W * .3)}px;top:${Math.round(H * .2)}px;width:${d}px;height:${d}px;border-radius:50%;overflow:hidden;${imgCss(ctx)}"><img src="${ctx.img}" style="width:100%;height:100%;object-fit:cover"></div>
<div style="position:absolute;left:${P}px;top:${P}px;font:500 ${Math.round(W / 38)}px ${f.small};letter-spacing:.2em;color:${pal.accent}">${esc(t.sub)}</div>
<div class="fit" style="position:absolute;left:${P}px;width:${W - 2 * P}px;top:${Math.round(H * .06)}px;height:${Math.round(H * .12)}px;font:${f.dispW} ${Math.round(W / 7)}px/1 ${f.disp};white-space:nowrap;${titleFx(ctx)}">${esc(t.en)}</div>
<div style="position:absolute;left:${P}px;top:${Math.round(H * .2 + d + H * .03)}px;width:${W - 2 * P}px;display:flex;justify-content:space-between;align-items:flex-end"><div style="font:400 ${Math.round(W / 13)}px/1.1 ${f.ko};color:${pal.ink}">${esc(t.ko)}</div><div style="font:${f.dispW} ${Math.round(W / 9)}px ${f.disp};color:${pal.accent}">${esc(t.num)}</div></div>
<div style="position:absolute;left:${P}px;bottom:${Math.round(H * .04)}px">${info(ctx, { size: .8 })}</div>` };
  },
  'comp-margin-note'(ctx) {
    const { W, H, pal, f, t } = ctx; const P = Math.round(W * .09);
    return { css: '', html: `
<div style="position:absolute;left:${P}px;top:${P}px;font:500 ${Math.round(W / 42)}px ${f.small};letter-spacing:.25em;color:${pal.ink}">${esc(t.sub)}</div>
<div style="position:absolute;left:${Math.round(W * .45)}px;top:${Math.round(H * .18)}px;width:${Math.round(W * .46)}px;height:${Math.round(H * .4)}px;overflow:hidden;${shapeOf(ctx)};${imgCss(ctx)}"><img src="${ctx.img}" style="width:100%;height:100%;object-fit:cover"></div>
<div style="position:absolute;left:${P}px;top:${Math.round(H * .64)}px;width:${W - 2 * P}px;font:${f.dispW} ${Math.round(W / 11)}px/1.05 ${f.disp};${titleFx(ctx)}">${esc(t.en)}</div>
<div style="position:absolute;left:${P}px;top:${Math.round(H * .76)}px;font:400 ${Math.round(W / 20)}px ${f.ko};color:${pal.accent}">${esc(t.ko)}</div>
<div style="position:absolute;right:${P}px;bottom:${P}px">${info(ctx, { align: 'right', size: .7 })}</div>` };
  },
  'comp-stripes'(ctx) {
    const { W, H, pal, f, t } = ctx; const P = Math.round(W * .06); const sh = Math.round(H / 6);
    const rows = [
      { bg: pal.accent, c: pal.bg, h: `<div class="fit" style="width:${W - 2 * P}px;height:${Math.round(sh * .8)}px;font:${f.dispW} ${Math.round(sh * .7)}px/1 ${f.disp};white-space:nowrap">${esc(t.en)}</div>` },
      { bg: pal.bg, c: pal.ink, h: `<div style="font:400 ${Math.round(sh * .4)}px ${f.ko}">${esc(t.ko)}</div>` },
      { img: true },
      { img: true, skip: true },
      { bg: pal.ink, c: pal.bg, h: `<div style="font:400 ${Math.round(sh * .3)}px ${f.koRead}">${esc(t.date)}</div>` },
      { bg: pal.bg, c: pal.ink, h: `<div style="display:flex;justify-content:space-between;width:100%;font:500 ${Math.round(sh * .18)}px/1.4 ${f.small}"><span>${esc(t.place)}<br>${esc(t.extra)}</span><span style="font:${f.dispW} ${Math.round(sh * .5)}px ${f.disp};color:${pal.accent}">${esc(t.num)}</span></div>` },
    ];
    return { css: '', html: rows.map((r, i) => r.skip ? '' : r.img ? `<div style="position:absolute;left:0;top:${i * sh}px;width:${W}px;height:${sh * 2}px;overflow:hidden"><img src="${ctx.img}" style="width:100%;height:100%;object-fit:cover"></div>` : `<div style="position:absolute;left:0;top:${i * sh}px;width:${W}px;height:${sh}px;background:${r.bg};color:${r.c};padding:0 ${P}px;display:flex;align-items:center">${r.h}</div>`).join('') };
  },
  'comp-cutout-hero'(ctx) {
    const { W, H, pal, f, t } = ctx; const P = Math.round(W * .065);
    const hero = ctx.cut ? `<img src="${ctx.cut}" style="position:absolute;left:${Math.round(W * .08)}px;top:${Math.round(H * .22)}px;width:${Math.round(W * .84)}px;height:${Math.round(H * .52)}px;object-fit:contain;filter:drop-shadow(0 24px 30px rgba(0,0,0,.35))">` : `<div style="position:absolute;left:${Math.round(W * .15)}px;top:${Math.round(H * .24)}px;width:${Math.round(W * .7)}px;height:${Math.round(H * .48)}px;overflow:hidden;border-radius:${Math.round(W * .35)}px;${imgCss(ctx)}"><img src="${ctx.img}" style="width:100%;height:100%;object-fit:cover"></div>`;
    return { css: '', html: `
<div class="fit" style="position:absolute;left:${P}px;width:${W - 2 * P}px;top:${Math.round(H * .12)}px;height:${Math.round(H * .3)}px;font:${f.dispW} ${Math.round(W / 3)}px/0.9 ${f.disp};text-align:center;${titleFx(ctx, 'accent')}">${esc(t.en).replace(/ /g, '<br>')}</div>
${hero}
<div style="position:absolute;left:0;right:0;top:${Math.round(H * .76)}px;text-align:center;font:400 ${Math.round(W / 14)}px ${f.ko};color:${pal.ink}">${esc(t.ko)}</div>
<div style="position:absolute;left:0;right:0;bottom:${Math.round(H * .04)}px">${info(ctx, { align: 'center', size: .75 })}</div>` };
  },
  'comp-editorial'(ctx) {
    const { W, H, pal, f, t } = ctx; const P = Math.round(W * .055);
    const dark = '#0d0d0d';
    return { css: '', html: `
<div style="position:absolute;inset:0;overflow:hidden"><img src="${ctx.img}" style="width:100%;height:100%;object-fit:cover"></div>
<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.55) 0%,rgba(0,0,0,0) 28%,rgba(0,0,0,0) 55%,rgba(0,0,0,.72) 100%)"></div>
<div class="fit" style="position:absolute;left:${P}px;width:${W - 2 * P}px;top:${Math.round(H * .035)}px;height:${Math.round(H * .13)}px;text-align:center;font:${f.dispW} ${Math.round(W / 5)}px/1 ${f.disp};white-space:nowrap;color:#fafaf8;letter-spacing:-.01em">${esc(t.en)}</div>
<div style="position:absolute;left:${P}px;right:${P}px;top:${Math.round(H * .17)}px;display:flex;justify-content:space-between;font:500 ${Math.round(W / 42)}px ${f.small};color:#fafaf8;letter-spacing:.15em;border-top:1px solid #fafaf8aa;padding-top:8px"><span>${esc(t.sub)}</span><span>NO. ${esc(t.num)}</span></div>
<div style="position:absolute;left:${P}px;bottom:${Math.round(H * .05)}px;width:${Math.round(W * .7)}px;color:#fafaf8">
 <div style="display:inline-block;background:${pal.accent};color:${dark};font:500 ${Math.round(W / 42)}px ${f.small};padding:6px 14px;margin-bottom:14px">${esc(t.extra)}</div>
 <div style="font:400 ${Math.round(W / 11)}px/1.05 ${f.ko};color:#fafaf8">${esc(t.ko)}</div>
 <div style="font:500 ${Math.round(W / 34)}px/1.5 ${f.small};margin-top:10px;color:#f0f0f0">${esc(t.date)} · ${esc(t.place)}</div>
</div>` };
  },
  'comp-z-path'(ctx) {
    const { W, H, pal, f, t } = ctx; const P = Math.round(W * .065);
    return { css: '', html: `
<div class="fit" style="position:absolute;left:${P}px;width:${Math.round(W * .55)}px;top:${P}px;height:${Math.round(H * .3)}px;font:${f.dispW} ${Math.round(W / 6)}px/0.95 ${f.disp};${titleFx(ctx)}">${esc(t.en).replace(/ /g, '<br>')}</div>
<div style="position:absolute;right:0;top:0;width:${Math.round(W * .36)}px;height:${Math.round(H * .46)}px;overflow:hidden;${imgCss(ctx)}"><img src="${ctx.img}" style="width:100%;height:100%;object-fit:cover"></div>
<div style="position:absolute;left:0;top:${Math.round(H * .5)}px;width:${Math.round(W * .58)}px;height:${Math.round(H * .34)}px;overflow:hidden"><img src="${ctx.imgs[1] || ctx.img}" style="width:100%;height:100%;object-fit:cover"></div>
<div style="position:absolute;left:${Math.round(W * .63)}px;top:${Math.round(H * .52)}px;width:${Math.round(W * .32)}px;font:400 ${Math.round(W / 16)}px/1.15 ${f.ko};color:${pal.accent}">${esc(t.ko)}</div>
<div style="position:absolute;left:${Math.round(W * .63)}px;top:${Math.round(H * .7)}px;width:${Math.round(W * .32)}px;font:500 ${Math.round(W / 40)}px/1.5 ${f.small};color:${pal.ink}">${esc(t.sub)}</div>
<div style="position:absolute;right:${P}px;bottom:${Math.round(H * .04)}px">${info(ctx, { align: 'right', size: .8 })}</div>` };
  },
};
