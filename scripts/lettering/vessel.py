"""T4 2판: 사물(그릇)을 채운 글자에 입체감 (12/16, 운영자 "그릇의 입체감도 중요").
납작한 글자판을 회전체(원통·풍선처럼 가로로 자른 면이 원인 사물) 곡면에 감싸 붙인다.
 - 곡면 따라 휘기: 화면 x → 각도 θ=asin((x-cx)/r(y)), 글자판 u=θ/θmax. 위에서 살짝 내려다봐 앞쪽이 아래로 처짐(tilt).
 - 명암: 곡면 법선 n=(sinθ, -r'(y), cosθ)으로 빛(왼쪽 위 앞) 확산 + 반짝임 + 가장자리 어둡게.
 - 테두리·뚜껑·그림자는 따로 그린다.
python3 scripts/lettering/vessel.py [can|balloon]  → workspace/lettering/t4v2-<이름>.png
"""
import os, sys, math
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
FD = os.path.join(ROOT, 'assets/fonts')
OUT = os.path.join(ROOT, 'workspace/lettering')
W, H = 1200, 1600


def hexc(h): h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32)


def fit_text(img, text, font, box, color, stretch=2.2):
    """글자 잉크 상자를 box(x,y,w,h)에 꽉 맞춰 그린다(가로·세로 따로, 너무 늘어나지 않게)."""
    x, y, w, h = box
    f = ImageFont.truetype(os.path.join(FD, font), 400)
    tmp = Image.new('L', (400 * (len(text) + 1), 600), 0)
    ImageDraw.Draw(tmp).text((20, 20), text, font=f, fill=255)
    bb = tmp.getbbox(); t = tmp.crop(bb)
    tw, th = t.size; sx, sy = w / tw, h / th
    if sx / sy > stretch: sx = sy * stretch
    if sy / sx > stretch: sy = sx * stretch
    nw, nh = max(1, int(tw * sx)), max(1, int(th * sy))
    t = t.resize((nw, nh), Image.LANCZOS)
    col = Image.new('RGB', (nw, nh), tuple(int(c) for c in color))
    img.paste(col, (int(x + (w - nw) / 2), int(y + (h - nh) / 2)), t)


def label(LW, LH, base, rows, letter, font, stripes=0, stripe_col=None, span=0.72):
    """글자판: 바탕색 위에 줄마다 꽉 맞춘 글자. rows=[(글자, 높이비율)]"""
    im = Image.new('RGB', (LW, LH), tuple(int(c) for c in base)); d = ImageDraw.Draw(im)
    if stripes:
        for k in range(stripes + 1):
            xx = int(k * LW / stripes); d.line([(xx, 0), (xx, LH)], fill=tuple(int(c) for c in stripe_col), width=6)
    tot = sum(r[1] for r in rows); y = 0
    for text, hr in rows:
        hh = LH * hr / tot
        if text: fit_text(im, text, font, (LW * (0.5 - span / 2), y + hh * 0.06, LW * span, hh * 0.88), letter)
        y += hh
    return np.asarray(im).astype(np.float32)


