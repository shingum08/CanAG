"""100개 채우기 2묶음(T49~T58), GPU 없이(사진은 점심에 그려 둔 FLUX 재료 재사용).
python3 scripts/lettering/b100b.py [t49 ... t58]"""
import calendar
from kit import *

def t49():  # 반반 나눈 두 색 사진 + 두 칸을 가로지르는 글자
    cv = canvas('#000000'); a = duotone(cover(photo('p-surf', 1), 600, H, .5, .5), '#5a1d00', '#ffb347', contrast=1.4); b = duotone(cover(photo('m-runner', 2), 600, H, .45, .5), '#020a2a', '#4fa3ff', contrast=1.6)
    place(cv, a, 0, 0); place(cv, b, 600, 0)
    m1 = tm('DAY', 'Anton-Regular', (40, 120, 520, 420), 1.6); m2 = tm('NIGHT', 'Anton-Regular', (640, 1060, 520, 420), 1.6)
    paint(cv, m1, '#0a1a4a'); paint(cv, m2, '#fff1d6')
    m = tm('RUN CLUB', 'Anton-Regular', (60, 700, 1080, 200), 3.0); paint(cv, m * rect(0, 0, 600, H), '#0a1a4a'); paint(cv, m * rect(600, 0, W, H), '#fff1d6')
    T(cv, 'SUNRISE 6AM · BEACH ROAD', 300, 1540, 24, '#0a1a4a', 'Montserrat-W800', 'mm', .1); T(cv, 'MOONRISE 9PM · CITY TRACK', 900, 60, 24, '#fff1d6', 'Montserrat-W800', 'mm', .1)
    save(cv, 't49-split')

