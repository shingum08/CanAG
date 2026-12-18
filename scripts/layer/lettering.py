"""글자 템플릿(파이썬이 그리는 T39~T230 등) → 반 레이어 문서 (12/19).
판(글을 모두 뺀 그림) 한 장 + 글마다 글 레이어. 글 레이어는
  - 지금 모습 그대로의 오린 그림(cut: 빛 · 입체 · 흘림 효과까지 들어 있음),
  - 고칠 수 있는 정보(원래 글, 글꼴 파일, 크기, 대표 색, 자리),
  - 다시 그리는 방법(gen: 이 틀 코드로 글만 바꿔 다시 그림 → 효과도 새 글에 그대로)
을 함께 가진다. 빛 번짐 · 크롬 같은 바탕은 아직 그림 한 장(판)이다.
  python3 scripts/layer/lettering.py [t108 t119 …]     # 없으면 전부
결과: workspace/layer/lettering/<tid>/{doc.json, plate.png, cut-NN.png, orig.png, re.png}, 목록 workspace/layer/lettering/index.json
"""
import os, sys, json, time
import numpy as np, cv2
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
sys.path.insert(0, os.path.join(ROOT, 'scripts/lettering'))
sys.path.insert(0, os.path.join(ROOT, 'scripts/layer'))
import vary2 as V
R_ = V.R_
# T1~T38 시절 틀(fonts12 · fonts17 · fonts17b · poster78 · collage, 그리고 12/17 변형 var1217)도 같은 방법으로 쓰게 묶는다
import importlib
import collage, fonts12, fonts17, fonts17b, poster78, var1217
_save0 = Image.Image.save
def _cap(self, fp, *a, **k):
    if R_.S.get('capture'): R_.S['canvas'] = np.asarray(self.convert('RGB')); return
    return _save0(self, fp, *a, **k)
Image.Image.save = _cap
for _m in [fonts17b, poster78, var1217, collage, fonts12, fonts17] + [sys.modules[n] for n in ('letterobj', 'vessel') if n in sys.modules]:
    for _nm, _o in R_.ORIG.items():
        if getattr(_m, _nm, None) is _o: setattr(_m, _nm, R_.wrap(_nm, _o, _nm))
# 글 숨기기: 글을 ' '로 바꾸면 깨지는 틀이 있어(한 글자 마스크 등), 그리는 함수를 한 겹 더 감싸 결과만 지운다
MASKF = {'tm', 'text_mask', 'circle_text', 'path_text'}
def _hidewrap(nm, fn):
    def h(*a, **k):
        text = a[0] if nm in MASKF else (a[1] if len(a) > 1 else None)
        if R_.S.get('depth', 0) or text not in R_.S.get('hide', ()): return fn(*a, **k)
        if nm in MASKF:
            r = fn(*a, **k)
            if isinstance(r, np.ndarray): return r * 0
            if isinstance(r, tuple) and r and isinstance(r[0], np.ndarray): return (r[0] * 0,) + tuple(r[1:])
            return r
        a = list(a); a[0] = a[0].copy(); return fn(*a, **k)   # 그리는 판을 복사본으로 바꿔 결과를 버린다
    h.__wrapped_hide__ = True
    return h
_mods = [collage, fonts12, fonts17, fonts17b, poster78, var1217, sys.modules.get('kit')] + list(R_.MODS)
for _m in _mods:
    if _m is None: continue
    for _nm in list(R_.ORIG):
        _f = getattr(_m, _nm, None)
        if callable(_f) and not getattr(_f, '__wrapped_hide__', False): setattr(_m, _nm, _hidewrap(_nm, _f))
_t0 = R_.ImageDraw.ImageDraw.text
def _ptext(self, xy, text, *a, **k):
    if not R_.S.get('depth', 0) and text in R_.S.get('hide', ()): return
    return _t0(self, xy, text, *a, **k)
