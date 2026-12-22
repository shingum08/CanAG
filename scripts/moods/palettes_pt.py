"""PT 레퍼런스 배색 (AI 0). 운영자가 보낸 PT 템플릿 캡처(workspace/pt-ref/cNN/*.png)에서 배색을 재고,
창고에 이미 있는 배색(data/moods/palettes*.json + library/moods 카드)과 비교해 비슷한 것이 없는 조합만 남긴다.
- 사진 · 글자 가장자리처럼 자잘한 곳은 빼고 "평평한 면"(바탕 · 판 · 띠 · 도형) 픽셀만 센다.
- 대표색은 k-평균 6개(scripts/moods/palettes.mjs 와 같은 방식) + 채도 높은 픽셀끼리 다시 찾은 강조색(넓이가 작아도 남김). 역할(bg/ink/accent/support)도 같은 규칙.
- 비교: Lab 거리(ΔE76)를 색 넓이의 제곱근으로 가중 평균(바탕 한 색이 거리를 다 차지하지 않게), 양쪽 방향의 평균. 가장 가까운 기존 배색과의 거리가 GAP 이상이면 '새 조합'.
결과: data/moods/palettes-pt.json (운영자 결정 12/18: 원본에서 우리에게 없는 색 조합은 창고에 추가)
사용: python3 scripts/moods/palettes_pt.py [--gap 12]
"""
import glob, json, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
GAP = float(sys.argv[sys.argv.index('--gap') + 1]) if '--gap' in sys.argv else 10.0


def lab(rgb):
    c = np.asarray(rgb, float) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = c @ M.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def flat_pixels(path, size=480):
    im = np.asarray(Image.open(path).convert('RGB').resize((size, int(size * 9 / 16))), float)
    g = im.mean(2)
    # 5×5 이웃의 밝기 흔들림이 작은 곳 = 평평한 면
    pad = np.pad(g, 2, mode='edge')
    win = np.stack([pad[y:y + g.shape[0], x:x + g.shape[1]] for y in range(5) for x in range(5)])
    std = win.std(0)
    m = std < 4.0
    return im[m]


def kmeans(px, k=6, it=15):
    px = px[np.linspace(0, len(px) - 1, min(len(px), 40000)).astype(int)]
    order = np.argsort(px.sum(1))
    cs = px[order[((np.arange(k) + 0.5) * len(px) / k).astype(int)]].copy()
    for _ in range(it):
        d = ((px[:, None, :] - cs[None]) ** 2).sum(2)
        lb = d.argmin(1)
        for j in range(k):
            if (lb == j).any(): cs[j] = px[lb == j].mean(0)
    share = np.bincount(lb, minlength=k) / len(px)
    out = [(cs[j], share[j]) for j in range(k) if share[j] > 0.006]
    # 아주 가까운 두 색은 합친다
    merged = []
    for c, s in sorted(out, key=lambda x: -x[1]):
        for m in merged:
            if np.linalg.norm(lab(c) - lab(m[0])) < 6: m[1] += s; break
        else: merged.append([c, s])
    return [(np.round(c).astype(int), float(s)) for c, s in merged]


