// 손으로 그린 제목 글자(12/16): 우리 마스크(철자·배치) + SDXL(글자 모양·손맛·입체). 돈 드는 API 없음, 학교 PC 그래픽카드로만.
// 준비: 안내 그림은 클라우드에서 만들어 workspace/comfy/letters/ 에 넣어 둠(python3 tools/comfy/lettermasks.py).
// 실행(학교 PC, ComfyUI 켠 뒤):
//   node tools/comfy/letters.mjs --test              GROUND 하나를 세 가지 조합 × 시드 2 (6장, 첫 시험)
//   node tools/comfy/letters.mjs --test2             2차: 우리 렌더(<id>-render.png) img2img 덧그리기 + 굵은 안내 그림
//   node tools/comfy/letters.mjs --test3             3차: 원본 제목을 IP-Adapter 스타일 참고로(<id>-style.png, 따라 그리기 공부에만)
//   node tools/comfy/letters.mjs --test4             4차: 햄버거 구성(G·D가 감싸고 가운데 선 맞춤) + 원본 느낌
//   node tools/comfy/letters.mjs --flux              FLUX.1 schnell: '멋지게'(plain) vs 핀 규칙(rules) vs 밑그림 덧그리기(rulesimg·handimg·replicaimg) × 시드 1,2,3
//   node tools/comfy/letters.mjs --flux --only handimg,replicaimg   밑그림 덧그리기만
//   node tools/comfy/letters.mjs --flux --img workspace/comfy/letters/verygood-gz.png --word "VERY GOOD" [--denoise 0.6]   새 단어 밑그림 덧그리기
//   node tools/comfy/letters.mjs --flux --shapes --word "VERY GOOD,KNOCK OUT,RIDE ON" --seeds 1,2,3,4,5,6   글자 모양만(크림+검정 테두리) → 클라우드에서 떼어 핀2 규칙 밑그림
//   node tools/comfy/letters.mjs --test5             5차: 꽉 찬 안내 그림(원본에서 잰 글자 자리, fillguide.py) + 원본 느낌, 1344×640
//   node tools/comfy/letters.mjs --test6             6차: 핀2 따라 그리기(88점) 제목을 밑그림으로(ground-replica.png 덧그리기, ground-orig-*.png 안내) — 공부용
//   node tools/comfy/letters.mjs --seeds 1,2          단어 전부(기본 조합)
//   node tools/comfy/letters.mjs --only k04,k09 --seeds 1,2,3
// 결과: workspace/comfy/out/letters/<id>-<방식><세기>-s<시드>.png (git 제외)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MODELS } from './workflow.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
let URL0 = process.env.COMFY_URL || 'http://127.0.0.1:8188';
if (!process.env.COMFY_URL) for (const u of ['http://127.0.0.1:8188', 'http://127.0.0.1:8000']) { try { const r = await fetch(u + '/system_stats', { signal: AbortSignal.timeout(2000) }); if (r.ok) { URL0 = u; break; } } catch {} }
const arg = (k, d) => (process.argv.includes('--' + k) ? process.argv[process.argv.indexOf('--' + k) + 1] : d);
const C = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/comfy/letters.json'), 'utf8'));
const SEEDS = arg('seeds', '1,2').split(',').map(Number);
const TKEY = process.argv.includes('--test6') ? '6' : process.argv.includes('--test5') ? '5' : process.argv.includes('--test4') ? '4' : process.argv.includes('--test3') ? '3' : process.argv.includes('--test2') ? '2' : ''; const TEST = process.argv.includes('--test') || TKEY !== '';
const only = arg('only', TEST ? 'ground' : '').split(',').filter(Boolean);
const GUIDE = path.join(ROOT, 'workspace/comfy/letters'); const OUT = path.join(ROOT, 'workspace/comfy/out/letters'); fs.mkdirSync(OUT, { recursive: true });
const j = async (p, o) => { const r = await fetch(URL0 + p, o); if (!r.ok) throw new Error(`${p} ${r.status} ${(await r.text()).slice(0, 400)}`); return r.json(); };
const CANNY = 'canny/lineart/anime_lineart/mlsd';
// 기본 조합: 영문은 느슨하게(손맛), 한글은 철자가 깨지지 않게 조금 더 세게(12/14 한글 8장 모두 읽힘: 0.9)
const plan = (w) => (TEST && C.tests[w.id + TKEY]) || [w.ko ? { type: 'depth', strength: 0.85, end: 0.8 } : { type: 'depth', strength: 0.7, end: 0.7 }];