R_.ImageDraw.ImageDraw.text = _ptext
EXTRA = {'t6ko': collage.ko, 't6en': collage.en}
for _w in ('t7ko', 't7en', 't8ko', 't8en'): EXTRA[_w] = (lambda w=_w: poster78.main(w))
for _J in (fonts12.JOBS, fonts17.JOBS, fonts17b.JOBS):
    for _k, _v in _J.items():
        if _k != 't17': EXTRA[_k] = _v
for _k, _v in var1217.JOBS.items(): EXTRA[_k + 'v'] = _v
for _k, _v in EXTRA.items(): V.JOBS.setdefault(_k, _v)
OUT = os.path.join(ROOT, 'workspace/layer/lettering'); os.makedirs(OUT, exist_ok=True)
NAMES = {}
import re
for x in json.load(open(os.path.join(ROOT, 'data/templates/lettering.json')))['templates']:
    m = re.match(r'(?:lt-)?(t\d+)-', x['id'])
    if m: NAMES.setdefault(m.group(1), dict(id=x['id'], name=x['name']))

def record(tid):
    """틀을 원래 글로 한 번 돌려 글 목록(글 · 크기 · 종류)과 글꼴을 모은다."""
    V.C['fonts'] = {}; R_.S.update(mode='record', rec=[], meta=[], depth=0, capture=True)
    try: V.JOBS[tid]()
    finally: R_.S['mode'] = 'pass'; R_.S['capture'] = False
    meta, seen = [], set()
    for m in R_.S['meta']:
        if m['text'] in seen or not m['text'].strip(): continue
        seen.add(m['text']); f = V.C['fonts'].get(m['text'])
        meta.append(dict(text=m['text'], size=round(m['m'], 1), kind=m['kind'], font=os.path.basename(f) if isinstance(f, str) else None))
    return meta

def draw(tid, rep, hide=()):
    V.C['mode'] = 'pass'; R_.S.update(mode='swap', rep=rep, fonts={}, canvas=None, depth=0, capture=True, hide=set(hide))
    try: V.JOBS[tid]()
    finally: R_.S['mode'] = 'pass'; R_.S['capture'] = False; R_.S['hide'] = set()
    return R_.S['canvas'][..., :3].copy()

def blanked(tid, texts):
    """글을 뺀 그림: ① 그린 결과만 버리기 → ② 글을 빈칸으로 → 둘 다 틀이 못 버티면 None"""
    for how in ('hide', 'space'):
        try: return draw(tid, {}, hide=texts) if how == 'hide' else draw(tid, {t: ' ' for t in texts})
        except Exception: continue
    return None

def hexc(c): return '#%02x%02x%02x' % tuple(int(v) for v in c)

