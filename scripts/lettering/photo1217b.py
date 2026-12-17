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


# ---------- T36 ----------
def t36_en(name, words, tag, bottom, P):
    """FLUX 스프레이 낱말: 형광색 정도(초록 - 파랑)로 글자만 떠서 원래 색 그대로 검은 벽에 붙이고, 같은 마스크로 번짐 빛."""
    cv = wall(); y = 300
    for i, (tg, sd, rot) in enumerate(words):
        im = photo(tg, sd); a = np.clip((im[..., 1] - np.maximum(im[..., 0] * .55, im[..., 2]) - 50) / 80, 0, 1)
        x0, y0_, x1, y1 = bbox(a); im, a = im[y0_:y1, x0:x1], a[y0_:y1, x0:x1]
        s_ = 1120 / im.shape[1]; im = cv2.resize(im, (1120, int(im.shape[0] * s_))); a = cv2.resize(a, (1120, im.shape[0]))
        M = cv2.getRotationMatrix2D((560, im.shape[0] / 2), rot, 1); im = cv2.warpAffine(im, M, (1120, im.shape[0])); a = cv2.warpAffine(a, M, (1120, im.shape[0]))
        yy = int(260 + i * 560); full = np.zeros((H, W), np.float32); full[yy:yy + a.shape[0], 40:1160] = a[:max(0, min(a.shape[0], H - yy))]
        paint(cv, np.clip(cv2.GaussianBlur(full, (0, 0), 30) * 1.3, 0, 1) * .5, P['neon']); place(cv, im, 40, yy, a)
    m = text_mask(tag, 'PermanentMarker-Regular.ttf', (140, 70, 920, 110), 3.0, 0, -3); paint(cv, m, '#f4f4f4')
    paint(cv, rrect(90, 1440, 1110, 1520, 6, 3), '#f4f4f4'); T(cv, bottom, 600, 1480, 30, '#f4f4f4', 'ArchivoBlack-Regular', 'mm', .06)
    grain(cv, 10); save(cv, name)

def t36_ko(name, lines, tag, bottom, P):
    cv = wall(seed=4); allm = np.zeros((H, W), np.float32)
    for i, (txt, f, box, rot) in enumerate(lines): allm = np.maximum(allm, text_mask(txt, f, box, 1.3, 0, rot))
    allm = cv2.dilate(allm, np.ones((13, 13), np.uint8)); dr = drips(allm, 3, 34); full = np.maximum(allm, dr)
    paint(cv, overspray(full, 2), P['neon']); paint(cv, np.clip(cv2.GaussianBlur(full, (0, 0), 30) * 1.2, 0, 1) * .55, P['neon'])
    paint(cv, full, P['neon']); paint(cv, cv2.GaussianBlur(cv2.erode((full > .5).astype(np.float32), np.ones((9, 9), np.uint8)), (0, 0), 3) * .55, '#f6ffd8')
    m = text_mask(tag, 'NanumPenScript-Regular.ttf', (200, 60, 800, 120), 3.0, 0, -3); paint(cv, m, '#f4f4f4')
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
 't36en': lambda: t36_en('t36-wildstyle', [('g-wild', 1, -3), ('g-style', 2, 2)], 'graffiti jam 2027', 'SPRAY WORKSHOP · SAT 4PM · HONGDAE WALL', dict(neon='#b6ff2a')),
 't36ko': lambda: t36_ko('t36-bamsae', [('밤새', 'EastSeaDokdo-Regular.ttf', (90, 230, 1020, 500), -4), ('놀자', 'EastSeaDokdo-Regular.ttf', (110, 760, 1000, 500), 3)], '연말 파티 포스터', '12.31 · 밤 10시부터 · 성수 창고', dict(neon='#b6ff2a')),
 't37': lambda: t37('t37-prism', ['PRISM', 'SHARD'], 'Audiowide-Regular', ['INTRODUCING', 'GEOMETRIC SCI-FI DISPLAY', 'Like this typeface?'],
                    ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz', '0123456789', '!?@#$%&()+=<>/'], ['PRI', 'SM', '27'], dict(top='#2a0a5e', bot='#5a1f8a', acc='#c86bff', bar='#e8234a', line='#3b1a70')),
 't38en': lambda: t38('t38-paintparty', 1, [('PAINT', (40, 1050, 760, 230)), ('PARTY', (40, 1270, 760, 230))], 'Anton-Regular.ttf', 'MAKE A MESS.', 'PermanentMarker-Regular.ttf', 'MURAL CLUB / 01', dict(face='#ff7a1a', shadow='#2546ff', sticker='#ff7a1a')),
 't38ko': lambda: t38('t38-byeokhwa', 2, [('벽화', (40, 1040, 620, 240)), ('그리는 날', (40, 1270, 900, 230))], 'BlackHanSans-Regular.ttf', '마음껏!', 'NanumPenScript-Regular.ttf', '동네 벽화 모임 / 01', dict(face='#ff4fa0', shadow='#2546ff', sticker='#ffd21e')),
 't16s': t16s,
}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
