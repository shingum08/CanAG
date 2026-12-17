"""12/17 운영자 지적: BREAK THE GRID·STILL·UNLIMITED는 '입체감'이 핵심(앞서 만든 T24·T26은 평면).
 T112 소실점 압출: 글자가 가운데 소실점으로 빨려 들어가며 옆면이 생긴다(가장자리 글자는 크고 휘고, 가운데는 깊고 어둡다).
 T113 접힌 리본 줄무늬: 글자 속 줄무늬가 접힌 종이처럼 굽고, 접힌 자리마다 밝기가 뒤집혀 볼록·오목이 보인다. 글자끼리 그림자.
python3 scripts/lettering/b112.py [t112en t112ko t113en t113ko]"""
from kit import *
from fonts17b import glow

def lens(m, cx, cy, k=.35):
    """가운데는 작고 가장자리는 크게(볼록 렌즈 반대): 글자가 가장자리로 휘어 나간다."""
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); dx, dy = (xx - cx) / W, (yy - cy) / H; r = np.sqrt(dx * dx + dy * dy)
    f = 1 - k * np.exp(-r * r / .08)
    return cv2.remap(m, cx + (xx - cx) * f, cy + (yy - cy) * f, cv2.INTER_LINEAR)

def extrude(cv, m, cx, cy, steps, c_front, c_back, depth=.88, blur=2.0):
    """앞면 m을 소실점으로 계속 줄여 가며 뒤에서부터 칠해 옆면(깊이)을 만든다."""
    cf, cb = hexc(c_front), hexc(c_back)
    for i in range(steps, 0, -1):
        t = i / steps; s = 1 - depth * t
        M = np.float32([[s, 0, cx * (1 - s)], [0, s, cy * (1 - s)]]); mm = cv2.warpAffine(m, M, (W, H))
        if blur: mm = cv2.GaussianBlur(mm, (0, 0), blur * (.5 + t))
        col = cf * (1 - t ** .6) + cb * t ** .6; a = mm[..., None] * (.45 + .55 * t ** .5)
        cv[:] = cv * (1 - a) + col * a

def t112(lang):
    if lang == 'en':
        bg, front, back, edge = '#e6ebf0', '#b9c6d8', '#06112e', '#0b1d4a'
        lines = ['DIVE', 'DEEPER', 'THAN YOU', 'THINK']; font = 'PlayfairDisplay-W700'; cx, cy = 600, 830
    else:
        bg, front, back, edge = '#dfe9ee', '#f7fbff', '#6b4bd6', '#8fb8ff'
        lines = ['더 넓은', '우주로', '가 보자']; font = 'NotoSansKR-W900'; cx, cy = 600, 820
    cv = canvas(bg)
    if lang == 'ko':  # 가운데로 갈수록 분홍·하늘 빛
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); r = np.sqrt(((xx - cx) / W) ** 2 + ((yy - cy) / H) ** 2)
        g = np.exp(-r * r / .03)[..., None]; cv[:] = cv * (1 - g * .6) + hexc('#ffc6e6') * g * .6
    n = len(lines); hh = (1440) // n; m = np.zeros((H, W), np.float32)
    for i, l in enumerate(lines): m = np.maximum(m, tm(l, font, (30, 60 + i * hh, 1140, hh - 20), 4.5))
    m = lens(m, cx, cy, .42)
    extrude(cv, m, cx, cy, 70, front, back, .9, 1.5)
    body = cv2.erode((m > .5).astype(np.float32), np.ones((3, 3), np.uint8))
    yy = np.linspace(0, 1, H, dtype=np.float32)[:, None] * np.ones((1, W), np.float32)
    paint(cv, m, edge); paint(cv, cv2.GaussianBlur(body, (0, 0), 1) * .92, '#f4f6fa' if lang == 'en' else front)
    shade = np.clip(cv2.GaussianBlur(body, (0, 0), 6) - cv2.GaussianBlur(body, (0, 0), 1.5), 0, 1); paint(cv, (1 - body) * 0 + shade * .0, edge)
    T(cv, 'FREEDIVE CLUB · NO.07' if lang == 'en' else '천문대 별빛 투어 · 7호', 60, 40, 20, back, 'SpaceMono-Bold' if lang == 'en' else 'IBMPlexSansKR-Bold', 'la')
    T(cv, 'SAT 06:00 — OPEN WATER' if lang == 'en' else '매주 토요일 밤 9시', 1140, 40, 20, back, 'SpaceMono-Bold' if lang == 'en' else 'IBMPlexSansKR-Bold', 'ra')
    T(cv, 'one breath, forty meters' if lang == 'en' else '망원경으로 보는 토성의 고리', 600, 1565, 22, back, 'PlayfairDisplay-W400' if lang == 'en' else 'IBMPlexSansKR-Medium', 'mm')
    grain(cv, 6); save(cv, f't112-vanish-{lang}')

