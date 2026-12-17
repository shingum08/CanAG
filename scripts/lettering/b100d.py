"""100개 채우기 4묶음(T69~T78), GPU 없이(사진은 점심 FLUX 재료 재사용).
python3 scripts/lettering/b100d.py [t69 ... t78]"""
from kit import *
from photo1217b import wall, drips, overspray, spray_line

def t69():  # 운영자 아이디어(12:32): 인물 실루엣을 형광 빛 테두리로 + 스프레이 글자
    cv = wall(seed=6); img = cover(photo('p-streetwear', 1), 900, 1200, .5, .1); pm = subject(img, (.15, .03, .7, .97))
    full = np.zeros((H, W), np.float32); full[260:1460, 150:1050] = pm
    edge = np.clip(cv2.dilate((full > .5).astype(np.float32), np.ones((9, 9), np.uint8)) - (full > .5), 0, 1)
    paint(cv, np.clip(cv2.GaussianBlur(full, (0, 0), 50) * 1.4, 0, 1) * .55, '#ff2f9a')
    inner = duotone(img, '#0c0c0c', '#ff5fb4', gamma=.8, contrast=1.7); place(cv, inner, 150, 260, pm)
    paint(cv, np.clip(cv2.GaussianBlur(edge, (0, 0), 6) * 2, 0, 1), '#ff2f9a'); paint(cv, edge, '#ffd1ea')
    m = text_mask('LIVE', 'PermanentMarker-Regular.ttf', (60, 80, 700, 300), 2.0, 0, -6); m2 = text_mask('TONIGHT', 'PermanentMarker-Regular.ttf', (300, 1180, 860, 240), 2.4, 0, -4)
    for mm in (m, m2):
        f = np.maximum(cv2.dilate(mm, np.ones((5, 5), np.uint8)), drips(mm, 4, 14, (20, 120))); paint(cv, overspray(f, 3), '#b6ff2a'); paint(cv, np.clip(cv2.GaussianBlur(f, (0, 0), 26) * 1.2, 0, 1) * .5, '#b6ff2a'); paint(cv, f, '#b6ff2a')
    T(cv, 'NEON BLOCK · DJ SET · 23:00 · CLUB B2', 600, 1560, 26, '#f4f4f4', 'ArchivoBlack-Regular', 'mm', .08)
    grain(cv, 10); save(cv, 't69-neonsilhouette')

def t70():  # 신제품 출시: 둥글게 자른 제품 사진 + 별 터짐 스티커 + 가격
    cv = canvas('#ffe3ec'); ph = cover(photo('p-jelly', 2), 900, 900); c = np.zeros((900, 900), np.float32); cv2.circle(c, (450, 450), 440, 1, -1, cv2.LINE_AA)
    shadow(cv, disc(600, 760, 440), (0, 20), 30, .3); place(cv, ph, 150, 310, c)
    m = tm('새로 나온', 'BlackHanSans-Regular', (120, 40, 560, 100), 2.0); paint(cv, m, '#d6336c'); m = tm('신맛 곰젤리', 'BlackHanSans-Regular', (120, 160, 960, 130), 2.0); paint(cv, m, '#5f0f40')
    b = np.zeros((H, W), np.float32); pts = [(960 + (150 if k % 2 == 0 else 112) * math.cos(k * math.pi / 12), 1100 + (150 if k % 2 == 0 else 112) * math.sin(k * math.pi / 12)) for k in range(24)]; b = poly(pts)
    paint(cv, b, '#ffd43b'); T(cv, '단돈', 960, 1060, 34, '#5f0f40', 'GothicA1-Black', 'mm'); T(cv, '1,500원', 960, 1120, 48, '#5f0f40', 'BlackHanSans-Regular', 'mm')
    T(cv, '편의점 · 문구점 · 학교 매점에서 만나요', 600, 1300, 36, '#5f0f40', 'GothicA1-Black', 'mm'); T(cv, '레몬 · 자몽 · 청포도 세 가지 맛', 600, 1360, 30, '#d6336c', 'GothicA1-Bold', 'mm')
    save(cv, 't70-launch')