function graph(w, cn, c, seed, prefix, styleImg) {
  const g = graph0(w, cn, c, seed, prefix);
  if (c.style && styleImg) { // IP-Adapter(PLUS) 스타일 참고 — 노드 입력은 txt2img.mjs·refine.mjs와 같음(12/15 학교 PC에서 돌아감)
    g[20] = { class_type: 'IPAdapterUnifiedLoader', inputs: { model: ['1', 0], preset: 'PLUS (high strength)' } };
    g[21] = { class_type: 'LoadImage', inputs: { image: styleImg } };
    g[22] = { class_type: 'IPAdapterAdvanced', inputs: { model: ['20', 0], ipadapter: ['20', 1], image: ['21', 0], weight: c.style, weight_type: 'style transfer', combine_embeds: 'concat', start_at: 0, end_at: 1, embeds_scaling: 'V only' } };
    const ks = Object.values(g).find((n) => n.class_type === 'KSampler'); ks.inputs.model = ['22', 0];
  }
  return g;
}
function graph0(w, cn, c, seed, prefix) {
  const big = c.guide === 'fill' || c.guide === 'orig'; const [W, H] = big ? C.fill.size : C.size; const prompt = (big ? C.prompt_fill : C.prompt).replace('{word}', w.word).replace('{fill}', w.fill).replace('{side}', w.side);
  if (c.mode === 'img2img') return { // 우리 렌더를 시작 그림으로: 색·입체·배치는 남기고 글자 손맛만 다시 그림. tile이 구도를 붙잡음
    1: { class_type: 'CheckpointLoaderSimple', inputs: { ckpt_name: MODELS.ckpt } },
    2: { class_type: 'CLIPTextEncode', inputs: { text: prompt, clip: ['1', 1] } },
    3: { class_type: 'CLIPTextEncode', inputs: { text: C.negative, clip: ['1', 1] } },
    4: { class_type: 'LoadImage', inputs: { image: cn } },
    5: { class_type: 'ImageScale', inputs: { image: ['4', 0], upscale_method: 'lanczos', width: W, height: H, crop: 'disabled' } },
    6: { class_type: 'VAEEncode', inputs: { pixels: ['5', 0], vae: ['1', 2] } },
    11: { class_type: 'ControlNetLoader', inputs: { control_net_name: MODELS.controlnet } },
    12: { class_type: 'SetUnionControlNetType', inputs: { control_net: ['11', 0], type: 'tile' } },
    14: { class_type: 'ControlNetApplyAdvanced', inputs: { positive: ['2', 0], negative: ['3', 0], control_net: ['12', 0], image: ['5', 0], strength: c.tile, start_percent: 0, end_percent: 0.8, vae: ['1', 2] } },
    9: { class_type: 'KSampler', inputs: { model: ['1', 0], seed, steps: 30, cfg: 6, sampler_name: 'dpmpp_2m', scheduler: 'karras', positive: ['14', 0], negative: ['14', 1], latent_image: ['6', 0], denoise: c.denoise } },
    10: { class_type: 'VAEDecodeTiled', inputs: { samples: ['9', 0], vae: ['1', 2], tile_size: 512, overlap: 64, temporal_size: 64, temporal_overlap: 8 } },
    7: { class_type: 'SaveImage', inputs: { images: ['10', 0], filename_prefix: prefix } },
  };
  return {
    1: { class_type: 'CheckpointLoaderSimple', inputs: { ckpt_name: MODELS.ckpt } },
    2: { class_type: 'CLIPTextEncode', inputs: { text: prompt, clip: ['1', 1] } },
    3: { class_type: 'CLIPTextEncode', inputs: { text: C.negative, clip: ['1', 1] } },
    4: { class_type: 'EmptyLatentImage', inputs: { width: W, height: H, batch_size: 1 } },
    11: { class_type: 'ControlNetLoader', inputs: { control_net_name: MODELS.controlnet } },
    12: { class_type: 'SetUnionControlNetType', inputs: { control_net: ['11', 0], type: c.type } },
    13: { class_type: 'LoadImage', inputs: { image: cn } },
    14: { class_type: 'ControlNetApplyAdvanced', inputs: { positive: ['2', 0], negative: ['3', 0], control_net: ['12', 0], image: ['13', 0], strength: c.strength, start_percent: 0, end_percent: c.end, vae: ['1', 2] } },
    5: { class_type: 'KSampler', inputs: { model: ['1', 0], seed, steps: 30, cfg: 6.5, sampler_name: 'dpmpp_2m', scheduler: 'karras', positive: ['14', 0], negative: ['14', 1], latent_image: ['4', 0], denoise: 1 } },
    6: { class_type: 'VAEDecodeTiled', inputs: { samples: ['5', 0], vae: ['1', 2], tile_size: 512, overlap: 64, temporal_size: 64, temporal_overlap: 8 } }, // 12/15: 통째로 풀면 메모리 부족으로 멈춤
    7: { class_type: 'SaveImage', inputs: { images: ['6', 0], filename_prefix: prefix } },
  };
}


