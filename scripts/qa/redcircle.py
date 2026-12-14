# 빨간 동그라미 찾기(운영자 12/14: 한국에서 빨간 원은 일장기를 떠올리게 하므로 피한다). AI 0, OpenCV.
#   python3 scripts/qa/redcircle.py a.png b.png ...  → {"a.png": 0.031, ...} (가장 큰 빨간 원의 화면 넓이 비율, 없으면 0)
import sys, json, cv2, numpy as np
def red_circle(path):
    im = cv2.imread(path); h0, w0 = im.shape[:2]; k = 360 / max(h0, w0); im = cv2.resize(im, (int(w0 * k), int(h0 * k)), interpolation=cv2.INTER_AREA)
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); H, S, V = hsv[..., 0].astype(int) * 2, hsv[..., 1] / 255, hsv[..., 2] / 255
    m = (((H >= 345) | (H <= 15)) & (S > .5) & (V > .35)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    best = 0.0; tot = m.shape[0] * m.shape[1]
    for c in cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0]:
        a = cv2.contourArea(c)
        if a < tot * .006: continue
        p = cv2.arcLength(c, True); circ = 4 * np.pi * a / (p * p) if p else 0
        x, y, w, h = cv2.boundingRect(c); fill = a / (w * h); asp = w / h
        (cx, cy), r = cv2.minEnclosingCircle(c); enc = a / (np.pi * r * r)
        if not (circ > .78 and .9 < asp < 1.1 and enc > .82 and .7 < fill < .84): continue
        # 일장기처럼 보이는 것만: 속이 꽉 찬 빨간 원(안에 글자 없음) + 둘레가 밝고 단조로운 바탕
        yy, xx = np.mgrid[:m.shape[0], :m.shape[1]]; d = np.hypot(xx - cx, yy - cy)
        inner = m[d < r * .92].mean(); ring = (d > r * 1.15) & (d < r * 1.7)
        if inner < .95 or ring.sum() < 20: continue
        L = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)[ring] / 255
        if np.median(L) > .62 and L.std() < .12 and m[ring].mean() < .1: best = max(best, a / tot)
    return round(best, 4)
print(json.dumps({p: red_circle(p) for p in sys.argv[1:]}))
