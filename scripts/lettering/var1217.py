"""12/17 운영자: 템플릿 창고에 오른 글자 템플릿을 하나씩 변형해 자유 주제로 1장씩 (원본 핀·이전 시안과 다른 주제·색).
T3(t3d-jazz)는 node scripts/lettering/designs.mjs t3d, T4(t4v3-tangerine)는 python3 scripts/lettering/letterobj.py tangerine.
python3 scripts/lettering/var1217.py [t6 t7 t8 t11 ... t26]
"""
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
import collage as C, poster78 as P78, fonts12 as F12, fonts17 as F17, fonts17b as F17b

def t6():
    C.poster('skate', '#101010', '#3df0ff', '#ece5d3', [
        dict(text='24', box=(170, 10, 620, 600), stretch=1.6, holes=0.06, scr=40, streaks=0.6),
        dict(text='SKATE', box=(150, 640, 920, 250)),
        dict(text='SESSION', box=(100, 900, 1010, 240), skew=0.22, band=True, holes=0.015, streaks=0.1, brush=(1, 'PermanentMarker-Regular.ttf', 0.05), sel={0, 3, 6}, accentword=True),
        dict(text='AFTER DARK', box=(200, 1150, 800, 170)),
        dict(text='BRING YOUR OWN BOARD', box=(250, 1330, 700, 60), clean=True),
        dict(text='2027', box=(140, 1395, 860, 160), stretch=1.6)], foot='NIGHT SKATE JAM · 뚝섬 · 반포 · 여의도', dark='#003a40')
    os.replace(os.path.join(C.OUT, 't6-skate.png'), os.path.join(C.OUT, 't6-skate.png'))

def t7():
    m, sp, xm, ck, sq = P78.marker, P78.splatter, P78.xmark, P78.checker, P78.squiggle
    P78.t7('t7-dance', [
        dict(text='DANCE', box=(0, 20, P78.W, 380), tears=[(380, 46, 21), (820, 40, 22), (1100, 44, 23)], over=[
            (m([(60, 480), (320, 462), (540, 452)], 34, 24), '#ffb21e'), (m([(640, 700), (880, 688), (1140, 676)], 30, 25), '#3df0ff'),
            (sp(1080, 190, 90, 26), '#ff3d8b'), (sp(120, 1230, 70, 27, 2), '#ffb21e'), (xm(160, 1030, 24), '#3df0ff'), (xm(1060, 1040, 22), '#ffb21e'),
            (ck(40, 432, 150, 60, 10, 2), '#efe8d8'), (sq(540, 1475, 900, 26, 22), '#3df0ff'), (m([(0, 1255), (600, 1210), (1200, 1182)], 34, 28), '#ff3d8b')]),
        dict(text='LIKE', box=(0, 470, P78.W, 380), inv=True),
        dict(text='NOBODY IS', box=(0, 920, P78.W, 190)),
        dict(text='WATCHING', box=(0, 1175, P78.W, 400)),
    ], '#2f5bff', 'SILENT DISCO · 06.12 · 한강 반포 달빛광장')

def t8():
    P78.t8('t8-grad', '축하해', '졸업을 진심으로', '2027', '#ffb21e', '#0b0b0b',
           ['CLASS 27', ('졸업 축하 파티', 'GRADUATION PARTY'), ('학교 앞 카페 2층', '2F CAFE'), ('2.14 금 18:00', 'FRI 6PM')],
           '2027 졸업 축하 파티 · 학교 앞 카페 2층 · 2.14 금 18:00', '#7ad1ff', top_font='BlackHanSans-Regular.ttf')

def t11():
    F12.t11('t11-roller', 'ROLLER', ['DISCO NIGHT', 'SKATE & DANCE'], [('Boogie', 'Pacifico-Regular'), ('SKATE', 'Shrikhand-Regular'), ('NEON', 'Righteous-Regular'), ('GROOVE', 'Shrikhand-Regular'),
            ('Disco Ball', 'Lobster-Regular'), ('FUNK', 'AlfaSlabOne-Regular'), ('Roll On', 'Pacifico-Regular'), ('Good Times', 'Lobster-Regular')],
            {'title': 'Shrikhand-Regular', 'sub': 'AlfaSlabOne-Regular'}, 'FRI NIGHTS · 8PM–1AM · 잠실 롤러장', dict(brown='#1d3557', orange='#e63995', mustard='#ffbe0b', pink='#3ec1d3', cream='#fdf0e0'))

