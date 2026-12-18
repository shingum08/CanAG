// 핀 포스터 구조 × 창고 부품 (AI 0, 12/18 밤). 운영자: "새 시안이 단조롭고 기존 틀 재활용 느낌 → 핀학습 포스터 디자인을 적용".
// 겉에 질감만 얹으면 틀이 그대로라 구조부터 핀1(scripts/street/concepts.mjs) 방식으로 짠다 — 표면보다 구조가 먼저(핀 학습 블라인드 테스트).
// 구조 6가지(주제 · 색은 바꿔 쓰는 틀):
//   diag  사선 돌파 — 사선 물감 띠 위 2줄 붓 제목, 왼쪽 위 기울인 정보, 오른쪽 위 테이프 사진
//   split 반으로 가르기 — 오른쪽 찢은 색 종이띠에 세운 붓 제목, 왼쪽 큰 날짜 · 사진
//   wall  붙인 종이 벽 — 찢은 종이 여러 장 + 물감, 벽 위 2줄 제목, 테이프로 붙인 정보 쪽지
//   zine  흑백 복사 잡지 — 위 검은 찢은 띠에 색 붓 제목, 기울여 오려 붙인 정보 딱지들, 망점 사진
//   night 밤 장터 — 어두운 바탕 + 줄 조명, 가운데 테이프 사진, 아래 큰 한글 제목
//   scrap 스크랩북(정적인 주제용) — 크림 종이, 파스텔 찢은 종이 · 마스킹 테이프, 폴라로이드 사진, 크레파스 밑줄 · 손글씨 제목
// 색: 분위기 카드(pickMoods로 주제에 맞춘 것, run-1218.json)의 배색에서 종이(밝은 색) · 먹(어두운 색) · 강조 · 보조를 뽑아 대비를 맞춘다.
// 결과: workspace/mix50/pp/<id>.png(마감본) — 사용: node scripts/mix/pinposter.mjs [--ids m06,m21] [--n 6]
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { openBrowser } from '../../src/browser.mjs';
import { rng } from '../../src/mood.mjs';
import { ROOT, page, serve, rel, esc, contrast, lum, mix } from '../masters/lib.mjs';
import { defs, torn, splash, smear, DOODLES } from '../street/parts.mjs';

