// PT 세트가 쓰는 글꼴만 받는다(처음 한 번, 커밋 안 함). google/fonts(OFL) + Galmuri(OFL, npm galmuri).  node scripts/fonts/pt.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { FONTS } from '../pt/ptkit.mjs';
const ROOT = path.resolve(import.meta.dirname, '../..'), DIR = path.join(ROOT, 'assets/fonts'), G = 'https://raw.githubusercontent.com/google/fonts/main/ofl/';
export const need = () => Object.values(FONTS).flat(), missing = () => need().filter((f) => !fs.existsSync(path.join(DIR, f)));
async function grab(dir, name, out) { const r = await fetch(G + dir + '/' + encodeURIComponent(name)); if (!r.ok) return false; fs.writeFileSync(path.join(DIR, out), Buffer.from(await r.arrayBuffer())); return true; }
export async function getPtFonts() { fs.mkdirSync(DIR, { recursive: true });
  for (const f of missing()) { if (/^Galmuri/.test(f)) continue; const fam = f.split(/[-_.]/)[0], dir = fam.toLowerCase(), w = f.match(/^(\w+)-W(\d+)\.ttf$/);
    if (w) { const v = fam + '_wght_.ttf'; if (!fs.existsSync(path.join(DIR, v))) await grab(dir, fam + '[wght].ttf', v); // 가변 글꼴에서 굵기 하나 뽑기(fonttools 없으면 가변 파일 그대로)
      try { execFileSync(process.platform === 'win32' ? 'python' : 'python3', ['-c', `from fontTools.ttLib import TTFont;from fontTools.varLib.instancer import instantiateVariableFont as i;i(TTFont(r"${path.join(DIR, v)}"),{"wght":${w[2]}}).save(r"${path.join(DIR, f)}")`], { stdio: 'ignore' }); } catch { fs.copyFileSync(path.join(DIR, v), path.join(DIR, f)); } continue; }
    const m = f.match(/^(\w+?)_(.+)_\.ttf$/), name = m ? `${m[1]}[${m[2].replace(/_/g, ',')}].ttf` : f; if (!(await grab(dir, name, f))) console.log('못 받음', f); }
  if (missing().some((f) => /^Galmuri/.test(f))) { const t = fs.mkdtempSync(path.join(os.tmpdir(), 'galmuri-')); try { execFileSync('npm', ['pack', 'galmuri', '--silent'], { cwd: t, shell: process.platform === 'win32' }); execFileSync('tar', ['-xf', fs.readdirSync(t).find((x) => x.endsWith('.tgz'))], { cwd: t }); for (const f of missing()) { const s = path.join(t, 'package/dist', f); if (fs.existsSync(s)) fs.copyFileSync(s, path.join(DIR, f)); } } catch (e) { console.log('Galmuri 못 받음', String(e).slice(0, 80)); } }
  const left = missing(); console.log(`글꼴 ${need().length - left.length}/${need().length}`, left.length ? '없음: ' + left.join(', ') : ''); return left; }
if (process.argv[1]?.endsWith('pt.mjs')) await getPtFonts();
