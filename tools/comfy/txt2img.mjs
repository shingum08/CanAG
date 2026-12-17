// 글로 인물·장면을 그린다(SDXL). 따라 그리기 공부에서는 원본 핀을 IP-Adapter 참고로 넣어 구도·분위기를 빌릴 수 있다(--ref, 학습용만).
// 실행(학교 PC, ComfyUI 켠 뒤):
//   node tools/comfy/txt2img.mjs --tag pin2 --seeds 1,2,3,4 [--ref 참고.jpg --ipw 0.6 --iptype composition] [--cn 윤곽선.png --cnw 0.7 --cnend 0.85]
//   프롬프트는 data/comfy/prompts.json 의 tag 항목(prompt, negative, w, h)
//   12/17: --flux 면 FLUX.1 schnell(4단계, 사진 재료용), --tag 는 쉼표로 여러 개: node tools/comfy/txt2img.mjs --flux --tag m-portrait,m-sky --seeds 1,2,3
// 결과: workspace/comfy/out/gen/<tag>[-ref]-s<시드>.png
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MODELS } from './workflow.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
let URL0 = process.env.COMFY_URL || 'http://127.0.0.1:8188';
if (!process.env.COMFY_URL) for (const u of ['http://127.0.0.1:8188', 'http://127.0.0.1:8000']) { try { const r = await fetch(u + '/system_stats', { signal: AbortSignal.timeout(2000) }); if (r.ok) { URL0 = u; break; } } catch {} }
const arg = (k, d) => (process.argv.includes('--' + k) ? process.argv[process.argv.indexOf('--' + k) + 1] : d);
const TAGS = arg('tag', 'pin2').split(','); const ALL = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/comfy/prompts.json'), 'utf8'));
for (const t of TAGS) if (!ALL[t]) { console.log(`✗ data/comfy/prompts.json 에 "${t}" 가 없습니다`); process.exit(1); }
let TAG = TAGS[0], P = ALL[TAG]; const FLUX = process.argv.includes('--flux');
const SEEDS = arg('seeds', '1,2,3,4').split(',').map(Number);
const CN = arg('cn', ''); const CNT = arg('cntype', 'canny/lineart/anime_lineart/mlsd'); const CNW = Number(arg('cnw', '0.7')); const CNE = Number(arg('cnend', '0.85'));
const REF = arg('ref', ''); const IPW = Number(arg('ipw', '0.6')); const IPT = arg('iptype', 'composition');
const OUT = path.join(ROOT, 'workspace/comfy/out/gen'); fs.mkdirSync(OUT, { recursive: true });
const j = async (p, o) => { const r = await fetch(URL0 + p, o); if (!r.ok) throw new Error(`${p} ${r.status} ${(await r.text()).slice(0, 400)}`); return r.json(); };

function graph(seed, prefix, refImg, cnImg) {
  if (FLUX) return { // FLUX.1 schnell: 4단계, cfg 1, 부정어 없음(letters.mjs와 같은 노드)
    1: { class_type: 'CheckpointLoaderSimple', inputs: { ckpt_name: 'flux1-schnell-fp8.safetensors' } },
    2: { class_type: 'CLIPTextEncode', inputs: { text: P.prompt, clip: ['1', 1] } },
    3: { class_type: 'ConditioningZeroOut', inputs: { conditioning: ['2', 0] } },
    4: { class_type: 'EmptySD3LatentImage', inputs: { width: P.w || 832, height: P.h || 1216, batch_size: 1 } },
    5: { class_type: 'KSampler', inputs: { model: ['1', 0], seed, steps: 4, cfg: 1, sampler_name: 'euler', scheduler: 'simple', positive: ['2', 0], negative: ['3', 0], latent_image: ['4', 0], denoise: 1 } },
    6: { class_type: 'VAEDecode', inputs: { samples: ['5', 0], vae: ['1', 2] } },
    7: { class_type: 'SaveImage', inputs: { images: ['6', 0], filename_prefix: prefix } },
  };
  const g = {
    1: { class_type: 'CheckpointLoaderSimple', inputs: { ckpt_name: MODELS.ckpt } },
    2: { class_type: 'CLIPTextEncode', inputs: { text: P.prompt, clip: ['1', 1] } },
    3: { class_type: 'CLIPTextEncode', inputs: { text: P.negative, clip: ['1', 1] } },
    4: { class_type: 'EmptyLatentImage', inputs: { width: P.w || 832, height: P.h || 1216, batch_size: 1 } },
    5: { class_type: 'KSampler', inputs: { model: ['1', 0], seed, steps: P.steps || 32, cfg: P.cfg || 6, sampler_name: 'dpmpp_2m', scheduler: 'karras', positive: ['2', 0], negative: ['3', 0], latent_image: ['4', 0], denoise: 1 } },
    6: { class_type: 'VAEDecodeTiled', inputs: { samples: ['5', 0], vae: ['1', 2], tile_size: 512, overlap: 64, temporal_size: 64, temporal_overlap: 8 } }, // 12/15: 통째로 풀면 메모리 부족으로 10분+ 멈춤 → 조각으로
    7: { class_type: 'SaveImage', inputs: { images: ['6', 0], filename_prefix: prefix } },
  };
  if (cnImg) { // ControlNet union(xinsir): 윤곽선·깊이로 구도를 붙잡음 — 노드 입력은 ComfyUI nodes.py·nodes_controlnet.py에서 확인
    g[11] = { class_type: 'ControlNetLoader', inputs: { control_net_name: MODELS.controlnet } };
    g[12] = { class_type: 'SetUnionControlNetType', inputs: { control_net: ['11', 0], type: CNT } };
    g[13] = { class_type: 'LoadImage', inputs: { image: cnImg } };
    g[14] = { class_type: 'ControlNetApplyAdvanced', inputs: { positive: ['2', 0], negative: ['3', 0], control_net: ['12', 0], image: ['13', 0], strength: CNW, start_percent: 0, end_percent: CNE, vae: ['1', 2] } };
    g[5].inputs.positive = ['14', 0]; g[5].inputs.negative = ['14', 1];
  }
  if (refImg) { // IP-Adapter(PLUS) — 노드 입력은 ComfyUI_IPAdapter_plus IPAdapterPlus.py 에서 확인
    g[8] = { class_type: 'IPAdapterUnifiedLoader', inputs: { model: ['1', 0], preset: 'PLUS (high strength)' } };
    g[9] = { class_type: 'LoadImage', inputs: { image: refImg } };
    g[10] = { class_type: 'IPAdapterAdvanced', inputs: { model: ['8', 0], ipadapter: ['8', 1], image: ['9', 0], weight: IPW, weight_type: IPT, combine_embeds: 'concat', start_at: 0, end_at: 1, embeds_scaling: 'V only' } };
    g[5].inputs.model = ['10', 0];
  }
  return g;
}

