"""100개 채우기 3묶음(T59~T68), GPU 없이.
python3 scripts/lettering/b100c.py [t59 ... t68]"""
from kit import *

def t59():  # 원형 배지: 둘레 글자, 별, 리본 띠, 가운데 큰 글자
    cv = canvas('#f1e6d0'); ink, red = '#2b1d14', '#b23a2a'
    paint(cv, disc(600, 700, 470), ink); paint(cv, disc(600, 700, 450), '#f1e6d0'); paint(cv, ring(0, 600, 700, 340, 6), ink)
    paint(cv, circle_text('SMALL BATCH · SLOW ROAST · SINCE 2027 · ', 600, 700, 395, 46, 'Montserrat-W800', spread=358), ink)
    m = tm('BEAN', 'AlfaSlabOne-Regular', (330, 520, 540, 170), 2.0); paint(cv, m, ink); m = tm('& BREW', 'AlfaSlabOne-Regular', (340, 700, 520, 120), 2.0); paint(cv, m, red)
    for x in (430, 600, 770): paint(cv, star4(x, 880, 22), ink)
    rb = poly([(140, 990), (1060, 990), (1010, 1060), (1060, 1130), (140, 1130), (190, 1060)]); paint(cv, rb, red); T(cv, 'COFFEE ROASTERS', 600, 1060, 56, '#f1e6d0', 'AlfaSlabOne-Regular', 'mm')
    T(cv, 'OPEN DAILY 8AM — 6PM · 21 HARBOR STREET', 600, 1400, 28, ink, 'Montserrat-W800', 'mm', .1); grain(cv, 16); save(cv, 't59-badge')

def t60():  # 70년대 노을 줄무늬: 줄로 잘린 해 + 무지개 띠 + 둥근 굵은 제목
    cv = canvas('#fbe8c8'); cols = ['#e8553d', '#f08a3c', '#f5b84a', '#7a3b2e']
    sun = disc(600, 760, 380)
    for i in range(8): sun *= 1 - rect(0, 820 + i * 46, W, 820 + i * 46 + 6 + i * 3)
    t = np.clip((np.arange(H, dtype=np.float32)[:, None] - 380) / 760, 0, 1)[..., None]; col = hexc('#f5c04a') * (1 - t) + hexc('#e8553d') * t
    cv[:] = cv * (1 - sun[..., None]) + col * sun[..., None]
    for k, c in enumerate(cols):
        m = np.zeros((H, W), np.float32); cv2.ellipse(m, (600, 1150), (560 - k * 0, 0), 0, 0, 0, 1, 1); paint(cv, rect(0, 1150 + k * 50, W, 1150 + k * 50 + 50), c)
    m = tm('여름 끝', 'BagelFatOne-Regular', (120, 120, 960, 230), 2.0); paint(cv, cv2.warpAffine(m, np.float32([[1, 0, 10], [0, 1, 10]]), (W, H)), '#7a3b2e'); paint(cv, m, '#e8553d')
    m = tm('파티', 'BagelFatOne-Regular', (330, 330, 540, 200), 2.0); paint(cv, cv2.warpAffine(m, np.float32([[1, 0, 10], [0, 1, 10]]), (W, H)), '#7a3b2e'); paint(cv, m, '#f5b84a')
    T(cv, '8월 마지막 토요일 · 해 질 녘 6시 · 옥상 정원', 600, 1440, 32, '#7a3b2e', 'GothicA1-Black', 'mm'); T(cv, '레코드 · 수박 · 노을', 600, 1500, 26, '#e8553d', 'GothicA1-Bold', 'mm')
    grain(cv, 14); save(cv, 't60-seventies')