def t50():  # 폴라로이드 겹치기 + 손글씨 설명 + 마스킹 테이프
    cv = canvas('#f4efe6'); cv += ((noise(3, 2, 2) - .5) * 14)[..., None]
    items = [('p-beach', 1, 110, 260, -8, '7월 첫 바다'), ('p-surf', 2, 620, 200, 6, '처음 서핑한 날'), ('p-croissant', 1, 150, 860, 5, '아침 빵집'), ('m-sky', 2, 640, 820, -5, '구름 구경')]
    for tg, sd, x, y, rot, cap in items:
        fw, fh = 440, 520; fr = np.zeros((fh, fw, 3), np.float32) + 250; fr[24:24 + 392, 24:24 + 392] = cover(photo(tg, sd), 392, 392)
        im = Image.fromarray(fr.astype(np.uint8)); dr = ImageDraw.Draw(im); dr.text((fw // 2, 470), cap, font=ImageFont.truetype(ff('NanumPenScript-Regular'), 44), fill=(40, 40, 60), anchor='mm')
        im = im.convert('RGBA').rotate(rot, Image.BICUBIC, expand=True); arr = np.asarray(im).astype(np.float32); a = arr[..., 3] / 255
        full = np.zeros((H, W), np.float32); h_, w_ = a.shape; full[y:y + h_, x:x + w_] = a[:min(h_, H - y), :min(w_, W - x)]
        shadow(cv, full, (8, 14), 12, .3); place(cv, arr[..., :3], x, y, a)
        t = poly([(x + w_ // 2 - 80, y - 10), (x + w_ // 2 + 80, y - 22), (x + w_ // 2 + 86, y + 26), (x + w_ // 2 - 74, y + 38)]); paint(cv, t * .75, '#f6c1c9')
    m = tm('여름 기록', 'NanumPenScript-Regular', (200, 40, 800, 170), 3.0); paint(cv, m, '#2b2b4a')
    T(cv, '2027 여름 · 사진 일기 모임 · 매주 일요일', 600, 1520, 30, '#2b2b4a', 'GowunDodum-Regular', 'mm')
    save(cv, 't50-polaroid')

def t51():  # 달력 한 달: 큰 달 이름, 7칸 격자, 행사 날 동그라미
    cv = canvas('#fbf6ee'); ink, acc = '#2a2a2a', '#ff6b4a'; y_, mo = 2027, 7
    m = tm('JULY', 'PlayfairDisplay-W900', (60, 60, 760, 260), 2.0); paint(cv, m, ink); T(cv, '2027', 1120, 120, 70, acc, 'PlayfairDisplay-W700', 'ra')
    T(cv, 'Summer reading club · events this month', 70, 360, 30, ink, 'Lora-W400', 'la')
    days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']; x0, y0, cw, ch = 60, 440, 154, 160
    for i, d in enumerate(days): T(cv, d, x0 + i * cw + cw // 2, y0, 22, acc if i >= 5 else ink, 'Montserrat-W800', 'mm', .1)
    ev = {3: 'Kickoff', 10: 'Poetry', 17: 'Swap', 24: 'Picnic', 31: 'Finale'}
    for w, week in enumerate(calendar.Calendar(0).monthdayscalendar(y_, mo)):
        for i, d in enumerate(week):
            if not d: continue
            cx, cy = x0 + i * cw + cw // 2, y0 + 70 + w * ch; cv[cy - 40:cy - 39, x0 + i * cw + 8:x0 + (i + 1) * cw - 8] = hexc('#d9cfbf')
            if d in ev: paint(cv, disc(cx, cy + 10, 44), acc); T(cv, ev[d], cx, cy + 75, 20, acc, 'Lora-W700', 'mm')
            T(cv, str(d), cx, cy + 10, 40, '#ffffff' if d in ev else ink, 'PlayfairDisplay-W700', 'mm')
    T(cv, 'Every Saturday 2PM · Neighborhood Library', 600, 1540, 28, ink, 'Lora-W700', 'mm')
    save(cv, 't51-calendar')

def t52():  # 인포그래픽: 큰 숫자 + 막대 + 도넛
    cv = canvas('#10243e'); c1, c2, c3 = '#ffd166', '#06d6a0', '#ef476f'; w_ = '#f4f1e8'
    T(cv, '우리 책모임 2027', 70, 90, 70, w_, 'BlackHanSans-Regular', 'la'); T(cv, '한 해를 숫자로 돌아보기', 70, 180, 32, c1, 'GothicA1-Bold', 'la')
    for i, (n, lab, c) in enumerate([('24', '함께 읽은 책(권)', c1), ('48', '모임 횟수(번)', c2), ('312', '나눈 문장(개)', c3)]):
        x = 70 + i * 360; T(cv, n, x, 260, 150, c, 'Anton-Regular', 'la'); T(cv, lab, x, 440, 26, w_, 'GothicA1-Bold', 'la')
    T(cv, '장르별로 읽은 책', 70, 540, 30, w_, 'GothicA1-Black', 'la')
    data = [('소설', 9), ('에세이', 6), ('과학', 4), ('역사', 3), ('시', 2)]; mx = max(v for _, v in data)
    for i, (k, v) in enumerate(data):
        y = 600 + i * 80; T(cv, k, 70, y + 25, 28, w_, 'GothicA1-Bold', 'lm'); paint(cv, rrect(200, y, 200 + int(560 * v / mx), y + 50, 25), [c1, c2, c3, c1, c2][i]); T(cv, f'{v}권', 220 + int(560 * v / mx), y + 25, 28, w_, 'GothicA1-Black', 'lm')
    tot = sum(v for _, v in data); a0 = -90
    for i, (k, v) in enumerate(data):
        m = np.zeros((H, W), np.float32); cv2.ellipse(m, (900, 1220), (200, 200), 0, a0, a0 + 360 * v / tot, 1, -1, cv2.LINE_AA); paint(cv, m, [c1, c2, c3, '#118ab2', '#8d99ae'][i]); a0 += 360 * v / tot
    paint(cv, disc(900, 1220, 110), '#10243e'); T(cv, f'{tot}권', 900, 1220, 50, w_, 'BlackHanSans-Regular', 'mm')
    T(cv, '가장 많이 나온 말', 70, 1060, 30, w_, 'GothicA1-Black', 'la')
    for i, wd in enumerate(['"다음엔 뭐 읽지?"', '"이 문장 좋다"', '"벌써 끝났어?"']): T(cv, wd, 70, 1120 + i * 70, 36, [c1, c2, c3][i], 'NanumMyeongjo-ExtraBold', 'la')
    T(cv, '숫자는 우리 모임 기록장에서 세었어요', 70, 1530, 22, '#8fa3bf', 'GothicA1-Regular', 'la')
    save(cv, 't52-infographic')

def t53():  # 인용 카드: 거대 따옴표, 세리프 문장, 얇은 선
    cv = canvas('#e9efe6'); ink, acc = '#1e3a2f', '#c8553d'
    m = tm('\u201c', 'PlayfairDisplay-W900', (80, 60, 420, 520), 1.0); paint(cv, m, acc)
    y = para(cv, 'Make it simple. Then make it yours. Then make it again.', 120, 640, 104, ink, 'PlayfairDisplay-W700', 980, 1.2)
    cv[int(y) + 40:int(y) + 43, 120:300] = hexc(acc); T(cv, 'Design Club Motto · Spring 2027', 120, int(y) + 90, 32, ink, 'Lora-W400', 'la')
    T(cv, 'WEEKLY CRIT NIGHT — WEDNESDAYS', 120, 1520, 24, ink, 'Montserrat-W800', 'la', .15)
    save(cv, 't53-quote')

def t54():  # 라인업: 이름 크기 위계, 가운데 정렬, 날짜 칸
    cv = np.zeros((H, W, 3), np.float32); t = np.linspace(0, 1, H)[:, None, None]; cv[:] = hexc('#ff7e5f') * (1 - t) + hexc('#2b1055') * t
    T(cv, 'RIVERSIDE SOUND 2027', 600, 110, 64, '#fff6e9', 'Anton-Regular', 'mm', .05); T(cv, 'AUG 20 — 22 · RIVERSIDE PARK', 600, 180, 28, '#fff6e9', 'Montserrat-W800', 'mm', .2)
    days = [('FRI', ['THE LUMEN', 'Paper Kites Club', 'NOVA ROW', 'little harbor · Soft Engine · MIRA']), ('SAT', ['GOLDEN HOURS', 'Velvet Static', 'ORCHID 9', 'blue saloon · KAI & THE MOON · deep end']), ('SUN', ['SALT CITY', 'June Parade', 'TIDE POOLS', 'quiet storm · HANA LEE · the overpass'])]
    y = 280
    for d, names in days:
        T(cv, d, 600, y, 30, '#ffd29d', 'Montserrat-W900', 'mm', .4); y += 50
        for i, n in enumerate(names):
            sz = [110, 64, 52, 30][i]; T(cv, n, 600, y, fit(n, 'Anton-Regular' if i < 3 else 'Montserrat-W600', 1060, sz), '#fff6e9', 'Anton-Regular' if i < 3 else 'Montserrat-W600', 'ma'); y += int(sz * 1.12) + 8
        y += 30
    T(cv, '3-DAY PASS 129,000 KRW · ON SALE NOW', 600, 1550, 26, '#ffd29d', 'Montserrat-W800', 'mm', .15)
    save(cv, 't54-lineup')

def t55():  # 세로쓰기: 오른쪽에서 왼쪽으로 세로 줄, 빨간 낙관
    cv = canvas('#f3ede1'); ink = '#2a2420'
    lines = ['가을 저녁에는', '창을 조금 열어 두고', '먼 데서 오는 바람에게', '오늘 읽은 문장을', '한 줄 들려줍니다']; f = ImageFont.truetype(ff('NanumMyeongjo-ExtraBold'), 58)
    x = 1000
    for l in lines:
        y = 260
        for ch in l:
            if ch == ' ': y += 30; continue
            T(cv, ch, x, y, 58, ink, 'NanumMyeongjo-ExtraBold', 'mm'); y += 74
        x -= 120
    m = tm('가을', 'NanumBrushScript-Regular', (60, 160, 340, 620), 1.2); paint(cv, m, ink)
    s = rrect(180, 1180, 300, 1300, 8); paint(cv, s, '#c0392b'); T(cv, '낭독', 240, 1240, 44, '#f3ede1', 'SongMyung-Regular', 'mm')
    T(cv, '가을 시 낭독회 · 10월 셋째 토요일 · 동네 책방', 600, 1520, 28, ink, 'GowunBatang-Bold', 'mm')
    save(cv, 't55-vertical')

def t56():  # 속 빈 세리프 + 한 낱말만 기울여 채우기 + 가는 선
    cv = canvas('#141414'); c = '#f1e7d0'; acc = '#e8b04b'
    rows = [('READ', 'o'), ('slowly', 'f'), ('TOGETHER', 'o')]; y = 140
    for w, k in rows:
        f = 'PlayfairDisplay-W900' if k == 'o' else 'DMSerifDisplay-Italic'; m = tm(w, f, (60, y, 1080, 360), 3.0)
        paint(cv, stroke(m, 4) if k == 'o' else m, c if k == 'o' else acc); cv[y + 390:y + 392, 60:1140] = hexc('#5a5246'); y += 420
    T(cv, 'SLOW READING CLUB — ONE CHAPTER A WEEK — CAFE NIGHTOWL', 600, 1520, 22, c, 'Montserrat-W600', 'mm', .15)
    save(cv, 't56-outline')

def icon(cv, kind, cx, cy, c):
    if kind == 'bottle': paint(cv, rrect(cx - 40, cy - 60, cx + 40, cy + 90, 20), c); paint(cv, rect(cx - 16, cy - 100, cx + 16, cy - 55), c)
    elif kind == 'can': paint(cv, rrect(cx - 55, cy - 80, cx + 55, cy + 80, 14), c); paint(cv, rect(cx - 55, cy - 40, cx + 55, cy - 30) + rect(cx - 55, cy + 30, cx + 55, cy + 40), '#ffffff')
    elif kind == 'box': paint(cv, poly([(cx - 80, cy - 30), (cx, cy - 70), (cx + 80, cy - 30), (cx + 80, cy + 70), (cx - 80, cy + 70)]), c); paint(cv, rect(cx - 80, cy - 32, cx + 80, cy - 26), '#ffffff')
    elif kind == 'paper': paint(cv, poly([(cx - 60, cy - 80), (cx + 30, cy - 80), (cx + 60, cy - 50), (cx + 60, cy + 80), (cx - 60, cy + 80)]), c); [paint(cv, rect(cx - 40, cy - 30 + k * 30, cx + 40, cy - 22 + k * 30), '#ffffff') for k in range(4)]
    elif kind == 'glass': paint(cv, poly([(cx - 50, cy - 80), (cx + 50, cy - 80), (cx + 35, cy + 80), (cx - 35, cy + 80)]), c)
    elif kind == 'vinyl': paint(cv, poly([(cx - 70, cy - 70), (cx + 70, cy - 70), (cx + 55, cy + 80), (cx - 55, cy + 80)]), c); paint(cv, rect(cx - 30, cy - 90, cx + 30, cy - 70), c)
    elif kind == 'food': paint(cv, disc(cx, cy + 10, 75), c); paint(cv, disc(cx + 20, cy - 70, 20), '#5aa05a')
    elif kind == 'battery': paint(cv, rrect(cx - 40, cy - 70, cx + 40, cy + 80, 10), c); paint(cv, rect(cx - 15, cy - 90, cx + 15, cy - 70), c); paint(cv, rect(cx - 25, cy - 10, cx + 25, cy + 10), '#ffffff')
    else: paint(cv, poly([(cx, cy - 80), (cx + 80, cy + 70), (cx - 80, cy + 70)]), c)
def t57():  # 아이콘 9칸 안내판
    cv = canvas('#eef6f0'); ink = '#1f3d2b'; cols = ['#2a9d8f', '#e76f51', '#e9c46a', '#264653', '#8ab17d', '#f4a261', '#6d597a', '#d62828', '#457b9d']
    T(cv, '우리 아파트', 600, 100, 40, ink, 'GothicA1-Bold', 'mm'); m = tm('분리수거 안내', 'BlackHanSans-Regular', (100, 140, 1000, 170), 2.0); paint(cv, m, ink)
    items = [('bottle', '페트병', '라벨 떼고 납작하게'), ('can', '캔', '헹궈서 눌러 담기'), ('box', '종이상자', '테이프 떼고 펴기'), ('paper', '종이', '물기 없이 묶기'), ('glass', '유리병', '뚜껑 따로'),
             ('vinyl', '비닐', '이물질 털어 내기'), ('food', '음식물', '물기 빼서 버리기'), ('battery', '건전지', '전용 수거함에'), ('other', '대형 폐기물', '관리실에 신고')]
    for i, (k, a, b) in enumerate(items):
        x, y = 70 + (i % 3) * 360, 360 + (i // 3) * 370; paint(cv, rrect(x, y, x + 340, y + 350, 26), '#ffffff'); icon(cv, k, x + 170, y + 130, cols[i])
        T(cv, a, x + 170, y + 250, 40, ink, 'BlackHanSans-Regular', 'mm'); T(cv, b, x + 170, y + 300, 24, '#557a63', 'GothicA1-Bold', 'mm')
    T(cv, '배출 요일: 수·일 저녁 6시 ~ 밤 10시', 600, 1520, 32, ink, 'GothicA1-Black', 'mm')
    save(cv, 't57-icons')

def t58():  # 물결 위 글자 여러 줄 + 큰 제목
    cv = canvas('#0b5c6b'); cs = ['#fefae0', '#ffd166', '#ef8354', '#9be7d8']
    for i in range(9):
        y0 = 560 + i * 110; ph = i * .7
        fn = lambda t, y0=y0, ph=ph: (-60 + t * 1320, y0 + 34 * math.sin(t * 2 * math.pi * 1.6 + ph))
        paint(cv, path_text('ride the wave · catch the swell · ' * 3, fn, 40, 'Pacifico-Regular' if i % 2 else 'Montserrat-W800', t0=(i * .07) % .3), cs[i % 4])
    m = tm('SURF', 'Anton-Regular', (60, 60, 1080, 300), 2.0); paint(cv, m, '#fefae0'); m = tm('SCHOOL', 'Anton-Regular', (60, 330, 1080, 200), 3.0); paint(cv, m, '#ffd166')
    paint(cv, rect(0, 1560 - 40, W, H), '#073b45'); T(cv, 'BEGINNER CLASSES DAILY · YANGYANG BEACH · BOARDS INCLUDED', 600, 1555, 22, '#fefae0', 'Montserrat-W800', 'mm', .1)
    save(cv, 't58-wave')

JOBS = {k: v for k, v in globals().items() if k.startswith('t') and k[1:].isdigit()}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
