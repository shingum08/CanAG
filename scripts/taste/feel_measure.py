"""'멋있다 / 별로다' 느낌을 숫자로 재 보기(12/21, AI 0). 대표님이 좋아한 묶음과 별로라고 한 묶음을 같은 자로 잰다.
  python3 scripts/taste/feel_measure.py   → workspace/taste/feel.json + 화면에 묶음별 중앙값
재는 것(512px로 줄여서, Lab 밝기 L 0~100):
  dark      아주 어두운 곳(L<20) 넓이        bright   아주 밝은 곳(L>85) 넓이
  range     밝기 폭(L 95% − 5%)               hues     색 있는 곳(채도 0.25+)에서 5% 넘는 색상 무리 수(12칸)
  main      가장 큰 색상 무리가 차지하는 몫     accent   채도 0.5+ · 명도 0.6+ 인 '빛나는 색' 넓이
  glow      빛나는 색 주변 12px 안이 부드럽게 번지는 정도(밝은 곳 둘레에서 중간 밝기 화소 몫)
  edges     윤곽선 밀도(Canny)                 focus    가운데 50% 상자의 윤곽선 밀도 / 바깥 둘레의 윤곽선 밀도
  flat      같은 색으로 평평한 넓은 면 몫(8px 블록 안 표준편차 < 2)
  sym       좌우 대칭 정도(1 − 좌우 뒤집은 그림과의 평균 차이/64, 1에 가까울수록 대칭)
  diag      윤곽선 방향 중 사선(20~70°) 몫 — 기세 · 움직임
"""
import os, glob, json
import cv2, numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
W = os.path.join(ROOT, 'workspace')

def measure(p):
    im = cv2.imread(p)
    if im is None: return None
    h, w = im.shape[:2]; s = 512 / max(h, w); im = cv2.resize(im, (int(w * s), int(h * s)), interpolation=cv2.INTER_AREA)
    lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB); L = lab[..., 0].astype(np.float32) * 100 / 255
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); H, S, V = hsv[..., 0].astype(int), hsv[..., 1] / 255, hsv[..., 2] / 255
    chrom = S > .25
    hb = np.bincount((H[chrom] * 12 // 180).ravel(), minlength=12) if chrom.any() else np.zeros(12)
    share = hb / max(hb.sum(), 1)
    acc = (S > .5) & (V > .6)
    ring = cv2.dilate(acc.astype(np.uint8), np.ones((25, 25), np.uint8)).astype(bool) & ~acc
    glow = float(((L > 25) & (L < 75))[ring].mean()) if ring.any() else 0.0
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY); e = cv2.Canny(g, 60, 160) > 0
    hh, ww = e.shape; cy0, cy1, cx0, cx1 = hh // 4, 3 * hh // 4, ww // 4, 3 * ww // 4
    inner = e[cy0:cy1, cx0:cx1].mean(); outer_mask = np.ones_like(e); outer_mask[cy0:cy1, cx0:cx1] = 0
    outer = e[outer_mask.astype(bool)].mean()
    bl = g[: hh // 8 * 8, : ww // 8 * 8].reshape(hh // 8, 8, ww // 8, 8).std(axis=(1, 3))
    gx = cv2.Sobel(g, cv2.CV_32F, 1, 0, ksize=3); gy = cv2.Sobel(g, cv2.CV_32F, 0, 1, ksize=3)
    mag = np.hypot(gx, gy); ang = (np.degrees(np.arctan2(gy, gx)) % 180)
    strong = mag > np.percentile(mag, 90); a = ang[strong]; a = np.minimum(a, 180 - a)
    diag = float(((a > 20) & (a < 70)).mean())
    sym = float(1 - np.abs(g.astype(np.float32) - g[:, ::-1].astype(np.float32)).mean() / 64)
    return dict(sym=sym, diag=diag, dark=float((L < 20).mean()), bright=float((L > 85).mean()), range=float(np.percentile(L, 95) - np.percentile(L, 5)),
                hues=int((share > .05).sum()), main=float(share.max()), accent=float(acc.mean()), glow=glow,
                edges=float(e.mean()), focus=float(inner / max(outer, 1e-4)), flat=float((bl < 2).mean()))

likes = {}
for l in open(os.path.join(ROOT, 'data/engine/likes.jsonl')):
    d = json.loads(l); likes[d['id']] = d['grade']
SETS = {
    '좋음 · 캔바 카라스 엠블럼': sorted(glob.glob(os.path.join(W, 'karas/KARAS_엠블럼_시안/*.png'))),
    '좋음 · SDXL 젬마 적 21': sorted(glob.glob(os.path.join(W, 'taste/sdxl/*_[ABC].jpg'))),
    '좋음 · 엔진 바로 사용': [os.path.join(W, 'engine', i.split('__')[0], i.split('__')[1] + '.png') for i, g in likes.items() if g == '바로 사용'],
    '별로 · 내 벡터 엠블럼(구리다)': sorted(glob.glob(os.path.join(W, 'taste/mine/*.png'))),
    '별로 · 엔진 별로': [os.path.join(W, 'engine', i.split('__')[0], i.split('__')[1] + '.png') for i, g in likes.items() if g == '별로'],
}
K = ['sym', 'diag', 'dark', 'bright', 'range', 'hues', 'main', 'accent', 'glow', 'edges', 'focus', 'flat']
out = {}
for name, files in SETS.items():
    ms = [m for f in files if os.path.exists(f) and (m := measure(f))]
    out[name] = {'n': len(ms), **{k: round(float(np.median([m[k] for m in ms])), 3) for k in K}} if ms else {'n': 0}
os.makedirs(os.path.join(W, 'taste'), exist_ok=True)
json.dump(out, open(os.path.join(W, 'taste/feel.json'), 'w'), ensure_ascii=False, indent=1)
print('묶음'.ljust(22), *[k.rjust(7) for k in ['n'] + K])
for name, r in out.items(): print(name[:22].ljust(22), *[str(r.get(k, '')).rjust(7) for k in ['n'] + K])