const W = 1080, H = 1620;
const args = process.argv.slice(2), arg = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const OUT = path.join(ROOT, 'workspace/mix50/pp'); fs.mkdirSync(OUT, { recursive: true });
const RUN = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/mix/run-1218.json'), 'utf8'));
const TOP = Object.fromEntries(fs.readFileSync(path.join(ROOT, 'data/remix/topics100.txt'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => {
  const [kind, topic, ko, en, koSub, enSub, koInfo, enInfo, koItems] = l.split('|'); return [topic + '|' + ko, { kind, topic, ko, en, koSub, enSub, info: koInfo.split(';'), enInfo: enInfo.split(';'), items: koItems.split(',') }]; }));
const py = (a) => { try { return execFileSync('python3', a, { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { throw new Error(String(e.stderr).slice(-600)); } };
const KO = "'BlackHanSans'", EN = "'PermanentMarker','BlackHanSans'", PEN = "'Gaegu','Jua'";
const img = (src, style, alt = '') => `<img class="ab" alt="${esc(alt)}" src="${rel(src)}" style="${style}">`;
const tt = (src, cx, cy, w, rot, alt) => img(src, `left:${cx}px;top:${cy}px;width:${w}px;transform:translate(-50%,-50%) rotate(${rot}deg)`, alt);
const txt = (style, html) => `<div class="ab" style="${style}">${html}</div>`;
const svg = (seed, inner) => `<svg class="ab" width="${W}" height="${H}" style="left:0;top:0" aria-hidden="true">${defs(seed)}${inner}</svg>`;
const at = (x, y, rot, s, n, c) => `<g transform="translate(${x} ${y}) rotate(${rot})">${DOODLES[n](s, c)}</g>`;
const tapeD = (x, y, w, rot, c = 'rgba(236,226,196,.85)') => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:46px;background:${c};transform:rotate(${rot}deg);box-shadow:0 2px 3px rgba(0,0,0,.25)"></div>`;
const barcode = (x, y, w, h, c) => { let s = `<g transform="translate(${x} ${y})">`; let yy = 0, i = 0; while (yy < h) { const t = [3, 3, 5, 2, 7, 3, 4][i++ % 7]; s += `<rect x="0" y="${yy}" width="${w}" height="${t}" fill="${c}"/>`; yy += t + [2, 4, 3][i % 3]; } return s + '</g>'; };
const bestOn = (bg, cands) => [...cands].sort((a, b) => contrast(b, bg) - contrast(a, bg))[0];
const fix = (bg, c) => (contrast(c, bg) >= 4.5 ? c : contrast('#ffffff', bg) >= contrast('#151515', bg) ? '#ffffff' : '#151515');

function palette(m) {
  const p = JSON.parse(fs.readFileSync(path.join(ROOT, 'library/moods', m.mood + '.json'), 'utf8')).palette;
  const cols = [p.bg, p.ink, p.accent, p.support, p.third].filter(Boolean);
  const byL = [...cols].sort((a, b) => lum(b) - lum(a));
  let paper = mix(byL[0], '#f4efe4', lum(byL[0]) > 0.75 ? 0.35 : 0.8), ink = mix(byL[byL.length - 1], '#121212', lum(byL.at(-1)) < 0.25 ? 0.3 : 0.75);
  const sat = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); return mx ? (mx - mn) / mx : 0; };
  const vivid = cols.filter((c) => sat(c) > 0.25).sort((a, b) => sat(b) - sat(a));
  const A = vivid[0] || '#e3201b', S = vivid.find((c) => Math.abs(lum(c) - lum(A)) > 0.08 || c !== A && sat(c) > 0.3) || mix(A, '#ffd21a', 0.6);
  return { paper, ink, A, S: S === A ? mix(A, ink, 0.45) : S };
}
const bt = (text, out, o) => { try { py(['scripts/street/brushtitle.py', '--text', text, '--width', String(o.width), '--fill', o.fill, '--ink', o.ink || '#111111', '--seed', String(o.seed ?? 5), '--track', '1', '--weight', String(o.weight ?? 0.24), '--gap', String(o.gap ?? 0.35), '--out', out]); return out; } catch (e) { return null; } };
const fx = (id, spec) => { const d = path.join(OUT, 'fx-' + id); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'spec.json'), JSON.stringify({ size: [W, H], layers: spec })); py(['scripts/street/brushfx.py', path.join(d, 'spec.json'), d]); return (n) => img(path.join(d, n + '.png'), `left:0;top:0;width:${W}px;height:${H}px`); };
// 영문 제목 붓 글자(없으면 굵은 글꼴), 한글 제목은 굵은 글꼴 + 거친 끝
const enTitle = (id, words, fill, ink, width, seed) => words.map((w, i) => bt(w.toUpperCase().replace(/[^A-Z ]/g, '').trim() || 'HELLO', path.join(OUT, `${id}-t${i}.png`), { width: Math.min(width, 140 * w.length + 120), fill, ink, seed: seed + i }));
const koTitle = (s, style) => txt(`${style};font-family:${KO};filter:url(#crayon);white-space:nowrap`, esc(s));
const photoPrint = (ph, x, y, w, h, rot, gray) => (ph ? img(path.join(ROOT, ph.file), `left:${x}px;top:${y}px;width:${w}px;height:${h}px;object-fit:cover;transform:rotate(${rot}deg);box-shadow:10px 14px 0 rgba(0,0,0,.4);${gray ? 'filter:grayscale(1) contrast(1.4)' : ''}`, '사진') : '');

