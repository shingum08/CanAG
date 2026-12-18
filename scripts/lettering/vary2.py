"""핀 템플릿 '진짜 변형' 2차(12/19). 1차(vary.py, 그림 픽셀을 오려 붙이기)는 글자가 뭉개지고 판이 깨져 버리고,
틀 코드가 그림을 그리는 순간에 색과 무작위 모양을 바꾸는 방식으로 바꿨다. 원본 틀 코드는 고치지 않는다.

한 장 = 판 틀 A 하나(+ 배색 틀 B 하나). 50장 동안 같은 틀은 한 번만 쓴다(A든 B든). 주제도 한 번씩만.
  - 주제: data/mix/tpl_fits.json에서 A에 어울리는 주제만. 글은 remix.assign이 주제 문구로 바꾼다.
  - 색: 틀이 쓰는 모든 색(hexc)을 가로채 새 배색으로 바꾼다. 밝기(명도)는 원본 관계를 그대로 두거나 통째로 뒤집어(밝은 판 ↔ 어두운 판) 글자 대비를 지킨다.
       배색은 (가) 주제에 맞춘 분위기 카드, 또는 (나) 같은 주제가 어울리는 다른 틀 B가 실제로 쓰는 색 — 두 레퍼런스를 섞는 것.
  - 모양: 무작위 씨앗(꽃잎 · 종이 · 불티 · 잡음의 모양과 자리)을 바꿔 다시 그린다.
  - 검사: 같은 틀 원본과 '다른 정도'(구조 + 색) 35% 미만이면 버린다. 제목 대비 3 미만이면 버린다.
  python3 scripts/lettering/vary2.py --n 50 --seed v2a
"""
import os, sys, json, random, importlib, re
import numpy as np, cv2
from PIL import Image
from skimage.color import rgb2lab, lab2rgb
from skimage.metrics import structural_similarity as ssim
sys.path.insert(0, os.path.dirname(__file__))
import remix2, remix as R_
R_.MODS = [importlib.import_module(m) for m in ['b100a', 'b100b', 'b100c', 'b100d', 'b100e', 'b100f']] + R_.MODS
import collage
ROOT = R_.ROOT
OUT = os.path.join(ROOT, 'workspace/vary2'); os.makedirs(os.path.join(OUT, 'png'), exist_ok=True)
FITS = {k: v for k, v in json.load(open(os.path.join(ROOT, 'data/mix/tpl_fits.json'))).items() if not k.startswith('_')}
REC = {**json.load(open(os.path.join(ROOT, 'workspace/remix/records.json'))), **json.load(open(os.path.join(ROOT, 'workspace/remix2/records.json')))}
PAL = json.load(open(os.path.join(ROOT, 'workspace/mix50/topic_palettes.json')))
TOPICS = {t['topic']: t for t in R_.load_topics()}

# ---------- 색 · 씨앗 가로채기 ----------
C = dict(mode='pass', used={}, map=None, seed=0)
_hexc = collage.hexc
def hx2rgb(c): return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
def my_hexc(c):
    if isinstance(c, str) and re.fullmatch(r'#[0-9a-fA-F]{6}', c):
        c = c.lower()
        if C['mode'] == 'record':
            if not C['used']: C['first'] = c
            C['used'][c] = C['used'].get(c, 0) + 1
        elif C['mode'] == 'swap' and C['map'] is not None: return C['map'](c)
    return _hexc(c)
_rng = np.random.default_rng
def my_rng(seed=None, *a, **k):
    if C['mode'] == 'swap' and C['seed'] and isinstance(seed, (int, np.integer)): seed = int(seed) * 7919 + C['seed']
    return _rng(seed, *a, **k)
def install():
    R_.install()
    import fonts12, fonts17, kit
    for m in [collage, fonts12, fonts17, kit] + R_.MODS + [sys.modules[n] for n in list(sys.modules) if n.startswith(('photo1217', 'fonts17b', 'b1'))]:
        if getattr(m, 'hexc', None) is _hexc: m.hexc = my_hexc
    np.random.default_rng = my_rng
install()
JOBS = R_.jobs()
for _m in R_.MODS[:6]:   # b100a~f(T39~T103)는 JOBS 이름에 'ko'가 없어 remix2 목록에서 빠져 있었다
    for _k, _v in getattr(_m, 'JOBS', {}).items(): JOBS.setdefault(_k, _v)
