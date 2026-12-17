"""T4 3판: 글자가 곧 사물이 된다 (12/16 밤, 운영자 지적 — 찻잔 원본은 잔을 따로 그리지 않았다).
원리
 1. 그릇을 그리지 않는다. 글자 사이 틈으로 배경이 보이고, 글자 덩어리가 사물 모양이 된다.
 2. 가장자리 글자의 바깥 획이 사물 윤곽선이 된다: 줄마다 글자를 사물 폭 끝까지 늘려 붙이고(자르지 않음), 곡면을 따라 살짝 휘게.
 3. 글자 획이 밖으로 뻗어 사물의 한 부분이 된다: 머그 = 오른쪽 끝 획에서 손잡이, 열기구 = 맨 아래 획에서 바구니 줄.
 4. 입체감은 글자 자체에: 곡면 법선 명암(vessel.py와 같은 계산) + 바닥 그림자.
python3 scripts/lettering/letterobj.py [mug|balloon]  → workspace/lettering/t4v3-<이름>.png
"""
import os, sys, math
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(__file__))
from vessel import hexc, soft_ellipse, vgrad, finish, FD, W, H


def letter_alpha(LW, LH, rows, font, gap=0.035, stretch=3.2):
    """글자만 있는 투명 글자판(0~1). 줄마다 글자 잉크를 글자판 폭 끝까지 꽉 맞춘다."""
    im = Image.new('L', (LW, LH), 0); tot = sum(w for _, w in rows); y = 0
    f = ImageFont.truetype(os.path.join(FD, font), 400)
    for text, wgt in rows:
        hh = LH * wgt / tot
        tmp = Image.new('L', (400 * (len(text) + 1), 600), 0); ImageDraw.Draw(tmp).text((20, 20), text, font=f, fill=255)
        t = tmp.crop(tmp.getbbox()); tw, th = t.size
        bh = hh * (1 - 2 * gap); sx, sy = LW / tw, bh / th
        if sx / sy > stretch: sx = sy * stretch
        nw, nh = int(tw * sx), int(th * sy); t = t.resize((nw, nh), Image.LANCZOS)
        im.paste(t, (int((LW - nw) / 2), int(y + hh * gap)), t)
        y += hh
    return np.asarray(im).astype(np.float32) / 255


