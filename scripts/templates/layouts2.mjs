// 레이아웃 2차(12/11 운영자 피드백 "10개 템플릿에 색칠놀이" 대응): 새 구조 12종 + 각 구조 안의 변형(정렬·위치·세로쓰기 등).
// ctx는 layouts.mjs와 같다. ctx.v = 0~1 난수 3개(변형 고르기용).
import { titleFx } from './layouts.mjs';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pickV = (v, arr) => arr[Math.floor(v * arr.length) % arr.length];
const shade = (dark) => dark ? 'rgba(0,0,0,' : 'rgba(255,255,255,';
const imgTag = (src, pos = '50% 50%') => `<img src="${src}" style="width:100%;height:100%;object-fit:cover;object-position:${pos}">`;
const infoLines = (ctx, c, size, align = 'left') => {
  const { t, f, W } = ctx; const s = Math.round(W / 27 * size);
  return `<div style="text-align:${align};color:${c}"><div style="font:400 ${s}px/1.25 ${f.koRead}">${esc(t.date)}</div><div style="font:500 ${Math.round(s * .62)}px/1.5 ${f.small};margin-top:${Math.round(s * .25)}px;opacity:.92">${esc(t.place)} · ${esc(t.extra)}</div></div>`;
};

export const LAYOUTS2 = {
  // 1) 사진 꽉 + 아래 그라데이션 위 큰 제목 (동적)
  'n-overlay-bottom'(ctx) {
    const { W, H, f, t, v } = ctx; const P = Math.round(W * .065);
    const align = pickV(v[0], ['left', 'left', 'center']);
    return { css: '', html: `
<div style="position:absolute;inset:0">${imgTag(ctx.img)}</div>
<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.35) 0%,rgba(0,0,0,0) 22%,rgba(0,0,0,0) 45%,rgba(0,0,0,.82) 100%)"></div>
<div style="position:absolute;left:${P}px;right:${P}px;top:${P}px;display:flex;justify-content:space-between;font:600 ${Math.round(W / 38)}px ${f.small};letter-spacing:.18em;color:#fafaf8"><span>${esc(t.sub)}</span><span>${esc(t.num)}</span></div>
<div class="fit" style="position:absolute;left:${P}px;width:${W - 2 * P}px;top:${Math.round(H * .5)}px;height:${Math.round(H * .26)}px;text-align:${align};font:${f.dispW} ${Math.round(W / 4)}px/0.92 ${f.disp};color:#fafaf8;display:flex;align-items:flex-end;justify-content:${align === 'center' ? 'center' : 'flex-start'}"><span style="display:block">${esc(t.en).replace(/ /g, '<br>')}</span></div>
<div style="position:absolute;left:${P}px;right:${P}px;top:${Math.round(H * .78)}px;text-align:${align};font:400 ${Math.round(W / 15)}px/1.1 ${f.ko};color:${ctx.pal.accentOnDark}">${esc(t.ko)}</div>
<div style="position:absolute;left:${P}px;right:${P}px;bottom:${Math.round(H * .04)}px">${infoLines(ctx, '#fafaf8', .85, align)}</div>` };
  },
  // 2) 사진 꽉 + 세로로 세운 거대한 제목 (동적)
  'n-vertical-title'(ctx) {
    const { W, H, f, t, pal, v } = ctx; const P = Math.round(W * .06); const band = Math.round(W * .26);
    const side = pickV(v[0], ['left', 'right']);
    const L = side === 'left';
    return { css: '', html: `
<div style="position:absolute;${L ? 'left' : 'right'}:${band}px;${L ? 'right' : 'left'}:0;top:0;bottom:0">${imgTag(ctx.img)}</div>
<div style="position:absolute;${L ? 'left' : 'right'}:0;top:0;width:${band}px;height:${H}px;background:${pal.bg}"></div>
<div class="fit" style="position:absolute;left:${L ? Math.round(band / 2 - H * .44) : Math.round(W - band / 2 - H * .44)}px;top:${Math.round(H / 2 - band * .42)}px;width:${Math.round(H * .88)}px;height:${Math.round(band * .84)}px;transform:rotate(${L ? -90 : 90}deg);white-space:nowrap;text-align:center;font:${f.dispW} ${Math.round(band * .8)}px/1 ${f.disp};${titleFx(ctx, 'accent')}">${esc(t.en)}</div>
<div style="position:absolute;${L ? 'right' : 'left'}:${P}px;bottom:${Math.round(H * .045)}px;max-width:${Math.round(W * .6)}px;background:${pal.bg};padding:${Math.round(W / 40)}px ${Math.round(W / 30)}px">
 <div style="font:400 ${Math.round(W / 15)}px/1.1 ${f.ko};color:${pal.ink}">${esc(t.ko)}</div>
 <div style="margin-top:10px">${infoLines(ctx, pal.ink, .72)}</div></div>` };
  },
  // 3) 사진 위·아래 경계를 가로지르는 제목 (동적)
  'n-crossing-title'(ctx) {
    const { W, H, f, t, pal, v } = ctx; const P = Math.round(W * .06); const cut = Math.round(H * pickV(v[0], [.58, .64, .52]));
    return { css: '', html: `
<div style="position:absolute;left:0;top:0;width:${W}px;height:${cut}px">${imgTag(ctx.img)}</div>
<div class="fit" style="position:absolute;left:${P}px;width:${W - 2 * P}px;top:${cut - Math.round(H * .085)}px;height:${Math.round(H * .17)}px;font:${f.dispW} ${Math.round(W / 4.5)}px/1 ${f.disp};white-space:nowrap;color:${pal.accent};text-shadow:0 4px 0 ${pal.bg},0 -4px 0 ${pal.bg},4px 0 0 ${pal.bg},-4px 0 0 ${pal.bg}">${esc(t.en)}</div>
<div style="position:absolute;left:${P}px;right:${P}px;top:${cut + Math.round(H * .1)}px;display:flex;justify-content:space-between;align-items:flex-start;gap:24px">
 <div style="font:400 ${Math.round(W / (t.ko.length > 8 ? 17 : 13))}px/1.1 ${f.ko};color:${pal.ink};white-space:nowrap">${esc(t.ko)}</div>
 <div style="flex:none;max-width:40%;font:600 ${Math.round(W / 40)}px/1.4 ${f.small};color:${pal.ink};text-align:right;letter-spacing:.1em">${esc(t.sub)}</div></div>
<div style="position:absolute;left:${P}px;right:${P}px;bottom:${Math.round(H * .04)}px">${infoLines(ctx, pal.ink, .85)}</div>` };
  },
  // 4) 여백 둔 사진 + 아래 꽉 찬 큰 제목 (중간)
  'n-big-title-bottom'(ctx) {
    const { W, H, f, t, pal, v } = ctx; const P = Math.round(W * .06);
    const ih = Math.round(H * pickV(v[0], [.52, .56, .6]));
    return { css: '', html: `
<div style="position:absolute;left:${P}px;top:${P}px;width:${W - 2 * P}px;height:${ih}px;overflow:hidden">${imgTag(ctx.img)}</div>
<div style="position:absolute;left:${P}px;right:${P}px;top:${P + ih + Math.round(H * .015)}px;display:flex;justify-content:space-between;font:600 ${Math.round(W / 38)}px ${f.small};letter-spacing:.15em;color:${pal.ink}"><span>${esc(t.sub)}</span><span style="color:${pal.accent}">${esc(t.date)}</span></div>
<div class="fit" style="position:absolute;left:${P}px;width:${W - 2 * P}px;top:${P + ih + Math.round(H * .055)}px;height:${Math.round(H * .17)}px;font:${f.dispW} ${Math.round(W / 4)}px/0.95 ${f.disp};white-space:nowrap;${titleFx(ctx)}">${esc(t.en)}</div>
<div style="position:absolute;left:${P}px;right:${P}px;bottom:${Math.round(H * .035)}px;display:flex;justify-content:space-between;align-items:flex-end;gap:20px"><div style="font:400 ${Math.round(W / 16)}px/1.1 ${f.ko};color:${pal.accent}">${esc(t.ko)}</div><div style="text-align:right;font:500 ${Math.round(W / 40)}px/1.5 ${f.small};color:${pal.ink}">${esc(t.place)}<br>${esc(t.extra)}</div></div>` };
  },
  // 5) 사진 두 장 위아래 + 가운데 제목 띠 (동적)
  'n-stacked-two'(ctx) {
    const { W, H, f, t, pal } = ctx; const P = Math.round(W * .06); const bh = Math.round(H * .22); const ph = Math.round((H - bh) / 2);
    return { css: '', html: `
<div style="position:absolute;left:0;top:0;width:${W}px;height:${ph}px">${imgTag(ctx.img)}</div>
<div style="position:absolute;left:0;top:${ph}px;width:${W}px;height:${bh}px;background:${pal.accent};padding:0 ${P}px;display:flex;flex-direction:column;justify-content:center">
 <div class="fit" style="width:${W - 2 * P}px;height:${Math.round(bh * .55)}px;font:${f.dispW} ${Math.round(bh * .6)}px/1 ${f.disp};white-space:nowrap;color:${pal.onAccent}">${esc(t.en)}</div>
 <div style="display:flex;justify-content:space-between;font:400 ${Math.round(W / 22)}px ${f.ko};color:${pal.onAccent};margin-top:6px"><span>${esc(t.ko)}</span><span style="font:600 ${Math.round(W / 34)}px ${f.small}">${esc(t.date)}</span></div></div>
<div style="position:absolute;left:0;top:${ph + bh}px;width:${W}px;height:${H - ph - bh}px">${imgTag(ctx.imgs[1] || ctx.img, '50% 70%')}</div>
<div style="position:absolute;right:${P}px;bottom:${Math.round(H * .03)}px;background:${pal.bg};color:${pal.ink};padding:10px 16px;font:500 ${Math.round(W / 40)}px/1.45 ${f.small};text-align:right">${esc(t.place)}<br>${esc(t.extra)}</div>` };
  },
  // 6) 사진 꽉 + 원형 스티커(숫자·할인) (동적, 세일·여행·공연)
  'n-sticker-burst'(ctx) {
    const { W, H, f, t, pal, v } = ctx; const P = Math.round(W * .06); const d = Math.round(W * .34);
    const top = pickV(v[0], [true, false]);
    return { css: '', html: `
<div style="position:absolute;inset:0">${imgTag(ctx.img)}</div>
<div style="position:absolute;inset:0;background:linear-gradient(${top ? '180deg' : '0deg'},rgba(0,0,0,.7) 0%,rgba(0,0,0,0) 45%)"></div>
<div class="fit" style="position:absolute;left:${P}px;width:${Math.round(W * .82)}px;${top ? 'top' : 'bottom'}:${P}px;height:${Math.round(H * .2)}px;font:${f.dispW} ${Math.round(W / 5)}px/0.95 ${f.disp};color:#fafaf8;${top ? '' : 'display:flex;align-items:flex-end'}"><span style="display:block">${esc(t.en).replace(/ /g, '<br>')}</span></div>
<div style="position:absolute;left:${P}px;${top ? 'top' : 'bottom'}:${P + Math.round(H * .21)}px;font:400 ${Math.round(W / 16)}px ${f.ko};color:#fafaf8">${esc(t.ko)}</div>
<div style="position:absolute;right:${P}px;${top ? 'bottom' : 'top'}:${Math.round(H * .2)}px;width:${d}px;height:${d}px;border-radius:50%;background:${pal.accent};color:${pal.onAccent};display:flex;flex-direction:column;align-items:center;justify-content:center;transform:rotate(-10deg);box-shadow:0 10px 24px rgba(0,0,0,.35)"><div style="font:${f.dispW} ${Math.round(d * .32)}px/1 ${f.disp}">${esc(t.num)}</div><div style="font:600 ${Math.round(d * .085)}px ${f.small};margin-top:6px">${esc(t.sub)}</div></div>
<div style="position:absolute;left:${P}px;right:${P}px;${top ? 'bottom' : 'top'}:${Math.round(H * .035)}px;background:${pal.bg};padding:14px 20px">${infoLines(ctx, pal.ink, .72)}</div>` };
  },
  // 7) 표 한 장(티켓) — 영화·공연 (정적·중간)
  'n-ticket'(ctx) {
    const { W, H, f, t, pal } = ctx; const P = Math.round(W * .07); const th = Math.round(H * .7);
    return { css: '', html: `
<div style="position:absolute;left:${P}px;top:${Math.round((H - th) / 2)}px;width:${W - 2 * P}px;height:${th}px;background:${pal.paper};border-radius:22px;overflow:hidden;box-shadow:0 18px 40px rgba(0,0,0,.25)">
 <div style="position:absolute;left:0;top:0;width:100%;height:${Math.round(th * .5)}px">${imgTag(ctx.img)}</div>
 <div style="position:absolute;left:0;right:0;top:${Math.round(th * .5)}px;border-top:3px dashed ${pal.ink}55"></div>
 <div style="position:absolute;left:${Math.round(W * .05)}px;right:${Math.round(W * .05)}px;top:${Math.round(th * .54)}px">
  <div style="font:600 ${Math.round(W / 40)}px ${f.small};letter-spacing:.25em;color:${pal.accentOnPaper}">ADMIT ONE · ${esc(t.sub)}</div>
  <div class="fit" style="width:${W - 2 * P - Math.round(W * .1)}px;height:${Math.round(th * .14)}px;font:${f.dispW} ${Math.round(W / 7)}px/1 ${f.disp};white-space:nowrap;color:${pal.inkOnPaper};margin-top:8px">${esc(t.en)}</div>
  <div style="font:400 ${Math.round(W / 18)}px ${f.ko};color:${pal.inkOnPaper};margin-top:6px">${esc(t.ko)}</div>
  <div style="display:flex;justify-content:space-between;margin-top:${Math.round(th * .04)}px;font:500 ${Math.round(W / 34)}px/1.45 ${f.small};color:${pal.inkOnPaper}"><span>${esc(t.date)}<br>${esc(t.place)}</span><span style="font:${f.dispW} ${Math.round(W / 10)}px/1 ${f.disp};color:${pal.accentOnPaper}">${esc(t.num)}</span></div>
 </div>
</div>
<div style="position:absolute;left:${P - 18}px;top:${Math.round((H - th) / 2 + th * .5 - 18)}px;width:36px;height:36px;border-radius:50%;background:${pal.bg}"></div>
<div style="position:absolute;right:${P - 18}px;top:${Math.round((H - th) / 2 + th * .5 - 18)}px;width:36px;height:36px;border-radius:50%;background:${pal.bg}"></div>` };
  },
  // 8) 세로쓰기 한글 제목 + 큰 사진 (정적: 책·전시·영화·건축)
  'n-vertical-korean'(ctx) {
    const { W, H, f, t, pal, v } = ctx; const P = Math.round(W * .07); const col = Math.round(W * .3);
    const L = pickV(v[0], [false, true]);
    return { css: '', html: `
<div style="position:absolute;${L ? 'right' : 'left'}:${P}px;top:${P}px;width:${W - 2 * P - col}px;height:${Math.round(H * .78)}px;overflow:hidden">${imgTag(ctx.img)}</div>
${(() => { const words = t.ko.split(' '); const cw = col - Math.round(W * .04), ch = Math.round(H * .74); const longest = Math.max(...words.map((w) => w.length)); const fs = Math.floor(Math.min(cw / (words.length * 1.2), ch / (longest * 1.12))); return `<div style="position:absolute;${L ? 'left' : 'right'}:${P}px;top:${P}px;width:${cw}px;height:${ch}px;writing-mode:vertical-rl;font:400 ${fs}px/1.2 ${f.ko};color:${pal.ink};white-space:nowrap">${words.map(esc).join('<br>')}</div>`; })()}
<div style="position:absolute;left:${P}px;right:${P}px;top:${Math.round(P + H * .8)}px;display:flex;justify-content:space-between;align-items:flex-end;gap:24px">
 <div style="font:${f.dispW} ${Math.round(W / 12)}px/1 ${f.disp};${titleFx(ctx, 'accent')}">${esc(t.en)}</div>
 <div style="text-align:right;font:500 ${Math.round(W / 38)}px/1.5 ${f.small};color:${pal.ink}">${esc(t.date)}<br>${esc(t.place)}</div></div>` };
  },
  // 9) 잡지 표지 B: 제호 아래, 표지 글 오른쪽 (중간·정적)
  'n-editorial-b'(ctx) {
    const { W, H, f, t, pal } = ctx; const P = Math.round(W * .055);
    return { css: '', html: `
<div style="position:absolute;inset:0">${imgTag(ctx.img)}</div>
<div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,0) 45%,rgba(0,0,0,.55) 100%),linear-gradient(0deg,rgba(0,0,0,.65) 0%,rgba(0,0,0,0) 30%)"></div>
<div style="position:absolute;right:${P}px;top:${Math.round(H * .08)}px;width:${Math.round(W * .38)}px;text-align:right;color:#fafaf8">
 <div style="font:600 ${Math.round(W / 40)}px ${f.small};letter-spacing:.2em;color:${pal.accentOnDark}">${esc(t.sub)}</div>
 <div style="font:400 ${Math.round(W / Math.max(13, t.ko.length * 2.5))}px/1.1 ${f.ko};margin-top:14px;white-space:nowrap">${esc(t.ko)}</div>
 <div style="font:500 ${Math.round(W / 34)}px/1.5 ${f.small};margin-top:18px">${esc(t.date)}<br>${esc(t.place)}<br>${esc(t.extra)}</div></div>
<div class="fit" style="position:absolute;left:${P}px;width:${W - 2 * P}px;bottom:${Math.round(H * .03)}px;height:${Math.round(H * .17)}px;font:${f.dispW} ${Math.round(W / 4)}px/1 ${f.disp};white-space:nowrap;color:#fafaf8;display:flex;align-items:flex-end"><span style="display:block">${esc(t.en)}</span></div>` };
  },
  // 10) 두꺼운 색 테두리 포스터 (정적·중간)
  'n-color-border'(ctx) {
    const { W, H, f, t, pal, v } = ctx; const B = Math.round(W * pickV(v[0], [.05, .07])); const fh = Math.round(H * .22);
    return { css: '', html: `
<div style="position:absolute;inset:0;background:${pal.accent}"></div>
<div style="position:absolute;left:${B}px;top:${B}px;right:${B}px;bottom:${fh}px;overflow:hidden">${imgTag(ctx.img)}</div>
<div class="fit" style="position:absolute;left:${B}px;width:${W - 2 * B}px;bottom:${Math.round(fh * .42)}px;height:${Math.round(fh * .5)}px;font:${f.dispW} ${Math.round(fh * .5)}px/1 ${f.disp};white-space:nowrap;color:${pal.onAccent}">${esc(t.en)}</div>
<div style="position:absolute;left:${B}px;right:${B}px;bottom:${Math.round(fh * .1)}px;display:flex;justify-content:space-between;align-items:flex-end;color:${pal.onAccent}"><div style="font:400 ${Math.round(W / 22)}px ${f.ko}">${esc(t.ko)}</div><div style="font:600 ${Math.round(W / 36)}px/1.4 ${f.small};text-align:right">${esc(t.date)}<br>${esc(t.place)}</div></div>` };
  },
  // 11) 사진 사선 둘로 나누기 (동적)
  'n-diagonal-two'(ctx) {
    const { W, H, f, t, pal } = ctx; const P = Math.round(W * .06);
    return { css: '', html: `
<div style="position:absolute;inset:0;clip-path:polygon(0 0,100% 0,100% 38%,0 62%)">${imgTag(ctx.img)}</div>
<div style="position:absolute;inset:0;clip-path:polygon(0 66%,100% 42%,100% 100%,0 100%)">${imgTag(ctx.imgs[1] || ctx.img, '50% 60%')}</div>
<div class="fit" style="position:absolute;left:${P}px;width:${W - 2 * P}px;top:${Math.round(H * .44)}px;height:${Math.round(H * .13)}px;transform:rotate(-12deg);font:${f.dispW} ${Math.round(W / 6)}px/1 ${f.disp};white-space:nowrap;text-align:center;${titleFx(ctx)}">${esc(t.en)}</div>
<div style="position:absolute;left:${P}px;top:${P}px;background:${pal.bg};padding:10px 16px;font:400 ${Math.round(W / 20)}px ${f.ko};color:${pal.ink}">${esc(t.ko)}</div>
<div style="position:absolute;right:${P}px;bottom:${P}px;background:${pal.bg};padding:12px 18px">${infoLines(ctx, pal.ink, .7, 'right')}</div>` };
  },
  // 12) 제목 두 줄을 사진 위아래로 나눠 끼우기 (동적·중간)
  'n-sandwich'(ctx) {
    const { W, H, f, t, pal } = ctx; const P = Math.round(W * .06); const ws = t.en.split(' ');
    const a = ws.slice(0, Math.ceil(ws.length / 2)).join(' '), b = ws.slice(Math.ceil(ws.length / 2)).join(' ') || t.num;
    return { css: '', html: `
<div class="fit" style="position:absolute;left:${P}px;width:${W - 2 * P}px;top:${Math.round(H * .04)}px;height:${Math.round(H * .17)}px;font:${f.dispW} ${Math.round(W / 3.5)}px/1 ${f.disp};white-space:nowrap;${titleFx(ctx)}">${esc(a)}</div>
<div style="position:absolute;left:0;top:${Math.round(H * .23)}px;width:${W}px;height:${Math.round(H * .44)}px">${imgTag(ctx.img)}</div>
<div class="fit" style="position:absolute;left:${P}px;width:${W - 2 * P}px;top:${Math.round(H * .69)}px;height:${Math.round(H * .15)}px;text-align:right;font:${f.dispW} ${Math.round(W / 3.5)}px/1 ${f.disp};white-space:nowrap;${titleFx(ctx, 'accent')}">${esc(b)}</div>
<div style="position:absolute;left:${P}px;right:${P}px;bottom:${Math.round(H * .03)}px;display:flex;justify-content:space-between;align-items:flex-end;gap:20px"><div style="font:400 ${Math.round(W / 17)}px ${f.ko};color:${pal.ink}">${esc(t.ko)}</div>${infoLines(ctx, pal.ink, .7, 'right')}</div>` };
  },
};

