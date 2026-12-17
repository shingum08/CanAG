"""12/17 오후 핀 20장(3차) 중 GPU 없이 되는 10가지(T127~T136), 한·영.
 T127 두 색 번진 바탕 + 손글씨 제목 + 라인업   T128 흰 입체 글자 + 노란 테이프   T129 물결 렌즈 크롬
 T130 9칸 문구 카드   T131 꽉 찬 글자 격자(꽉 찬·속 빈·돌린 글자)   T132 굵은 둥근 글자 ↔ 기울인 세리프
 T133 구겨진 종이 글자   T134 벽에 건 꽉 맞춘 단어 포스터   T135 무지개 빛 테 글자   T136 접힌 복도 글자
python3 scripts/lettering/b127.py [t127en t127ko ...]"""
from kit import *
from fonts17b import glow, chrome_fill
from b123 import shear, wave

KO = lambda lang, en, ko: en if lang == 'en' else ko

# ---------- T127 ----------
def t127(lang):
    cv = canvas('#1f9a4a'); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    edge = 560 + 160 * np.sin(yy / 210) + 140 * (noise(220, 2, 3) - .5) * 2
    a = np.clip((xx - edge) / 140 + .5, 0, 1); a = cv2.GaussianBlur(a, (0, 0), 30)[..., None]; cv[:] = cv * (1 - a) + hexc('#ff2e7e') * a
    cv[:] = cv2.GaussianBlur(cv, (0, 0), 6); g = noise(1.4, 1, 4); cv *= (.88 + .2 * g)[..., None]
    ink = '#f4f0e8'
    T(cv, KO(lang, 'RIVER\nFIELDS', '강변\n들판'), 50, 40, 38, ink, KO(lang, 'Anton-Regular', 'BlackHanSans-Regular'), 'la')
    T(cv, KO(lang, 'SATURDAY 14 JUNE\nNORTH MEADOW\nGATE B', '6월 14일 토요일\n북쪽 잔디마당\nB 게이트'), 1150, 40, 28, ink, KO(lang, 'Anton-Regular', 'GothicA1-Black'), 'ra')
    paint(cv, tm(KO(lang, 'the paper kites', '종이연 밴드'), KO(lang, 'Pacifico-Regular', 'YeonSung-Regular'), (110, 260, 980, 300), 2.0), ink)
    T(cv, KO(lang, 'NORTH ROW', '북쪽 골목'), 600, 690, 96, ink, KO(lang, 'Anton-Regular', 'BlackHanSans-Regular'), 'mm')
    T(cv, KO(lang, 'THE LUMENS', '빛의 사람들'), 600, 790, 64, ink, KO(lang, 'Anton-Regular', 'BlackHanSans-Regular'), 'mm')
    T(cv, 'A—Z' if lang == 'en' else '가나다순', 600, 870, 24, ink, 'Montserrat-W800' if lang == 'en' else 'GothicA1-Bold', 'mm')
    acts = ['LITTLE HARBOR & MOSS', 'PAPER MOON', 'SLOW CITY', 'NOVA ROW B2B JUNO', 'GLASS ATLAS', 'MIDNIGHT ORCHARD', 'SOFT MACHINE', 'WREN'] if lang == 'en' else ['작은 항구 & 이끼', '종이달', '느린 도시', '노바 B2B 주노', '유리 지도', '한밤 과수원', '부드러운 기계', '굴뚝새']
    for i in range(0, len(acts), 2):
        T(cv, f'{acts[i]}  ·  {acts[i + 1]}', 600, 940 + i // 2 * 72, 46, ink, 'Anton-Regular' if lang == 'en' else 'BlackHanSans-Regular', 'mm')
    T(cv, KO(lang, 'MANY MORE TO BE ANNOUNCED', '추가 라인업 곧 공개'), 600, 1300, 26, ink, 'Montserrat-W800' if lang == 'en' else 'GothicA1-Black', 'mm')
    for i in range(6): paint(cv, rrect(120 + i * 165, 1460, 240 + i * 165, 1500, 6, 3), ink)
    save(cv, f't127-split-lineup-{lang}')

# ---------- T128 ----------
def t128(lang):
    cv = canvas('#1b1b1d'); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); r = np.sqrt((xx - 600) ** 2 + (yy - 700) ** 2)
    cv[:] = cv + (np.clip(1 - r / 900, 0, 1) * 40)[..., None]
    lines = KO(lang, ['CITY', 'SIGNS', 'LOUD', 'WALLS'], ['골목', '간판', '소리', '벽']); font = KO(lang, 'Anton-Regular', 'BlackHanSans-Regular')
    y = 230; m = np.zeros((H, W), np.float32)
    for l in lines: m = np.maximum(m, tm(l, font, (190, y, 820, 250), 2.6)); y += 265
    for k in range(26, 0, -1):
        s_ = cv2.warpAffine(m, np.float32([[1, 0, k * .9], [0, 1, k * 1.2]]), (W, H)); paint(cv, s_, '#%02x%02x%02x' % ((70 + k * 2,) * 3))
    paint(cv, cv2.GaussianBlur(cv2.warpAffine(m, np.float32([[1, 0, 40], [0, 1, 50]]), (W, H)), (0, 0), 20) * .5, '#000000')
    yy_ = np.linspace(0, 1, H, dtype=np.float32)[:, None]; face = (240 - 30 * yy_) * np.ones((1, W), np.float32)
    a = m[..., None]; cv[:] = cv * (1 - a) + np.repeat(face[..., None], 3, 2) * a
    tags = KO(lang, ['URBAN TYPE', 'SIDE STREETS', 'RAW PRINT', 'CITY WORDS', 'PASTE-UP'], ['도시 글자', '옆 골목', '날것 인쇄', '거리의 말', '붙인 포스터'])
    spots = [(330, 230, -6), (860, 420, -18), (290, 720, -14), (870, 980, 8), (330, 1250, -4)]
    for (x, y, a_), t_ in zip(spots, tags):
        im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im); f = ImageFont.truetype(ff(KO(lang, 'Anton-Regular', 'GothicA1-Black')), 40); w_ = f.getlength(t_) + 40
        d.rectangle([x - w_ / 2, y - 32, x + w_ / 2, y + 32], fill=255); tape = np.asarray(im.rotate(a_, center=(x, y))).astype(np.float32) / 255
        tx = Image.new('L', (W, H), 0); ImageDraw.Draw(tx).text((x, y), t_, font=f, fill=255, anchor='mm'); txt = np.asarray(tx.rotate(a_, center=(x, y))).astype(np.float32) / 255
        paint(cv, cv2.GaussianBlur(tape, (0, 0), 6) * .4, '#000000'); paint(cv, tape, '#f5d51e'); paint(cv, txt, '#111111')
    T(cv, KO(lang, 'POSTERS FROM THE BACK ALLEYS', '뒷골목에서 온 포스터들'), 600, 1440, 28, '#f2f2f2', KO(lang, 'Anton-Regular', 'GothicA1-Black'), 'mm', .08)
    grain(cv, 8); save(cv, f't128-3d-tapes-{lang}')

