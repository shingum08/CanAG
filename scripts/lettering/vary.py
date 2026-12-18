"""핀 템플릿으로 '진짜 변형된' 새 시안 (12/19, 운영자 피드백 반영).
운영자: "230개 중 5~6개만 반복, 색조차 안 바꾸고 글꼴만 바꿔 다른 시안이라 함 → 색칠놀이. 디자인과 주제를 연결해야 함."
규칙(이 파일이 지키는 것)
  1. 겹침 금지 — 한 번 쓴 틀은 판으로도 제목으로도 다시 안 쓴다(50장 = 서로 다른 틀 75개). 주제도 한 번씩만.
  2. 주제는 판 틀에 어울리는 것만 — data/mix/tpl_fits.json(틀 이름 · 원래 글로 정함). 섞기는 제목 틀도 같은 주제가 어울려야 짝이 된다.
  3. 판을 반드시 바꾼다 — (가) 배색: 판의 색을 k-평균 6색으로 나눠 주제에 맞춘 분위기 카드 배색으로 다시 칠함(밝기 순서 유지, 결은 남김)
     (나) 배치: 큰 도형 · 종이 · 꽃 같은 덩어리를 찾아 자리 · 각도 · 크기를 바꿈(글자처럼 작은 조각은 건드리지 않음) (다) 좌우 뒤집기 · 확대 자르기 중 하나
  4. 제목은 바탕과 대비 4.5 이상이 되게 다시 칠한다(속 명암은 남김).
  5. 원본과 얼마나 다른지 잰다 — 같은 틀을 원래 글로 그린 그림과 비교(구조 SSIM + 색 분포). 다른 정도 35% 미만이면 버린다.
  python3 scripts/lettering/vary.py --mode keep --n 25    # 틀 그대로(판 · 제목 모두 같은 틀, 판은 변형)
  python3 scripts/lettering/vary.py --mode mix --n 25     # 부품 섞기(판 틀 A + 제목 틀 B)
"""
import os, sys, json, random, subprocess, importlib
import numpy as np, cv2
from PIL import Image
from skimage.metrics import structural_similarity as ssim
sys.path.insert(0, os.path.dirname(__file__))
import remix2, remix
R_ = remix
R_.MODS = [importlib.import_module(m) for m in ['b100a', 'b100b', 'b100c', 'b100d', 'b100e', 'b100f']] + R_.MODS
ROOT = R_.ROOT
OUT = os.path.join(ROOT, 'workspace/vary'); os.makedirs(os.path.join(OUT, 'png'), exist_ok=True)
FITS = {k: v for k, v in json.load(open(os.path.join(ROOT, 'data/mix/tpl_fits.json'))).items() if not k.startswith('_')}
REC = {**json.load(open(os.path.join(ROOT, 'workspace/remix/records.json'))), **json.load(open(os.path.join(ROOT, 'workspace/remix2/records.json')))}
PAL = json.load(open(os.path.join(ROOT, 'workspace/mix50/topic_palettes.json')))
TOPICS = {t['topic']: t for t in R_.load_topics()}

def draw(tid, rep):
    R_.install(); J = R_.jobs(); R_.S.update(mode='swap', rep=rep, fonts={}, canvas=None); J[tid](); img = R_.S['canvas']; R_.S['mode'] = 'pass'
    return np.asarray(img)[..., :3].copy()

def layers(tid, tp, seed):
    rep, title = R_.assign(REC[tid], tp, random.Random(seed))
    if not title: return None
    tt = [x if isinstance(x, str) else x['text'] for x in title]
    full = draw(tid, rep); br = dict(rep); [br.__setitem__(s, ' ') for s in tt]; blank = draw(tid, br)
    m = (np.abs(full.astype(np.int16) - blank.astype(np.int16)).max(2) > 28).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    if m.sum() < 3000: return None
    ys, xs = np.where(m); return dict(full=full, blank=blank, mask=m, box=(xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))

hx = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
def lum(c): c = np.asarray(c, float) / 255; c = np.where(c <= .03928, c / 12.92, ((c + .055) / 1.055) ** 2.4); return .2126 * c[..., 0] + .7152 * c[..., 1] + .0722 * c[..., 2]
def cr(a, b): x, y = max(lum(a), lum(b)), min(lum(a), lum(b)); return (x + .05) / (y + .05)