def t71():  # 엽서: 사진으로 채운 거대 글자 + 우표 + 소인
    cv = canvas('#f6efe2'); ph = cover(photo('p-surf', 2), W, H, .5, .5)
    T(cv, 'Greetings from', 600, 170, 90, '#c2410c', 'Pacifico-Regular', 'mm')
    m = tm('YANGYANG', 'Anton-Regular', (40, 260, 1120, 620), 1.4); o = outline(m, 10); paint(cv, cv2.warpAffine(o, np.float32([[1, 0, 14], [0, 1, 14]]), (W, H)), '#1e3a8a'); paint(cv, o, '#ffffff'); cv[:] = cv * (1 - m[..., None]) + ph * m[..., None]
    T(cv, 'SURF · SUN · SALT', 600, 950, 50, '#1e3a8a', 'Montserrat-W900', 'mm', .25)
    sx, sy = 860, 1110; st = rect(sx, sy, sx + 240, sy + 300)
    for k in range(0, 240, 24): st *= 1 - disc(sx + k + 12, sy, 9) * 1; st *= 1 - disc(sx + k + 12, sy + 300, 9)
    for k in range(0, 300, 24): st *= 1 - disc(sx, sy + k + 12, 9); st *= 1 - disc(sx + 240, sy + k + 12, 9)
    paint(cv, st, '#ffffff'); place(cv, cover(photo('p-beach', 1), 200, 250), sx + 20, sy + 25)
    for r in (120, 100): paint(cv, ring(0, 760, 1300, r, 4) * .7, '#475569')
    paint(cv, circle_text('YANGYANG · 2027 · ', 760, 1300, 82, 22, 'Montserrat-W800', spread=358) * .7, '#475569')
    for k in range(5): m = np.zeros((H, W), np.float32); pts = [(880 + j * 15, 1280 + k * 26 + 8 * math.sin(j / 2)) for j in range(20)]; cv2.polylines(m, [np.array(pts, np.int32)], False, 1, 3, cv2.LINE_AA); paint(cv, m * .6, '#475569')
    for k in range(4): cv[1180 + k * 70:1182 + k * 70, 80:680] = hexc('#94a3b8')
    T(cv, 'Wish you were here!', 90, 1150, 52, '#1e3a8a', 'Caveat-W700', 'la')
    save(cv, 't71-postcard')

def t72():  # 책 표지: 한 색 바탕 + 작은 도형 그림 + 세리프 제목
    cv = canvas('#1f4e5f'); c = '#f4e9d8'
    paint(cv, disc(600, 640, 230), '#e9b44c'); paint(cv, rect(0, 640, W, 900), '#1f4e5f')
    for k in range(6): paint(cv, rect(300 + k * 0, 660 + k * 36, 900 - k * 40 + k * 40, 666 + k * 36) * (1 if k % 2 == 0 else .5), '#e9b44c')
    T(cv, '바다의', 600, 1040, 96, c, 'NotoSerifKR-W900', 'mm'); T(cv, '문법', 600, 1160, 96, c, 'NotoSerifKR-W900', 'mm')
    cv[1250:1252, 520:680] = hexc(c); T(cv, '한서윤 장편소설', 600, 1300, 34, c, 'GowunBatang-Bold', 'mm'); T(cv, '물결출판', 600, 1520, 26, '#e9b44c', 'GowunBatang-Bold', 'mm')
    save(cv, 't72-bookcover')

