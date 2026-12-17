"""12/17 오전(2차) 운영자 핀 12장 중 GPU 없이 되는 5가지 기법 × 새 주제 2장 (원본 글·그림 없이 구성 원리만)
 T16 미로 글자: 칸 위에 굵은 선으로 짠 글자(가로·세로 선만), 선 중간을 일부러 끊은 틈, 속줄(인라인) 버전, 위험 표시 사선 띠
 T17 글꼴 짝 카드: 제목 글꼴 + 본문 글꼴 짝을 카드 격자로(브랜드 성격 이름), 데이터로도 남김(data/templates/font-pairs.json)
 T18 스크롤 멈춤 견본표: 굵은 한 줄 제목 + 비스듬한 띠, 색 덩어리 칸마다 다른 글꼴·번호·작은 꼬리표, 칸 이음매의 검은 별
 T19 목록 + 행성 구슬: 미래형 글꼴 이름–숫자 줄 목록 위로 코드로 그린 구슬이 걸치고(앞·뒤), 아래 거대한 행성 지평선 위 본문
 T20 둥근 글꼴 견본 포스터: 칸 나눔(제목 칸·글자표 칸·낱말 칸·쌓은 낱말 칸·거대 글자 한 자 칸), 사진 칸은 나중에 사진을 끼움
python3 scripts/lettering/fonts17.py [t16en t16ko t17en t17ko t18en t18ko t19en t19ko t20en t20ko]
"""
import os, sys, math, json
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(__file__))
from collage import text_mask, paint, poly, hexc, FD, OUT, W, H, star4
from fonts12 import tm, rrect, small, save, sparkle, bbox

ROOT = os.path.join(os.path.dirname(__file__), '../..')
ff = lambda f: os.path.join(FD, f if f.endswith('.ttf') else f + '.ttf')


def T(cv, text, x, y, size, color, font, anchor='la', track=0.0):
    """글자 사이 간격(track, 글자 크기 대비)까지 주는 한 줄 글."""
    f = ImageFont.truetype(ff(font), size)
    im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im)
    if not track:
        d.text((x, y), text, font=f, fill=255, anchor=anchor)
    else:
        ws = [f.getlength(c) + track * size for c in text]; tot = sum(ws) - track * size
        x0 = x - (tot / 2 if anchor[0] == 'm' else tot if anchor[0] == 'r' else 0)
        for c, w in zip(text, ws): d.text((x0, y), c, font=f, fill=255, anchor='l' + anchor[1]); x0 += w
    paint(cv, np.asarray(im).astype(np.float32) / 255, color)

def fit(text, font, maxw, size):
    while size > 8 and max(ImageFont.truetype(ff(font), size).getlength(l) for l in text.split('\n')) > maxw: size -= 1
    return size

