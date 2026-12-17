"""12/17 핀 20장 2차에서 빠졌던 것 중 GPU 없이 되는 부분(T123~T126).
 T123 유리 손글씨(투명 굴절 + 밝은 테 + 반짝이)   T124 크롬 스티커 손글씨(흰 오린 테 + 파란 테 + 실크 바탕)
 T125 물결치는 기울인 굵은 글자 + 궤도 선(사물 그림은 저녁 GPU)   T126 글자 속 하늘(구름 채움 + 거친 인쇄, 인물은 저녁 GPU)
python3 scripts/lettering/b123.py [t123en t123ko ...]"""
from kit import *
from fonts17b import glow, chrome_fill
from b104 import glass

def shear(m, k):
    return cv2.warpAffine(m, np.float32([[1, -k, k * H / 2], [0, 1, 0]]), (W, H))

def sparkles(cv, n, seed, area=(0, 0, W, H), c='#ffffff'):
    r = np.random.default_rng(seed)
    for _ in range(n):
        x, y, s = r.uniform(area[0], area[2]), r.uniform(area[1], area[3]), r.uniform(4, 16)
        m = star4(x, y, s); glow(cv, m, c, s * .8, .6); paint(cv, m, c)

# ---------- T123 유리 손글씨 ----------
KO_GLASS_FONT = 'Jua-Regular'
def t123(lang):
    cv = canvas('#0d2a36'); yy = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    cv[:] = cv * (1 - yy[..., None] * .4) + hexc('#04121a') * yy[..., None] * .4
    r = np.random.default_rng(2)
    for _ in range(40):  # 흐린 빛망울
        x, y, rr = r.uniform(0, W), r.uniform(0, H), r.uniform(10, 50); paint(cv, cv2.GaussianBlur(disc(x, y, rr), (0, 0), rr * .5) * r.uniform(.05, .2), '#bfe8ff')
    if lang == 'en': words = [('Snow', (120, 330, 960, 360)), ('Day', (300, 700, 720, 360))]; font = 'Lobster-Regular'
    else: words = [('눈 오는', (150, 340, 900, 360)), ('날', (440, 760, 320, 380))]; font = KO_GLASS_FONT
    m = np.zeros((H, W), np.float32)
    for w, box in words: m = np.maximum(m, tm(w, font, box, 1.8))
    for _ in range(3): glass(cv, m, 30)
    paint(cv, np.clip(cv2.GaussianBlur(m, (0, 0), 1) - cv2.GaussianBlur(cv2.erode(m, np.ones((5, 5), np.uint8)), (0, 0), 1), 0, 1) * .9, '#e9f8ff')
    glow(cv, m, '#9fdcff', 20, .25); sparkles(cv, 22, 4, (100, 300, 1100, 1150))
    T(cv, 'SCHOOL IS CLOSED · STAY WARM' if lang == 'en' else '오늘은 쉬어 가요 · 따뜻하게', 600, 150, 30, '#d9f1ff', 'CormorantGaramond-W700' if lang == 'en' else 'GowunBatang-Bold', 'mm', .12)
    T(cv, 'hot cocoa at the library, 3pm' if lang == 'en' else '도서관 코코아 나눔 · 오후 3시', 600, 1300 if lang == 'en' else 1400, 40, '#ffffff', 'CormorantGaramond-W700' if lang == 'en' else 'GowunBatang-Bold', 'mm')
    save(cv, f't123-glass-script-{lang}' + ('' if lang == 'en' or KO_GLASS_FONT == 'Jua-Regular' else '-b'))

# ---------- T124 크롬 스티커 손글씨 ----------
def t124(lang):
    cv = canvas('#eef0f4'); n = cv2.GaussianBlur(noise(400, 2, 6), (0, 0), 30); g = cv2.Sobel(n, cv2.CV_32F, 1, 0, ksize=5); g = g / (np.abs(g).max() + 1e-6)
    cv[:] = np.clip(cv * (1 + g[..., None] * .07), 0, 255)
    paint(cv, cv2.GaussianBlur(poly([(0, 1350), (W, 1150), (W, H), (0, H)]), (0, 0), 4), '#1b3fae')
    if lang == 'en': words = [('On', (110, 150, 760, 560)), ('Air', (260, 640, 860, 560))]; font = 'Pacifico-Regular'
    else: words = [('파도', (180, 280, 820, 430)), ('위로', (300, 700, 760, 430))]; font = 'Jua-Regular'
    m = np.zeros((H, W), np.float32)
    for w, box in words: m = np.maximum(m, tm(w, font, box, 1.8))
    m = shear(m, .18)
    rim1 = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31))); rim2 = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (55, 55)))
    sh = cv2.GaussianBlur(cv2.warpAffine(rim2, np.float32([[1, 0, 14], [0, 1, 22]]), (W, H)), (0, 0), 16); paint(cv, sh * .35, '#1a2240')
    paint(cv, rim2, '#ffffff'); paint(cv, rim1, '#1b3fae')
    chrome_fill(cv, m, ['#1c2a5a', '#e9eef8', '#8796b8', '#ffffff', '#3b4a7a'], 3)
    T(cv, 'liquid chrome lettering · sticker edition' if lang == 'en' else '흐르는 크롬 글자 · 스티커 판', 600, 1260, 24, '#2a2f45', 'Montserrat-W600' if lang == 'en' else 'GothicA1-Bold', 'mm')
    T(cv, 'RADIO 98.1 · LATE SHOW' if lang == 'en' else '서핑 클럽 · 여름 회원 모집', 600, 1490, 34, '#ffffff', 'Montserrat-W900' if lang == 'en' else 'GothicA1-Black', 'mm')
    save(cv, f't124-chrome-sticker-{lang}')

