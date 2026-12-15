"""마른 붓으로 칠한 자국(붓털 결이 보이는 획)을 투명 PNG 층으로 그린다.

핀1 비교(12/15)에서 배운 것: 원본의 노란 선·빨간 밑줄·X·별표·번개·띠는 모두 "붓으로 칠한 자국"이다.
- 붓털 수십 가닥이 나란히 지나가며, 가닥마다 시작·끝이 조금씩 달라 끝이 들쭉날쭉하고 결이 보인다
- 물감이 모자라는 쪽(끝)으로 갈수록 가닥이 끊기고 비어 바탕이 비친다 → "페인트가 묻은" 느낌
- 끝 근처에 작은 물감 튄 점

입력 JSON: {"size":[W,H], "layers":{"이름":[{"pts":[[x,y],...], "w":굵기, "color":"#hex", "dry":0~1, "seed":n, "kind":"stroke|splat|flecks|barcode|crackle"}, ...]}}
출력: 층마다 이름.png (투명)
예: python3 scripts/street/brushfx.py spec.json outdir
"""
import json, math, sys, os
import cv2, numpy as np

SS = 2

def hexrgb(h):
    h = h.lstrip('#')
    if len(h) == 3: h = ''.join(c * 2 for c in h)  # '#111' 같은 짧은 색도
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32)