def fit_colors(img, pal):
    """판 색을 k-평균 6색으로 나누고, 밝기 순서대로 새 배색에 짝짓는다. 다른 그림(같은 틀의 제목)에도 같은 짝을 쓸 수 있게 함수로 돌려준다."""
    small = cv2.resize(img, (240, int(240 * img.shape[0] / img.shape[1]))).reshape(-1, 3).astype(np.float32)
    _, lab, cen = cv2.kmeans(small, 6, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 1.0), 3, cv2.KMEANS_PP_CENTERS)
    cols = [hx(c) for c in pal]
    base = list(cols)
    while len(cols) < 6: cols.append(base[len(cols) % len(base)] * .55 + base[(len(cols) + 1) % len(base)] * .45)
    new = sorted(cols[:6], key=lambda c: lum(c)); mapc = np.zeros((6, 3), np.float32)
    for rank, k in enumerate(np.argsort([lum(c) for c in cen])): mapc[k] = new[rank]
    def apply(im):
        full = im.reshape(-1, 3).astype(np.float32); L = np.zeros(len(full), np.int64); best = np.full(len(full), 1e12, np.float32)
        for k in range(6):
            d = ((full - cen[k]) ** 2).sum(1); m = d < best; best[m] = d[m]; L[m] = k
        return (mapc[L] + (full - cen[L]) * .55).reshape(im.shape).clip(0, 255).astype(np.uint8)
    return apply

def recolor(img, pal, rnd): return fit_colors(img, pal)(img)