def t73():  # 음반 표지 + 곡 목록: 네모 안 글자 덩어리
    cv = canvas('#e8e4da'); ink = '#16161a'; sq = (100, 100, 1100, 1100)
    paint(cv, rect(*sq), '#ff5c39')
    for i, w in enumerate(['SOFT', 'MACH', 'INE']): m = tm(w, 'ArchivoBlack-Regular', (130, 130 + i * 310, 940, 300), 3.0); paint(cv, m, ink if i != 1 else '#e8e4da')
    T(cv, 'SIDE A', 100, 1170, 30, ink, 'SpaceMono-Bold', 'la'); T(cv, 'SIDE B', 620, 1170, 30, ink, 'SpaceMono-Bold', 'la')
    for i, t in enumerate(['01 Warm Static', '02 Late Bus', '03 Paper Moon', '04 Soft Machine']): T(cv, t, 100, 1220 + i * 50, 30, ink, 'SpaceMono-Regular', 'la')
    for i, t in enumerate(['05 Neon Rain', '06 Small Hours', '07 Echo Park', '08 Goodnight']): T(cv, t, 620, 1220 + i * 50, 30, ink, 'SpaceMono-Regular', 'la')
    T(cv, 'THE QUIET COMPANY · LP · 2027', 1100, 1540, 22, ink, 'SpaceMono-Bold', 'ra')
    save(cv, 't73-album')