// ---- FLUX.1 schnell 비교 (--flux) ----
if (process.argv.includes('--flux')) {
  const F = C.flux; const [W, H] = C.size; const seeds = arg('seeds', '1,2,3').split(',').map(Number);
  try { await j('/system_stats'); } catch { console.log(`✗ ComfyUI(${URL0})에 연결되지 않습니다.`); process.exit(1); }
  const ck = (await j('/object_info/CheckpointLoaderSimple')).CheckpointLoaderSimple.input.required.ckpt_name[0];
  if (!ck.includes(F.ckpt)) { console.log(`✗ ${F.ckpt} 이 ComfyUI 목록에 없습니다. get-flux.ps1로 받은 뒤 ComfyUI를 껐다 켜 주세요.`); process.exit(1); }
  // 밑그림(출발 그림): 규칙 렌더(햄버거) · 핀1 붓 알파벳(우리 획) · 핀2 88점 따라 그리기(공부용) — 있는 것만
  const starts = {};
  for (const [k, f] of [['rulesimg', 'ground-render-h.png'], ['handimg', 'ground-hand.png'], ['replicaimg', 'ground-replica.png']]) {
    const rp = path.join(GUIDE, f); if (!fs.existsSync(rp)) continue;
    const fd = new FormData(); fd.append('image', new Blob([fs.readFileSync(rp)]), 'canag-letter-' + f); fd.append('overwrite', 'true'); starts[k] = (await j('/upload/image', { method: 'POST', body: fd })).name;
  }
  const only = arg('only', '').split(',').filter(Boolean);
  // 새 단어 밑그림: --img workspace/comfy/letters/verygood-gz.png --word "VERY GOOD" (원본에 없는 단어 시험)
  const IMG = arg('img', ''); const WORD = arg('word', 'GROUND'); const NAME = arg('name', path.basename(IMG || 'ground', '.png'));
  if (IMG) { const fd = new FormData(); fd.append('image', new Blob([fs.readFileSync(path.resolve(ROOT, IMG))]), 'canag-letter-' + path.basename(IMG)); fd.append('overwrite', 'true'); starts.newimg = (await j('/upload/image', { method: 'POST', body: fd })).name; }
  const fg = (text, seed, prefix, img, size) => {
    const [W, H] = size || (img && !img.includes('render-h') ? C.fill.size : C.size); // 밑그림은 1344×640 틀
    const g = {
      1: { class_type: 'CheckpointLoaderSimple', inputs: { ckpt_name: F.ckpt } },
      2: { class_type: 'CLIPTextEncode', inputs: { text, clip: ['1', 1] } },
      3: { class_type: 'ConditioningZeroOut', inputs: { conditioning: ['2', 0] } }, // schnell은 부정어를 안 씀
      4: { class_type: 'EmptySD3LatentImage', inputs: { width: W, height: H, batch_size: 1 } },
      5: { class_type: 'KSampler', inputs: { model: ['1', 0], seed, steps: 4, cfg: 1, sampler_name: 'euler', scheduler: 'simple', positive: ['2', 0], negative: ['3', 0], latent_image: ['4', 0], denoise: 1 } },
      6: { class_type: 'VAEDecode', inputs: { samples: ['5', 0], vae: ['1', 2] } }, // FLUX는 한 번에 풀기(12/16 나눠 풀기에서 멈춤)
      7: { class_type: 'SaveImage', inputs: { images: ['6', 0], filename_prefix: prefix } },
    };
    if (img) { g[8] = { class_type: 'LoadImage', inputs: { image: img } }; g[9] = { class_type: 'ImageScale', inputs: { image: ['8', 0], upscale_method: 'lanczos', width: W, height: H, crop: 'disabled' } };
      g[10] = { class_type: 'VAEEncode', inputs: { pixels: ['9', 0], vae: ['1', 2] } }; g[5].inputs.latent_image = ['10', 0]; g[5].inputs.denoise = Number(arg('denoise', '')) || (img.includes('replica') ? 0.55 : img.includes('hand') || img.includes('-gz') ? 0.7 : F.img_denoise); } // 밑그림이 좋을수록 덜 다시 그림
    return g;
  };
  const jobs = [];
  for (const s of seeds) { jobs.push(['plain', F.plain, s, '']); jobs.push(['rules', F.rules, s, '']); for (const [k, n] of Object.entries(starts)) if (IMG ? k === 'newimg' : true) jobs.push([k, F.rules.replaceAll('"GROUND"', `"${WORD}"`).replace('The big G on the left and the D on the right frame the word like burger buns, the middle letters R O U N are squeezed between them', 'the first letter of each word is the biggest and frames the word, the other letters are squeezed beside it'), s, n]); if (IMG) { jobs.length = 0; for (const s2 of seeds) jobs.push(['newimg', F[arg('prompt', '')] ? F[arg('prompt', '')].replace('{word}', WORD) : F.rules.replaceAll('"GROUND"', `"${WORD}"`).replace('The big G on the left and the D on the right frame the word like burger buns, the middle letters R O U N are squeezed between them', 'the first letter of each word is the biggest and frames the word, the other letters are squeezed beside it'), s2, starts.newimg]); break; } }
  if (process.argv.includes('--shapes')) { // 글자 모양만(12/16): 단어마다 시드 여러 개
    jobs.length = 0; const ws = arg('word', 'VERY GOOD').split(',');
    for (const w of ws) for (const s2 of seeds) jobs.push(['shape', F[arg('prompt', 'shapes')].replace('{word}', w.trim()), s2, '', w.trim().toLowerCase().replace(/[^a-z0-9]+/g, '') + (arg('prompt', 'shapes') === 'shapes' ? '' : '-' + arg('prompt', 'shapes'))]);
  }
  const todo = only.length ? jobs.filter((x) => only.includes(x[0])) : [...jobs]; jobs.length = 0; jobs.push(...todo); // 12/16: [...jobs] 복사 — 그냥 jobs면 함께 비워져 0장
  let k = 0;
  for (const [kind, text, s, img, wid] of jobs) {
    const name = (kind === 'shape' ? `${wid}-shape` : kind === 'newimg' ? `${NAME}-flux` : `ground-flux-${kind}`) + `-s${s}`; k++;
    const { prompt_id } = await j('/prompt', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt: fg(text, s, 'canag-letters/' + name, img, kind === 'shape' ? F.shapes_size : null), client_id: 'canag' }) });
    const t0 = Date.now();
    for (;;) {
      await new Promise((r) => setTimeout(r, 1500));
      const it = (await j('/history/' + prompt_id))[prompt_id];
      if (it?.status?.status_str === 'error') { console.log(`✗ ${name}: ${JSON.stringify(it.status.messages).slice(0, 500)}`); break; }
      const im = it && Object.values(it.outputs || {}).flatMap((o) => o.images || [])[0];
      if (im) { const r = await fetch(`${URL0}/view?filename=${encodeURIComponent(im.filename)}&subfolder=${encodeURIComponent(im.subfolder)}&type=${im.type}`);
        fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(await r.arrayBuffer())); console.log(`✓ [${k}/${jobs.length}] ${name}.png (${Math.round((Date.now() - t0) / 1000)}초)`); break; }
      if ((Date.now() - t0) / 1000 > 20 * 60) { console.log(`✗ ${name}: 20분 넘게 끝나지 않음`); break; }
    }
  }
  console.log(`끝. 결과 폴더: ${OUT}`); process.exit(0);
}

