"""글자 템플릿 공통 도구 모음(12/17 오후, 100개 채우기용). 다른 파일의 도구를 한곳에서 불러 쓰고, 새 도구 몇 개를 더한다."""
import os, sys, math
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(__file__))
from collage import text_mask, paint, poly, hexc, W, H, star4, distress, noise, halftone, OUT, FD
from fonts12 import tm, rrect, save, sparkle, bbox, grad_fill
from fonts17 import T, fit, stripes, shadow, ff
from photo1217 import photo, cover, place, outline, grain, dots, duotone, bw, subject, torn_rect, lum

def canvas(c): return np.zeros((H, W, 3), np.float32) + hexc(c)
def multiply(cv, m, color):
    """리소 인쇄처럼 겹치면 어두워지는 칠(곱하기)."""
    c = hexc(color) / 255; cv[:] = cv * (1 - m[..., None] * (1 - c))
def ring(m_r, cx, cy, r, w):
    m = np.zeros((H, W), np.float32); cv2.circle(m, (int(cx), int(cy)), int(r), 1, int(w), cv2.LINE_AA); return m
def disc(cx, cy, r):
    m = np.zeros((H, W), np.float32); cv2.circle(m, (int(cx), int(cy)), int(r), 1, -1, cv2.LINE_AA); return m
def rect(x0, y0, x1, y1):
    m = np.zeros((H, W), np.float32); m[int(y0):int(y1), int(x0):int(x1)] = 1; return m
def stroke(m, w=4):
    """글자 테두리만(속 빈 글자)."""
    b = (m > .5).astype(np.float32); return np.clip(cv2.dilate(b, np.ones((w, w), np.uint8)) - cv2.erode(b, np.ones((w, w), np.uint8)), 0, 1)
def circle_text(text, cx, cy, r, size, font, start=-90, spread=None, inward=False):
    """원을 따라 도는 글자 마스크. spread=None이면 한 바퀴에 고르게."""
    f = ImageFont.truetype(ff(font), size); m = np.zeros((H, W), np.float32)
    ws = [f.getlength(c) for c in text]; tot = sum(ws); total_ang = spread if spread else 360 * tot / (tot + 1e-6)
    a = start - (total_ang / 2 if spread else 0)
    for c, w in zip(text, ws):
        da = w / (2 * math.pi * r) * 360 if not spread else total_ang * w / tot; mid = a + da / 2
        g = Image.new('L', (size * 2, size * 2), 0); ImageDraw.Draw(g).text((size, size), c, font=f, fill=255, anchor='mm')
        g = g.rotate(-(mid + 90) + (180 if inward else 0), Image.BICUBIC)
        x, y = cx + r * math.cos(math.radians(mid)), cy + r * math.sin(math.radians(mid)); arr = np.asarray(g).astype(np.float32) / 255
        x0, y0 = int(x - size), int(y - size); xa, ya = max(0, x0), max(0, y0); xb, yb = min(W, x0 + 2 * size), min(H, y0 + 2 * size)
        if xa < xb and ya < yb: m[ya:yb, xa:xb] = np.maximum(m[ya:yb, xa:xb], arr[ya - y0:yb - y0, xa - x0:xb - x0])
        a += da
    return m
def path_text(text, pts_fn, size, font, t0=0.0):
    """곡선(매개변수 t∈[0,1] → (x, y)) 위를 따라가는 글자."""
    f = ImageFont.truetype(ff(font), size); m = np.zeros((H, W), np.float32)
    L = 0; P = [pts_fn(t) for t in np.linspace(0, 1, 400)]; seg = [math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) for i in range(399)]; cum = np.concatenate([[0], np.cumsum(seg)])
    d = t0 * cum[-1]
    for c in text:
        w = f.getlength(c); dm = d + w / 2
        if dm > cum[-1]: break
        i = int(np.searchsorted(cum, dm)) - 1; i = max(0, min(398, i)); (x, y), (x2, y2) = P[i], P[i + 1]; ang = math.degrees(math.atan2(y2 - y, x2 - x))
        g = Image.new('L', (size * 2, size * 2), 0); ImageDraw.Draw(g).text((size, size), c, font=f, fill=255, anchor='mm'); g = g.rotate(-ang, Image.BICUBIC)
        arr = np.asarray(g).astype(np.float32) / 255; x0, y0 = int(x - size), int(y - size); xa, ya = max(0, x0), max(0, y0); xb, yb = min(W, x0 + 2 * size), min(H, y0 + 2 * size)
        if xa < xb and ya < yb: m[ya:yb, xa:xb] = np.maximum(m[ya:yb, xa:xb], arr[ya - y0:yb - y0, xa - x0:xb - x0])
        d += w
    return m
def barcode(cv, x, y, w, h, color, seed=0):
    r = np.random.default_rng(seed); xx = x
    while xx < x + w:
        bw_ = int(r.choice([2, 3, 5, 7])); cv[y:y + h, xx:xx + bw_] = hexc(color); xx += bw_ + int(r.choice([2, 3, 4, 6]))
def para(cv, text, x, y, size, color, font, width, spacing=1.45, anchor='la'):
    """폭에 맞춰 줄바꿈한 문단(영문 낱말·한글 글자 단위)."""
    f = ImageFont.truetype(ff(font), size); lines, cur = [], ''
    for tok in (text.split(' ') if text.isascii() else list(text)):
        test = (cur + (' ' if text.isascii() and cur else '') + tok)
        if f.getlength(test) > width and cur: lines.append(cur); cur = tok
        else: cur = test
    lines.append(cur)
    for i, l in enumerate(lines): T(cv, l, x, int(y + i * size * spacing), size, color, font, anchor)
    return y + len(lines) * size * spacing
def F(t, en, ko): return en if t.isascii() else ko