def folds(x0, y0, x1, y1, seed, period=26, ang=.5):
    """접힌 리본 줄무늬 무늬(0~1)와 접힘 명암(0~1)."""
    r = np.random.default_rng(seed); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    fy, fx, p = r.uniform(.006, .012), r.uniform(.003, .008), r.uniform(0, 6)
    A = r.uniform(60, 130); ph = (yy * fy + xx * fx + p) / (2 * math.pi); fr = ph - np.floor(ph)
    warp = A * (np.abs(fr - .5) * 4 - 1)  # 세모 물결: 접힌 자리가 날카롭다
    u = xx * math.cos(ang) + yy * math.sin(ang) + warp
    stripe = (np.sin(2 * math.pi * u / period) > 0).astype(np.float32)
    light = cv2.GaussianBlur(np.where(fr < .5, 1.0, .38).astype(np.float32), (0, 0), 2.5)  # 접힌 면마다 밝기 뒤집힘
    light = light * (.8 + .2 * np.cos(4 * math.pi * fr))
    return cv2.GaussianBlur(stripe, (0, 0), .8), light

def t113(lang):
    cv = canvas('#141016'); r = np.random.default_rng(2 if lang == 'en' else 6)
    pal = [('#8a2be2', '#ffb347'), ('#ff5a1f', '#ffe3c2'), ('#c8ff2e', '#2a2a2a'), ('#2f6bff', '#ffd2f0'), ('#ff2e7e', '#fff3b0'), ('#f2efe6', '#3a2a8a')]
    if lang == 'en': rows = [('TURN', 60, 360), ('UP THE', 430, 300), ('VOLUME', 760, 620)]; font = 'Anton-Regular'
    else: rows = [('소리를', 60, 560), ('키워라', 660, 760)]; font = 'BlackHanSans-Regular'
    k = 0; shadow_acc = np.zeros((H, W), np.float32)
    for word, y, h in rows:
        n = len(word.replace(' ', '')); cw = 1120 / max(n, 1); x = 40
        for ch in word:
            if ch == ' ': x += cw * .25; continue
            rot = r.uniform(-6, 6); m = tm(ch, font, (int(x), y + int(r.uniform(-15, 15)), int(cw * 1.08), h), 2.6, rot)
            sh = cv2.GaussianBlur(cv2.warpAffine(m, np.float32([[1, 0, 14], [0, 1, 16]]), (W, H)), (0, 0), 8); paint(cv, sh * .7, '#000000')
            c1, c2 = pal[k % len(pal)]; st, lt = folds(0, 0, W, H, 10 + k, r.uniform(20, 34), r.uniform(-.9, .9))
            col = (hexc(c1) * st[..., None] + hexc(c2) * (1 - st[..., None])) * (.25 + .9 * lt[..., None])
            col = np.clip(col, 0, 255); a = m[..., None]; cv[:] = cv * (1 - a) + col * a
            x += cw * .98; k += 1
    tags = ['TURN UP\nTHE\nVOLUME', 'SOUND\nFORM\nSPACE'] if lang == 'en' else ['소리를\n키워라', '소리\n모양\n공간']
    T(cv, tags[0], 1150, 60, 16, '#f2efe6', 'SpaceMono-Bold' if lang == 'en' else 'IBMPlexSansKR-Bold', 'ra'); T(cv, tags[1], 40, 1450, 16, '#f2efe6', 'SpaceMono-Bold' if lang == 'en' else 'IBMPlexSansKR-Bold', 'la')
    paint(cv, rect(360, 1500, 840, 1560), '#f2efe6'); T(cv, 'LOUD FEST · AUG 14—16  →' if lang == 'en' else '크게 듣는 축제 · 8월 14~16일  →', 600, 1530, 24, '#141016', 'SpaceMono-Bold' if lang == 'en' else 'IBMPlexSansKR-Bold', 'mm')
    g = noise(1.3, 1, 5); cv *= (.9 + .1 * g)[..., None]; save(cv, f't113-ribbon-{lang}')

JOBS = {f'{k}{l}': (lambda k=k, l=l: globals()[k](l)) for k in ['t112', 't113'] for l in ['en', 'ko']}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
