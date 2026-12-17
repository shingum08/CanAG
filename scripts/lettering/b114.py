"""12/17 운영자: UNLIMITED SPACE TIME처럼 '다른 도구 없이도 3D 입체감' — 부푼 빛 소용돌이(T114).
원리(핀에서 뽑음):
 1) 글자 앞면은 흰색이고 바깥으로 빛이 번진다(에어브러시처럼 부드러운 테).
 2) 글자를 가운데 소실점으로 아주 많이(150번) 줄여 가며 뒤에서부터 칠하면 옆면이 매끈한 관이 된다.
 3) 옆면 색은 깊이(앞→뒤: 흰 → 하늘/분홍 → 보라 → 거의 검정)와 위아래(위는 파랑, 아래는 분홍)로 동시에 바뀐다.
 4) 몇 번째 칠마다 밝기를 살짝 오르내리면 옆면에 결(가는 줄)이 생겨 속도감이 난다.
 5) 렌즈로 가운데 줄 글자를 오므리고 위·아래 줄을 가운데 쪽으로 휘게 한다.
python3 scripts/lettering/b114.py [t114en t114ko t114en2 t114ko2]"""
from kit import *
from fonts17b import glow

def pinch(m, cx, cy, k=.55, sy=.12):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); dx, dy = (xx - cx) / W, (yy - cy) / H; r2 = dx * dx + dy * dy
    f = 1 + k * np.exp(-r2 / .025)              # 가운데 가까울수록 바깥 좌표를 읽어 → 오그라듦
    g = 1 + sy * np.exp(-(dx * dx) / .05)       # 위·아래 줄이 가운데 쪽으로 휘어 들어감
    return cv2.remap(m, cx + (xx - cx) * f, cy + (yy - cy) * f * g, cv2.INTER_LINEAR)

def vortex(cv, m, cx, cy, top, bot, mid, deep, steps=170, depth=.97, ridge=.14):
    yy = np.arange(H, dtype=np.float32)[:, None]; w = 1 / (1 + np.exp(-(yy - cy) / 70)); w = np.repeat(w, W, 1)[..., None]
    T_, B_, M_, D_ = hexc(top), hexc(bot), hexc(mid), hexc(deep); Wh = hexc('#ffffff')
    for i in range(steps, 0, -1):
        t = i / steps; s = 1 - depth * t
        M = np.float32([[s, 0, cx * (1 - s)], [0, s, cy * (1 - s)]]); mm = cv2.warpAffine(m, M, (W, H))
        mm = cv2.GaussianBlur(mm, (0, 0), 1.2 + 2.5 * (1 - t))
        if t < .06: c = Wh * (1 - t / .06) + (T_ * (1 - w) + B_ * w) * (t / .06)
        elif t < .5: u = (t - .06) / .44; c = (T_ * (1 - w) + B_ * w) * (1 - u * .5) + M_ * u * .5
        elif t < .8: u = (t - .5) / .3; c = (T_ * (1 - w) + B_ * w) * .5 * (1 - u) + M_ * (.5 + .5 * u)
        else: u = (t - .8) / .2; c = M_ * (1 - u) + D_ * u
        c = c * (1 + ridge * math.sin(i * 1.7)); a = mm[..., None]
        cv[:] = cv * (1 - a) + np.clip(c, 0, 255) * a

def t114(lang, var=1):
    cfg = {
        ('en', 1): dict(bg='#cfdbd8', top='#5aa8ff', bot='#ff8ccf', mid='#5b3fd0', deep='#0a0618', lines=['ENDLESS', 'DREAM', 'SEASON'], font='Unbounded-W800', meta=('SUMMER LIGHT FESTIVAL', 'JUL 24 — 27 · HAN RIVER')),
        ('ko', 1): dict(bg='#d6dcd2', top='#68c2ff', bot='#ffa0c8', mid='#6c42d8', deep='#0b0620', lines=['끝없는', '여름', '밤'], font='BlackHanSans-Regular', meta=('한강 빛 축제', '7월 24일 — 27일 · 반포')),
        ('en', 2): dict(bg='#e8e1d6', top='#ffb03a', bot='#ff5a3c', mid='#a01860', deep='#1a0410', lines=['GO', 'BEYOND', 'NOISE'], font='Montserrat-W900', meta=('NEW ALBUM · OUT NOW', 'STREAMING EVERYWHERE')),
        ('ko', 2): dict(bg='#dfe6ef', top='#7ff0d0', bot='#9cc0ff', mid='#1f5fbf', deep='#020818', lines=['깊은', '숨', '쉬기'], font='NotoSansKR-W900', meta=('명상 클래스 · 4주 과정', '매주 수요일 저녁 8시')),
    }[(lang, var)]
    cv = canvas(cfg['bg']); cx, cy = 600, 800
    n = len(cfg['lines']); hs = [390, 270, 390] if n == 3 else [480, 480]; y = 800 - (sum(hs) + 20 * (n - 1)) // 2; m = np.zeros((H, W), np.float32)
    for i, l in enumerate(cfg['lines']):
        h = hs[i]; pad = 40 if i != 1 else 170
        if lang == 'ko': pad = max(pad, int((W - len(l) * 400) / 2))
        m = np.maximum(m, tm(l, cfg['font'], (pad, y, W - 2 * pad, h - 30), 4.0)); y += h + 20
    m = pinch(m, cx, cy, .55 if lang == 'en' else .3, .12 if lang == 'en' else .05)
    vortex(cv, m, cx, cy, cfg['top'], cfg['bot'], cfg['mid'], cfg['deep'])
    glow(cv, m, '#ffffff', 16, .35)
    face = cv2.GaussianBlur(m, (0, 0), 2.2); paint(cv, face, '#fbfcff')
    inner = np.clip(cv2.GaussianBlur(m, (0, 0), 10) - .55, 0, 1) * 1.6; paint(cv, (face - np.clip(inner, 0, 1)).clip(0, 1) * .12, cfg['top'])
    T(cv, cfg['meta'][0], 60, 46, 20, '#2b2b40', 'SpaceMono-Bold' if lang == 'en' else 'IBMPlexSansKR-Bold', 'la')
    T(cv, cfg['meta'][1], 1140, 46, 20, '#2b2b40', 'SpaceMono-Bold' if lang == 'en' else 'IBMPlexSansKR-Bold', 'ra')
    grain(cv, 6); save(cv, f't114-vortex-{lang}' + ('' if var == 1 else str(var)))

JOBS = {'t114en': lambda: t114('en'), 't114ko': lambda: t114('ko'), 't114en2': lambda: t114('en', 2), 't114ko2': lambda: t114('ko', 2)}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
