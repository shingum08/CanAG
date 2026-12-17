"""12/17 낮(남은 GPU 작업): FLUX 재료로 만드는 4가지. 원본 핀의 글·그림은 쓰지 않고 구성 원리만.
 T36 스프레이 흘림 글자: FLUX가 그린 형광 스프레이 낱말(g-*)을 검은 벽에 밝게 겹치기(lighten) + 흰 마커 손글씨 꼬리표. 한글은 FLUX가 못 써서 붓 글꼴 + 코드로 흘림·분사
 T37 수정 입체 글꼴 견본: 미래형 글꼴 제목 사이에 수정 입체(r-crystal), 사선 줄무늬 바탕의 글자표, 작은 포스터 시안
 T38 페인트 롤러 팝 포스터: 그림(i-paintroller) 꽉 채움 + 아래 왼쪽 굵은 기울임 제목(검은 테 + 그림자) + 위 오른쪽 둥근 스티커 + 망점
 T16 우주인판: 미로 글자 포스터 아래 판에 우주인 그림(i-astronaut)을 오려 앉힘
python3 scripts/lettering/photo1217b.py [t36en t36ko t37 t38en t38ko t16s]
"""
import os, sys, math
import numpy as np, cv2
sys.path.insert(0, os.path.dirname(__file__))
from collage import text_mask, paint, poly, hexc, W, H, star4, distress, noise, halftone
from fonts12 import tm, rrect, save, sparkle, bbox
from fonts17 import T, fit, stripes, shadow, ff
import fonts17 as F17
from photo1217 import photo, cover, place, outline, grain, dots


def drips(m, seed, n=26, color_len=(40, 220)):
    """글자 아랫가장자리에서 흘러내리는 물감 줄(끝이 둥근 방울)."""
    r = np.random.default_rng(seed); b = (m > .5).astype(np.uint8); edge = b & (1 - np.roll(b, -1, 0)); ys, xs = np.nonzero(edge)
    out = np.zeros((H, W), np.float32)
    if not len(xs): return out
    for i in r.choice(len(xs), min(n, len(xs)), replace=False):
        x, y = int(xs[i]), int(ys[i]); L = int(r.uniform(*color_len)); w = int(r.uniform(5, 13))
        cv2.line(out, (x, y - 4), (x, y + L), 1, w, cv2.LINE_AA); cv2.circle(out, (x, y + L), int(w * .8), 1, -1, cv2.LINE_AA)
    return out

def overspray(m, seed, amt=.35):
    sp = cv2.GaussianBlur(cv2.dilate((m > .5).astype(np.float32), np.ones((15, 15), np.uint8)), (0, 0), 14)
    fine = (noise(1.5, 1, seed) > .55).astype(np.float32); return np.clip(sp * fine * amt + cv2.GaussianBlur(m, (0, 0), 22) * .5, 0, 1)

def wall(base='#0c0c0c', seed=1):
    cv = np.zeros((H, W, 3), np.float32) + hexc(base); cv += ((noise(5, 3, seed) - .5) * 30)[..., None]
    paint(cv, (noise(120, 2, seed + 3) > .7).astype(np.float32) * .2, '#1e1e1e'); return cv


def spray_line(cv, pts, color, w=10, seed=0, drip=True):
    m = np.zeros((H, W), np.float32); cv2.polylines(m, [np.array(pts, np.int32)], False, 1, w, cv2.LINE_AA)
    if drip: m = np.maximum(m, drips(m, seed, 3, (15, 70)) * (w / 13))
    paint(cv, overspray(m, seed, .5), color); paint(cv, np.clip(cv2.GaussianBlur(m, (0, 0), 16) * 1.3, 0, 1) * .5, color); paint(cv, m, color)
    paint(cv, cv2.GaussianBlur(cv2.erode(m, np.ones((3, 3), np.uint8)), (0, 0), 1.5) * .45, '#ffffff')