# ---------- T129 ----------
def t129(lang):
    cv = canvas('#c9d7e3'); lines = KO(lang, [('LOOK', 0), ('CLOSER', 1), ('LOOK', 0)], [('더', 0), ('가까이', 1), ('더', 0)])
    font = KO(lang, 'Montserrat-W900', 'BlackHanSans-Regular'); m = np.zeros((H, W), np.float32); y = 120
    for w, mid in lines:
        h = 360 if not mid else 520; m = np.maximum(m, tm(w, font, (40, y, 1120, h), 4.0)); y += h + 20
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); cy = 800
    dx = 32 * np.sin(yy / 110) * np.exp(-((yy - cy) / 420) ** 2); dy = 14 * np.sin(xx / 160)
    m = cv2.remap(m, xx + dx, yy + dy, cv2.INTER_LINEAR)
    chrome_fill(cv, m, ['#0b2a6b', '#eaf2ff', '#3d6fc2', '#ffffff', '#0a1f4d'], 5)
    T(cv, KO(lang, 'OPTICS LAB · OPEN STUDIO', '광학 실험실 · 열린 작업실'), 600, 1560, 22, '#0b2a6b', KO(lang, 'SpaceMono-Bold', 'IBMPlexSansKR-Bold'), 'mm')
    save(cv, f't129-chrome-lens-{lang}')

# ---------- T130 ----------
def bulge(m, cx, cy, r, k=.35):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); dx, dy = xx - cx, yy - cy; d = np.sqrt(dx * dx + dy * dy) / r
    f = np.where(d < 1, 1 - k * (1 - d * d), 1); return cv2.remap(m, cx + dx * f, cy + dy * f, cv2.INTER_LINEAR)