def smooth(pts, n):
    P = np.array(pts, np.float32) * SS
    if len(P) == 2:
        t = np.linspace(0, 1, n)[:, None]; return P[0] * (1 - t) + P[1] * t
    # Catmull-Rom 비슷하게: 점 사이를 부드럽게(꺾인 점은 그대로 지나감)
    seg = np.linalg.norm(np.diff(P, axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(seg)])
    ts = np.linspace(0, cum[-1], n)
    Q = np.stack([np.interp(ts, cum, P[:, 0]), np.interp(ts, cum, P[:, 1])], 1)
    k = max(1, n // 60)
    if k > 1:
        Qs = Q.copy()
        for i in range(n):
            a, b = max(0, i - k), min(n, i + k + 1); Qs[i] = Q[a:b].mean(0)
        Qs[0], Qs[-1] = Q[0], Q[-1]; Q = Qs
    return Q

def stroke(img, it, r):
    """img: float32 RGBA(0~1). 붓털 가닥으로 칠하기."""
    w = it['w'] * SS; col = hexrgb(it['color']) / 255; dry = it.get('dry', .5)
    sharp = it.get('sharp', False)  # 꺾인 점을 살릴지(번개)
    P = np.array(it['pts'], np.float32) * SS
    L = np.linalg.norm(np.diff(P, axis=0), axis=1).sum()
    n = max(20, int(L / 2))
    if sharp:
        seg = np.linalg.norm(np.diff(P, axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(seg)])
        ts = np.linspace(0, cum[-1], n); Q = np.stack([np.interp(ts, cum, P[:, 0]), np.interp(ts, cum, P[:, 1])], 1)
        si = np.clip(np.searchsorted(cum, ts, side='right') - 1, 0, len(seg) - 1); D = (np.diff(P, axis=0) / seg[:, None])[si]
    else:
        Q = smooth(it['pts'], n); D = np.gradient(Q, axis=0); D /= np.linalg.norm(D, axis=1, keepdims=True) + 1e-6
    N = np.stack([-D[:, 1], D[:, 0]], 1); t = np.linspace(0, 1, n)
    t0, t1 = it.get('taper', [.12, .3])
    prof = np.minimum(np.clip(t / max(t0, 1e-3), 0, 1) ** .6, np.clip((1 - t) / max(t1, 1e-3), 0, 1) ** .7)
    prof = np.maximum(prof, .45) * (1 + .12 * np.sin(t * math.pi * r.uniform(1, 3) + r.random() * 6))  # 끝을 한 점으로 모으지 않음: 가장자리 가닥이 먼저 끝나 깃털처럼
    nb = int(it.get('bristles', max(16, w / 2.2)))
    lay = np.zeros(img.shape[:2], np.float32); colimg = np.zeros(img.shape[:2] + (3,), np.float32)
    for b in range(nb):
        u = -1 + 2 * (b + r.random()) / nb
        edge = abs(u)
        # 물감 모자람: 가장자리 가닥일수록, 끝 쪽일수록 일찍 끝남
        s0 = r.uniform(0, .04 + t0 * 1.6 * edge ** 1.5 + .1 * dry * edge)
        s1 = 1 - r.uniform(0, .03 + t1 * 1.8 * edge ** 1.3 + .25 * dry * edge)
        if s1 <= s0 + .05: continue
        idx = (t >= s0) & (t <= s1)
        # 중간에 끊김(마른 붓)
        for _g in range(int(r.integers(0, 1 + int(4 * dry)))):  # 마른 붓: 가닥이 여러 번 끊김
            g0 = r.uniform(s0, s1); gl = r.uniform(.01, .09) * dry
            idx &= ~((t > g0) & (t < g0 + gl))
        wob = cv2.GaussianBlur(r.normal(0, 1, (1, n)).astype(np.float32), (0, 0), 6).ravel() * .04
        pts = Q + N * ((u + wob) * prof * w / 2)[:, None]
        th = max(1, int(round(w / nb * r.uniform(.7, 1.6))))
        shade = r.uniform(.86, 1.08)
        # 연속 구간마다 선 긋기
        run = []
        for i in range(n):
            if idx[i]: run.append(pts[i])
            elif run:
                if len(run) > 1: cv2.polylines(lay, [np.array(run, np.int32)], False, 1.0, th, cv2.LINE_AA)
                run = []
        if len(run) > 1: cv2.polylines(lay, [np.array(run, np.int32)], False, 1.0, th, cv2.LINE_AA)
        # 가닥 색 조금씩 다르게(결)
        m = np.zeros_like(lay);
    a = np.clip(lay, 0, 1) * it.get('opacity', 1.0)
    if it.get('solid'):  # 속이 꽉 찬 붓(그래피티 획): 가닥 사이를 메움
        a = np.clip(cv2.morphologyEx(a, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(w * .35) | 1,) * 2)) * 1.4, 0, 1)
    if it.get('outline'):  # 검정 외곽선(획을 감싸는 테두리, 핀2 지그재그)
        ow = int(it.get('ow', 6) * SS)
        o = cv2.dilate((a > .15).astype(np.float32), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (ow * 2 + 1,) * 2))
        if it.get('odx') or it.get('ody'):  # 아래로 밀린 두께(입체 그림자)
            o = np.maximum(o, cv2.warpAffine(o, np.float32([[1, 0, it.get('odx', 0) * SS], [0, 1, it.get('ody', 0) * SS]]), (o.shape[1], o.shape[0])))
        oc = hexrgb(it['outline']) / 255
        img[..., :3] = img[..., :3] * (1 - o[..., None]) + oc * o[..., None]; img[..., 3] = np.maximum(img[..., 3], o)
    # 결: 가닥 방향으로 밝기 흔들림
    tone = cv2.GaussianBlur(r.random(img.shape[:2]).astype(np.float32), (0, 0), 1.2)
    c = np.clip(col[None, None, :] * (0.9 + .2 * tone[..., None]), 0, 1)
    img[..., :3] = img[..., :3] * (1 - a[..., None]) + c * a[..., None]
    img[..., 3] = np.maximum(img[..., 3], a)
    if it.get('hl'):  # 빛 받는 위쪽 가장자리 밝은 선
        t = max(2, int(w * .12)); ab = (a > .5).astype(np.float32)
        hl = ab * (1 - cv2.warpAffine(ab, np.float32([[1, 0, 0], [0, 1, t]]), (ab.shape[1], ab.shape[0])))
        hl = cv2.erode(hl, np.ones((2, 2), np.uint8)) * .85; hc = hexrgb(it['hl']) / 255
        img[..., :3] = img[..., :3] * (1 - hl[..., None]) + hc * hl[..., None]
    # 끝 근처 물감 튄 점
    for _ in range(int(it.get('splats', 6 * dry))):
        e = Q[-1] if r.random() < .7 else Q[0]; d = D[-1] if e is Q[-1] else -D[0]
        p = e + d * r.uniform(.1, 1.5) * w + N[-1] * r.normal(0, w * .5)
        rad = max(1, int(r.uniform(.02, .12) * w)); m = np.zeros(img.shape[:2], np.float32)
        cv2.circle(m, (int(p[0]), int(p[1])), rad, 1.0, -1, cv2.LINE_AA)
        img[..., :3] = img[..., :3] * (1 - m[..., None]) + col * m[..., None]; img[..., 3] = np.maximum(img[..., 3], m)

