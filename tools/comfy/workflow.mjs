// ComfyUI API 형식 그래프: SDXL + xinsir ControlNet union(promax). 글자 모양(마스크)을 ControlNet이 잡고 프롬프트가 재질을 정한다.
// 노드 이름·입력은 ComfyUI 원본(nodes.py, comfy_extras/nodes_controlnet.py, 2026-12-13 커밋)에서 확인.
export const MODELS = {
  ckpt: process.env.COMFY_CKPT || 'sd_xl_base_1.0.safetensors',
  controlnet: process.env.COMFY_CN || 'xinsir-union-promax.safetensors',
};

export function workflow({ mask, prompt, negative, type = 'depth', seed = 1, w = 896, h = 1152, steps = 30, cfg = 6, strength = 0.9, end = 0.85, prefix = 'canag' }) {
  return {
    1: { class_type: 'CheckpointLoaderSimple', inputs: { ckpt_name: MODELS.ckpt } },
    2: { class_type: 'CLIPTextEncode', inputs: { text: prompt, clip: ['1', 1] } },
    3: { class_type: 'CLIPTextEncode', inputs: { text: negative, clip: ['1', 1] } },
    4: { class_type: 'ControlNetLoader', inputs: { control_net_name: MODELS.controlnet } },
    5: { class_type: 'SetUnionControlNetType', inputs: { control_net: ['4', 0], type } },
    6: { class_type: 'LoadImage', inputs: { image: mask } },
    7: { class_type: 'ControlNetApplyAdvanced', inputs: { positive: ['2', 0], negative: ['3', 0], control_net: ['5', 0], image: ['6', 0], strength, start_percent: 0, end_percent: end, vae: ['1', 2] } },
    8: { class_type: 'EmptyLatentImage', inputs: { width: w, height: h, batch_size: 1 } },
    9: { class_type: 'KSampler', inputs: { model: ['1', 0], seed, steps, cfg, sampler_name: 'dpmpp_2m', scheduler: 'karras', positive: ['7', 0], negative: ['7', 1], latent_image: ['8', 0], denoise: 1 } },
    10: { class_type: 'VAEDecode', inputs: { samples: ['9', 0], vae: ['1', 2] } },
    11: { class_type: 'SaveImage', inputs: { images: ['10', 0], filename_prefix: prefix } },
  };
}
