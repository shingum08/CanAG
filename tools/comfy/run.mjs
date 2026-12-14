// 학교 PC에서 ComfyUI(로컬, 127.0.0.1:8188 또는 8000)에 재질 글자를 한꺼번에 주문한다. 사용량(돈) 드는 API 없음 — 내 그래픽카드로만 돈다.
//   1) ComfyUI를 켠다  2) node tools/comfy/run.mjs --check   (연결·모델 확인만)
//   3) node tools/comfy/run.mjs --themes christmas,pets --seeds 2
// 결과: workspace/comfy/out/<주제>-<재질>-<시드>.png  + made.json (git 제외 폴더)
// 모델 파일 이름이 다르면 COMFY_CKPT, COMFY_CN 환경 변수로 알려 준다. 주소가 다르면 COMFY_URL.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { workflow, MODELS } from './workflow.mjs';
import { makeMasks, makeSceneMasks, LAYOUTS } from './masks.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
// 포터블판은 8188, 데스크톱 앱은 8000을 쓴다. 둘 다 찾아본다.
let URL0 = process.env.COMFY_URL || 'http://127.0.0.1:8188';
if (!process.env.COMFY_URL) for (const u of ['http://127.0.0.1:8188', 'http://127.0.0.1:8000']) { try { const r = await fetch(u + '/system_stats', { signal: AbortSignal.timeout(2000) }); if (r.ok) { URL0 = u; break; } } catch {} }
const arg = (k, d) => (process.argv.includes('--' + k) ? process.argv[process.argv.indexOf('--' + k) + 1] : d);
const OUT = path.resolve(ROOT, arg('out', 'workspace/comfy'));
const M = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/comfy/materials.json'), 'utf8'));
const j = async (p, o) => { const r = await fetch(URL0 + p, o); if (!r.ok) throw new Error(`${p} ${r.status} ${(await r.text()).slice(0, 400)}`); return r.json(); };

