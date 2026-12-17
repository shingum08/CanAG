"""틀 × 주제 무작위 시안(12/17 오후). 이미 만든 글자 템플릿(T39~T103) 함수를 그대로 돌리되,
글자를 그리는 순간을 가로채 글의 역할(제목·부제·정보·항목)을 크기로 찾아 새 주제 문구로 바꾼다.
변형: 색상 돌리기, 제목 글꼴 바꾸기. 원본 틀 코드는 고치지 않는다.
  python3 scripts/lettering/remix.py record            # 틀마다 글자 목록 기록(workspace/remix/records.json)
  python3 scripts/lettering/remix.py run --n 100 --seed r1217   # 100장 뽑기 → workspace/remix/png
  python3 scripts/lettering/remix.py one t39 카페 [hue] [font]   # 한 장 시험
"""
import os, sys, re, json, math, random, importlib
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(__file__))
from fontTools.ttLib import TTFont
import collage, fonts12, fonts17, kit

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
OUTD = os.path.join(ROOT, 'workspace/remix'); os.makedirs(os.path.join(OUTD, 'png'), exist_ok=True)
FD = collage.FD
MODS = [importlib.import_module(m) for m in ['b100a', 'b100b', 'b100c', 'b100d', 'b100e', 'b100f']]
# 사진이 특정 주제에 묶인 틀(서핑·젤리 등), 명함(개인 정보 자리)은 무작위에서 뺀다
SKIP = {'t49', 't50', 't69', 't70', 't71', 't76', 't92', 't55', 't80', 't100', 't78', 't86'}
MENU_ONLY = {'t47', 't74', 't89'}
NO_FOOD = {'t48'}  # 인물 사진 틀에 음식 주제 금지
FOOD = {'카페', '식당', '베이커리', '맛집', '먹방', '요리 레시피', '분식', '중식당', '일식당', '피자·파스타', '치킨 전문점', '아이스크림 가게', '주스·스무디', '시음회'}
HANGUL = re.compile('[\uac00-\ud7a3\u3131-\u318e]')

def load_topics():
    out = []
    for l in open(os.path.join(ROOT, 'data/remix/topics100.txt'), encoding='utf8'):
        if not l.strip() or l.startswith('#'): continue
        c = l.rstrip('\n').split('|')
        out.append(dict(cat=c[0], topic=c[1], t_ko=c[2], t_en=c[3], s_ko=c[4], s_en=c[5], i_ko=c[6].split(';'), i_en=c[7].split(';'), k_ko=c[8].split(','), k_en=c[9].split(',')))
    return out

# ---------- 글꼴 글자 확인 ----------
_cmap = {}
def cmap(path):
    if path not in _cmap:
        try: _cmap[path] = set(TTFont(path, fontNumber=0)['cmap'].getBestCmap().keys())
        except Exception: _cmap[path] = None
    return _cmap[path]
def fpath(font):
    if hasattr(font, 'path'): return font.path
    if os.path.isabs(font): return font
    return os.path.join(FD, font if font.endswith('.ttf') else font + '.ttf')
SUBS = {'·': [',', '|', '-'], '—': ['-'], '–': ['-'], "'": ['’', ''], '’': ["'", ''], '&': ['+', 'AND'], '%': ['%'], '/': ['-']}
def clean(text, font):
    cm = cmap(fpath(font))
    if not cm: return text
    out = ''
    for ch in text:
        if ch in '\n ' or ord(ch) in cm: out += ch; continue
        for s in SUBS.get(ch, []):
            if all(ord(x) in cm for x in s): out += s; break
        else: out += ''
    return re.sub(' +', ' ', out)
def covers(font, text): cm = cmap(fpath(font)); return cm is not None and all(ord(c) in cm for c in text if c not in '\n ')

# ---------- 가로채기 ----------
S = dict(mode='pass', depth=0, rec=None, rep={}, fonts={}, canvas=None)
def _sw(text, font, kind):
    """바꿀 글자와 글꼴. 바깥 호출일 때만 바꾼다."""
    if S['depth'] or not isinstance(text, str): return text, font
    if S['mode'] == 'record':
        S['rec'].append(text); return text, font
    if S['mode'] == 'swap' and text in S['rep']:
        nf = S['fonts'].get(text, font)
        new = S['rep'][text]
        if nf is not font and not covers(nf, new): nf = font
        return clean(new, nf), nf
    return text, font

