"""100개 채우기 6묶음(T89~T103), GPU 없이.
python3 scripts/lettering/b100f.py [t89 ... t103]"""
from kit import *

def t89():  # 칠판 메뉴: 칠판 결 + 분필 글씨(가장자리 거칠게) + 손그림 선
    cv = canvas('#24312b'); cv += ((noise(2, 3, 3) - .5) * 22)[..., None]; paint(cv, cv2.GaussianBlur((noise(40, 2, 5) > .6).astype(np.float32), (0, 0), 20) * .12, '#ffffff')
    paint(cv, rrect(20, 20, 1180, 1580, 10, 26), '#8a5a35')
    def chalk(m, c='#f1f1ea'): paint(cv, m * (0.75 + 0.25 * (noise(1.2, 1, 7) > .3)), c)
    chalk(tm('오늘의 커피', 'NanumPenScript-Regular', (150, 80, 900, 200), 2.0))
    for i, (n, p) in enumerate([('아메리카노', '4,000'), ('카페라테', '4,500'), ('바닐라 라테', '5,000'), ('아인슈페너', '5,500'), ('핸드드립', '6,000')]):
        y = 400 + i * 120; T(cv, n, 140, y, 64, '#f1f1ea', 'NanumPenScript-Regular', 'lm'); T(cv, p, 1060, y, 64, '#ffe08a', 'NanumPenScript-Regular', 'rm')
        m = np.zeros((H, W), np.float32); cv2.line(m, (460, y + 10), (860, y + 14), 1, 2, cv2.LINE_AA); chalk(m * .5)
    chalk(tm('디저트', 'NanumPenScript-Regular', (140, 1040, 400, 110), 2.0), '#ffb3c1')
    for i, (n, p) in enumerate([('당근 케이크', '6,500'), ('소금빵', '3,500')]): y = 1190 + i * 110; T(cv, n, 140, y, 60, '#f1f1ea', 'NanumPenScript-Regular', 'lm'); T(cv, p, 1060, y, 60, '#ffe08a', 'NanumPenScript-Regular', 'rm')
    m = np.zeros((H, W), np.float32); cv2.ellipse(m, (950, 1080), (110, 60), 0, 0, 360, 1, 3, cv2.LINE_AA); chalk(m); T(cv, '오늘만!', 950, 1080, 44, '#ffb3c1', 'NanumPenScript-Regular', 'mm')
    save(cv, 't89-chalkboard')

def t90():  # 스티커 묶음: 흰 테두리 오려 낸 스티커 여러 장
    cv = canvas('#cfe8ff'); r = np.random.default_rng(4)
    def sticker(m, c, txt_m=None, tc='#111111'):
        shadow(cv, outline(m, 14), (6, 10), 8, .25); paint(cv, outline(m, 14), '#ffffff'); paint(cv, m, c)
        if txt_m is not None: paint(cv, txt_m, tc)
    sticker(disc(320, 360, 200), '#ff5d8f', tm('HELLO', 'Shrikhand-Regular', (170, 300, 300, 120), 2.0, -8), '#ffffff')
    sticker(poly([(760, 160), (1100, 220), (1040, 520), (700, 460)]), '#ffd23f', tm('SUMMER\nSTICKERS'.split('\n')[0], 'Anton-Regular', (740, 260, 320, 150), 2.0, -10))
    star = poly([(600 + (230 if k % 2 == 0 else 110) * math.cos(k * math.pi / 5 - math.pi / 2), 800 + (230 if k % 2 == 0 else 110) * math.sin(k * math.pi / 5 - math.pi / 2)) for k in range(10)])
    sticker(star, '#7c5cff', tm('WOW', 'Bungee-Regular', (500, 760, 200, 90), 2.0), '#ffffff')
    sticker(rrect(120, 1000, 560, 1220, 110), '#2ec4b6', tm('chill', 'Pacifico-Regular', (170, 1020, 340, 170), 2.0, 6), '#ffffff')
    sticker(heart_(860, 1150, 220) if False else disc(880, 1150, 180), '#ff7a3d', tm('NO.1', 'Anton-Regular', (790, 1080, 180, 140), 2.0, 8), '#ffffff')
    T(cv, 'STICKER PACK VOL.1 · 6 DIE-CUT STICKERS · 3,000 KRW', 600, 1500, 28, '#1d3557', 'Montserrat-W800', 'mm', .05)
    save(cv, 't90-stickers')

