// 마스터 디자인 공통 도구(12/14). 마스터 하나 = 사람이 한 장을 처음부터 디자인한 것.
// 주제가 바뀌어도 구도·글자 만들기·색 쓰는 법이 마스터마다 완전히 다르다(설정값 채우기가 아님).
// 방식: vendor/anthropic-skills/canvas-design(Apache-2.0) — 먼저 디자인 철학, 그다음 공들인 한 장.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

export const ROOT = path.resolve(import.meta.dirname, '../..');
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const words = (s) => String(s).split(' ').filter(Boolean);

// 색: 주제 핵심 색에서. 대비·검정 글자 규칙(운영자 12/14)을 지킨다
export const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rl = (h) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; const [R, G, B] = hx(h); return .2126 * f(R) + .7152 * f(G) + .0722 * f(B); };
export const contrast = (a, b) => { const x = rl(a), y = rl(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
export const lum = (h) => { const [R, G, B] = hx(h); return (.299 * R + .587 * G + .114 * B) / 255; };
export const hsv = (h) => { const [R, G, B] = hx(h).map((v) => v / 255); const mx = Math.max(R, G, B), mn = Math.min(R, G, B), d = mx - mn; let hh = 0; if (d) hh = (mx === R ? ((G - B) / d) % 6 : mx === G ? (B - R) / d + 2 : (R - G) / d + 4) * 60; return [(hh + 360) % 360, mx ? d / mx : 0, mx]; };
export const mix = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const readableOn = (bg, cands) => cands.find((c) => contrast(c, bg) >= 4.5 && !(lum(c) < .3 && (lum(bg) < .5 || redOrBlue(bg)))) || (lum(bg) < .55 ? '#ffffff' : '#111111');
export const redOrBlue = (h) => { const [hh, s] = hsv(h); return s > .45 && (hh >= 340 || hh <= 15 || (hh >= 200 && hh <= 265)); };
export const vivid = (cc) => [...cc.colors].sort((a, b) => hsv(b)[1] - hsv(a)[1]);

// 글꼴: 로컬 TTF(opentype·three용) + 같은 글꼴을 CSS로도
export const FONT_FILES = { BlackHanSans: 'BlackHanSans-Regular.ttf', Jua: 'Jua-Regular.ttf', DoHyeon: 'DoHyeon-Regular.ttf', DelaGothic: 'DelaGothicOne-Regular.ttf', BagelFat: 'BagelFatOne-Regular.ttf', Anton: 'Anton-Regular.ttf', Shrikhand: 'Shrikhand-Regular.ttf', Gaegu: 'Gaegu-Bold.ttf', NanumBrush: 'NanumBrushScript-Regular.ttf', SongMyung: 'SongMyung-Regular.ttf', Dokdo: 'Dokdo-Regular.ttf', EastSeaDokdo: 'EastSeaDokdo-Regular.ttf', BWPicture: 'BlackAndWhitePicture-Regular.ttf', PermanentMarker: 'PermanentMarker-Regular.ttf', Sedgwick: 'SedgwickAveDisplay-Regular.ttf', RubikSpray: 'RubikSprayPaint-Regular.ttf', NanumMyeongjoEB: 'NanumMyeongjo-ExtraBold.ttf' };
export const fontFaces = () => Object.entries(FONT_FILES).map(([k, f]) => `@font-face{font-family:'${k}';src:url('/assets/fonts/${f}')}`).join('');
export const GFONTS = 'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;700;900&family=Noto+Serif+KR:wght@700;900&family=Space+Mono:wght@700&family=Instrument+Serif:ital@0;1&family=Great+Vibes&family=Yellowtail&family=Rye&family=Alfa+Slab+One&family=Fraunces:ital,wght@0,700;1,700&display=swap';

export function page({ W, H, bg = '#fff', css = '', body = '', head = '', script = '' }) {
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><link rel="stylesheet" href="${GFONTS}"><style>${fontFaces()}
html,body{margin:0;background:#fff}section.tpl{position:relative;width:${W}px;height:${H}px;overflow:hidden;background:${bg};font-family:'Noto Sans KR',sans-serif;word-break:keep-all;overflow-wrap:normal}
.ab{position:absolute}.nw{white-space:nowrap}${css}</style><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script><script>addEventListener('error',()=>{document.body&&(document.body.dataset.ready='err')});addEventListener('unhandledrejection',()=>{document.body.dataset.ready='err'})</script>${head}</head><body><section class="tpl">${body}</section>
<script type="module">await document.fonts.ready; await Promise.all([...document.querySelectorAll('.fit')].map((e)=>document.fonts.load('100px '+getComputedStyle(e).fontFamily.split(',')[0], e.textContent).catch(()=>0)));
for(const e of document.querySelectorAll('.fit')){ if(!e.firstElementChild||!e.firstElementChild.classList.contains('fi')) e.innerHTML='<span class="fi" style="display:inline-block;white-space:nowrap">'+e.innerHTML+'</span>'; const sp=e.firstElementChild; e.style.fontSize='100px'; const w=sp.offsetWidth, h=sp.offsetHeight; let s=100*(+e.dataset.w)/w; if(e.dataset.h) s=Math.min(s,100*(+e.dataset.h)/h); if(e.dataset.max) s=Math.min(s,+e.dataset.max); e.style.fontSize=s+'px'; }
${script || ''}
await document.fonts.ready; if(!window.__async) document.body.dataset.ready='1';</script></body></html>`;
}

// 브라우저 안 opentype 도우미(글자를 선으로): 한 줄을 주어진 폭에 꽉 맞춘 SVG path 문자열
export const OT_HELPER = `
import * as opentype from '/node_modules/opentype.js/dist/opentype.mjs';
const _fc={}; window.loadFont=async(n)=>_fc[n]||(_fc[n]=opentype.parse(await (await fetch('/assets/fonts/'+n)).arrayBuffer()));
window.fitPath=(font,text,w,x=0,y=0,maxH=1e9)=>{let p=font.getPath(text,0,0,100);let b=p.getBoundingBox();let s=w/(b.x2-b.x1);if((b.y2-b.y1)*s>maxH)s=maxH/(b.y2-b.y1);p=font.getPath(text,0,0,100*s);b=p.getBoundingBox();const dx=x-b.x1,dy=y-b.y1;return {d:font.getPath(text,dx,dy,100*s).toPathData(2),w:b.x2-b.x1,h:b.y2-b.y1,size:100*s};};
`;

// 정적 파일 서버(모듈·글꼴을 http로)
export function serve() {
  const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.hdr': 'application/octet-stream' };
  const srv = http.createServer((req, res) => { const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0])); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream', 'access-control-allow-origin': '*' }); fs.createReadStream(p).pipe(res); });
  return new Promise((ok) => srv.listen(0, '127.0.0.1', () => ok({ srv, base: `http://127.0.0.1:${srv.address().port}` })));
}
export const rel = (abs) => '/' + path.relative(ROOT, abs).split(path.sep).join('/');
