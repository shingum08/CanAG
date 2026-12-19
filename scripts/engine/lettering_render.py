"""엔진용: 글자 템플릿(파이썬 틀)에 새 글 · 새 배색을 넣어 그린다(12/19). 모델 호출 0.
  python3 scripts/engine/lettering_render.py job.json
job = {"jobs": [{"tpl": "t108", "topic": {...}, "palette": ["#bg", "#ink", ...] | null, "out": "…png", "seed": 1}, …]}
topic = {t_ko, s_ko, i_ko[], k_ko[], t_en, s_en, i_en[], k_en[]} — 글 자리는 remix.assign이 크기 순서로 나눈다(제목 · 부제 · 정보 · 낱말).
검수: 제목만 숨겨 그린 판과 비교해 제목 대비(vary2.title_contrast). 결과는 줄마다 JSON.
"""
import os, sys, json, random
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../layer'))
import lettering as LT   # T6~T230 묶음 + 글 숨기기 장치
V, R_ = LT.V, LT.R_

import cv2
def _lum(x):
    x = x.astype(np.float32) / 255; x = np.where(x <= .03928, x / 12.92, ((x + .055) / 1.055) ** 2.4)
    return .2126 * x[..., 0] + .7152 * x[..., 1] + .0722 * x[..., 2]
def legibility(full, blank):
    """글자 먹힘 검수(12/20): 제목 글자 '속살' 화소마다 바로 뒤 바탕(제목을 숨긴 판의 같은 자리)과 대비를 재고,
    가장 나쁜 10%(p10)를 본다. 평균은 좋아도 사진 무늬에 일부가 묻히면 p10이 떨어진다.
    속살 = 글자 모양을 2px 깎은 안쪽(가장자리 번짐 제외). 깎고 남는 게 적으면 획이 가늘다(thinRatio).
    바탕 무늬(busy) = 제목 둘레 바탕의 경계선 밀도."""
    d = np.abs(full.astype(np.int16) - blank.astype(np.int16)).max(2)
    m = (d > 28).astype(np.uint8)
    if m.sum() < 2000: return {}
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    keep = np.zeros_like(m)
    big = st[1:, 4].max()
    for k in range(1, n):
        if st[k, 4] >= big * .02: keep[lab == k] = 1   # 제목 조각들(작은 점 · 잡음 빼고)
    core = cv2.erode(keep, np.ones((5, 5), np.uint8))
    thin = 1 - core.sum() / max(1, keep.sum())
    if core.sum() < 200: core = keep
    lf, lb = _lum(full)[core > 0], _lum(blank)[core > 0]
    c = (np.maximum(lf, lb) + .05) / (np.minimum(lf, lb) + .05)
    x0, y0, w, h = cv2.boundingRect(keep)
    g = cv2.cvtColor(blank[y0:y0 + h, x0:x0 + w], cv2.COLOR_RGB2GRAY)
    busy = float((cv2.Canny(g, 60, 160) > 0).mean())
    return {'legibP10': round(float(np.percentile(c, 10)), 2), 'legibP50': round(float(np.median(c)), 2), 'thin': round(float(thin), 2), 'busy': round(busy, 3)}
import photo1217 as PH   # 사진 틀: job['photos'](주제 사진 파일들)로 바꿔 끼움
def render(tpl, rep, fmap, seed, hide=()):
    PH.SWAP['i'] = 0
    V.C['mode'] = 'swap' if fmap else 'pass'; V.C['map'] = fmap; V.C['seed'] = seed if fmap else 0
    R_.S.update(mode='swap', rep=rep, fonts={}, canvas=None, depth=0, capture=True, hide=set(hide))
    try: V.JOBS[tpl]()
    finally: R_.S['mode'] = 'pass'; R_.S['capture'] = False; R_.S['hide'] = set(); V.C['mode'] = 'pass'; V.C['map'] = None; V.C['seed'] = 0
    return R_.S['canvas'][..., :3].copy()

for job in json.load(open(sys.argv[1]))['jobs']:
    tpl = job['tpl']; res = dict(tpl=tpl, out=job['out'])
    PH.SWAP['pool'] = [os.path.join(os.path.dirname(__file__), '../..', f) for f in job.get('photos') or []] or None
    try:
        meta = [dict(text=m['text'], m=m['size'], kind=m['kind']) for m in LT.record(tpl)]
        rep, title = R_.assign(meta, job['topic'], random.Random(job.get('seed', 1)))
        # 꼭 들어갈 정보(날짜 · 장소)가 빠졌으면, 낱말 · 덜 중요한 글이 들어간 자리부터 바꿔 넣는다(긴 글 자리 우선)
        tp = job['topic']; low = set(tp.get('k_ko', []) + tp.get('k_en', []))
        for m in job.get('must', []):
            if any(m in str(v) for v in rep.values()): continue
            slots = [k for k, v in rep.items() if k not in title and '\n' not in k and not any(x in str(v) for x in job.get('must', []))]
            slots.sort(key=lambda k: (rep[k] not in low, rep[k] == tp.get('s_ko'), -len(k)))
            if slots: rep[slots[0]] = m
        # 같은 정보가 두 자리에 들어갔거나(assign이 정보를 돌려 채움), 원래 글(숫자 · 영문)이 그대로 남은 작은 자리는 숨긴다 — 가짜 정보 · 중복 금지
        seen, extra = set(), set()
        for k in sorted({m['text'] for m in meta} | set(rep), key=lambda k: -len(k)):
            if k in title: continue
            v = str(rep.get(k, k)).strip()
            if v in seen and len(v) > 1: extra.add(k)
            elif v == k.strip() and any(c.isdigit() or ('a' <= c.lower() <= 'z') for c in v) and not any(v in str(x) for x in job.get('must', [])): extra.add(k)
            seen.add(v)
        res['hidden'] = sorted(extra)
        fmap = None
        if job.get('palette'):
            used = V.used_colors(tpl); fmap, flip = V.build_map(used, job['palette'], random.Random(job.get('seed', 1)), V.BG.get(tpl)); res['flip'] = bool(flip)
        full = render(tpl, rep, fmap, job.get('seed', 1), hide=extra)
        Image.fromarray(full).save(job['out'])
        try:
            blank = render(tpl, rep, fmap, job.get('seed', 1), hide=set(title) | extra)
            con, m = V.title_contrast(full, blank); res['titleContrast'] = round(float(con), 2)
            res.update(legibility(full, blank))
        except Exception as e: res['titleContrast'] = None; res['qaNote'] = '제목만 숨기면 틀이 깨짐 — 대비 못 잼'
        res['rep'] = {k: v for k, v in rep.items() if k in title}; res['placed'] = list(rep.values())
    except Exception as e:
        res['error'] = f'{type(e).__name__}: {str(e)[:120]}'
    print(json.dumps(res, ensure_ascii=False), flush=True)