def t130(lang):
    cv = canvas('#f1eadb'); cs = W // 3; chh = H // 3; C = '#f1eadb'
    phr = KO(lang, [('STAY', 'CURIOUS'), ('SLOW', 'IS FINE'), ('ASK', 'MORE'), ('MAKE', 'MESS'), ('REST', 'TODAY'), ('KEEP', 'GOING'), ('BREATHE', 'OUT'), ('PLAY', 'MORE'), ('NOTHING', 'TO PROVE')],
             [('천천히', '가도 돼'), ('오늘은', '쉬기'), ('궁금하면', '물어봐'), ('엉망도', '괜찮아'), ('한 걸음', '더'), ('놀아도', '돼'), ('숨', '크게'), ('더', '궁금해'), ('증명할', '건 없어')])
    cols = [('#111111', C), (C, '#ff8fb1'), (C, '#2a3fd4'), (C, '#111111'), ('#111111', C), ('#2a3fd4', C), (C, '#2a3fd4'), ('#ff8fb1', '#111111'), (C, '#111111')]
    font = KO(lang, 'RammettoOne-Regular', 'Jua-Regular')
    for i, (a, b) in enumerate(phr):
        x0, y0 = (i % 3) * cs, (i // 3) * chh; bg, fg = cols[i]; paint(cv, rect(x0, y0, x0 + cs, y0 + chh), bg)
        m = np.maximum(tm(a, font, (x0 + 30, y0 + 60, cs - 60, 200), 1.8), tm(b, font, (x0 + 30, y0 + 270, cs - 60, 200), 1.8))
        m = bulge(m, x0 + cs / 2, y0 + chh / 2, cs * .6, .3); paint(cv, m, fg)
        if i % 4 == 1: paint(cv, rrect(x0 + 80, y0 + chh - 50, x0 + cs - 80, y0 + chh - 38, 6), fg)
    for x in (cs, 2 * cs): cv[:, x - 1:x + 1] = hexc('#111111')
    for y in (chh, 2 * chh): cv[y - 1:y + 1] = hexc('#111111')
    grain(cv, 7); save(cv, f't130-nine-cards-{lang}')

# ---------- T131 ----------
def t131(lang):
    cv = canvas('#141414'); P = '#f4a3b8'
    rows = KO(lang, [('KEEP', 300), ('ON', 260), ('MOVING', 300), ('FWD', 360)], [('다시', 400), ('시작', 400), ('하자', 400)])
    font = KO(lang, 'Anton-Regular', 'BlackHanSans-Regular'); y = 90; k = 0
    for w, h in rows:
        n = len(w); cw = 1100 / n
        for j, ch in enumerate(w):
            x = 50 + j * cw; mode = [0, 1, 0, 2, 0, 1][k % 6]; k += 1
            m = tm(ch, font, (int(x), y, int(cw - 14), h - 20), 3.5, 90 if mode == 2 else 0) if mode == 2 else tm(ch, font, (int(x), y, int(cw - 14), h - 20), 3.5)
            if mode == 1: paint(cv, stroke(m, 5), P)
            else: paint(cv, distress(m, 30 + k, .04, .3, 30, .5), P)
        y += h + 10
    T(cv, KO(lang, 'BACK TO THE STUDIO · MON 9AM', '월요일 아침 9시 · 작업실로'), 600, 1560, 24, P, KO(lang, 'SpaceMono-Bold', 'IBMPlexSansKR-Bold'), 'mm')
    grain(cv, 12); save(cv, f't131-letter-grid-{lang}')

# ---------- T132 ----------
def t132(lang):
    cv = canvas('#3a2414'); n = noise(40, 4, 9); cv[:] = cv * (.7 + .6 * n)[..., None]; r = np.random.default_rng(2)
    for _ in range(60): paint(cv, cv2.GaussianBlur(disc(r.uniform(0, W), r.uniform(0, H), r.uniform(4, 18)), (0, 0), 3) * .35, '#120a05')
    Y = '#ffe81a'; rows = KO(lang, [('LOUD', 'd'), ('Sound', 'i'), ('CLUB', 'd'), ('Nights', 'i')], [('둥둥', 'd'), ('소리의', 'i'), ('밤', 'd'), ('모임', 'i')])
    y = 60
    for w, k in rows:
        h = 340 if k == 'd' else 300
        if k == 'd': m = tm(w, KO(lang, 'RammettoOne-Regular', 'Jua-Regular'), (40, y, 1120, h), 2.0)
        else: m = shear(tm(w, KO(lang, 'InstrumentSerif-Italic', 'NanumMyeongjo-ExtraBold'), (60, y, 1080, h), 2.6), 0 if lang == 'en' else .18)
        paint(cv, m, Y); y += h + 20
    para(cv, KO(lang, 'Loud Sound Club is a monthly night of records, small bands and big speakers, held in an old print shop by the river.', '둥둥 소리의 밤 모임은 강가의 옛 인쇄소에서 한 달에 한 번 열리는 음반과 작은 밴드, 큰 스피커의 밤입니다.'),
         60, 1400, 22, Y, KO(lang, 'InstrumentSerif-Regular', 'GowunBatang-Regular'), 1080)
    save(cv, f't132-display-italic-{lang}')

# ---------- T133 ----------
def t133(lang):
    cv = canvas('#ebe8e1'); G = '#2f7d4a'
    lines = KO(lang, [('fresh', 300), ('from the', 260), ('garden', 320)], [('갓 따온', 380), ('채소', 420)])
    font = KO(lang, 'Montserrat-W900', 'BlackHanSans-Regular'); y = 260; r = np.random.default_rng(3)
    for li, (w, h) in enumerate(lines):
        n = len(w.replace(' ', '')); cw = 1000 / max(n, 1); x = 100
        for ch in w:
            if ch == ' ': x += cw * .4; continue
            rot = r.uniform(-7, 7); m = tm(ch, font, (int(x), y + int(r.uniform(-10, 10)), int(cw * 1.02), h), 2.2, rot)
            sh = cv2.GaussianBlur(cv2.warpAffine(m, np.float32([[1, 0, 8], [0, 1, 16]]), (W, H)), (0, 0), 10); paint(cv, sh * .4, '#2a2a20')
            nz = noise(45, 2, 100 + int(x)); cr = cv2.Sobel(nz, cv2.CV_32F, 1, 0, ksize=5) + cv2.Sobel(nz, cv2.CV_32F, 0, 1, ksize=5); cr = cr / (np.abs(cr).max() + 1e-6)
            sharp = np.sign(cr) * np.abs(cr) ** .35; shade = np.clip(.85 + .4 * sharp, .45, 1.3)
            col = hexc(G) * shade[..., None]; a = m[..., None]; cv[:] = cv * (1 - a) + np.clip(col, 0, 255) * a
            x += cw * .98
        y += h + 20
    T(cv, KO(lang, 'Saturday farmers market · 8am', '토요 농부 장터 · 아침 8시'), 600, 1520, 26, '#2a3a2a', KO(lang, 'Montserrat-W600', 'GothicA1-Bold'), 'mm')
    save(cv, f't133-crumpled-{lang}')

# ---------- T134 ----------
def t134(lang):
    cv = canvas('#9a9894'); n = noise(3, 3, 5); cv[:] = cv * (.85 + .25 * n)[..., None]
    for y in (420, 1020): cv[y:y + 3] = cv[y:y + 3] * .8
    paint(cv, rect(0, 1380, W, H), '#8a8884'); paint(cv, rect(60, 1300, 380, 1380), '#bcb9b2')
    x0, y0, x1, y1 = 300, 260, 1040, 1300; paint(cv, cv2.GaussianBlur(rect(x0 + 15, y0 + 20, x1 + 15, y1 + 20), (0, 0), 14) * .5, '#000000')
    paint(cv, rect(x0 - 14, y0 - 14, x1 + 14, y1 + 14), '#1b1b1b'); paint(cv, rect(x0, y0, x1, y1), '#f1efe8')
    paint(cv, rect(560, 150, 780, 178), '#2a2a2a'); glow(cv, rect(580, 178, 760, 190), '#fff2d0', 30, .5)
    lines = KO(lang, ['I SEE', 'WHAT', 'YOU', 'MEAN', 'TO SAY'], ['다', '알고', '있어', '네', '마음'])
    font = KO(lang, 'Anton-Regular', 'BlackHanSans-Regular'); hs = [150, 230, 170, 260, 150]; y = y0 + 40
    for l, h in zip(lines, hs): paint(cv, tm(l, font, (x0 + 40, y, x1 - x0 - 80, h - 12), 3.0), '#111111'); y += h
    grain(cv, 6); save(cv, f't134-wall-poster-{lang}')

# ---------- T135 ----------
def t135(lang):
    cv = canvas('#050507'); lines = KO(lang, ['DAY', 'DREAM', 'ING'], ['꿈', '속으로'])
    font = KO(lang, 'Montserrat-W900', 'BlackHanSans-Regular'); m = np.zeros((H, W), np.float32); n = len(lines); hh = 1300 // n; y = 150
    for l in lines:
        wl = 1080 if len(l) > 1 else 560; m = np.maximum(m, tm(l, font, ((W - wl) // 2, y, wl, hh - 30), 2.4)); y += hh
    out = (m < .5).astype(np.uint8); d = cv2.distanceTransform(out, cv2.DIST_L2, 5)
    t = np.clip(d / 140, 0, 1); cols = [hexc('#ffd0a0'), hexc('#ff6aa8'), hexc('#7a5cff'), hexc('#1a2a8a'), hexc('#050507')]
    ti = t * (len(cols) - 1); i = np.clip(ti.astype(int), 0, len(cols) - 2); f = (ti - i)[..., None]
    C = np.array(cols); col = C[i] * (1 - f) + C[i + 1] * f; halo = np.clip(1 - t, 0, 1) ** .6
    cv[:] = cv * (1 - halo[..., None]) + col * halo[..., None]
    inner = cv2.distanceTransform((m > .5).astype(np.uint8), cv2.DIST_L2, 5); ig = np.clip(1 - inner / 30, 0, 1) * (m > .5)
    paint(cv, m, '#050507'); paint(cv, cv2.GaussianBlur(ig, (0, 0), 6) * .45, '#ff8ab8')
    T(cv, KO(lang, 'A NIGHT OF AMBIENT SOUND', '앰비언트 음악의 밤'), 600, 60, 22, '#ffd0e0', KO(lang, 'SpaceMono-Bold', 'IBMPlexSansKR-Bold'), 'mm', .1)
    save(cv, f't135-halo-{lang}')

# ---------- T136 ----------
def quad_text(txt, font, quad, h=300):
    f = ImageFont.truetype(ff(font), int(h * .86)); w = int(f.getlength(txt)) + 60
    im = Image.new('L', (w, h), 0); ImageDraw.Draw(im).text((30, h // 2), txt, font=f, fill=255, anchor='lm'); a = np.asarray(im).astype(np.float32) / 255
    src = np.float32([[0, 0], [w, 0], [w, h], [0, h]]); M = cv2.getPerspectiveTransform(src, np.float32(quad)); return cv2.warpPerspective(a, M, (W, H))

def t136(lang):
    cv = canvas('#e9dcc3'); ink = '#141210'; vx, vy = 640, 760
    words = KO(lang, ['KEEP', 'MOVING', 'NEVER', 'STILL'], ['멈추지', '않기', '계속', '가기'])
    font = KO(lang, 'Anton-Regular', 'BlackHanSans-Regular')
    outer = [(0, 0), (W, 0), (W, H), (0, H)]
    for depth in range(4):
        s = .52 ** (depth + 1); inner = [(vx + (x - vx) * s, vy + (y - vy) * s) for x, y in outer]
        walls = {'top': [outer[0], outer[1], inner[1], inner[0]], 'right': [outer[1], outer[2], inner[2], inner[1]], 'bot': [inner[3], inner[2], outer[2], outer[3]], 'left': [outer[0], inner[0], inner[3], outer[3]]}
        shade = {'top': '#d9c9ac', 'right': '#c2b090', 'bot': '#efe3cb', 'left': '#b5a281'}
        for k, q in walls.items():
            paint(cv, poly(q), shade[k]); ln = np.zeros((H, W), np.float32); cv2.polylines(ln, [np.int32(q)], True, 1, 2, cv2.LINE_AA); paint(cv, ln * .5, '#6b5a40')
        paint(cv, quad_text(words[0 if depth % 2 == 0 else 2], font, walls['top']), ink); paint(cv, quad_text(words[1 if depth % 2 == 0 else 3], font, walls['bot']), ink)
        outer = inner
    paint(cv, poly(outer), '#2a2520')
    T(cv, KO(lang, 'CHANGE IS THE CONSTANT', '변하는 것만 변하지 않아요'), 1160, 1570, 24, ink, KO(lang, 'Anton-Regular', 'GothicA1-Black'), 'rs', .05)
    grain(cv, 9); save(cv, f't136-corridor-{lang}')

JOBS = {f'{k}{l}': (lambda k=k, l=l: globals()[k](l)) for k in [f't{i}' for i in range(127, 137)] for l in ['en', 'ko']}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