_sw0 = R_._sw
def my_sw(text, font, kind):
    if R_.S['mode'] == 'record' and not R_.S['depth'] and isinstance(text, str) and font is not None:
        C.setdefault('fonts', {})[text] = getattr(font, 'path', font)
    return _sw0(text, font, kind)
R_._sw = my_sw

def run_tpl(tid, rep, mode='pass'):
    C['mode'] = mode; R_.S.update(mode='swap', rep=rep, fonts={}, canvas=None)
    try: JOBS[tid]()
    finally: R_.S['mode'] = 'pass'; m = C['mode']; C['mode'] = 'pass'
    return R_.S['canvas'][..., :3].copy()

def lab(c): return rgb2lab((hx2rgb(c) / 255)[None, None])[0, 0]
def chroma(l): return float(np.hypot(l[1], l[2]))
def hue(l): return float(np.degrees(np.arctan2(l[2], l[1])) % 360)

def build_map(used, pal, rnd, bg0=None):
    """원본 색 → 새 색. 원본 밝기(L)를 지키거나 통째로 뒤집고, 색감(a, b)은 새 배색에서 가져온다."""
    labs = {c: lab(c) for c in used}
    bg0 = bg0 or (max(used, key=lambda c: used[c]) if used else '#ffffff')
    pl = [lab(c) for c in pal]; bgn = pl[0]
    flip = (labs[bg0][0] > 55) != (bgn[0] > 55)
    chrom_new = sorted([p for p in pl if chroma(p) > 18], key=lambda p: -chroma(p)) or [pl[-1]]
    # 원본 유채색을 색상(hue) 묶음으로 나누고, 많이 쓴 묶음부터 새 배색의 유채색에 짝짓는다
    groups = []
    for c in sorted([c for c in used if chroma(labs[c]) > 15], key=lambda c: -used[c]):
        h = hue(labs[c]); g = next((g for g in groups if min(abs(h - g['h']), 360 - abs(h - g['h'])) < 35), None)
        if g: g['cs'].append(c)
        else: groups.append(dict(h=h, cs=[c]))
    tgt = {}
    off = rnd.randrange(len(chrom_new))
    for i, g in enumerate(groups):
        t = chrom_new[(i + off) % len(chrom_new)]
        for c in g['cs']: tgt[c] = t
    tint = bgn if chroma(bgn) < 30 else bgn * np.array([1, .25, .25])
    cache = {}
    def f(c):
        if c in cache: return cache[c]
        l0 = labs.get(c) if c in labs else lab(c)
        L = 100 - l0[0] if flip else l0[0]
        if c in tgt or chroma(l0) > 15:
            t = tgt.get(c, chrom_new[0]); k = min(1.15, max(.6, chroma(l0) / max(chroma(t), 1)))
            ab = t[1:] * k
        else:
            ab = tint[1:] * .35 * (1 if chroma(tint) > 4 else 0)
        rgb = lab2rgb(np.array([[[L, ab[0], ab[1]]]]))[0, 0] * 255
        cache[c] = rgb.astype(np.float32); return cache[c]
    return f, flip

def diff_pct(a, b):
    g = lambda im: cv2.cvtColor(cv2.resize(im, (150, 200)), cv2.COLOR_RGB2GRAY)
    s = ssim(g(a), g(b), data_range=255)
    h = lambda im: cv2.normalize(cv2.calcHist([cv2.resize(im, (150, 200))], [0, 1, 2], None, [6, 6, 6], [0, 256] * 3), None, 1, 0, cv2.NORM_L1).flatten()
    hi = np.minimum(h(a), h(b)).sum()
    return round(float(100 * (.5 * (1 - max(s, 0)) + .5 * (1 - hi))), 1)

def title_contrast(full, blank, img=None):
    img = full if img is None else img
    m = (np.abs(full.astype(np.int16) - blank.astype(np.int16)).max(2) > 28).astype(np.uint8)
    if m.sum() < 2000: return 0, None
    n, lab_, st, _ = cv2.connectedComponentsWithStats(m)
    big = 1 + np.argmax(st[1:, 4]); mm = (lab_ == big).astype(np.uint8)
    ring = cv2.dilate(mm, np.ones((21, 21), np.uint8)) - cv2.dilate(mm, np.ones((5, 5), np.uint8))
    a = img[mm > 0].astype(np.float32).mean(0); b = img[ring > 0].astype(np.float32).mean(0)
    lu = lambda c: (lambda x: .2126 * x[0] + .7152 * x[1] + .0722 * x[2])(np.where(c / 255 <= .03928, c / 255 / 12.92, ((c / 255 + .055) / 1.055) ** 2.4))
    x, y = max(lu(a), lu(b)), min(lu(a), lu(b)); return (x + .05) / (y + .05), mm