# ---------- T125 물결치는 기울인 글자 ----------
def wave(m, amp, per, ph=0):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    return cv2.remap(m, xx, yy - amp * np.sin(xx / per + ph), cv2.INTER_LINEAR)

def t125(lang):
    cv = canvas('#f1ede2'); V, L = '#2b22c9', '#9a8cff'
    lines = [('ZERO', -14, 30), ('GRAVITY', 0, 520), ('BAR', 14, 1060)] if lang == 'en' else [('둥둥', -14, 40), ('떠다니는', 0, 520), ('밤', 14, 1000)]
    font = 'Anton-Regular' if lang == 'en' else 'BlackHanSans-Regular'
    for w, rot, y in lines:
        m = tm(w, font, (60 if len(w) > 1 else 330, y, 1080 if len(w) > 1 else 540, 440 if len(w) > 2 else 420), 2.4, rot); m = wave(shear(m, .22), 40, 170, y / 200); paint(cv, m, V)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); orbit = np.abs((xx - 600) ** 2 / 560 ** 2 + (yy - 820) ** 2 / 180 ** 2 - 1) < .03
    orbit = cv2.warpAffine(orbit.astype(np.float32), cv2.getRotationMatrix2D((600, 820), -18, 1), (W, H)); paint(cv, cv2.GaussianBlur(orbit, (0, 0), 1.5), L)
    sp = disc(860, 760, 150); yyy = np.clip((yy - 610) / 300, 0, 1); col = hexc('#3a2fd8') * (1 - yyy[..., None]) + hexc('#120d5a') * yyy[..., None]
    cv[:] = cv * (1 - sp[..., None]) + col * sp[..., None]; paint(cv, disc(810, 700, 40) * sp * .5, '#ffffff'); paint(cv, cv2.GaussianBlur(disc(800, 690, 18), (0, 0), 4) * .9, '#ffffff')
    for x, y in [(200, 900), (980, 420), (330, 1480)]: paint(cv, star4(x, y, 22), L)
    T(cv, 'cocktails in slow motion · thu—sat' if lang == 'en' else '느린 음악과 칵테일 · 목—토', 1150, 1555, 24, V, 'Montserrat-W800' if lang == 'en' else 'GothicA1-Bold', 'rs')
    grain(cv, 8); save(cv, f't125-wavy-italic-{lang}')

# ---------- T126 글자 속 하늘 ----------
def sky():
    yy = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]; base = hexc('#6fa8d6') * (1 - yy) + hexc('#c9e2f2') * yy
    c = noise(90, 4, 11); c = np.clip((c - .45) * 2.6, 0, 1); c2 = noise(25, 3, 12)
    cl = np.clip(c * (.7 + .5 * c2), 0, 1)[..., None]; return base * (1 - cl) + hexc('#f6f8fb') * cl

def t126(lang):
    cv = canvas('#0c0c0c'); S = sky()
    lines = [('RISE', 'sky'), ('ABOVE', 'sky'), ('IT', 'white')] if lang == 'en' else [('끝까지', 'sky'), ('간다', 'white')]
    font = 'Anton-Regular' if lang == 'en' else 'BlackHanSans-Regular'; n = len(lines); hh = 1380 // n
    for i, (w, kind) in enumerate(lines):
        m = distress(tm(w, font, (40, 90 + i * hh, 1120, hh - 30), 3.0), 20 + i, .05, .4, 50, .6)
        if kind == 'sky': a = m[..., None]; cv[:] = cv * (1 - a) + S * a
        else: paint(cv, m, '#e9e6de')
    T(cv, 'HIGHER THAN YESTERDAY' if lang == 'en' else '어제보다 한 뼘 더', 600, 50, 20, '#e9e6de', 'SpaceMono-Bold' if lang == 'en' else 'IBMPlexSansKR-Bold', 'mm', .2)
    T(cv, 'CITY BASKETBALL CAMP · WINTER INTAKE' if lang == 'en' else '동네 농구 캠프 · 겨울 회원 모집', 600, 1555, 22, '#e9e6de', 'SpaceMono-Bold' if lang == 'en' else 'IBMPlexSansKR-Bold', 'mm', .1)
    grain(cv, 12); save(cv, f't126-sky-letters-{lang}')

JOBS = {f'{k}{l}': (lambda k=k, l=l: globals()[k](l)) for k in ['t123', 't124', 't125', 't126'] for l in ['en', 'ko']}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
