// 스트릿 포스터 공용 부품(핀 공부 1에서 나온 것): 찢긴 종이, 스프레이, 낙서, 정보 쪽지, 그래피티 제목(브라우저에서 글꼴 윤곽으로).
import { esc, contrast } from '../masters/lib.mjs';
// 글자 색이 바탕에서 잘 안 읽히면(4.5:1 미만) 흰색·검정 중 더 잘 읽히는 쪽으로
const fix = (bg, col) => (contrast(col, bg) >= 4.5 ? col : contrast('#ffffff', bg) >= contrast('#151515', bg) ? '#ffffff' : '#151515');

export const W = 1080, H = 1350;
export const mk = (r) => ({ pick: (a) => a[Math.floor(r() * a.length)], rr: (a, b) => a + r() * (b - a) });

export const defs = (seed) => `<defs>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="${seed}"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0"/></filter>
  <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="${seed + 3}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="10"/><feDropShadow dx="3" dy="5" stdDeviation="4" flood-opacity=".35"/></filter>
  <filter id="spray" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="3" seed="${seed + 5}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="70"/><feGaussianBlur stdDeviation="7"/></filter>
  <filter id="crayon"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${seed + 7}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5"/></filter>
  <filter id="soft"><feGaussianBlur stdDeviation="16"/></filter>
  <filter id="splashf" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".055" numOctaves="4" seed="${seed + 13}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="34"/></filter>
  <filter id="smearf" x="-10%" y="-20%" width="120%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="3" seed="${seed + 17}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="26" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".006 .32" numOctaves="2" seed="${seed + 19}" result="s"/><feColorMatrix in="s" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -5 3.6" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>
  <filter id="wrinkle"><feTurbulence type="fractalNoise" baseFrequency=".012 .05" numOctaves="3" seed="${seed + 11}" result="n"/><feDiffuseLighting in="n" surfaceScale="3" lighting-color="#fff"><feDistantLight azimuth="235" elevation="55"/></feDiffuseLighting><feComposite in2="SourceGraphic" operator="in"/></filter>
</defs>`;