// 기운(energy)별로 쓸 수 있는 구성 (12/11 고르기 결과·운영자 원칙 반영). 원형 중심·글자만·가로 띠는 뺌.
export const BY_ENERGY = {
  dynamic: ['comp-full-bleed-band', 'comp-editorial', 'comp-diagonal', 'comp-big-number', 'comp-top-title', 'comp-collage', 'comp-split-vertical', 'n-overlay-bottom', 'n-vertical-title', 'n-crossing-title', 'n-big-title-bottom', 'n-stacked-two', 'n-sticker-burst', 'n-editorial-b', 'n-diagonal-two', 'n-sandwich'],
  mid: ['comp-full-bleed-band', 'comp-editorial', 'comp-top-title', 'comp-collage', 'comp-split-vertical', 'comp-grid-info', 'comp-frame', 'comp-z-path', 'comp-cutout-hero', 'n-overlay-bottom', 'n-crossing-title', 'n-big-title-bottom', 'n-editorial-b', 'n-color-border', 'n-sandwich', 'n-sticker-burst'],
  static: ['comp-margin-note', 'comp-frame', 'comp-center-symmetric', 'comp-split-vertical', 'comp-editorial', 'comp-grid-info', 'comp-z-path', 'n-vertical-korean', 'n-editorial-b', 'n-color-border', 'n-big-title-bottom', 'n-ticket', 'n-overlay-bottom'],
};
export const LAYOUT_NAMES = {
  'n-overlay-bottom': '사진 꽉 + 아래 큰 제목', 'n-vertical-title': '세로로 세운 제목', 'n-crossing-title': '경계를 가로지르는 제목', 'n-big-title-bottom': '사진 위 · 아래 꽉 찬 제목',
  'n-stacked-two': '사진 두 장 + 가운데 띠', 'n-sticker-burst': '사진 꽉 + 원형 스티커', 'n-ticket': '티켓', 'n-vertical-korean': '세로쓰기 한글 제목', 'n-editorial-b': '잡지 표지 B',
  'n-color-border': '두꺼운 색 테두리', 'n-diagonal-two': '사선으로 나눈 사진 둘', 'n-sandwich': '사진을 끼운 두 줄 제목',
};