hexs = lambda c: '#' + ''.join(f'{int(max(0, min(255, v))):02x}' for v in c)
def L(c):
    c = np.asarray(c, float) / 255; c = np.where(c <= 0.03928, c / 12.92, ((c + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
def CR(a, b):
    x, y = sorted([L(a), L(b)], reverse=True); return (x + 0.05) / (y + 0.05)
def sat(c):
    mx, mn = max(c), min(c); return (mx - mn) / mx if mx else 0


def roles(cols):
    byL = sorted(cols, key=lambda c: -L(c[0])); light, dark = byL[0], byL[-1]
    tone = 'light' if light[1] >= dark[1] else 'dark'; bg = light if tone == 'light' else dark
    rest = [c for c in cols if c is not bg]
    ink = max(rest, key=lambda c: CR(c[0], bg[0])) if rest else None
    ink_rgb = ink[0] if ink is not None else (np.array([20, 20, 20]) if tone == 'light' else np.array([245, 245, 240]))
    if CR(ink_rgb, bg[0]) < 7: ink_rgb = np.array([17, 17, 17]) if tone == 'light' else np.array([246, 244, 238])
    rest2 = [c for c in rest if c is not ink]
    accent = max(rest2, key=lambda c: sat(c[0])) if rest2 else (ink or bg)
    support = next((c for c in rest2 if c is not accent), accent)
    return {'tone': tone, 'bg': hexs(bg[0]), 'ink': hexs(ink_rgb), 'accent': hexs(accent[0]), 'support': hexs(support[0]),
            'inkContrast': round(CR(ink_rgb, bg[0]), 1), 'accentContrast': round(CR(accent[0], bg[0]), 1)}


def pal_lab(colors):
    rgb = np.array([[int(c['hex'][i:i + 2], 16) for i in (1, 3, 5)] for c in colors])
    w = np.sqrt(np.array([c.get('share', 1 / len(colors)) for c in colors], float)); return lab(rgb), w / w.sum()


def dist(a, b):
    (la, wa), (lb, wb) = a, b
    d = np.linalg.norm(la[:, None] - lb[None], axis=2)
    return float((d.min(1) * wa).sum() + (d.min(0) * wb).sum()) / 2


# 기존 창고 배색
existing = []
for f in ['data/moods/palettes.json', 'data/moods/palettes-wada.json']:
    for p in json.load(open(os.path.join(ROOT, f))): existing.append((p['id'], pal_lab(p['colors'])))
for f in glob.glob(os.path.join(ROOT, 'library/moods/*.json')):
    m = json.load(open(f))
    if m.get('from') == 'rule' and m.get('palette', {}).get('colors'): existing.append((m['id'], pal_lab(m['palette']['colors'])))

cards = {c['id']: c for c in json.load(open(os.path.join(ROOT, 'data/pt/concepts.json')))['concepts']}
out, report, allp = [], [], []
for d in sorted(glob.glob(os.path.join(ROOT, 'workspace/pt-ref/c*'))):
    cid = os.path.basename(d)
    px = np.concatenate([flat_pixels(f) for f in sorted(glob.glob(d + '/*.png'))])
    cols = kmeans(px)
    # 넓이는 작아도 눈에 띄는 강조색(제목 낱말 · 선 · 꼬리표)을 따로 찾는다: 채도 높은 평평한 픽셀끼리 다시 k-평균
    mx, mn = px.max(1), px.min(1); chroma = (mx > 60) & ((mx - mn) / np.maximum(mx, 1) > 0.3)
    if chroma.sum() > 300:
        frac = chroma.mean()
        for c, s in kmeans(px[chroma], k=4):
            if s < 0.12: continue
            if min(np.linalg.norm(lab(c) - lab(o[0])) for o in cols) < 12: continue
            cols.append((c, max(0.015, s * frac)))
    if len(cols) < 3: continue
    colors = [{'hex': hexs(c), 'share': round(s, 3)} for c, s in cols]
    me = pal_lab(colors)
    allp.append({'id': cid, 'colors': colors})
    near_id, near = min(((i, dist(me, e)) for i, e in existing), key=lambda x: x[1])
    # 이번에 새로 넣은 것끼리도 겹치지 않게
    dup = min([dist(me, pal_lab(o['colors'])) for o in out] or [99])
    new = near >= GAP and dup >= GAP
    report.append((cid, round(near, 1), near_id, round(dup, 1), new))
    if not new: continue
    name = cards.get(cid, {}).get('name', cid)
    out.append({'id': f'pt-{cid}', 'query': f'PT 레퍼런스 {cid}', 'colors': colors, 'roles': roles(cols),
                'meanSat': round(sum(sat(c) * s for c, s in cols), 2), 'nearest': {'id': near_id, 'deltaE': round(near, 1)},
                'artwork': {'id': cid, 'title': f'PT 레퍼런스 {cid} · {name}', 'artist': '원본 제작자 확인 필요', 'date': cards.get(cid, {}).get('received', '2026-12-18') + ' 받음',
                            'url': None, 'license': '확인 필요 — 운영자가 보낸 캡처(miricanvas.com 표시)의 배색 값만 기록. 글 · 그림 · 로고는 넣지 않음',
                            'credit': f'운영자 제공 PT 템플릿 캡처 {cid}에서 평평한 면의 색을 코드로 잼'}})

json.dump(out, open(os.path.join(ROOT, 'data/moods/palettes-pt.json'), 'w'), ensure_ascii=False, indent=1)
json.dump(allp, open(os.path.join(ROOT, 'workspace/pt/palettes-measured.json'), 'w'), indent=1)  # 확인용(커밋 안 함)
for r in report: print(*r)
print('새 조합', len(out), '/', len(report), '기준 ΔE', GAP)