export function torn(r, x, y, w, h, rot, col, extra = '') {
  const pts = []; const n = 18; const j = () => (r() - .5) * 16;
  for (let i = 0; i <= n; i++) pts.push([x + w * i / n, y + j()]); for (let i = 0; i <= n; i++) pts.push([x + w + j(), y + h * i / n]);
  for (let i = n; i >= 0; i--) pts.push([x + w * i / n, y + h + j()]); for (let i = n; i >= 0; i--) pts.push([x + j(), y + h * i / n]);
  return `<polygon points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="${col}" transform="rotate(${rot} ${x + w / 2} ${y + h / 2})" filter="url(#paper)" ${extra}/>`;
}
export function spray(r, cx, cy, rx, ry, col, op = .9) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${col}" filter="url(#spray)" opacity="${op}"/>` +
    Array.from({ length: 34 }, () => { const a = r() * 6.283, d = (1 + r() * .9) * Math.max(rx, ry); return `<circle cx="${(cx + Math.cos(a) * d).toFixed(0)}" cy="${(cy + Math.sin(a) * d * .8).toFixed(0)}" r="${(1 + r() * 5).toFixed(1)}" fill="${col}"/>`; }).join('');
}
// 벽에 페인트를 통째로 집어던진 자국(운영자 12/15: 스프레이처럼 예쁘게 '치익'이 아니라 날카롭고 거칠게)
export function splash(r, cx, cy, R, col, op = 1) {
  const N = 70; const pts = [];
  for (let i = 0; i < N; i++) { const a = i / N * 6.283; let d = R * (0.72 + r() * .3); if (r() < .18) d = R * (1.25 + r() * .9); pts.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d * .85]); }
  let g = `<polygon points="${pts.map((p) => p.map((v) => v.toFixed(0)).join(',')).join(' ')}" fill="${col}" filter="url(#splashf)"/>`;
  for (let i = 0; i < 9; i++) { const a = r() * 6.283, l = R * (1.3 + r() * 1.1), w = R * (.05 + r() * .06); const ex = Math.cos(a), ey = Math.sin(a) * .85;
    g += `<polygon points="${(cx - ey * w).toFixed(0)},${(cy + ex * w).toFixed(0)} ${(cx + ex * l).toFixed(0)},${(cy + ey * l).toFixed(0)} ${(cx + ey * w).toFixed(0)},${(cy - ex * w).toFixed(0)}" fill="${col}"/>`; }
  for (let i = 0; i < 46; i++) { const a = r() * 6.283, d = R * (1.05 + r() * 1.5), s = Math.max(2, R * .07 * (1 - (d / R - 1) / 1.6) * (0.4 + r())); const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * .85;
    g += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(s * 1.8).toFixed(1)}" ry="${(s * .7).toFixed(1)}" fill="${col}" transform="rotate(${(a * 57.3).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`; }
  for (let i = 0; i < 4; i++) { const x = cx + (r() - .5) * R * 1.2, w = 6 + r() * 9; g += `<rect x="${x.toFixed(0)}" y="${(cy + R * .5).toFixed(0)}" width="${w.toFixed(0)}" height="${(R * (.5 + r() * 1.1)).toFixed(0)}" rx="${(w / 2).toFixed(1)}" fill="${col}"/>`; }
  return `<g opacity="${op}">${g}</g>`;
}
// 넓은 붓·롤러로 거칠게 문댄 페인트(가장자리가 들쭉날쭉, 결 사이로 벽이 비침)
export function smear(r, x, y, w, h, rot, col, op = 1) {
  return `<g opacity="${op}" transform="rotate(${rot} ${x + w / 2} ${y + h / 2})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}" filter="url(#smearf)"/></g>`;
}

export const DOODLES = {
  crown: (s, c) => `<path d="M0 ${60 * s} L${8 * s} 0 L${38 * s} ${38 * s} L${62 * s} ${-6 * s} L${88 * s} ${36 * s} L${116 * s} ${2 * s} L${120 * s} ${62 * s} Z" fill="none" stroke="${c}" stroke-width="${9 * s}" stroke-linejoin="round" filter="url(#crayon)"/>`,
  smileDrip: (s, c) => `<g filter="url(#crayon)"><g fill="none" stroke="${c}" stroke-width="${11 * s}" stroke-linecap="round"><circle r="${62 * s}"/><path d="M${-32 * s} ${-26 * s} l${20 * s} ${20 * s} M${-32 * s} ${-6 * s} l${20 * s} ${-20 * s} M${12 * s} ${-26 * s} l${20 * s} ${20 * s} M${12 * s} ${-6 * s} l${20 * s} ${-20 * s}"/><path d="M${-36 * s} ${16 * s} Q0 ${54 * s} ${36 * s} ${16 * s}"/></g>${[-38, -18, 4, 22, 40].map((x, i) => { const top = Math.sqrt(Math.max(0, 62 * 62 - x * x)) * s; const len = [38, 70, 50, 92, 30][i] * s; const w = (i % 2 ? 7 : 9) * s; return `<rect x="${x * s - w / 2}" y="${top - 4 * s}" width="${w}" height="${len}" rx="${w / 2}" fill="${c}"/><circle cx="${x * s}" cy="${top + len - 2 * s}" r="${w * .75}" fill="${c}"/>`; }).join('')}</g>`,
  smile: (s, c) => `<g filter="url(#crayon)" fill="none" stroke="${c}" stroke-width="${9 * s}" stroke-linecap="round"><circle r="${62 * s}"/><path d="M${-30 * s} ${-22 * s} l${18 * s} ${18 * s} M${-30 * s} ${-4 * s} l${18 * s} ${-18 * s} M${14 * s} ${-22 * s} l${18 * s} ${18 * s} M${14 * s} ${-4 * s} l${18 * s} ${-18 * s}"/><path d="M${-34 * s} ${18 * s} Q0 ${52 * s} ${34 * s} ${18 * s}"/></g>`,
  bolt: (s, c) => `<path d="M0 0 L${70 * s} ${40 * s} L${40 * s} ${50 * s} L${120 * s} ${110 * s}" fill="none" stroke="${c}" stroke-width="${11 * s}" stroke-linejoin="round" stroke-linecap="round" filter="url(#crayon)"/>`,
  x: (s, c) => `<path d="M0 0 l${60 * s} ${60 * s} M${60 * s} 0 l${-60 * s} ${60 * s}" stroke="${c}" stroke-width="${12 * s}" stroke-linecap="round" filter="url(#crayon)"/>`,
  star: (s, c) => `<path d="M0 ${-40 * s} L${12 * s} ${-12 * s} L${42 * s} ${-10 * s} L${18 * s} ${10 * s} L${26 * s} ${40 * s} L0 ${22 * s} L${-26 * s} ${40 * s} L${-18 * s} ${10 * s} L${-42 * s} ${-10 * s} L${-12 * s} ${-12 * s} Z" fill="none" stroke="${c}" stroke-width="${8 * s}" stroke-linejoin="round" filter="url(#crayon)"/>`,
  heart: (s, c) => `<path d="M0 ${40 * s} C${-70 * s} ${-10 * s} ${-30 * s} ${-60 * s} 0 ${-20 * s} C${30 * s} ${-60 * s} ${70 * s} ${-10 * s} 0 ${40 * s}Z" fill="none" stroke="${c}" stroke-width="${9 * s}" filter="url(#crayon)"/>`,
  spiral: (s, c) => `<path d="${Array.from({ length: 40 }, (_, i) => { const a = i * .45, d = 4 + i * 1.6; return (i ? 'L' : 'M') + (Math.cos(a) * d * s).toFixed(1) + ' ' + (Math.sin(a) * d * s).toFixed(1); }).join(' ')}" fill="none" stroke="${c}" stroke-width="${8 * s}" stroke-linecap="round" filter="url(#crayon)"/>`,
  zigzag: (s, c) => `<path d="M0 0 l${25 * s} ${-30 * s} l${25 * s} ${30 * s} l${25 * s} ${-30 * s} l${25 * s} ${30 * s} l${25 * s} ${-30 * s}" fill="none" stroke="${c}" stroke-width="${9 * s}" stroke-linejoin="round" stroke-linecap="round" filter="url(#crayon)"/>`,
  sparkle: (s, c) => `<path d="M0 ${-50 * s} Q${6 * s} ${-6 * s} ${50 * s} 0 Q${6 * s} ${6 * s} 0 ${50 * s} Q${-6 * s} ${6 * s} ${-50 * s} 0 Q${-6 * s} ${-6 * s} 0 ${-50 * s}Z" fill="${c}" filter="url(#crayon)"/>`,
  hash: (s, c) => `<path d="M${15 * s} ${-40 * s} l${-10 * s} ${80 * s} M${45 * s} ${-40 * s} l${-10 * s} ${80 * s} M${-10 * s} ${-12 * s} h${70 * s} M${-16 * s} ${16 * s} h${70 * s}" stroke="${c}" stroke-width="${9 * s}" stroke-linecap="round" filter="url(#crayon)"/>`,
  bang: (s, c) => `<g filter="url(#crayon)" stroke="${c}" stroke-width="${11 * s}" stroke-linecap="round">${[0, 1, 2].map((k) => `<path d="M${k * 28 * s} ${-40 * s} v${50 * s}"/><circle cx="${k * 28 * s}" cy="${34 * s}" r="${3 * s}" fill="${c}"/>`).join('')}</g>`,
  arrow: (s, c) => `<path d="M0 0 q${60 * s} ${-70 * s} ${130 * s} ${-20 * s} m${-30 * s} ${-26 * s} l${30 * s} ${26 * s} l${-38 * s} ${12 * s}" fill="none" stroke="${c}" stroke-width="${8 * s}" stroke-linecap="round" stroke-linejoin="round" filter="url(#crayon)"/>`,
};
export function doodles(r, n, cols, free = () => true, sc = [.55, 1.2]) {
  const { pick, rr } = mk(r); let out = '';
  for (let i = 0; i < n; i++) { let x, y, k = 0; do { x = rr(50, W - 120); y = rr(80, H - 80); } while (!free(x, y) && ++k < 40);
    out += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${rr(-25, 25).toFixed(0)})">${DOODLES[pick(Object.keys(DOODLES))](rr(...sc), pick(cols))}</g>`; }
  return out;
}