def t12():
    F12.t12('t12-sumgyeol', '숨결', '숨결 요가 · 브랜드 가이드 · 2027', '숨결은 동네 요가원의 이름입니다.\n한 글꼴, 일곱 굵기로 들숨과 날숨을\n가볍게부터 단단하게까지 담습니다.', '천천히\n들이쉬고\n내쉬기.',
            ['아주 가늘게', '가늘게', '얇게', '보통', '중간', '조금 굵게', '굵게'], '숨결 요가 · 브랜드 가이드 1.0 · 2027', bg='#3b2a22', ink='#f5ece3', acc='#e7b98f', wbox=300, tbox=440)

def t13():
    F12.t13('t13-eats', 'STREET', 'LATE NIGHT FOOD TRUCKS / SEONGSU', 'late night', 'SedgwickAveDisplay-Regular.ttf', 'EATS', 'EVERY SATURDAY 8PM / RIVERSIDE LOT', 'eat the city', 'DelaGothicOne-Regular.ttf', bg='#ffd23f', ink='#1b1b1b', red='#ff4d2e')

def t14():
    F12.t14('t14-opening', ['GRAND', 'OPENING'], ['THE GILDED ROOM · BAR & LOUNGE'], [('Cheers', 'GreatVibes-Regular'), ('COCKTAILS', 'Marcellus-Regular'), ('Jazz', 'Italiana-Regular'), ('VELVET', 'CinzelDecorative-Bold'),
            ('Midnight', 'PinyonScript-Regular'), ('LOUNGE', 'Limelight-Regular'), ('Gold', 'DMSerifDisplay-Italic'), ('GLAMOUR', 'PoiretOne-Regular'), ('Toast', 'GreatVibes-Regular'), ('RESERVED', 'Marcellus-Regular')],
            'RESERVE A TABLE', 'OPENING NIGHT · 03.03.2027 · 8PM · 청담')

def t15():
    F12.t15('t15-robot', 'ROBOT', 'ARENA', [('DATE', '2027.09.18'), ('PLACE', 'KINTEX HALL 5'), ('LEAGUE', 'MINI SUMO'), ('ENTRY', '12,000 KRW')], 'ROBOT ARENA · STUDENT ROBOT LEAGUE 2027', acc='#2fd0ff', bg='#0a0f14')

def t16():
    F17.t16('t16-gameover', ['GAME', 'OVER'], [('ARCADE', 'RETRO NIGHT'), ('DATE', 'APR 01 2027'), ('PLACE', 'HONGDAE B1')], ['TRY', 'AGAIN'], 'MAZE LETTER / NO.08', 'RETRO ARCADE NIGHT / 1 COIN = 1 LIFE',
            dict(F17.P16, bg='#0f1a14', grid='#16271d', acc='#ff3d6e', acc2='#ffc2d1', paper='#f3f1ec', dim='#6f8a7a'))

MENU_KO = [('분식집', 'BlackHanSans-Regular', 'NanumGothic-Regular'), ('이자카야', 'SongMyung-Regular', 'GowunDodum-Regular'), ('브런치 카페', 'Jua-Regular', 'GowunDodum-Regular'),
           ('바비큐', 'DoHyeon-Regular', 'GothicA1-Regular'), ('동네 빵집', 'Gaegu-Bold', 'NanumGothic-Regular'), ('비건 식당', 'IBMPlexSansKR-SemiBold', 'IBMPlexSansKR-Light'),
           ('칵테일 바', 'Hahmlet-W800', 'GowunDodum-Regular'), ('국밥집', 'NanumMyeongjo-ExtraBold', 'NanumGothic-Regular'), ('디저트 가게', 'YeonSung-Regular', 'GowunDodum-Regular'),
           ('커피 로스터리', 'GothicA1-Black', 'IBMPlexSansKR-Regular'), ('피자 가게', 'Gugi-Regular', 'NanumGothic-Regular'), ('한정식', 'NotoSerifKR-W900', 'GowunBatang-Regular')]
def t17():
    pairs = F17.t17('t17-menu', [('메뉴판', 'NanumBrushScript-Regular'), ('글꼴 짝 12', 'NotoSerifKR-W900'), ('가게 종류별 제목 + 본문 조합', 'IBMPlexSansKR-SemiBold')], MENU_KO, '오늘의 메뉴 9,000원',
                    '내 메뉴판 만들기', '모든 글꼴: Google Fonts, SIL 오픈 폰트 라이선스 1.1',
                    dict(F17.P17, bg='#1f2a24', leaf='#2c3a32', card='#fdfaf3', ink='#1f2a24', ink2='#6b6b60', acc='#d9822b', rule='#ece6d8', btn='#d9822b', tink='#fdfaf3', tink2='#cfd8cf'))
    p = os.path.join(F17.ROOT, 'data/templates/font-pairs.json'); d = json.load(open(p)); d['ko_menu'] = pairs; json.dump(d, open(p, 'w'), ensure_ascii=False, indent=1)

