"""그림 처리 (AI 0): 사진·생성 그림을 시안 팔레트에 녹이는 도구.

캔바 분석(기본기 점검표 image-in-palette): 캔바는 그림까지 팔레트 색으로 맞춰 화면이 하나로 보인다.
여기서는 그 효과들을 계산으로 만든다.

  python scripts/images/treat.py 입력.png 출력.png [옵션…]   (옵션은 적은 순서대로 적용)
    --crop 1080x1620[@x,y]   비율에 맞춰 자르고 크기 맞춤. @x,y 는 초점(0~1, 기본 0.5,0.5)
    --cutout [허용치]        가장자리와 이어진 단색 배경(흰 배경 등)을 지워 투명 PNG로 (기본 허용치 28). 계산만, 빠름
    --ai-cutout [모델]       배경 지우기 모델(rembg, 기본 u2net)로 누끼. 그라데이션·사진 배경도 됨. 내 컴퓨터에서 돌아감(사용량 0)
    --duotone 어두운색,밝은색   흑백으로 바꾼 뒤 두 색으로 칠함 (예: "#1c1b22,#f2703f")
    --tint 색,세기             색을 덮음 (세기 0~1, 예: "#d9481f,0.35")
    --mono                    흑백
    --contrast 값             대비 (1 = 그대로, 1.3 = 강하게)
    --halftone 칸,색[,바탕]    망점(점 크기로 밝기 표현). 예: "14,#1c1b22,#f5f1e8"
    --grain 세기               필름 결 (0.05~0.15)
    --posterize 단계           색 단계 줄이기 (3~6)
    --vignette 세기            가장자리 어둡게 (0~1)
    --shadow                  (누끼 뒤) 아래 그림자
투명한 부분이 있으면 PNG로 저장한다. 사진 출처 표기는 원래 사진의 것을 그대로 따른다(처리해도 출처 의무는 남음).
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps


def hexrgb(h):
    h = h.strip().lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def crop(im, spec):
    size, _, focus = spec.partition('@')
    W, H = map(int, size.split('x'))
    fx, fy = (map(float, focus.split(',')) if focus else (0.5, 0.5))
    w, h = im.size
    s = max(W / w, H / h)
    im = im.resize((max(W, round(w * s)), max(H, round(h * s))), Image.LANCZOS)
    w, h = im.size
    x = min(max(0, round(fx * w - W / 2)), w - W)
    y = min(max(0, round(fy * h - H / 2)), h - H)
    return im.crop((x, y, x + W, y + H))


def cutout(im, tol=28.0):
    """가장자리에서 시작해 배경색과 비슷한 픽셀을 따라 지운다(넘침 채우기). 흰·단색 배경용."""
    rgb = np.asarray(im.convert('RGB')).astype(np.int16)
    h, w, _ = rgb.shape
    border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
    bg = np.median(border, axis=0)
    dist = np.sqrt(((rgb - bg) ** 2).sum(axis=2))
    near = dist < tol
    # 가장자리와 이어진 부분만 (가운데 흰 크림 같은 것은 남김) — 연결 성분 번호 매기기
    import cv2
    n, lab = cv2.connectedComponents(near.astype(np.uint8), connectivity=4)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    mask = np.isin(lab, list(edge)) & near
    alpha = Image.fromarray(np.where(mask, 0, 255).astype(np.uint8))
    alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))  # 가장자리 부드럽게
    out = im.convert('RGBA')
    out.putalpha(alpha)
    bbox = alpha.getbbox()
    return out.crop(bbox) if bbox else out


def ai_cutout(im, model='u2net'):
    from rembg import remove, new_session  # pip install "rembg[cpu]" — MIT. u2net 가중치는 U-2-Net(Apache-2.0)
    out = remove(im.convert('RGB'), session=new_session(model or 'u2net'))
    bbox = out.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    return out.crop(bbox) if bbox else out


def split_alpha(im):
    if im.mode == 'RGBA':
        return im.convert('RGB'), im.getchannel('A')
    return im.convert('RGB'), None


def join_alpha(rgb, a):
    if a is None:
        return rgb
    rgb = rgb.convert('RGBA')
    rgb.putalpha(a)
    return rgb


def duotone(im, spec):
    dark, light = [hexrgb(c) for c in spec.split(',')]
    rgb, a = split_alpha(im)
    g = ImageOps.autocontrast(rgb.convert('L'), cutoff=1)
    return join_alpha(ImageOps.colorize(g, dark, light), a)


def tint(im, spec):
    c, k = spec.split(',')
    rgb, a = split_alpha(im)
    layer = Image.new('RGB', rgb.size, hexrgb(c))
    return join_alpha(Image.blend(rgb, layer, float(k)), a)


def mono(im):
    rgb, a = split_alpha(im)
    return join_alpha(rgb.convert('L').convert('RGB'), a)


def contrast(im, k):
    rgb, a = split_alpha(im)
    x = np.asarray(rgb).astype(np.float32)
    m = x.mean()
    x = np.clip((x - m) * float(k) + m, 0, 255).astype(np.uint8)
    return join_alpha(Image.fromarray(x), a)


def halftone(im, spec):
    parts = spec.split(',')
    cell = int(parts[0]); ink = hexrgb(parts[1]); paper = hexrgb(parts[2]) if len(parts) > 2 else (245, 241, 232)
    rgb, a = split_alpha(im)
    g = np.asarray(ImageOps.autocontrast(rgb.convert('L'), cutoff=2)).astype(np.float32) / 255
    W, H = rgb.size
    S = 3  # 매끈하게 3배로 그려서 줄임
    out = Image.new('RGB', (W * S, H * S), paper)
    d = ImageDraw.Draw(out)
    for y in range(0, H, cell):
        off = (cell // 2) if (y // cell) % 2 else 0  # 엇갈린 줄
        for x in range(-off, W, cell):
            cx, cy = min(max(x + cell // 2, 0), W - 1), min(y + cell // 2, H - 1)
            v = g[max(0, cy - cell // 2):cy + cell // 2, max(0, cx - cell // 2):cx + cell // 2].mean()
            r = (1 - v) * cell * 0.72
            if r > 0.3:
                d.ellipse(((x + cell / 2 - r) * S, (y + cell / 2 - r) * S, (x + cell / 2 + r) * S, (y + cell / 2 + r) * S), fill=ink)
    return join_alpha(out.resize((W, H), Image.LANCZOS), a)


def grain(im, k):
    rgb, a = split_alpha(im)
    x = np.asarray(rgb).astype(np.int16)
    rng = np.random.default_rng(7)
    n = rng.normal(0, 255 * float(k), x.shape[:2])[..., None]
    x = np.clip(x + n, 0, 255).astype(np.uint8)
    return join_alpha(Image.fromarray(x), a)


def posterize(im, n):
    rgb, a = split_alpha(im)
    n = int(n)
    x = np.asarray(rgb).astype(np.float32) / 255
    x = (np.round(x * (n - 1)) / (n - 1) * 255).astype(np.uint8)
    return join_alpha(Image.fromarray(x), a)


def vignette(im, k):
    rgb, a = split_alpha(im)
    W, H = rgb.size
    yy, xx = np.mgrid[0:H, 0:W]
    r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) / 1.414
    f = 1 - float(k) * np.clip(r, 0, 1) ** 2
    x = (np.asarray(rgb).astype(np.float32) * f[..., None]).astype(np.uint8)
    return join_alpha(Image.fromarray(x), a)


def shadow(im):
    if im.mode != 'RGBA':
        return im
    W, H = im.size
    pad = int(H * 0.12)
    out = Image.new('RGBA', (W, H + pad), (0, 0, 0, 0))
    sh = Image.new('L', (W, pad), 0)
    ImageDraw.Draw(sh).ellipse((W * 0.12, pad * 0.15, W * 0.88, pad * 0.85), fill=110)
    sh = sh.filter(ImageFilter.GaussianBlur(pad * 0.18))
    out.paste((0, 0, 0, 255), (0, H - int(pad * 0.55)), sh)
    out.alpha_composite(im, (0, 0))
    return out


def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 1
    src, dst, ops = argv[0], argv[1], argv[2:]
    im = Image.open(src)
    im = im.convert('RGBA') if im.mode in ('RGBA', 'LA', 'P') and 'transparency' in im.info or im.mode == 'RGBA' else im.convert('RGB')
    i = 0
    while i < len(ops):
        op = ops[i].lstrip('-')
        val = ops[i + 1] if i + 1 < len(ops) and not ops[i + 1].startswith('--') else None
        i += 2 if val is not None else 1
        if op == 'crop': im = crop(im, val)
        elif op == 'cutout': im = cutout(im, float(val) if val else 28.0)
        elif op == 'ai-cutout': im = ai_cutout(im, val)
        elif op == 'duotone': im = duotone(im, val)
        elif op == 'tint': im = tint(im, val)
        elif op == 'mono': im = mono(im)
        elif op == 'contrast': im = contrast(im, val)
        elif op == 'halftone': im = halftone(im, val)
        elif op == 'grain': im = grain(im, val or 0.08)
        elif op == 'posterize': im = posterize(im, val or 4)
        elif op == 'vignette': im = vignette(im, val or 0.5)
        elif op == 'shadow': im = shadow(im)
        else:
            print('모르는 옵션:', op); return 1
    if im.mode == 'RGBA' and not dst.lower().endswith('.png'):
        dst = dst.rsplit('.', 1)[0] + '.png'
    if dst.lower().endswith(('.jpg', '.jpeg')):
        im.convert('RGB').save(dst, quality=90)
    else:
        im.save(dst)
    print(dst, im.size, im.mode)
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
