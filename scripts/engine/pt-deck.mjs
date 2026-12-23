// 문장 + 내용 → PT 한 벌 (12/23, AI 0). 창고 세트 25개 중 의뢰에 맞는 세트를 골라, 쪽마다 쓰임새 · 묶음 수가 맞는 쪽을 찾아 글을 채운다.
//   node scripts/engine/pt-deck.mjs data/engine/briefs/pt-nurse.json [--n 2] [--set c18]
// 지키는 것: ① 한 벌은 한 세트로만(개성 유지) ② 글 자리를 다 못 채우면 그 쪽은 안 씀(원본 글이 남는 일 없음) ③ 내용의 항목을 빠뜨리지 않음 ④ 주제에 맞는 사진이 없으면 사진 쪽을 안 씀
//            ⑤ 색은 주제 본색으로 색조만 돌림(밝기 단계는 세트 그대로 → 글자 대비 유지) ⑥ 그린 뒤 넘침 · 글 겹침이 있으면 다음 후보로
import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright-core';
import { toLab, fromLab } from '../../src/layer/recolor.mjs'; import { fromHtmlFile, renderDoc, portable } from '../../src/layer/doc.mjs'; import { ICONS } from './pt-tag.mjs'; import { understand } from './understand.mjs'; import { findChrome } from './chrome.mjs';
const ROOT = path.resolve(import.meta.dirname, '../..'), rd = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f)));
const arg = (k, d) => (process.argv.includes('--' + k) ? process.argv[process.argv.indexOf('--' + k) + 1] : d);
const S = rd('data/engine/pt-sets.json'), dump = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/engine/pt-decks.json'), 'utf8').replaceAll('@photo/', path.join(ROOT, 'workspace/photos') + '/')), tags = rd('data/engine/pt-tags.json').pages;
const C = JSON.parse(fs.readFileSync(path.resolve(process.argv[2]))), name = path.basename(process.argv[2], '.json');