def stripes(cv, x0, y0, x1, y1, c1, c2, w=26):
    yy, xx = np.mgrid[y0:y1, x0:x1]; m = ((xx + yy) // w) % 2 == 0
    cv[y0:y1, x0:x1][m] = hexc(c1); cv[y0:y1, x0:x1][~m] = hexc(c2)

def shadow(cv, m, off=(0, 8), blur=14, a=0.22, color='#000000'):
    s = cv2.warpAffine(m, np.float32([[1, 0, off[0]], [0, 1, off[1]]]), (W, H)); paint(cv, cv2.GaussianBlur(s, (0, 0), blur) * a, color)


# ---------- T16 미로 글자 ----------
# 4×5 칸 위의 중심선(가로·세로 위주). 굵은 선은 네모 끝(선 굵기 반만큼 늘림)이라 꺾이는 곳이 저절로 각지게 이어진다.
MZ = {
 'A': [[(0, 5), (0, 0), (4, 0), (4, 5)], [(0, 2.5), (4, 2.5)]], 'B': [[(0, 5), (0, 0), (3, 0), (3, 2.5), (4, 2.5), (4, 5), (0, 5)], [(0, 2.5), (3, 2.5)]],
 'C': [[(4, 0), (0, 0), (0, 5), (4, 5)]], 'D': [[(0, 0), (3, 0), (3, 1), (4, 1), (4, 5), (0, 5), (0, 0)]],
 'E': [[(4, 0), (0, 0), (0, 5), (4, 5)], [(0, 2.5), (3, 2.5)]], 'F': [[(4, 0), (0, 0), (0, 5)], [(0, 2.5), (3, 2.5)]],
 'G': [[(4, 0), (0, 0), (0, 5), (4, 5), (4, 2.5), (2, 2.5)]], 'H': [[(0, 0), (0, 5)], [(4, 0), (4, 5)], [(0, 2.5), (4, 2.5)]],
 'I': [[(0, 0), (4, 0)], [(2, 0), (2, 5)], [(0, 5), (4, 5)]], 'J': [[(4, 0), (4, 5), (0, 5), (0, 3)]],
 'K': [[(0, 0), (0, 5)], [(4, 0), (4, 1.5), (2, 1.5), (2, 3.5), (4, 3.5), (4, 5)], [(0, 2.5), (2, 2.5)]], 'L': [[(0, 0), (0, 5), (4, 5)]],
 'M': [[(0, 5), (0, 0), (4, 0), (4, 5)], [(2, 0), (2, 3)]], 'N': [[(0, 5), (0, 0), (1.4, 0), (1.4, 2.5), (2.6, 2.5), (2.6, 5), (4, 5), (4, 0)]],
 'O': [[(0, 0), (4, 0), (4, 5), (0, 5), (0, 0)]], 'P': [[(0, 5), (0, 0), (4, 0), (4, 2.5), (0, 2.5)]],
 'Q': [[(0, 0), (4, 0), (4, 5), (0, 5), (0, 0)], [(2.4, 3.4), (2.4, 5.7)]], 'R': [[(0, 5), (0, 0), (4, 0), (4, 2.5), (0, 2.5)], [(2.2, 2.5), (2.2, 3.6), (4, 3.6), (4, 5)]],
 'S': [[(4, 0), (0, 0), (0, 2.5), (4, 2.5), (4, 5), (0, 5)]], 'T': [[(0, 0), (4, 0)], [(2, 0), (2, 5)]], 'U': [[(0, 0), (0, 5), (4, 5), (4, 0)]],
 'V': [[(0, 0), (0, 3.6), (1.4, 3.6), (1.4, 5), (2.6, 5), (2.6, 3.6), (4, 3.6), (4, 0)]], 'W': [[(0, 0), (0, 5), (4, 5), (4, 0)], [(2, 2), (2, 5)]],
 'X': [[(0, 0), (0, 2), (4, 2), (4, 0)], [(0, 5), (0, 3), (4, 3), (4, 5)], [(2, 2), (2, 3)]], 'Y': [[(0, 0), (0, 2.5), (4, 2.5), (4, 0)], [(2, 2.5), (2, 5)]],
 'Z': [[(0, 0), (4, 0), (4, 1.6), (0, 3.4), (0, 5), (4, 5)]], '0': [[(0, 0), (4, 0), (4, 5), (0, 5), (0, 0)], [(2, 1.6), (2, 3.4)]],
 '2': [[(0, 0), (4, 0), (4, 2.5), (0, 2.5), (0, 5), (4, 5)]], '7': [[(0, 0), (4, 0), (4, 5)]], '?': [[(0.4, 0), (4, 0), (4, 2.4), (2, 2.4), (2, 3.5)], [(2, 4.5), (2, 5)]],
}
CONS = {'ㅁ': [[(0, 0), (1, 0), (1, 1), (0, 1), (0, 0)]], 'ㄹ': [[(0, 0), (1, 0), (1, .5), (0, .5), (0, 1), (1, 1)]],
        'ㅇ': [[(.3, 0), (.7, 0), (1, .3), (1, .7), (.7, 1), (.3, 1), (0, .7), (0, .3), (.3, 0)]], 'ㄷ': [[(1, 0), (0, 0), (0, 1), (1, 1)]],
        'ㄱ': [[(0, 0), (1, 0), (1, 1)]], 'ㅈ': [[(0, 0), (1, 0)], [(.5, 0), (.5, .4)], [(.5, .4), (0, 1)], [(.5, .4), (1, 1)]]}
def syl(c, v):
    """한글 한 자를 같은 4×5 칸에 짠다: 세로 모음(ㅣㅏㅓ)은 왼쪽 자음 상자, 가로 모음(ㅗ)은 위 자음 상자."""
    box, vs = {'ㅣ': ((0, .5, 2.4, 4.5), [[(3.6, 0), (3.6, 5)]]), 'ㅏ': ((0, .5, 1.9, 4.5), [[(3, 0), (3, 5)], [(3, 2.5), (4.1, 2.5)]]),
               'ㅓ': ((0, .5, 2.0, 4.5), [[(3.8, 0), (3.8, 5)], [(2.9, 2.5), (3.8, 2.5)]]), 'ㅗ': ((.2, 0, 3.8, 2.6), [[(0, 4.6), (4, 4.6)], [(2, 3.5), (2, 4.6)]])}[v]
    x0, y0, x1, y1 = box
    return [[(x0 + (x1 - x0) * px, y0 + (y1 - y0) * py) for px, py in pl] for pl in CONS[c]] + vs
for ch, (c, v) in {'미': 'ㅁㅣ', '로': 'ㄹㅗ', '어': 'ㅇㅓ', '디': 'ㄷㅣ', '가': 'ㄱㅏ', '지': 'ㅈㅣ'}.items(): MZ[ch] = syl(c, v)

def maze_word(text, x, y, u, t=0.62, ti=0.0, seed=0, gapp=0.45):
    """글자 마스크 m(선 굵기 t·u)과 속줄 마스크(굵기 ti·u). 긴 선은 확률 gapp로 중간을 끊는다(미로 틈)."""
    m = np.zeros((H, W), np.float32); mi = np.zeros((H, W), np.float32); gaps = []
    rng = np.random.default_rng(seed); cx = x
    def seg(mask, p, q, th):
        (ax, ay), (bx, by) = p, q; L = math.hypot(bx - ax, by - ay) or 1; dx, dy = (bx - ax) / L, (by - ay) / L; e = th / 2
        pts = [(ax - dx * e - dy * e, ay - dy * e + dx * e), (bx + dx * e - dy * e, by + dy * e + dx * e), (bx + dx * e + dy * e, by + dy * e - dx * e), (ax - dx * e + dy * e, ay - dy * e - dx * e)]
        cv2.fillPoly(mask, [np.array(pts, np.int32)], 1, cv2.LINE_AA)
    for ch in text:
        if ch == ' ': cx += 2.5 * u; continue
        for pl in MZ[ch]:
            P = [(cx + px * u, y + py * u) for px, py in pl]
            for p, q in zip(P, P[1:]):
                seg(m, p, q, t * u)
                if ti: seg(mi, p, q, ti * u)
                L = math.hypot(q[0] - p[0], q[1] - p[1])
                if L > 1.6 * u and rng.random() < gapp:
                    s = rng.uniform(0.3, 0.7); gx, gy = p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s; gaps.append((gx, gy, (q[0] - p[0]) / L, (q[1] - p[1]) / L))
        cx += 5.3 * u
    g = np.zeros((H, W), np.float32)
    for gx, gy, dx, dy in gaps:
        a, b = 0.13 * u, 0.7 * u
        pts = [(gx - dx * a - dy * b, gy - dy * a + dx * b), (gx + dx * a - dy * b, gy + dy * a + dx * b), (gx + dx * a + dy * b, gy + dy * a - dx * b), (gx - dx * a + dy * b, gy - dy * a - dx * b)]
        cv2.fillPoly(g, [np.array(pts, np.int32)], 1, cv2.LINE_AA)
    return m * (1 - g), mi * (1 - g), cx - 1.3 * u - x

def mz_width(text, u): return sum(2.5 * u if c == ' ' else 5.3 * u for c in text) - 1.3 * u

def t16(name, top, labels, lines, tag, foot, P):
    cv = np.zeros((H, W, 3), np.float32) + hexc(P['bg'])
    for k in range(0, W, 40): cv[:820, k:k + 1] = hexc(P['grid'])
    for k in range(0, 820, 40): cv[k:k + 1, :] = hexc(P['grid'])
    T(cv, '//  ' + tag, 60, 62, 18, P['acc'], 'SpaceGrotesk-W700' if tag.isascii() else 'IBMPlexSansKR-Bold', 'lm', 0.25)
    cv2.drawMarker(cv, (W - 60, 62), tuple(float(c) for c in hexc(P['ink'])), cv2.MARKER_CROSS, 28, 2)
    # 위 제목: 한 줄이면 크게, 두 줄이면 둘째 줄은 속줄
    if len(top) == 1:
        u = min((W - 260) / (mz_width(top[0], 1)), 95); m, _, _ = maze_word(top[0], 60, 130, u, seed=1); paint(cv, m, P['ink']); yb = 130 + 5 * u
    else:
        u = min((W - 260) / max(mz_width(w, 1) for w in top), 46)
        m, _, _ = maze_word(top[0], 60, 130, u, seed=1); paint(cv, m, P['ink'])
        m, mi, _ = maze_word(top[1], 60, 130 + 6.3 * u, u, t=0.62, ti=0.22, seed=2); paint(cv, m, P['ink']); paint(cv, mi, P['bg']); yb = 130 + 11.3 * u
    stripes(cv, W - 120, 120, W - 60, int(yb), P['acc'], P['bg'], 22)
    yl = int(yb) + 60
    for i, (k, v) in enumerate(labels):
        x = 60 + i * 360; cv[yl:yl + 2, x:x + 330] = hexc(P['dim'])
        T(cv, k, x, yl + 16, 15, P['dim'], 'SpaceGrotesk-W700' if k.isascii() else 'IBMPlexSansKR-Bold', 'la', 0.2); T(cv, v, x, yl + 40, 24, P['ink'], 'SpaceGrotesk-W700' if v.isascii() else 'IBMPlexSansKR-SemiBold')
    # 아래 판: 사선 띠 + 밝은 바탕 + 강조색 덩어리, 흰 글자에 짙은 테두리와 강조색 속줄
    y0 = 830; cv[y0:] = hexc(P['paper']); stripes(cv, 0, y0, W, y0 + 34, P['acc'], P['paper'], 26)
    paint(cv, poly([(0, y0 + 34), (760, y0 + 34), (560, H), (0, H)]), P['acc2'])
    paint(cv, poly([(W, H - 260), (W, H), (W - 300, H)]), P['acc'])
    n = len(lines); u2 = min((W - 140) / max(mz_width(l, 1) for l in lines), (H - 120 - (y0 + 90)) / (n * 6.3 - 1.3))
    yy = y0 + 90; mm = np.zeros((H, W), np.float32); mi = np.zeros((H, W), np.float32)
    for i, l in enumerate(lines):
        a, b, _ = maze_word(l, 60 + (i % 2) * u2 * 1.6 * (mz_width(l, 1) * u2 < W - 260), yy, u2, t=0.7, ti=0.2, seed=10 + i); mm = np.maximum(mm, a); mi = np.maximum(mi, b); yy += 6.3 * u2
    paint(cv, cv2.dilate((mm > .4).astype(np.float32), cv2.getStructuringElement(cv2.MORPH_RECT, (9, 9))), P['bg'])
    paint(cv, mm, '#ffffff'); paint(cv, mi, P['acc'])
    for k in range(22): cv[H - 70:H - 34, W - 360 + k * 9:W - 360 + k * 9 + (2 if k % 3 else 5)] = hexc(P['bg'])
    T(cv, foot, W - 360, H - 24, 14, P['bg'], 'SpaceGrotesk-W700' if foot.isascii() else 'IBMPlexSansKR-SemiBold', 'ld')
    save(cv, name)

P16 = dict(bg='#121a2b', grid='#1a2540', ink='#e8edf2', dim='#6f7d96', acc='#27c3a8', acc2='#bfe9e0', paper='#eef3f1')


# ---------- T17 글꼴 짝 카드 ----------
NAMES = {'PlayfairDisplay': 'Playfair Display', 'SourceSans3': 'Source Sans 3', 'DMSerifDisplay': 'DM Serif Display', 'JosefinSans': 'Josefin Sans', 'CormorantGaramond': 'Cormorant Garamond',
         'SpaceGrotesk': 'Space Grotesk', 'BebasNeue': 'Bebas Neue', 'ArchivoBlack': 'Archivo Black', 'DancingScript': 'Dancing Script', 'GothicA1': 'Gothic A1', 'GowunDodum': '고운돋움',
         'GowunBatang': '고운바탕', 'NotoSerifKR': 'Noto Serif KR', 'IBMPlexSansKR': 'IBM Plex Sans KR', 'BlackHanSans': '검은고딕', 'NanumGothic': '나눔고딕', 'NanumMyeongjo': '나눔명조',
         'NanumBrushScript': '나눔손글씨 붓', 'DoHyeon': '도현', 'Gaegu': '개구', 'SongMyung': '송명', 'Hahmlet': '함렛', 'Jua': '주아', 'YeonSung': '연성', 'Gugi': '구기'}
def fname(f):
    b = f.split('-')[0]; w = f.split('-')[1] if '-' in f else ''
    wn = {'W300': 'Light', 'W400': '', 'W600': 'SemiBold', 'W700': 'Bold', 'W800': 'ExtraBold', 'W900': 'Black', 'Regular': '', 'Bold': 'Bold', 'Black': 'Black', 'SemiBold': 'SemiBold', 'ExtraBold': 'ExtraBold', 'Light': 'Light'}.get(w, '')
    return (NAMES.get(b, b) + ' ' + wn).strip()

def leaf_branch(cv, x, y, ang, L, c, n=6, s=1.0):
    a = math.radians(ang); pts = [(x + math.cos(a) * L * t + math.sin(t * 3) * 14 * s, y + math.sin(a) * L * t) for t in np.linspace(0, 1, 30)]
    mm = np.zeros((H, W), np.float32); cv2.polylines(mm, [np.array(pts, np.int32)], False, 1, 3, cv2.LINE_AA); paint(cv, mm, c)
    for k in range(1, n + 1):
        t = k / (n + 1); px, py = pts[int(t * 29)]; side = 1 if k % 2 else -1; aa = ang + side * 50
        mm = np.zeros((H, W), np.float32); cv2.ellipse(mm, (int(px + math.cos(math.radians(aa)) * 26 * s), int(py + math.sin(math.radians(aa)) * 26 * s)), (int(30 * s), int(12 * s)), aa, 0, 360, 1, -1, cv2.LINE_AA); paint(cv, mm, c)

def t17(name, head, pairs, sample, button, foot, P, label=('Heading', 'Body')):
    cv = np.zeros((H, W, 3), np.float32) + hexc(P['bg'])
    leaf_branch(cv, 40, 40, 30, 330, P['leaf'], 6, 1.2); leaf_branch(cv, W - 30, 60, 150, 300, P['leaf'], 5, 1.0); leaf_branch(cv, W - 40, H - 60, 215, 280, P['leaf'], 5, 1.0)
    (s1, f1), (s2, f2), (s3, f3) = head
    T(cv, s1, 600, 120, fit(s1, f1, 700, 64), P['acc'], f1, 'mm')
    m = tm(s2, f2, (110, 160, 980, 140), 3.0); paint(cv, m, P.get('tink', P['ink']))
    T(cv, s3, 600, 345, fit(s3, f3, 900, 26), P.get('tink2', P['ink2']), f3, 'mm', 0.12)
    cw, ch, gx, gy, x0, y0 = 340, 236, 30, 22, 60, 400
    for i, (mood, hf, bf) in enumerate(pairs):
        x, y = x0 + (i % 3) * (cw + gx), y0 + (i // 3) * (ch + gy)
        card = rrect(x, y, x + cw, y + ch, 18); shadow(cv, card, (0, 6), 10, 0.12); paint(cv, card, P['card'])
        cc = np.zeros((H, W), np.float32); cv2.circle(cc, (x + 28, y + 28), 16, 1, -1, cv2.LINE_AA); paint(cv, cc, P['acc'])
        T(cv, str(i + 1), x + 28, y + 28, 16, '#ffffff', 'Montserrat-W800', 'mm')
        sz = fit(mood, hf, cw - 50, 50); lines = mood.split('\n')
        yy = y + 100 - (len(lines) - 1) * sz * 0.55
        for l in lines: T(cv, l, x + cw // 2, int(yy), sz, P['ink'], hf, 'mm'); yy += sz * 1.1
        cv[y + 160:y + 161, x + 40:x + cw - 40] = hexc(P['rule'])
        T(cv, f'{fname(hf)}  +  {fname(bf)}', x + cw // 2, y + 182, fit(f'{fname(hf)}  +  {fname(bf)}', 'IBMPlexSansKR-SemiBold', cw - 30, 15), P['ink2'], 'IBMPlexSansKR-SemiBold', 'mm')
        T(cv, sample, x + cw // 2, y + 210, fit(sample, bf, cw - 40, 17), P['ink2'], bf, 'mm')
    b = rrect(300, 1440, 900, 1508, 34); shadow(cv, b, (0, 6), 10, 0.18); paint(cv, b, P['btn'])
    T(cv, button, 600, 1474, 26, '#ffffff', 'Montserrat-W800' if button.isascii() else 'GothicA1-Bold', 'mm', 0.05)
    T(cv, foot, 600, 1548, 15, P.get('tink2', P['ink2']), 'IBMPlexSansKR-Medium', 'mm')
    save(cv, name)
    return [dict(mood=m.replace('\n', ' '), heading=h, body=b, heading_name=fname(h), body_name=fname(b)) for m, h, b in pairs]

PAIRS_EN = [('Quiet\nLuxury', 'PlayfairDisplay-W700', 'Lato-Regular'), ('Clean\nTech', 'Montserrat-W800', 'SourceSans3-W400'), ('Soft\nCafé', 'Nunito-W900', 'Lora-W400'),
            ('LOUD SALE', 'Anton-Regular', 'Montserrat-W400'), ('Hand\nMade', 'Pacifico-Regular', 'SourceSans3-W400'), ('Minimal\nStudio', 'Raleway-W600', 'Lato-Regular'),
            ('Old\nLibrary', 'Lora-W700', 'SourceSans3-W400'), ('GAME DAY', 'BebasNeue-Regular', 'Montserrat-W400'), ('Home\nBakery', 'DMSerifDisplay-Regular', 'Nunito-W400'),
            ('Fashion\nWeek', 'JosefinSans-W700', 'Lato-Regular'), ('Botanical\nShop', 'CormorantGaramond-W700', 'Poppins-Regular'), ('Gallery\nNotes', 'Gloock-Regular', 'SpaceGrotesk-W400')]
PAIRS_KO = [('고급 호텔', 'NotoSerifKR-W900', 'GowunDodum-Regular'), ('IT 서비스', 'GothicA1-Black', 'IBMPlexSansKR-Regular'), ('동네 카페', 'Jua-Regular', 'GowunDodum-Regular'),
            ('반값 세일', 'BlackHanSans-Regular', 'NanumGothic-Regular'), ('손글씨 공방', 'NanumBrushScript-Regular', 'GowunBatang-Regular'), ('미니멀 스튜디오', 'IBMPlexSansKR-SemiBold', 'IBMPlexSansKR-Light'),
            ('오래된 서점', 'NanumMyeongjo-ExtraBold', 'GowunBatang-Regular'), ('스포츠 경기', 'DoHyeon-Regular', 'GothicA1-Regular'), ('어린이 동화', 'Gaegu-Bold', 'NanumGothic-Regular'),
            ('레트로 간판', 'Gugi-Regular', 'GowunDodum-Regular'), ('한옥 · 전통', 'SongMyung-Regular', 'GowunBatang-Regular'), ('잡지 에디토리얼', 'Hahmlet-W800', 'IBMPlexSansKR-Regular')]
P17 = dict(bg='#eef2ee', leaf='#cddbd0', card='#ffffff', ink='#1f3a33', ink2='#5d7068', acc='#3f8a73', rule='#e2e8e4', btn='#2f6f5d')
def t17_all():
    en = t17('t17-pairs', [('12 Free', 'DancingScript-W700'), ('FONT PAIRS', 'PlayfairDisplay-W900'), ('HEADING + BODY FOR EVERY KIND OF BRAND', 'Montserrat-W600')], PAIRS_EN,
             'Sphinx of black quartz, judge my vow.', 'FREE · OPEN FONT LICENSE', 'All fonts: Google Fonts, SIL Open Font License 1.1', P17)
    ko = t17('t17-pairs-ko', [('무료 글꼴', 'NanumBrushScript-Regular'), ('짝꿍 12쌍', 'NotoSerifKR-W900'), ('브랜드 성격별 제목 + 본문 조합', 'IBMPlexSansKR-SemiBold')], PAIRS_KO,
             '다람쥐 헌 쳇바퀴에 타고파', '상업용 무료 · OFL', '모든 글꼴: Google Fonts, SIL 오픈 폰트 라이선스 1.1', dict(P17, bg='#f3efe8', leaf='#e0d6c6', ink='#3a2a1e', ink2='#7a6a5a', acc='#b5643c', rule='#eee6da', btn='#8c4a2b'))
    p = os.path.join(ROOT, 'data/templates/font-pairs.json')
    json.dump({'_설명': '제목 글꼴 + 본문 글꼴 짝(브랜드 성격별). 모두 Google Fonts OFL/Apache. 받기: node scripts/fonts/get.mjs → python3 scripts/fonts/instances.py. T17 카드 그림: workspace/lettering/t17-pairs*.png',
               'en': en, 'ko': ko}, open(p, 'w'), ensure_ascii=False, indent=1); print('짝 목록', p)


# ---------- T18 스크롤 멈춤 견본표 ----------
def t18(name, title, tfont, banner, bfont, cells, button, foot, P, lfont='SpaceGrotesk-W700'):
    cv = np.zeros((H, W, 3), np.float32) + hexc(P['bg'])
    for yy in range(12, H, 24):
        for xx in range(12, W, 24): cv[yy:yy + 2, xx:xx + 2] = hexc(P['dot'])
    m = tm(title, tfont, (50, 50, 1100, 250), 1.6); paint(cv, m, P['ink'])
    for (x, y, r) in [(70, 60, 22), (1140, 300, 18), (1090, 60, 12)]: sparkle(cv, x, y, r, P['ink'])
    band = poly([(120, 330), (1090, 300), (1100, 420), (130, 450)]); shadow(cv, band, (6, 8), 2, 0.9, P['ink']); paint(cv, band, P['c'][1])
    m = text_mask(banner, ff(bfont).split('/')[-1], (170, 330, 880, 96), 3.0, 0.22, 1.8); paint(cv, m, P.get('btext', P['ink']))
    x0, y0, cw, ch = 50, 485, 550, 182
    cv[y0 - 4:y0 + 5 * ch + 4, x0 - 4:x0 + 2 * cw + 4] = hexc(P['ink'])
    for i, (word, font, lab) in enumerate(cells):
        x, y = x0 + (i % 2) * cw, y0 + (i // 2) * ch; bgc, fg = P['cells'][i]
        cv[y + 3:y + ch - 3, x + 3:x + cw - 3] = hexc(bgc)
        T(cv, f'{i + 1:02d}.', x + 20, y + 16, 18, fg, lfont, 'la'); T(cv, lab, x + cw - 20, y + 18, 13, fg, lfont if lab.isascii() else 'IBMPlexSansKR-Bold', 'ra', 0.15)
        m = tm(word, font, (x + 28, y + 44, cw - 56, ch - 70), 2.2); paint(cv, m, fg)
        if i % 3 == 1:
            mm = np.zeros((H, W), np.float32); cv2.arrowedLine(mm, (x + cw - 120, y + ch - 22), (x + cw - 30, y + ch - 22), 1, 2, cv2.LINE_AA, tipLength=0.15); paint(cv, mm, fg)
    for (x, y, r) in [(x0 + cw, y0 + ch, 34), (x0 + 6, y0 + 3 * ch, 26), (x0 + 2 * cw - 6, y0 + 2 * ch, 30), (x0 + cw, y0 + 4 * ch, 24)]:
        paint(cv, star4(x, y, r + 6), P['bg']); paint(cv, star4(x, y, r), P['ink'])
    b = rrect(50, 1430, 1150, 1508, 39); paint(cv, b, P['c'][0])
    T(cv, button, 600, 1468, 30, '#ffffff', 'ArchivoBlack-Regular' if button.isascii() else 'GothicA1-Black', 'mm', 0.04)
    T(cv, foot, 600, 1548, 17, P['ink'], 'IBMPlexSansKR-SemiBold' if not foot.isascii() else 'SpaceGrotesk-W700', 'mm')
    save(cv, name)

C18 = dict(blue='#2546ff', orange='#ff6b1f', yellow='#ffd21e', black='#111111', white='#fbfaf7', red='#e8342b')
def pal18(order):
    fg = {'blue': '#fbfaf7', 'orange': '#111111', 'yellow': '#111111', 'black': '#fbfaf7', 'white': '#111111', 'red': '#fbfaf7'}
    return [(C18[k], fg[k] if k != 'white' or True else '#111') for k in order]
P18 = dict(bg='#ecebe6', dot='#d9d7cf', ink='#111111', c=[C18['blue'], C18['orange']],
           cells=pal18(['yellow', 'white', 'black', 'orange', 'blue', 'yellow', 'white', 'blue', 'orange', 'black']))


# ---------- T19 목록 + 행성 구슬 ----------
def _nz(seed, n=256, octs=((8, .55), (24, .3), (64, .15))):
    r = np.random.default_rng(seed); z = np.zeros((n, n), np.float32)
    for k, a in octs: z += cv2.resize(r.random((k, k)).astype(np.float32), (n, n), interpolation=cv2.INTER_CUBIC) * a
    return (z - z.min()) / (z.max() - z.min())

def sphere(cv, cx, cy, r, kind, seed=0, L=(-0.55, -0.55, 0.63), glow=None):
    x0, x1, y0, y1 = max(0, cx - r - 2), min(W, cx + r + 3), max(0, cy - r - 2), min(H, cy + r + 3)
    if x0 >= x1 or y0 >= y1: return
    if glow:
        g = np.zeros((H, W), np.float32); cv2.circle(g, (cx, cy), int(r * 1.04), 1, -1, cv2.LINE_AA); paint(cv, cv2.GaussianBlur(g, (0, 0), max(4, r * 0.08)) * 0.7, glow)
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32); dx, dy = (xx - cx) / r, (yy - cy) / r; d2 = dx * dx + dy * dy; dz = np.sqrt(np.clip(1 - d2, 0, 1))
    lat = np.arcsin(np.clip(dy, -1, 1)); lon = np.arctan2(dx, dz + 1e-6)
    N = _nz(seed); N2 = _nz(seed + 7, octs=((4, .6), (16, .4)))
    mx = ((lon / math.pi + 0.5) * 255).astype(np.float32); my = ((lat / math.pi + 0.5) * 255).astype(np.float32)
    n = cv2.remap(N, mx, my, cv2.INTER_LINEAR); n2 = cv2.remap(N2, mx, my, cv2.INTER_LINEAR)
    def mix(cols, t):
        cols = np.array([hexc(c) for c in cols]); t = np.clip(t, 0, 1) * (len(cols) - 1); i = np.clip(t.astype(int), 0, len(cols) - 2); f = (t - i)[..., None]
        return cols[i] * (1 - f) + cols[i + 1] * f
    def put(col, m, c): col[:] = col * (1 - m[..., None]) + hexc(c) * m[..., None]
    if kind in ('jupiter', 'venus', 'saturn'):
        cols = {'jupiter': ['#f1e6d0', '#c98b58', '#ead3ae', '#a5623a', '#f4ead8', '#caa27a'], 'venus': ['#f2dfb4', '#e0bf86', '#f6e8c8'], 'saturn': ['#efdcb2', '#d2b07a', '#f3e6c6']}[kind]
        col = mix(cols, (np.sin(lat * (11 if kind == 'jupiter' else 5) + (n - .5) * 2.2) + 1) / 2)
        if kind == 'jupiter':
            sp = ((lon - 0.35) / 0.32) ** 2 + ((lat - 0.38) / 0.12) ** 2; put(col, np.clip(1.2 - sp, 0, 1), '#b8532f')
    elif kind == 'io': col = mix(['#f3ecb4', '#e7cf62', '#d9a13f'], n * 1.2); put(col, np.clip((n2 - .66) * 9, 0, 1), '#a9542a'); put(col, np.clip((.2 - n) * 9, 0, 1), '#fbf7dc')
    elif kind == 'europa': col = mix(['#efe5d3', '#d8c6a7'], n); put(col, np.clip(1 - np.abs(np.sin(lon * 6 + n * 9)) / 0.07, 0, 1) * 0.8, '#9c6a48'); put(col, np.clip(1 - np.abs(np.sin(lat * 7 + n2 * 7)) / 0.05, 0, 1) * 0.6, '#a8774f')
    elif kind == 'ganymede': col = mix(['#b8ad9e', '#8f8273', '#6b6056'], n2 * 1.1); put(col, np.clip((n - .6) * 8, 0, 1) * 0.6, '#d9d0c2')
    elif kind == 'callisto':
        col = mix(['#5d5047', '#4a3f38', '#6c5e52'], n); rr = np.random.default_rng(seed)
        for _ in range(60):
            a, b, s = rr.uniform(-1.3, 1.3), rr.uniform(-1.3, 1.3), rr.uniform(.02, .07); put(col, np.clip(1 - ((lon - a) ** 2 + (lat - b) ** 2) / s ** 2, 0, 1), '#d8cfc0')
    elif kind == 'mercury':
        col = mix(['#a29d97', '#7f7a75', '#b5b0aa'], n); rr = np.random.default_rng(seed)
        for _ in range(45):
            a, b, s = rr.uniform(-1.4, 1.4), rr.uniform(-1.4, 1.4), rr.uniform(.04, .15); dd = ((lon - a) ** 2 + (lat - b) ** 2) / s ** 2
            put(col, np.clip(1 - dd, 0, 1) * .5, '#6a6560'); put(col, np.clip(1 - np.abs(dd - 1) * 6, 0, 1) * .5, '#cfcac3')
    elif kind == 'earth':
        col = mix(['#1b4f9a', '#2a6cbf'], n2); land = np.clip((n - .56) * 10, 0, 1); put(col, land, '#4f8a4a'); put(col, land * np.clip((n2 - .55) * 5, 0, 1), '#b49a62')
        put(col, np.clip((np.abs(lat) - 1.22) * 8, 0, 1), '#f4f7fa'); put(col, np.clip((cv2.remap(_nz(seed + 3, octs=((6, .5), (20, .35), (60, .15))), mx, my, cv2.INTER_LINEAR) - .6) * 5, 0, 1) * .85, '#ffffff')
    elif kind == 'mars': col = mix(['#d66a3a', '#b9502a', '#8f3a1d'], n * 1.1); put(col, np.clip((-lat - 1.25) * 8, 0, 1), '#f3ece6')
    else: col = mix(['#888888', '#cccccc'], n)
    sh = np.clip(dx * L[0] + dy * L[1] + dz * L[2], 0, 1); sh = 0.06 + 0.98 * sh ** 0.75
    col = col * sh[..., None] + np.clip(1 - sh, 0, 1)[..., None] * 0
    a = np.clip((1 - np.sqrt(d2)) * r, 0, 1)[..., None]
    cv[y0:y1, x0:x1] = cv[y0:y1, x0:x1] * (1 - a) + col * a

def t19(name, intro, title, tfont, sub, info, head, rows, rfont, para, pfont, bodies, horizon, P):
    cv = np.zeros((H, W, 3), np.float32) + hexc(P['bg'])
    rng = np.random.default_rng(5)
    for _ in range(420):
        x, y = rng.integers(0, W), rng.integers(0, H); s = rng.random()
        cv[y:y + 1 + (s > .93), x:x + 1 + (s > .93)] = hexc('#ffffff') * (0.35 + 0.65 * s)
    g = np.zeros((H, W), np.float32); cv2.ellipse(g, (600, 230), (520, 220), 0, 0, 360, 1, -1); paint(cv, cv2.GaussianBlur(g, (0, 0), 110) * 0.45, P['neb'])
    T(cv, intro, 600, 78, 17, P['dim'], pfont, 'mm', 0.45)
    m = tm(title, tfont, (90, 110, 1020, 190), 3.0); paint(cv, m, P['ink'])
    T(cv, sub, 600, 340, 24, P['acc'], pfont, 'mm', 0.35)
    for i, (k, v) in enumerate(info):
        x = 160 + i * 440 if len(info) == 2 else 120 + i * 360
        T(cv, k, x, 400, 13, P['dim'], pfont, 'la', 0.3); T(cv, v, x, 424, 18, P['ink'], pfont, 'la', 0.08)
    cv[470:472, 60:W - 60] = hexc(P['line'])
    T(cv, head[0], 60, 500, 14, P['dim'], pfont, 'la', 0.3); T(cv, head[1], W - 60, 500, 14, P['dim'], pfont, 'ra', 0.3)
    front = [b for b in bodies if b[4]]; back = [b for b in bodies if not b[4]]
    for cx, cy, r, kind, _ in back: sphere(cv, cx, cy, r, kind, hash(kind) % 97)
    y = 545; rh = 118
    for nm, val in rows:
        sz = fit(nm, rfont, 600, 78); T(cv, nm, 60, y + rh // 2, sz, P['ink'], rfont, 'lm')
        T(cv, val, W - 60, y + rh // 2, fit(val, rfont, 460, 64), P['ink'], rfont, 'rm'); y += rh
    for cx, cy, r, kind, _ in front: sphere(cv, cx, cy, r, kind, hash(kind) % 97)
    hx, hy, hr, hk = horizon; sphere(cv, hx, hy, hr, hk, 3, L=(-0.2, -0.9, 0.38), glow=P['glow'])
    im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im); f = ImageFont.truetype(ff(pfont), 21)
    d.multiline_text((600, 1340), para, font=f, fill=255, anchor='ma', align='center', spacing=10); pm = np.asarray(im).astype(np.float32) / 255
    if P.get('halo'): paint(cv, np.clip(cv2.GaussianBlur(cv2.dilate(pm, np.ones((9, 9), np.uint8)), (0, 0), 9) * 1.6, 0, 1) * .75, P['halo'])
    T(cv, title, 600, 1300, 40, P['htitle'], tfont, 'mm', 0.05); paint(cv, pm, P['para'])
    T(cv, P['foot'], 600, 1555, 14, P['para'], pfont, 'mm', 0.3)
    save(cv, name)

P19EN = dict(bg='#07080f', neb='#6b3a1c', ink='#ece6da', dim='#8b8a98', acc='#f0a15a', line='#2a2c3a', glow='#f0c890', para='#2b1d12', htitle='#7a3a16', foot='CITY PLANETARIUM · DOME THEATRE')
P19KO = dict(bg='#05070f', neb='#183a72', ink='#e8eef8', dim='#8590a8', acc='#7fd0ff', line='#223048', glow='#7fc4ff', para='#ffffff', htitle='#ffffff', halo='#0b2547', foot='별빛 천문대 · 돔 영상관')


# ---------- T20 둥근 글꼴 견본 포스터 ----------
def slot(cv, x0, y0, x1, y1, c0, c1, photo=None, r=0):
    """사진 칸. 사진이 있으면 꽉 채워 자르고, 없으면 두 색 비스듬한 그라데이션(GPU 비면 사진으로 바꿈)."""
    if photo and os.path.exists(photo):
        im = Image.open(photo).convert('RGB'); w, h = x1 - x0, y1 - y0; s = max(w / im.width, h / im.height)
        im = im.resize((int(im.width * s) + 1, int(im.height * s) + 1)); ox, oy = (im.width - w) // 2, (im.height - h) // 2
        cv[y0:y1, x0:x1] = np.asarray(im).astype(np.float32)[oy:oy + h, ox:ox + w]; return
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32); t = np.clip(((xx - x0) / (x1 - x0) * .4 + (yy - y0) / (y1 - y0) * .6), 0, 1)[..., None]
    cv[y0:y1, x0:x1] = hexc(c0) * (1 - t) + hexc(c1) * t

def t20(name, title, tfont, alpha, word, cap, stack, big, labels, P, photos={}, lfont='Nunito-W800'):
    cv = np.zeros((H, W, 3), np.float32) + hexc(P['bg'])
    A, B, C, D, E = (24, 24, 1176, 640), (24, 656, 588, 1060), (604, 656, 1176, 1060), (24, 1076, 588, 1576), (604, 1076, 1176, 1576)
    slot(cv, *A, P['ph0'], P['ph1'], photos.get('A'))
    g = np.zeros((H, W), np.float32); cv2.ellipse(g, (600, 470), (420, 120), 0, 0, 360, 1, -1); paint(cv, cv2.GaussianBlur(g, (0, 0), 60) * .35, P['ph2'])
    m1 = tm(title[0], tfont, (70, 90, 1060, 230), 2.2); m2 = tm(title[1], tfont, (110, 330, 980, 230), 2.2)
    for m in (m1, m2): shadow(cv, m, (0, 10), 12, .25); paint(cv, m, P['hi'])
    for (x, y, a), t in zip([(48, 44, 'la'), (600, 44, 'ma'), (1152, 44, 'ra'), (48, 612, 'ld'), (1152, 612, 'rd')], labels[:5]): T(cv, t, x, y, 14, P['hi'], lfont if t.isascii() else 'GothicA1-Bold', a, 0.12)
    cv[B[1]:B[3], B[0]:B[2]] = hexc(P['panel'])
    al = alpha.split('\n'); sz = fit(alpha, tfont, B[2] - B[0] - 70, 64); yy = B[1] + 40
    for l in al: T(cv, l, B[0] + 36, yy, sz, P['hi'], tfont, 'la'); yy += int(sz * 1.18)
    T(cv, labels[5], B[0] + 36, B[3] - 24, 13, P['hi'], lfont if labels[5].isascii() else 'GothicA1-Bold', 'ld', 0.12)
    slot(cv, *C, P['ph1'], P['ph2'], photos.get('C'))
    bx = rrect(C[0] + 44, C[1] + 70, C[2] - 44, C[1] + 250, 26); paint(cv, bx, P['panel'])
    m = tm(word, tfont, (C[0] + 74, C[1] + 92, C[2] - C[0] - 148, 136), 2.4); paint(cv, m, P['hi'])
    paint(cv, rrect(C[0] + 44, C[1] + 270, C[2] - 44, C[1] + 330, 14), P['hi'])
    T(cv, cap, (C[0] + C[2]) // 2, C[1] + 300, fit(cap, lfont if cap.isascii() else 'GothicA1-Black', C[2] - C[0] - 120, 24), P['panel'], lfont if cap.isascii() else 'GothicA1-Black', 'mm', 0.06)
    T(cv, labels[6], C[2] - 24, C[3] - 20, 13, P['hi'], lfont if labels[6].isascii() else 'GothicA1-Bold', 'rd', 0.12)
    cv[D[1]:D[3], D[0]:D[2]] = hexc(P['panel'])
    hh = (D[3] - D[1] - 60) / len(stack)
    for i, w in enumerate(stack): paint(cv, tm(w, tfont, (D[0] + 30, int(D[1] + 30 + i * hh), D[2] - D[0] - 60, int(hh * .86)), P.get('sst', 4.0)), P['hi'])
    slot(cv, D[0] + 150, D[1] + 150, D[2] - 150, D[3] - 120, P['ph0'], P['ph2'], photos.get('D'))
    cv2.rectangle(cv, (D[0] + 150, D[1] + 150), (D[2] - 150, D[3] - 120), tuple(float(c) for c in hexc(P['hi'])), 4)
    T(cv, labels[7], D[0] + 170, D[1] + 170, 13, P['hi'], lfont if labels[7].isascii() else 'GothicA1-Bold', 'la', 0.1)
    slot(cv, *E, P['ph2'], P['ph0'], photos.get('E'))
    m = tm(big, tfont, (E[0] + 40, E[1] + 30, E[2] - E[0] - 80, E[3] - E[1] - 80), 1.5); shadow(cv, m, (0, 12), 14, .3); paint(cv, m, P['hi'])
    T(cv, labels[8], E[0] + 24, E[3] - 18, 13, P['panel'], lfont if labels[8].isascii() else 'GothicA1-Bold', 'ld', 0.12)
    save(cv, name)

P20EN = dict(bg='#2e1b10', panel='#4a2c1a', hi='#ffd35c', ph0='#b86e3c', ph1='#e3b47a', ph2='#f3dcb4')
P20KO = dict(sst=1.7, bg='#2c1236', panel='#4a1e5a', hi='#ffa9cf', ph0='#c2457f', ph1='#ff8a6b', ph2='#ffd1a8')

JOBS = {
 't16en': lambda: t16('t16-codecamp', ['CODE', 'CAMP'], [('EVENT', '48H HACKATHON'), ('DATE', 'FEB 20-22 2027'), ('PLACE', 'SEOUL STARTUP HUB')], ['BUILD', 'THE', 'FUTURE'], 'MAZE LETTER / NO.07', 'CODE CAMP 2027 / TEAM OF 4', P16),
 't16ko': lambda: t16('t16-miro', ['미로'], [('체험전', '미로 탈출 체험'), ('기간', '2027.04 – 06'), ('입장', '15,000원')], ['어디로', '가지?'], 'MAZE LETTER / 미로 탈출', '성수동 전시장 · 매일 11–20시', dict(P16, bg='#1d1530', grid='#281e42', acc='#ff8f3d', acc2='#ffd9b8', paper='#f6f1ea', dim='#8f84a8')),
 't17': t17_all,
 't18en': lambda: t18('t18-burger', 'BURGER WEEK', 'Anton-Regular', 'EVERY BITE COUNTS', 'ArchivoBlack-Regular.ttf',
                      [('SMASH', 'Anton-Regular', 'BEEF'), ('CRISPY', 'RubikMonoOne-Regular', 'CHICKEN'), ('DOUBLE', 'ArchivoBlack-Regular', 'STACK'), ('SPICY', 'Shrikhand-Regular', 'JALAPENO'),
                       ('CHEESE', 'Chango-Regular', 'MELT'), ('FRIES', 'BebasNeue-Regular', 'SIDE'), ('SHAKE', 'AbrilFatface-Regular', 'VANILLA'), ('BACON', 'Bungee-Regular', 'ADD-ON'),
                       ('PICKLE', 'Righteous-Regular', 'EXTRA'), ('COMBO', 'DelaGothicOne-Regular', 'SET')], 'ORDER NOW  ·  2PM - 10PM', 'Mon–Sun · Seongsu Burger Lab · 10 menus, 10 typefaces', P18),
 't18ko': lambda: t18('t18-bunsik', '분식 대잔치', 'BlackHanSans-Regular', '오늘은 내가 쏜다', 'GothicA1-Black.ttf',
                      [('떡볶이', 'BlackHanSans-Regular', '매콤'), ('순대', 'NotoSerifKR-W900', '든든'), ('튀김', 'Jua-Regular', '바삭'), ('김밥', 'DoHyeon-Regular', '한 줄'),
                       ('어묵', 'Gugi-Regular', '뜨끈'), ('라면', 'GothicA1-Black', '꼬들'), ('쫄면', 'YeonSung-Regular', '쫄깃'), ('만두', 'NanumMyeongjo-ExtraBold', '찐'),
                       ('호떡', 'BagelFatOne-Regular', '달콤'), ('식혜', 'Sunflower-Bold', '시원')], '주문하기  ·  오후 2시 – 10시', '매일 · 학교 앞 분식집 · 메뉴 10개, 글꼴 10개', dict(P18, c=[C18['red'], C18['yellow']],
                      cells=pal18(['yellow', 'white', 'red', 'black', 'orange', 'yellow', 'white', 'red', 'black', 'orange']))),
 't19en': lambda: t19('t19-jovian', 'CITY PLANETARIUM PRESENTS', 'JOVIAN', 'Orbitron-W900', 'NIGHTS  ·  A PLANETARIUM SHOW',
                      [('SHOW', 'MARCH 2027'), ('RUNTIME', '40 MIN'), ('SEATS', 'DOME THEATRE')], ('BODY', 'DIAMETER'),
                      [('JUPITER', '142,984 KM'), ('GANYMEDE', '5,268 KM'), ('CALLISTO', '4,821 KM'), ('IO', '3,643 KM'), ('EUROPA', '3,122 KM')], 'Michroma-Regular',
                      'Four great moons circle the largest planet of our solar system.\nGanymede is even larger than the planet Mercury.\nSit back and cross the dark in forty minutes.', 'SpaceGrotesk-W400',
                      [(560, 575, 70, 'jupiter', False), (1090, 650, 44, 'ganymede', False), (600, 830, 40, 'callisto', False), (250, 905, 36, 'io', False), (430, 1040, 30, 'europa', False)],
                      (600, 2160, 940, 'jupiter'), P19EN),
 't19ko': lambda: t19('t19-planetday', '별빛 천문대 겨울 특별전', '행성의 하루', 'Orbit-Regular', '자전 한 바퀴에 걸리는 시간',
                      [('기간', '2027. 1 – 2'), ('관람', '40분'), ('장소', '돔 영상관')], ('행성', '자전 한 바퀴'),
                      [('수성', '58.6일'), ('금성', '243일'), ('지구', '23시간 56분'), ('화성', '24시간 37분'), ('목성', '9시간 56분')], 'Orbit-Regular',
                      '행성마다 제자리에서 한 바퀴 도는 시간이 다릅니다.\n금성은 243일이 걸리고, 가장 큰 목성은 열 시간도 걸리지 않습니다.\n돔 천장 아래에서 다섯 행성의 하루를 함께 지켜보세요.', 'Orbit-Regular',
                      [(330, 600, 36, 'mercury', False), (560, 720, 48, 'venus', False), (300, 840, 46, 'earth', False), (720, 920, 34, 'mars', False), (560, 1090, 70, 'jupiter', False)],
                      (600, 2160, 940, 'earth'), P19KO),
 't20en': lambda: t20('t20-sundaybake', ['SUNDAY', 'BAKE'], 'RammettoOne-Regular', 'ABCDEFG\nHIJKLMN\nOPQRSTU\nVWXYZ\n0123456789&', 'croissant', 'FRESH EVERY MORNING',
                      ['Butter', 'Butter', 'Butter', 'Bread'], '&', ['SMALL BATCH BAKERY', 'SUNDAY BAKE CO.', 'EST. 2027', 'OPEN 8AM', 'SUNDAYS ONLY', 'A ROUND DISPLAY SPECIMEN', 'NO.02', 'BUTTER BREAD', 'SUNDAY BAKE CO.'], P20EN),
 't20ko': lambda: t20('t20-jelly', ['말랑', '젤리샵'], 'BagelFatOne-Regular', '가나다라마\n바사아자차\n카타파하\n0123456789', '곰젤리', '하루 한 봉지 말랑하게',
                      ['포도젤리', '포도젤리', '포도젤리', '복숭아젤리'], '말', ['MALLANG JELLY', '말랑 젤리샵', 'SINCE 2027', '매일 11시', '연남동', '둥근 글꼴 견본', 'NO.03', '오늘의 맛', 'MALLANG'], P20KO),
}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