def t91():  # 타자기 편지: 종이 + 고정폭 글 + 지운 줄 + 손글씨 서명
    cv = canvas('#f3ead8'); cv += ((noise(2, 3, 8) - .5) * 16)[..., None]; ink = '#2b2b2b'
    lines = ['Dear neighbor,', '', 'We are opening a tiny reading room', 'on the corner of Elm Street.', '', 'There will be tea, quiet chairs,', 'and books you can borrow', 'without a library card.', '', 'Come by any evening after six.']
    y = 220
    for l in lines: T(cv, l, 140, y, 42, ink, 'SpecialElite-Regular', 'la'); y += 70
    T(cv, 'without a library card.', 140, 220 + 7 * 70, 42, ink, 'SpecialElite-Regular', 'la')
    cv[220 + 2 * 70 + 24:220 + 2 * 70 + 28, 140:880] = hexc('#b3261e')
    T(cv, 'small', 900, 220 + 2 * 70 - 10, 46, '#b3261e', 'Caveat-W700', 'la')
    T(cv, 'Warmly,', 140, 1080, 42, ink, 'SpecialElite-Regular', 'la'); T(cv, 'The Elm Street Readers', 140, 1150, 84, '#1f3a68', 'Caveat-W700', 'la')
    paint(cv, ring(0, 980, 1300, 110, 4) * .6, '#b3261e'); T(cv, 'OPEN', 980, 1280, 44, '#b3261e', 'SpecialElite-Regular', 'mm'); T(cv, 'SINCE 2027', 980, 1330, 22, '#b3261e', 'SpecialElite-Regular', 'mm')
    save(cv, 't91-typewriter')

def t92():  # 전후 비교: 한 사진을 반은 흑백·반은 컬러, 가운데 손잡이
    cv = canvas('#111111'); ph = cover(photo('p-bakery', 2), W, 1200, .5, .5)
    place(cv, bw(ph, 1.1) * .8, 0, 200); place(cv, ph[:, 600:], 600, 200)
    cv[200:1400, 597:603] = 255; paint(cv, disc(600, 800, 50), '#ffffff'); T(cv, '◀ ▶', 600, 800, 30, '#111111', 'IBMPlexSansKR-Bold', 'mm')
    T(cv, '정리 전', 300, 1340, 40, '#ffffff', 'BlackHanSans-Regular', 'mm'); T(cv, '정리 후', 900, 1340, 40, '#ffd23f', 'BlackHanSans-Regular', 'mm')
    m = tm('빵집이 달라졌어요', 'BlackHanSans-Regular', (80, 50, 1040, 120), 2.0); paint(cv, m, '#ffffff')
    T(cv, '가게 정리 컨설팅 · 진열대 다시 짜기 · 무료 상담', 600, 1490, 30, '#bbbbbb', 'GothicA1-Bold', 'mm')
    save(cv, 't92-beforeafter')

def t93():  # 영화 포스터 크레딧 블록: 큰 제목 + 좁고 긴 출연진 글
    cv = canvas('#0d1b2a'); ph = duotone(cover(photo('m-sky', 2), W, 1000), '#0d1b2a', '#ffb703', contrast=1.4); place(cv, ph, 0, 0)
    g = np.zeros((H, W), np.float32); g[600:1100] = np.linspace(0, 1, 500)[:, None]; g[1100:] = 1; paint(cv, g, '#0d1b2a')
    T(cv, 'A FILM BY JUNE PARK', 600, 80, 26, '#ffffff', 'Montserrat-W600', 'mm', .5)
    m = tm('CLOUD', 'BebasNeue-Regular', (100, 900, 1000, 260), 3.0); paint(cv, m, '#ffffff'); m = tm('ATLAS', 'BebasNeue-Regular', (100, 1150, 1000, 200), 3.0); paint(cv, m, '#ffb703')
    cred = 'NORTH ROAD PICTURES PRESENTS · A JUNE PARK FILM · "CLOUD ATLAS OF A SMALL TOWN" · STARRING MINA KO · DAVID LEE · HANA SEO · MUSIC BY SOFT ENGINE · EDITED BY KAI OH · PRODUCED BY RIVERSIDE FILMS'
    para(cv, cred, 120, 1400, 22, '#c9d6e3', 'BebasNeue-Regular', 960, 1.2)
    T(cv, 'IN THEATERS SUMMER 2027', 600, 1540, 30, '#ffffff', 'BebasNeue-Regular', 'mm', .3)
    save(cv, 't93-movie')