def meta(text, metric, kind):
    if S['mode'] == 'record' and not S['depth'] and isinstance(text, str): S['meta'].append(dict(text=text, m=float(metric), kind=kind))

ORIG = {}
def wrap(name, fn, kind):
    def w(*a, **k):
        a = list(a)
        if kind == 'T':  # T(cv, text, x, y, size, color, font, anchor, track)
            text, size, font = a[1], a[4], a[6] if len(a) > 6 else k.get('font')
            meta(text, size, kind); nt, nf = _sw(text, font, kind)
            if nt != text or nf != font:
                f0 = ImageFont.truetype(fpath(font), size); w0 = max(f0.getlength(l) for l in text.split('\n')) or 1
                f1 = ImageFont.truetype(fpath(nf), size); w1 = max(f1.getlength(l) for l in nt.split('\n')) or 1
                lim = max(w0 * 1.15, 0)
                if w1 > lim: a[4] = max(int(size * lim / w1), int(size * .4), 8)
                a[1] = nt
                if len(a) > 6: a[6] = nf
                else: k['font'] = nf
        elif kind in ('tm', 'text_mask'):  # (text, font, box, ...)
            text, font, box = a[0], a[1], a[2]; meta(text, box[3] * 1.3, kind)
            nt, nf = _sw(text, font, kind); a[0] = nt
            if nf != font: a[1] = nf if kind == 'tm' or nf.endswith('.ttf') else nf + '.ttf'
        elif kind in ('circle_text', 'path_text'):  # circle(text, cx, cy, r, size, font) / path(text, fn, size, font)
            text = a[0]; si = 4 if kind == 'circle_text' else 2; meta(text, a[si] * .6, kind)
            nt, nf = _sw(text, a[si + 1] if len(a) > si + 1 else k.get('font'), kind); a[0] = nt
        elif kind == 'para':  # para(cv, text, x, y, size, color, font, width)
            text = a[1]; meta(text, a[4], kind); nt, nf = _sw(text, a[6], kind); a[1] = nt
        elif kind == 'small':  # small(cv, text, x, y, size, color, font)
            text = a[1]; meta(text, a[4], kind); nt, nf = _sw(text, a[6] if len(a) > 6 else k.get('font', 'IBMPlexSansKR-SemiBold.ttf'), kind)
            if nt != text:
                f = a[6] if len(a) > 6 else k.get('font', 'IBMPlexSansKR-SemiBold.ttf'); f0 = ImageFont.truetype(fpath(f), a[4])
                w0 = max(f0.getlength(l) for l in text.split('\n')) or 1; w1 = max(f0.getlength(l) for l in nt.split('\n')) or 1
                if w1 > w0 * 1.15: a[4] = max(int(a[4] * w0 * 1.15 / w1), 8)
            a[1] = nt
        S['depth'] += 1
        try: return fn(*a, **k)
        finally: S['depth'] -= 1
    return w

def install():
    if ORIG: return
    names = dict(T='T', tm='tm', text_mask='text_mask', circle_text='circle_text', path_text='path_text', para='para', small='small')
    mods = [collage, fonts12, fonts17, kit] + MODS
    for nm, kind in names.items():
        src = next((getattr(m, nm) for m in mods if hasattr(m, nm)), None)
        if src is None: continue
        ORIG[nm] = src; w = wrap(nm, src, kind)
        for m in mods:
            if hasattr(m, nm): setattr(m, nm, w)
    # 틀 안에서 PIL로 바로 쓴 글(돌린 글 등)
    t0 = ImageDraw.ImageDraw.text
    def ptext(self, xy, text, fill=None, font=None, *a, **k):
        if S['depth'] or not isinstance(text, str) or len(text) <= 1: return t0(self, xy, text, fill, font, *a, **k)
        meta(text, getattr(font, 'size', 20), 'pil'); nt, nf = _sw(text, font, 'pil')
        if nt != text and font is not None:
            w0 = max(font.getlength(l) for l in text.split('\n')) or 1; w1 = max(font.getlength(l) for l in nt.split('\n')) or 1
            if w1 > w0 * 1.15: font = ImageFont.truetype(font.path, max(int(font.size * w0 * 1.15 / w1), 8))
        S['depth'] += 1
        try: return t0(self, xy, nt, fill, font, *a, **k)
        finally: S['depth'] -= 1
    ImageDraw.ImageDraw.text = ptext
    def cap_save(cv, name, *a, **k):
        g = collage.noise(3, 1, 9); cv = cv + ((g - 0.5) * 12)[..., None]; S['canvas'] = np.clip(cv, 0, 255).astype(np.uint8)
    for m in MODS + [kit, fonts12]: m.save = cap_save