def t74():  # 메뉴판: 두 단, 점선 이끌기, 가격
    cv = canvas('#f7f1e3'); ink, acc = '#2d2a26', '#a63d2a'
    T(cv, '골목 식당', 600, 120, 96, ink, 'NotoSerifKR-W900', 'mm'); T(cv, '저녁 메뉴  ·  오후 5시 — 10시', 600, 210, 30, acc, 'GowunBatang-Bold', 'mm'); cv[250:252, 100:1100] = hexc(ink)
    sec = [('밥', [('제육덮밥', '9,000'), ('김치볶음밥', '8,500'), ('버섯솥밥', '11,000'), ('계란말이 정식', '9,500')]), ('면', [('들기름 막국수', '9,000'), ('잔치국수', '7,000'), ('비빔국수', '8,000')]),
           ('곁들임', [('감자전', '8,000'), ('두부김치', '12,000'), ('계란찜', '4,000')]), ('마실 것', [('식혜', '3,000'), ('보리차', '무료'), ('막걸리 한 병', '6,000')])]
    for i, (h_, items) in enumerate(sec):
        x = 100 + (i % 2) * 520; y = 330 + (i // 2) * 520; T(cv, h_, x, y, 48, acc, 'NotoSerifKR-W900', 'la'); y += 80
        for n, p in items:
            T(cv, n, x, y, 34, ink, 'GowunBatang-Bold', 'la'); T(cv, p, x + 460, y, 34, ink, 'GowunBatang-Bold', 'ra')
            w_ = ImageFont.truetype(ff('GowunBatang-Bold'), 34).getlength(n); pw = ImageFont.truetype(ff('GowunBatang-Bold'), 34).getlength(p)
            for xx in range(int(x + w_ + 14), int(x + 460 - pw - 10), 12): paint(cv, disc(xx, y + 26, 2), ink)
            y += 72
    T(cv, '모든 반찬은 다시 담아 드려요 · 포장 가능', 600, 1520, 28, ink, 'GowunBatang-Regular', 'mm')
    save(cv, 't74-menu')

def t75():  # 수료증: 두 줄 테두리, 모서리 장식, 금빛 원형 인장
    cv = canvas('#fbf8f1'); ink, gold = '#26324a', '#b8892f'
    paint(cv, rrect(50, 50, 1150, 1550, 0, 6), ink); paint(cv, rrect(80, 80, 1120, 1520, 0, 2), gold)
    for x, y in [(80, 80), (1120, 80), (80, 1520), (1120, 1520)]: paint(cv, star4(x, y, 30), gold)
    T(cv, 'CERTIFICATE', 600, 260, 100, ink, 'CinzelDecorative-Bold', 'mm'); T(cv, 'OF COMPLETION', 600, 360, 40, gold, 'Marcellus-Regular', 'mm', .3)
    T(cv, 'This certifies that', 600, 520, 36, ink, 'Lora-W400', 'mm'); T(cv, 'Your Name Here', 600, 650, 110, ink, 'GreatVibes-Regular', 'mm'); cv[720:722, 250:950] = hexc(gold)
    para(cv, 'has completed the eight-week beginner pottery course, including wheel throwing, trimming and glazing.', 220, 790, 32, ink, 'Lora-W400', 760, 1.5)
    seal = np.zeros((H, W), np.float32); pts = [(600 + (150 if k % 2 == 0 else 134) * math.cos(k * math.pi / 20), 1200 + (150 if k % 2 == 0 else 134) * math.sin(k * math.pi / 20)) for k in range(40)]
    paint(cv, poly(pts), gold); paint(cv, ring(0, 600, 1200, 108, 3), '#fbf8f1'); T(cv, 'CLAY', 600, 1180, 40, '#fbf8f1', 'CinzelDecorative-Bold', 'mm'); T(cv, 'STUDIO', 600, 1230, 26, '#fbf8f1', 'Marcellus-Regular', 'mm', .2)
    for i, lab in enumerate(['Instructor', 'Date']): cv[1400:1402, 180 + i * 560:480 + i * 560] = hexc(ink); T(cv, lab, 330 + i * 560, 1430, 26, ink, 'Lora-W400', 'mm')
    save(cv, 't75-certificate')

def t76():  # 명함 앞뒤 시안: 어두운 바탕 위 두 장, 그림자
    cv = canvas('#2b2a28'); cw, ch = 900, 520
    for i, (x, y, rot) in enumerate([(150, 200, -4), (150, 860, 3)]):
        card = Image.new('RGBA', (cw, ch), (0, 0, 0, 0)); d = ImageDraw.Draw(card)
        if i == 0:
            d.rectangle([0, 0, cw, ch], fill=(196, 120, 82, 255)); d.text((cw // 2, ch // 2 - 30), '온기 도예', font=ImageFont.truetype(ff('NotoSerifKR-W900'), 110), fill=(250, 240, 228, 255), anchor='mm'); d.text((cw // 2, ch // 2 + 70), 'ONGI CERAMICS STUDIO', font=ImageFont.truetype(ff('Marcellus-Regular'), 30), fill=(250, 240, 228, 255), anchor='mm')
        else:
            d.rectangle([0, 0, cw, ch], fill=(250, 244, 236, 255)); d.text((70, 90), '이름을 넣는 자리', font=ImageFont.truetype(ff('NotoSerifKR-W900'), 56), fill=(60, 44, 36, 255)); d.text((70, 170), '대표 · 도예가', font=ImageFont.truetype(ff('GowunBatang-Bold'), 30), fill=(196, 120, 82, 255))
            for k, l in enumerate(['010-0000-0000', 'hello@ongi.studio', '서울 성북구 동네길 12, 1층']): d.text((70, 300 + k * 50), l, font=ImageFont.truetype(ff('GowunBatang-Regular'), 30), fill=(60, 44, 36, 255))
            d.ellipse([cw - 220, 60, cw - 70, 210], fill=(196, 120, 82, 255))
        card = card.rotate(rot, Image.BICUBIC, expand=True); a = np.asarray(card).astype(np.float32); al = a[..., 3] / 255
        full = np.zeros((H, W), np.float32); full[y:y + al.shape[0], x:x + al.shape[1]] = al[:H - y, :W - x]; shadow(cv, full, (16, 24), 22, .55); place(cv, a[..., :3], x, y, al)
    T(cv, '명함 앞 · 뒤', 600, 1540, 26, '#cfc6b8', 'GothicA1-Bold', 'mm')
    save(cv, 't76-bizcard')

def t77():  # 주간 계획표: 요일 칸 + 체크칸 + 습관 칸
    cv = canvas('#f5f5f0'); ink, acc = '#2f3e46', '#84a98c'
    T(cv, 'WEEKLY', 80, 90, 110, ink, 'Montserrat-W900', 'la'); T(cv, 'planner', 680, 150, 90, acc, 'Caveat-W700', 'la'); T(cv, 'WEEK OF ____ / ____', 80, 250, 30, ink, 'SpaceMono-Bold', 'la')
    days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
    for i, d in enumerate(days):
        x, y = 80 + (i % 2) * 530, 320 + (i // 2) * 250; paint(cv, rrect(x, y, x + 510, y + 230, 18, 3), ink); paint(cv, rrect(x, y, x + 120, y + 50, 18), acc); T(cv, d, x + 60, y + 25, 26, '#ffffff', 'Montserrat-W800', 'mm')
        for k in range(3): paint(cv, rrect(x + 30, y + 80 + k * 46, x + 56, y + 106 + k * 46, 4, 3), ink); cv[y + 104 + k * 46:y + 106 + k * 46, x + 70:x + 480] = hexc('#c9cfc5')
    x, y = 610, 1070; paint(cv, rrect(x, y, x + 510, y + 230, 18, 3), ink); T(cv, 'HABITS', x + 30, y + 30, 26, acc, 'Montserrat-W800', 'la')
    for r_, h_ in enumerate(['Water', 'Walk', 'Read']):
        T(cv, h_, x + 30, y + 90 + r_ * 45, 24, ink, 'Montserrat-W600', 'la')
        for k in range(7): paint(cv, ring(0, x + 190 + k * 44, y + 103 + r_ * 45, 14, 3), ink)
    T(cv, 'NOTES', 80, 1350, 26, acc, 'Montserrat-W800', 'la')
    for k in range(3): cv[1410 + k * 50:1412 + k * 50, 80:1120] = hexc('#c9cfc5')
    save(cv, 't77-planner')

def t78():  # 레시피 카드: 위 사진, 재료 목록, 순서 번호
    cv = canvas('#fff8ee'); ink, acc = '#3d2c1e', '#d97706'
    place(cv, cover(photo('p-croissant', 2), W, 560, .5, .5), 0, 0); paint(cv, rrect(60, 500, 1140, 640, 20), '#fff8ee')
    T(cv, '5분 버터 토스트', 100, 535, 72, ink, 'BlackHanSans-Regular', 'la'); T(cv, '1인분 · 약불 · 쉬움', 1100, 560, 28, acc, 'GothicA1-Bold', 'ra')
    T(cv, '재료', 100, 700, 40, acc, 'BlackHanSans-Regular', 'la')
    for i, it in enumerate(['식빵 2장', '버터 20g', '설탕 1큰술', '시나몬 가루 조금']): paint(cv, disc(115, 790 + i * 62, 8), acc); T(cv, it, 140, 790 + i * 62, 34, ink, 'GowunDodum-Regular', 'lm')
    T(cv, '만드는 순서', 560, 700, 40, acc, 'BlackHanSans-Regular', 'la')
    steps = ['버터를 실온에 두어 부드럽게 해요.', '식빵 한 면에 버터를 고루 발라요.', '설탕과 시나몬을 솔솔 뿌려요.', '마른 팬 약불에 버터 면이 아래로 가게 올려 노릇하게 구워요.']
    y = 770
    for i, s_ in enumerate(steps):
        paint(cv, disc(585, y + 20, 24), ink); T(cv, str(i + 1), 585, y + 20, 28, '#fff8ee', 'Anton-Regular', 'mm'); y = para(cv, s_, 630, y, 30, ink, 'GowunDodum-Regular', 480, 1.4) + 24
    T(cv, '굽는 시간은 팬마다 달라요. 가장자리가 갈색이 되면 뒤집어 확인해요.', 600, 1520, 24, '#8a6a4a', 'GowunDodum-Regular', 'mm')
    save(cv, 't78-recipe')

JOBS = {k: v for k, v in globals().items() if k.startswith('t') and k[1:].isdigit()}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