def reflow(full, blank, rnd):
    """판(글 뺀 그림)만 뒤집거나 돌리고 글은 제자리에 다시 얹는다. 글 뒤 바탕이 원래와 비슷할 때만(글이 놓인 자리가 망가지지 않게)."""
    m = (np.abs(full.astype(np.int16) - blank.astype(np.int16)).max(2) > 12).astype(np.uint8)
    m = cv2.dilate(m, np.ones((9, 9), np.uint8)); a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 2)[..., None]
    opts = [('좌우 뒤집기', blank[:, ::-1]), ('위아래 뒤집기', blank[::-1]), ('반 바퀴 돌리기', blank[::-1, ::-1])]; rnd.shuffle(opts)
    for name, pb in opts:
        if m.sum() == 0: break
        d = np.abs(pb.astype(np.int16) - blank.astype(np.int16)).max(2) > 40
        n_, lab_ = cv2.connectedComponents(cv2.dilate(m, np.ones((31, 31), np.uint8)))
        if all(d[(lab_ == k) & (m > 0)].mean() < .15 for k in range(1, n_) if ((lab_ == k) & (m > 0)).any()):
            return (pb * (1 - a) + full * a).clip(0, 255).astype(np.uint8), name
    return full, '그대로'

BG = {}
def used_colors(tid):
    C['used'] = {}; C['first'] = None; run_tpl(tid, {}, 'record'); BG[tid] = C['first']; return dict(C['used'])

FONT_CACHE = {}
def title_font(tid):
    """틀의 제목 글꼴(가장 큰 글자 역할의 글꼴). 글꼴 감성을 빌려 올 때 쓴다."""
    if tid in FONT_CACHE: return FONT_CACHE[tid]
    C['fonts'] = {}; R_.S.update(mode='record', rec=[], meta=[]); 
    try: JOBS[tid]()
    finally: R_.S['mode'] = 'pass'
    meta = sorted([m for m in R_.S['meta'] if m['kind'] in ('T', 'tm', 'text_mask') and R_.HANGUL.search(m['text'])], key=lambda m: -m['m'])
    f = None
    for m in meta[:3]:
        f0 = C['fonts'].get(m['text'])
        if isinstance(f0, str): f = os.path.basename(f0).replace('.ttf', '').replace('.otf', ''); break
    FONT_CACHE[tid] = f; return f

def palette_of(tid):
    u = used_colors(tid); bg = BG.get(tid) or max(u, key=u.get)
    return [bg] + sorted([c for c in u if c != bg], key=lambda c: -u[c])[:5]

