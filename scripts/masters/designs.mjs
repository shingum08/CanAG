// 마스터 디자인 10종(12/14). 하나하나가 따로 디자인한 한 장이다 — 구도·글자 만들기·색 쓰는 법이 서로 다르다.
// 운영자 핀 295장(docs/핀-뜯어보기.md)에서 묶음마다 '왜 좋은가'를 뽑아 새로 디자인했다(베끼지 않음).
import { esc, words, page, OT_HELPER, contrast, lum, mix, readableOn, vivid, hsv, redOrBlue } from './lib.mjs';

const fam = (t) => t.fam || 'life';
const lines2 = (s) => { const w = words(s); if (w.length <= 1) return w; const h = Math.ceil(w.length / 2); return [w.slice(0, h).join(' '), w.slice(h).join(' ')]; };
const info = (t) => [t.date, t.place, t.price].filter(Boolean);

export const MASTERS = [
  // ───────────── 01 부푼 3D 글자 ─────────────
  {
    id: 'm01-puffy3d', name: '부푼 3D 글자', pins: 'SOFT FROST · Taizo · MIDNIGHT GLOW · NEW COLLECTION',
    philosophy: '글자가 풍선처럼 부풀어 만지고 싶은 물건이 된다. 판에는 글자 하나만 크게, 부드러운 조명과 그림자로 무게를 준다. 색은 주제 색을 파스텔로 눌러 장난감처럼, 바탕은 같은 색의 더 짙은 그라데이션.',
    fits: (t) => ['dynamic', 'mid'].includes(t.energy) && ['food', 'outing', 'life', 'tech', 'music'].includes(fam(t)),
    make(t, cc, x) {
      const W = 1080, H = 1350; const vs = vivid(cc); const v = vs[0]; const chrome = ['tech', 'music'].includes(fam(t)) && x.r() < .5;
      const alt = vs.find((c) => Math.abs(hsv(c)[0] - hsv(v)[0]) > 40) || mix(v, '#ffffff', .55); const body = mix(alt, '#ffffff', .08), bg1 = mix(v, '#000000', .55), bg2 = mix(v, '#ffffff', .1);
      const L = lines2(t.ko); const font = x.r() < .5 ? 'Jua-Regular.ttf' : 'BagelFatOne-Regular.ttf';
      const ink = readableOn(bg1, ['#ffffff', cc.light]);
      return { W, H, html: page({ W, H, bg: `radial-gradient(120% 80% at 50% 35%, ${bg2}, ${bg1})`,
        css: `canvas{position:absolute;inset:0}.lab{color:${ink};font:700 30px 'Noto Sans KR';letter-spacing:.18em}`,
        body: `<div class="ab nw lab" style="left:70px;top:70px">${esc(t.en)}</div><div class="ab nw lab" style="right:70px;top:70px">${esc(t.date)}</div>
          <div class="ab" style="left:70px;right:70px;bottom:70px;display:flex;justify-content:space-between;color:${ink};font:700 30px 'Noto Sans KR'"><span>${esc(t.place)}</span><span>${esc(t.price || '')}</span></div>
          <div class="ab" aria-hidden="true" style="left:0;top:0;width:1px;height:1px;overflow:hidden">${esc(t.ko)}</div>`,
        script: `window.__async=1;
import * as THREE from '/node_modules/three/build/three.module.js';
import { RoomEnvironment } from '/node_modules/three/examples/jsm/environments/RoomEnvironment.js';
import * as opentype from '/node_modules/opentype.js/dist/opentype.mjs';
const font = opentype.parse(await (await fetch('/assets/fonts/${font}')).arrayBuffer());
const W=${W},H=${H}; const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}); r.setSize(W,H); r.toneMapping=THREE.ACESFilmicToneMapping; r.shadowMap.enabled=true; r.shadowMap.type=THREE.PCFSoftShadowMap; document.querySelector('section').prepend(r.domElement);
const scene=new THREE.Scene(); const pm=new THREE.PMREMGenerator(r); scene.environment=pm.fromScene(new RoomEnvironment(),0.04).texture; scene.environmentIntensity=.55;
const cam=new THREE.PerspectiveCamera(30,W/H,1,5000); cam.position.set(0,-120,1500); cam.lookAt(0,0,0);
const mat=new THREE.MeshPhysicalMaterial(${chrome ? `{color:0xdfe6f5,metalness:1,roughness:.12,clearcoat:1}` : `{color:new THREE.Color('${body}'),roughness:.32,clearcoat:.9,clearcoatRoughness:.25,sheen:1,sheenColor:new THREE.Color('#ffffff'),sheenRoughness:.5}`});
const lines=${JSON.stringify(L)}; const group=new THREE.Group(); let y=0; const lh=[];
for(const line of lines){ const p=font.getPath(line,0,0,200); const sp=new THREE.ShapePath(); for(const c of p.commands){ if(c.type==='M')sp.moveTo(c.x,-c.y); else if(c.type==='L')sp.lineTo(c.x,-c.y); else if(c.type==='Q')sp.quadraticCurveTo(c.x1,-c.y1,c.x,-c.y); else if(c.type==='C')sp.bezierCurveTo(c.x1,-c.y1,c.x2,-c.y2,c.x,-c.y);}
  const shapes=sp.toShapes(true); const g=new THREE.ExtrudeGeometry(shapes,{depth:18,bevelEnabled:true,bevelThickness:26,bevelSize:11,bevelSegments:10,curveSegments:10}); g.computeBoundingBox(); const bb=g.boundingBox; g.translate(-(bb.min.x+bb.max.x)/2,0,0);
  const m=new THREE.Mesh(g,mat); m.castShadow=true; const s=Math.min(540/(bb.max.x-bb.min.x), (560/lines.length-30)/(bb.max.y-bb.min.y)); m.scale.setScalar(s); m.position.z=0; lh.push((bb.max.y-bb.min.y)*m.scale.y); group.add(m); }
let tot=lh.reduce((a,b)=>a+b,0)+(lh.length-1)*30; let cy=tot/2+20; group.children.forEach((m,i)=>{ const bb=m.geometry.boundingBox; m.position.y=cy-bb.max.y*m.scale.y; cy-=lh[i]+30; });
group.rotation.x=-.12; group.rotation.y=${(x.r() - .5).toFixed(2)}*.35; scene.add(group);
const key=new THREE.DirectionalLight(0xffffff,2.2); key.position.set(-500,700,900); key.castShadow=true; key.shadow.mapSize.set(2048,2048); Object.assign(key.shadow.camera,{left:-900,right:900,top:900,bottom:-900}); scene.add(key); scene.add(new THREE.AmbientLight(0xffffff,.35));
const ground=new THREE.Mesh(new THREE.PlaneGeometry(4000,4000),new THREE.ShadowMaterial({opacity:.28})); ground.position.z=-60; ground.receiveShadow=true; scene.add(ground);
r.render(scene,cam); document.body.dataset.ready='1';` }) };
    },
  },
  // ───────────── 02 깊이 터널 ─────────────
  {
    id: 'm02-depth', name: '깊이로 빨려 드는 글자', pins: 'INFINITE DEPTHS OF MIND · THINK ABOUT THE FUTURE · UNREAL CITY',
    philosophy: '글자가 화면 안쪽으로 끝없이 이어진다. 앞면은 날카롭게, 뒤로 갈수록 흐리고 옅어져 공간이 생긴다. 색은 두 개 — 앞면의 짙은 색과 사라지는 바탕색.',
    fits: (t) => ['culture', 'tech', 'music', 'life'].includes(fam(t)),
    make(t, cc, x) {
      const W = 1080, H = 1350; const dark = x.r() < .5; const bg = dark ? cc.dark : '#eef0f4'; const face = dark ? readableOn(bg, [cc.light, '#ffffff']) : (lum(cc.dark) < .3 ? cc.dark : '#111111'); const far = dark ? vivid(cc)[0] : mix(vivid(cc)[0], '#ffffff', .6);
      const L = words(t.ko).length > 2 ? lines2(t.ko) : words(t.ko); const N = 34;
      return { W, H, html: page({ W, H, bg, css: `.lab{color:${face};font:700 28px 'Space Mono';letter-spacing:.08em}`,
        body: `<svg id="sv" class="ab" width="${W}" height="${H}" style="left:0;top:0"></svg>
          <div class="ab nw lab" style="left:70px;top:64px">${esc(t.en)}</div><div class="ab nw lab" style="right:70px;top:64px">${esc(t.num || '')}</div>
          <div class="ab nw" style="left:70px;bottom:70px;color:${face};font:700 30px 'Noto Sans KR'">${esc(info(t).slice(0, 2).join('  ·  '))}</div>
          <div class="ab" aria-hidden="true" style="left:0;top:0;width:1px;height:1px;overflow:hidden">${esc(t.ko)}</div>`,
        script: `${OT_HELPER} window.__async=1; const f=await loadFont('BlackHanSans-Regular.ttf'); const L=${JSON.stringify(L)}; const W=${W},H=${H};
const lh=(H*.5)/L.length; let out=''; const vp=[W/2,H*.78];
const ps=L.map((l,i)=>fitPath(f,l,W-160,80,H*.16+i*lh,lh*.92));
for(let k=${N};k>=0;k--){ const s=1-k*0.018, t=k/${N}; const col=k?'color-mix(in srgb, ${far} '+Math.round(t*100)+'%, ${face})':'${face}';
  const tx=vp[0]*(1-s), ty=vp[1]*(1-s)+k*3; out+='<g transform="translate('+tx+','+ty+') scale('+s+')" fill="'+col+'" '+(k?'opacity="'+(1-t*.7).toFixed(2)+'" filter="url(#b'+Math.min(6,Math.floor(k/6))+')"':'')+'>'+ps.map(p=>'<path d="'+p.d+'"/>').join('')+'</g>'; }
let defs='<defs>'+[0,1,2,3,4,5,6].map(i=>'<filter id="b'+i+'"><feGaussianBlur stdDeviation="'+(i*1.2)+'"/></filter>').join('')+'</defs>';
document.getElementById('sv').innerHTML=defs+out; document.body.dataset.ready='1';` }) };
    },
  },
  // ───────────── 03 빈티지 필름 간판 ─────────────
  {
    id: 'm03-vintagefilm', name: '빈티지 필름 간판', pins: 'FREE VINTAGE FONTS · GLAMOUR SHINE · 14 Luxury Fonts',
    philosophy: '오래된 작업실에 걸린 필름 한 줄. 칸마다 나무 간판이 하나씩 — 주제의 목록이 간판 글자가 된다. 사진은 세피아로 눌러 따뜻한 먼지 냄새를 내고, 제목은 위에 금빛 아치로 건다.',
    fits: (t) => ['culture', 'food', 'outing', 'music'].includes(fam(t)) && t.energy !== 'dynamic',
    make(t, cc, x) {
      const W = 1080, H = 1350; const ph = x.photo(0); const items = (t.items || []).slice(0, 6);
      const gold = '#e8c27a'; const fh = 118, top = 360;
      const frames = items.map((it, i) => { const y = top + i * (fh + 22); const wood = ['#6b4423', '#7a4e2a', '#5a3820'][i % 3]; const fnt = ["'Rye'", "'Alfa Slab One'", "'Fraunces'", "'Song Myung'"][i % 4];
        return `<div class="ab sign" style="left:250px;top:${y}px;width:580px;height:${fh}px;background:linear-gradient(180deg,${mix(wood, '#ffffff', .12)},${wood} 55%,${mix(wood, '#000000', .25)});box-shadow:inset 0 0 0 4px rgba(0,0,0,.35),inset 0 0 0 7px ${gold}55,0 8px 18px rgba(0,0,0,.5)"><div class="nw" style="font:400 ${/[가-힣]/.test(it) ? 54 : 62}px/${fh}px ${/[가-힣]/.test(it) ? "'SongMyung'" : fnt};color:#f6e7c8;text-align:center;text-shadow:0 2px 0 #2a1a0c">${esc(it)}</div></div>`; }).join('');
      const holes = Array.from({ length: 22 }, (_, i) => `<div class="ab" style="left:-2px;top:${i * 62 + 18}px;width:26px;height:34px;border-radius:5px;background:#e9dcc3"></div><div class="ab" style="right:-2px;top:${i * 62 + 18}px;width:26px;height:34px;border-radius:5px;background:#e9dcc3"></div>`).join('');
      return { W, H, html: page({ W, H, bg: '#2a1d14', css: `.ttl{font:400 96px/1 'Rye';background:linear-gradient(180deg,#fff3c9,${gold} 45%,#8a5a20 55%,#f7dd9a);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 #3a250f)}`,
        body: `<div class="ab" style="inset:0;background:url('${ph}') center/cover;filter:sepia(.85) brightness(.45) contrast(1.1)"></div><div class="ab" style="inset:0;background:radial-gradient(70% 60% at 50% 45%,transparent,rgba(10,5,0,.75))"></div>
          <div class="ab nw ttl fit" data-w="${W - 160}" data-max="96" style="left:0;right:0;top:110px;text-align:center">${esc(t.en)}</div>
          <div class="ab nw" style="left:0;right:0;top:230px;text-align:center;font:400 64px 'SongMyung';color:#f6e7c8;letter-spacing:.1em">${esc(t.ko)}</div>
          <div class="ab" style="left:200px;top:330px;width:680px;height:${items.length * (fh + 22) + 40}px;background:#161009;transform:rotate(-2deg);box-shadow:0 20px 40px rgba(0,0,0,.6)">${holes}<div class="ab" style="inset:0;transform:translateX(-200px) translateY(-330px)">${frames}</div></div>
          <div class="ab nw" style="left:0;right:0;bottom:80px;text-align:center"><span style="background:#7a2e1d;color:#f6e7c8;font:700 30px 'Noto Sans KR';padding:16px 40px;border-radius:40px;box-shadow:inset 0 0 0 3px ${gold}">${esc(info(t).slice(0, 2).join('  ·  '))}</span></div>` }) };
    },
  },
  // ───────────── 04 찢긴 종이 그런지 ─────────────
  {
    id: 'm04-tornzine', name: '찢긴 종이 그런지', pins: 'CHASE YOUR WILDEST IDEAS · BE YOUR OWN HYPE · CREATE MORE CONSUME LESS',
    philosophy: '벽에 덧붙인 전단처럼 단어마다 다른 종이를 찢어 붙인다. 글자는 한 글자씩 다른 원색, 망점과 낙서와 체크 테이프가 소음을 만든다. 정돈되지 않은 에너지가 주제다.',
    fits: (t) => ['dynamic'].includes(t.energy) || ['music', 'sport'].includes(fam(t)),
    make(t, cc, x) {
      const W = 1080, H = 1350; const ws = [...words(t.ko), ...words(t.en).slice(0, 2)].slice(0, 4);
      const pal = [...vivid(cc).slice(0, 3), '#f4f1e8', '#111111', '#ff3d7f', '#d4ff3c', '#3d7bff']; const sh = H * .82 / ws.length;
      const torn = (y, h, col, rot) => { const pts = []; for (let i = 0; i <= 30; i++) pts.push(`${(i / 30 * 104 - 2).toFixed(1)}% ${(x.r() * 7).toFixed(1)}%`); for (let i = 30; i >= 0; i--) pts.push(`${(i / 30 * 104 - 2).toFixed(1)}% ${(93 + x.r() * 7).toFixed(1)}%`);
        return `<div class="ab" style="left:-20px;right:-20px;top:${y}px;height:${h}px;background:${col};clip-path:polygon(${pts.join(',')});transform:rotate(${rot}deg)"></div>`; };
      let body = ''; ws.forEach((w, i) => { const y = H * .08 + i * sh; const pc = pal[(i * 2 + 3) % pal.length]; const rot = ((x.r() - .5) * 4).toFixed(1); body += torn(y, sh * .96, pc, rot);
        const cs = [...w].map((ch, k) => { let c = pal[(i + k) % 5]; if (contrast(c, pc) < 3 || (lum(c) < .2 && redOrBlue(pc))) c = lum(pc) > .5 && !redOrBlue(pc) ? '#111111' : '#f4f1e8'; return `<span style="color:${c}">${esc(ch)}</span>`; }).join('');
        body += `<div class="ab nw fit" data-w="${W - 120}" data-h="${sh * .8}" style="left:60px;top:${y + sh * .06}px;height:${sh * .86}px;transform:rotate(${rot}deg);font:400 100px/1 ${/[가-힣]/.test(w) ? "'BlackHanSans'" : "'Anton'"};display:flex;align-items:center">${cs}</div>`; });
      const dots = `<div class="ab" style="inset:0;pointer-events:none;opacity:.18;background-image:radial-gradient(#000 1.6px,transparent 1.8px);background-size:9px 9px;mix-blend-mode:multiply"></div>`;
      const zig = `<svg class="ab" aria-hidden="true" width="${W}" height="${H}" style="left:0;top:0" fill="none" stroke-width="7" stroke-linecap="round">${[0, 1, 2].map(() => { const x0 = x.r() * W * .8, y0 = x.r() * H; return `<path stroke="${pal[Math.floor(x.r() * 3)]}" d="M${x0} ${y0} l30 -26 l30 26 l30 -26 l30 26"/>`; }).join('')}<ellipse cx="${W * .5}" cy="${H * .86}" rx="${W * .42}" ry="70" stroke="${pal[1]}" stroke-width="6" transform="rotate(-4 ${W / 2} ${H * .86})"/></svg>`;
      const tape = `<div class="ab" style="left:-30px;top:${H * .045}px;width:420px;height:44px;transform:rotate(-8deg);background:repeating-conic-gradient(#111 0 25%,#f4f1e8 0 50%) 0 0/22px 22px"></div>`;
      return { W, H, html: page({ W, H, bg: '#121212', body: body + dots + zig + tape + `<div class="ab nw" style="right:50px;bottom:40px;background:#111;color:#f4f1e8;font:700 28px 'Noto Sans KR';padding:10px 18px;transform:rotate(-2deg)">${esc(info(t).slice(0, 2).join(' · '))}</div>`, }) };
    },
  },
  // ───────────── 05 인물 뒤 거대 글자 ─────────────
  {
    id: 'm05-behind', name: '사진 속 인물 뒤로 지나가는 거대 글자', pins: 'SUB LEVEL · AFTER IMAGE · MORE TOMORROW · PULSE',
    philosophy: '사진과 글자가 같은 공간에 산다. 거대한 영문 제목이 인물 뒤를 지나가고, 인물이 글자 일부를 가린다. 사진은 두 색(듀오톤)으로 눌러 글자와 한 몸이 되게 한다. 한글 제목과 정보는 단단한 띠 위에.',
    needsCutout: true,
    fits: (t) => ['music', 'sport', 'life', 'culture'].includes(fam(t)),
    make(t, cc, x) {
      const W = 1080, H = 1350; const cut = x.cutout(); if (!cut) return null; const v = vivid(cc)[0];
      const big = words(t.en)[0] || t.en; const band = readableOn('#111111', [cc.light, '#ffffff']);
      return { W, H, html: page({ W, H, bg: '#111',
        body: `<div class="ab" style="inset:0;background:url('${cut.duo}') center/cover"></div>
          <svg id="sv" class="ab" width="${W}" height="${H}" style="left:0;top:0"></svg>
          <div class="ab" style="inset:0;background:url('${cut.fg}') center/cover"></div>
          <div class="ab" style="left:0;right:0;bottom:0;height:230px;background:#111"></div>
          <div class="ab nw" style="left:60px;bottom:110px;font:400 88px/1 'BlackHanSans';color:${band}">${esc(t.ko)}</div>
          <div class="ab nw" style="left:64px;bottom:58px;font:700 28px 'Space Mono';color:${contrast(v, '#111111') >= 4.5 ? v : band};letter-spacing:.06em">${esc(info(t).slice(0, 2).join(' / '))}</div>
          <div class="ab" aria-hidden="true" style="left:0;top:0;width:1px;height:1px;overflow:hidden">${esc(big)}</div>`,
        script: `${OT_HELPER} window.__async=1; const f=await loadFont('Anton-Regular.ttf'); const p=fitPath(f,${JSON.stringify(big.toUpperCase())},${W + 40},-20,60,${H * .62});
document.getElementById('sv').innerHTML='<path d="'+p.d+'" fill="${mix(v, '#ffffff', .15)}"/>'; document.body.dataset.ready='1';` }) };
    },
  },
  // ───────────── 06 그루비 70s ─────────────
  {
    id: 'm06-groovy', name: '그루비 70년대', pins: 'GROOVY BLOOM · GROOVY FREE FONTS · AFTER SIGNAL(노을)',
    philosophy: '해가 지는 언덕 위로 무지개 줄무늬가 넘실댄다. 글자는 둥글고 통통하게, 세 겹 그림자로 레트로 인쇄의 어긋남을 낸다. 색은 주황·겨자·갈색·크림에 주제 색 하나.',
    fits: (t) => ['outing', 'music', 'food', 'life'].includes(fam(t)),
    make(t, cc, x) {
      const W = 1080, H = 1350; const v = vivid(cc)[0]; const P = ['#f3e3c3', '#e8a33d', '#d9622b', '#8c3b1f', v, '#5a2a14'];
      const arcs = P.map((c, i) => `<circle cx="${W / 2}" cy="${H * 1.02}" r="${760 - i * 105}" fill="${c}"/>`).join('');
      const daisy = (cx, cy, s) => `<g transform="translate(${cx} ${cy}) scale(${s})">${Array.from({ length: 8 }, (_, k) => `<ellipse rx="14" ry="34" cy="-30" fill="#fff6e3" transform="rotate(${k * 45})"/>`).join('')}<circle r="16" fill="#e8a33d"/></g>`;
      return { W, H, html: page({ W, H, bg: '#f3e3c3', css: `.gt{font:400 100px/1.1 'BagelFat';color:#d9622b;-webkit-text-stroke:4px #5a2a14;paint-order:stroke fill;text-shadow:6px 6px 0 #e8a33d,12px 12px 0 #5a2a14}`,
        body: `<svg class="ab" width="${W}" height="${H}" style="left:0;top:0">${arcs}<circle cx="${W / 2}" cy="${H * 1.02}" r="240" fill="#f3e3c3"/>${daisy(150, 250, 1.3)}${daisy(930, 330, 1)}${daisy(880, 140, .7)}</svg>
          <svg id="arc" class="ab" width="${W}" height="400" style="left:0;top:60px"><path id="ap" d="M 110 330 Q ${W / 2} 40 ${W - 110} 330" fill="none"/><text font-family="Shrikhand" font-size="96" fill="#8c3b1f" text-anchor="middle"><textPath href="#ap" startOffset="50%">${esc(t.en)}</textPath></text></svg>
          ${lines2(t.ko).map((l, i) => `<div class="ab nw gt fit" data-w="${W - 200}" data-max="190" style="left:0;right:0;top:${360 + i * 200}px;text-align:center">${esc(l)}</div>`).join('')}
          <div class="ab nw" style="left:0;right:0;bottom:120px;text-align:center"><span style="background:#5a2a14;color:#fff6e3;font:700 32px 'Noto Sans KR';padding:16px 36px;border-radius:999px">${esc(info(t).slice(0, 2).join('  ✿  '))}</span></div>`, }) };
    },
  },
  // ───────────── 07 빛의 흐름 ─────────────
  {
    id: 'm07-lightflow', name: '빛으로 그린 글자', pins: 'ПОТОК · 폴라리스 밤(ПОЛЯРНАЯ НОЧЬ) · VISUAL FLOW',
    philosophy: '어둠 속에서 빛줄기가 흐르다 글자가 된다. 글자의 윤곽을 여러 겹의 빛 선으로 그리고, 같은 빛이 판 전체를 흐른다. 색은 주제 색에서 뽑은 두 빛(차가운 빛과 따뜻한 빛)의 그라데이션.',
    fits: (t, cc) => cc.bg !== 'light' || ['music', 'tech'].includes(fam(t)),
    make(t, cc, x) {
      const W = 1080, H = 1350; const vs = vivid(cc); const c1 = vs[0], c2 = vs.find((c) => Math.abs(hsv(c)[0] - hsv(c1)[0]) > 60) || '#7a5cff';
      const flows = Array.from({ length: 9 }, () => { const y0 = x.r() * H, y1 = x.r() * H; return `M -50 ${y0} C ${W * .3} ${y0 - 300 + x.r() * 600}, ${W * .7} ${y1 - 300 + x.r() * 600}, ${W + 50} ${y1}`; });
      return { W, H, html: page({ W, H, bg: '#05050c',
        body: `<svg id="sv" class="ab" width="${W}" height="${H}" style="left:0;top:0"></svg>
          <div class="ab nw" style="left:0;right:0;bottom:120px;text-align:center;font:700 34px 'Noto Sans KR';color:#eef0ff;letter-spacing:.2em">${esc(t.en)}</div>
          <div class="ab nw" style="left:0;right:0;bottom:70px;text-align:center;font:400 26px 'Noto Sans KR';color:#c9cdf0">${esc(info(t).slice(0, 2).join('  ·  '))}</div>
          <div class="ab" aria-hidden="true" style="left:0;top:0;width:1px;height:1px;overflow:hidden">${esc(t.ko)}</div>`,
        script: `${OT_HELPER} window.__async=1; const f=await loadFont('BlackHanSans-Regular.ttf'); const L=${JSON.stringify(lines2(t.ko))};
const ps=L.map((l,i)=>fitPath(f,l,${W - 160},80,${H * .2}+i*${H * .27},${H * .24}));
let s='<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="${c2}"/></linearGradient><filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><filter id="wv"><feTurbulence baseFrequency="0.008 0.03" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="14"/></filter></defs>';
s+='<g filter="url(#glow)" fill="none" stroke="url(#g)" stroke-linecap="round" opacity=".55">'+${JSON.stringify(flows)}.map((d,i)=>'<path d="'+d+'" stroke-width="'+(1.5+i%3)+'"/>').join('')+'</g>';
const d=ps.map(p=>p.d).join(' ');
s+='<g filter="url(#glow)"><path d="'+d+'" fill="#0b0b1a" stroke="url(#g)" stroke-width="10" filter="url(#wv)"/>'; for(let k=1;k<=5;k++) s+='<path d="'+d+'" fill="none" stroke="url(#g)" stroke-width="'+(2.2)+'" opacity="'+(1-k*.15)+'" transform="translate('+(k*2.5)+','+(k*-3)+')"/>'; s+='<path d="'+d+'" fill="none" stroke="#ffffff" stroke-width="2.4"/></g>';
document.getElementById('sv').innerHTML=s; document.body.dataset.ready='1';` }) };
    },
  },
  // ───────────── 08 스위스 반복 ─────────────
  {
    id: 'm08-swissrepeat', name: '스위스 그리드: 같은 제목을 키워 가며 반복', pins: 'CONSISTENCY · STACKED · READY? · Swiss Typography',
    philosophy: '같은 제목이 줄마다 조금씩 커지며 쌓인다 — 반복이 곧 리듬이고 강조다. 엄격한 격자, 왼쪽 작은 정보 단, 마지막 가장 큰 줄만 강조색 띠. 색은 바탕·검정·강조 단 세 개. 단어는 절대 자르지 않는다.',
    fits: (t) => [...t.ko.replace(/ /g, '')].length <= 7,
    make(t, cc, x) {
      const W = 1080, H = 1350; const acc = vivid(cc).find((c) => hsv(c)[1] > .5) || '#e63322'; const bg = '#f1ede4'; const ink = '#111111';
      const accInk = readableOn(acc, ['#ffffff', '#111111']); const N = 6; const ws = Array.from({ length: N }, (_, i) => Math.pow(1.38, i)); const tot = ws.reduce((p, q) => p + q, 0); const avail = H * .8;
      let y = H * .13; const R = ws.map((w, i) => { const h = avail * w / tot; const last = i === N - 1; const top = y; y += h;
        return `<div class="ab" style="left:330px;right:50px;top:${top}px;height:${h - 4}px;${last ? `background:${acc};` : ''}border-top:2px solid ${ink};display:flex;align-items:flex-end"><div class="nw fit" data-w="${(660 - (last ? 30 : 0)) * (.28 + .72 * i / (N - 1))}" data-h="${(h - 8) * .9}" style="font:400 100px/1 'BlackHanSans';color:${last ? accInk : mix(ink, bg, Math.max(0, .5 - i * .1))};padding:0 0 ${h * .06}px 14px">${esc(t.ko)}</div></div>`; }).join('');
      return { W, H, html: page({ W, H, bg, css: `.col{color:${ink};font:700 24px/1.45 'Noto Sans KR'}`,
        body: `<div class="ab nw" style="left:50px;top:50px;font:700 34px 'Space Mono';color:${ink}">${esc(t.en)}</div><div class="ab" style="left:50px;right:50px;top:110px;border-top:6px solid ${ink}"></div>
          <div class="ab col" style="left:50px;top:${H * .13 + 14}px;width:250px">${esc(t.sub)}</div>
          <div class="ab col" style="left:50px;top:${H * .45}px;width:250px">${info(t).map(esc).join('<br>')}</div>
          <div class="ab col" style="left:50px;bottom:60px;width:250px;font-size:20px;opacity:.8">${esc(t.desc)}</div>${R}` }) };
    },
  },
  // ───────────── 09 자수 패치 ─────────────
  {
    id: 'm09-patch', name: '자수 패치', pins: 'ШЁПОТ СНЕГА · 니트 글자 · 펠트 배지',
    philosophy: '손으로 수놓은 천 조각. 글자는 실 결(사선 무늬)로 채우고 바깥을 짙은 실로 두르며, 배지 테두리는 점선 바느질. 바탕은 데님이나 펠트처럼 결이 있는 천. 따뜻하고 손맛 나는 주제에.',
    fits: (t) => ['life', 'outing', 'food'].includes(fam(t)) && t.energy !== 'dynamic',
    make(t, cc, x) {
      const W = 1080, H = 1350; const cloth = x.r() < .5 ? '#1f3350' : mix(cc.dark, '#2a2a2a', .3); const thread = '#f4ead6'; const acc = vivid(cc)[0];
      const ink = readableOn(cloth, [thread]);
      const icon = `<g fill="none" stroke="${thread}" stroke-width="7" stroke-linecap="round" stroke-dasharray="14 8">${[0, 60, 120].map((a) => `<line x1="-70" y1="0" x2="70" y2="0" transform="rotate(${a})"/>`).join('')}</g>`;
      return { W, H, html: page({ W, H, bg: cloth, css: `.tw{background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.06) 0 3px,rgba(0,0,0,.08) 3px 6px),radial-gradient(rgba(255,255,255,.08) 1px,transparent 1px);background-size:auto,5px 5px}`,
        body: `<div class="ab tw" style="inset:0"></div>
          <div class="ab" style="left:90px;right:90px;top:180px;bottom:300px;border-radius:60px;background:${mix(cloth, '#000000', .25)};box-shadow:0 18px 30px rgba(0,0,0,.45),inset 0 0 0 10px ${mix(cloth, '#ffffff', .08)}"></div>
          <div class="ab" style="left:116px;right:116px;top:206px;bottom:326px;border-radius:46px;border:6px dashed ${thread};opacity:.9"></div>
          <svg id="sv" class="ab" width="${W}" height="${H}" style="left:0;top:0"><defs><pattern id="st" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="10" height="10" fill="${thread}"/><rect width="10" height="3" fill="#cdbfa5"/></pattern></defs><g transform="translate(220 330)">${icon}</g><g transform="translate(${W - 220} ${H - 420}) scale(.8)">${icon}</g></svg>
          <svg class="ab" aria-hidden="true" width="${W}" height="200" style="left:0;bottom:180px" fill="none"><path d="M 140 60 C 380 180, 660 -40, 940 110" stroke="#c9a57a" stroke-width="22" stroke-linecap="round"/><path d="M 140 60 C 380 180, 660 -40, 940 110" stroke="#7a5a35" stroke-width="22" stroke-dasharray="6 12" stroke-linecap="round"/></svg>
          <div class="ab nw" style="left:0;right:0;bottom:120px;text-align:center"><span style="background:${acc};color:${readableOn(acc, ['#ffffff', '#111111'])};font:700 32px 'Noto Sans KR';padding:16px 38px;border-radius:999px;outline:4px dashed ${thread};outline-offset:-12px">${esc(info(t).slice(0, 2).join('  ·  '))}</span></div>
          <div class="ab nw" style="left:0;right:0;top:90px;text-align:center;color:${ink};font:700 30px 'Noto Sans KR';letter-spacing:.3em">${esc(t.en)}</div>
          <div class="ab" aria-hidden="true" style="left:0;top:0;width:1px;height:1px;overflow:hidden">${esc(t.ko)}</div>`,
        script: `${OT_HELPER} window.__async=1; const f=await loadFont('Jua-Regular.ttf'); const L=${JSON.stringify(lines2(t.ko))};
const ps=L.map((l,i)=>fitPath(f,l,${W - 340},170,${H * .3}+i*${H * .2},${H * .17})); const d=ps.map(p=>p.d).join(' ');
const sv=document.getElementById('sv'); sv.insertAdjacentHTML('beforeend','<path d="'+d+'" fill="#1a1a1a" transform="translate(6 9)" opacity=".45"/><path d="'+d+'" fill="url(#st)" stroke="#3b2a1a" stroke-width="7"/><path d="'+d+'" fill="none" stroke="${thread}" stroke-width="2" stroke-dasharray="6 6" transform="translate(-2 -2)" opacity=".7"/>'); document.body.dataset.ready='1';` }) };
    },
  },
  // ───────────── 10 팝아트 망점 ─────────────
  {
    id: 'm10-popart', name: '팝아트 망점 만화', pins: 'AFTER SIGNAL · COLOR RIOT · SOFT ERROR · INK OUT LOUD',
    philosophy: '만화 한 칸처럼 터진다. 사진은 굵은 망점으로 인쇄한 듯, 뒤에는 폭발 별, 제목은 두꺼운 검정 외곽선과 어긋난 그림자로 기울어 튀어나온다. 정보는 말풍선에. 색은 형광 노랑과 주제 원색 두 개.',
    needsHalftone: true,
    fits: (t) => ['music', 'sport', 'food', 'outing'].includes(fam(t)) && t.energy !== 'static',
    make(t, cc, x) {
      const W = 1080, H = 1350; const ht = x.halftone(); if (!ht) return null; const v = vivid(cc)[0];
      const star = Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2, r = i % 2 ? 330 : 520; return `${540 + Math.cos(a) * r},${930 + Math.sin(a) * r * .62}`; }).join(' ');
      return { W, H, html: page({ W, H, bg: '#ffe600',
        body: `<div class="ab" style="inset:0;background:url('${ht}') center/cover"></div>
          <svg class="ab" aria-hidden="true" width="${W}" height="${H}" style="left:0;top:0"><polygon points="${star}" fill="#ffffff" stroke="#111" stroke-width="10"/></svg>
          ${lines2(t.ko).map((l, i) => `<div class="ab nw fit" data-w="${W - 300}" data-max="160" style="left:120px;top:${H * .58 + i * 185}px;transform:rotate(-7deg);font:400 150px/1 'DelaGothic';color:${contrast(v, '#ffe600') >= 3 && contrast(v, '#ffffff') >= 3 ? v : '#1d4ed8'};-webkit-text-stroke:12px #111;paint-order:stroke fill;text-shadow:10px 12px 0 #111">${esc(l)}</div>`).join('')}
          <div class="ab" style="right:50px;top:60px;width:380px;background:#fff;border:8px solid #111;border-radius:40px;padding:26px 30px;font:700 30px/1.4 'Noto Sans KR';color:#111">${esc(t.en)}<br>${info(t).slice(0, 2).map(esc).join('<br>')}</div>
          <svg class="ab" aria-hidden="true" width="120" height="90" style="right:300px;top:${60 + 190}px"><polygon points="10,0 110,0 30,90" fill="#fff" stroke="#111" stroke-width="8"/><rect x="14" y="-6" width="92" height="12" fill="#fff"/></svg>`, }) };
    },
  },
];