def t18():
    cells = [('#1b1b1b', '#ffd21e'), ('#ffd21e', '#111111'), ('#1b1b1b', '#f5f5f5'), ('#ff4d2e', '#111111'), ('#1b1b1b', '#ffd21e'), ('#f5f5f5', '#111111'), ('#ffd21e', '#111111'), ('#1b1b1b', '#ff4d2e'), ('#1b1b1b', '#f5f5f5'), ('#ffd21e', '#111111')]
    F17.t18('t18-taco', 'TACO TUESDAY', 'Anton-Regular', 'TWO FOR ONE ALL NIGHT', 'ArchivoBlack-Regular.ttf',
            [('CARNITAS', 'Anton-Regular', 'PORK'), ('POLLO', 'RubikMonoOne-Regular', 'CHICKEN'), ('BIRRIA', 'ArchivoBlack-Regular', 'BEEF'), ('FISH', 'Shrikhand-Regular', 'BAJA'), ('VEGGIE', 'Chango-Regular', 'GREEN'),
             ('NACHOS', 'BebasNeue-Regular', 'SIDE'), ('SALSA', 'AbrilFatface-Regular', 'HOT'), ('GUAC', 'Bungee-Regular', 'ADD-ON'), ('CHURROS', 'Righteous-Regular', 'SWEET'), ('HORCHATA', 'DelaGothicOne-Regular', 'DRINK')],
            'ORDER NOW  ·  5PM - 11PM', 'Every Tuesday · Itaewon Taco Bar · 10 menus, 10 typefaces',
            dict(bg='#121212', dot='#1f1f1f', ink='#ffd21e', btext='#111111', c=['#ff4d2e', '#ffd21e'], cells=cells))

def t19():
    F17.t19('t19-rocky', 'SPACE SCIENCE NIGHT', 'ROCKY', 'Orbitron-W900', 'THE FOUR INNER PLANETS', [('SHOW', 'OCT 2027'), ('RUNTIME', '35 MIN'), ('AGES', '8+')], ('PLANET', 'DISTANCE FROM THE SUN'),
            [('MERCURY', '0.39 AU'), ('VENUS', '0.72 AU'), ('EARTH', '1.00 AU'), ('MARS', '1.52 AU')], 'Michroma-Regular',
            'One astronomical unit (AU) is the average distance\nbetween the Earth and the Sun, about 150 million kilometres.\nAll four rocky planets sit within about one and a half AU.', 'SpaceGrotesk-W400',
            [(470, 560, 30, 'mercury', False), (1080, 690, 44, 'venus', False), (560, 810, 50, 'earth', False), (330, 950, 38, 'mars', False)], (600, 2160, 940, 'mars'),
            dict(F17.P19EN, neb='#6b1f12', acc='#ff7a4a', glow='#ff9a6a', para='#ffffff', htitle='#ffffff', halo='#3a0e06', foot='SPACE SCIENCE NIGHT · CITY PLANETARIUM'))

def t20():
    F17.t20('t20-surf', ['SALTY', 'WAVES'], 'Chango-Regular', 'ABCDEFG\nHIJKLMN\nOPQRSTU\nVWXYZ\n0123456789&', 'longboard', 'SURF CAMP · YANGYANG',
            ['Surf', 'Surf', 'Surf', 'Sunset'], 'S', ['SURF CAMP', 'SALTY WAVES CO.', 'EST. 2027', 'JUNE–SEPT', 'YANGYANG', 'A ROUND DISPLAY SPECIMEN', 'NO.04', 'GOLDEN HOUR', 'SALTY WAVES CO.'],
            dict(bg='#0d3b3f', panel='#11545a', hi='#ffe3a3', ph0='#2aa7a1', ph1='#7fd1c7', ph2='#f6d7a7'))

def t21():
    F17b.t21('t21-birthday', '6 PARTY SCRIPT FONTS', 'FOR BIRTHDAY CARDS', [('Happy Day', 'GreatVibes-Regular', 'great vibes'), ('cheers', 'Pacifico-Regular', 'pacifico'), ('wish', 'PinyonScript-Regular', 'pinyon script'),
             ('party', 'DancingScript-W700', 'dancing script'), ('cake', 'Lobster-Regular', 'lobster'), ('smile', 'Italianno-Regular', 'italianno')], 'Make a Card', 'Free for commercial use · SIL Open Font License 1.1',
             dict(top='#2b1a4a', bot='#c8506a', haze='#ffb36b', acc='#ffd28a', card='#3a1f4a', line='#fff0d6', btn='#ff8a3d'))