def main(n, seed):
    """한 장 = 틀(배치 · 판)은 B, 제목 글꼴 감성은 A, 색감은 C. 세 틀은 같은 주제가 어울리는 것끼리만(분위기 통일).
    겹침: 틀(B)은 50장에서 한 번씩. 글꼴 출처(A) · 색 출처(C)도 각자 역할 안에서 한 번씩."""
    rnd = random.Random(seed)
    pool = [t for t in FITS if REC.get(t) and t in JOBS]; rnd.shuffle(pool)
    used_b, used_a, used_c, used_topics, man = set(), set(), set(), set(), []
    mf = os.path.join(OUT, 'manifest.json')
    if RESUME and os.path.exists(mf):   # 이어서 만들기: 이미 쓴 틀 · 글꼴 · 색 · 주제는 다시 안 쓴다
        man = json.load(open(mf))
        for x in man:
            used_b.add(x['frame']); used_topics.add(x['topic'])
            x['font_from'] and used_a.add(x['font_from']); not str(x['color_from']).startswith('mood') and used_c.add(x['color_from'])
    pool = [t for t in pool if t not in used_b]
    for B in list(pool):
        if B in used_b: continue
        if len(man) >= n: break
        topics = [t for t in FITS[B] if t in TOPICS and t not in used_topics]
        if not topics: continue
        tp = TOPICS[rnd.choice(topics)]
        same = lambda t: t != B and (tp['topic'] in FITS.get(t, []) or set(FITS.get(t, [])) & set(FITS[B]))
        try:
            fB = title_font(B)
            A = next((t for t in sorted([t for t in pool if same(t) and t not in used_a], key=lambda t: (tp['topic'] not in FITS[t], rnd.random()))
                      if (title_font(t) and title_font(t) != fB)), None)
            Cs = sorted([t for t in pool if same(t) and t != A and t not in used_c], key=lambda t: (tp['topic'] not in FITS[t], rnd.random()))
            ua = used_colors(B); colorful = any(chroma(lab(c)) > 25 for c in ua)
            Cc, pal = None, None
            for t in Cs[:8]:   # 원본이 유채색이면 색 출처도 유채색이어야(무채색 판으로 바뀌어 분위기가 죽지 않게)
                pp = palette_of(t)
                if len(pp) >= 3 and (not colorful or any(chroma(lab(c)) > 25 for c in pp)): Cc, pal = t, pp; break
            if not pal or len(pal) < 3:
                Cc = None
                for mc in PAL.get(tp['topic'], []):
                    p = mc.get('p', {}); pal = [p[k] for k in ('bg', 'ink', 'accent', 'support', 'third') if p.get(k)]
                    if len(pal) >= 3 and (not colorful or any(chroma(lab(c)) > 25 for c in pal)): break
                else: print('맞는 배색 없음', B); continue
            rep, title = R_.assign(REC[B], tp, random.Random(f'{seed}-{B}'))
            tt = [x if isinstance(x, str) else x['text'] for x in (title or [])]
            from collections import Counter
            orig_cnt = Counter(x['text'] for x in REC[B]); new_cnt = Counter(rep.get(t_, t_) for t_ in orig_cnt)
            dup = [v for v, k in new_cnt.items() if k > 1 and len(v.strip()) >= 4]
            if dup: print('같은 문구 반복', B, dup[:2]); continue
            fonts = {}
            if A:
                fa = title_font(A); kinds = {x['text']: x['kind'] for x in REC[B]}
                for t_ in tt:
                    if kinds.get(t_) in ('T', 'tm', 'text_mask') and R_.covers(fa, rep.get(t_, t_)):
                        fonts[t_] = fa + '.ttf' if kinds[t_] == 'text_mask' else fa
            ua = used_colors(B)
            fmap, flip = build_map(ua, pal, rnd, BG.get(B)); C['map'] = fmap; C['seed'] = rnd.randint(1, 10 ** 6)
            R_.S['fonts'] = fonts
            full = run_tpl3(B, rep, fonts)
            br = {x['text']: ' ' for x in REC[B]}   # 판만: 모든 글을 비운다(뒤집을 때 글이 같이 뒤집히지 않게)
            blank = run_tpl3(B, br, fonts)
            C['map'] = None; C['seed'] = 0
            orig = run_tpl(B, {}, 'pass')
        except Exception as e:
            C['map'] = None; C['seed'] = 0
            print('건너뜀', B, type(e).__name__, str(e)[:80]); continue
        out, how = reflow(full, blank, rnd)
        con, tm_ = title_contrast(full, blank, out)
        dp = diff_pct(out, orig)
        if con < 3: print('제목 대비 부족', B, round(con, 2)); continue
        if dp < 35: print('원본과 비슷함', B, dp); continue
        if tm_ is None or tm_.sum() < 6000: print('제목이 너무 작거나 안 그려짐', B); continue
        used_b.add(B); used_topics.add(tp['topic']); A and used_a.add(A); Cc and used_c.add(Cc)
        i = len(man) + 1; name = f'v{i:02d}-{B}'
        Image.fromarray(out).save(os.path.join(OUT, 'png', name + '.png'))
        man.append(dict(no=i, file=name + '.png', frame=B, font_from=A if fonts else None, font=title_font(A) if fonts else fB, color_from=Cc or 'mood:' + str(PAL.get(tp['topic'], [{}])[0].get('id')),
                        topic=tp['topic'], flip=bool(flip), layout=how, seed=C['seed'], contrast=round(float(con), 2), diff=float(dp)))
        print(i, name, tp['topic'], '글꼴', A if fonts else '-', '색', Cc, how, '대비', round(con, 1), '다른 정도', dp, flush=True)
    json.dump(man, open(os.path.join(OUT, 'manifest.json'), 'w'), ensure_ascii=False, indent=1)

def run_tpl3(tid, rep, fonts):
    C['mode'] = 'swap'; R_.S.update(mode='swap', rep=rep, fonts=fonts, canvas=None)
    try: JOBS[tid]()
    finally: R_.S['mode'] = 'pass'; C['mode'] = 'pass'
    return R_.S['canvas'][..., :3].copy()

RESUME = '--resume' in sys.argv
if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if x != '--resume']; kv = dict(zip(a[0::2], a[1::2]))
    main(int(kv.get('--n', 50)), kv.get('--seed', 'v2a'))