def wrap(canvas, cx, ytop, ybot, r, dr, lab, theta_max=1.25, tilt=0.16, light=(-0.55, -0.55, 0.63), amb=0.42, spec=0.55, shin=30):
    """회전체 곡면에 글자판을 감싸 그리고 마스크를 돌려준다. r(y), dr(y)는 세계 높이 y에서의 반지름과 기울기."""
    LH, LW = lab.shape[:2]
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
    yw = ys.copy()
    for _ in range(4):  # 화면 y = 세계 y + tilt·r·cosθ 를 거꾸로 풀기
        rr = np.maximum(r(yw), 1e-3); s = np.clip((xs - cx) / rr, -1, 1); c = np.sqrt(1 - s * s)
        yw = ys - tilt * rr * c
    rr = r(yw); s = (xs - cx) / np.maximum(rr, 1e-3)
    m = (np.abs(s) < 1) & (yw >= ytop) & (yw <= ybot) & (rr > 1)
    s = np.clip(s, -1, 1); th = np.arcsin(s); c = np.cos(th)
    u = (th / theta_max * 0.5 + 0.5) * (LW - 1); v = (yw - ytop) / (ybot - ytop) * (LH - 1)
    col = cv2.remap(lab, u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
    n = np.stack([s, -dr(yw), c], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-6
    L = np.array(light, np.float32); L /= np.linalg.norm(L)
    dif = np.clip((n * L).sum(-1), 0, 1)
    Hh = L + np.array([0, 0, 1], np.float32); Hh /= np.linalg.norm(Hh)
    sp = np.clip((n * Hh).sum(-1), 0, 1) ** shin * spec
    rim = np.clip(1 - c, 0, 1) ** 3 * 0.35  # 가장자리 어둡게
    shade = (amb + (1 - amb) * dif)[..., None] * (1 - rim[..., None])
    out = np.nan_to_num(np.clip(col * shade + sp[..., None] * 255, 0, 255))
    mm = cv2.GaussianBlur(m.astype(np.float32), (3, 3), 0)[..., None]
    canvas[:] = canvas * (1 - mm) + out * mm
    return m


def soft_ellipse(canvas, cx, cy, rx, ry, color, alpha, blur):
    m = np.zeros((H, W), np.float32); cv2.ellipse(m, (int(cx), int(cy)), (int(rx), int(ry)), 0, 0, 360, 1, -1, cv2.LINE_AA)
    if blur: m = cv2.GaussianBlur(m, (0, 0), blur)
    canvas[:] = canvas * (1 - m[..., None] * alpha) + hexc(color) * m[..., None] * alpha


def vgrad(stops):
    ys = np.linspace(0, 1, H)[:, None]; out = np.zeros((H, 1, 3), np.float32)
    pos = [p for p, _ in stops]; cols = [hexc(c) for _, c in stops]
    for ch in range(3): out[:, 0, ch] = np.interp(ys[:, 0], pos, [c[ch] for c in cols])
    return np.repeat(out, W, 1)


def finish(canvas, name, foot, foot_col):
    rng = np.random.default_rng(7); canvas += rng.normal(0, 5, canvas.shape).astype(np.float32)  # 종이 결
    im = Image.fromarray(np.clip(canvas, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    f = ImageFont.truetype(os.path.join(FD, 'IBMPlexSansKR-SemiBold.ttf'), 28)
    w = d.textlength(foot, font=f); d.text(((W - w) / 2, H - 92), foot, font=f, fill=foot_col)
    os.makedirs(OUT, exist_ok=True); im.save(os.path.join(OUT, f't4v2-{name}.png')); print('그림', name)


def can():
    cv = vgrad([(0, '#7fc6ea'), (0.55, '#cdebf6'), (0.62, '#46b3cf'), (0.75, '#8fd6e3'), (0.76, '#f2d3ad'), (1, '#e9c49a')])
    soft_ellipse(cv, 930, 330, 170, 170, '#fff1e0', 0.55, 40); soft_ellipse(cv, 930, 330, 105, 105, '#ffd6b0', 1, 2)
    for k in range(5):  # 물결
        y = 1010 + k * 34; cv2.line(cv, (0, y), (W, y + 6), (255, 255, 255), 2, cv2.LINE_AA)
    cx, R, ytop, ybot = 600, 225, 470, 1250
    soft_ellipse(cv, cx + 130, ybot + 48, R * 1.3, 50, '#6b4a2e', 0.45, 16)  # 그림자(빛이 왼쪽 위)
    r = lambda y: np.where(y < ytop + 40, R - (ytop + 40 - y) * 0.9, np.where(y > ybot - 30, R - (y - (ybot - 30)) * 0.8, R)).astype(np.float32)
    dr = lambda y: np.where(y < ytop + 40, 0.9, np.where(y > ybot - 30, -0.8, 0)).astype(np.float32)
    lab = label(1800, 1000, hexc('#ff5d7e'), [('', 0.12), ('여름을', 1), ('마시자', 1), ('레몬소다', 0.75), ('', 0.08)], hexc('#fff6e9'), 'BlackHanSans-Regular.ttf', span=0.78)
    lab[:60] = hexc('#d9dde2'); lab[-50:] = hexc('#d9dde2')  # 위아래 금속 띠
    wrap(cv, cx, ytop, ybot, r, dr, lab, theta_max=1.3, tilt=0.17)
    # 뚜껑: 금속 타원 + 안쪽 고리 + 따개
    ty = ytop + 2; rt = R - 36
    soft_ellipse(cv, cx, ty, R - 4, (R - 4) * 0.17, '#c9ced4', 1, 0)
    soft_ellipse(cv, cx, ty + 2, rt, rt * 0.17, '#9aa1a9', 1, 0)
    soft_ellipse(cv, cx, ty + 4, rt - 8, (rt - 8) * 0.16, '#e4e7ea', 1, 0)
    cv2.ellipse(cv, (cx + 40, ty + 2), (46, 12), 0, 0, 360, (150, 156, 164), 5, cv2.LINE_AA)
    cv2.ellipse(cv, (cx - 70, ty + 3), (40, 8), 0, 0, 360, (120, 126, 134), -1, cv2.LINE_AA)
    # 물방울
    rng = np.random.default_rng(3)
    for _ in range(26):
        x = int(cx + rng.uniform(-R * 0.75, R * 0.55)); y = int(rng.uniform(ytop + 90, ybot - 60)); rr = int(rng.uniform(4, 10))
        cv2.circle(cv, (x, y), rr, (255, 255, 255), -1, cv2.LINE_AA); cv2.circle(cv, (x + 1, y + 2), rr, (190, 70, 90), 1, cv2.LINE_AA)
    # 빨대
    cv2.line(cv, (cx + 70, ty - 10), (cx + 170, ty - 300), (255, 255, 255), 26, cv2.LINE_AA)
    for k in range(0, 300, 40): cv2.line(cv, (cx + 70 + k // 3, ty - 10 - k), (cx + 70 + (k + 20) // 3, ty - 30 - k), (255, 120, 150), 24)
    finish(cv, 'can', 'SUMMER SODA FESTA · 07.19–07.21 · 해변 공원', (122, 74, 42))


def balloon():
    cv = vgrad([(0, '#a995e3'), (0.5, '#f1c3d6'), (1, '#ffe0bf')])
    for (x, y, rx, ry, a) in [(220, 430, 190, 50, 0.6), (1000, 1170, 230, 58, 0.6), (330, 1300, 260, 56, 0.5), (980, 300, 120, 30, 0.45)]:
        soft_ellipse(cv, x, y, rx, ry, '#ffffff', a, 12)
    cx, R, cyc, ytop, ybot = 600, 330, 640, 312, 1030
    def r(y):
        y = np.asarray(y, np.float32); top = np.sqrt(np.clip(R * R - (cyc - y) ** 2, 0, None))
        t = np.clip((y - cyc) / (ybot - cyc), 0, 1); bot = 70 + (R - 70) * np.cos(t * np.pi / 2) ** 0.8
        return np.where(y <= cyc, top, bot).astype(np.float32)
    def dr(y):
        e = 1.0; return ((r(np.asarray(y) + e) - r(np.asarray(y) - e)) / (2 * e)).astype(np.float32)
    lab = label(2000, 1100, hexc('#ff7a5c'), [('', 0.42), ('어디든', 1), ('가볍게', 1.05), ('떠나자', 1), ('', 0.75)], hexc('#fff6ea'), 'BlackHanSans-Regular.ttf', stripes=8, stripe_col=hexc('#e65a40'), span=0.7)
    wrap(cv, cx, ytop, ybot, r, dr, lab, theta_max=1.35, tilt=0.12, light=(-0.55, -0.6, 0.6), amb=0.55, spec=0.5, shin=26)
    # 아래 입구·줄·바구니(나무 상자, 옆면 어둡게)
    soft_ellipse(cv, cx, ybot + 6, 72, 12, '#7a3a2a', 1, 0)
    for dx in (-68, -24, 24, 68): cv2.line(cv, (cx + dx, ybot + 8), (int(cx + dx * 0.75), 1150), (90, 60, 45), 3, cv2.LINE_AA)
    bx0, bx1, by0, by1 = cx - 58, cx + 58, 1150, 1240
    cv2.rectangle(cv, (bx0, by0), (bx1, by1), (178, 118, 80), -1)
    cv2.rectangle(cv, (bx1 - 30, by0), (bx1, by1), (140, 88, 58), -1)
    soft_ellipse(cv, cx, by0, 60, 10, '#c98d62', 1, 0)
    for yy in range(by0 + 22, by1, 22): cv2.line(cv, (bx0, yy), (bx1, yy), (120, 76, 50), 2, cv2.LINE_AA)
    for (x, y, s) in [(880, 260, 1), (930, 300, 0.7)]:
        cv2.ellipse(cv, (x, y), (int(14 * s), int(8 * s)), 0, 200, 340, (90, 62, 120), 3, cv2.LINE_AA); cv2.ellipse(cv, (x + int(28 * s), y), (int(14 * s), int(8 * s)), 0, 200, 340, (90, 62, 120), 3, cv2.LINE_AA)
    # 멀리 작은 열기구
    soft_ellipse(cv, 1010, 560, 46, 54, '#f7b267', 0.9, 1)
    finish(cv, 'balloon', '여행 사진전 「떠나는 마음」 · 2027.04.05–04.30', (90, 62, 122))


if __name__ == '__main__':
    which = sys.argv[1:] or ['can', 'balloon']
    for w in which: {'can': can, 'balloon': balloon}[w]()