def jobs():
    J = {}
    for m in MODS:
        for k, v in vars(m).items():
            if re.fullmatch(r't\d+', k) and callable(v): J[k] = v
    return dict(sorted(J.items(), key=lambda x: int(x[0][1:])))

# ---------- 역할 나누기 ----------
def lang(s): return 'ko' if HANGUL.search(s) else 'en'
KEEP = set('날짜 시간 장소 일시 문의 요금 가격 재료 준비물 날씨 만드는 순서 DATE TIME PLACE VENUE PRICE HOME AWAY SIDE A SIDE B Instructor Date Time Place'.split(' ')) | {'만드는 순서', 'SIDE A', 'SIDE B'}
def replaceable(s):
    st = s.strip()
    if st in KEEP: return False
    if not re.search('[A-Za-z\uac00-\ud7a3]', st): return False
    if not HANGUL.search(st) and len(st) <= 3: return False
    return True
def case_like(orig, new):
    letters = [c for c in orig if c.isalpha() and c.isascii()]
    if not letters or HANGUL.search(new) and not re.search('[A-Za-z]', new): return new
    if all(c.isupper() for c in letters): return new.upper()
    if new.isupper(): return (new[:1] + new[1:].lower()) if orig[:1].isupper() else new.lower()
    return new[:1].upper() + new[1:] if orig[:1].isupper() else new
def split_title(title, n, extra):
    w = title.split()
    if n <= 1: return [title]
    if len(w) < n: w = w + [x for x in extra if x not in w][: n - len(w)]
    while len(w) < n: w.append(w[-1])
    out = []; per = len(w) / n
    for i in range(n): out.append(' '.join(w[round(i * per): round((i + 1) * per)]))
    return out