const S = {
  diag(id, x, c, ph, r) {
    let w = `<rect width="${W}" height="${H}" fill="${c.paper}"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity=".7"/>`;
    w += smear(r, 520, -60, 640, 360, 6, c.S) + splash(r, 960, 330, 150, c.S) + smear(r, -160, 860, 1400, 330, -16, c.A) + torn(r, 600, 1230, 560, 470, -4, c.ink) + splash(r, 140, 760, 90, c.A);
    const f = fx(id, { back: [{ pts: [[-30, 1560], [260, 1330], [640, 1250], [1110, 1320]], w: 20, color: c.paper, dry: .5, seed: 1 }, { kind: 'flecks', rect: [0, 700, 1080, 600], color: c.A, n: 120, seed: 3 }],
      front: [{ pts: [[40, 545], [240, 530], [440, 512]], w: 16, color: c.A, dry: .5, seed: 5 }, { pts: [[50, 1530], [380, 1508], [700, 1498]], w: 84, color: c.S, dry: .3, seed: 6 }], grunge: [{ kind: 'crackle', n: 120, scratches: 60, opacity: .36, seed: 9 }] });
    const df = contrast(c.paper, c.A) >= 2.5 ? c.paper : bestOn(c.A, [c.paper, c.ink, '#f6f2ea']); const ws = x.en.split(' '), ts = enTitle(id, [ws.slice(0, Math.ceil(ws.length / 2)).join(' '), ws.slice(Math.ceil(ws.length / 2)).join(' ') || ''].filter(Boolean), df, lum(df) < 0.3 ? '#f6f2ea' : '#111111', 640, 3);
    const title = ts.map((t, i) => (t ? tt(t, 420 + i * 120, 1040 + i * 200, 620, -14, x.en) : '')).join('');
    const info = txt(`left:40px;top:60px;width:500px;transform:rotate(-4deg);color:${fix(c.paper, c.ink)}`, `<div style="font:400 64px/1.1 ${KO}">${esc(x.ko)}</div><div style="font:400 40px/1.25 ${KO};margin-top:14px">${esc(x.koSub)}</div><div style="font:400 58px/1.1 ${EN};margin-top:18px">${esc(x.enInfo[0])}</div><div style="font:400 44px/1.25 ${KO};margin-top:10px">${x.info.slice(1).map(esc).join('<br>')}</div>`);
    const pic = ph ? photoPrint(ph, 620, 170, 400, 470, 5) + tapeD(640, 150, 150, -14) + tapeD(880, 160, 150, 12) : '';
    return { bg: c.paper, body: svg(1, w) + f('back') + pic + title + f('front') + svg(11, at(560, 720, 0, 1.1, 'star', c.ink) + barcode(990, 1270, 56, 150, c.paper)) + f('grunge') + info + txt(`left:80px;top:1486px;transform:rotate(-2deg);color:${fix(c.S, c.ink)};font:400 38px ${KO};white-space:nowrap`, x.items.slice(0, 3).map(esc).join(' · ')) };
  },
  split(id, x, c, ph, r) {
    const N = lum(c.ink) < 0.3 ? c.ink : '#17112e', L = c.S, P = c.A, WH = '#f6f2ea';
    let w = `<rect width="${W}" height="${H}" fill="${N}"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity=".5"/>` + splash(r, 520, 420, 120, P) + torn(r, 720, -40, 420, 1700, 1, L) + smear(r, -60, 1380, 760, 300, -3, P, .9);
    const f = fx(id, { back: Array.from({ length: 6 }, (_, i) => ({ pts: [[700, 700 + i * 120], [380, 696 + i * 120], [-20, 692 + i * 120]], w: 10 + (i % 3) * 8, color: i % 2 ? L : WH, dry: .75, seed: 20 + i, taper: [.4, .05] })),
      front: [{ pts: [[40, 400], [330, 384], [620, 370]], w: 14, color: P, dry: .5, seed: 33 }], grunge: [{ kind: 'crackle', n: 110, scratches: 50, opacity: .3, seed: 34 }] });
    const tf = bestOn(L, [P, WH, N]); const t = enTitle(id, [x.en], tf, lum(tf) < 0.3 ? WH : '#111111', 1400, 6)[0];
    const info = txt(`left:40px;top:50px;width:640px;color:${WH}`, `<div style="font:400 58px/1.1 ${KO};color:${fix(N, L)}">${esc(x.topic)}</div><div style="font:400 92px/1.05 ${KO};margin-top:10px">${esc(x.ko)}</div><div style="font:400 64px/1.1 ${EN};margin-top:8px">${esc(x.enInfo[0])}</div><div style="font:400 48px/1.25 ${KO};margin-top:8px">${x.info.slice(1).map(esc).join('<br>')}</div>`);
    const pic = ph ? photoPrint(ph, 60, 760, 560, 560, -4) + tapeD(80, 740, 150, -10) + tapeD(450, 730, 150, 14) : '';
    return { bg: N, body: svg(2, w) + f('back') + pic + (t ? tt(t, 900, 800, 1400, -90, x.en) : '') + f('front') + svg(12, at(640, 120, 0, 1, 'sparkle', L) + barcode(760, 1450, 64, 130, N)) + f('grunge') + info + txt(`left:44px;top:1520px;color:${WH};font:400 30px ${EN};white-space:nowrap`, esc(x.enInfo.join(' · '))) };
  },
  wall(id, x, c, ph, r) {
    let w = `<rect width="${W}" height="${H}" fill="${mix(c.paper, '#9a968e', .5)}"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity=".9"/>`;
    const papers = [c.paper, mix(c.A, '#ffffff', .8), mix(c.S, '#ffffff', .8), '#f3eee2', mix(c.A, '#ffffff', .65)];
    for (let i = 0; i < 14; i++) w += torn(r, -80 + (i % 4) * 300 + r() * 60, -60 + Math.floor(i / 4) * 420 + r() * 80, 300 + r() * 160, 380 + r() * 160, (r() - .5) * 10, papers[i % papers.length]);
    w += splash(r, 820, 470, 210, c.A, .9) + splash(r, 980, 760, 120, c.S) + smear(r, 560, 820, 560, 160, -5, c.S, .95) + splash(r, 160, 1500, 120, c.S);
    const f = fx(id, { back: [{ kind: 'flecks', rect: [430, 250, 650, 600], color: c.A, n: 260, seed: 41 }], front: [{ pts: [[560, 900], [800, 884], [1060, 868]], w: 18, color: c.ink, dry: .5, seed: 43 }], grunge: [{ kind: 'crackle', n: 100, scratches: 40, opacity: .3, seed: 45 }] });
    const ws = x.en.split(' '); const wf = contrast(c.A, c.paper) >= 3 ? c.A : bestOn(c.paper, [c.A, c.S, c.ink]); const ts = enTitle(id, ws.length > 1 ? [ws[0], ws.slice(1).join(' ')] : ws, wf, lum(wf) < 0.3 ? '#f6f2ea' : '#111111', 560, 7);
    const title = ts.map((t, i) => (t ? tt(t, 760, 330 + i * 280, 560, -6, x.en) : '')).join('');
    const sheet = svg(13, torn(r, 536, 1050, 530, 500, 2, '#f8f5ee')) + tapeD(600, 1040, 140, -8) + tapeD(900, 1050, 140, 10);
    const info = txt(`left:572px;top:1096px;width:470px;transform:rotate(2deg);color:${c.ink}`, `<div style="font:400 54px/1.1 ${KO}">${esc(x.ko)}</div><div style="font:400 36px/1.3 ${KO};margin-top:10px">${esc(x.koSub)}</div><div style="font:400 40px/1.3 ${KO};margin-top:12px">${x.info.map(esc).join('<br>')}</div>`);
    const pic = ph ? photoPrint(ph, 60, 380, 440, 560, -5) + tapeD(80, 360, 140, -12) : '';
    return { bg: c.paper, body: svg(3, w) + f('back') + pic + title + f('front') + f('grunge') + sheet + info + txt(`left:40px;top:40px;transform:rotate(-3deg);background:${c.ink};color:${fix(c.ink, c.S)};padding:6px 18px;font:400 40px ${KO};white-space:nowrap`, esc(x.topic)) };
  },
  zine(id, x, c, ph, r) {
    const P = '#efede6', K = '#121212', RD = c.A;
    let w = `<rect width="${W}" height="${H}" fill="${P}"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity=".9"/>` + torn(r, -60, -60, 1200, 620, -2, K) + smear(r, -80, 1300, 700, 220, -4, RD, .95);
    const f = fx(id, { back: [{ kind: 'crackle', rect: [0, 600, 1080, 1020], color: '#2a2a2a', n: 70, scratches: 40, opacity: .5, seed: 51 }], front: [{ pts: [[60, 600], [360, 584], [640, 576]], w: 16, color: RD, dry: .5, seed: 53 }, { pts: [[880, 1420], [990, 1530]], w: 26, color: RD, dry: .5, seed: 54 }, { pts: [[992, 1418], [878, 1534]], w: 26, color: RD, dry: .5, seed: 55 }],
      grunge: [{ kind: 'flecks', rect: [0, 0, 1080, 1620], color: K, n: 300, seed: 57, opacity: .5 }] });
    const zf = contrast(RD, K) >= 3 ? RD : mix(RD, '#ffffff', .45); const t = enTitle(id, [x.en.split(' ')[0]], zf, '#111111', 940, 9)[0];
    const lab = (xx, y, rot, bg, fg, font, html) => txt(`left:${xx}px;top:${y}px;transform:rotate(${rot}deg);background:${bg};color:${fix(bg, fg)};padding:6px 16px;font:${font};white-space:nowrap;box-shadow:4px 5px 0 rgba(0,0,0,.35)`, html);
    const info = lab(40, 660, -4, K, P, `400 60px ${KO}`, esc(x.ko)) + lab(30, 770, 2, P, K, `400 46px ${KO}`, esc(x.koSub)) + x.info.map((s, i) => lab(40 + (i % 2) * 14, 880 + i * 100, [-3, 3, -2][i], [RD, K, P][i], [P, P, K][i], `400 50px ${KO}`, esc(s))).join('');
    const pic = ph ? photoPrint(ph, 560, 700, 470, 600, 4, true) + tapeD(600, 680, 140, -10) : '';
    return { bg: P, body: svg(4, w) + f('back') + pic + (t ? tt(t, 540, 290, 940, -4, x.en) : koTitle(x.ko, `left:60px;top:150px;font-size:200px;color:${RD}`)) + f('front') + svg(14, at(960, 640, 10, 1, 'bang', RD)) + f('grunge') + info + lab(40, 1520, -1, K, P, `400 30px ${EN}`, esc(x.enInfo.join(' · '))) };
  },
  night(id, x, c, ph, r) {
    const D = lum(c.ink) < 0.25 ? c.ink : '#2a1410', A = c.S, RD = c.A, CR = '#f3e7cf';
    let w = `<rect width="${W}" height="${H}" fill="${D}"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity=".6"/>` + smear(r, 600, 1440, 600, 220, -4, RD, .95) + splash(r, 960, 1000, 140, A) + splash(r, 120, 260, 110, RD);
    let lights = `<path d="M-30 64 Q 540 210 1110 64" stroke="${CR}" stroke-width="3" fill="none" opacity=".6"/>`; for (let i = 0; i <= 18; i++) lights += `<circle cx="${-20 + i * 62}" cy="${70 + Math.sin(i / 18 * Math.PI) * 70}" r="${9 + (i % 3) * 3}" fill="${i % 3 ? A : CR}" opacity=".95"/>`;
    const f = fx(id, { back: [{ pts: [[-20, 1050], [400, 1010], [1100, 990]], w: 90, color: A, dry: .8, seed: 61 }], front: [{ pts: [[60, 1586], [380, 1576], [700, 1572]], w: 12, color: A, dry: .5, seed: 63 }], grunge: [{ kind: 'crackle', n: 100, scratches: 50, opacity: .28, seed: 64 }] });
    const pic = ph ? photoPrint(ph, 200, 190, 660, 640, -5) + tapeD(230, 170, 160, -18) + tapeD(720, 160, 160, 14) : txt(`left:120px;top:300px;width:840px;text-align:center;font:400 150px/1 ${EN};color:${A};transform:rotate(-4deg)`, esc(x.en));
    const title = koTitle(x.ko, `left:50%;top:880px;transform:translateX(-50%) rotate(-4deg);font-size:${Math.min(230, Math.floor(980 / Math.max(3, x.ko.length)))}px;color:${contrast(A, D) >= 4.5 && contrast(A, '#000000') > 0 ? CR : CR};text-shadow:6px 8px 0 #000a`);
    const info = txt(`left:60px;top:1300px;width:980px;color:${CR}`, `<div style="font:400 54px/1.1 ${KO}">${esc(x.koSub)}</div><div style="font:400 70px/1.1 ${EN};color:${fix(D, A)};margin-top:8px;white-space:nowrap">${esc(x.enInfo[0])}</div><div style="font:400 50px/1.2 ${KO}">${x.info.slice(1).map(esc).join(' · ')}</div>`);
    return { bg: D, body: svg(5, w + lights) + f('back') + pic + title + f('front') + f('grunge') + info + txt(`left:770px;top:60px;transform:rotate(6deg);background:${RD};color:${fix(RD, CR)};padding:6px 18px;font:400 42px ${KO};white-space:nowrap`, esc(x.items[0])) };
  },
  scrap(id, x, c, ph, r) {
    const CR = mix(c.paper, '#f7f1e3', .5), K = mix(c.ink, '#3a332c', .3);
    const pastel = [mix(c.A, '#ffffff', .72), mix(c.S, '#ffffff', .72), mix(c.A, '#ffffff', .55)];
    let w = `<rect width="${W}" height="${H}" fill="${CR}"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity=".45"/>`;
    for (let i = 0; i < 5; i++) w += torn(r, 40 + r() * 700, 120 + i * 300 + r() * 60, 260 + r() * 200, 200 + r() * 120, (r() - .5) * 12, pastel[i % 3], 'opacity=".9"');
    const f = fx(id, { back: [{ pts: [[90, 760], [480, 742], [900, 752]], w: 60, color: pastel[0], dry: .55, seed: 71, opacity: .9 }], front: [{ pts: [[110, 800], [520, 788], [940, 794]], w: 9, color: c.A, dry: .55, seed: 72 }] });
    const pic = ph ? `<div class="ab" style="left:560px;top:180px;width:440px;padding:22px 22px 90px;background:#fff;transform:rotate(4deg);box-shadow:6px 10px 18px rgba(0,0,0,.25)">${img(path.join(ROOT, ph.file), 'position:static;width:396px;height:396px;object-fit:cover')}<div style="font:400 44px ${PEN};color:${K};text-align:center;margin-top:14px">${esc(x.items[0])}</div></div>` + tapeD(700, 160, 170, -6, mix(c.A, '#ffffff', .45) + 'cc') : '';
    const title = txt(`left:80px;top:${ph ? 760 : 420}px;width:920px;color:${fix(CR, K)};font:400 ${Math.min(190, Math.floor(1500 / Math.max(3, x.ko.length)))}px/1 ${PEN};transform:rotate(-3deg)`, esc(x.ko));
    const en = txt(`left:90px;top:${ph ? 690 : 320}px;font:400 64px 'Great Vibes',cursive;color:${fix(CR, c.A)}`, esc(x.en));
    const info = txt(`left:100px;top:${ph ? 1010 : 900}px;width:820px;color:${K};font:400 50px/1.45 ${PEN}`, `${esc(x.koSub)}<br>${x.info.map((s) => '✦ ' + esc(s)).join('<br>')}`);
    const stick = svg(15, at(940, 1450, 0, .9, 'star', c.A) + at(120, 140, -10, .8, 'sparkle', c.S));
    return { bg: CR, body: svg(6, w) + f('back') + pic + en + title + f('front') + info + stick + tapeD(60, 1460, 220, -4, mix(c.S, '#ffffff', .45) + 'cc') + txt(`left:90px;top:1468px;font:400 40px ${PEN};color:${K};transform:rotate(-4deg);white-space:nowrap`, esc(x.items.slice(1, 4).join(' · '))) };
  },
};
const LOUD = /네온|힙합|그래피티|브루탈|애시드|사이버|픽셀|Y2K/; const LOUD_T = /스포츠|마라톤|운동|게임|공연|콘서트|축제|세일|할인|라이브|먹방|파티|음악|무용|자동차|캠핑|연극|영화|패션|드라이브/;
const SOFT_T = /결혼|약혼|감사|은퇴|전시|북토크|명언|돌잔치|베이비|송별|환경|클리닉|세미나|생일|집들이|식물|육아|감사|책|카페|향수/;
const ids = arg('--ids', null)?.split(',');
let todo = ids ? RUN.filter((m) => ids.includes(m.id)) : RUN.slice(0, +arg('--n', 50));
const { srv, base } = await serve(); const b = await openBrowser(); const used = {};
for (const m of todo) {
  const x = TOP[m.topic + '|' + m.title]; if (!x) { console.log('주제 못 찾음', m.id); continue; }
  const r = rng('pp-' + m.id); const c = palette(m);
  const soft = SOFT_T.test(m.topic + x.ko) && !LOUD_T.test(m.topic);
  const pool = soft ? ['scrap', 'scrap', 'wall'] : LOUD.test(m.category) || LOUD_T.test(m.topic) ? ['diag', 'split', 'wall', 'zine', 'night'] : ['diag', 'split', 'wall', 'zine', 'night', 'scrap'];
  const st = arg('--st', null) || pool.sort((a, b2) => (used[a] || 0) - (used[b2] || 0) || r() - 0.5)[0]; used[st] = (used[st] || 0) + 1;
  const ph = m.photo && !/pt-cook\/01/.test(m.photo.file) ? m.photo : null; const o = S[st](m.id, x, c, ph, r);
  const f = path.join(OUT, m.id + '.html'); fs.writeFileSync(f, page({ W, H, bg: o.bg, body: o.body, css: "@font-face{font-family:'Great Vibes';src:url('/assets/fonts/GreatVibes-Regular.ttf')}" }));
  const pg = await b.newPage({ viewport: { width: W, height: H } }); await pg.goto(base + rel(f), { waitUntil: 'networkidle' }).catch(() => {});
  await pg.waitForFunction(() => document.body.dataset.ready, null, { timeout: 60000 }).catch(() => {}); await pg.waitForTimeout(300);
  await pg.locator('section.tpl').screenshot({ path: path.join(OUT, m.id + '-raw.png') }); await pg.close();
  py(['scripts/street/texturize.py', path.join(OUT, m.id + '-raw.png'), path.join(OUT, m.id + '.png'), '--paper', soft ? '.3' : '.38', '--stamps', soft ? '25' : '50', '--seed', String(m.no)]);
  m.pin = { structure: st, soft, colors: c };
  console.log(m.id, st, soft ? '정적' : '동적', m.topic, x.ko);
}
await b.close(); srv.close();
fs.writeFileSync(path.join(ROOT, 'data/mix/pinposter-1218.json'), JSON.stringify(todo.map((m) => ({ id: m.id, topic: m.topic, title: m.title, mood: m.mood, photo: m.photo, ...m.pin })), null, 1));