// 정보(크게: 포스터의 목적은 날짜·장소 — 운영자 12/15)
export const hand = (ko) => (ko ? "'Dokdo'" : "'PermanentMarker'");
export function infoCard(t, ko, { left = 36, top = 30, right, bottom, bg, col, rot = -3, maxW = 620, size } = {}) { col = fix(bg, col);
  const info = ko ? t.infoKo : t.infoEn; const fs = size || (ko ? 60 : 46);
  const pos = `${right != null ? `right:${right}px;` : `left:${left}px;`}${bottom != null ? `bottom:${bottom}px;` : `top:${top}px;`}`;
  return `<div class="ab" style="${pos}max-width:${maxW}px;transform:rotate(${rot}deg);background:${bg};box-shadow:4px 6px 0 rgba(0,0,0,.3);padding:14px 22px 16px;clip-path:polygon(0 4%,6% 0,40% 3%,72% 0,100% 5%,98% 46%,100% 96%,64% 100%,30% 97%,0 100%,2% 52%);color:${col};font:400 ${fs}px/1.08 ${hand(ko)};white-space:normal">${info.map((x, i) => (i === 0 ? `<span style="font-size:1.18em">${esc(x)}</span>` : esc(x))).join('<br>')}</div>`;
}
export function tagBox(t, ko, { right = 30, top = 42, left, bottom, bg, col, rot = 4, vertical = true } = {}) { col = fix(bg, col);
  const tags = ko ? t.tagsKo : t.tagsEn; const pos = `${left != null ? `left:${left}px;` : `right:${right}px;`}${bottom != null ? `bottom:${bottom}px;` : `top:${top}px;`}`;
  return `<div class="ab nw" style="${pos}max-width:340px;transform:rotate(${rot}deg);background:${bg};color:${col};padding:12px 20px;font:400 ${ko ? 42 : 34}px/1.2 ${hand(ko)};text-align:right">${tags.map(esc).join(vertical ? '<br>' : ' / ')}</div>`;
}
export function tape(t, ko, { left = 56, bottom = 46, right, top, bg, col, rot = -5 } = {}) { col = fix(bg, col);
  const pos = `${right != null ? `right:${right}px;` : `left:${left}px;`}${top != null ? `top:${top}px;` : `bottom:${bottom}px;`}`;
  return `<div class="ab nw" style="${pos}transform:rotate(${rot}deg);background:${bg};color:${col};padding:12px 30px;font:400 ${ko ? 48 : 40}px ${hand(ko)};box-shadow:3px 4px 0 rgba(0,0,0,.35)">${esc(t.tape[ko ? 0 : 1])}</div>`;
}