def letters_on(canvas, cx, ytop, ybot, r, dr, A, color, tilt=0.14, curve=0.35, light=(-0.55, -0.55, 0.63), amb=0.5, spec=0.45, shin=26):
    """글자판 A를 회전체 모양에 붙인다(바깥 획 = 윤곽). 그린 글자의 화면 마스크를 돌려준다."""
    LH, LW = A.shape
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32); yw = ys.copy()
    for _ in range(4):
        rr = np.maximum(r(yw), 1e-3); s = np.clip((xs - cx) / rr, -1, 1); yw = ys - tilt * rr * np.sqrt(1 - s * s)
    rr = r(yw); s = (xs - cx) / np.maximum(rr, 1e-3)
    inside = (np.abs(s) <= 1) & (yw >= ytop) & (yw <= ybot) & (rr > 1)
    s = np.clip(s, -1, 1); c = np.sqrt(1 - s * s)
    uu = (1 - curve) * s + curve * np.arcsin(s) / (np.pi / 2)  # 가운데는 곡면처럼, 가장자리는 덜 눌리게
    u = (uu * 0.5 + 0.5) * (LW - 1); v = (yw - ytop) / (ybot - ytop) * (LH - 1)
    a = cv2.remap(A, u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR, borderValue=0) * inside
    n = np.stack([s, -dr(yw), c], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-6
    L = np.array(light, np.float32); L /= np.linalg.norm(L); Hh = L + np.array([0, 0, 1], np.float32); Hh /= np.linalg.norm(Hh)
    dif = np.clip((n * L).sum(-1), 0, 1); sp = np.clip((n * Hh).sum(-1), 0, 1) ** shin * spec
    col = np.nan_to_num(np.clip(hexc(color) * (amb + (1 - amb) * dif)[..., None] + sp[..., None] * 255, 0, 255))
    a = np.nan_to_num(a)[..., None]
    canvas[:] = canvas * (1 - a) + col * a
    return a[..., 0]


def runs(col, thr=0.5, minlen=10):
    out, st = [], None
    for i, v in enumerate(col):
        if v > thr and st is None: st = i
        if v <= thr and st is not None:
            if i - st >= minlen: out.append((st, i));
            st = None
    return out


def tube(canvas, pts, width, color, light_side=-1):
    """속이 찬 굵은 획(손잡이·줄)을 글자와 같은 색으로, 바깥쪽이 어둡게."""
    m = np.zeros((H, W), np.float32); P = np.array(pts, np.int32)
    cv2.polylines(m, [P], False, 1, int(width), cv2.LINE_AA)
    hl = np.zeros((H, W), np.float32); cv2.polylines(hl, [P + np.array([light_side * width * 0.18, -width * 0.18], np.int32)], False, 1, max(2, int(width * 0.22)), cv2.LINE_AA)
    hl = cv2.GaussianBlur(hl, (0, 0), width * 0.12) * m
    # 글자 곡면 명암과 같은 느낌: 획 바깥쪽(오른쪽 아래)으로 어둡게
    sh = np.zeros((H, W), np.float32); cv2.polylines(sh, [P + np.array([int(width * 0.3), int(width * 0.3)], np.int32)], False, 1, max(2, int(width * 0.5)), cv2.LINE_AA)
    sh = cv2.GaussianBlur(sh, (0, 0), width * 0.2) * m
    base = hexc(color)[None, None, :] * (1 - 0.22 * sh[..., None])
    canvas[:] = canvas * (1 - m[..., None]) + base * m[..., None]
    canvas[:] = canvas * (1 - hl[..., None] * 0.6) + np.array([255, 255, 255], np.float32) * hl[..., None] * 0.6


def bez(p0, p1, p2, p3, n=60):
    t = np.linspace(0, 1, n)[:, None]
    return ((1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3 * p3).astype(np.int32)


def mug():
    cv = vgrad([(0, '#f3a072'), (0.62, '#f8cfaa'), (0.63, '#d9764a'), (0.66, '#e8946a'), (1, '#e07d52')])
    soft_ellipse(cv, 230, 330, 260, 330, '#fff2dc', 0.35, 70)  # 창빛
    cx, R, ytop, ybot = 560, 255, 560, 1150
    soft_ellipse(cv, cx + 150, ybot + 40, R * 1.35, 54, '#7a3518', 0.40, 18)
    r = lambda y: (R - np.clip(np.asarray(y, np.float32) - (ybot - 70), 0, None) ** 1.6 * 0.05).astype(np.float32)
    dr = lambda y: np.where(np.asarray(y) > ybot - 70, -0.6, 0).astype(np.float32)
    # 입구: 커피 면 + 두께 있는 테(글자와 같은 색)
    cream = '#fbf3e8'; tilt = 0.16
    soft_ellipse(cv, cx, ytop, R, R * tilt, cream, 1, 0)
    soft_ellipse(cv, cx, ytop + 3, R - 20, (R - 20) * tilt, '#5b3320', 1, 0)
    soft_ellipse(cv, cx - 40, ytop + 3, (R - 20) * 0.55, (R - 20) * tilt * 0.45, '#7a4a30', 0.8, 6)
    A = letter_alpha(1400, 1100, [('따뜻한', 1), ('커피를', 1), ('마셔요', 1)], 'BlackHanSans-Regular.ttf', gap=0.04)
    a = letters_on(cv, cx, ytop, ybot, r, dr, A, cream, tilt=tilt, amb=0.7, light=(-0.6, -0.45, 0.66), spec=0.35)
    # 손잡이 = 오른쪽 끝에 닿은 글자 획에서 뻗어 나옴
    xe = int(cx + R - 3); rs = runs(a[:, xe - 2], 0.5, 12)
    rs = [q for q in rs if ytop + 30 < q[0] < ybot - 60]
    # 운영자(23:13): 손잡이는 첫 줄 '한'의 ㅏ 곁가지에서 둘째 줄 '를'의 받침 ㄹ(윗획)으로
    Hb = ybot - ytop; mid = lambda q: (q[0] + q[1]) / 2
    up = ([q for q in rs if ytop + 0.05 * Hb < mid(q) < ytop + 0.33 * Hb] or rs[:1])[0]
    lo = ([q for q in rs if ytop + 0.45 * Hb < mid(q) < ytop + 0.68 * Hb] or rs[-1:])[0]
    print('손잡이 자리', up, lo)
    wdt = int(np.clip(np.median([q[1] - q[0] for q in rs]) * 1.05, 26, 60))
    y1, y2 = (up[0] + up[1]) / 2, (lo[0] + lo[1]) / 2
    k = max(170, min(240, (y2 - y1) * 1.15)); pts = bez(np.array([xe - 20, y1]), np.array([xe + k, y1 - 30]), np.array([xe + k, y2 + 30]), np.array([xe - 20, y2]))
    tube(cv, pts, wdt, cream)
    # 김
    for k, dx in enumerate((-80, 10, 100)):
        st = np.zeros((H, W), np.float32); P = np.array([[cx + dx + 18 * math.sin(t / 26 + k), ytop - 40 - t] for t in range(0, 260, 6)], np.int32)
        cv2.polylines(st, [P], False, 1, 14, cv2.LINE_AA); st = cv2.GaussianBlur(st, (0, 0), 7) * 0.45
        cv[:] = cv * (1 - st[..., None]) + 255 * st[..., None]
    finish(cv, 'mug', '작은 카페 「온기」 겨울 메뉴 · 12.01–02.28', (122, 54, 26))


def balloon():
    cv = vgrad([(0, '#a995e3'), (0.5, '#f1c3d6'), (1, '#ffe0bf')])
    for (x, y, rx, ry, al) in [(220, 430, 190, 50, 0.6), (1000, 1190, 230, 58, 0.6), (330, 1330, 260, 56, 0.5), (980, 300, 120, 30, 0.45)]:
        soft_ellipse(cv, x, y, rx, ry, '#ffffff', al, 12)
    cx, R, cyc, ytop, ybot = 600, 330, 650, 322, 1040
    def r(y):
        y = np.asarray(y, np.float32); top = np.sqrt(np.clip(R * R - (cyc - y) ** 2, 0, None))
        t = np.clip((y - cyc) / (ybot - cyc), 0, 1); bot = 80 + (R - 80) * np.cos(t * np.pi / 2) ** 0.8
        return np.where(y <= cyc, top, bot).astype(np.float32)
    dr = lambda y: ((r(np.asarray(y) + 1.0) - r(np.asarray(y) - 1.0)) / 2).astype(np.float32)
    A = letter_alpha(1500, 1100, [('봄날', 0.62), ('어디든', 1), ('가볍게', 1.05), ('떠나자', 1), ('훌쩍', 0.62)], 'BlackHanSans-Regular.ttf', gap=0.03)
    col = '#ff6e52'
    a = letters_on(cv, cx, ytop, ybot, r, dr, A, col, tilt=0.10, light=(-0.55, -0.6, 0.6), amb=0.55)
    # 바구니 줄 = 맨 아래 글자 획의 아랫끝에서 뻗어 내려감
    bx0, bx1, by0, by1 = cx - 62, cx + 62, 1170, 1262
    ys_bottom = []
    for tx in np.linspace(cx - 60, cx + 60, 4):
        c = a[:, int(tx)]; idx = np.nonzero(c[ytop:ybot + 40] > 0.5)[0]
        if len(idx): ys_bottom.append((int(tx), ytop + idx.max()))
    for (x0, y0), xb in zip(ys_bottom, np.linspace(bx0 + 8, bx1 - 8, len(ys_bottom))):
        tube(cv, [(x0, y0 - 6), (int(xb), by0)], 9, col)
    cv2.rectangle(cv, (bx0, by0), (bx1, by1), (178, 118, 80), -1); cv2.rectangle(cv, (bx1 - 32, by0), (bx1, by1), (140, 88, 58), -1)
    soft_ellipse(cv, cx, by0, 63, 10, '#c98d62', 1, 0)
    for yy in range(by0 + 22, by1, 22): cv2.line(cv, (bx0, yy), (bx1, yy), (120, 76, 50), 2, cv2.LINE_AA)
    soft_ellipse(cv, 1010, 560, 46, 54, '#f7b267', 0.9, 1)
    for (x, y, sc) in [(880, 260, 1), (930, 300, 0.7)]:
        cv2.ellipse(cv, (x, y), (int(14 * sc), int(8 * sc)), 0, 200, 340, (90, 62, 120), 3, cv2.LINE_AA); cv2.ellipse(cv, (x + int(28 * sc), y), (int(14 * sc), int(8 * sc)), 0, 200, 340, (90, 62, 120), 3, cv2.LINE_AA)
    finish(cv, 'balloon3', '여행 사진전 「떠나는 마음」 · 2027.04.05–04.30', (90, 62, 122))


def tangerine():
    """12/17 변형: 글자가 곧 귤. 위 가운데 글자 획 끝에서 꼭지(같은 획)가 뻗고, 잎 하나."""
    cv = vgrad([(0, '#bfe3f2'), (0.6, '#e6f4f8'), (0.61, '#d9c7a6'), (1, '#c8b28c')])
    soft_ellipse(cv, 980, 260, 150, 150, '#fff6dc', 0.6, 40)
    cx, R, cyc = 600, 360, 760; ytop, ybot = cyc - int(R * 0.86), cyc + int(R * 0.86)
    soft_ellipse(cv, cx + 120, ybot + 30, R * 1.2, 46, '#7a5a30', 0.45, 18)
    def r(y):
        y = np.asarray(y, np.float32); t = (y - cyc) / (R * 0.86); return (R * np.sqrt(np.clip(1 - t * t, 0, None)) ** 0.85).astype(np.float32)
    dr = lambda y: ((r(np.asarray(y) + 1.0) - r(np.asarray(y) - 1.0)) / 2).astype(np.float32)
    A = letter_alpha(1500, 1100, [('제주', 0.7), ('감귤', 1), ('따러', 1), ('가요', 0.7)], 'BlackHanSans-Regular.ttf', gap=0.03)
    col = '#ff8a1c'
    a = letters_on(cv, cx, ytop, ybot, r, dr, A, col, tilt=0.08, light=(-0.55, -0.6, 0.6), amb=0.55, spec=0.4)
    # 꼭지 = 맨 위 가운데 글자 획의 윗끝에서 위로
    xs = [int(x) for x in np.linspace(cx - 60, cx + 60, 13)]; tops = []
    for x in xs:
        idx = np.nonzero(a[:, x] > 0.5)[0]
        if len(idx): tops.append((idx.min(), x))
    y0, x0 = min(tops)
    tube(cv, [(x0, y0 + 10), (x0 + 6, y0 - 30), (x0 + 18, y0 - 62)], 18, '#5a7a2a')
    leaf = np.zeros((H, W), np.float32); cv2.ellipse(leaf, (x0 + 95, y0 - 70), (88, 34), -18, 0, 360, 1, -1, cv2.LINE_AA)
    cv[:] = cv * (1 - leaf[..., None]) + hexc('#4f9a3a') * leaf[..., None]
    vein = np.zeros((H, W), np.float32); cv2.line(vein, (x0 + 14, y0 - 50), (x0 + 176, y0 - 98), 1, 3, cv2.LINE_AA); cv[:] = cv * (1 - vein[..., None] * .6) + hexc('#2f6a26') * vein[..., None] * .6
    finish(cv, 'tangerine', '서귀포 귤밭 체험 · 2027.11.01–12.20', (110, 70, 20))


if __name__ == '__main__':
    import vessel
    vessel_finish = vessel.finish
    def fin(canvas, name, foot, col):  # 파일 이름을 t4v3-로
        vessel_finish(canvas, name, foot, col); src = os.path.join(vessel.OUT, f't4v2-{name}.png'); os.replace(src, os.path.join(vessel.OUT, f't4v3-{name.replace("3", "")}.png'))
    globals()['finish'] = fin
    for w in (sys.argv[1:] or ['mug', 'balloon']): {'mug': mug, 'balloon': balloon, 'tangerine': tangerine}[w]()