// ── 1. 문장 이해 → scripts/engine/understand.mjs
const U = understand(C.brief);
// 부르는 쪽(Claude · GPT)이 문장을 읽고 정한 것이 있으면 그게 낱말 규칙보다 먼저: design = { feel:[], use:[], color:'#rrggbb', photos:['그림 파일'], photoCredit:'' }
const G = C.design || {}; if (G.feel?.length) U.feel = G.feel; if (G.use?.length) U.use = G.use; if (G.color) { U.hue = G.color; U.hueFrom = '부르는 쪽이 정함'; }
// ── 2. 세트 고르기
const V = {}; for (const l of ['data/pt/follow-votes.jsonl', 'data/engine/deck-votes.jsonl'].flatMap((f) => fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n')).filter(Boolean)) { const v = JSON.parse(l); (V[v.concept] ||= []).push(v.score); }
const vote = (c) => (V[c] ? V[c].reduce((a, x) => a + x, 0) / V[c].length : null);
const rank = Object.entries(S.sets).filter(([, s]) => !s.only || s.only.some((w) => C.brief.includes(w))).map(([c, s]) => { const f = s.feel.filter((x) => U.feel.includes(x)), u = s.use.filter((x) => U.use.includes(x)); return { c, f, u, v: vote(c), s: f.length * 3 + u.length * 2.5 + (vote(c) == null ? 0 : (vote(c) - 3) * 1.5) }; }).sort((a, b) => b.s - a.s);

// ── 3. 색: 테마의 본색을 주제 본색 쪽으로 색조만 돌린다
const lch = (h) => { const [L, a, b] = toLab(h); return [L, Math.hypot(a, b), Math.atan2(b, a)]; };
function theme(set) {
  const Ts = Object.entries(dump[set].themes); const main = (t) => [...JSON.stringify(t).matchAll(/#[0-9a-fA-F]{6}/g)].map((m) => m[0]).sort((a, b) => lch(b)[1] - lch(a)[1])[0] || '#888888';
  const D = (a, b) => { const d = Math.abs(a - b) % (2 * Math.PI); return Math.min(d, 2 * Math.PI - d); };
  const goal = U.hue ? lch(U.hue)[2] : null; const [k, t0] = goal == null ? Ts[0] : Ts.sort((x, y) => D(lch(main(x[1]))[2], goal) - D(lch(main(y[1]))[2], goal))[0];
  const turn = goal == null ? 0 : goal - lch(main(t0))[2]; const rot = (h) => { const [L, c, H] = lch(h); return c < 1.5 || D(turn, 0) < .2 ? h : fromLab([L, c * Math.cos(H + turn), c * Math.sin(H + turn)]); };
  const t = {}; for (const [key, v] of Object.entries(t0)) {
    if (typeof v !== 'string') { t[key] = v == null ? v : JSON.parse(JSON.stringify(v).replace(/#[0-9a-fA-F]{6}/g, rot)); continue; }
    if (/^(brand|brandKo|co|name|short|logoText)$/.test(key)) t[key] = /[가-힣]/.test(v) ? C.brand : C.brandEn; else if (/^(en|brandEn|tagline)$/.test(key)) t[key] = C.brandEn; else if (key === 'url') t[key] = C.url || C.brandEn; else if (/^(doc|works)$/.test(key)) t[key] = C.kicker || C.brandEn;
    else if (/^side[LR]$/.test(key)) t[key] = C.brandEn.split(' ')[key === 'sideL' ? 0 : 1] || C.brandEn; else t[key] = v.replace(/#[0-9a-fA-F]{6}/g, rot); }
  return { t, from: k, turned: Math.round(Math.atan2(Math.sin(turn), Math.cos(turn)) * 180 / Math.PI) };
}
// ── 4. 채우기
class No extends Error {}
const isPhoto = (v) => typeof v === 'string' && v.startsWith('/') && /\.(jpe?g|png|webp)$/i.test(v), hasKo = (s) => /[가-힣]/.test(s), split2 = (s) => { if (s.includes('\n')) return s.split('\n'); const w = s.split(' '); let best = 1, d = 1e9; for (let i = 1; i < w.length; i++) { const x = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (x < d) { d = x; best = i; } } return [w.slice(0, best).join(' '), w.slice(best).join(' ')]; };
const isVal = (s) => /^[+\-−₩]?\d[\d,.]*\s*[가-힣%a-zA-Z]{0,3}$/.test(s) && !/^(19|20)\d\d/.test(s) && !/(월|분기|Q|시|주|일)$/.test(s), isWhen = (s) => /^((19|20)\d\d|\d+(월|분기|Q|시|주차|일|단계)|[1-4]Q)/.test(s);
const pool = G.photos?.length ? G.photos.map((f) => path.resolve(path.dirname(path.resolve(process.argv[2])), f)) : U.photo && fs.existsSync(path.join(ROOT, 'workspace/photos', U.photo)) ? fs.readdirSync(path.join(ROOT, 'workspace/photos', U.photo)).filter((f) => /^\d+.*\.(jpe?g|png|webp)$/i.test(f)).map((f) => path.join(ROOT, 'workspace/photos', U.photo, f)) : [];
const credit = (srcs) => { if (G.photos?.length) return G.photoCredit || ''; try { const items = JSON.parse(fs.readFileSync(path.join(path.dirname(srcs[0]), 'candidates.json'))); const L = Array.isArray(items) ? items : items.items || Object.values(items); return 'Photo: ' + [...new Set(srcs.map((s) => { const id = path.basename(s).replace(/^\d+-/, '').replace(/\.[a-z]+$/i, '').split('_').slice(1).join('_'), m = L.find((x) => JSON.stringify(x).includes(id)); return `${(((m?.credit || '').match(/by (.+?)(,| is| licensed|$)/) || [])[1] || m?.creator || '작가 미상').trim()} (${(m?.license || 'CC').toUpperCase()})`; }))].join(' · '); } catch { return 'Photo: ' + U.photo; } };
let pi = 0; const OUT = path.resolve(arg('out', path.join(ROOT, 'workspace/engine/pt', name))); const PLACE = path.join(OUT, 'place-'); // 사진 없는 주제: 세트 색으로 그린 '사진 넣을 자리'(글 없음, 레이어에서 사진으로 바꾸면 됨)
function fillPage(sample, c, ctx, maxLen) {
  let empty = 0, odd = 0; const used = new Set(), photos = []; const heads = [...(c.heads || [])], sents = [c.lead, c.note].filter(Boolean), sentAll = [...sents]; const must2 = (it, q) => it[q] != null; const lists = ['items', 'items2', 'items3'].filter((k) => c[k]); const cols = [...(c.cols || [])];
  const need = (v, k) => { if (v == null || v === '') throw new No(k); return v; };
  const cap = (v, k, s) => { const m = Math.max(maxLen(k) || 0, s.length); const L = v.replace(/[*\n]/g, '').length; if (L > m * 1.9 + 4) throw new No(`${k} 길이 ${L}>${m}`); return v; };
  const photo = () => { if (!pool.length) { empty++; return PLACE + (pi++ % 3) + '.svg'; } const f = pool[pi++ % pool.length]; photos.push(f); return f; };
  function item(s, it, k) { // 묶음 하나: 본보기 s 모양에 항목 it를 넣는다
    // it.x = 있으면 쓰고 없어도 되는 덤(b2 · points · en · when · v)
    const must = Object.keys(it), u = new Set(); it = { ...(it.x || {}), ...it }; const val = (it.v == null ? null : String(it.v)); let when = it.when;
    const str = (v, key, kk) => { if (key === 'k' && s.title) return it.h; // 'k'는 화면에 안 나오는 세트가 있어 제목 글을 또 넣기만 한다
      if (isPhoto(v)) return photo(); if (ICONS.has(v)) return it.icon || 'star';
      if (/^(l|en)$/.test(key) || (!hasKo(v) && /[A-Za-z]{3}/.test(v) && !/@|\./.test(v) && !(it.h && !hasKo(it.h)))) { if (v.length <= 2) return need(it.en, '영문')[0]; return cap(need(it.en, '영문'), kk, v); }
      if (isWhen(v)) { if (when) { when = null; u.add('when'); return it.when; } if (!u.has('h') && it.h && isWhen(it.h)) { u.add('h'); return it.h; } if (it.h && !u.has('h')) { u.add('h'); return cap(it.h, kk, v); } throw new No('때'); }
      if ((isVal(v) || /^(value|v)$/.test(key)) && (val || /^(value|v)$/.test(key))) { u.add('v'); return cap(need(val && val + (it.unit || ''), '숫자'), kk, v); }
      for (const q of ['h', 'b', 'b2']) if (!u.has(q) && it[q]) { if (q === 'h' && /^(text|body|note|sub)$/.test(key) && it.b) continue; u.add(q); return cap(it[q], kk, v); } throw new No('항목 글 모자람'); };
    const flat = Array.isArray(s) ? s : Object.values(s || {}), nStr = flat.filter((v) => typeof v === 'string' && !isPhoto(v) && !ICONS.has(v)).length, hasList = flat.some((v) => Array.isArray(v) && v.every((x) => typeof x === 'string'));
    if (nStr < 2 && hasList && it.b && it.points) { it = { ...it, points: [it.b, ...it.points] }; u.add('b'); } if (nStr < 2) when = null; // 줄 칸만 있는 묶음: 설명을 첫 줄로
    const w = (v, key, kk) => { if (typeof v === 'string') return str(v, key, kk); if (typeof v === 'number') { u.add('v'); if (typeof it.v !== 'number') throw new No('숫자'); return it.v; }
      if (Array.isArray(v)) { if (v.every((x) => typeof x === 'string') && v.length) { const pts = it.points; if (!pts) throw new No('세부 줄'); if (c.role !== 'contents' && (pts.length - v.length > 1 || v.length - pts.length > 2)) throw new No('세부 줄 수'); u.add('points'); return pts.slice(0, Math.max(v.length, 2)).map((x) => cap(x, kk + '[]', v[0])); } throw new No('겹친 묶음'); }
      if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([a, b]) => [a, w(b, a, kk + '.' + a)])); return v; };
    const r = Array.isArray(s) ? s.map((v, i) => w(v, String(i), k + '.' + i)) : typeof s === 'object' ? w(s, '', k) : null;
    for (const q of ['h', 'b', 'b2', 'v', 'when', 'points']) if (must.includes(q) && it[q] != null && !u.has(q)) throw new No('버려지는 내용 ' + q); return r; }
  const sentence = (v, k) => { const s = sents.shift(); return cap(need(s, k), k, v); };
  const sec = String(ctx.no).padStart(2, '0');
  function scalar(k, v) {
    if (/^(thank ?you\.?|thank|you|contents?|index|agenda|table of\ncontents|before|after|question\??)$/i.test(String(v))) return v; if (k === 'search') return cap(C.doc || C.brand, k, v);
    if (isPhoto(v)) return photo(); if (ICONS.has(v)) return c.icon || 'star'; if (typeof v === 'number') { if (/seed/.test(k)) return v; throw new No('숫자 ' + k); }
    if (/^\s*<svg/.test(v)) throw new No('그림 조각');
    if (k === 'page' && v.includes('/')) return `${ctx.no} / ${ctx.total}`; if (/^(no|num|page|n|pageNo)$/.test(k)) return /^\d$/.test(v) ? String(ctx.no) : sec;
    if (k === 'chapter' || (k === 'code' && /^\w+ \d/.test(v))) return v.replace(/\d+/, (m) => String(ctx.no).padStart(m.length, '0'));
    if (k === 'title' && c.t1 && c.t2) return cap(c.t1 + (v.includes('\n') ? '\n' : ' ') + c.t2, k, v); if (k === 'title') return cap(v.includes('\n') ? split2(c.title).join('\n') : need(c.title, k), k, v);
    if (/^(t1|t2|l1|l2)$/.test(k)) { const [a, b] = c.t1 ? [c.t1, c.t2] : split2(c.title); return cap(need(/1$/.test(k) ? a : b, k), k, v); }
    if (/^(tag|cat|sec|chap|kick|kicker|topic|side|file|dept|badge|label|foot|script|en|latin|en1|en2|code)$/.test(k) && !(k === 'foot' && v.length > 16)) { const m = v.match(/^(\d+)\. /); if (m && c.role !== 'cover' && c.role !== 'contents') return `${sec}. ${cap(c.section || c.title, k, v)}`; if (!hasKo(v)) { if (/^(en1|en2)$/.test(k)) return cap(need(split2(C.kicker)[k === 'en1' ? 0 : 1], k), k, v); return cap(need(c.en || C.kicker || C.brandEn, k), k, v); } return cap(c.section || C.doc || C.brand, k, v); }
    if (/^(core|center|top)$/.test(k)) { used.add('core'); return cap(need(c.core, k), k, v); }
    if (/^(date|meta|year)$/.test(k) && typeof v === 'string') return k === 'year' ? String(C.date).slice(0, 4) : k === 'date' ? C.date : c.meta || sentence(v, k); if (/^(who|by|team|sign)$/.test(k)) return C.org; if (/^(contact|mail)$/.test(k)) return C.contacts[0][1]; if (k === 'tel') return need(C.contacts[1]?.[1], k); if (k === 'url') return need(C.url, k); if (k === 'brand' || k === 'co') return hasKo(v) ? C.brand : C.brandEn;
    if (/T$|^sec[A-Z]$|Title$|^head$|^(left|right|colA|colB|before|after|k|rowHead)$/.test(k)) { if (/^(left|right|colA|colB|before|after)$/.test(k) && cols.length) return cap(cols.shift(), k, v); return cap(need(heads.shift() || (/^(title)$/.test(k) ? null : ctx.auto(k)), '소제목 ' + k), k, v); }
    if (/^(sub|lead|desc|text|ko|note|sum|banner|foot|insight|band|bigSub|cycleNote|chartNote|quote|msg|q|mission|vision|text2|h1)$/.test(k)) return sentence(v, k);
    if (k === 'insightLabel') return '정리'; throw new No('모르는 자리 ' + k); }
  const out = { type: sample.type, itemLabel: c.section || C.doc };
  for (const [k, v] of Object.entries(sample)) { if (k === 'type' || k === 'credit') continue;
    if (/^[ab]$/.test(k) && sample.a && sample.b && c.cols && c.items?.[0]?.b2) { const j = k === 'a' ? 0 : 1, q = c.items.map((it) => `${it.h}: ${j ? it.b2 : it.b}`), th = c.colHeads?.[j]; used.add('items'); lists.splice(0, lists.length, ...lists.filter((x) => x !== 'items'));
      out[k] = v.map((x, i) => (Array.isArray(x) ? q : isPhoto(x) ? photo() : v.some(Array.isArray) ? [c.cols[j], need(th, '칸 제목')][i] : [th || c.cols[j], c.items.map((it) => (j ? it.b2 : it.b)).join(' · ')][i])); continue; }
    if (Array.isArray(v)) {
      if (['who', 'meta', 'sign'].includes(k) && v.every((x) => typeof x === 'string')) { const m = [C.org, C.date, C.brand]; if (v.length > 3) throw new No(k); out[k] = v.map((_, i) => (k === 'meta' ? [C.org, C.date, C.contacts[0][1]] : [C.brand, C.org, C.date])[i]); continue; }
      if (['contacts', 'info'].includes(k) || (sample.type === 'contact' && k === 'rows')) { if (!v.every((x) => Array.isArray(x) && x.length === 2)) throw new No(k); if (C.contacts.length < v.length) throw new No('연락처 수'); out[k] = C.contacts.slice(0, v.length); continue; }
      if (k === 'legend' && c.legend?.length === v.length) { out[k] = c.legend; continue; }
      const key = lists.find((q) => c[q].length === v.length || ctx.flex(k, c[q].length)) || (v.length > 2 && lists.find((q) => Math.abs(c[q].length - v.length) === 1 && ++odd)); if (!key) throw new No(`묶음 수 ${k} ${v.length}`); lists.splice(lists.indexOf(key), 1); const L = c[key]; used.add(key);
      if (v.every((x) => typeof x === 'string')) { if (isPhoto(v[0])) throw new No('사진 묶음'); const long = v.reduce((a, x) => a + x.length, 0) / v.length > 15; out[k] = L.map((it) => { if (it.v != null || (must2(it, 'points') && !long)) throw new No('버려지는 내용'); if (must2(it, 'b') && !long && sample.type !== 'contents' && c.role !== 'contents') throw new No('버려지는 설명'); return cap(long && it.b ? (it.h ? it.h + ' — ' : '') + it.b : it.h, k + '[]', v.reduce((a, x) => (x.length > a.length ? x : a), '')); }); }
      else if (v.every((x) => typeof x === 'object')) out[k] = L.map((it, i) => item(v[i % v.length], it, k + '[]')); else throw new No('섞인 묶음 ' + k);
    } else if (v && typeof v === 'object') throw new No('안쪽 묶음 ' + k); else out[k] = scalar(k, v); }
  if (c.role !== 'contents') for (const k of lists) throw new No('안 쓴 ' + k); if (c.core && !used.has('core')) sents.push(c.core);
  if (photos.length) out.credit = credit(photos); return { p: out, drop: sents.length, empty, odd };
}
const observed = {}, flexN = {}; for (const t of tags) { const o = (observed[t.set + t.type] ||= {}), f = (flexN[t.set + t.type] ||= {}); for (const [k, x] of Object.entries(t.slots)) { if (x.len) o[k] = Math.max(o[k] || 0, x.len); if (x.n) (f[k] ||= new Set()).add(x.n); } }
// 세트에 꼭 맞는 쪽이 없을 때: 내용을 잃지 않게 다른 모양으로 바꿔 담는다(뒤로 갈수록 감점)
function variants(c) { const V = [c], I = c.items || [];
  if (c.role === 'compare') V.push({ ...c, role: 'points', _pen: 3, items: I.map((it) => ({ h: it.h, b: `${it.b} → ${it.b2}`, icon: it.icon, en: it.en, x: { ...it.x, points: [it.b, it.b2] } })) });
  if (c.role === 'stats') V.push({ ...c, role: 'points', _pen: 2, items: I.map((it) => ({ h: `${it.v}${it.unit || ''}`, b: `${it.h} · ${it.b}`, icon: it.icon, en: it.en, x: it.x })) });
  if (c.role === 'process') V.push({ ...c, role: 'points', _pen: 2 }); if (c.role === 'closing') V.push({ ...c, role: 'cover', _pen: 3 });
  return V; }
const RELATED = { points: ['points', 'gallery', 'relation'], issues: ['issues', 'points'], process: ['process', 'schedule'], stats: ['stats', 'points'], message: ['message'], facts: ['facts', 'table', 'points'], schedule: ['schedule', 'process', 'history'], relation: ['relation', 'points'], compare: ['compare'], chart: ['chart'], voices: ['voices', 'points'] };
function candidates(set, c, ctx) { const all = [], why = {}; for (const v of variants(c)) { const q = cand1(set, v, ctx); all.push(...q.list); for (const [k, x] of Object.entries(q.why)) why[k] ??= x; } return { list: all.sort((a, b) => b.s - a.s), why }; }
function cand1(set, c, ctx) { const roles = RELATED[c.role] || [c.role], R = [], why = {};
  for (const t of tags.filter((x) => x.set === set && !(c._pen && c.cols && /pyramid|layers/.test(x.type)) && // 비교는 위아래가 있는 그림(피라미드 · 층)에 담지 않는다
 x.role.some((r) => roles.includes(r)))) { const sample = dump[set].decks[t.deck][+t.id.split('/')[2].slice(0, 2) - 1], K = set + t.type, pi0 = pi;
    try { const r = fillPage(sample, c, { ...ctx, auto: (k) => (c.role === 'issues' ? { colA: '문제', colB: '나아갈 길' }[k] : null), flex: (k, n) => flexN[K][k]?.has(n) || (k === 'items' && c.role === 'contents' && [...(flexN[K][k] || [])].some((m) => n >= Math.min(3, m - 3) && n <= m + 1)) }, (k) => observed[K][k]); R.push({ id: t.id, type: t.type, ...r, s: (t.role[0] === c.role ? 4 : roles.indexOf(t.role.find((x) => roles.includes(x))) ? 0 : 2) - r.drop * 1.5 - Math.min(r.empty, 4) * 1.5 - (c._pen || 0) - (r.odd ? 2.5 : 0) - (/pyramid|layers/.test(t.type) && c.role !== 'relation' ? 3 : 0) }); } catch (e) { if (!(e instanceof No)) throw e; pi = pi0; why[t.type] = e.message; } }
  const seen = new Set(); return { list: R.sort((a, b) => b.s - a.s).filter((x) => !seen.has(x.type) && seen.add(x.type)), why }; }
const pages = [{ role: 'cover', ...C.cover }, { role: 'contents', title: C.contentsTitle || '목차', lead: C.contentsLead, items: C.pages.map((p) => ({ h: p.section || p.title, x: { b: p.short, en: p.en, points: (p.items || []).slice(0, 3).map((q) => q.h) } })) , ...(C.contents || {}) }, ...C.pages, { role: 'closing', ...C.closing }];
// ── 5. 세트마다 채워 보고 잘 맞는 순서로
const tries = (arg('set') ? arg('set').split(',').map((c) => rank.find((r) => r.c === c) || { c, s: 0, f: [], u: [] }) : rank).map((r) => { pi = 0; const plan = pages.map((c, i) => candidates(r.c, c, { no: Math.max(1, i - 1), total: pages.length })); const ok = plan.filter((x) => x.list.length).length; return { ...r, plan, ok, total: r.s - (r.f.length + r.u.length ? 0 : 6) + ok / pages.length * 14 - plan.reduce((a, x) => a + Math.min(3, x.list[0]?.empty || 0), 0) * .4 }; }).sort((a, b) => b.total - a.total);
console.log('의뢰:', C.brief); console.log(' 알아들은 것 → 느낌', U.feel.join('·') || '-', '| 쓰임새', U.use.join('·') || '-', '| 본색', U.hue || '-', U.hueFrom ? `(${U.hueFrom})` : '', '| 사진', U.photo || '없음(사진 없는 쪽만)');
for (const t of tries.slice(0, 6)) console.log(' ', t.c, '점수', t.total.toFixed(1), `맞음 ${t.f.concat(t.u).join('·') || '-'} · 채운 쪽 ${t.ok}/${pages.length}`);
if (arg('why')) for (const t of tries.slice(0, +arg('why'))) t.plan.forEach((x, i) => { if (!x.list.length) console.log('   ', t.c, i, pages[i].role, JSON.stringify(x.why)); });
if (arg('dry')) process.exit(0);
const b = await chromium.launch({ executablePath: findChrome() }); const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
const inspect = () => pg.evaluate(() => { const R = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode; if (!n.textContent.trim() || n.parentElement.closest('style,script')) continue; const g = document.createRange(); g.selectNodeContents(n); for (const q of g.getClientRects()) if (q.width > 4) R.push({ x: q.left, y: q.top + q.height * .18, r: q.right, b: q.bottom - q.height * .18, t: n.textContent.trim().slice(0, 24), n: n.parentElement }); }
  const bad = []; for (const q of R) if (q.x < -2 || q.y < -2 || q.r > 1922 || q.b > 1082) bad.push('밖:' + q.t); for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const A = R[i], B = R[j]; if (A.n === B.n) continue; const ox = Math.min(A.r, B.r) - Math.max(A.x, B.x), oy = Math.min(A.b, B.b) - Math.max(A.y, B.y); if (ox > 6 && oy > 4) bad.push(`겹침:${A.t}|${B.t}`); }
  const quad = [0, 0, 0, 0]; for (const q of R) if (q.y > 300 && q.y < 1000) quad[(q.x > 960 ? 1 : 0) + (q.y > 640 ? 2 : 0)]++; return { quad, ext: [Math.min(...R.map((q) => q.x)), Math.max(...R.map((q) => q.r)), Math.max(...R.map((q) => q.b))], all: document.body.innerText.replace(/\s|\*/g, ''), bad: [...new Set(bad)].slice(0, 4), text: R.map((q) => q.t) }; });
const N = +arg('n', 2); const rep = [];
for (const t of tries.slice(0, N)) {
  const mod = t.c === 'c01' ? await import('../pt/ptkit.mjs') : await import(`../pt/${t.c}.mjs`), th = theme(t.c), dir = path.join(OUT, t.c); fs.mkdirSync(OUT, { recursive: true }); if (!pool.length) { const cs = [...new Set([...JSON.stringify(th.t).matchAll(/#[0-9a-fA-F]{6}/g)].map((m) => m[0]))].sort((a, z) => lch(z)[1] - lch(a)[1]), a = cs[0], sh = (d, m) => { const [L, C1, H] = lch(a), l = Math.max(12, Math.min(96, L + d)); return fromLab([l, C1 * m * Math.cos(H), C1 * m * Math.sin(H)]); };
    [[820, 260, 300], [380, 640, 360], [1000, 700, 260]].forEach(([x, y, q], i) => fs.writeFileSync(PLACE + i + '.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" width="1200" height="900" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${sh(30, .45)}"/><stop offset="1" stop-color="${sh(4, .85)}"/></linearGradient></defs><rect width="1200" height="900" fill="url(#g)"/><circle cx="${x}" cy="${y}" r="${q}" fill="#fff" opacity=".16"/><circle cx="${x - 260}" cy="${y + 220}" r="${q * .7}" fill="${sh(-14, .8)}" opacity=".18"/><path d="M0 ${700 - i * 40} Q300 ${560 - i * 30} 620 ${690 - i * 20} T1200 ${620} V900 H0 Z" fill="${sh(-10, .8)}" opacity=".28"/></svg>`)); } fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  let last = ''; const usedT = {}; const rows = []; let no = 0;
  for (const [i, x] of t.plan.entries()) { let done = null; const fails = [];
    for (const k of [...x.list].sort((a, z) => (z.s - (usedT[z.type] || 0) * 5 - (z.type === last ? 3 : 0)) - (a.s - (usedT[a.type] || 0) * 5 - (a.type === last ? 3 : 0)))) { const f = path.join(dir, `${String(no + 1).padStart(2, '0')}-${k.type}`); fs.writeFileSync(f + '.html', mod.pageHtml(th.t, k.p)); await pg.goto('file://' + f + '.html'); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(150); const q = await inspect();
      if (k.odd) { const [, dk, pn] = k.id.split('/'), org = path.join(dir, '_org.html'); fs.writeFileSync(org, mod.pageHtml(dump[t.c].themes[dk], dump[t.c].decks[dk][+pn.slice(0, 2) - 1])); await pg.goto('file://' + org); await pg.evaluate(() => document.fonts.ready); const o = await inspect(); fs.rmSync(org); await pg.goto('file://' + f + '.html'); await pg.waitForTimeout(100); if (Math.abs(o.ext[1] - q.ext[1]) > 170 || Math.abs(o.ext[2] - q.ext[2]) > 170 || o.quad.some((n, i) => n > 0 && !q.quad[i])) q.bad.push('묶음 수가 달라 한쪽이 빔'); } // 묶음이 하나 많거나 적을 때 균형 확인
      const mine = JSON.stringify([C, k.p, th.t]).replace(/\\n|\*/g, ' '), okW = /^(작성자|정리|목차|\d*|[A-Za-z&]+)$/; const alien = q.text.filter((s) => /[가-힣]{2}/.test(s) && !s.replace(/[•|★\-]/g, ' ').trim().split(/[\s·,.]+/).every((w) => mine.includes(w) || okW.test(w))); if (alien.length) q.bad.push('남의 글:' + alien[0]);
      // 꼭 나와야 할 내용이 정말 화면에 있는지(데이터에 넣었어도 틀이 안 그리는 자리일 수 있음)
      const P = pages[i], lost = [...(P.role === 'closing' || P.role === 'cover' ? [] : [P.role !== 'contents' && P.title]), ...(P.items || []).flatMap((x) => [/^before/.test(k.type) ? null : x.h, x.b, x.b2])].filter(Boolean).find((x) => !q.all.toLowerCase().includes(x.replace(/\s|\*/g, '').toLowerCase())); if (lost) q.bad.push('내용 빠짐:' + lost);
      if (q.bad.length) { fails.push(k.type + ' ' + q.bad.join(' / ')); fs.rmSync(f + '.html'); continue; } await pg.screenshot({ path: f + '.png' }); const doc = await fromHtmlFile(b, f + '.html', { width: 1920, height: 1080 }, { kind: 'engine-pt', from: k.id, brief: C.brief }); fs.writeFileSync(f + '.json', JSON.stringify(portable(doc))); done = k; no++;
      break; }
    if (done) last = done.type; if (done) usedT[done.type] = (usedT[done.type] || 0) + 1; rows.push({ role: pages[i].role, page: done?.id || null, drop: done?.drop || 0, empty: done?.empty || 0, alien: done?.alien, fails, why: done ? undefined : x.why }); }
  const made = rows.filter((r) => r.page).length; console.log(`\n${t.c} ← ${th.from} 색 ${th.turned}° · ${made}/${pages.length}쪽`); for (const r of rows) console.log('  ', r.role.padEnd(9), r.page || '못 만듦 ' + (JSON.stringify(r.why) || '').slice(0, 300), [r.drop && `문장 ${r.drop}개 뺌`, r.empty && `사진 자리 ${r.empty}`].filter(Boolean).join(' · '), r.alien ? '남의 글? ' + r.alien.join(',') : '', r.fails.length ? '떨어진 후보 ' + r.fails.join(' ; ').slice(0, 200) : '');
  // 한 벌을 PDF 하나로(그림 쪽) — 보내기 · 인쇄용
  const pngs = fs.readdirSync(dir).filter((f) => f.endsWith('.png')).sort(); if (pngs.length) { fs.writeFileSync(path.join(dir, '_pdf.html'), `<style>@page{size:1920px 1080px;margin:0}body{margin:0}img{display:block;width:1920px;height:1080px;page-break-after:always}img:last-child{page-break-after:auto}</style>${pngs.map((f) => `<img src="${f}">`).join('')}`); await pg.goto('file://' + path.join(dir, '_pdf.html')); await pg.pdf({ path: path.join(OUT, t.c + '.pdf'), width: '1920px', height: '1080px', printBackground: true }); fs.rmSync(path.join(dir, '_pdf.html')); }
  rep.push({ set: t.c, theme: th.from, turned: th.turned, made, of: pages.length, rows }); }
await b.close(); fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify({ brief: C.brief, understood: U, rank: tries.slice(0, 6).map((t) => ({ set: t.c, total: t.total, ok: t.ok })), decks: rep }, null, 1));
if (!process.argv.includes('--no-log')) fs.appendFileSync(path.join(ROOT, 'data/engine/runs.jsonl'), rep.map((r) => JSON.stringify({ at: new Date().toISOString(), run: 'pt-' + name, brief: C.brief, kind: 'ppt', template: 'set:' + r.set, status: r.made === r.of ? 'made' : 'made-with-gaps', made: r.made, of: r.of, understood: U }) + '\n').join(''));