def convert(tid):
    d = os.path.join(OUT, tid); os.makedirs(d, exist_ok=True)
    meta = record(tid)
    full = draw(tid, {})
    blank = blanked(tid, [m['text'] for m in meta])
    if blank is None:   # 판을 떼어 낼 수 없는 틀: 그림 한 장 + 글 정보(글을 바꾸면 gen으로 다시 그림)
        Image.fromarray(full).save(os.path.join(d, 'orig.png')); H, W = full.shape[:2]
        layers = [dict(id='plate', type='image', role='flat', cx=W / 2, cy=H / 2, w=W, h=H, src=os.path.join(d, 'orig.png'), fit='fill')] + [
            dict(id=f'T{i:02d}', type='text', text=m['text'], style=dict(fontFile=m['font'], fontSize=m['size']), kind=m['kind'], gen=dict(engine='py-lettering', tpl=tid, key=m['text']), placed=False)
            for i, m in enumerate(sorted(meta, key=lambda m: -m['size'])[:40])]
        info = NAMES.get(re.sub(r'(ko|en|v|a|b)$', '', tid), {})
        json.dump(dict(format='canvaag-layer/0.1', source=dict(kind='lettering', tpl=tid, template=info.get('id'), name=info.get('name')), canvas=dict(w=W, h=H),
                       tokens=dict(color={}, font={}), fonts=[], layers=layers, level='flat'), open(os.path.join(d, 'doc.json'), 'w'), ensure_ascii=False, indent=1)
        return dict(id=tid, name=info.get('name'), level='flat', texts=len(layers) - 1)
    Image.fromarray(full).save(os.path.join(d, 'orig.png')); Image.fromarray(blank).save(os.path.join(d, 'plate.png'))
    H, W = full.shape[:2]
    anydiff = (np.abs(full.astype(np.int16) - blank.astype(np.int16)).max(2) > 6).astype(np.uint8)
    layers = [dict(id='plate', type='image', role='plate', cx=W / 2, cy=H / 2, w=W, h=H, src=os.path.join(d, 'plate.png'), fit='fill')]
    comp = blank.astype(np.float32)
    texts = sorted(meta, key=lambda m: m['size'])  # 작은 글부터 쌓고 큰 제목을 위에
    for i, m in enumerate(sorted(meta, key=lambda m: -m['size'])[:40]):
        one = blanked(tid, [m['text']])
        if one is None: continue
        diff = np.abs(full.astype(np.int16) - one.astype(np.int16)).max(2)
        mask = ((diff > 6) & (anydiff > 0)).astype(np.uint8)
        if mask.sum() < 30: continue
        soft = cv2.GaussianBlur(cv2.dilate(mask, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 1.0)
        ys, xs = np.where(soft > 0.02); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
        cut = np.dstack([full[y0:y1, x0:x1], (soft[y0:y1, x0:x1] * 255).clip(0, 255).astype(np.uint8)])
        f = os.path.join(d, f'cut-{i:02d}.png'); Image.fromarray(cut, 'RGBA').save(f)
        strong = diff > 40
        col = np.median(full[strong], 0) if strong.sum() > 20 else np.median(full[mask > 0], 0)
        layers.append(dict(id=f'T{i:02d}', type='text', text=m['text'], cx=(x0 + x1) / 2, cy=(y0 + y1) / 2, w=int(x1 - x0), h=int(y1 - y0),
                           cut=f, style=dict(fontFile=m['font'], fontSize=m['size'], color=hexc(col)), kind=m['kind'],
                           gen=dict(engine='py-lettering', tpl=tid, key=m['text'])))
        a = soft[..., None]; comp = comp * (1 - a) + full * a
    # 레이어 순서: 판 → 작은 글 → 큰 글
    layers = [layers[0]] + sorted(layers[1:], key=lambda l: l['style']['fontSize'] or 0)
    re_img = comp.clip(0, 255).astype(np.uint8); Image.fromarray(re_img).save(os.path.join(d, 're.png'))
    from cmp import cmp
    dif, ss = cmp(os.path.join(d, 'orig.png'), os.path.join(d, 're.png'))
    info = NAMES.get(re.sub(r'(ko|en|v|a|b)$', '', tid), {})
    doc = dict(format='canvaag-layer/0.1', source=dict(kind='lettering', tpl=tid, template=info.get('id'), name=info.get('name')),
               canvas=dict(w=W, h=H), tokens=dict(color={}, font={}), fonts=[], layers=layers, level='half',
               note='판은 그림 한 장. 글 레이어의 글을 바꾸면 gen(틀 코드)으로 다시 그린다: scripts/layer/lettering_edit.py')
    json.dump(doc, open(os.path.join(d, 'doc.json'), 'w'), ensure_ascii=False, indent=1)
    return dict(id=tid, name=info.get('name'), level='half', texts=len(layers) - 1, diff=round(dif, 2), ssim=round(ss, 4))

if __name__ == '__main__':
    ids = sys.argv[1:] or sorted(V.JOBS, key=lambda s: (int(re.sub(r'\D', '', s) or 0), s))
    if ids == ['extra']: ids = list(EXTRA)
    idx_f = os.path.join(OUT, 'index.json'); idx = {x['id']: x for x in json.load(open(idx_f))} if os.path.exists(idx_f) else {}
    for tid in ids:
        t = time.time()
        try: idx[tid] = convert(tid)
        except Exception as e: idx[tid] = dict(id=tid, error=f'{type(e).__name__}: {str(e)[:120]}')
        print(tid, idx[tid], round(time.time() - t, 1), 's', flush=True)
        json.dump(list(idx.values()), open(idx_f, 'w'), ensure_ascii=False, indent=1)