def t94():  # 전시 벽 안내판: 넓은 여백 + 작은 설명판 + 가는 선
    cv = canvas('#f5f4f0'); ink = '#222222'
    paint(cv, rect(200, 260, 1000, 1060), '#d8d4cc'); place(cv, cover(photo('p-paper', 2), 760, 760), 220, 280)
    cv[1160:1161, 200:1000] = hexc(ink)
    T(cv, '구겨진 파랑', 200, 1200, 48, ink, 'NotoSerifKR-W900', 'la'); T(cv, '종이, 빛, 손의 흔적 · 2027', 200, 1270, 28, '#666666', 'GowunBatang-Regular', 'la')
    para(cv, '버려질 종이를 한 장씩 펴서 다시 찍었다. 주름 하나하나가 그날의 손을 기억한다.', 200, 1330, 26, '#444444', 'GowunBatang-Regular', 560, 1.6)
    T(cv, '제3전시실', 1000, 1200, 22, '#666666', 'GowunBatang-Bold', 'ra'); T(cv, '사진 · 76 × 76 cm', 1000, 1240, 22, '#666666', 'GowunBatang-Regular', 'ra')
    T(cv, '작은 것들의 미술관 — 2027 봄 기획전', 600, 120, 26, ink, 'GowunBatang-Bold', 'mm')
    save(cv, 't94-walllabel')

def t95():  # 등번호 포스터: 유니폼 모양 + 거대 번호 + 이름
    cv = canvas('#0b3d2e'); shirt = poly([(330, 300), (500, 250), (600, 330), (700, 250), (870, 300), (1040, 520), (900, 600), (870, 520), (870, 1250), (330, 1250), (330, 520), (300, 600), (160, 520)])
    shadow(cv, shirt, (0, 20), 25, .4); paint(cv, shirt, '#f5f1e6'); paint(cv, poly([(500, 250), (600, 330), (700, 250), (680, 240), (600, 300), (520, 240)]), '#d62828')
    T(cv, 'CAPTAIN', 600, 420, 40, '#0b3d2e', 'Montserrat-W900', 'mm', .3)
    m = tm('10', 'Anton-Regular', (390, 470, 420, 640), 1.2); paint(cv, outline(m, 8), '#0b3d2e'); paint(cv, m, '#d62828')
    T(cv, 'THANK YOU, NO.10', 600, 1350, 70, '#f5f1e6', 'Anton-Regular', 'mm', .03); T(cv, 'FAREWELL MATCH · SUN 3PM · TOWN STADIUM', 600, 1440, 30, '#f2c14e', 'Montserrat-W800', 'mm', .1)
    save(cv, 't95-jersey')

def t96():  # 엇갈린 테이프 띠: 경고 테이프처럼 글자 띠가 서로 엇갈림
    cv = canvas('#1b1b1b')
    for ang, y0, c, tc, txt in [(-14, 500, '#ffd400', '#111111', 'BIG SALE · '), (10, 760, '#ff3b30', '#ffffff', 'LAST 3 DAYS · '), (-6, 1030, '#ffffff', '#111111', 'EVERYTHING 50% · ')]:
        band = np.zeros((H, W), np.float32); M = cv2.getRotationMatrix2D((600, y0), ang, 1.4); b = rect(0, y0 - 70, W, y0 + 70)
        tx = np.zeros((H, W), np.float32); im = Image.new('L', (2400, 140), 0); ImageDraw.Draw(im).text((0, 70), txt * 8, font=ImageFont.truetype(ff('Anton-Regular'), 72), fill=255, anchor='lm'); a = np.asarray(im).astype(np.float32) / 255
        tx[y0 - 70:y0 + 70, :] = a[:, 400:400 + W]
        b = cv2.warpAffine(b, M, (W, H)); tx = cv2.warpAffine(tx, M, (W, H)) * b; shadow(cv, b, (0, 12), 10, .6); paint(cv, b, c); paint(cv, tx, tc)
    T(cv, 'NEIGHBORHOOD SHOE OUTLET', 600, 150, 54, '#ffffff', 'Anton-Regular', 'mm', .05); T(cv, 'FRI — SUN · 10AM — 9PM', 600, 1400, 40, '#ffd400', 'Anton-Regular', 'mm', .1)
    save(cv, 't96-tapes')

