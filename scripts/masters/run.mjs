// 마스터 디자인 그리기. node scripts/masters/run.mjs --themes jazz-night,camping --masters m01,m02 --out workspace/masters-t1
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { openBrowser } from '../../src/browser.mjs';
import { rng } from '../../src/mood.mjs';
import { ROOT, serve, rel } from './lib.mjs';
import { MASTERS } from './designs.mjs';
import { checkFile } from '../qa/check.mjs';

const a = Object.fromEntries(process.argv.slice(2).reduce((m, v, i, arr) => (v.startsWith('--') && m.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]), m), []));
const OUT = path.resolve(ROOT, a.out || 'workspace/masters-t1'); for (const d of ['html', 'png', 'prep']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const themes = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/templates/themes100.json'), 'utf8')).themes;
const CON = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/templates/concepts100.json'), 'utf8')).themes;
const pool = JSON.parse(fs.readFileSync(path.join(ROOT, 'workspace/templates-pool.json'), 'utf8'));
const want = a.masters ? String(a.masters).split(',') : null; const masters = MASTERS.filter((m) => !want || want.some((w) => m.id.startsWith(w)));
const per = +(a.per || 3);

// 사진 준비(파이썬): 인물 오려내기(rembg, MIT) + 듀오톤, 망점
function prep(kind, src, out, c1, c2) {
  const py = `
import sys
from PIL import Image, ImageOps, ImageDraw
kind,src,out,c1,c2=sys.argv[1:6]
im=Image.open(src).convert('RGB'); w,h=im.size; k=1350/h; im=im.resize((int(w*k),1350));
if im.size[0]<1080: im=im.resize((1080,int(1350*1080/im.size[0])))
x=(im.size[0]-1080)//2; y=(im.size[1]-1350)//2; im=im.crop((x,y,x+1080,y+1350))
if kind=='cut':
  from rembg import remove, new_session
  m=remove(im,session=new_session('u2net_human_seg'),only_mask=True)
  fr=sum(1 for p in m.getdata() if p>128)/(1080*1350); bb=m.getbbox()
  if bb is None or fr<.06 or fr>.42 or bb[1]<60: print('NOSUBJECT'); sys.exit(0)
  g=ImageOps.autocontrast(im.convert('L'),cutoff=2); duo=ImageOps.colorize(g,c1,c2); duo.save(out+'-duo.jpg',quality=90)
  fg=duo.copy(); fg.putalpha(m); fg.save(out+'-fg.png')
  print('OK')
elif kind=='half':
  g=ImageOps.autocontrast(im.convert('L'),cutoff=2); o=Image.new('RGB',g.size,c2); d=ImageDraw.Draw(o); px=g.load(); cell=11
  for yy in range(0,g.size[1],cell):
    for xx in range(0,g.size[0],cell):
      v=px[min(xx+5,g.size[0]-1),min(yy+5,g.size[1]-1)]/255; r=(1-v)*cell*.75
      if r>.7: d.ellipse([xx+cell/2-r,yy+cell/2-r,xx+cell/2+r,yy+cell/2+r],fill=c1)
  o.save(out+'-half.jpg',quality=90); print('OK')
`;
  const r = spawnSync('python3', ['-c', py, kind, src, out, c1, c2], { encoding: 'utf8', timeout: 180000 });
  return (r.stdout || '').trim().endsWith('OK');
}

const used = {}; const { srv, base } = await serve(); let b = await openBrowser(); const made = [];
for (const m of masters) {
  const r = rng('m-' + m.id + (a.seed || '')); const tl = a.themes ? themes.filter((t) => String(a.themes).split(',').includes(t.id)) : themes.filter((t) => CON[t.id] && m.fits(t, CON[t.id])).map((t) => [t, (used[t.id] || 0) + r()]).sort((p, q) => p[1] - q[1]).map((p) => p[0]);
  let n = 0;
  for (const t of tl) {
    if (n >= per) break; const cc = CON[t.id]; if (!cc) continue;
    const photos = (pool[t.id] || []).map((p) => path.resolve(ROOT, p.file));
    const x = { r, photo: (i) => (photos.length ? rel(photos[i % photos.length]) : ''),
      cutout: () => { for (const [i, p] of photos.entries()) { const o = path.join(OUT, 'prep', `${t.id}-${i}`); if (fs.existsSync(o + '-fg.png') || prep('cut', p, o, '#0d0d14', cc.colors[0])) return { duo: rel(o + '-duo.jpg'), fg: rel(o + '-fg.png') }; } return null; },
      halftone: () => { if (!photos.length) return null; const o = path.join(OUT, 'prep', `${t.id}-h`); return fs.existsSync(o + '-half.jpg') || prep('half', photos[0], o, '#111111', '#ffe600') ? rel(o + '-half.jpg') : null; } };
    if (m.needsCutout && !photos.length) continue;
    let res; try { res = m.make(t, cc, x); } catch (e) { console.log('만들기 실패', m.id, t.id, e.message); continue; } if (!res) continue;
    const id = `${m.id.slice(0, 3)}-${t.id}`; const f = path.join(OUT, 'html', id + '.html'); fs.writeFileSync(f, res.html);
    const pg = await b.newPage({ viewport: { width: res.W, height: res.H } }); pg.on('pageerror', (e) => console.log('  오류', id, e.message.slice(0, 160)));
    try { await pg.goto(base + rel(f), { waitUntil: 'networkidle' }); await pg.waitForFunction(() => document.body.dataset.ready, null, { timeout: 90000 }); if (await pg.evaluate(() => document.body.dataset.ready) !== '1') throw new Error('그림 스크립트 오류'); await pg.waitForTimeout(200);
      await pg.locator('section.tpl').screenshot({ path: path.join(OUT, 'png', id + '.png') }); const q = await checkFile(b, f, { size: [res.W, res.H], url: base + rel(f) }); const errs = (q.issues || []).filter((i) => i.level === 'error');
      const rc = spawnSync('python3', [path.join(ROOT, 'scripts/qa/redcircle.py'), path.join(OUT, 'png', id + '.png')], { encoding: 'utf8' }); try { if (Object.values(JSON.parse(rc.stdout))[0] > 0) errs.push({ kind: '빨간 동그라미', msg: '일장기 연상' }); } catch {}
      if (errs.length) console.log('  검사', id, errs.map((e) => e.kind + ':' + (e.msg || '').slice(0, 60)).join(' | '));
      made.push({ id, master: m.id, name: m.name, theme: t.id, themeName: t.ko, size: `${res.W}x${res.H}`, errors: errs.map((e) => e.kind) }); n++; used[t.id] = (used[t.id] || 0) + 1;
    } catch (e) { console.log('그리기 실패', id, String(e).slice(0, 120)); }
    await pg.close();
  }
  console.log(m.id, n);
}
await b.close(); srv.close();
fs.writeFileSync(path.join(OUT, 'made.json'), JSON.stringify(made, null, 1));
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify({ at: new Date().toISOString(), items: made.map((m) => ({ id: m.id, size: m.size, theme: m.theme, comp: m.master, compName: m.name, fontsText: '' })) }, null, 1)); console.log('끝', made.length);