async function check() {
  try { await j('/system_stats'); } catch (e) { throw new Error(`ComfyUI에 연결하지 못했습니다(8188·8000 둘 다 응답 없음). ComfyUI가 켜져 있는지 확인해 주세요. 다른 번호를 쓰면  $env:COMFY_URL="http://127.0.0.1:번호"  로 알려 주세요.`); }
  const s = await j('/system_stats'); const dev = s.devices?.[0]; console.log('ComfyUI 연결됨 ·', dev ? `${dev.name} · VRAM ${(dev.vram_total / 2 ** 30).toFixed(1)}GB` : '');
  const ck = (await j('/object_info/CheckpointLoaderSimple')).CheckpointLoaderSimple.input.required.ckpt_name[0];
  const cn = (await j('/object_info/ControlNetLoader')).ControlNetLoader.input.required.control_net_name[0];
  const ok1 = ck.includes(MODELS.ckpt), ok2 = cn.includes(MODELS.controlnet);
  let fp = {}; try { fp = await j('/internal/folder_paths'); } catch {}
  const dirCk = (fp.checkpoints || [])[0], dirCn = (fp.controlnet || [])[0];
  console.log(ok1 ? '✓' : '✗', 'SDXL 모델', MODELS.ckpt, ok1 ? '' : `\n   넣을 폴더: ${dirCk || '(ComfyUI의 models\\checkpoints)'}\n   지금 있는 것: ${ck.join(', ') || '(없음)'}`);
  console.log(ok2 ? '✓' : '✗', 'ControlNet', MODELS.controlnet, ok2 ? '' : `\n   넣을 폴더: ${dirCn || '(ComfyUI의 models\\controlnet)'}\n   지금 있는 것: ${cn.join(', ') || '(없음)'}`);
  // --move: 다운로드 폴더에 받은 두 파일을 ComfyUI 모델 폴더로 옮긴다(같은 이름이 이미 있으면 건드리지 않음)
  if (process.argv.includes('--move') && (!ok1 || !ok2)) {
    const home = process.env.USERPROFILE || process.env.HOME || '';
    // 찾는 곳: 다운로드 폴더, 그리고 앞서 안내한 명령이 만든 문서\ComfyUI\models\... (ComfyUI가 실제로 읽는 곳이 아닐 수 있음)
    // 찾는 곳: 다운로드, 문서\ComfyUI, 데스크톱 앱이 쓰던 폴더들(AppData). 파일 이름으로 몇 단계 아래까지 뒤진다
    const roots = [path.join(home, 'Downloads'), path.join(home, 'Documents', 'ComfyUI'), path.join(process.env.LOCALAPPDATA || '', 'Comfy-Desktop'), path.join(process.env.LOCALAPPDATA || '', 'Programs'), path.join(process.env.APPDATA || '', 'ComfyUI'), path.join(home, 'Documents')];
    const find = (names) => { const seen = new Set(); const walk = (dir, depth) => { if (depth < 0 || seen.has(dir)) return null; seen.add(dir); let ents; try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return null; }
        for (const e of ents) if (e.isFile() && names.includes(e.name)) return path.join(dir, e.name);
        for (const e of ents) if (e.isDirectory() && !/^(node_modules|\.git|python_embeded|site-packages|__pycache__|CanAG)$/i.test(e.name)) { const r = walk(path.join(dir, e.name), depth - 1); if (r) return r; } return null; };
      for (const r of roots) { const f = walk(r, 7); if (f) return f; } return null; };
    const where = (src, sub, name) => find([name, src]);
    const mv = (src, sub, dir, name) => { const a = where(src, sub, name), b = dir && path.join(dir, name);
      if (!b) return console.log('  옮길 폴더를 모름:', name); if (fs.existsSync(b)) return console.log('  이미 있음:', b); if (!a) return console.log('  파일을 찾지 못함:', src, '(다운로드, 문서, AppData의 ComfyUI 폴더를 찾아봄)');
      if (path.resolve(a) === path.resolve(b)) return console.log('  이미 제자리:', b);
      fs.mkdirSync(dir, { recursive: true }); try { fs.renameSync(a, b); } catch { fs.copyFileSync(a, b); fs.unlinkSync(a); } console.log('  옮김:', a, '→', b); };
    if (!ok1) mv('sd_xl_base_1.0.safetensors', 'checkpoints', dirCk, MODELS.ckpt);
    if (!ok2) mv('diffusion_pytorch_model_promax.safetensors', 'controlnet', dirCn, MODELS.controlnet);
    console.log('  → 옮겼으면 ComfyUI를 한 번 껐다 켜거나, 화면에서 R(새로고침)을 누른 뒤 다시 --check 해 주세요.');
  }
  if (!('SetUnionControlNetType' in (await j('/object_info')))) throw new Error('ComfyUI가 오래된 판입니다(SetUnionControlNetType 노드 없음). 업데이트해 주세요.');
  if (!ok1 || !ok2) throw new Error(process.argv.includes('--move') ? '모델을 옮긴 뒤 다시 확인해 주세요.' : '모델이 아직 ComfyUI 폴더에 없습니다. 다운로드 폴더에서 옮기려면:  node tools/comfy/run.mjs --check --move');
}

async function upload(file) {
  const fd = new FormData(); fd.append('image', new Blob([fs.readFileSync(file)], { type: 'image/png' }), 'canag-' + path.basename(file)); fd.append('overwrite', 'true');
  return (await j('/upload/image', { method: 'POST', body: fd })).name;
}

async function render(job, seed) {
  const name = await upload(job.file); const mat = M.materials[job.mat];
  const color = (M.colors || {})[job.theme] || mat.defaultColor || ''; const fill = (x) => x.replaceAll('{color}', color);
  const sc = job.sceneId && M.scenes[job.sceneId];
  const prompt = sc ? `${sc.prompt}, poster composition, rich detailed scene` : `${fill(mat.prompt)}, ${fill(mat.bg)}, centered composition, poster`;
  const wf = workflow({ mask: name, prompt, negative: sc?.negative ? `${M.negative}, ${sc.negative}` : M.negative, type: (sc && sc.type) || mat.type, seed, ...(sc ? { strength: 1.0, end: 0.9 } : {}), prefix: `canag/${sc ? job.sceneId : job.theme + '-' + job.mat}-${job.layout}-${seed}` });
  const { prompt_id } = await j('/prompt', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt: wf, client_id: 'canag' }) });
  const t0 = Date.now();
  for (;;) { await new Promise((r) => setTimeout(r, 1500)); const h = await j('/history/' + prompt_id); const it = h[prompt_id];
    if (it?.status?.status_str === 'error') throw new Error(JSON.stringify(it.status.messages).slice(0, 400));
    const im = it && Object.values(it.outputs || {}).flatMap((o) => o.images || [])[0];
    if (im) { const r = await fetch(`${URL0}/view?filename=${encodeURIComponent(im.filename)}&subfolder=${encodeURIComponent(im.subfolder)}&type=${im.type}`); const f = path.join(OUT, 'out', `${sc ? (job.sceneId.includes('-') && job.sceneId !== job.theme ? job.sceneId : job.theme + '-scene') : job.theme + '-' + job.mat}-${job.layout}-${seed}.png`); fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); return { file: f, sec: Math.round((Date.now() - t0) / 1000), prompt }; }
    const el = (Date.now() - t0) / 1000;
    if (!it && Math.round(el) % 30 === 0) { try { const q = await j('/queue'); const run = (q.queue_running || []).some((x) => x[1] === prompt_id); console.log(`  … ${Math.round(el)}초 ${run ? '그리는 중' : '대기 줄에 있음'} (ComfyUI 검은 창에 진행 막대가 보이면 정상)`); } catch {} }
    if (el > 25 * 60) throw new Error('25분 넘게 끝나지 않음 — ComfyUI 검은 창의 마지막 줄을 보내 주세요'); }
}

