// 코드로 만든 포스터를 SDXL img2img + ControlNet union(tile)로 "살짝 덧그려" 손으로 칠한 페인트·종이 질감을 입힌다.
// 구도·색은 tile이 붙잡고, 낮은 세기(denoise)만큼만 다시 그린다. 작은 글자는 뭉개질 수 있으니 합성할 때 원래 글자를 다시 얹는다.
// 실행(학교 PC, ComfyUI 켠 뒤):  node tools/comfy/refine.mjs --in workspace/comfy/replica13.png
//   --denoise 0.25,0.35,0.45   세기 여러 개(기본) / --seeds 1 / --tile 0.8 (tile 세기) / --tag 이름표
//   --style 참고그림.jpg --ipw 0.8   IP-Adapter(PLUS, style transfer)로 참고 그림의 질감을 빌림 — 따라 그리기 학습에서만
// 결과: workspace/comfy/out/refine/<이름>-d35-s1.png
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MODELS } from './workflow.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
let URL0 = process.env.COMFY_URL || 'http://127.0.0.1:8188';
if (!process.env.COMFY_URL) for (const u of ['http://127.0.0.1:8188', 'http://127.0.0.1:8000']) { try { const r = await fetch(u + '/system_stats', { signal: AbortSignal.timeout(2000) }); if (r.ok) { URL0 = u; break; } } catch {} }
const arg = (k, d) => (process.argv.includes('--' + k) ? process.argv[process.argv.indexOf('--' + k) + 1] : d);
const IN = path.resolve(ROOT, arg('in', 'workspace/comfy/replica13.png'));
const DEN = arg('denoise', '0.25,0.35,0.45').split(',').map(Number);
const SEEDS = arg('seeds', '1').split(',').map(Number);
const TILE = Number(arg('tile', '0.8'));
const STYLE = arg('style', ''); const IPW = Number(arg('ipw', '0.8')); const TAG = arg('tag', '');
const OUT = path.join(ROOT, 'workspace/comfy/out/refine'); fs.mkdirSync(OUT, { recursive: true });
const j = async (p, o) => { const r = await fetch(URL0 + p, o); if (!r.ok) throw new Error(`${p} ${r.status} ${(await r.text()).slice(0, 400)}`); return r.json(); };

const PROMPT = 'hand-painted grunge street poster, thick acrylic paint, dry brush strokes with visible bristle marks, paint splatter, aged screen-printed paper, scratches and cracks, graffiti, vivid red yellow and blue on black and cream, high detail';
const NEG = 'blurry, smooth digital vector, 3d render, plastic, glossy, watermark, logo, deformed hands, extra fingers, low quality, jpeg artifacts';

function graph(img, denoise, seed, prefix, styleImg) {
  const g = {
    1: { class_type: 'CheckpointLoaderSimple', inputs: { ckpt_name: MODELS.ckpt } },
    2: { class_type: 'CLIPTextEncode', inputs: { text: PROMPT, clip: ['1', 1] } },
    3: { class_type: 'CLIPTextEncode', inputs: { text: NEG, clip: ['1', 1] } },
    4: { class_type: 'LoadImage', inputs: { image: img } },
    5: { class_type: 'ImageScale', inputs: { image: ['4', 0], upscale_method: 'lanczos', width: 896, height: 1344, crop: 'disabled' } }, // 2:3, SDXL에 맞는 크기
    6: { class_type: 'VAEEncode', inputs: { pixels: ['5', 0], vae: ['1', 2] } },
    7: { class_type: 'ControlNetLoader', inputs: { control_net_name: MODELS.controlnet } },
    8: { class_type: 'SetUnionControlNetType', inputs: { control_net: ['7', 0], type: 'tile' } },
    9: { class_type: 'ControlNetApplyAdvanced', inputs: { positive: ['2', 0], negative: ['3', 0], control_net: ['8', 0], image: ['5', 0], strength: TILE, start_percent: 0, end_percent: 0.9, vae: ['1', 2] } },
    10: { class_type: 'KSampler', inputs: { model: ['1', 0], seed, steps: 30, cfg: 5, sampler_name: 'dpmpp_2m', scheduler: 'karras', positive: ['9', 0], negative: ['9', 1], latent_image: ['6', 0], denoise } },
    11: { class_type: 'VAEDecodeTiled', inputs: { samples: ['10', 0], vae: ['1', 2], tile_size: 512, overlap: 64, temporal_size: 64, temporal_overlap: 8 } },
    12: { class_type: 'SaveImage', inputs: { images: ['11', 0], filename_prefix: prefix } },
  };
  if (styleImg) { // IP-Adapter: 노드 이름·입력은 ComfyUI_IPAdapter_plus IPAdapterPlus.py(IPAdapterUnifiedLoader, IPAdapterAdvanced)에서 확인
    g[13] = { class_type: 'IPAdapterUnifiedLoader', inputs: { model: ['1', 0], preset: 'PLUS (high strength)' } };
    g[14] = { class_type: 'LoadImage', inputs: { image: styleImg } };
    g[15] = { class_type: 'IPAdapterAdvanced', inputs: { model: ['13', 0], ipadapter: ['13', 1], image: ['14', 0], weight: IPW, weight_type: 'style transfer', combine_embeds: 'concat', start_at: 0, end_at: 1, embeds_scaling: 'V only' } };
    g[10].inputs.model = ['15', 0];
  }
  return g;
}