def flecks(img, it, r):
    """흰/색 작은 얼룩 점(페인트 섞인 벽): 영역 [x,y,w,h] 안에"""
    x, y, ww, hh = [v * SS for v in it['rect']]; col = hexrgb(it['color']) / 255
    m = np.zeros(img.shape[:2], np.float32)
    for _ in range(it.get('n', 300)):
        cx, cy = x + r.random() * ww, y + r.random() * hh
        if r.random() < .7: cv2.circle(m, (int(cx), int(cy)), max(1, int(r.uniform(1, 5) * SS)), 1.0, -1, cv2.LINE_AA)
        else:
            ang = r.random() * math.pi; l = r.uniform(4, 18) * SS
            cv2.line(m, (int(cx), int(cy)), (int(cx + math.cos(ang) * l), int(cy + math.sin(ang) * l)), 1.0, max(1, int(r.uniform(1, 3) * SS)), cv2.LINE_AA)
    m = np.clip(m, 0, 1) * it.get('opacity', 1)
    img[..., :3] = img[..., :3] * (1 - m[..., None]) + col * m[..., None]; img[..., 3] = np.maximum(img[..., 3], m)

def barcode(img, it, r):
    x, y, ww, hh = [v * SS for v in it['rect']]; col = hexrgb(it.get('color', '#111111')) / 255
    m = np.zeros(img.shape[:2], np.float32); yy = y
    vertical = it.get('vertical', True)
    while yy < y + hh:
        th = r.choice([1, 1, 2, 3, 4]) * SS * 1.6
        cv2.rectangle(m, (int(x), int(yy)), (int(x + ww), int(yy + th)), 1.0, -1); yy += th + r.choice([2, 3, 4, 6]) * SS
    if it.get('bg'):
        bgc = hexrgb(it['bg']) / 255; pad = 8 * SS
        bm = np.zeros_like(m); cv2.rectangle(bm, (int(x - pad), int(y - pad)), (int(x + ww + pad), int(y + hh + pad)), 1.0, -1)
        img[..., :3] = img[..., :3] * (1 - bm[..., None]) + bgc * bm[..., None]; img[..., 3] = np.maximum(img[..., 3], bm)
    img[..., :3] = img[..., :3] * (1 - m[..., None]) + col * m[..., None]; img[..., 3] = np.maximum(img[..., 3], m)

def crackle(img, it, r):
    """전체를 덮는 인쇄물 낡음: 흰 긁힘·갈라진 금(원본은 검정 부분과 인물 위에도 있음)"""
    H, W = img.shape[:2]; col = hexrgb(it.get('color', '#f4efe4')) / 255
    m = np.zeros((H, W), np.float32)
    rx, ry, rw, rh = [v * SS for v in it['rect']] if it.get('rect') else (0, 0, W, H)
    for _ in range(it.get('n', 140)):
        x, y = rx + r.random() * rw, ry + r.random() * rh; ang = r.random() * math.pi * 2; pts = []
        for _ in range(int(r.integers(4, 14))):
            pts.append((int(x), int(y))); ang += r.normal(0, .6); st = r.uniform(8, 40) * SS; x += math.cos(ang) * st; y += math.sin(ang) * st
        cv2.polylines(m, [np.array(pts, np.int32)], False, r.uniform(.35, .9), max(1, int(SS * r.uniform(.6, 1.6))), cv2.LINE_AA)
    for _ in range(it.get('scratches', 60)):  # 길고 곧은 긁힘
        x, y = rx + r.random() * rw, ry + r.random() * rh; ang = r.normal(-.3, .5); l = r.uniform(60, 420) * SS
        cv2.line(m, (int(x), int(y)), (int(x + math.cos(ang) * l), int(y + math.sin(ang) * l)), r.uniform(.3, .8), max(1, SS), cv2.LINE_AA)
    m = np.clip(m, 0, 1) * it.get('opacity', .55)
    img[..., :3] = img[..., :3] * (1 - m[..., None]) + col * m[..., None]; img[..., 3] = np.maximum(img[..., 3], m)

KIND = {'stroke': stroke, 'flecks': flecks, 'barcode': barcode, 'crackle': crackle}

def main():
    spec = json.load(open(sys.argv[1], encoding='utf-8')); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    W, H = spec['size']
    for name, items in spec['layers'].items():
        img = np.zeros((H * SS, W * SS, 4), np.float32)
        for it in items:
            r = np.random.default_rng(it.get('seed', 1)); KIND[it.get('kind', 'stroke')](img, it, r)
        o = cv2.resize(img, (W, H), interpolation=cv2.INTER_AREA)
        o = (np.clip(o, 0, 1) * 255).astype(np.uint8)
        cv2.imwrite(os.path.join(out, name + '.png'), cv2.cvtColor(o, cv2.COLOR_RGBA2BGRA))
        print(name)

if __name__ == '__main__':
    main()