try { await check(); } catch (e) { console.log('\n✗ ' + e.message.replace(/ \(fetch failed\)/, '') + '\n'); process.exit(1); }
if (!process.argv.includes('--check')) {
  fs.mkdirSync(path.join(OUT, 'out'), { recursive: true });
  const scene = process.argv.includes('--scene'); const seeds = +arg('seeds', 1); const done = [];
  const want = arg('themes') ? arg('themes').split(',') : null; const wantIds = arg('scenes') ? arg('scenes').split(',') : null;
  let groups; // 그룹마다 시드 수만큼 그린다
  if (scene) { // --scene: 글자가 장면 속 물건이 되는 주문(materials.json scenes). 장면마다 글꼴·구도·포스터 모양이 정해져 있다
    const ids = Object.entries(M.scenes || {}).filter(([id, v]) => (wantIds ? wantIds.includes(id) : !want || want.includes(v.theme || id))).map(([id]) => id);
    const all = await makeSceneMasks({ ids, out: path.join(OUT, 'masks-scene') });
    groups = ids.map((id) => ({ name: id, pick: (s) => { const lays = M.scenes[id].layouts; const lay = lays[(s - 1) % lays.length]; return all.find((j) => j.sceneId === id && j.layout === lay); } }));
    console.log('주문', groups.length * seeds, '장 · 장면 속 글자:', ids.join(', '));
  } else { // 구도: 시드마다 다른 구도(1번째 center, 2번째 left, 3번째 arc, 4번째 tilt). --layouts로 고를 수 있다
    const layouts = arg('layouts', LAYOUTS.join(',')).split(',');
    const all = await makeMasks({ themes: want, out: path.join(OUT, 'masks'), layouts });
    const keys = [...new Set(all.map((j) => j.theme + '|' + j.mat))];
    groups = keys.map((k) => ({ name: k, pick: (s) => all.find((j) => j.theme + '|' + j.mat === k && j.layout === layouts[(s - 1) % layouts.length]) }));
    console.log('주문', groups.length * seeds, '장 · 구도', layouts.join(', '));
  }
  outer: for (const g of groups) for (let s = 1; s <= seeds; s++) {
    const job = g.pick(s); if (!job) { console.log('✗ 마스크 없음', g.name); continue; }
    try { const r = await render(job, 1000 + s); done.push({ ...job, seed: 1000 + s, ...r }); console.log('✓', path.basename(r.file), r.sec + '초'); }
    catch (e) { const why = e.cause ? ` (${e.cause.code || e.cause.message})` : ''; console.log('✗', g.name, e.message + why);
      // 연결 자체가 끊겼으면 나머지도 다 실패하니 멈춘다
      try { await fetch(URL0 + '/system_stats', { signal: AbortSignal.timeout(3000) }); } catch { console.log('\n✗ ComfyUI 연결이 끊겼습니다. ComfyUI 검은 창이 닫혔거나 멈췄는지 봐 주세요(마지막 줄을 보내 주시면 원인을 찾겠습니다).'); break outer; } }
  }
  fs.writeFileSync(path.join(OUT, 'made.json'), JSON.stringify({ at: new Date().toISOString(), models: MODELS, items: done }, null, 1));
  console.log('끝', done.length, '장 →', path.join(OUT, 'out'));
}
