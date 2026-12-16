"""T7 글자마다 색 + 찢은 종이 띠 / T8 잘린 좁은 글자 + 색 뒤집기 + 스티커 + 줄무늬 구 (12/16 자정, 운영자 참고 시안 구성 원리만)
python3 scripts/lettering/poster78.py [t7en t7ko t8en t8ko]  → workspace/lettering/<이름>.png
T7: 검정 바탕, 줄마다 글자를 꽉 채우고 글자마다 다른 색(일부는 망점 채움), 한 줄은 색 띠 위 검정 글자로 뒤집기,
    줄 사이는 찢은 종이 띠(들쭉날쭉한 가장자리 + 망점), 위에 마커 획·스프레이 얼룩과 흘러내림·X표·체크무늬·꼬불선.
T8: 위는 검정 위 강조색 거대 낱말(양끝 잘림) + 비스듬한 알약 스티커, 아래는 강조색 위 검정 거대 글자(색 뒤집기),
    사이에 아주 작은 정보 줄 4칸, 구석에 줄무늬 구(곡면 감싸기).
"""
import os, sys, math
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(__file__))
import collage as C
from collage import text_mask, distress, paint, poly, noise, halftone, hexc, FD, OUT, W, H
from letterobj import letters_on


def letter_masks(text, font, box, stretch=4.0, rot=0.0):
    """줄 안 글자마다 따로 마스크(같은 배치)."""
    out = []
    for j, ch in enumerate(text):
        if ch == ' ': continue
        _, mj = text_mask(text, font, box, stretch, 0, rot, None, {j}); out.append(mj)
    return out


def torn(y, h, seed, paper='#e9e3d4'):
    r = np.random.default_rng(seed); xs = np.arange(0, W + 20, 14)
    top = y + np.cumsum(r.normal(0, 3.2, len(xs))); top -= top.mean() - y
    bot = y + h + np.cumsum(r.normal(0, 3.2, len(xs))); bot -= bot.mean() - (y + h)
    m = poly(list(zip(xs, top)) + list(zip(xs[::-1], bot[::-1])))
    return m