def t97():  # 그라데이션 글자: 글자 속만 노을색, 바탕은 거의 흰색
    cv = canvas('#fbf7f2'); m = tm('노을', 'BlackHanSans-Regular', (120, 200, 960, 560), 1.6); m2 = tm('산책', 'BlackHanSans-Regular', (120, 780, 960, 560), 1.6)
    t = np.clip((np.arange(H, dtype=np.float32)[:, None] - 200) / 1140, 0, 1)[..., None]; col = hexc('#ffb347') * (1 - t) + hexc('#ff5e62') * t * .6 + hexc('#6a3093') * t * .4 * 0 + hexc('#7b2ff7') * (t ** 2) * .5
    full = np.maximum(m, m2); cv[:] = cv * (1 - full[..., None]) + col * full[..., None]; cv += ((noise(1.3, 1, 4) - .5) * 30 * full)[..., None]
    T(cv, '해 질 녘 한강 걷기 · 매주 금요일 오후 6시 반', 600, 1430, 32, '#7a4b6a', 'GothicA1-Black', 'mm'); T(cv, '반포 달빛광장 출발 · 5km', 600, 1490, 26, '#ff7a5c', 'GothicA1-Bold', 'mm')
    save(cv, 't97-gradienttype')

def t98():  # 체크리스트: 손그림 체크칸 + 준비물 목록
    cv = canvas('#fffaf0'); ink, acc = '#264653', '#e76f51'
    m = tm('여행 준비물', 'BlackHanSans-Regular', (80, 60, 700, 150), 2.0); paint(cv, m, ink); T(cv, '2박 3일 제주', 1120, 130, 40, acc, 'NanumPenScript-Regular', 'rm')
    items = [('여권 대신 신분증', True), ('충전기 · 보조배터리', True), ('선크림', False), ('수영복', False), ('가벼운 겉옷', True), ('상비약', False), ('우산', False), ('엽서와 펜', True)]
    for i, (it, ok) in enumerate(items):
        x, y = 100 + (i % 2) * 520, 320 + (i // 2) * 160; m = np.zeros((H, W), np.float32); cv2.rectangle(m, (x, y), (x + 60, y + 60), 1, 4, cv2.LINE_AA); paint(cv, m, ink)
        if ok: m = np.zeros((H, W), np.float32); cv2.polylines(m, [np.array([(x + 8, y + 30), (x + 26, y + 52), (x + 70, y - 10)], np.int32)], False, 1, 7, cv2.LINE_AA); paint(cv, m, acc)
        T(cv, it, x + 90, y + 30, 46, ink, 'NanumPenScript-Regular', 'lm')
    paint(cv, rrect(100, 1020, 1100, 1400, 30, 4), ink); T(cv, '잊지 말 것!', 140, 1070, 44, acc, 'NanumPenScript-Regular', 'la')
    para(cv, '렌터카 예약 번호 캡처해 두기 · 공항 가는 버스 첫차 6시 10분 · 숙소 체크인 오후 3시', 140, 1140, 40, ink, 'NanumPenScript-Regular', 920, 1.4)
    save(cv, 't98-checklist')

def t99():  # 부푼 글자: 거리 변환으로 둥글게 부푼 명암 + 반짝 빛
    cv = canvas('#ffd6e8'); m = tm('PUFFY', 'Chango-Regular', (80, 360, 1040, 420), 2.0)
    d = cv2.distanceTransform((m > .5).astype(np.uint8), cv2.DIST_L2, 5); dn = np.clip(d / 40, 0, 1); sh = np.sqrt(1 - (1 - dn) ** 2)
    base = hexc('#7b61ff'); col = base[None, None, :] * (0.55 + 0.45 * sh[..., None]); hl = np.clip(cv2.GaussianBlur(cv2.warpAffine(dn, np.float32([[1, 0, 8], [0, 1, 12]]), (W, H)) - dn, (0, 0), 3) * -3, 0, 1)
    shadow(cv, m, (0, 24), 20, .35, '#7b2f6b'); cv[:] = cv * (1 - m[..., None]) + col * m[..., None]; paint(cv, np.clip(dn - cv2.warpAffine(dn, np.float32([[1, 0, -6], [0, 1, -9]]), (W, H)), 0, 1) * m * 1.5, '#ffffff')
    m2 = tm('JACKETS', 'Chango-Regular', (240, 840, 720, 160), 2.0); paint(cv, m2, '#ff4fa0')
    T(cv, 'WINTER PADDING POP-UP · DEC 1-14 · SEONGSU', 600, 1250, 32, '#7b2f6b', 'Montserrat-W800', 'mm', .08)
    save(cv, 't99-puffy')

def t100():  # 협박 편지식 오려 붙인 글자: 글자마다 다른 글꼴·색 상자
    cv = canvas('#ece6da'); cv += ((noise(2, 2, 5) - .5) * 14)[..., None]; r = np.random.default_rng(11)
    fonts = ['Anton-Regular', 'PlayfairDisplay-W900', 'Bungee-Regular', 'Shrikhand-Regular', 'SpaceMono-Bold', 'AbrilFatface-Regular', 'ArchivoBlack-Regular', 'Righteous-Regular']
    cols = [('#111111', '#ffffff'), ('#ffffff', '#111111'), ('#ffd23f', '#111111'), ('#e63946', '#ffffff'), ('#457b9d', '#ffffff'), ('#f1faee', '#e63946')]
    for li, word in enumerate(['WE', 'ARE', 'OPEN']):
        x = 100; y = 200 + li * 360; sz = 300
        for ch in word:
            f = fonts[r.integers(len(fonts))]; bg, fg = cols[r.integers(len(cols))]; w_ = int(sz * r.uniform(.7, .95)); rot = r.uniform(-8, 8)
            box = torn_rect(x, y, x + w_, y + sz, int(r.integers(99)), 5); M = cv2.getRotationMatrix2D((x + w_ / 2, y + sz / 2), rot, 1); box = cv2.warpAffine(box, M, (W, H))
            shadow(cv, box, (6, 8), 5, .3); paint(cv, box, bg); paint(cv, tm(ch, f, (x + 20, y + 30, w_ - 40, sz - 60), 1.4, rot), fg); x += w_ + 20
    T(cv, 'THE ZINE SHOP — BACK FROM WINTER BREAK — MON 03.02', 600, 1450, 28, '#111111', 'SpaceMono-Bold', 'mm')
    save(cv, 't100-ransom')

def t101():  # 반복 로고 벽지: 작은 로고를 비스듬히 되풀이 + 가운데 배지
    cv = canvas('#0f3d3e'); m = np.zeros((H, W), np.float32); im = Image.new('L', (W * 2, H * 2), 0); d = ImageDraw.Draw(im); f = ImageFont.truetype(ff('Shrikhand-Regular'), 56)
    for r_ in range(0, H * 2, 110):
        for c_ in range(-200, W * 2, 360): d.text((c_ + (r_ // 110 % 2) * 180, r_), 'mossy', font=f, fill=255)
    a = np.asarray(im.rotate(20, Image.BICUBIC)).astype(np.float32)[H // 2:H // 2 + H, W // 2:W // 2 + W] / 255; paint(cv, a * .55, '#2f7a5f')
    paint(cv, disc(600, 760, 330), '#f3e9d2'); paint(cv, ring(0, 600, 760, 300, 4), '#0f3d3e')
    m = tm('mossy', 'Shrikhand-Regular', (360, 650, 480, 180), 2.0); paint(cv, m, '#0f3d3e'); T(cv, 'PLANT SHOP', 600, 880, 30, '#0f3d3e', 'Montserrat-W800', 'mm', .4)
    paint(cv, circle_text('GREEN THINGS FOR SMALL ROOMS · EST. 2027 · ', 600, 760, 260, 26, 'Montserrat-W800', spread=358), '#0f3d3e')
    save(cv, 't101-pattern')

def t102():  # 카드 점(타로풍) 아치 테두리 + 별·달 그림 + 장식 글
    cv = canvas('#141a33'); gold = '#e8c87a'
    a = rrect(260, 180, 940, 1380, 30, 0); arch = np.zeros((H, W), np.float32); cv2.ellipse(arch, (600, 520), (300, 300), 0, 180, 360, 1, 4, cv2.LINE_AA); arch += rect(300, 520, 304, 1300) + rect(896, 520, 900, 1300) + rect(300, 1298, 900, 1302)
    paint(cv, rrect(260, 180, 940, 1380, 30, 5), gold); paint(cv, arch, gold)
    paint(cv, disc(600, 620, 120), gold); paint(cv, disc(650, 590, 110), '#141a33')
    for (x, y, rr) in [(480, 900, 40), (720, 980, 26), (600, 1100, 50), (450, 1150, 20), (760, 1200, 30)]: paint(cv, star4(x, y, rr), gold)
    T(cv, 'XVII', 600, 360, 50, gold, 'CinzelDecorative-Bold', 'mm'); T(cv, 'THE STAR', 600, 1330, 44, gold, 'CinzelDecorative-Bold', 'mm', .1)
    T(cv, 'Reading Night', 600, 1470, 70, '#f3e6c8', 'GreatVibes-Regular', 'mm'); T(cv, 'TEA · CARDS · CANDLES — FRIDAY 9PM', 600, 1550, 24, gold, 'Marcellus-Regular', 'mm', .2)
    save(cv, 't102-tarot')

def t103():  # 성분표 라벨: 영양 성분표 틀을 빌린 재미 문구
    cv = canvas('#ffe66d'); ink = '#111111'; x0, x1 = 220, 980
    paint(cv, rect(x0 - 10, 220, x1 + 10, 1240), '#ffffff'); paint(cv, rrect(x0 - 10, 220, x1 + 10, 1240, 0, 6), ink)
    T(cv, '인생 성분표', x0 + 20, 250, 84, ink, 'BlackHanSans-Regular', 'la'); cv[370:376, x0:x1] = hexc(ink); T(cv, '1일 제공량 · 하루 24시간', x0 + 20, 400, 30, ink, 'GothicA1-Bold', 'la'); cv[450:466, x0:x1] = hexc(ink)
    rows = [('잠', '8시간', '33%'), ('일', '8시간', '33%'), ('밥', '3끼', '13%'), ('산책', '30분', '2%'), ('멍때리기', '1시간', '4%'), ('웃음', '무제한', '100%')]
    y = 490
    for i, (a, b, c) in enumerate(rows):
        T(cv, a, x0 + 20, y, 40, ink, 'BlackHanSans-Regular', 'la'); T(cv, b, x0 + 360, y, 36, ink, 'GothicA1-Bold', 'la'); T(cv, c, x1 - 20, y, 40, ink, 'BlackHanSans-Regular', 'ra'); y += 80; cv[y - 14:y - 12, x0:x1] = hexc(ink)
    cv[y:y + 10, x0:x1] = hexc(ink); para(cv, '* 하루 권장량은 사람마다 달라요. 오늘은 조금 덜 일하고 조금 더 웃으세요.', x0 + 20, y + 40, 28, ink, 'GothicA1-Regular', x1 - x0 - 40, 1.5)
    T(cv, '동네 문구점 다이어리 2027 · 첫 장에 붙여 쓰는 스티커', 600, 1540, 26, ink, 'GothicA1-Black', 'mm')
    save(cv, 't103-label')

JOBS = {k: v for k, v in globals().items() if k.startswith('t') and k[1:].isdigit()}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