def t61():  # 멤피스: 구불선·점·삼각·지그재그, 파스텔 + 굵은 제목 상자
    cv = canvas('#fff3e6'); r = np.random.default_rng(3); pal = ['#ff6fae', '#3ec1d3', '#ffd23f', '#6c5ce7', '#111111']
    for i in range(40):
        x, y, k, c = r.uniform(0, W), r.uniform(0, H), r.integers(4), pal[r.integers(5)]
        if k == 0: paint(cv, disc(x, y, r.uniform(10, 26)), c)
        elif k == 1: s = r.uniform(30, 60); paint(cv, poly([(x, y - s), (x + s, y + s), (x - s, y + s)]), c)
        elif k == 2:
            m = np.zeros((H, W), np.float32); pts = [(x + j * 22, y + (14 if j % 2 else -14)) for j in range(7)]; cv2.polylines(m, [np.array(pts, np.int32)], False, 1, 6, cv2.LINE_AA); paint(cv, m, c)
        else:
            m = np.zeros((H, W), np.float32); pts = [(x + j * 4, y + 20 * math.sin(j / 6)) for j in range(40)]; cv2.polylines(m, [np.array(pts, np.int32)], False, 1, 7, cv2.LINE_AA); paint(cv, m, c)
    for i in range(14):
        for j in range(8): paint(cv, disc(760 + j * 40, 120 + i * 40, 6), '#111111') if i < 7 else None
    b = rect(110, 560, 1090, 1000); paint(cv, cv2.warpAffine(b, np.float32([[1, 0, 24], [0, 1, 24]]), (W, H)), '#111111'); paint(cv, b, '#ffd23f')
    m = tm('FUN', 'Shrikhand-Regular', (160, 580, 880, 200), 2.0); paint(cv, m, '#ff6fae'); m = tm('FRIDAY', 'Shrikhand-Regular', (160, 780, 880, 200), 2.0); paint(cv, m, '#6c5ce7')
    paint(cv, rect(110, 1060, 1090, 1180), '#111111'); T(cv, 'GAMES · SNACKS · KARAOKE · 7PM', 600, 1120, 40, '#fff3e6', 'Montserrat-W900', 'mm', .05)
    save(cv, 't61-memphis')

def t62():  # 신문 1면: 제호, 날짜 줄, 큰 제목, 흑백 사진, 단 나눔
    cv = canvas('#f2efe6'); ink = '#1a1a1a'
    m = tm('동네신문', 'NanumMyeongjo-ExtraBold', (100, 40, 1000, 170), 2.0); paint(cv, m, ink)
    cv[230:234, 50:1150] = hexc(ink); cv[290:292, 50:1150] = hexc(ink); T(cv, '제27호  ·  2027년 5월 8일 토요일  ·  골목에서 골목으로  ·  무료', 600, 262, 22, ink, 'NanumMyeongjo-ExtraBold', 'mm')
    y = para(cv, '골목 끝 빈 가게, 동네 도서관으로 다시 문 연다', 60, 330, 72, ink, 'NotoSerifKR-W900', 1080, 1.2)
    ph = bw(cover(photo('m-city', 2), 700, 470), 1.2); place(cv, ph, 60, int(y) + 20); T(cv, '사진: 강 건너에서 본 동네 저녁', 60, int(y) + 505, 20, '#555555', 'GowunBatang-Regular', 'la')
    body = '주민 모임이 반년 동안 모은 책 천여 권이 빈 가게를 채운다. 문을 여는 날에는 책 바꾸기 장터와 어린이 그림책 읽기가 열린다. 운영은 주민들이 돌아가며 맡고, 밤 아홉 시까지 불을 켜 둔다. '
    yy = int(y) + 20
    for col_x in (800,):
        para(cv, body * 2, col_x, yy, 22, ink, 'GowunBatang-Regular', 340, 1.55)
    yb = int(y) + 560; cv[yb:yb + 2, 50:1150] = hexc(ink)
    for i, (h_, t_) in enumerate([('시장', '토요 장터, 이번 주는 딸기'), ('날씨', '맑음, 오후에 바람'), ('알림', '놀이터 공사 다음 주 끝')]):
        x = 60 + i * 370; T(cv, h_, x, yb + 30, 24, '#b3261e', 'NotoSerifKR-W900', 'la'); para(cv, t_, x, yb + 70, 34, ink, 'NotoSerifKR-W900', 340, 1.25)
    paint(cv, rrect(60, 1300, 1140, 1540, 0, 3), ink); T(cv, '알립니다', 600, 1345, 26, '#b3261e', 'NotoSerifKR-W900', 'mm')
    T(cv, '책 바꾸기 장터 — 5월 15일 토요일 오후 2시, 새 도서관 앞마당', 600, 1410, 34, ink, 'NotoSerifKR-W900', 'mm'); T(cv, '읽은 책 한 권을 가져오면 다른 책 한 권으로 바꿔 갈 수 있어요', 600, 1475, 26, ink, 'GowunBatang-Regular', 'mm')
    grain(cv, 10); save(cv, 't62-newspaper')

