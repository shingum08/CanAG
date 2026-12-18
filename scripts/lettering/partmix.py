"""부품 섞기 시안(12/18 밤, 운영자: 핀 템플릿 230개로 '틀 그대로' 25장 + '부품 섞기' 25장).
틀 A의 배경 · 배치 · 장식 + 틀 B의 제목 처리(입체 · 네온 · 질감 글자 · 맵핑 글자 등)를 섞는다. 원본 틀 코드는 고치지 않는다.
방법(AI 0): remix.py가 글자를 그리는 순간을 가로채는 것을 이용해
  ① A를 새 주제로 그린 것과 제목만 비운 것을 그려 차이 = A의 제목 자리(상자)
  ② B를 같은 주제로 그린 것과 제목만 비운 것의 차이 = B의 제목 그림(투명도 포함)
  ③ 제목 비운 A 위, A의 제목 자리에 B의 제목을 맞춰 얹는다(비율 유지). 제목 색이 바탕과 안 읽히면(대비 2.5 미만) 그 짝은 버린다.
  ④ 핀 질감 마감(scripts/street/texturize.py, 살짝)
  python3 scripts/lettering/partmix.py --n 25 --seed m1218   → workspace/partmix/png, data/mix/partmix-1218.json
"""
import os, sys, json, random, subprocess
import numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
import remix2  # 모듈 목록(T104~T230) · 언어별 JOBS 처리
import remix
R_ = remix
OUT = os.path.join(R_.ROOT, 'workspace/partmix'); os.makedirs(os.path.join(OUT, 'png'), exist_ok=True)

def draw(tid, rep):
    R_.install(); J = R_.jobs(); R_.S.update(mode='swap', rep=rep, fonts={}, canvas=None); J[tid](); img = R_.S['canvas']; R_.S['mode'] = 'pass'
    return np.asarray(img).copy()

def title_layer(tid, tp, rnd_seed):
    R = json.load(open(os.path.join(R_.OUTD, 'records.json')))
    rep, title = R_.assign(R[tid], tp, random.Random(rnd_seed))
    if not title: return None
    full = draw(tid, rep)
    blank_rep = dict(rep); tt = [x if isinstance(x, str) else x['text'] for x in title]
    for s in tt: blank_rep[s] = ' '
    blank = draw(tid, blank_rep)
    d = np.abs(full.astype(np.int16) - blank.astype(np.int16)).max(2)
    m = (d > 28).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    keep = np.zeros_like(m)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] > 400: keep[lab == i] = 1
    if keep.sum() < 3000: return None
    ys, xs = np.where(keep); box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    return dict(full=full, blank=blank, mask=keep, box=box, rep=rep, title=tt)

def lum(c): c = np.asarray(c, float) / 255; c = np.where(c <= .03928, c / 12.92, ((c + .055) / 1.055) ** 2.4); return .2126 * c[..., 0] + .7152 * c[..., 1] + .0722 * c[..., 2]
def contrast(a, b): x, y = max(lum(a), lum(b)), min(lum(a), lum(b)); return (x + .05) / (y + .05)

def compose(A, B):
    x0, y0, x1, y1 = B['box']; crop = B['full'][y0:y1, x0:x1]; alpha = cv2.GaussianBlur(B['mask'][y0:y1, x0:x1].astype(np.float32), (5, 5), 0)
    ax0, ay0, ax1, ay1 = A['box']; aw, ah = ax1 - ax0, ay1 - ay0
    # A의 제목 자리보다 조금 넓게(최대 화면 폭 90%)
    cw, ch = crop.shape[1], crop.shape[0]; H, W = A['blank'].shape[:2]
    s = min(max(aw * 1.1, W * .5) / cw, max(ah * 1.1, H * .18) / ch, W * .9 / cw, H * .6 / ch)
    nw, nh = max(1, int(cw * s)), max(1, int(ch * s))
    crop = cv2.resize(crop, (nw, nh), interpolation=cv2.INTER_AREA); alpha = cv2.resize(alpha, (nw, nh))
    cx, cy = (ax0 + ax1) // 2, (ay0 + ay1) // 2; px, py = int(np.clip(cx - nw / 2, 0, W - nw)), int(np.clip(cy - nh / 2, 0, H - nh))
    under = A['blank'][py:py + nh, px:px + nw].astype(np.float32)
    tcol = (crop.astype(np.float32) * alpha[..., None]).sum((0, 1)) / max(alpha.sum(), 1); bcol = under.reshape(-1, 3).mean(0)
    c = contrast(tcol, bcol)
    out = A['blank'].astype(np.float32).copy(); out[py:py + nh, px:px + nw] = under * (1 - alpha[..., None]) + crop.astype(np.float32) * alpha[..., None]
    return out.clip(0, 255).astype(np.uint8), c

def main(n=25, seed='m1218'):
    rnd = random.Random(seed)
    R = json.load(open(os.path.join(R_.OUTD, 'records.json'))); P = set(json.load(open(os.path.join(R_.OUTD, 'photo_tpl.json'))))
    pool = [t for t in R if R[t] and t not in P]
    tps = R_.load_topics(); rnd.shuffle(tps)
    man = []; tries = 0
    while len(man) < n and tries < n * 14 and tps:
        tries += 1; tp = tps.pop(); a, b = rnd.sample(pool, 2)
        try:
            A = title_layer(a, tp, f'{seed}-{tries}'); B = title_layer(b, tp, f'{seed}-{tries}')
        except Exception as e:
            print('건너뜀', a, b, str(e)[:60]); continue
        if not A or not B: tps.insert(0, tp); continue
        # 판이 너무 비면(제목이 디자인의 전부인 틀) A로 쓰지 않는다: 제목 자리 밖의 윤곽 밀도
        ed = cv2.Canny(cv2.cvtColor(A['blank'], cv2.COLOR_RGB2GRAY), 60, 160); x0, y0, x1, y1 = A['box']; ed[y0:y1, x0:x1] = 0
        if ed.mean() < 3.5: print('판이 빔', a, round(float(ed.mean()), 1)); tps.insert(0, tp); continue
        bx0, by0, bx1, by1 = B['box']
        if (bx1 - bx0) * (by1 - by0) < 0.04 * B['full'].shape[0] * B['full'].shape[1]: print('제목 작음', b); tps.insert(0, tp); continue
        img, c = compose(A, B)
        if c < 2.5: print('대비 낮음', a, b, round(c, 2)); tps.insert(0, tp); continue
        i = len(man) + 1; name = f'x{i:02d}-{a}+{b}'
        raw = os.path.join(OUT, 'png', name + '-raw.png'); Image.fromarray(img).save(raw)
        subprocess.run(['python3', 'scripts/street/texturize.py', raw, os.path.join(OUT, 'png', name + '.png'), '--paper', '.22', '--stamps', '18', '--seed', str(i)], cwd=R_.ROOT, check=True)
        os.remove(raw)
        man.append(dict(no=i, file=name + '.png', base=a, title_from=b, topic=tp['topic'], cat=tp['cat'], contrast=round(float(c), 2), title=A['title']))
        print(i, name, tp['topic'], round(float(c), 2), flush=True)
    json.dump(man, open(os.path.join(OUT, 'manifest.json'), 'w'), ensure_ascii=False, indent=1)
    json.dump(man, open(os.path.join(R_.ROOT, 'data/mix/partmix-1218.json'), 'w'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    a = sys.argv[1:]; kv = dict(zip(a[0::2], a[1::2]))
    main(int(kv.get('--n', 25)), kv.get('--seed', 'm1218'))