try { await j('/system_stats'); } catch { console.log(`✗ ComfyUI(${URL0})에 연결되지 않습니다. 바탕화면 'CanAG ComfyUI 켜기'로 켠 뒤 다시 실행해 주세요.`); process.exit(1); }
const words = C.words.filter((w) => !only.length || only.includes(w.id));
const total = words.reduce((n, w) => n + plan(w).length * SEEDS.length, 0); let k = 0; const T0 = Date.now();
console.log(`제목 글자 ${total}장 (장당 약 30~60초)`);
for (const w of words) for (const c of plan(w)) {
  const kind = c.mode === 'img2img' ? (c.src || 'render') : c.type === 'depth' ? 'depth' : 'canny'; const gp = path.join(GUIDE, `${w.id}${c.mode !== 'img2img' && c.guide ? '-' + c.guide : ''}-${kind}.png`);
  if (!fs.existsSync(gp)) { console.log(`✗ 안내 그림이 없습니다: ${gp}`); continue; }
  const fd = new FormData(); fd.append('image', new Blob([fs.readFileSync(gp)]), `canag-letter-${w.id}-${kind}.png`); fd.append('overwrite', 'true');
  const up = (await j('/upload/image', { method: 'POST', body: fd })).name;
  let upStyle = '';
  if (c.style) { const sp = path.join(GUIDE, `${w.id}-style.png`); if (!fs.existsSync(sp)) { console.log(`✗ 스타일 참고 그림이 없습니다: ${sp}`); continue; }
    const f2 = new FormData(); f2.append('image', new Blob([fs.readFileSync(sp)]), `canag-letter-${w.id}-style.png`); f2.append('overwrite', 'true'); upStyle = (await j('/upload/image', { method: 'POST', body: f2 })).name; }
  for (const s of SEEDS) {
    const name = `${w.id}${TKEY ? '-t' + TKEY : ''}-${kind}${String(c.mode === 'img2img' ? c.denoise : c.strength).replace('.', '')}${c.style ? '-ip' + String(c.style).replace('.', '') : ''}${c.guide ? '-' + c.guide : ''}-s${s}`; k++;
    const { prompt_id } = await j('/prompt', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt: graph(w, up, c, s, 'canag-letters/' + name, upStyle), client_id: 'canag' }) });
    const t0 = Date.now();
    for (;;) {
      await new Promise((r) => setTimeout(r, 1500));
      const it = (await j('/history/' + prompt_id))[prompt_id];
      if (it?.status?.status_str === 'error') { console.log(`✗ ${name}: ${JSON.stringify(it.status.messages).slice(0, 400)}`); break; }
      const im = it && Object.values(it.outputs || {}).flatMap((o) => o.images || [])[0];
      if (im) { const r = await fetch(`${URL0}/view?filename=${encodeURIComponent(im.filename)}&subfolder=${encodeURIComponent(im.subfolder)}&type=${im.type}`);
        fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(await r.arrayBuffer())); console.log(`✓ [${k}/${total}] ${name}.png (${Math.round((Date.now() - t0) / 1000)}초)`); break; }
      if ((Date.now() - t0) / 1000 > 20 * 60) { console.log(`✗ ${name}: 20분 넘게 끝나지 않음`); break; }
    }
  }
}
console.log(`끝 (${Math.round((Date.now() - T0) / 60000)}분). 결과 폴더: ${OUT}`);