try { await j('/system_stats'); } catch { console.log(`✗ ComfyUI(${URL0})에 연결되지 않습니다. 바탕화면 'CanAG ComfyUI 켜기'로 켠 뒤 다시 실행해 주세요.`); process.exit(1); }
let up = '', upCn = '';
if (CN) { const cp = path.resolve(ROOT, CN); if (!fs.existsSync(cp)) { console.log(`✗ 구도 그림이 없습니다: ${cp}`); process.exit(1); }
  const fd = new FormData(); fd.append('image', new Blob([fs.readFileSync(cp)]), 'canag-cn-' + path.basename(cp)); fd.append('overwrite', 'true');
  upCn = (await j('/upload/image', { method: 'POST', body: fd })).name; console.log(`구도(ControlNet ${CNT} ${CNW}): ${cp}`); }
if (REF) { const rp = path.resolve(ROOT, REF); if (!fs.existsSync(rp)) { console.log(`✗ 참고 그림이 없습니다: ${rp}`); process.exit(1); }
  const fd = new FormData(); fd.append('image', new Blob([fs.readFileSync(rp)]), 'canag-ref-' + path.basename(rp)); fd.append('overwrite', 'true');
  up = (await j('/upload/image', { method: 'POST', body: fd })).name; console.log(`참고 그림(IP-Adapter ${IPT} ${IPW}): ${rp}`); }
for (const tg of TAGS) { TAG = tg; P = ALL[tg];
console.log(`${TAG}: 시드 ${SEEDS.join(', ')} (${FLUX ? 'FLUX 장당 약 6~15초' : '장당 약 30~60초'}, 처음엔 모델 불러오느라 더 걸림)`);
for (const s of SEEDS) {
  const name = `${TAG}${CN ? '-cn' : ''}${REF ? '-ref' : ''}-s${s}`;
  const { prompt_id } = await j('/prompt', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt: graph(s, 'canag-gen/' + name, up, upCn), client_id: 'canag' }) });
  const t0 = Date.now();
  for (;;) {
    await new Promise((r) => setTimeout(r, 1500));
    const it = (await j('/history/' + prompt_id))[prompt_id];
    if (it?.status?.status_str === 'error') { console.log(`✗ ${name}: ${JSON.stringify(it.status.messages).slice(0, 400)}`); break; }
    const im = it && Object.values(it.outputs || {}).flatMap((o) => o.images || [])[0];
    if (im) { const r = await fetch(`${URL0}/view?filename=${encodeURIComponent(im.filename)}&subfolder=${encodeURIComponent(im.subfolder)}&type=${im.type}`);
      fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(await r.arrayBuffer())); console.log(`✓ ${name}.png (${Math.round((Date.now() - t0) / 1000)}초)`); break; }
    if ((Date.now() - t0) / 1000 > 60 * 60) { console.log(`✗ ${name}: 60분 넘게 끝나지 않음 — ComfyUI가 끝까지 그리면 output\\canag-gen 에 저장됩니다`); break; }
  }
}
}
console.log(`끝. 결과 폴더: ${OUT}`);
