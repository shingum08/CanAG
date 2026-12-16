// 손으로 그린 제목 글자(12/16): 우리 마스크(철자·배치) + SDXL(글자 모양·손맛·입체). 돈 드는 API 없음, 학교 PC 그래픽카드로만.
// 준비: 안내 그림은 클라우드에서 만들어 workspace/comfy/letters/ 에 넣어 둠(python3 tools/comfy/lettermasks.py).
// 실행(학교 PC, ComfyUI 켠 뒤):
//   node tools/comfy/letters.mjs --test              GROUND 하나를 세 가지 조합 × 시드 2 (6장, 첫 시험)
//   node tools/comfy/letters.mjs --test2             2차: 우리 렌더(<id>-render.png) img2img 덧그리기 + 굵은 안내 그림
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
const TEST = process.argv.includes('--test') || process.argv.includes('--test2'); const TKEY = process.argv.includes('--test2') ? '2' : '';
const only = arg('only', TEST ? 'ground' : '').split(',').filter(Boolean);
const GUIDE = path.join(ROOT, 'workspace/comfy/letters'); const OUT = path.join(ROOT, 'workspace/comfy/out/letters'); fs.mkdirSync(OUT, { recursive: true });
const j = async (p, o) => { const r = await fetch(URL0 + p, o); if (!r.ok) throw new Error(`${p} ${r.status} ${(await r.text()).slice(0, 400)}`); return r.json(); };
const CANNY = 'canny/lineart/anime_lineart/mlsd';
// 기본 조합: 영문은 느슨하게(손맛), 한글은 철자가 깨지지 않게 조금 더 세게(12/14 한글 8장 모두 읽힘: 0.9)
const plan = (w) => (TEST && C.tests[w.id + TKEY]) || [w.ko ? { type: 'depth', strength: 0.85, end: 0.8 } : { type: 'depth', strength: 0.7, end: 0.7 }];

function graph(w, cn, c, seed, prefix) {
  const [W, H] = C.size; const prompt = C.prompt.replace('{word}', w.word).replace('{fill}', w.fill).replace('{side}', w.side);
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

try { await j('/system_stats'); } catch { console.log(`✗ ComfyUI(${URL0})에 연결되지 않습니다. 바탕화면 'CanAG ComfyUI 켜기'로 켠 뒤 다시 실행해 주세요.`); process.exit(1); }
const words = C.words.filter((w) => !only.length || only.includes(w.id));
const total = words.reduce((n, w) => n + plan(w).length * SEEDS.length, 0); let k = 0; const T0 = Date.now();
console.log(`제목 글자 ${total}장 (장당 약 30~60초)`);
for (const w of words) for (const c of plan(w)) {
  const kind = c.mode === 'img2img' ? 'render' : c.type === 'depth' ? 'depth' : 'canny'; const gp = path.join(GUIDE, `${w.id}-${kind}.png`);
  if (!fs.existsSync(gp)) { console.log(`✗ 안내 그림이 없습니다: ${gp}`); continue; }
  const fd = new FormData(); fd.append('image', new Blob([fs.readFileSync(gp)]), `canag-letter-${w.id}-${kind}.png`); fd.append('overwrite', 'true');
  const up = (await j('/upload/image', { method: 'POST', body: fd })).name;
  for (const s of SEEDS) {
    const name = `${w.id}${TKEY ? '-t' + TKEY : ''}-${kind}${String(c.mode === 'img2img' ? c.denoise : c.strength).replace('.', '')}-s${s}`; k++;
    const { prompt_id } = await j('/prompt', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt: graph(w, up, c, s, 'canag-letters/' + name), client_id: 'canag' }) });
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