def t22():
    F17b.t22('t22-camping', [('캠핑장비', '#f2c200', (60, 70, 760, 200)), ('창고세일', '#f4f4f4', (60, 280, 760, 170))], ['BlackHanSans-Regular', 'DoHyeon-Regular'],
             [('텐트', 'BlackHanSans-Regular', '#f2c200', '#2e5a2a', 0), ('랜턴', 'DoHyeon-Regular', 'metal', '#1a1a1a', 0), ('버너', 'GothicA1-Black', 'metal', '#c8241c', 0), ('의자', 'DoHyeon-Regular', '#1a1a1a', '#f2c200', 0),
              ('타프', 'BlackHanSans-Regular', '#f2c200', '#1a1a1a', 0), ('코펠', 'GothicA1-Black', 'metal', '#1a1a1a', 0), ('침낭', 'BlackHanSans-Regular', '#2e5a2a', '#f4f4f4', 0), ('화로대', 'DoHyeon-Regular', '#1a1a1a', '#f2c200', 0)],
             '캠핑 특가 보러 가기', '가평 캠핑용품 창고 · 4월 첫 주말 · 최대 50% 할인', dict(bfont='GothicA1-Black', pst=1.35))

def t23():
    F17b.t23('t23-aurora', ['NORTH', 'LIGHTS'], 'Gloock-Regular', ['#04231c', '#e9fff6', '#21c48a', '#ffffff', '#3b1a6e', '#9ff0d0'], '#e7ecea', '#6fd6b0',
             [('AURORA TRAVEL CLUB · WINTER 2027', 40, 30, 'la'), ('TROMSØ · 7 NIGHTS', 1160, 30, 'ra'), ('GREEN · VIOLET · SILENT', 40, 1580, 'ld'), ('69°N', 1160, 1580, 'rd')], dict(ink='#173a30'))

def t24():
    F17b.t24('t24-echo', 'ECHO', 'Gloock-Regular', ['HEAR', 'THE', 'ECHO', 'LIVE'], 'Gloock-Regular', ['#04201c', '#0b4a40', '#11806b', '#22c29b', '#8ff0d4'], '#020c0a',
             [('CAVE CONCERT SERIES', 40, 34, 'la'), ('SEPT 03–05', 1160, 34, 'ra'), ('ACOUSTIC · UNDERGROUND', 40, 1570, 'ld'), ('GWANGMYEONG CAVE', 1160, 1570, 'rd')])

def t25():
    F17b.t25('t25-math', '0123456789+-=%π?', ['AbrilFatface-Regular', 'DMSerifDisplay-Regular', 'PlayfairDisplay-W900'], ['#0f3d2e', '#1f8a5b', '#ffd23f', '#ffffff', '#ff7a3d', '#3fb8a8'], '#cdeed8',
             'Math Camp — puzzles, games and a lot of pi,\nevery summer for curious kids.', 'DMSerifDisplay-Regular', 11,
             [('π', 650, 440, 720, -8, '#0f3d2e'), ('7', 1110, 980, 620, 12, '#1f8a5b'), ('%', 160, 1000, 520, -10, '#ffd23f')])

def t26():
    F17b.t26('t26-artclub', [('A', (40, 60, 400, 560), -6, 'rings', '#ff3d7f', '#ffd21e'), ('R', (400, 40, 380, 580), 5, 'solid', '#f2efe6', '#f2efe6'), ('T', (760, 70, 400, 550), -4, 'vwave', '#2a5cff', '#111111'),
              ('C', (30, 760, 300, 560), 5, 'dots', '#2fd38a', '#111111'), ('L', (300, 790, 280, 540), -6, 'wave', '#ff6a1a', '#8a4dff'), ('U', (560, 770, 300, 560), 4, 'solid', '#ffd21e', '#ffd21e'), ('B', (850, 780, 320, 550), -5, 'wave', '#f2efe6', '#111111')],
             'Anton-Regular', [('ART\nCLUB', 1080, 620, 90), ('PAINT / PRINT / PLAY', 40, 1380, 0)], 'JOIN THE ART CLUB  →', dict(bg='#1a1a1a', ink='#f2efe6', sfont='SpaceGrotesk-W700'), seed=9)

JOBS = {k: v for k, v in globals().items() if k.startswith('t') and k[1:].isdigit()}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)): JOBS[k]()