def t63():  # 오로라 그라데이션: 흐린 색 덩어리 + 가는 큰 글자 + 작은 글
    cv = canvas('#f6f3ff'); r = np.random.default_rng(8)
    for c, x, y, rr in [('#a78bfa', 300, 400, 420), ('#67e8f9', 900, 600, 460), ('#fda4af', 500, 1100, 480), ('#fde68a', 1000, 1300, 360)]:
        paint(cv, cv2.GaussianBlur(disc(x, y, rr), (0, 0), 160) * .95, c)
    m = tm('calm', 'Raleway-W300', (100, 520, 1000, 420), 2.0); paint(cv, m, '#2e1065')
    T(cv, 'A FIVE MINUTE BREATHING APP', 600, 980, 30, '#2e1065', 'Montserrat-W600', 'mm', .3); T(cv, 'Coming soon · iOS & Android', 600, 1040, 26, '#4c1d95', 'Montserrat-W400', 'mm', .1)
    paint(cv, rrect(450, 1420, 750, 1490, 35), '#2e1065'); T(cv, 'JOIN THE WAITLIST', 600, 1455, 22, '#f6f3ff', 'Montserrat-W800', 'mm', .1)
    save(cv, 't63-aurora')

def t64():  # 옵아트 줄무늬: 바탕 줄과 글자 속 줄이 반 칸 어긋나서 글자가 떠 보임
    cv = canvas('#ffffff'); yy = np.arange(H, dtype=np.float32)[:, None] * np.ones((1, W), np.float32); xx = np.arange(W, dtype=np.float32)[None, :] * np.ones((H, 1), np.float32)
    bg = ((yy + 30 * np.sin(xx / 120)) // 22 % 2).astype(np.float32); paint(cv, bg, '#111111')
    m = tm('착시', 'BlackHanSans-Regular', (80, 300, 1040, 700), 1.6); inside = ((xx + 30 * np.sin(yy / 120)) // 22 % 2).astype(np.float32)
    cv[:] = cv * (1 - m[..., None]) + (255 - inside[..., None] * 255 + hexc('#ff2d55') * inside[..., None] * 0) * m[..., None]
    paint(cv, m * inside, '#ff2d55')
    paint(cv, rect(0, 1380, W, 1600), '#111111'); T(cv, '눈이 속는 미술관 · 옵아트 특별전', 600, 1450, 44, '#ffffff', 'BlackHanSans-Regular', 'mm'); T(cv, '2027. 9. 1 — 11. 30 · 시립미술관 2층', 600, 1520, 28, '#ff2d55', 'GothicA1-Bold', 'mm')
    save(cv, 't64-opart')

def t65():  # 글리치: 색 채널 어긋남 + 가로 조각 밀림 + 주사선
    cv = canvas('#07070b'); m = tm('GLITCH', 'Anton-Regular', (40, 420, 1120, 420), 2.6); m2 = tm('ART NIGHT', 'Anton-Regular', (140, 860, 920, 200), 3.0)
    full = np.maximum(m, m2); r = np.random.default_rng(4)
    for c, dx in [('#ff0055', -14), ('#00e5ff', 14)]: cv[:] = np.maximum(cv, cv2.warpAffine(full, np.float32([[1, 0, dx], [0, 1, 0]]), (W, H))[..., None] * hexc(c))
    cv[:] = np.maximum(cv, full[..., None] * 255)
    for _ in range(14):
        y = int(r.uniform(400, 1080)); h = int(r.uniform(6, 30)); dx = int(r.uniform(-60, 60)); cv[y:y + h] = np.roll(cv[y:y + h], dx, 1)
    cv[::4] *= .75
    T(cv, '> live coding · noise visuals · 22:00', 80, 1250, 34, '#00e5ff', 'SpaceMono-Bold', 'la'); T(cv, '> warehouse 7, seongsu', 80, 1305, 34, '#00e5ff', 'SpaceMono-Bold', 'la'); T(cv, '> entry 10,000 krw_', 80, 1360, 34, '#ff0055', 'SpaceMono-Bold', 'la')
    save(cv, 't65-glitch')

def t66():  # 긴 그림자: 45도로 길게 끌린 납작한 그림자
    cv = canvas('#2bb3a3'); m = tm('가을', 'BlackHanSans-Regular', (140, 230, 920, 480), 1.6); m2 = tm('세일', 'BlackHanSans-Regular', (140, 720, 920, 480), 1.6)
    for mm, sc in ((m, '#1d8a7d'), (m2, '#1d8a7d')):
        acc = np.zeros((H, W), np.float32)
        for k in range(1, 260, 2): acc = np.maximum(acc, cv2.warpAffine(mm, np.float32([[1, 0, k], [0, 1, k]]), (W, H)))
        paint(cv, acc, sc)
    paint(cv, m, '#fff7e0'); paint(cv, m2, '#ffcf4a')
    paint(cv, disc(980, 1300, 150), '#e8553d'); T(cv, '최대', 980, 1250, 36, '#fff7e0', 'BlackHanSans-Regular', 'mm'); T(cv, '40%', 980, 1320, 80, '#fff7e0', 'Anton-Regular', 'mm')
    T(cv, '10.1 — 10.15 · 동네 문구점 전 품목', 80, 1500, 34, '#fff7e0', 'GothicA1-Black', 'la')
    save(cv, 't66-longshadow')

def t67():  # 활판 눌림: 종이 결 + 글자 속 그림자(눌린 자국)
    cv = canvas('#efe9df'); cv += ((noise(2, 3, 5) - .5) * 18)[..., None]
    def press(m, color):
        inner = np.clip(m - cv2.warpAffine(m, np.float32([[1, 0, 3], [0, 1, 4]]), (W, H)), 0, 1); hi = np.clip(cv2.warpAffine(m, np.float32([[1, 0, 2], [0, 1, 3]]), (W, H)) - m, 0, 1)
        paint(cv, m, color); paint(cv, cv2.GaussianBlur(inner, (0, 0), 1.5) * .6, '#000000'); paint(cv, cv2.GaussianBlur(hi, (0, 0), 1) * .7, '#ffffff')
    press(tm('Thank', 'GreatVibes-Regular', (160, 360, 880, 330), 2.0), '#b44a3c'); press(tm('you', 'GreatVibes-Regular', (330, 640, 540, 300), 2.0), '#b44a3c')
    press(tm('FOR COMING TO OUR LITTLE SHOP', 'Montserrat-W800', (180, 1010, 840, 50), 6.0), '#3a3530')
    press(rrect(460, 1120, 740, 1124, 0), '#3a3530'); press(tm('HAND & PAPER STUDIO', 'Marcellus-Regular', (300, 1160, 600, 44), 6.0), '#3a3530')
    save(cv, 't67-letterpress')

def t68():  # 스텐실 스프레이: 콘크리트 결 + 스텐실 글자 + 분사 번짐
    cv = canvas('#9a968e'); cv += ((noise(4, 3, 2) - .5) * 40)[..., None]; cv += ((noise(60, 2, 7) - .5) * 30)[..., None]
    def spray(m, c, seed):
        o = cv2.GaussianBlur(cv2.dilate(m, np.ones((9, 9), np.uint8)), (0, 0), 10); sp = (noise(1.3, 1, seed) > .5).astype(np.float32)
        paint(cv, o * sp * .45, c); paint(cv, distress(m, seed, holes=.03, streaks=.1, scratches=0), c)
    spray(tm('STREET', 'StardosStencil-Bold', (60, 260, 1080, 330), 2.0), '#1a1a1a', 1); spray(tm('MARKET', 'StardosStencil-Bold', (60, 620, 1080, 330), 2.0), '#c0392b', 2)
    spray(tm('No.07 · SAT & SUN', 'AllertaStencil-Regular', (160, 1040, 880, 90), 4.0), '#1a1a1a', 3); spray(tm('UNDER THE BRIDGE · 11-19', 'AllertaStencil-Regular', (160, 1170, 880, 70), 6.0), '#1a1a1a', 4)
    spray(star4(1020, 180, 70), '#c0392b', 5)
    save(cv, 't68-stencil')

JOBS = {k: v for k, v in globals().items() if k.startswith('t') and k[1:].isdigit()}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
