// 콘셉트 c20 — "그라데이션 계단 제안서": 아주 옅은 바탕 + 왼쪽 세로 굵은 막대(본색) + 막대에서 나온 알약 꼬리표(쪽 이름),
// 가운데 굵은 제목 한 줄. 색은 **한 색의 4단계**(가장 옅은 밝은색 c1 → 밝은 c2 → 본색 c3 → 가장 짙은 c4)만 — 칸 · 원 · 기둥을 단계마다 번갈아 칠한다.
// 사진은 표지 · 마무리에서 격자로 잘라 색 칸 2개를 겹치고, 안쪽에서는 원 · 기둥(캡슐) · 사진 띠로.
// 원본(운영자가 미리캔버스에서 보낸 캡처 c20, 의료 솔루션 제안서)에서 배운 것은 구조 · 비율 · 장치뿐. 글 · 그림 · 로고 · 색 값은 쓰지 않는다.
// theme: { brand, c1, c2, c3, c4, bg, ink, grey, head, body }
import { fontFaces, esc, icon } from './ptkit.mjs';

const cr = (p) => (p.credit ? `<p class="cr">${esc(p.credit)}</p>` : '');
const ph = (src, x, y, w, h, extra = '') => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;overflow:hidden;${extra}"><img src="file://${src}" style="width:100%;height:100%;object-fit:cover"></div>`;
// 칸 바탕이 옅으면 글자를 가장 짙은 색으로(12/23: 옅은 칸의 흰 글자가 흐려 안 읽힘)
const lumi = (h) => { const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
const on = (t, bg) => (/^#[0-9a-f]{6}$/i.test(bg) && 1.05 / (lumi(bg) + .05) < 2.4 ? t.c4 : '#fff');
const num = (t, n, col) => `<span style="display:inline-block;width:40px;height:40px;background:${col || t.c2};color:#fff;font:700 22px/40px 'Poppins';text-align:center;flex:none">${n}</span>`;
const ic = (t, k, s, c) => icon(t, k, s, c);
// 쪽마다 같은 틀: 옅은 바탕 · 왼쪽 막대 · 꼬리표 · 세로 브랜드
const chrome = (t, p) => `<div style="position:absolute;inset:0;background:${t.bg}"></div><div style="position:absolute;left:0;top:0;bottom:0;width:40px;background:${t.c3}"></div>
  ${p.tag ? `<div style="position:absolute;left:40px;top:94px;height:64px;padding:0 44px 0 40px;background:${t.c3};color:#fff;border-radius:0 34px 34px 0;display:flex;align-items:center;font:600 24px '${t.body}'">${esc(p.tag)}</div>` : ''}
  <p style="position:absolute;left:10px;bottom:60px;writing-mode:vertical-rl;transform:rotate(180deg);font:600 15px 'Poppins';color:#fff;letter-spacing:.12em;white-space:nowrap">${esc(t.brand)}</p>`;
const title = (t, s, y = 196, extra = '') => `<h2 style="position:absolute;left:40px;right:0;top:${y}px;text-align:center;font:700 44px/1.4 '${t.head}';color:${t.ink};${extra}">${s}</h2>`;
const brandMark = (t, x, y, col) => `<p style="position:absolute;left:${x}px;top:${y}px;font:800 28px 'Poppins','${t.body}';color:${col || t.c3}"><span style="display:inline-block;width:22px;height:22px;background:${col || t.c3};transform:rotate(45deg);margin-right:18px"></span>${esc(t.brand)}</p>`;
// 사진 격자(표지 · 마무리): 한 장을 흰 줄로 3×3 자르고 색 칸 두 개를 겹친다
const grid = (t, src, x, y, w, h, blocks) => { const g = 10, cw = (w - 2 * g) / 3, chh = (h - 2 * g) / 3;
  return `${ph(src, x, y, w, h)}${[1, 2].map((i) => `<div style="position:absolute;left:${x + i * cw + (i - 1) * g}px;top:${y}px;width:${g}px;height:${h}px;background:${t.bg}"></div><div style="position:absolute;left:${x}px;top:${y + i * chh + (i - 1) * g}px;width:${w}px;height:${g}px;background:${t.bg}"></div>`).join('')}
  ${blocks.map(([bx, by, bw, bh, col, txt]) => `<div style="position:absolute;left:${bx}px;top:${by}px;width:${bw}px;height:${bh}px;background:${col};padding:24px"><p style="font:600 17px/1.4 'Poppins';color:${on(t, col)};letter-spacing:.04em">${txt}</p></div>`).join('')}`; };

const PAGES = {
  cover: (t, p) => `${chrome(t, {})}
    <div style="position:absolute;left:60px;top:275px;height:70px;padding:0 50px;background:${t.c3};color:#fff;border-radius:0 36px 36px 0;display:flex;align-items:center;font:600 28px 'Poppins','${t.body}'">${esc(p.badge)}</div>
    <h1 style="position:absolute;left:140px;top:395px;width:900px;font:400 78px/1.3 '${t.head}';color:${t.ink}">${esc(p.t1)}<br><b style="font-weight:800;color:${t.c3}">${esc(p.t2)}</b></h1>
    <p style="position:absolute;left:144px;top:640px;width:820px;font:400 27px/1.6 '${t.body}';color:#555">${esc(p.sub)}</p>
    ${brandMark(t, 140, 900)}
    ${grid(t, p.photo, 1007, 185, 790, 790, [[1551, 453, 246, 236, t.c2, 'QUALITY &amp;<br>CARE'], [997, 732, 246, 248, t.c1, 'NEW IN<br>' + esc(p.year || '2027')]])}${cr(p)}`,
  contents: (t, p) => `${chrome(t, { tag: p.tag })}
    <h2 style="position:absolute;left:134px;top:350px;font:700 110px 'Poppins';color:${t.ink};letter-spacing:-.01em">CONTENTS</h2>
    <p style="position:absolute;left:140px;top:505px;width:620px;font:400 26px/1.6 '${t.body}';color:#555">${esc(p.lead)}</p>
    ${brandMark(t, 140, 900)}
    ${p.items.map((x, i) => `<div style="position:absolute;left:947px;top:${300 + i * 131}px;width:823px;height:92px;background:#fff;display:flex;align-items:center;gap:28px;padding:0 30px">
      ${num(t, i + 1)}<b style="width:300px;font:700 30px '${t.head}';color:${t.ink}">${esc(x[0])}</b><span style="font:400 22px '${t.body}';color:#777">• ${esc(x[1])}</span></div>`).join('')}`,
  plus: (t, p) => `${chrome(t, p)}${title(t, esc(p.title))}
    ${p.circles.map((c, i) => { const cx = i ? 1225 : 722; return `<div style="position:absolute;left:${cx - 192}px;top:271px;width:384px;height:384px;border-radius:50%;background:#fff;opacity:.7"></div>
      <div style="position:absolute;left:${cx - 168}px;top:295px;width:336px;height:336px;border-radius:50%;background:linear-gradient(160deg,${i ? t.c1 : t.c2},${i ? t.c2 : t.c3});display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px">
        ${ic(t, c[1], 70, '#fff')}<b style="font:700 32px '${t.head}';color:#fff">${esc(c[0])}</b></div>`; }).join('')}
    <span style="position:absolute;left:943px;top:418px;font:200 90px sans-serif;color:${t.grey}">+</span>
    <div style="position:absolute;left:577px;top:700px;width:793px;height:62px;border-radius:40px;background:${t.c4};color:#fff;display:flex;align-items:center;justify-content:center;font:700 26px '${t.head}'">${esc(p.banner)}</div>
    <div style="position:absolute;left:400px;top:780px;width:1160px;height:210px;background:#fff;display:flex;padding:40px 30px">${p.cols.map((c) => `<div style="flex:1;text-align:center;padding:0 20px"><b style="font:700 28px '${t.head}';color:${t.ink}">${esc(c[0])}</b><p style="font:400 22px/1.6 '${t.body}';color:#666;margin-top:14px">${esc(c[1])}</p></div>`).join('')}</div>`,
  table: (t, p) => `${chrome(t, p)}${title(t, esc(p.title), 196)}
    <div style="position:absolute;left:158px;top:319px;width:916px;height:644px;background:#fff;display:flex;flex-direction:column">${p.rows.map((r, i) => `<div style="flex:1;display:flex;${i ? `border-top:2px solid ${t.bg}` : ''}">
      <div style="width:312px;background:${t.c4};color:#fff;display:flex;align-items:center;gap:22px;padding:0 34px;${i ? `border-top:2px solid ${t.c3}` : ''}">${ic(t, r[2], 38, '#fff')}<b style="font:700 26px '${t.head}'">${esc(r[0])}</b></div>
      <p style="flex:1;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 30px;font:400 23px/1.5 '${t.body}';color:#444">${esc(r[1])}</p></div>`).join('')}</div>
    ${p.cards.map((c, i) => `<div style="position:absolute;left:1108px;top:${319 + i * 222}px;width:671px;height:200px;background:#fff;padding:30px 36px">
      <p style="display:flex;gap:18px;align-items:center">${num(t, i + 1)}<b style="font:700 28px '${t.head}';color:${t.ink}">${esc(c[0])}</b></p><p style="font:400 22px '${t.body}';color:#666;margin:18px 0 0 58px">• ${esc(c[1])}</p>
      <b style="position:absolute;right:36px;bottom:26px;font:700 48px 'Poppins','${t.head}';color:${t.c2}">${esc(c[2])}</b></div>`).join('')}`,
  chart: (t, p) => { const mx = Math.max(...p.bars.map((b) => b[1])), W = 680, H = 420, n = p.bars.length, bw = 70;
    const xs = p.bars.map((_, i) => 60 + i * (W - 120) / (n - 1)), ys = p.line.map((v) => H - v / mx * (H - 40));
    return `${chrome(t, p)}<h2 style="position:absolute;left:175px;top:240px;width:760px;font:700 40px/1.45 '${t.head}';color:${t.ink}">${esc(p.title)}</h2>
    ${p.points.map((x, i) => `<div style="position:absolute;left:185px;top:${420 + i * 270}px;width:671px;height:235px;background:#fff;padding:34px 40px"><p style="display:flex;gap:18px;align-items:center">${num(t, i + 1)}<b style="font:700 28px '${t.head}';color:${t.ink}">${esc(x[0])}</b></p>
      <p style="font:400 22px/1.6 '${t.body}';color:#555;margin-top:18px">• ${esc(x[1])}<br>• ${esc(x[2])}</p></div>`).join('')}
    <p style="position:absolute;left:1180px;top:430px;font:400 20px '${t.body}';color:#555"><i style="display:inline-block;width:18px;height:18px;background:${t.c1};margin-right:8px"></i>${esc(p.legend[0])} &nbsp; <i style="display:inline-block;width:18px;height:18px;background:${t.c3};margin-right:8px"></i>${esc(p.legend[1])}</p>
    <svg style="position:absolute;left:1000px;top:480px" width="${W + 40}" height="${H + 60}">${[0, 1, 2, 3, 4].map((k) => `<line x1="40" x2="${W}" y1="${H - k * (H - 40) / 4}" y2="${H - k * (H - 40) / 4}" stroke="#e3e5ea"/>`).join('')}
      ${p.bars.map((b, i) => { const h = b[1] / mx * (H - 40); return `<rect x="${xs[i] - bw / 2}" y="${H - h}" width="${bw}" height="${h}" fill="${t.c1}"/><text x="${xs[i]}" y="${H + 36}" text-anchor="middle" font-size="22" font-family="${t.body}" fill="#777">${esc(b[0])}</text>`; }).join('')}
      <polyline points="${xs.map((x, i) => `${x},${ys[i]}`).join(' ')}" fill="none" stroke="${t.c3}" stroke-width="3"/>${xs.map((x, i) => `<circle cx="${x}" cy="${ys[i]}" r="7" fill="${t.c3}"/>`).join('')}</svg>${cr(p)}`; },
  problems: (t, p) => `${chrome(t, p)}${title(t, esc(p.title))}
    ${p.items.map((x, i) => { const L = 158 + i * 554, col = [t.c2, t.c1, t.c3][i % 3]; return `<div style="position:absolute;left:${L}px;top:302px;width:520px;height:440px;background:#fff;text-align:center;padding:30px 30px">
      ${num(t, i + 1)}<div style="margin:26px 0 18px">${ic(t, x[2], 62, t.c2)}</div><b style="display:inline-block;background:${t.bg};padding:8px 26px;border-radius:30px;font:700 28px '${t.head}';color:${t.ink}">${esc(x[0])}</b>
      <p style="font:400 22px/1.6 '${t.body}';color:#666;margin-top:20px">${esc(x[1])}</p></div>
      <span style="position:absolute;left:${L + 236}px;top:738px;border-left:24px solid transparent;border-right:24px solid transparent;border-top:22px solid ${t.c1};opacity:.6"></span>
      <div style="position:absolute;left:${L}px;top:782px;width:520px;height:185px;background:${col};color:${on(t, col)};display:flex;align-items:center;justify-content:center;text-align:center;padding:0 40px;font:700 26px/1.5 '${t.head}'">${esc(x[3])}</div>`; }).join('')}`,
  capsules: (t, p) => `${chrome(t, p)}${title(t, esc(p.title))}
    ${p.items.map((x, i) => { const mid = i === 1, L = [168, 772, 1310][i], w = mid ? 410 : 400, top = mid ? 290 : 320;
      return `<div style="position:absolute;left:${L}px;top:${top}px;width:${w}px;height:${984 - top}px;border-radius:${w / 2}px;background:${mid ? `linear-gradient(180deg,${t.c2},${t.c3})` : `linear-gradient(180deg,#fff,${t.bg})`};box-shadow:0 0 0 14px rgba(255,255,255,.7)"></div>
      <div style="position:absolute;left:${L + 20}px;top:${top + 20}px;width:${w - 40}px;height:${w - 40}px;border-radius:50%;overflow:hidden;border:6px solid ${mid ? t.c1 : '#fff'}"><img src="file://${x[2]}" style="width:100%;height:100%;object-fit:cover"></div>
      <div style="position:absolute;left:${L + 30}px;top:${top + w + 30}px;width:${w - 60}px;text-align:center"><b style="font:700 32px '${t.head}';color:${mid ? '#fff' : t.ink}">${esc(x[0])}</b><p style="font:400 22px/1.6 '${t.body}';color:${mid ? '#fff' : '#666'};margin-top:16px">${esc(x[1])}</p></div>`; }).join('')}
    ${[0, 1].map((i) => `<div style="position:absolute;left:${[600, 1205][i]}px;top:560px;width:140px;text-align:center"><span style="display:inline-block;border-top:34px solid transparent;border-bottom:34px solid transparent;${i ? `border-right:50px solid ${t.c1}` : `border-left:50px solid ${t.c1}`};opacity:.7"></span><p style="font:500 18px '${t.body}';color:${t.c2};margin-top:12px">${esc(p.arrows[i])}</p></div>`).join('')}${cr(p)}`,
  venn: (t, p) => `${chrome(t, p)}<h2 style="position:absolute;left:175px;top:250px;width:700px;font:700 40px/1.4 '${t.head}';color:${t.ink}">${esc(p.title)}</h2>
    ${p.circles.map((c, i) => { const [cx, cy] = [[530, 520], [386, 800], [671, 800]][i]; const col = [t.c1, t.c2, t.c4][i];
      return `<div style="position:absolute;left:${cx - 168}px;top:${cy - 168}px;width:336px;height:336px;border-radius:50%;background:${col};opacity:.86;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;${i === 0 ? 'padding-bottom:60px' : 'padding-top:40px'}">${ic(t, c[1], 48, '#fff')}<b style="font:700 26px '${t.head}';color:#fff">${esc(c[0])}</b></div>`; }).join('')}
    ${p.photos.map((x, i) => `${ph(x[0], 923 + i * 443, 252, 420, 380)}<div style="position:absolute;left:${923 + i * 443}px;top:632px;width:420px;height:52px;background:${t.c2};color:#fff;text-align:center;font:700 24px/52px 'Poppins','${t.head}'">${esc(x[1])}</div>`).join('')}
    <div style="position:absolute;left:923px;top:705px;width:863px;height:262px;background:${t.c4};text-align:center;padding-top:34px"><span style="display:inline-block;background:${t.c2};color:#fff;border-radius:30px;padding:8px 40px;font:700 26px '${t.head}'">${esc(p.box[0])}</span><p style="font:400 23px/1.7 '${t.body}';color:#fff;margin:24px 80px 0">${esc(p.box[1])}</p></div>${cr(p)}`,
  product: (t, p) => `${chrome(t, p)}${title(t, esc(p.title))}
    ${ph(p.photo, 645, 290, 671, 663, `border-radius:20px;border:12px solid #fff`)}<div style="position:absolute;left:830px;top:900px;width:300px;height:60px;border-radius:30px;background:${t.c4};color:#fff;text-align:center;font:700 26px/60px 'Poppins','${t.head}'">${esc(p.label)}</div>
    ${p.items.map((x, i) => `<div style="position:absolute;left:${i % 2 ? 1266 : 141}px;top:${i < 2 ? 380 : 670}px;width:554px;height:235px;background:#fff;padding:34px 36px;box-shadow:0 10px 30px rgba(0,0,0,.05)">
      <p style="display:flex;gap:18px;align-items:center">${num(t, i + 1)}<b style="font:700 28px '${t.head}';color:${t.ink}">${esc(x[0])}</b></p><p style="font:400 22px/1.6 '${t.body}';color:#555;margin-top:18px">• ${esc(x[1])}<br>• ${esc(x[2])}</p></div>`).join('')}${cr(p)}`,
  beforeAfter: (t, p) => `${chrome(t, p)}<h2 style="position:absolute;left:175px;top:236px;width:1300px;font:700 40px/1.4 '${t.head}';color:${t.ink}">${esc(p.title)}</h2><p style="position:absolute;left:178px;top:300px;font:400 24px '${t.body}';color:#666">${esc(p.lead)}</p>
    <div style="position:absolute;left:151px;top:376px;width:772px;height:587px;background:#fff">${ph(p.a[2], 30, 30, 712, 330)}<div style="position:absolute;left:0;right:0;top:390px;text-align:center"><b style="font:700 30px '${t.head}';color:${t.ink}">${esc(p.a[0])}</b><p style="font:400 22px/1.6 '${t.body}';color:#666;margin:16px 60px 0">${esc(p.a[1])}</p></div></div>
    <span style="position:absolute;left:950px;top:610px;border-top:44px solid transparent;border-bottom:44px solid transparent;border-left:52px solid ${t.c1}"></span>
    <div style="position:absolute;left:1024px;top:268px;width:755px;height:695px;background:${t.c2};border:6px solid ${t.c1}">${ph(p.b[2], 30, 30, 683, 420, `border:4px solid ${t.c1}`)}<div style="position:absolute;left:0;right:0;top:490px;text-align:center"><b style="font:700 30px '${t.head}';color:#fff">${esc(p.b[0])}</b><p style="font:400 22px/1.6 '${t.body}';color:#fff;margin:16px 60px 0">${esc(p.b[1])}</p></div></div>${cr(p)}`,
  effect: (t, p) => `${chrome(t, p)}${title(t, esc(p.title), 180)}
    <div style="position:absolute;left:185px;top:330px;width:1594px;height:650px;background:#fff"></div>
    ${p.rows.map((r, i) => `<div style="position:absolute;left:252px;top:${393 + i * 200}px;width:436px;height:118px;border:2px solid ${t.bg};display:flex;align-items:center;gap:20px;padding:0 28px">${num(t, i + 1)}<b style="flex:1;font:700 28px '${t.head}';color:${t.ink}">${esc(r[0])}</b>${ic(t, r[3], 44, t.c1)}</div>
      <div style="position:absolute;left:739px;top:${388 + i * 200}px;width:470px"><b style="font:700 26px '${t.head}';color:${t.ink}">${esc(r[1])}</b><p style="font:400 21px/1.6 '${t.body}';color:#666;margin-top:8px">• ${esc(r[2])}</p></div>`).join('')}
    <span style="position:absolute;left:1215px;top:610px;border-top:40px solid transparent;border-bottom:40px solid transparent;border-left:44px solid ${t.c1};opacity:.7"></span>
    <div style="position:absolute;left:1276px;top:369px;width:419px;height:561px;background:${t.c2};text-align:center;padding-top:60px">${p.big.map((b) => `<span style="display:inline-block;background:${t.c3};color:#fff;border-radius:30px;padding:8px 34px;font:600 24px '${t.body}'">${esc(b[0])}</span><p style="font:700 64px 'Poppins','${t.head}';color:#fff;margin:22px 0 50px">${esc(b[1])}</p>`).join('')}</div>`,
  compare: (t, p) => `${chrome(t, p)}${ph(p.photo, 1259, 0, 661, 1080)}<div style="position:absolute;left:1259px;top:0;width:300px;height:1080px;background:linear-gradient(90deg,${t.bg},rgba(255,255,255,0))"></div>
    <h2 style="position:absolute;left:175px;top:236px;font:700 40px '${t.head}';color:${t.ink}">${esc(p.title)}</h2>
    <div style="position:absolute;left:175px;top:330px;width:760px;height:650px;background:#fff"></div>
    <span style="position:absolute;left:554px;top:372px;width:285px;padding:8px;text-align:center;background:#e6e8ee;border-radius:30px;font:600 22px '${t.body}';color:#777">${esc(p.colA)}</span>
    ${p.rows.map((r, i) => `<span style="position:absolute;left:218px;top:${470 + i * 99}px;width:252px;padding:10px;text-align:center;background:${t.c2};border-radius:30px;font:700 22px '${t.head}';color:#fff">${esc(r[0])}</span><p style="position:absolute;left:554px;top:${476 + i * 99}px;width:285px;text-align:center;font:400 22px '${t.body}';color:#888">${esc(r[1])}</p>`).join('')}
    <div style="position:absolute;left:933px;top:302px;width:551px;height:678px;background:${t.c4};text-align:center;padding-top:40px"><span style="display:inline-block;background:${t.c2};color:#fff;border-radius:30px;padding:8px 46px;font:700 24px '${t.head}'">${esc(t.brand)}</span>
      ${p.rows.map((r) => `<p style="font:700 26px '${t.head}';color:#fff;margin-top:${r === p.rows[0] ? 58 : 0}px;height:99px">${esc(r[2])}</p>`).join('')}</div>${cr(p)}`,
  process: (t, p) => `${chrome(t, p)}${title(t, esc(p.title))}
    ${p.steps.map((s, i) => { const L = 161 + i * 406, col = [t.c1, t.c2, t.c3, t.c4][i]; return `<div style="position:absolute;left:${L}px;top:430px;width:383px;height:560px;background:${col}"></div>
      <div style="position:absolute;left:${L + 42}px;top:300px;width:300px;height:300px;border-radius:50%;overflow:hidden;border:8px solid ${t.bg}"><img src="file://${s[3]}" style="width:100%;height:100%;object-fit:cover"></div>
      <div style="position:absolute;left:${L}px;top:640px;width:383px;text-align:center;color:#fff"><span style="display:inline-block;background:#fff;color:${col};border-radius:20px;padding:4px 22px;font:700 18px 'Poppins'">STEP ${i + 1}</span>
        <p style="font:700 32px '${t.head}';margin-top:20px">${esc(s[0])}</p><p style="font:400 21px/1.7 '${t.body}';margin:20px 36px 0;text-align:left">• ${esc(s[1])}<br>• ${esc(s[2])}</p></div>`; }).join('')}${cr(p)}`,
  cycle: (t, p) => { const B = [[185, 329, t.c1], [1276, 329, t.c2], [185, 648, t.c3], [1276, 648, t.c4]];
    const arc = (a0, a1, col) => { const r = 200, c = 230, P = (a) => `${c + r * Math.cos(a * Math.PI / 180)},${c + r * Math.sin(a * Math.PI / 180)}`; return `<path d="M${P(a0)} A${r},${r} 0 0 1 ${P(a1)}" fill="none" stroke="${col}" stroke-width="64"/>`; };
    return `${chrome(t, p)}${title(t, esc(p.title))}
    ${p.items.map((x, i) => `<div style="position:absolute;left:${B[i][0]}px;top:${B[i][1]}px;width:493px;height:292px;background:${B[i][2]};padding:34px 40px;color:${on(t, B[i][2])}"><b style="font:700 30px '${t.head}'">${esc(x[0])}</b><p style="font:400 22px/1.7 '${t.body}';margin-top:16px">• ${esc(x[1])}<br>• ${esc(x[2])}</p><span style="position:absolute;right:30px;bottom:24px">${ic(t, x[3], 46, on(t, B[i][2]))}</span></div>`).join('')}
    <svg style="position:absolute;left:730px;top:400px" width="460" height="460">${arc(-80, -10, t.c2)}${arc(10, 80, t.c4)}${arc(100, 170, t.c3)}${arc(190, 260, t.c1)}
      ${[[-10, t.c2], [80, t.c4], [170, t.c3], [260, t.c1]].map(([a, col]) => { const r = 200, x = 230 + r * Math.cos(a * Math.PI / 180), y = 230 + r * Math.sin(a * Math.PI / 180); return `<polygon points="-22,-40 26,0 -22,40" fill="${col}" transform="translate(${x},${y}) rotate(${a + 90})"/>`; }).join('')}</svg>
    ${brandMark(t, 812, 612)}`; },
  contact: (t, p) => `${chrome(t, {})}
    <div style="position:absolute;left:40px;top:242px;height:70px;padding:0 50px 0 40px;background:${t.c3};color:#fff;border-radius:0 36px 36px 0;display:flex;align-items:center;font:700 26px 'Poppins'">◆ ${esc(t.brand)}</div>
    <h2 style="position:absolute;left:151px;top:336px;font:700 92px 'Poppins';color:${t.ink}">CONTACT US</h2>
    <p style="position:absolute;left:155px;top:470px;width:760px;font:400 25px/1.6 '${t.body}';color:#555">${esc(p.lead)}</p>
    ${p.rows.map((r, i) => `<div style="position:absolute;left:151px;top:${621 + i * 82}px;width:700px;height:68px;background:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 30px"><b style="font:600 22px 'Poppins','${t.body}';color:${t.c2}">${esc(r[0])}</b><span style="font:400 23px '${t.body}';color:#333">${esc(r[1])}</span></div>`).join('')}
    ${grid(t, p.photo, 990, 168, 789, 805, [[990, 168, 252, 252, t.c2, 'QUALITY &amp;<br>CARE'], [1258, 720, 262, 253, t.c1, 'SEE YOU<br>SOON']])}${cr(p)}`,
};
function css(t) {
  return `${fontFaces()} *{box-sizing:border-box;margin:0;word-break:keep-all} body{width:1920px;height:1080px;overflow:hidden;position:relative;font-family:'${t.body}',sans-serif;color:${t.ink}}
  .cr{position:absolute;right:60px;bottom:8px;font:400 15px '${t.body}';color:#888}`;
}
export const pageHtml = (t, p) => `<!doctype html><html><head><meta charset="utf-8"><style>${css(t)}</style></head><body>${PAGES[p.type](t, p)}</body></html>`;
export const PAGE_TYPES = Object.keys(PAGES);
