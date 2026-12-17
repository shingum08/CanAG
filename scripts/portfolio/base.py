"""포트폴리오 첫 화면 시안 공통(12/17). 1440×960 HTML 한 장씩, 로컬 OFL 글꼴, 종이 결 필터.
각 컨셉 파일(garden.py·trail.py·wave.py·notes.py)이 page()로 HTML을 쓰고, shot.mjs가 PNG로 찍는다."""
import os, math, random
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
FD = os.path.join(ROOT, 'assets/fonts')
OUT = os.path.join(ROOT, 'workspace/portfolio/html'); os.makedirs(OUT, exist_ok=True)
W, H = 1440, 960

# 프로젝트 7개: 이름, 분야(영문), 분야(한글), 화면 속 실제 문구(작은 말·큰 말·아래 말)
P = [
    dict(no=1, name='온결은행', en='AI Banking', ko='AI 금융', ui=('온결 AI', '이번 달 지출', '320,000원')),
    dict(no=2, name='계약 의무 관리', en='Legal Tech', ko='법률 업무', ui=('제8조 · 대금 지급', '지급 기한 확인', '검토 대기')),
    dict(no=3, name='케어플로우', en='Healthcare', ko='병원 업무', ui=('환자 문의', '예약 변경 요청', '외래 접수팀')),
    dict(no=4, name='타임 라일락', en='Time Capsule', ko='타임캡슐', ui=('나에게 보내는 편지', '개봉까지', 'D-365')),
    dict(no=5, name='TokSnip', en='AI Tool', ko='AI 도구', ui=('Context 01', '토큰 최적화', '선택 영역 요약')),
    dict(no=6, name='모루', en='Desktop Pet', ko='데스크톱 펫', ui=('MORU', '오늘은 뭐 할까?', '대화하기')),
    dict(no=7, name='Classroom Live', en='Education', ko='수업 도구', ui=('LIVE 01', '화면 공유 중', '</>')),
]
NAME = '이장훈'; NAME_EN = 'Lee Janghun'
INTRO = 'AI와 웹, 데스크톱을 오가며\n생활에 쓰이는 도구를 만듭니다.'

FONTS = ['NotoSerifKR-W400', 'NotoSerifKR-W900', 'NotoSansKR-W300', 'NotoSansKR-W500', 'NotoSansKR-W900', 'Hahmlet-W400', 'Hahmlet-W800',
         'GowunBatang-Regular', 'GowunBatang-Bold', 'GothicA1-Regular', 'GothicA1-Bold', 'GothicA1-Black', 'IBMPlexSansKR-Regular', 'IBMPlexSansKR-Medium',
         'IBMPlexSansKR-Bold', 'IBMPlexSansKR-Light', 'NanumMyeongjo-ExtraBold', 'NanumPenScript-Regular', 'Gaegu-Bold', 'SongMyung-Regular',
         'InstrumentSerif-Regular', 'InstrumentSerif-Italic', 'DMSerifDisplay-Regular', 'DMSerifDisplay-Italic', 'SpaceGrotesk-W400', 'SpaceGrotesk-W700',
         'SpaceMono-Regular', 'SpaceMono-Bold', 'CourierPrime-Regular', 'CourierPrime-Bold', 'SpecialElite-Regular', 'Archivo_wdth_wght_', 'Syne-W800',
         'Unbounded-W800', 'Caveat-W700', 'PlayfairDisplay-W400', 'PlayfairDisplay-W900', 'CormorantGaramond-W500', 'BlackHanSans-Regular',
         'Montserrat-W600', 'Montserrat-W900', 'Gloock-Regular', 'Sunflower-Bold', 'YeonSung-Regular', 'DoHyeon-Regular', 'VT323-Regular']

def font_css():
    out = []
    for f in FONTS:
        p = os.path.join(FD, f + '.ttf')
        if os.path.exists(p): out.append(f"@font-face{{font-family:'{f}';src:url('file://{p}')}}")
    return '\n'.join(out)

GRAIN = '''<svg width="0" height="0" style="position:absolute"><defs>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .09 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5"/></filter>
<filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="2" seed="11" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.6" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>
<filter id="riso" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="5" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3 2.3" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>
</defs></svg>'''

def grain_layer(op=1.0, blend='multiply'):
    return f'<svg style="position:absolute;inset:0;pointer-events:none;mix-blend-mode:{blend};opacity:{op}" width="{W}" height="{H}"><rect width="100%" height="100%" fill="#fff" filter="url(#grain)"/></svg>'

def page(name, body, css='', bg='#fff'):
    html = f'''<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>
{font_css()}
*{{box-sizing:border-box;margin:0;padding:0}}
html,body{{width:{W}px;height:{H}px;overflow:hidden;background:{bg}}}
body{{position:relative;-webkit-font-smoothing:antialiased;word-break:keep-all}}
.abs{{position:absolute}}
{css}
</style></head><body>{GRAIN}{body}</body></html>'''
    open(os.path.join(OUT, name + '.html'), 'w', encoding='utf8').write(html); print('쪽', name)

def esc(s): return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
def nl(s): return esc(s).replace('\n', '<br>')
