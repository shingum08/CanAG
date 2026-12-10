"""학교 PC 그림 생성 (FLUX.1 schnell, 대안 SDXL).

쓰는 법 (Windows, 저장소 폴더에서):
  python scripts/images/generate.py --check            # GPU·메모리 확인만
  python scripts/images/generate.py --set saltbread    # 한 묶음
  python scripts/images/generate.py                    # 전부
옵션: --model flux|sdxl  --seeds 3  --offload auto|model|sequential|none  --quant auto|nf4|none  --only <item id>

결과: workspace/images/<set>/<item>-s<seed>.png (git 제외)
기록: data/images/manifest.json (커밋함: 모델·라이선스·주문·시드·크기·걸린 시간)
주의: 아직 실제 GPU에서 돌려 보지 않은 첫 버전이다. 학교 PC에서 처음 돌릴 때 고쳐 쓴다.
"""
import argparse, json, os, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PROMPTS = ROOT / "data/images/prompts.json"
MANIFEST = ROOT / "data/images/manifest.json"
OUT = ROOT / "workspace/images"

MODELS = {
    "flux": {"repo": "black-forest-labs/FLUX.1-schnell", "license": "Apache-2.0",
             "license_url": "https://huggingface.co/black-forest-labs/FLUX.1-schnell"},
    "sdxl": {"repo": "stabilityai/stable-diffusion-xl-base-1.0", "license": "CreativeML Open RAIL++-M",
             "license_url": "https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0/blob/main/LICENSE.md"},
}


def gpu_info():
    try:
        import torch
    except ImportError:
        return {"torch": None}
    info = {"torch": torch.__version__, "cuda": torch.cuda.is_available()}
    if info["cuda"]:
        p = torch.cuda.get_device_properties(0)
        info.update(name=p.name, vram_gb=round(p.total_memory / 1024**3, 1))
    return info


def load(model, offload, quant="none"):
    import torch
    if model == "flux":
        from diffusers import FluxPipeline
        kw = {}
        if quant == "nf4":  # 12GB 카드·32GB RAM용: 큰 두 덩어리를 4비트로 줄여 싣는다(bitsandbytes 필요)
            from diffusers.quantizers import PipelineQuantizationConfig
            kw["quantization_config"] = PipelineQuantizationConfig(
                quant_backend="bitsandbytes_4bit",
                quant_kwargs={"load_in_4bit": True, "bnb_4bit_quant_type": "nf4",
                              "bnb_4bit_compute_dtype": torch.bfloat16},
                components_to_quantize=["transformer", "text_encoder_2"])
        pipe = FluxPipeline.from_pretrained(MODELS[model]["repo"], torch_dtype=torch.bfloat16, **kw)
    else:
        from diffusers import StableDiffusionXLPipeline
        pipe = StableDiffusionXLPipeline.from_pretrained(MODELS[model]["repo"], torch_dtype=torch.float16,
                                                         variant="fp16", use_safetensors=True)
    if offload == "auto":
        vram = gpu_info().get("vram_gb", 0)
        need = (16 if quant == "nf4" else 24) if model == "flux" else 10
        offload = "none" if vram >= need else ("model" if vram >= need * 0.6 else "sequential")
    if offload == "model":
        pipe.enable_model_cpu_offload()
    elif offload == "sequential":
        pipe.enable_sequential_cpu_offload()
    else:
        pipe.to("cuda")
    if hasattr(pipe, "vae") and hasattr(pipe.vae, "enable_tiling"):
        pipe.vae.enable_tiling()
    return pipe, offload


def run_one(pipe, model, prompt, w, h, seed):
    import torch
    g = torch.Generator("cpu").manual_seed(seed)
    if model == "flux":
        return pipe(prompt, width=w, height=h, guidance_scale=0.0, num_inference_steps=4,
                    max_sequence_length=256, generator=g).images[0]
    return pipe(prompt, width=w, height=h, num_inference_steps=30, guidance_scale=6.0,
                negative_prompt="text, letters, watermark, logo, blurry, deformed", generator=g).images[0]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--model", default="flux", choices=list(MODELS))
    ap.add_argument("--set")
    ap.add_argument("--only")
    ap.add_argument("--seeds", type=int, default=3)
    ap.add_argument("--offload", default="auto", choices=["auto", "model", "sequential", "none"])
    ap.add_argument("--quant", default="auto", choices=["auto", "nf4", "none"],
                    help="auto: FLUX이고 그래픽 메모리 24GB 미만이면 nf4(4비트)")
    a = ap.parse_args()

    info = gpu_info()
    print("GPU:", json.dumps(info, ensure_ascii=False))
    if a.check:
        return
    if not info.get("cuda"):
        sys.exit("CUDA GPU를 못 찾음. 운영자에게 알리고 멈춤(CPU 생성은 너무 느림).")

    spec = json.loads(PROMPTS.read_text(encoding="utf-8"))
    suffix = spec.get("common_suffix", "")
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8")) if MANIFEST.exists() else {"items": []}
    done = {(m["set"], m["item"], m["seed"], m["model"]) for m in manifest["items"]}

    quant = a.quant
    if quant == "auto":
        quant = "nf4" if a.model == "flux" and info.get("vram_gb", 0) < 24 else "none"
    pipe, offload = load(a.model, a.offload, quant)
    print("offload:", offload, "quant:", quant)
    for s in spec["sets"]:
        if a.set and s["id"] not in a.set.split(","):  # 여러 묶음은 쉼표로: --set hiphop2,saltbread2
            continue
        w, h = s["size"]
        if a.model == "sdxl":  # SDXL은 약 1메가픽셀이 맞음
            scale = (1024 * 1024 / (w * h)) ** 0.5
            w, h = int(w * scale) // 64 * 64, int(h * scale) // 64 * 64
        for it in s["items"]:
            if a.only and it["id"] != a.only:
                continue
            prompt = f'{it["prompt"]}, {suffix}' if suffix else it["prompt"]
            for seed in range(1, a.seeds + 1):
                if (s["id"], it["id"], seed, a.model) in done:
                    continue
                t = time.time()
                img = run_one(pipe, a.model, prompt, w, h, seed)
                sec = round(time.time() - t, 1)
                d = OUT / s["id"]
                d.mkdir(parents=True, exist_ok=True)
                f = d / f'{it["id"]}-{a.model}-s{seed}.png'
                img.save(f)
                manifest["items"].append({
                    "set": s["id"], "item": it["id"], "style": it.get("style"), "seed": seed, "model": a.model,
                    "repo": MODELS[a.model]["repo"], "license": MODELS[a.model]["license"],
                    "license_url": MODELS[a.model]["license_url"], "prompt": prompt,
                    "size": [w, h], "seconds": sec, "file": str(f.relative_to(ROOT)).replace("\\", "/"),
                    "gpu": info.get("name"), "offload": offload, "quant": quant,
                })
                MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding="utf-8")
                print(f"{f.name}  {sec}s")


if __name__ == "__main__":
    main()