try { await j('/system_stats'); } catch { console.log(`✗ ComfyUI(${URL0})에 연결되지 않습니다. 바탕화면 'CanAG ComfyUI 켜기'로 켠 뒤 다시 실행해 주세요.`); process.exit(1); }
if (!fs.existsSync(IN)) { console.log(`✗ 입력 그림이 없습니다: ${IN}`); process.exit(1); }
const fd = new FormData(); fd.append('image', new Blob([fs.readFileSync(IN)], { type: 'image/png' }), 'canag-refine-' + path.basename(IN)); fd.append('overwrite', 'true');
const up = (await j('/upload/image', { method: 'POST', body: fd })).name;
let upStyle = '';
if (STYLE) { const sp = path.resolve(ROOT, STYLE); if (!fs.existsSync(sp)) { console.log(`✗ 참고 그림이 없습니다: ${sp}`); process.exit(1); }
  const f2 = new FormData(); f2.append('image', new Blob([fs.readFileSync(sp)], { type: 'image/jpeg' }), 'canag-style-' + path.basename(sp)); f2.append('overwrite', 'true');
  upStyle = (await j('/upload/image', { method: 'POST', body: f2 })).name; console.log(`참고 그림(IP-Adapter ${IPW}): ${sp}`); }
const base = path.basename(IN, path.extname(IN));
console.log(`입력: ${IN}\n세기 ${DEN.join(', ')} × 시드 ${SEEDS.join(', ')} (장당 약 30~60초, 처음엔 모델 불러오느라 더 걸림)`);
for (const d of DEN) for (const s of SEEDS) {
  const name = `${base}${TAG ? '-' + TAG : ''}-d${Math.round(d * 100)}-s${s}`;
  const { prompt_id } = await j('/prompt', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt: graph(up, d, s, 'canag-refine/' + name, upStyle), client_id: 'canag' }) });
  const t0 = Date.now();
  for (;;) {
    await new Promise((r) => setTimeout(r, 1500));
    const it = (await j('/history/' + prompt_id))[prompt_id];
    if (it?.status?.status_str === 'error') { console.log(`✗ ${name}: ${JSON.stringify(it.status.messages).slice(0, 400)}`); break; }
    const im = it && Object.values(it.outputs || {}).flatMap((o) => o.images || [])[0];
    if (im) {
      const r = await fetch(`${URL0}/view?filename=${encodeURIComponent(im.filename)}&subfolder=${encodeURIComponent(im.subfolder)}&type=${im.type}`);
      fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(await r.arrayBuffer()));
      console.log(`✓ ${name}.png (${Math.round((Date.now() - t0) / 1000)}초)`); break;
    }
    if ((Date.now() - t0) / 1000 > 60 * 60) { console.log(`✗ ${name}: 60분 넘게 끝나지 않음 — 그래도 ComfyUI가 끝까지 그리면 D:\\ComfyUI\\...\\output\\canag-refine 에 저장됩니다`); break; }
  }
}
console.log(`끝. 결과 폴더: ${OUT}`);