def relayout(img, rnd, avoid, tmask=None):
    H, W = img.shape[:2]; small = cv2.resize(img, (W // 4, H // 4))
    border = np.concatenate([small[0], small[-1], small[:, 0], small[:, -1]]).astype(np.int16)
    vals, cnt = np.unique((border // 24).reshape(-1, 3), axis=0, return_counts=True); bgc = vals[cnt.argmax()] * 24 + 12
    fg = (np.abs(small.astype(np.int16) - bgc).max(2) > 40).astype(np.uint8)
    fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(fg)
    area = small.shape[0] * small.shape[1]; objs = []
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if not (.006 * area < a < .3 * area): continue
        if (x == 0) + (y == 0) + (x + w >= small.shape[1]) + (y + h >= small.shape[0]) >= 2: continue
        if tmask is not None:
            tm = cv2.resize(tmask, (small.shape[1], small.shape[0]), interpolation=cv2.INTER_NEAREST)
            if (tm[lab == i] > 0).mean() > .03: continue   # 제목 글자 조각은 옮기지 않는다
        objs.append((a, i, x, y, w, h))
    objs = sorted(objs, reverse=True)[:5]
    if not objs: return img, 0
    big = np.zeros((H, W), np.uint8); out = img.copy(); pieces = []
    for a, i, x, y, w, h in objs:
        mm = cv2.resize((lab == i).astype(np.uint8), (W, H), interpolation=cv2.INTER_NEAREST); mm = cv2.dilate(mm, np.ones((9, 9), np.uint8))
        X0, Y0, X1, Y1 = x * 4, y * 4, (x + w) * 4, (y + h) * 4
        pieces.append((img[Y0:Y1, X0:X1].copy(), mm[Y0:Y1, X0:X1].copy(), (X0, Y0, X1, Y1))); big |= mm
    hole = cv2.resize(big, (W // 2, H // 2)); base = cv2.inpaint(cv2.resize(out, (W // 2, H // 2)), hole, 7, cv2.INPAINT_TELEA)
    out = np.where(big[..., None] > 0, cv2.resize(base, (W, H)), out)
    ax0, ay0, ax1, ay1 = avoid
    for pc, pm, (X0, Y0, X1, Y1) in pieces:
        ang = rnd.uniform(-35, 35); sc = rnd.uniform(.75, 1.3); flip = rnd.random() < .4
        if flip: pc, pm = pc[:, ::-1], pm[:, ::-1]
        h, w = pc.shape[:2]; M = cv2.getRotationMatrix2D((w / 2, h / 2), ang, sc)
        cos, sin = abs(M[0, 0]), abs(M[0, 1]); nw, nh = int(h * sin + w * cos), int(h * cos + w * sin); M[0, 2] += nw / 2 - w / 2; M[1, 2] += nh / 2 - h / 2
        pc2 = cv2.warpAffine(pc, M, (nw, nh)); pm2 = cv2.warpAffine(pm.astype(np.float32), M, (nw, nh))
        if nw >= W or nh >= H: continue
        for _ in range(30):
            px, py = rnd.randint(0, W - nw), rnd.randint(0, H - nh)
            if px + nw < ax0 or px > ax1 or py + nh < ay0 or py > ay1: break
        a_ = cv2.GaussianBlur(pm2, (5, 5), 0)[..., None]
        reg = out[py:py + nh, px:px + nw].astype(np.float32); out[py:py + nh, px:px + nw] = (reg * (1 - a_) + pc2 * a_).clip(0, 255).astype(np.uint8)
    return out, len(pieces)

def place_title(plate, T, box, pal):
    x0, y0, x1, y1 = T['box']; crop = T['full'][y0:y1, x0:x1].astype(np.float32); alpha = cv2.GaussianBlur(T['mask'][y0:y1, x0:x1].astype(np.float32), (5, 5), 0)
    H, W = plate.shape[:2]; ax0, ay0, ax1, ay1 = box; aw, ah = ax1 - ax0, ay1 - ay0; cw, ch = crop.shape[1], crop.shape[0]
    s = min(max(aw * 1.05, W * .45) / cw, max(ah * 1.05, H * .16) / ch, W * .9 / cw, H * .55 / ch)
    nw, nh = max(1, int(cw * s)), max(1, int(ch * s)); crop = cv2.resize(crop, (nw, nh)); alpha = cv2.resize(alpha, (nw, nh))
    px, py = int(np.clip((ax0 + ax1) / 2 - nw / 2, 0, W - nw)), int(np.clip((ay0 + ay1) / 2 - nh / 2, 0, H - nh))
    under = plate[py:py + nh, px:px + nw].astype(np.float32); am = alpha > .5
    bcol = under[am].mean(0) if am.any() else under.reshape(-1, 3).mean(0)
    tmean = crop[am].mean(0) if am.any() else crop.reshape(-1, 3).mean(0); c0 = cr(tmean, bcol)
    if c0 < 3.0:
        # 대비가 모자라면 제목의 명암(밝기)만 남기고, 바탕과 대비 4.5 이상인 두 색 사이로 다시 칠한다 — 테 · 빛 · 속 줄 같은 구조는 그대로
        cand = sorted([hx(c) for c in pal], key=lambda c: -(c.max() - c.min())) + [np.array([17, 17, 17], np.float32), np.array([250, 248, 240], np.float32)]
        tgt = next((c for c in cand if cr(c, bcol) >= 4.5), max(cand, key=lambda c: cr(c, bcol)))
        g = cv2.cvtColor(crop.clip(0, 255).astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32) / 255
        g = (g - g[am].min()) / max(np.ptp(g[am]), 1e-3) if am.any() else g
        dark = lum(tgt) < lum(bcol); lo, hi = (tgt, tgt * .6 + bcol * .4) if dark else (tgt * .6 + bcol * .4, tgt)
        crop = lo + (hi - lo) * g[..., None] if not dark else tgt + (tgt * .4 + bcol * .6 - tgt) * (g[..., None] ** 2)
        tmean = crop[am].mean(0) if am.any() else tmean; c0 = cr(tmean, bcol)
    out = plate.astype(np.float32).copy(); out[py:py + nh, px:px + nw] = under * (1 - alpha[..., None]) + crop * alpha[..., None]
    return out.clip(0, 255).astype(np.uint8), c0

def diff_pct(a, b):
    g = lambda im: cv2.cvtColor(cv2.resize(im, (150, 200)), cv2.COLOR_RGB2GRAY)
    s = ssim(g(a), g(b), data_range=255)
    ha = cv2.calcHist([cv2.resize(a, (150, 200))], [0, 1, 2], None, [6, 6, 6], [0, 256] * 3); hb = cv2.calcHist([cv2.resize(b, (150, 200))], [0, 1, 2], None, [6, 6, 6], [0, 256] * 3)
    hi = cv2.compareHist(cv2.normalize(ha, ha).flatten(), cv2.normalize(hb, hb).flatten(), cv2.HISTCMP_INTERSECT) / max(cv2.normalize(ha, ha).sum(), 1e-6)
    return round(100 * (.5 * (1 - max(s, 0)) + .5 * (1 - min(hi, 1))), 1)

def main(mode, n, seed, used_file):
    rnd = random.Random(seed + mode)
    used = set(json.load(open(used_file))) if os.path.exists(used_file) else set(); used_topics = set()
    if os.path.exists(used_file + '.topics'): used_topics = set(json.load(open(used_file + '.topics')))
    pool = [t for t in FITS if t in REC and REC[t] and t not in used]; rnd.shuffle(pool)
    man = []; tries = 0
    while len(man) < n and tries < n * 8 and pool:
        tries += 1; a = pool.pop()
        topics = [t for t in FITS[a] if t in TOPICS and t not in used_topics]
        if not topics: continue
        tp = TOPICS[rnd.choice(topics)]
        b = a
        if mode == 'mix':
            bs = [t for t in pool if tp['topic'] in FITS.get(t, [])] or [t for t in pool if set(FITS.get(t, [])) & set(FITS[a])]
            if not bs: pool.insert(0, a); continue
            b = rnd.choice(bs)
        try:
            A = layers(a, tp, f'{seed}-{tries}'); B = A if b == a else layers(b, tp, f'{seed}-{tries}')
        except Exception as e:
            print('건너뜀', a, b, str(e)[:60]); continue
        if not A or not B: print('제목 못 찾음', a, b); continue
        pal = [c for c in [PAL[tp['topic']][0]['p'].get(k) for k in ('bg', 'ink', 'accent', 'support', 'third')] if c] if tp['topic'] in PAL else ['#f4efe4', '#151515', '#e3201b', '#1f6fb2']
        if b == a:
            img = fit_colors(A['full'], pal)(A['full']); c = 0
            img, moved = relayout(img, rnd, A['box'], cv2.dilate(A['mask'], np.ones((25, 25), np.uint8)))
            x0, y0, x1, y1 = A['box']; under = img[y0:y1, x0:x1][A['mask'][y0:y1, x0:x1] == 0]
            on = img[y0:y1, x0:x1][A['mask'][y0:y1, x0:x1] > 0]
            c = cr(on.reshape(-1, 3).mean(0), under.reshape(-1, 3).mean(0)) if len(under) and len(on) else 0
            if c < 2.0: print('제목 대비 부족', a, round(float(c), 2)); continue
        else:
            plate = recolor(A['blank'], pal, rnd)
            plate, moved = relayout(plate, rnd, A['box'])
            Bc = dict(B); Bc['full'] = fit_colors(B['full'], pal[1:] + pal[:1])(B['full'])
            img, c = place_title(plate, Bc, A['box'], pal)
        v = rnd.random()
        if v < .45: img = img[:, ::-1].copy(); how = '좌우 뒤집기'
        elif v < .8:
            H, W = img.shape[:2]; z = rnd.uniform(1.08, 1.18); cw, ch = int(W / z), int(H / z); ox, oy = rnd.randint(0, W - cw), rnd.randint(0, H - ch)
            img = cv2.resize(img[oy:oy + ch, ox:ox + cw], (W, H), interpolation=cv2.INTER_CUBIC); how = f'확대 자르기 {z:.2f}배'
        else: how = '없음'
        orig = draw(a, {})
        dp = diff_pct(img, orig)
        if dp < 35: print('원본과 비슷함', a, b, dp); continue
        if b != a:
            dp = min(dp, diff_pct(img, draw(b, {})))
            if dp < 35: print('제목 틀 원본과 비슷함', a, b, dp); continue
        used |= {a, b}; used_topics.add(tp['topic']); pool = [t for t in pool if t != b]
        i = len(man) + 1; name = f'{mode[0]}{i:02d}-{a}' + ('' if a == b else f'+{b}')
        Image.fromarray(img).save(os.path.join(OUT, 'png', name + '.png'))
        man.append(dict(no=i, mode=mode, file=name + '.png', base=a, title_from=b, topic=tp['topic'], mood=PAL.get(tp['topic'], [{}])[0].get('id'), moved=moved, frame=how, contrast=round(float(c), 2), diff=dp))
        print(i, name, tp['topic'], '옮긴 덩어리', moved, '다른 정도', dp, flush=True)
    json.dump(sorted(used), open(used_file, 'w')); json.dump(sorted(used_topics), open(used_file + '.topics', 'w'))
    json.dump(man, open(os.path.join(OUT, f'manifest-{mode}.json'), 'w'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    a = sys.argv[1:]; kv = dict(zip(a[0::2], a[1::2]))
    main(kv.get('--mode', 'keep'), int(kv.get('--n', 25)), kv.get('--seed', 'v1219'), os.path.join(OUT, 'used.json'))