def accents(cv, letters, first_box, under_box, P, seed=7):
    """운영자 12/17: '아주 약간의 포인트' — 그래피티 관습 세 가지: 글자 윗왼쪽 안쪽의 흰 반짝 획, 첫 글자 위 분홍 왕관, 둘째 줄 밑 분홍 화살표 + 흰 반짝이."""
    r = np.random.default_rng(seed); b = (letters > .5).astype(np.uint8)
    inner = b & (1 - np.roll(np.roll(b, 9, 0), 9, 1)); ys, xs = np.nonzero(inner)
    hl = np.zeros((H, W), np.float32)
    for i in r.choice(len(xs), min(26, len(xs)), replace=False):
        x, y = int(xs[i]) + 6, int(ys[i]) + 6; L = int(r.uniform(10, 22)); cv2.line(hl, (x, y + L // 2), (x + L // 2, y), 1, 4, cv2.LINE_AA)
    paint(cv, hl * b, '#ffffff')
    x0, y0, x1, y1 = first_box; cx = (x0 + x1) // 2; top = y0 + 6
    spray_line(cv, [(x0, top), (x0 + 12, top - 62), (cx - 34, top - 18), (cx, top - 80), (cx + 34, top - 18), (x1 - 12, top - 62), (x1, top), (x0, top)], P['pink'], 8, seed, drip=False)
    ux0, uy, ux1 = under_box; spray_line(cv, [(ux0, uy), (ux0 + (ux1 - ux0) * .5, uy + 22), (ux1, uy - 8)], P['pink'], 12, seed + 1)
    spray_line(cv, [(ux1 - 50, uy - 40), (ux1, uy - 8), (ux1 - 58, uy + 26)], P['pink'], 12, seed + 2, drip=False)
    for (x, y, rr) in P.get('sparks', []): paint(cv, cv2.GaussianBlur(star4(x, y, rr * 1.6), (0, 0), 6) * .6, '#ffffff'); paint(cv, star4(x, y, rr), '#ffffff')


# ---------- T36 ----------
def t36_en(name, words, tag, bottom, P):
    """FLUX 스프레이 낱말: 형광색 정도(초록 - 파랑)로 글자만 떠서 원래 색 그대로 검은 벽에 붙이고, 같은 마스크로 번짐 빛."""
    cv = wall(); y = 300; L_all = np.zeros((H, W), np.float32); boxes = []
    for i, (tg, sd, rot) in enumerate(words):
        im = photo(tg, sd); a = np.clip((im[..., 1] - np.maximum(im[..., 0] * .55, im[..., 2]) - 50) / 80, 0, 1)
        x0, y0_, x1, y1 = bbox(a); im, a = im[y0_:y1, x0:x1], a[y0_:y1, x0:x1]
        s_ = 1120 / im.shape[1]; im = cv2.resize(im, (1120, int(im.shape[0] * s_))); a = cv2.resize(a, (1120, im.shape[0]))
        M = cv2.getRotationMatrix2D((560, im.shape[0] / 2), rot, 1); im = cv2.warpAffine(im, M, (1120, im.shape[0])); a = cv2.warpAffine(a, M, (1120, im.shape[0]))
        yy = int(260 + i * 560); full = np.zeros((H, W), np.float32); full[yy:yy + a.shape[0], 40:1160] = a[:max(0, min(a.shape[0], H - yy))]
        paint(cv, np.clip(cv2.GaussianBlur(full, (0, 0), 30) * 1.3, 0, 1) * .5, P['neon']); place(cv, im, 40, yy, a); L_all = np.maximum(L_all, full); boxes.append(bbox(full))
    if P.get('pink'):
        x0, y0, x1, y1 = boxes[0]; accents(cv, L_all, (x0 + 10, y0, x0 + 250, y1), (boxes[1][0] + 40, min(boxes[1][3] + 50, 1360), boxes[1][2] - 40), P)
    m = text_mask(tag, 'PermanentMarker-Regular.ttf', (240, 50, 820, 90), 3.0, 0, -3); paint(cv, m, '#f4f4f4')
    paint(cv, rrect(90, 1440, 1110, 1520, 6, 3), '#f4f4f4'); T(cv, bottom, 600, 1480, 30, '#f4f4f4', 'ArchivoBlack-Regular', 'mm', .06)
    grain(cv, 10); save(cv, name)

def t36_ko(name, lines, tag, bottom, P):
    cv = wall(seed=4); allm = np.zeros((H, W), np.float32)
    for i, (txt, f, box, rot) in enumerate(lines): allm = np.maximum(allm, text_mask(txt, f, box, 1.3, 0, rot))
    allm = cv2.dilate(allm, np.ones((13, 13), np.uint8)); dr = drips(allm, 3, 34); full = np.maximum(allm, dr)
    paint(cv, overspray(full, 2), P['neon']); paint(cv, np.clip(cv2.GaussianBlur(full, (0, 0), 30) * 1.2, 0, 1) * .55, P['neon'])
    paint(cv, full, P['neon']); paint(cv, cv2.GaussianBlur(cv2.erode((full > .5).astype(np.float32), np.ones((9, 9), np.uint8)), (0, 0), 3) * .55, '#f6ffd8')
    if P.get('pink'):
        l1 = text_mask(lines[0][0], lines[0][1], lines[0][2], 1.3, 0, lines[0][3]); l2 = text_mask(lines[1][0], lines[1][1], lines[1][2], 1.3, 0, lines[1][3])
        b1, b2 = bbox(l1), bbox(l2); accents(cv, allm, (b1[0] + 10, b1[1], b1[0] + 260, b1[3]), (b2[0] + 30, min(b2[3] + 70, 1360), b2[2] - 30), P)
    m = text_mask(tag, 'NanumPenScript-Regular.ttf', (300, 50, 700, 100), 3.0, 0, -3); paint(cv, m, '#f4f4f4')
    paint(cv, rrect(90, 1440, 1110, 1520, 6, 3), '#f4f4f4'); T(cv, bottom, 600, 1480, 30, '#f4f4f4', 'GothicA1-Black', 'mm', .04)
    grain(cv, 10); save(cv, name)


# ---------- T37 수정 입체 글꼴 견본 ----------
def t37(name, title, font, sub, charset, mock, P):
    cv = np.zeros((H, W, 3), np.float32); F17.vgrad if hasattr(F17, 'vgrad') else None
    t = np.linspace(0, 1, H)[:, None, None]; cv[:] = hexc(P['top']) * (1 - t) + hexc(P['bot']) * t
    T(cv, sub[0], 600, 50, 18, '#e9e2ff', 'SpaceGrotesk-W700', 'mm', .35)
    cr = cover(photo('r-crystal', 1), 900, 420); lum = cr.max(-1) / 255; a = np.clip((lum - .12) * 2.2, 0, 1); place(cv, cr, 150, 120, a)
    m1 = tm(title[0], font, (80, 90, 1040, 190), 3.0); m2 = tm(title[1], font, (80, 330, 1040, 190), 3.0)
    for m in (m1, m2): paint(cv, cv2.GaussianBlur(m, (0, 0), 14) * .6, P['acc']); paint(cv, m, '#f8f5ff')
    T(cv, sub[1], 600, 560, 26, '#e9e2ff', font, 'mm', .2)
    y0 = 620; cv[y0:y0 + 60] = hexc(P['bar']); T(cv, sub[2], 40, y0 + 30, 22, '#ffffff', 'Montserrat-W800', 'lm', .03)
    paint(cv, rrect(W - 190, y0 + 12, W - 40, y0 + 48, 18), '#ffffff'); T(cv, 'SAVE', W - 115, y0 + 30, 18, P['bar'], 'Montserrat-W800', 'mm', .1)
    yy, xx = np.mgrid[700:1150, 0:W]; cv[700:1150][((xx - yy) // 14) % 9 == 0] = hexc(P['line'])
    T(cv, 'CHARACTER SET', 600, 735, 22, '#e9e2ff', font, 'mm', .3)
    y = 790
    for l in charset: T(cv, l, 600, y, fit(l, font, 1080, 52), '#ffffff', font, 'ma', .04); y += 72
    mx0, my0, mx1, my1 = 400, 1190, 800, 1570; shadow(cv, rrect(mx0, my0, mx1, my1, 6), (0, 14), 18, .6); paint(cv, rrect(mx0, my0, mx1, my1, 6), '#1a0f33')
    c2 = cover(photo('r-crystal', 2), 400, 380); place(cv, c2 * .9, mx0, my0)
    for i, w in enumerate(mock): m = tm(w, font, (mx0 + 30, my0 + 30 + i * 100, 340, 90), 3.0); paint(cv, m, '#ffffff')
    grain(cv, 10); save(cv, name)


# ---------- T38 페인트 롤러 팝 포스터 ----------
def t38(name, seed, title, font, sticker, sfont, foot, P):
    cv = np.zeros((H, W, 3), np.float32); place(cv, cover(photo('i-paintroller', seed), W, H, .5, .3), 0, 0)
    paint(cv, halftone(0, 0, 420, 420, 15, 5) * .9, '#111111')
    c = np.zeros((H, W), np.float32); cv2.circle(c, (1010, 260), 170, 1, -1, cv2.LINE_AA); paint(cv, outline(c, 6), '#111111'); paint(cv, c, P['sticker'])
    m = tm(sticker, sfont, (870, 200, 280, 120), 2.0, -8); paint(cv, m, '#111111')
    for i, (txt, box) in enumerate(title):
        m = text_mask(txt, font, box, 3.0, .22, 4); o = outline(m, 13)
        paint(cv, cv2.warpAffine(o, np.float32([[1, 0, 16], [0, 1, 16]]), (W, H)), P['shadow']); paint(cv, o, '#111111'); paint(cv, m, P['face'])
    cv[H - 80:H - 76, 700:1150] = hexc('#111111'); T(cv, foot, 1150, H - 44, 20, '#111111', 'SpaceGrotesk-W700' if foot.isascii() else 'GothicA1-Black', 'ra', .1)
    grain(cv, 10); save(cv, name)


def t38b(name, ill, titles, sticker, sfont, foot, P, ko=None, itag='i-roller3'):
    """운영자 12/17: 얼굴을 가리지 않고, 롤러 원통이 가로로 보는 사람을 향한 그림(i-roller3, 2차 피드백) + 제목도 FLUX 붓 글씨(l-*)로. 한글은 FLUX가 못 써서 롤러 물감 질감(t-rollerpaint)으로 글자를 채우고 가장자리를 붓처럼 거칠게."""
    cv = np.zeros((H, W, 3), np.float32); place(cv, cover(photo(itag, ill), W, H, .5, .2), 0, 0)
    paint(cv, halftone(0, 0, 380, 380, 15, 5) * .85, '#111111')
    c = np.zeros((H, W), np.float32); cv2.circle(c, (1040, 1300), 140, 1, -1, cv2.LINE_AA); paint(cv, outline(c, 6), '#111111'); paint(cv, c, P['sticker'])
    m = tm(sticker, sfont, (920, 1250, 240, 100), 2.0, -8); paint(cv, m, '#111111')
    if ko is None:
        for (tg, sd, x, y, w_) in titles:
            im = photo(tg, sd); a = np.clip((735 - im.sum(-1)) / 70, 0, 1); x0, y0, x1, y1 = bbox(a); im, a = im[y0:y1, x0:x1], a[y0:y1, x0:x1]
            s_ = w_ / im.shape[1]; im = cv2.resize(im, (w_, int(im.shape[0] * s_))); a = cv2.resize(a, (w_, im.shape[0]))
            full = np.zeros((H, W), np.float32); hh = min(a.shape[0], H - y); full[y:y + hh, x:x + w_] = a[:hh]
            paint(cv, outline(full, 9), '#ffffff'); place(cv, im, x, y, a)
    else:
        tex = cover(photo('t-rollerpaint', 1), W, H); tex = np.clip((tex - tex.mean()) * 1.6 + hexc(P['face']), 0, 255)
        for (txt, f, box) in titles:
            m = text_mask(txt, f, box, 3.0, .18, 4); m = distress(m, 11, holes=.02, edge=.6, scratches=0, streaks=.25)
            o = outline(m, 12); paint(cv, cv2.warpAffine(o, np.float32([[1, 0, 16], [0, 1, 16]]), (W, H)), P['shadow']); paint(cv, o, '#111111')
            cv[:] = cv * (1 - m[..., None]) + tex * m[..., None]
    cv[H - 70:H - 66, W - 520:W - 60] = hexc('#111111'); T(cv, foot, W - 60, H - 34, 20, '#111111', 'SpaceGrotesk-W700' if foot.isascii() else 'GothicA1-Black', 'ra', .1)
    grain(cv, 10); save(cv, name)


# ---------- T16 우주인판 ----------
def t16s():
    F17.t16('t16-spacecamp', ['SPACE', 'CAMP'], [('KIDS CAMP', 'AGES 8-12'), ('DATE', 'JUL 20-24 2027'), ('PLACE', 'SCIENCE MUSEUM')], ['TO', 'THE', 'MOON'], 'MAZE LETTER / NO.09', 'SPACE CAMP 2027 / 5 DAYS',
            dict(F17.P16, bg='#141a33', grid='#1c2546', acc='#3fb6ff', acc2='#cfeaff', paper='#f1f4f9', dim='#7a86a8'))
    from PIL import Image
    p = os.path.join(F17.OUT if hasattr(F17, 'OUT') else '', 't16-spacecamp.png')
    from collage import OUT
    cv = np.asarray(Image.open(os.path.join(OUT, 't16-spacecamp.png')).convert('RGB')).astype(np.float32)
    a = photo('i-astronaut', 1); a = cv2.resize(a, (520, 520)); m = np.clip((735 - a.sum(-1)) / 60, 0, 1)
    n, lab, st, _ = cv2.connectedComponentsWithStats((m > .5).astype(np.uint8)); k = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]); m = cv2.morphologyEx((lab == k).astype(np.float32), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    m = cv2.GaussianBlur(m, (0, 0), 1.2); place(cv, a, 650, 1010, m)
    Image.fromarray(np.clip(cv, 0, 255).astype(np.uint8)).save(os.path.join(OUT, 't16-spacecamp.png')); print('우주인 앉힘')


JOBS = {
 't36en': lambda: t36_en('t36-wildstyle', [('g-wild', 1, -3), ('g-style', 2, 2)], 'graffiti jam 2027', 'SPRAY WORKSHOP · SAT 4PM · HONGDAE WALL', dict(neon='#b6ff2a', pink='#ff2f9a', sparks=[(1080, 230, 26), (130, 1240, 18), (1120, 1090, 14)])),
 't36ko': lambda: t36_ko('t36-bamsae', [('밤새', 'EastSeaDokdo-Regular.ttf', (90, 230, 1020, 500), -4), ('놀자', 'EastSeaDokdo-Regular.ttf', (110, 760, 1000, 500), 3)], '연말 파티 포스터', '12.31 · 밤 10시부터 · 성수 창고', dict(neon='#b6ff2a', pink='#ff2f9a', sparks=[(1090, 260, 24), (120, 1180, 18), (1100, 1300, 14)])),
 't37': lambda: t37('t37-prism', ['PRISM', 'SHARD'], 'Audiowide-Regular', ['INTRODUCING', 'GEOMETRIC SCI-FI DISPLAY', 'Like this typeface?'],
                    ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz', '0123456789', '!?@#$%&()+=<>/'], ['PRI', 'SM', '27'], dict(top='#2a0a5e', bot='#5a1f8a', acc='#c86bff', bar='#e8234a', line='#3b1a70')),
 't38en': lambda: t38('t38-paintparty-v1', 1, [('PAINT', (40, 1050, 760, 230)), ('PARTY', (40, 1270, 760, 230))], 'Anton-Regular.ttf', 'MAKE A MESS.', 'PermanentMarker-Regular.ttf', 'MURAL CLUB / 01', dict(face='#ff7a1a', shadow='#2546ff', sticker='#ff7a1a')),
 't38ko': lambda: t38('t38-byeokhwa', 2, [('벽화', (40, 1040, 620, 240)), ('그리는 날', (40, 1270, 900, 230))], 'BlackHanSans-Regular.ttf', '마음껏!', 'NanumPenScript-Regular.ttf', '동네 벽화 모임 / 01', dict(face='#ff4fa0', shadow='#2546ff', sticker='#ffd21e')),
 't38en2': lambda: t38b('t38-paintparty', 4, [('l-paint', 4, 30, 1190, 590), ('l-party', 2, 60, 1355, 590)], 'MAKE A MESS.', 'PermanentMarker-Regular.ttf', 'MURAL CLUB / 01', dict(sticker='#ff7a1a')),
 't38ko2': lambda: t38b('t38-byeokhwa', 7, [('벽화', 'BlackHanSans-Regular.ttf', (40, 1170, 480, 190)), ('그리는 날', 'BlackHanSans-Regular.ttf', (40, 1370, 700, 170))], '마음껏!', 'NanumPenScript-Regular.ttf', '동네 벽화 모임 / 01', dict(sticker='#ffd21e', face='#ff4fa0', shadow='#2546ff'), ko=True),
 't16s': t16s,
}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