def marker(pts, width, seed):
    m = np.zeros((H, W), np.float32); P = np.array(pts, np.int32)
    for k in range(5):  # 여러 번 겹친 마커 결
        cv2.polylines(m, [P + np.array([0, (k - 2) * width // 6])], False, 1, max(2, width // 3), cv2.LINE_AA)
    return distress(cv2.GaussianBlur(m, (3, 3), 0), seed, holes=0.05, scratches=0, streaks=0.8)


def splatter(cx, cy, r, seed, drips=3):
    m = np.zeros((H, W), np.float32); g = np.random.default_rng(seed)
    for _ in range(260):
        a = g.uniform(0, 2 * math.pi); d = abs(g.normal(0, r * 0.45)); s = max(1, int(g.exponential(2.2)))
        cv2.circle(m, (int(cx + d * math.cos(a)), int(cy + d * math.sin(a))), s, 1, -1, cv2.LINE_AA)
    for k in range(drips):
        x = int(cx + g.uniform(-r * 0.4, r * 0.4)); L = int(g.uniform(60, 200)); w = int(g.uniform(3, 6))
        cv2.line(m, (x, int(cy)), (x, int(cy) + L), 1, w, cv2.LINE_AA); cv2.circle(m, (x, int(cy) + L), w, 1, -1, cv2.LINE_AA)
    return m


def xmark(cx, cy, s):
    m = np.zeros((H, W), np.float32)
    cv2.line(m, (cx - s, cy - s), (cx + s, cy + s), 1, 5, cv2.LINE_AA); cv2.line(m, (cx + s, cy - s), (cx - s, cy + s), 1, 5, cv2.LINE_AA)
    return m


def checker(x, y, w, h, n, ang):
    tile = np.zeros((h, w), np.float32); cs = w // n
    for i in range(0, h, cs):
        for j in range(0, w, cs):
            if ((i // cs) + (j // cs)) % 2 == 0: tile[i:i + cs, j:j + cs] = 1
    m = np.zeros((H, W), np.float32); m[y:y + h, x:x + w] = tile
    M = cv2.getRotationMatrix2D((x + w / 2, y + h / 2), ang, 1); return cv2.warpAffine(m, M, (W, H))


def squiggle(x0, y0, x1, amp, freq, width=4):
    m = np.zeros((H, W), np.float32); P = np.array([(x, y0 + amp * math.sin((x - x0) / freq)) for x in range(x0, x1, 3)], np.int32)
    cv2.polylines(m, [P], False, 1, width, cv2.LINE_AA); return m


def save(cv, name, foot=None, foot_col='#efe8d8'):
    g = noise(3, 1, 5); cv += ((g - 0.5) * 18)[..., None]
    im = Image.fromarray(np.clip(cv, 0, 255).astype(np.uint8))
    if foot:
        d = ImageDraw.Draw(im); f = ImageFont.truetype(os.path.join(FD, 'IBMPlexSansKR-SemiBold.ttf'), 22)
        d.text((30, H - 36), foot, font=f, fill=tuple(int(c) for c in hexc(foot_col)))
    os.makedirs(OUT, exist_ok=True); im.save(os.path.join(OUT, name + '.png')); print('그림', name)


PAL = ['#ff3d8b', '#efe8d8', '#c8f53c', '#efe8d8', '#2f5bff', '#ff6a1f']


def t7(name, rows, inv_color, foot, font='Anton-Regular.ttf'):
    cv = np.zeros((H, W, 3), np.float32) + hexc('#0d0d0d'); k = 0
    for i, R in enumerate(rows):
        x, y, w, h = R['box']
        if R.get('inv'):  # 뒤집힌 줄: 색 띠 위 검정 글자, 글자 구멍으로 띠색 얼룩
            paint(cv, poly([(0, y - 20), (W, y - 20), (W, y + h + 20), (0, y + h + 20)]), inv_color)
            m = text_mask(R['text'], R.get('font', font), R['box'], 4.0, 0, R.get('rot', 0))
            sp = (noise(5, 2, 50 + i) > 0.78).astype(np.float32) * (noise(60, 2, 60 + i) > 0.45)
            cv[:] = cv * (1 - m[..., None]) + hexc('#0d0d0d') * m[..., None]
            paint(cv, m * sp * 0.85, inv_color)
            continue
        for j, mj in enumerate(letter_masks(R['text'], R.get('font', font), R['box'], 4.0, R.get('rot', 0))):
            c = PAL[(k + j * 2 + i) % len(PAL)]
            if (j + i) % 4 == 3:  # 망점으로 채운 글자
                ys, xs = np.nonzero(mj > 0.5); ht = halftone(int(xs.min()), int(ys.min()), int(xs.max()) + 8, int(ys.max()) + 8, 11, 7 + j)
                paint(cv, mj * 0.25, c); paint(cv, mj * ht, c)
            else:
                paint(cv, distress(mj, 10 * i + j, holes=0.03, scratches=0, streaks=0.0), c)
                sp = (noise(4, 2, 90 + j + i) > 0.9).astype(np.float32) * (noise(50, 2, 70 + j) > 0.5)
                paint(cv, mj * sp, '#0d0d0d')  # 검은 스프레이 점
        k += 1
    for (y, h, s) in rows[0].get('tears', []):
        m = torn(y, h, s); paint(cv, m, '#e6dfcf'); paint(cv, m * halftone(0, y - 10, W, y + h + 10, 7, s) * 0.35, '#9a948a')
    for o in rows[0].get('over', []): paint(cv, o[0], o[1])
    save(cv, name, foot)


def t8(name, top, pill, bottom, accent, dark, info, foot, sphere_col, top_font='Anton-Regular.ttf', bot_font='Anton-Regular.ttf'):
    cv = np.zeros((H, W, 3), np.float32) + hexc(dark)
    # 위: 어두운 바탕 위 강조색 거대 낱말, 양끝 잘림
    paint(cv, text_mask(top, top_font, (-60, 230, W + 120, 360), 4.0), accent)
    # 정보 줄 4칸(어두운 바탕) + 강조색 띠 + 같은 줄(색 뒤집기)
    def info_row(y, col):
        im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im)
        fb = ImageFont.truetype(os.path.join(FD, 'Anton-Regular.ttf'), 38); fs = ImageFont.truetype(os.path.join(FD, 'IBMPlexSansKR-SemiBold.ttf'), 15)
        d.text((-6, y - 6), info[0], font=fb, fill=255)
        for k, (a, b) in enumerate(info[1:]):
            d.text((290 + k * 300, y), a, font=fs, fill=255); d.text((290 + k * 300, y + 18), b, font=fs, fill=255)
        paint(cv, np.asarray(im).astype(np.float32) / 255, col)
    info_row(840, accent)
    paint(cv, poly([(0, 920), (W, 920), (W, 1600), (0, 1600)]), accent)
    cv2.line(cv, (0, 1010), (W, 1010), tuple(float(c) for c in hexc(dark)), 2)
    info_row(955, dark)
    # 아래: 강조색 위 어두운 거대 글자(아래·양옆 잘림)
    paint(cv, text_mask(bottom, bot_font, (-40, 1060, W + 80, 640), 1.25), dark)
    # 알약 스티커(위 낱말에 걸쳐 비스듬히)
    pm = np.zeros((H, W), np.float32); cx, cy, pw, ph = 520, 570, 380, 130
    cv2.rectangle(pm, (cx - pw // 2 + ph // 2, cy - ph // 2), (cx + pw // 2 - ph // 2, cy + ph // 2), 1, -1)
    cv2.circle(pm, (cx - pw // 2 + ph // 2, cy), ph // 2, 1, -1, cv2.LINE_AA); cv2.circle(pm, (cx + pw // 2 - ph // 2, cy), ph // 2, 1, -1, cv2.LINE_AA)
    M = cv2.getRotationMatrix2D((cx, cy), 6, 1); pm = cv2.warpAffine(pm, M, (W, H))
    paint(cv, cv2.dilate(pm, np.ones((9, 9), np.uint8)), dark); paint(cv, pm, '#ffffff')
    tm = text_mask(pill, top_font if pill.isascii() else 'BlackHanSans-Regular.ttf', (cx - pw // 2 + 40, cy - ph // 2 + 26, pw - 80, ph - 52), 2.5)
    paint(cv, cv2.warpAffine(tm, M, (W, H)), dark)
    # 줄무늬 구(곡면 감싸기): 기울어진 줄무늬 글자판을 구에 붙임
    R, scx, scy = 210, 1000, 1330
    r = lambda y: np.sqrt(np.clip(R * R - (np.asarray(y, np.float32) - scy) ** 2, 0, None)).astype(np.float32)
    dr = lambda y: ((r(np.asarray(y) + 1.0) - r(np.asarray(y) - 1.0)) / 2).astype(np.float32)
    LW, LH = 1200, 1000; yy, xx = np.mgrid[0:LH, 0:LW].astype(np.float32)
    A = ((np.sin((yy * 0.9 + xx * 0.25) / 34) > 0.1)).astype(np.float32)
    A = cv2.GaussianBlur(A, (3, 3), 0)
    letters_on(cv, scx, scy - R, scy + R, r, dr, A, sphere_col, tilt=0.0, curve=0.9, amb=0.55)
    save(cv, name, foot, '#111111')


def main(which):
    if which == 't7en':
        t7('t7-loud', [
            dict(text='NEVER', box=(0, 20, W, 380), tears=[(410, 46, 1), (858, 40, 2), (1118, 44, 3)], over=[
                (marker([(40, 470), (300, 452), (520, 444)], 34, 4), '#8b3dff'),
                (marker([(230, 700), (460, 690), (720, 676)], 30, 5), '#ff3d8b'),
                (marker([(800, 560), (1000, 660), (1160, 720)], 28, 6), '#c8f53c'),
                (splatter(110, 200, 90, 7), '#c8f53c'), (splatter(1080, 1230, 70, 8, 2), '#c8f53c'),
                (xmark(150, 1020, 24), '#c8f53c'), (xmark(1060, 1060, 22), '#ff3d8b'),
                (checker(1000, 430, 150, 60, 10, -3), '#efe8d8'), (squiggle(560, 1470, 900, 26, 22), '#ff3d8b'),
                (marker([(0, 1260), (600, 1210), (1200, 1170)], 36, 9), '#2f5bff')]),
            dict(text='STOP', box=(0, 470, W, 380), inv=True),
            dict(text='PLAYING SO', box=(0, 920, W, 190)),
            dict(text='LOUD', box=(0, 1175, W, 400)),
        ], '#8b3dff', 'GARAGE BAND NIGHT · 03.14 · 홍대 지하 1층')
    if which == 't7ko':
        F = 'BlackHanSans-Regular.ttf'
        t7('t7-marathon', [
            dict(text='멈추지', font=F, box=(0, 20, W, 380), tears=[(410, 46, 11), (858, 40, 12), (1118, 44, 13)], over=[
                (marker([(40, 470), (300, 452), (520, 444)], 34, 14), '#2f5bff'),
                (marker([(200, 690), (480, 676), (760, 664)], 30, 15), '#ff3d8b'),
                (splatter(1090, 190, 90, 16), '#c8f53c'), (splatter(120, 1240, 70, 17, 2), '#ff6a1f'),
                (xmark(1080, 1010, 24), '#c8f53c'), (checker(40, 432, 150, 60, 10, 2), '#efe8d8'),
                (squiggle(520, 1480, 880, 26, 22), '#c8f53c'),
                (marker([(0, 1250), (600, 1205), (1200, 1180)], 34, 18), '#ff3d8b')]),
            dict(text='말고', font=F, box=(0, 470, W, 380), inv=True),
            dict(text='끝까지 한 걸음 더', font=F, box=(0, 920, W, 190)),
            dict(text='달려', font=F, box=(0, 1175, W, 400)),
        ], '#ff6a1f', '한강 나이트 런 10K · 2027.05.22 SAT 20:00')
    if which == 't8en':
        t8('t8-seeyou', 'SEEYOU', 'NEXT YEAR', 'N°27', '#ff5a36', '#0b0b0b',
           ['YEAR END', ('CLOSING PARTY', 'COLLECTION NO.27'), ('ROOFTOP STAGE', 'SEONGSU, SEOUL'), ('ALL NIGHT', '12.31 FRI 21:00')],
           'YEAR END CLOSING PARTY · 성수 루프탑 · 12.31 21:00', '#3df07a')
    if which == 't8ko':
        t8('t8-thanks', '고마워요', '올해도 함께해서', '연말', '#2f5bff', '#0b0b0b',
           ['THANKS', ('동네 책방 송년회', 'NO.12 LETTERS'), ('편지 쓰기 · 낭독', 'READ & WRITE'), ('12.27 토 19:00', 'SAT 7PM')],
           '동네 책방 「다정」 송년회 · 12.27 토 19:00', '#c8f53c', top_font='BlackHanSans-Regular.ttf', bot_font='BlackHanSans-Regular.ttf')


if __name__ == '__main__':
    for w in (sys.argv[1:] or ['t7en', 't7ko', 't8en', 't8ko']): main(w)