// 브라우저: 그래피티 제목(글자마다 흔들기·입체 그림자·흘러내림·반짝임·번짐). gTitle({...}) 로 부른다.
export const TITLE_JS = `
window.gTitle = async (o) => {
  const f = await loadFont(o.font); const W=${W}, H=${H}; let seed=o.seed||7; const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  const lines=o.lines; const wl=lines.map(l=>[...l.text.replace(/ /g,'')].length);
  const mkl=(L)=>{ let x=0; const gl=[]; const ws=L.text.split(' '); ws.forEach((w,wi)=>{ const sc=(L.emph!=null&&wi===L.emph)?1.4:1; if(wi) x+=f.getAdvanceWidth(' ',100)*.55; for(const c of [...w]){ gl.push({c,x,sc,rot:(R()-.5)*(o.jitter??10),dy:(R()-.5)*100*.08}); x+=f.getAdvanceWidth(c,100*sc)*(o.track??.92);} }); return {gl,adv:x}; };
  const M=lines.map((L,i)=>{ const m=mkl(L); const s=(o.maxW*(L.w||1))/m.adv; const size=100*Math.min(s, (L.h||1)*o.lineH/70);
    const parts=m.gl.map(g=>{ const p=f.getPath(g.c,0,0,size*g.sc); let d=p.toPathData(2);
      let spk='', spkI=''; if(o.flick){ // 붓을 날려 쓴 끝: 아주 뾰족한 모서리에만, 바깥으로 가늘어지는 붓끝(외곽선과 따로 그려 검정이 번지지 않게)
        const P2=new Path2D(d); const cv=document.createElement('canvas').getContext('2d'); const cs=[]; let cur=[];
        for(const c of p.commands){ if(c.type==='M'){ if(cur.length) cs.push(cur); cur=[[c.x,c.y]]; } else if(c.type==='Z'){ if(cur.length) cs.push(cur); cur=[]; } else cur.push([c.x,c.y]); } if(cur.length) cs.push(cur);
        let cnt=0; for(const pts of cs){ const n=pts.length; if(n<3) continue; for(let i=0;i<n;i++){ if(cnt>=(o.flickMax??4)) break; const a=pts[(i-1+n)%n], v=pts[i], b=pts[(i+1)%n];
          const ax=a[0]-v[0], ay=a[1]-v[1], bx=b[0]-v[0], by=b[1]-v[1]; const la=Math.hypot(ax,ay)||1, lb=Math.hypot(bx,by)||1; const cos=(ax*bx+ay*by)/(la*lb);
          if(la<size*.03||lb<size*.03) continue; if(cos>0.15 && R()<(o.flickP??.6)){ let dx=-(ax/la+bx/lb), dy=-(ay/la+by/lb); const l=Math.hypot(dx,dy)||1; dx/=l; dy/=l;
            const len=size*(.04+R()*(o.flick)); const tx=v[0]+dx*len, ty=v[1]+dy*len; if(cv.isPointInPath(P2,tx,ty)) continue; const w=size*(.02+R()*.015);
            const tri=(k,ww)=>'M'+(v[0]-dy*ww).toFixed(1)+' '+(v[1]+dx*ww).toFixed(1)+' L'+(v[0]+dx*len*k).toFixed(1)+' '+(v[1]+dy*len*k).toFixed(1)+' L'+(v[0]+dy*ww).toFixed(1)+' '+(v[1]-dx*ww).toFixed(1)+'Z ';
            spk+=tri(1,w); spkI+=tri(1.22,w*1.9); cnt++; } } } }
      return {g,d,spk,spkI,bb:p.getBoundingBox(),gx:g.x*size/100,dy:g.dy*size/100}; }).filter(p=>p.bb.x2>p.bb.x1);
    const top=Math.min(...parts.map(p=>p.bb.y1+p.dy)), bot=Math.max(...parts.map(p=>p.bb.y2+p.dy)); const wd=Math.max(...parts.map(p=>p.gx+p.bb.x2)); return {L,size,parts,top,bot,wd}; });
  const gap=o.gap??H*.02; let tot=M.reduce((a,m)=>a+(m.bot-m.top),0)+gap*(M.length-1);
  let k=1; if(o.maxH&&tot>o.maxH){ k=o.maxH/tot; } // 넘치면 전체 축소
  let cur=o.cy-tot*k/2; const out=[]; const defs=[]; const ink=o.ink||'#151515';
  M.forEach((m,i)=>{ const size=m.size*k; const y=cur-m.top*k; cur+=(m.bot-m.top)*k+gap*k; const x0=o.cx-m.wd*k/2+(m.L.dx||0);
    const all=m.parts.map(p=>{ const cx=(p.bb.x1+p.bb.x2)/2, cy=(p.bb.y1+p.bb.y2)/2; return '<path d="'+p.d+'" transform="translate('+(x0+p.gx*k).toFixed(1)+' '+(y+p.dy*k).toFixed(1)+') scale('+k+') rotate('+p.g.rot.toFixed(1)+' '+cx.toFixed(1)+' '+cy.toFixed(1)+')"/>'; }).join('');
    const tf=(p)=>{ const cx=(p.bb.x1+p.bb.x2)/2, cy=(p.bb.y1+p.bb.y2)/2; return 'translate('+(x0+p.gx*k).toFixed(1)+' '+(y+p.dy*k).toFixed(1)+') scale('+k+') rotate('+p.g.rot.toFixed(1)+' '+cx.toFixed(1)+' '+cy.toFixed(1)+')'; };
    const spI=m.parts.filter(p=>p.spkI).map(p=>'<path d="'+p.spkI+'" transform="'+tf(p)+'"/>').join(''), spC=m.parts.filter(p=>p.spk).map(p=>'<path d="'+p.spk+'" transform="'+tf(p)+'"/>').join('');
    const col=m.L.color; const sw=size*.13/k; let g='';
    if(o.outer) g+='<g fill="'+o.outer+'" stroke="'+o.outer+'" stroke-width="'+(sw*3.4)+'" stroke-linejoin="round">'+all+'</g>'; // 스티커처럼 바깥 흰 테두리
    if(o.glow) g+='<g fill="'+o.glow+'" stroke="'+o.glow+'" stroke-width="'+(sw*2.4)+'" opacity="'+(o.glowOp??.55)+'" filter="url(#tglow)">'+all+'</g>';
    const ex=o.extrude??14; for(let e=ex;e>=1;e--) g+='<g fill="'+ink+'" stroke="'+ink+'" stroke-width="'+sw+'" stroke-linejoin="round" transform="translate('+(e*1.1)+' '+(e*1.3)+')">'+all+'</g>';
    let drips=''; if(o.drips!==0) m.parts.forEach(p=>{ if(R()<(o.drips??.45)){ const bx=x0+(p.gx+p.bb.x1+(p.bb.x2-p.bb.x1)*(.2+R()*.6))*k; const by=y+(p.dy+p.bb.y2)*k-6; const len=size*(.15+R()*.4); const w=size*(.05+R()*.04); drips+='<path d="M'+(bx-w/2).toFixed(1)+' '+by.toFixed(1)+' v'+len.toFixed(1)+' a'+(w/2).toFixed(1)+' '+(w/2).toFixed(1)+' 0 0 0 '+w.toFixed(1)+' 0 v'+(-len).toFixed(1)+'z"/>'; } });
    g+='<g fill="'+col+'" stroke="'+ink+'" stroke-width="'+(size*.13*.55)+'">'+drips+'</g>';
    if(spI) g+='<g fill="'+(o.outline||ink)+'">'+spI+'</g>'; // 붓끝 검정 테두리
    g+='<g fill="'+col+'" stroke="'+(o.outline||ink)+'" stroke-width="'+sw+'" stroke-linejoin="round" paint-order="stroke">'+all+'</g>';
    if(spC) g+='<g fill="'+col+'">'+spC+'</g>'; // 붓끝
    if(m.L.emph!=null&&m.L.color2){ const big=m.parts.filter(p=>p.g.sc>1).map(p=>{ const cx=(p.bb.x1+p.bb.x2)/2, cy=(p.bb.y1+p.bb.y2)/2; return '<path d="'+p.d+'" transform="translate('+(x0+p.gx*k).toFixed(1)+' '+(y+p.dy*k).toFixed(1)+') scale('+k+') rotate('+p.g.rot.toFixed(1)+' '+cx.toFixed(1)+' '+cy.toFixed(1)+')"/>'; }).join(''); g+='<g fill="'+m.L.color2+'">'+big+'</g>'; }
    const id=o.id+'c'+i; defs.push('<clipPath id="'+id+'">'+all+'</clipPath>');
    if(o.shine!==false) g+='<g clip-path="url(#'+id+')" fill="none" stroke="#ffffff" stroke-width="'+(size*.035/k)+'" opacity=".75" transform="translate('+(-size*.03)+' '+(-size*.035)+')">'+all+'</g>';
    g+='<g clip-path="url(#'+id+')" filter="url(#ttex)"><rect x="0" y="0" width="'+W+'" height="'+H+'" fill="#000" opacity=".18"/></g>';
    if(o.brush){ g+='<g clip-path="url(#'+id+')"><rect x="0" y="0" width="'+W+'" height="'+H+'" fill="'+o.brush+'" filter="url(#tbrush)" opacity=".85"/></g>'; } // 마른 붓 자국(가로 결)
    out.push(g); });
  const el=document.getElementById(o.id);
  el.innerHTML='<defs><filter id="tglow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter><filter id="ttex"><feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.2 -.55"/></filter><filter id="tbrush"><feTurbulence type="fractalNoise" baseFrequency=".004 .22" numOctaves="3" seed="'+(o.seed||3)+'"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 4 -2.3"/><feComposite in="SourceGraphic" operator="in"/></filter><filter id="trough"><feTurbulence type="fractalNoise" baseFrequency=".08" numOctaves="2" seed="'+(o.seed||3)+'" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="'+(o.rough||0)+'"/></filter>'+defs.join('')+'</defs><g transform="rotate('+(o.rot??-6)+' '+o.cx+' '+o.cy+')"'+(o.rough?' filter="url(#trough)"':'')+'>'+out.join('')+'</g>';
};`;