def unit_of(z):
    for k in range(8, 1, -1):
        if len(z) % k == 0 and z == z[:len(z) // k] * k: return z[:len(z) // k], k
    return None

def assign(meta_list, tp, rnd):
    seen = {}
    M0 = max([x['m'] for x in meta_list if re.search('[A-Za-z\uac00-\ud7a3]', x['text']) and x['text'].strip() not in KEEP] or [1])
    for x in meta_list:
        st = x['text'].strip()
        short_title = st not in KEEP and re.fullmatch('[A-Za-z]{2,3}', st) and x['m'] >= .5 * M0
        if not (replaceable(x['text']) or short_title): continue
        if x['text'] in seen: seen[x['text']]['m'] = max(seen[x['text']]['m'], x['m'])
        else: seen[x['text']] = dict(x)
    items = list(seen.values())
    if not items: return {}, []
    M = max(x['m'] for x in items)
    title = [x for x in items if x['m'] >= .5 * M and x['kind'] not in ('para', 'circle_text', 'path_text')][:4]
    rep = {}
    for L in ('ko', 'en'):
        g = [x for x in title if lang(x['text']) == L]
        if not g: continue
        parts = split_title(tp['t_' + L], len(g), tp['k_' + L])
        for x, p in zip(g, parts):
            u = unit_of(x['text'])
            rep[x['text']] = case_like(x['text'], (p + ' · ') * u[1] if u else p)
    # 제목만큼 큰 숫자(27, D-7, 50%, 10)는 주제 문구 속 숫자로 바꾼다
    Mall = max(x['m'] for x in meta_list)
    nums = [n for n in re.findall(r'\d+', ' '.join([tp['t_ko'], tp['s_ko']] + tp['i_ko'])) if len(n) <= 3 and n not in ('0',)]
    if nums:
        for x in meta_list:
            st = x['text'].strip()
            if x['m'] >= .7 * Mall and len(st) >= 2 and re.fullmatch(r'[A-Z]?-?\d+[%]?', st) and st not in rep:
                rep[x['text']] = re.sub(r'\d+', nums[0], st, count=1)
    pools = {L: [tp['s_' + L]] + tp['i_' + L] + tp['k_' + L] for L in ('ko', 'en')}
    used = {'ko': set(), 'en': set()}
    items_set = {'ko': set(tp['k_ko']), 'en': set(tp['k_en'])}
    dig = lambda z: bool(re.search(r'\d', z))
    def choose(orig, L):
        cand = [c for c in pools[L] if c not in used[L]] or (used[L].clear() or pools[L])
        n0 = len(orig) + 2; short = len(orig.strip()) <= (7 if L == 'ko' else 13) and not dig(orig)
        def score(c):
            return abs(math.log((len(c) + 2) / n0)) + (0.8 if (c in items_set[L]) != short else 0) + (1.0 if dig(c) != dig(orig) else 0)
        c = min(cand, key=lambda c: (score(c), pools[L].index(c)))
        used[L].add(c); return c
    for x in items:
        s = x['text']
        if s in rep: continue
        u = unit_of(s)
        if u and x['kind'] not in ('circle_text', 'path_text'):
            base = choose(u[0].strip(), lang(s)); sep = ' · ' if not u[0].endswith(' ') else ''
            rep[s] = case_like(u[0], (base + (sep or ' · ')) * u[1]); continue
        L = lang(s)
        if x['kind'] in ('circle_text', 'path_text'):
            unit = ' · '.join(tp['k_' + L][:3]) + ' · '; k = max(1, round(len(s) / len(unit))); rep[s] = case_like(s, (unit * k)); continue
        if '\n' in s: rep[s] = '\n'.join(case_like(l, choose(l, L)) if replaceable(l) else l for l in s.split('\n')); continue
        rep[s] = case_like(s, choose(s, L))
    return rep, [x['text'] for x in title]

EN_DISP = ['Anton-Regular', 'BebasNeue-Regular', 'ArchivoBlack-Regular', 'Oswald-W700', 'Montserrat-W900', 'Unbounded-W900', 'Syne-W800', 'PlayfairDisplay-W900', 'AbrilFatface-Regular', 'DMSerifDisplay-Regular', 'Righteous-Regular', 'RubikMonoOne-Regular', 'Bungee-Regular', 'Shrikhand-Regular', 'Gloock-Regular', 'Limelight-Regular']
KO_DISP = ['BlackHanSans-Regular', 'DoHyeon-Regular', 'Jua-Regular', 'GothicA1-Black', 'NotoSansKR-W900', 'NotoSerifKR-W900', 'Hahmlet-W800', 'BagelFatOne-Regular', 'Gugi-Regular', 'SongMyung-Regular', 'YeonSung-Regular', 'Sunflower-Bold']
def font_swap(title_texts, rep, meta_list, rnd):
    out = {}; pick = {'ko': rnd.choice(KO_DISP), 'en': rnd.choice(EN_DISP)}
    kinds = {x['text']: x['kind'] for x in meta_list}
    for s in title_texts:
        if kinds.get(s) not in ('T', 'tm', 'text_mask'): continue
        f = pick[lang(s)]
        if covers(f, rep.get(s, s)): out[rep.get(s, s) if False else s] = f if kinds[s] != 'text_mask' else f + '.ttf'
    return out, pick

def hue_rotate(img, deg):
    hsv = cv2.cvtColor(img, cv2.COLOR_RGB2HSV); hsv[..., 0] = ((hsv[..., 0].astype(np.int32) + int(deg / 2)) % 180).astype(np.uint8)
    return cv2.cvtColor(hsv, cv2.COLOR_HSV2RGB)

# ---------- 실행 ----------
def record():
    install(); J = jobs(); R = {}; P = []
    for m in MODS:
        if hasattr(m, 'photo'):
            def wp(*a, _f=m.photo, **k): S['photo'] = True; return _f(*a, **k)
            m.photo = wp
    for k, fn in J.items():
        if k in SKIP: continue
        S.update(mode='record', rec=[], meta=[], photo=False); fn(); R[k] = S['meta']
        if S['photo']: P.append(k)
    json.dump(P, open(os.path.join(OUTD, 'photo_tpl.json'), 'w'))
    json.dump(R, open(os.path.join(OUTD, 'records.json'), 'w'), ensure_ascii=False, indent=0)
    return R

def render(tid, tp, rnd, hue=None, fswap=None):
    install(); J = jobs(); R = json.load(open(os.path.join(OUTD, 'records.json')))
    rep, title = assign(R[tid], tp, rnd)
    fonts, pick = font_swap(title, rep, R[tid], rnd) if fswap else ({}, None)
    S.update(mode='swap', rep=rep, fonts=fonts, canvas=None); J[tid]()
    img = S['canvas']; S['mode'] = 'pass'
    if hue: img = hue_rotate(img, hue)
    return img, dict(rep=rep, font=pick if fonts else None, hue=hue)

def run(n=100, seed='r1217'):
    rnd = random.Random(seed); tps = load_topics(); rnd.shuffle(tps)
    R = json.load(open(os.path.join(OUTD, 'records.json')))
    tids = [t for t in R if R[t]]; rnd.shuffle(tids)
    menu_t = [t for t in tids if t in MENU_ONLY]; gen_t = [t for t in tids if t not in MENU_ONLY]
    menu_tp = [p for p in tps if p['cat'] == 'menu']; gen_tp = [p for p in tps if p['cat'] != 'menu']
    plan = []
    # 메뉴 전용 틀 → 메뉴 주제, 나머지 틀 → 모든 주제(메뉴 주제 일부 포함)
    for t in menu_t: plan.append((t, menu_tp.pop()))
    rest = gen_tp + menu_tp; rnd.shuffle(rest)
    order = gen_t + rnd.sample(gen_t, len(gen_t))
    for t in order:
        if len(plan) >= n or not rest: break
        i = next((j for j in range(len(rest) - 1, -1, -1) if not (t in NO_FOOD and rest[j]['topic'] in FOOD)), None)
        if i is None: continue
        plan.append((t, rest.pop(i)))
    man = []; PH = set(json.load(open(os.path.join(OUTD, 'photo_tpl.json'))))
    for i, (t, tp) in enumerate(plan[:n], 1):
        hue = rnd.choice([0, 0, 0, 40, 90, 150, 210, 270, 320]) or None; fsw = rnd.random() < .35
        if t in PH: hue = None
        img, info = render(t, tp, random.Random(f'{seed}-{i}'), hue, fsw)
        name = f'r{i:03d}-{t}-{tp["topic"].replace("·", "-").replace(" ", "")}'
        Image.fromarray(img).save(os.path.join(OUTD, 'png', name + '.png'))
        man.append(dict(no=i, file=name + '.png', tpl=t, topic=tp['topic'], cat=tp['cat'], hue=hue, font=info['font'], rep=info['rep']))
        print(i, name, flush=True)
    json.dump(man, open(os.path.join(OUTD, 'manifest.json'), 'w'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'record':
        R = record()
        for k, v in R.items(): print(k, len(v), [x['text'][:14] for x in v][:8])
    elif a[0] == 'run':
        kv = dict(zip(a[1::2], a[2::2])); run(int(kv.get('--n', 100)), kv.get('--seed', 'r1217'))
    elif a[0] == 'one':
        tp = next(p for p in load_topics() if p['topic'] == a[2])
        img, info = render(a[1], tp, random.Random(1), int(a[3]) if len(a) > 3 and a[3] != '0' else None, len(a) > 4)
        Image.fromarray(img).save(os.path.join(OUTD, f'one-{a[1]}.png')); print(json.dumps(info, ensure_ascii=False)[:600])
