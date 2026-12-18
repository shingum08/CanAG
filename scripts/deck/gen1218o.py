"""CanAG 발표 12/18 — O(그래피티 테이프 메모) 디자인. 설명 글은 모두 38px 이상(Jua), 쪽 제목만 Black Han Sans.
python3 gen_o.py → root/project/slides/*.html, deck.json"""
import json, os, html
from assets import A
R = '/home/claude/deck/root/project'; E = html.escape
S = []
ZM = json.load(open('/home/claude/deck/zoom.json')) if os.path.exists('/home/claude/deck/zoom.json') else {}
def sec(id_, body, cls='', notes='', style=''):
    a = f'<aside>{E(notes)}</aside>' if notes else ''
    if body.startswith('<p class="eyebrow">') and '</h2>' in body and cls != 'accent':
        k = body.index('</h2>') + 5; z = ZM.get(id_, 1)
        body = body[:k] + f'\n<div class="fit" style="flex:1;display:flex;flex-direction:column;justify-content:center;min-height:0{";zoom:" + str(z) if z > 1 else ""}">' + body[k:] + '</div>'
    st = f' style="{style}"' if style else ''
    S.append((id_, f'<section id="{id_}" class="{cls}"{st}>\n{body}\n{a}\n</section>'))
def head(eb, h): return (f'<p class="eyebrow">{E(eb)}</p>\n' if eb else '') + f'<h2 class="head"><span>{h}</span></h2>'
def img(name, w, h, alt, fit='cover', extra='', cls='shot'): return f'<img class="{cls}" src="{A[name]}" alt="{E(alt)}" style="width:{w}px;height:{h}px;object-fit:{fit};{extra}">'
def flat(name, w, h, alt, extra=''): return img(name, w, h, alt, fit='contain', extra='box-shadow:none;border-radius:0;' + extra)
def gallery(items, maxh=520, gap=24, ratio=4/3, total=1720):
    n = len(items); w = (total - gap * (n - 1)) / n; h = w * ratio
    if h > maxh: h = maxh; w = h / ratio
    w, h = int(w), int(h)
    out = f'<div class="gal" style="gap:{gap}px">'
    for name, cap, sub in items:
        out += f'<div class="it" style="width:{w}px">{img(name, w, h, cap)}<p class="cap">{E(cap)}</p>' + (f'<p class="sub">{E(sub)}</p>' if sub else '') + '</div>'
    return out + '</div>'
def say(t, who='', extra=''): return f'<p class="say" style="{extra}">“{E(t)}”' + (f'<span class="who"> — {E(who)}</span>' if who else '') + '</p>'
def memo(h3='', ps=(), cls='', style='', k=''):
    return (f'<div class="memo {cls}" style="{style}">' + (f'<p class="k">{E(k)}</p>' if k else '') + (f'<h3>{h3}</h3>' if h3 else '') +
            ''.join(f'<p>{p}</p>' for p in ps) + '</div>')
def strip(t, cls='', style='', dot=''): return f'<div class="strip {cls}" style="{style}">' + (f'<span class="dot">{dot}</span>' if dot else '') + f'<p>{t}</p></div>'
def divider(id_, eb, t, sub, notes=''):
    sec(id_, f'<div style="margin-top:auto;margin-bottom:auto"><p class="eyebrow">{E(eb)}</p><h1 class="title">{t}</h1><p class="lead" style="margin-top:36px;max-width:1560px">{E(sub)}</p></div>', 'accent', notes)
def pairs(items, iw, ih, per_row, labels=('원본', '우리'), gap=48):
    rows = [items[i:i + per_row] for i in range(0, len(items), per_row)]
    out = '<div style="display:flex;flex-direction:column;gap:26px;margin-top:auto;margin-bottom:auto">'
    for r in rows:
        out += f'<div style="display:flex;gap:{gap}px">'
        for a, b, t, s in r:
            out += f'<div style="width:{2 * iw + 14}px"><div style="display:flex;gap:14px">'
            for k, nm in enumerate((a, b)):
                out += f'<div><span class="tag {"o" if k == 0 else "u"}">{labels[k]}</span><br>{img(nm, iw, ih, labels[k])}</div>'
            out += f'</div><p class="cap">{E(t)}</p>' + (f'<p class="sub">{E(s)}</p>' if s else '') + '</div>'
        out += '</div>'
    return out + '</div>'
G = lambda gap=24, extra='': f'<div style="display:flex;gap:{gap}px;{extra}">'
COL = lambda gap=20, extra='': f'<div style="display:flex;flex-direction:column;gap:{gap}px;{extra}">'

# ===== 1부 · 중간정산 =====
sec('m01', '<div style="margin-top:auto;margin-bottom:auto"><p class="eyebrow">CanAG 중간정산 · 12/10 – 12/15</p><h1 class="title"><span>레퍼런스 수백 장보다,</span><br>제대로 읽은 한 장</h1><p class="lead" style="margin-top:36px">캔바 80%를 목표로 한 6일의 기록</p></div>', 'accent')
TL6 = [('12/10', '뼈대·분위기 카드', '구조 × 분위기 짝짓기'), ('12/11–14', '템플릿 1~10차', '시안 1,981장 · 투표 454개'), ('12/12', '레퍼런스 투입', 'Genspark 121장'), ('12/14', '핀 연동', '운영자 핀 306개'), ('12/14–15', '핀 2장 따라 그리기', '핀1 13차 · 핀2 11차')]
sec('m02', head('지난 6일', '많이 만들고, 많이 던지고, 한 장을 팠다') + COL(16, 'margin-bottom:24px') + ''.join(f'<div class="strip" style="padding:14px 30px"><p style="width:230px;flex:none;color:#c2008c;font-family:Bungee,Jua,sans-serif;font-size:32px">{a}</p><p style="width:520px;flex:none">{E(b)}</p><p style="color:#444">{E(c)}</p></div>' for a, b, c in TL6) + '</div>' +
    '<p class="body" style="margin:0">숫자는 저장소 기록에서 코드로 센 값</p>')
sec('m03', head('1. 레퍼런스를 많이 던졌다', '121장 + 핀 306개 + 이미지 검색') + flat('c03', 1720, 700, 'Genspark · 핀 · 이미지 검색', 'margin-top:auto;margin-bottom:auto'))
GEN = [(4, '템플릿 1차 · 12/11', '좋음 57 · 별로 40', '안 누른 것 중에도 별로가 많음', '대표님'), (5, '템플릿 2차 · 12/11', '좋음 85 · 별로 31', '꽃 85% 좋음, 러닝은 0/10 — 같은 구성 16종에 색·사진만 바뀜', ''),
       (6, '템플릿 6차 · 12/12', '좋음 51 · 별로 6', '새 템플릿 느낌이 없고 몇 개가 반복된다', '대표님'), (7, '템플릿 7차 · 레퍼런스를 틀로', '좋음 37 · 별로 42', '복사·색칠놀이 말고 변형 — 무엇을 표현할지가 먼저', '대표님')]
for n, eb, h, q, who in GEN:
    sec(f'm{n:02d}', head(eb, h) + (say(q, who) if who else strip(E(q))) + flat(f'c{n:02d}', 1720, 600, h, 'margin-top:auto'))
RT = [('1차', 59, '57/97'), ('2차', 73, '85/116'), ('6차', 77, '51/66'), ('7차', 40, '37/92'), ('9차', 38, '74/194')]
sec('m08', head('2. 일부는 먹혔지만, 대부분은 아니었다', '레퍼런스를 틀로 쓴 7차부터 좋음이 떨어졌다') + '<div style="margin:16px 0 auto">' +
    ''.join(f'<div class="bar"><p class="bl" style="width:110px;color:#c2008c">{a}</p><div class="bt" style="width:1000px"><div class="bf {"low" if b < 50 else ""}" style="width:{b * 10}px"></div></div><p class="bv">{b}%</p><p class="body" style="margin:0;color:#444">{c}</p></div>' for a, b, c in RT) +
    '</div><p class="body" style="margin:0">좋음 ÷ 그 차례 투표 수 (9차는 보여 준 194장으로 나눔)</p>')
FL = [('레퍼런스', '121장'), ('숫자 세기', '자간·글꼴·색'), ('왜 좋은가?', '빠짐'), ('코드', '틀 + 색 바꾸기'), ('결과', '색칠놀이')]
sec('m09', head('3. 왜?', '레퍼런스를 “해석”하는 단계가 빠졌다') + '<div class="flow">' + '<div class="arr">→</div>'.join(f'<div class="fb {"hot" if a in ("왜 좋은가?", "결과") else ""}"><h3>{E(a)}</h3><p>{E(b)}</p></div>' for a, b in FL) + '</div>' +
    G(40, 'margin-top:50px;align-items:flex-start') + memo('<span class="tag u">바로 먹힌 것</span>', ['· “한글 제목이 주인공” 44장 중 35장', '· 자간 −0.075em 같은 숫자'], style='flex:1') +
    memo('<span class="tag o">먹히지 않은 것</span>', ['· 분위기 · 의도 · 붓 자국', '· 숫자로 못 세는 것은 코드에 못 들어감'], style='flex:1') + '</div>')
sec('m10', head('4. 방향 전환 · 핀 연동', '핀을 “많이”가 아니라 “한 장씩”') + G(50, 'align-items:flex-start') +
    f'<div style="flex:none;width:400px">{img("nosignal", 400, 600, "NO SIGNAL 핀")}<p class="cap">핀1 · NO SIGNAL</p></div>' +
    f'<div class="col">{img("pingrid", 1270, 520, "핀 306개", fit="cover")}' + strip('<b>306개</b>를 다 넣는 대신, 원본 1장을 정해 끝까지 따라 그린다', style='margin-top:30px') + '</div></div>')
sec('m12', head('핀1 → 응용 템플릿 10장', 'A 5 · B 2 · X 3') + strip('A 바로 사용 · B 나쁘지 않음 · X 별로') + flat('c12', 1720, 640, '응용 템플릿 10장', 'margin-top:auto'),
    notes='제목 반복 벽 · 원형 배지는 사이버펑크로 다듬은 뒤 A.')
CH = {13: ('핀1 · 주고받은 말 ① 1~5차', '원본을 어떻게 보고 있나', [('원본', '원본을 네 방식대로 베껴 볼래? 어떻게 인식하는지 궁금해', '1·2차 첫 답'),
                                                              ('1·2차', '얼굴 각도·표정이 중요해. 스마일도 페인트가 흘러내린 느낌', '3차 올려다본 인물'),
                                                              ('3차', '파란 동그라미는 벽에 통째로 집어던진 느낌', '4차 던진 파랑'),
                                                              ('4차', '많이 좋아졌다! 문구도 붓으로 날려 쓴 느낌이 될까?', '5차 붓 제목')]),
      14: ('핀1 · 주고받은 말 ② 5~9차', '각도와 끝처리', [('5차', '글자가 왕관을 쓴 느낌. N은 원본이 더 각져 있어', '6차 N을 각지게'),
                                                     ('6차', 'N의 각도가 원본이랑 완전 같았으면…', '7차 원본 N을 잼'),
                                                     ('7차', 'S도 끝을 위로 꺾느냐에 따라 질감이 달라', '8차 끝을 안쪽으로'),
                                                     ('8차', '12시 10분이면 2시 40분쯤. 가운데 선은 뱀 같아', '9차 방향은 시계로')]),
      15: ('핀1 · 주고받은 말 ③ 9~13차', '한 곳 → 전체로', [('9차', '원본 끝점이랑 비교해 봐. 1시 40분으로 올려 볼래?', '10차 S 꼬리 각도'),
                                                      ('10차', 'i도 점과 선이 보이지? 피드백을 전체에 적용해야 해', '11차 모든 글자 점검'),
                                                      ('11차', 'O에 노란 페인트 · 번개 · 바코드 · 빨강의 빈도', '12차 붓 자국 장식'),
                                                      ('12차', '손목이 잘려 보여. 번개 칸 파랑 비율을 볼래?', '13차 파랑 31 : 69')])}
for n, (eb, h, rows) in CH.items():
    sec(f'm{n}', head(eb, h) + COL(24, 'flex:1;justify-content:center') + ''.join(
        f'<div style="display:flex;gap:24px;align-items:center"><p class="lbl" style="width:130px;text-align:center">{E(v)}</p>'
        f'<div class="say" style="flex:1">“{E(q)}”</div>'
        f'<div class="strip hot" style="flex:none;width:470px"><p>→ {E(nx)}</p></div></div>' for v, q, nx in rows) + '</div>',
        notes='대표님 말은 요지만 줄였습니다. 시안 그림은 중간정산 PDF 원본 쪽에 있습니다.')
sec('m19', head('핀1 · 대표님이 잘라 보낸 곳 (11~13차)', '같은 자리를 잘라, 숫자로 잰다') + flat('c19', 1720, 330, '잘라 보낸 일곱 곳') +
    G(30, 'margin-top:auto') + ''.join(memo('', [f'<span class="n" style="display:block;font-size:{80 if len(a) < 8 else 66}px">{E(a)}</span>', E(b)], style='flex:1') for a, b in [('31 : 69', '번개 칸 파랑 : 나머지 (우리 첫 시도 75 : 25)'), ('13곳', '원본 빨강, 작게 여러 곳'), ('붓 자국', '노란 선·밑줄·X·번개 모두')]) + '</div>')
sec('m20', head('핀1 · 따라 그리기', '1차 → 원본 ← 13차') + G(44, 'align-items:flex-start') + flat('c20', 1080, 680, '1차 원본 13차') +
    COL(30, 'flex:1') + say('지금까지의 아웃풋 중에 젤 맘에 든다아!!!', '대표님') + memo('1차 → 13차', ['고개 숙인 인물 · 글꼴 제목', '→ 올려다본 인물 · 붓 제목 · 던진 파랑']) + '</div></div>')
TOP = [('① 1~3차', '제목 크기·붓·색의 역할을 잘못 보고 있었다'), ('② 5~11차', '한 글자 지적 → 모든 글자를 점검표 8가지로')]
BUB = [('u', '대표님', 'O에 노란 페인트 · 번개 · 바코드 · 빨강 빈도… 맵핑을 스킬셋으로 만들 수 있겠어?'),
       ('c', 'Claude', '같은 자리를 재 보니 번개 칸 파랑이 원본 31 : 69, 우리 75 : 25. 빨강은 작게 13곳'),
       ('u', '대표님', '지금까지 중 젤 맘에 든다!! 이 과정을 스킬셋으로 저장할 수 있겠어?'),
       ('c', 'Claude', 'pin-study 스킬로 묶음 — 학습 순서 + 피드백 규칙 + 글자 점검표 + 도구')]
sec('m16', head('핀1 · 주고받은 프롬프트 (12/14–15)', '③ 11~13차 — 숫자로 재고, 스킬로 남기기') +
    G(24, 'margin-bottom:34px') + ''.join(strip(f'<b>{E(a)}</b> {E(b)}', style='flex:1') for a, b in TOP) + '</div>' +
    COL(26, 'flex:1') + ''.join(G(26) + ''.join(f'<p class="bub {k}" style="flex:1"><span class="w">{E(w)}</span>{E(t)}</p>' for k, w, t in BUB[i:i + 2]) + '</div>' for i in (0, 2)) + '</div>',
    notes='중간정산 17·18·19쪽을 한 장으로. ③(19쪽)을 크게. 대표님 말은 요지.')
PL = [('원본 따라 그리기', '원본 | 우리 비교판 · 짚은 곳 2~3배 확대'), ('넓게 비교', 'postercmp — 색 면적 % · 빨강 덩어리 수'), ('글자 맵핑', 'mappedtitle.py — 글자마다 나누고 각도 재기'),
      ('피드백 → 전체', 'matchTemplate 위치 찾기 · 점검표 8가지'), ('규칙 기록', 'feedback-rules.md · pins.md'), ('새 디자인', 'brushtitle.py 획 + QA check.mjs')]
sec('pinlogic', head('PinStudy 로직 · 코딩 해석', '말을 숫자로, 숫자를 코드로') +
    '<table class="t" style="border-spacing:0 10px"><tr><th>단계</th><th>코드로는</th></tr>' + ''.join(f'<tr><td class="k" style="padding:10px 24px">{k + 1}. {E(a)}</td><td style="padding:10px 24px">{E(b)}</td></tr>' for k, (a, b) in enumerate(PL)) + '</table>' +
    G(20, 'margin-top:auto') + ''.join(strip(f'“{E(a)}” → <b>{E(b)}</b>', 'hot', 'flex:1') for a, b in [('꼬리 1시 40분', '각도 값'), ('번개 칸 파랑', '면적 31 : 69'), ('R 윗변이 E에', '조각을 R에')]) + '</div>',
    notes='넓게 비교: 자른 칸만 재기(--box). 맵핑: 씨앗점으로 글자마다 나누기 → 곡선·직선 → 꺾인 각도(Z 27–32도) → 겹침 순서대로 칠하기.')
ST6 = [('원본 따라 그리기', '원본을 어떻게 보는지 확인받기'), ('넓게 비교', '색 면적·칸 비율을 숫자로'), ('글자 맵핑', '원본 글자를 재서 옮기기'), ('피드백 → 전체', '한 곳 → 모든 글자'), ('규칙 기록', '스킬에 쌓기'), ('새 디자인', '5~10장, 구조가 다르게')]
sec('m21', head('그 과정에서 만든 스킬 · pin-study', '핀 한 장을 학습하는 순서를 스킬로') + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:36px 30px;align-items:start;margin-top:10px">' + ''.join(memo(E(a), [E(b)], k=f'0{k + 1}') for k, (a, b) in enumerate(ST6)) + '</div>' +
    G(26, 'margin-top:30px') + strip('<b>들어 있는 것</b> 순서 · 피드백 규칙 · 글자 점검표 · 핀 사례집 · 도구', style='flex:3') + strip('<b>사본</b> GitHub PinStudy', style='flex:1.3') + '</div>')
sec('m22', G(70, 'align-items:center;margin-top:auto;margin-bottom:auto') + img('c22', 540, 810, 'GROUND//ZERO 원본 핀') + '<div class="col"><p class="eyebrow">핀2 · 12/15</p><h1 class="title" style="font-size:96px;color:#111"><span>GROUND//ZERO</span></h1>' +
    say('다른 색감, 디테일한 운동화·의상, 앉은 구도가 잡지 표지 같아서 더욱 간지남. 제목이 캐릭터 뒤에 있는 원근감, 갈색+주황의 종이 질감', '대표님', 'margin-top:36px') + '</div></div>')
sec('m23', head('핀2 · 주고받은 말 ①', '왕관 · 글자 굵기 · 지그재그 · 명도') + flat('c23', 1720, 175, '왕관과 글자') +
    G(40, 'align-items:flex-start;margin-top:34px') + memo('대표님', ['· 왕관 디테일이 떨어진다', '· 글자가 얇고 입체감이 없다', '· 제로 밑 지그재그가 일자', '· 옷 구김 그림자 검정 → 명도 디자인 같다', '· 배경이 그림 같다'], style='flex:1;zoom:1.18') +
    '<div style="flex:none;width:330px">' + img('c23p', 330, 419, '인물 · 운동화 · 옷의 명도') + '<p class="cap">인물 · 운동화 · 옷</p></div></div>')
sec('m24', head('핀2 · 주고받은 말 ②', 'G와 Z의 디테일, 끼여 있는 글자들') + flat('c24', 1720, 300, '원본 네 곳') +
    memo('대표님 · 이번 작업의 관건은 G와 Z', ['· G 뒤에 R이 살짝 끼여 있다 · O는 R과 U 사이에 낑겨 있다', '· Z가 E에 걸쳐 E의 일부를 가린다', '· 지그재그: 원본은 “휘리릭”, 우리는 “꾸욱” 눌러 굵게'], style='margin-top:34px;zoom:1.25'),
    notes='네 그림 모두 원본(GROUND//ZERO 핀)에서 자른 것.')
sec('m25', head('핀2 · 전환점', '“맵핑을 해”') + G(44, 'align-items:flex-start') + memo('대표님', ['· 같은 크기로 잘라 왔어. 폰트가 퇴보했어', '· 작아지고, 얇아지고, 삐뚤빼뚤', '· 원본은 정확한 곡선과 직선', '· 필요한 곳만 25~30도로 꺾인다 — G와 Z의 내부 각'], style='flex:1') +
    '<div style="flex:none;width:820px">' + flat('c25z', 778, 330, '원본 Z · 손으로 다시 그린 Z') + img('c25g', 820, 312, '3차 제목', extra='margin-top:16px') + '<p class="cap">3차 손으로 다시 그린 제목 — “퇴보”</p></div></div>')
sec('m26', head('핀2 · 원본 한 장을 읽는 법 = 맵핑', '왜 처음부터 맵핑하지 않았나') +
    G(44, 'align-items:flex-start') + '<div style="flex:none;width:860px">' + flat('c26', 860, 278, '맵핑 다섯 단계') +
    COL(16, 'margin-top:26px') + ''.join(strip(E(x)) for x in ['1~3차 손으로 획 정의 → “퇴보”', '4차 mappedtitle.py로 재서 옮김', '11차 88점']) + '</div></div>' +
    memo('답', ['· 맵핑은 핀1 끝에 순서로 적어만 뒀다', '· 붓 글자를 재는 도구가 아직 없었다', '· 그래서 핀2 제목을 손으로 그렸다', '<b>배운 것</b> 적어 둔 단계는 다음 핀 전에 도구로 만든다'], style='flex:1') + '</div>',
    notes='CLAUDE.md에 “적어 두고 그냥 진행 금지” · “도구부터 고른다”로 들어감.')
sec('m27', head('핀2 · 주고받은 말 ③ — 디테일', '명암 · 반듯한 획 · 그림자 · 공간') + flat('c27', 1720, 250, '디테일 네 곳') +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:26px 30px;margin-top:34px;zoom:1.22">' + ''.join(say(q) for q in ['원본은 명암으로 반짝이는 금속, 우리는 흙바위 질감', '원본은 건물 사이 계단에 앉아 있는데, 너는 허공에 떠 있어', '원본은 획은 반듯하고 끝 마감만 삐뚤빼뚤', '원본엔 글자에도 그림자가 져 있어']) + '</div>')
sec('m28', head('핀2 · 주고받은 말 ④ — 확인 없이 고치면', '지우지 말고 주인에게 돌려준다') + flat('c28', 1720, 250, '확인 없이 고친 곳') +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:22px 30px;margin-top:30px;zoom:1.2">' + ''.join(say(q, extra='padding:16px 28px') for q in ['R 위에 이상한 걸 뒤집어쓰고 있어', 'E의 끝선이 R을 여전히 침범해', '이거 지워야 해', '뚜껑을 지워 달랬는데 왜 E가 고장 나?']) + '</div>' +
    strip('<b>원인</b> R의 윗변이 E 조각에 들어가 있었다 → 주인(R)에게 돌려줌', 'hot', 'margin-top:auto'))
sec('m29', head('핀2 · 따라 그리기', '1차 → 원본 ← 11차') + G(44, 'align-items:flex-start') + flat('c29', 1080, 680, '1차 원본 11차') +
    COL(28, 'flex:1') + '<p class="n" style="font-size:140px">88점</p>' + say('100점 만점에 88점 정도!! ㅎㅎ', '대표님') + memo('', ['4차에 맵핑으로 바꾼 뒤 빠르게 올라감']) + '</div></div>')
sec('d16d', head('손으로 그린 제목 · ComfyUI + FLUX', '그림 AI는 칠을 잘하고, 수준은 밑그림이 정한다') +
    G(44, 'align-items:flex-start') + COL(20, 'flex:none;width:760px') + img('paint-verygood', 760, 290, 'VERY GOOD FLUX 덧칠') + img('paint-knockout', 760, 290, 'KNOCK OUT FLUX 덧칠') + '</div>' +
    COL(20, 'flex:1') + memo('원본에 없는 단어로 검증', ['① FLUX만 → 철자 맞음 4/6 · 3/6', '② 핀2 규칙으로 밑그림', '③ 그 위에 FLUX 덧칠']) + say('VERY GOOD은 오히려 1차가 나아 보인다', '대표님') +
    strip('<b>배운 것</b> 덩어리가 먼저, 기울기·띠는 그다음', 'hot') + '</div></div>', notes='밑그림: 기울기 · 띠 · 밑줄 막대. 덧칠 denoise 0.7.')
SM = [('1', '레퍼런스를 많이 던지는 게 핵심이 아니었다', '121장 + 핀 306개', False), ('2', '일부는 먹혔지만 대부분 효과가 없었다', '좋음 77% → 40%', False), ('3', '해석하는 단계가 코드에서 빠졌다', '숫자만 셈', False),
      ('4', '“자세히 읽은 한 장” — 이것도 실패했다', '사흘, 창고에 들어간 것 0개', True)]
sec('sum', head('정리 (12/16에 다시 씀)', '네 가지') + COL(16) +
    ''.join(f'<div class="strip {"hot" if f else ""}" style="padding:18px 30px"><span class="dot" style="{"background:#ef13ba" if f else ""}">{n}</span><p style="flex:1">{E(a)}</p><p style="flex:none;color:{"#ff7ad8" if f else "#c2008c"}">{E(b)}</p></div>' for n, a, b, f in SM) + '</div>' +
    say('핀 이틀 동안 얻은 게 거의 없다', '대표님 12/16', 'margin-top:30px') + '<p class="body" style="margin-top:22px"><b>원인</b> 목표가 “정확히 따라 그리기” — 새 내용에 옮기는 단계가 없었다</p>',
    notes='4번: 핀 2장에 사흘(12/14–16), 따라 그리기 13차 · 11차(88점) → 템플릿 창고에 들어간 것 0개.')
FX = [('목표', '원본을 픽셀까지 재현', '어디에나 옮길 규칙'), ('결과물', '따라 그린 그림', '코드 함수 하나'), ('검증', '원본과 점수 비교', '새 내용 3개로 바로'),
      ('글자', '원본 윤곽 맵핑', '코드 조립 · AI는 재료'), ('막혔을 때', '수치만 더 맞춤', '두 번 지면 방식 바꿈'), ('단위', '핀 1장 × 13차', '핀 20장 × 30분')]
sec('fix', head('그래서 스킬셋을 이렇게 고쳤다', '고치기 전 → 고친 뒤') + '<table class="t" style="border-spacing:0 10px"><tr><th></th><th>고치기 전</th><th>고친 뒤</th></tr>' +
    ''.join(f'<tr><td class="k" style="padding:10px 24px">{E(a)}</td><td class="dim" style="padding:10px 24px">{E(b)}</td><td class="hi" style="padding:10px 24px">{E(c)}</td></tr>' for a, b, c in FX) + '</table>' +
    strip('pin-study 첫 줄: 목표는 픽셀 재현이 아니라 <b>읽고 응용</b>하는 것', 'hot', 'margin-top:auto'),
    notes='12/17 더한 것: 겹친다고 넘기지 않기, 다시 보낸 핀은 놓친 특징 찾기, 브랜드는 가상으로.')
RL = [('겹침부터', '창고와 같은 구조인지 표시'), ('세 가지만 읽기', '구조 · 제목 · 색·사진'), ('큰 차이부터 말로', '움직임 · 덩어리 · 구도'),
      ('나누기', '코드 / GPU 재료 / 버릴 것'), ('기법 = 함수 하나', '새 주제로 바로, 한·영'), ('모음판으로 검토', '피드백은 전체에 다시')]
sec('logic', head('정리 · 수많은 레퍼런스를 정확하게 읽는 로직', '한 장을 오래 보는 대신, 같은 질문을 모든 장에') +
    G(44, 'align-items:center;flex:1') + COL(18, 'flex:1;zoom:1.15') + ''.join(f'<div class="strip" style="padding:12px 26px"><span class="dot">{k + 1}</span><p style="width:310px;flex:none;color:#c2008c">{E(a)}</p><p>{E(b)}</p></div>' for k, (a, b) in enumerate(RL)) + '</div>' +
    COL(26, 'flex:none;align-items:center') + ''.join(f'<div class="circ" style="width:230px;height:230px;transform:rotate({r}deg)"><p class="n">{a}</p><p class="nl">{E(b)}</p></div>' for a, b, r in [('178', '핀 9묶음', -5), ('81', '새 템플릿', 4), ('30분', '한 묶음', -3)]) + '</div></div>',
    notes='12/17 오후: 핀 178장을 9묶음으로 → 새 템플릿 T104~T184.')

OF = [('무엇을 봤나', 'PinStudy — 원본을 읽어 규칙을 뽑고 새 디자인을 만드는 스킬'), ('어디에', 'Claude Code · Cursor · Copilot 등 20개+ 에이전트'),
      ('조건', '독점 아님 · 올리는 건 무료 · 가격은 우리가 정함'), ('수익', '판매가의 70% (결제 수수료는 Agensi 부담)'), ('추천 링크', '새 사용자가 사면 90% + 첫 6개월 다른 구매의 20%')]
sec('offer', head('12/17 새벽 · 이메일로 받은 제안', 'Agensi.io — PinStudy를 스킬 마켓에') +
    G(40, 'align-items:center') + COL(16, 'flex:1;zoom:1.2') + ''.join(f'<div class="strip" style="padding:12px 26px"><p style="width:200px;flex:none;color:#c2008c">{E(a)}</p><p>{E(b)}</p></div>' for a, b in OF) + '</div>' +
    COL(24, 'flex:none;align-items:center') + ''.join(f'<div class="circ" style="width:210px;height:210px;transform:rotate({r}deg)"><p class="n">{a}</p><p class="nl">{E(b)}</p></div>' for a, b, r in [('70%', '판매 몫', -5), ('90%', '추천 링크', 4), ('3만+', '사용자', -3)]) + '</div></div>' +
    '<p class="body" style="margin-top:22px">숫자는 메일에 적힌 그대로 — 확인 필요 · 온보딩은 도와준다고 함</p>',
    notes='보낸 사람: Joeri Brons (Agensi.io), 12/17 00:27 받음. 메일에 적힌 규모: 사용자 3만+, 월 방문 17.5만+ (대부분 검색 유입). 스킬과 도구를 묶어 일을 끝까지 하는 제품을 만들 수 있다고 소개. 확인할 것: 이용 약관, 정산 방식, PinStudy에 원본 그림이 없는지.')

# ===== 2부 · 12/16 밤 =====
divider('p2', '2부 · 12/16 밤', '<span>글자를</span><br>디자인처럼', '“핀 이틀 동안 얻은 게 거의 없다, 글자를 디자인처럼 못 쓰는 것 아니냐” — 대표님. 여기서 방향이 바뀌었습니다.')
D16 = [('o5', 't1a-skate', 'T1 모듈 블록 + 필기체 리본', ''), ('o8', 't2a-books', 'T2 입체로 쌓은 세리프', ''), ('o6', 't3a-piano', 'T3 잘린 거대 세리프 + 정보 격자', '★ 첫 템플릿'),
       ('o4', 't4a-soda', 'T4 사물을 채운 글자', ''), ('o7', 't5a-bakery', 'T5 줄마다 꽉 맞춘 빈티지', '')]
sec('d16a', head('12/16 밤 · 첫 시험', '따라 그리기 대신, 글자를 “조립”하는 기법 5가지') + pairs(D16, 205, 273, 3, gap=56), notes='원본 글·그림은 쓰지 않고 구성 원리만.')
sec('d16b', head('T4 · 사물이 된 글자', '그릇을 그리지 않고, 글자가 곧 사물이 되게') +
    G(40, 'align-items:flex-start') + '<div style="flex:none;width:1060px">' + gallery([('o4', '원본', '찻잔 핀'), ('t4a-soda', '1판', '잔 안에 채움'), ('t4v2-can', '2판', '곡면에 감싸기'), ('t4v3-mug', '3판', '획이 손잡이'), ('t4v3-balloon', '3판', '획이 바구니 줄')], maxh=420, total=1060, gap=16) + '</div>' +
    COL(28, 'flex:1') + say('원본은 잔을 따로 그리지 않았다. 을의 ㅡ가 잔과 이어져 손잡이가 된다', '대표님') + say('비슷하다~ 풍선도 너무 좋아', '대표님') + '</div></div>')
sec('d16c', head('T6 · 거친 인쇄 콜라주', '피드백 네 번에 템플릿이 되다') +
    G(40, 'align-items:flex-start') + '<div style="flex:none;width:860px">' + gallery([('o10', '원본', ''), ('t6-records', '08 RECORD STORES', ''), ('t6-market', '서울 야시장', '')], maxh=560, total=860, gap=16) + '</div>' +
    COL(18, 'flex:1') + ''.join(strip(f'<b>{a}</b> {E(b)}', style='padding:14px 26px') for a, b in [('23:29', '줄이 오른쪽으로 2.5° 올라간다'), ('23:36', '입체는 글자 자체의 명암으로'), ('23:52', '강조 낱말은 형광'), ('23:55', '“오 매우 좋다” → T6 등록')]) + '</div></div>')
sec('d16e', head('그날 밤 · 참고 시안 더', '두 장은 바로, 사진이 필요한 두 장은 다음 날로') + pairs([('o15', 't7-loud', 'T7 글자마다 색 + 찢은 종이 띠', ''), ('o16', 't8-seeyou', 'T8 잘린 거대 글자 + 색 뒤집기 + 줄무늬 구', '')], 300, 400, 2, gap=90))
CR = [('핵심 순환', '학습한 자료로 창고를 늘린다 — 그날 새 내용 3개로 검증'), ('적어 두고 그냥 진행 금지', '“한계 → 다음 도구”와 도구 목록을 먼저 확인'), ('도구부터 고른다', '가장 잘 만드는 도구를 먼저 따지고 한 줄로 알림'), ('두 번 탈락하면 방식을 바꾼다', '수치만 더 맞추지 않는다')]
sec('d16f', head('12/16에 생긴 규칙', 'CLAUDE.md에 들어간 네 가지') + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:44px 40px;align-items:start;margin:16px 0 10px">' + ''.join(memo(E(a), [E(b)], k=f'0{k + 1}') for k, (a, b) in enumerate(CR)) + '</div>')

# ===== 3부 · 12/17 =====
divider('p3', '3부 · 12/17', '<span>무엇을</span><br>했나', '템플릿 222개 — GPU를 쓴 곳과 안 쓴 곳, 쓴 도구, 원본과 우리 것을 나란히')
def colbox(t, n, items, why, tg, cls=''):
    return (f'<div class="memo {cls}" style="flex:1;padding:36px 40px"><span class="tag {tg}">{E(t)}</span><p class="n" style="margin:12px 0 16px">{n}</p>' +
            ''.join(f'<p>· {E(x)}</p>' for x in items) + f'<p style="margin-top:20px"><b>왜</b> {E(why)}</p></div>')
sec('gpu2', head('GPU를 쓴 곳과 안 쓴 곳', '글자는 코드로, 사진만 GPU로') + G(40, 'flex:1;margin:10px 0') +
    colbox('GPU 없이 · 코드만', '148개', ['글자 조립: 겹침·잘림·반복', '입체·재질: 압출·점토·천', '메뉴·티켓·명함·SNS 세트'], '철자·한글이 그대로, 사용량 0', 'o') +
    colbox('GPU 사진 재료 + 코드', '74개', ['익명 인물: 점프·덩크·모델', '사물: 컵·병·티셔츠', '장면·질감: 산·눈밭·비단'], '사진은 코드로 못 그린다. 글자는 그래도 코드', 'u') + '</div>',
    notes='FLUX 철자: 9장 중 3장만 맞음, 한글은 못 씀. 무료 사진은 구도·상표·실존 인물이 안 맞음.')
TL = [('ComfyUI 포터블', '학교 PC GPU에서 그림 AI 돌리는 판'), ('FLUX.1 schnell', '사진 재료 165장, 장당 6~18초'), ('SDXL + ControlNet', '12/14–15 구도·스타일 참고'),
      ('앱 안 브라우저', '브라우저로 ComfyUI에 주문'), ('Python · OpenCV', '오려 내기 · 원근 · 입체'), ('Claude 스킬', '스킬 · 시안 창고 · 발표 자료')]
sec('tools', head('쓴 도구 · 플러그인', '그림 AI는 재료만, 조립은 코드') + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:44px 34px;align-items:start;margin:16px 0 10px">' + ''.join(memo(E(a), [E(b)]) for a, b in TL) + '</div>',
    notes='IP-Adapter · SAM2 · LaMa(글자 지우기)도 설치. 글꼴은 OFL. 확인과 PDF는 Playwright.')
PR = json.load(open('/home/claude/deck/pairs.json'))
CC = [(f'o-{i}', n, t, '') for i, n, t, s in PR['code']]
sec('cc', head('원본 → 우리 · GPU 없이 (8쌍)', '글·그림·브랜드는 빼고 구성만, 코드로') + pairs(CC, 180, 240, 4, gap=40), notes='12/18: 세 장(45~47쪽)을 한 장으로.')
sec('d3', head('코드로 만든 입체감', '다른 도구 없이 원리를 코드로') + gallery([('t112-vanish-en', '소실점 압출', '뒤에서부터 줄여 가며'), ('t113-ribbon-en', '접힌 리본', '면마다 밝기 뒤집기'), ('t114-vortex-en', '빛 소용돌이', '깊이로 옆면 색'), ('t115-twist-en', '꼬인 띠', '비틀림만큼 높이'), ('t140-cube-text-en', '정육면체 면', '세 면에 원근 변환'), ('t142-clay-en', '점토', '높이 지도 + 빛')], maxh=420))
sec('pm2', head('T39~T103 · 100개 채우기', '스위스·리소·티켓·메뉴판까지 65개') + img('b100', 1720, 790, 'T39~T103 65개 모음', fit='contain', extra='box-shadow:none'))
for k in range(0, len(PR['gpu']), 3):
    sec(f'cg{k // 3 + 1}', head(f'원본 → 우리 · GPU 사진 재료 ({k // 3 + 1}/4)', '사진만 FLUX 재료, 글자·배치·색은 코드') + pairs([(f'o-{i}', n, t, s) for i, n, t, s in PR['gpu'][k:k + 3]], 253, 337, 3, gap=56))
sec('gq', head('GPU 재료 100장', '받은 재료도 검사한다') + G(44, 'align-items:flex-start') + img('gpu-mat', 860, 640, 'GPU 재료 모음판', fit='contain', extra='box-shadow:none') +
    COL(18, 'flex:1') + G(50, 'margin-bottom:10px') + '<div><p class="n">100</p><p class="nl">재료</p></div><div><p class="n" style="font-size:66px">11~18초</p><p class="nl">장당</p></div></div>' +
    ''.join(strip(f'<b>{E(a)}</b> → {E(b)}', style='padding:12px 26px') for a, b in [('상표 같은 글자', '그 장은 뺌'), ('가짜 간판 글자', '다시 뽑음'), ('너무 센 그림', '팝아트로도'), ('모음판', '어느 핀의 재료인지')]) + '</div></div>')
sec('g205', head('T205 NEVER STOP · 한 장을 끝까지', '원본 → 무서운 재료 → 순화 → 실사판도') + gallery([('o-225', '원본', 'NEVER STOP 핀'), ('mouth-raw', '처음 재료', '실사 괴물 입'), ('mouth-pop', '다시 뽑은 재료', '팝아트 입'), ('t205-acid-star-en', 'T205', '첫 판'), ('t205-acid-star-en-b', '-b', '원본 구성처럼'), ('t205-acid-star-en-c', '-c', '실사 입을 두 색으로')], maxh=390, gap=20) +
    G(30, 'margin-top:auto') + say('그렇게 무서운 디자인은 아니었던 것 같은데', '대표님', 'flex:1;zoom:1.2') + say('둘 다 올려도 될 것 같아', '대표님', 'flex:1;zoom:1.2') + '</div>')
sec('brand', head('브랜드가 든 핀', '구성만 배우고, 이름은 가상 브랜드로') + gallery([('t183-prepaid-card-en', '카드 결제 광고 → 페이로', '도박 주제는 쇼핑으로'), ('t184-font-promo-ko', '글꼴 홍보 → 타입민트', ''), ('t176-wrapped-ribbons-en', '결산 카드 → Craftly', ''), ('t180-sticker-card-ko', '트렌드 카드 → Postly', '')], maxh=540), notes='실존 인물은 얼굴 대신 익명 인물(GPU)이나 실루엣으로.')
FB = [('v1a', 't118-spiral-ko', 'T118 회오리', '“글자도 회오리를 타고”'), ('v1b', 't121-arrows-en', 'T121 투어', '“삼각형이 아니라 파형”'), ('v1c', 't123-glass-script-ko', 'T123 눈 오는 날', '“크고 반듯하게”')]
sec('fb', head('피드백을 받으면', '한 곳을 고치고, 같은 눈으로 전체를 다시') + pairs(FB, 245, 327, 3, labels=('처음', '고친 뒤'), gap=60))
sec('pm3', head('레퍼런스 정리', '많이 모은 것을 “틀 대표”만 남기기') + G(44, 'align-items:center;flex:1') + COL(20, 'flex:1') +
    ''.join(strip(f'<b>{a}</b> {E(b)}') for a, b in [('Muse', '300종 → 틀 대표 27장'), ('젠스파크 1차', '77장 → 58장'), ('젠스파크 2', '300장 → 117장')]) +
    '<p class="body" style="margin-top:10px">두 서비스 이용 조건은 확인 필요</p></div>' + img('dupcheck', 820, 600, '같은 구조 정리 모음', fit='contain', extra='box-shadow:none') + '</div>',
    notes='Muse 300종은 약 12가지 틀에 색만 바꾼 것. VOL.2 300장 → 쓸 만한 134장 → 같은 구조 17장 정리 → 117장.')
sec('pm5', head('틀 × 주제 무작위 100장', '좋음 66장 · 수정 16 · 별로 12') + G(50, 'align-items:center;flex:1') + img('remix66', 1000, 720, '좋음 66장 모음', fit='contain', extra='box-shadow:none') +
    memo('', ['같은 틀이라도', '주제·색·글꼴이 바뀌면', '<b>다른 시안</b>이 된다'], style='flex:1') + '</div>')

# ===== 사례 · 포트폴리오 =====
divider('pf', '사례 · 개발자 포트폴리오', '<span>디자인을 빌리는 것과</span><br>주제에서 출발하는 것', '이장훈(개발자) 포트폴리오 — “AI 티 안 나게” 4가지 × 5장 요청에서 시작')
ROWS = [('r1', '① 꽃 그림', '정원'), ('r2', '② 사진·손글씨', '작업 노트'), ('r3', '③ 산·풍경', '산책'), ('r4', '④ 물결', '물결')]
sec('pf1', head('처음 20장', '원래 그림 방식 4가지를 빌려 × 5장') + COL(14) +
    ''.join(f'<div style="display:flex;align-items:center;gap:26px"><div style="width:300px;flex:none"><span class="tag u">원본 방식</span><p class="cap" style="margin:2px 0 0;font-size:36px">{E(a)}</p></div>{flat(r, 1300, 166, b)}</div>' for r, a, b in ROWS) + '</div>' +
    strip('받은 반응: “디자인을 차용했다”', 'hot', 'margin-top:auto'), style='padding:64px 100px 56px', notes='★ = 받은 사람이 고른 것. 원래 포트폴리오 4쪽 그림은 이 폴더에 없어 방식 이름으로 묶었습니다.')
GR = [('g1', '화면 · 도구 은유', 1150), ('g2', '기록 · 데이터', 858), ('g3', '인쇄물 · 공간', 858)]
sec('pf2', head('새로 만든 10장', '그림 방식은 버리고, 주제에서 출발') +
    G(40, 'align-items:flex-start') + memo('원본에서 뽑은 것', ['<b>사람</b> 도구를 만드는 개발자', '<b>프로젝트</b> 7개', '<b>요청</b> “AI 티 안 나게”', '<b>방향</b> 만지는 물건·화면·기록을 은유로'], style='flex:none;width:640px') +
    COL(8, 'flex:1') + ''.join(f'<div><span class="tag d">{E(t)}</span><br>{flat(g, w * 196 // 268, 196, t)}</div>' for g, t, w in GR) + '</div></div>',
    style='padding:64px 100px 56px', notes='★ = 받은 사람이 고른 것(바탕화면, 키캡). 프로젝트: 온결은행 · 계약 의무 관리 · 케어플로우 · 타임 라일락 · TokSnip · 모루 · Classroom Live.')
sec('pf3', head('받은 사람이 고른 5장', '실제로 만지는 물건 · 환경을 은유로 쓴 시안') + flat('cpf3', 1468, 760, '받은 사람이 고른 5장', 'align-self:center'))

# ===== 4부 · 달라진 방식 =====
divider('p5', '4부 · 달라진 방식', '<span>많이 → 깊게 →</span><br>빠르고 넓게', '많이 던지기도, 한 장을 깊게도 아닌 — 같은 질문으로 많이 읽고 바로 만들기')
T = [('레퍼런스', '많이 던짐', '한 장을 13차', '20장에서 기법만'), ('검증', '투표 454개', '확대 비교', '새 주제로 한·영'), ('글자', '틀 + 색 바꾸기', '손 → 맵핑', '코드로 조립'),
     ('겹침', '눈으로', '—', '창고와 비교 표시'), ('고르기', '좋음·별로', '점수', '좋음·수정·별로')]
loop = [('핀 공부', '구조·제목·색'), ('기법', '함수 하나'), ('새 주제', '바로 검증'), ('창고', '등록 한 줄'), ('조합', '틀 × 주제'), ('고르기', '좋음·수정')]
sec('way', head('무엇이 바뀌었나 · 핵심 순환', '12/10–15 → 12/16 → 12/17') + '<table class="t" style="border-spacing:0 8px"><tr><th></th><th>12/10–15</th><th>12/16</th><th>12/17</th></tr>' +
    ''.join(f'<tr><td class="k" style="padding:8px 24px">{E(a)}</td><td class="dim" style="padding:8px 24px">{E(b)}</td><td class="dim" style="padding:8px 24px">{E(c)}</td><td class="hi" style="padding:8px 24px">{E(d)}</td></tr>' for a, b, c, d in T) + '</table>' +
    '<div class="flow" style="margin-top:auto">' + '<div class="arr">→</div>'.join(f'<div class="fb" style="padding:14px 18px"><h3>{E(a)}</h3><p>{E(b)}</p></div>' for a, b in loop) + '</div>', notes='12/18: 무엇이 바뀌었나 + 핵심 순환을 한 장으로.')
SK = [('pin-study 스킬', '학습 순서 · 피드백 규칙 · 점검표'), ('kit · register', '공통 그리기 + 창고 등록 한 줄'), ('remix.py', '틀 × 주제 무작위 조합'), ('dupcheck.py', '같은 구조 찾기'), ('고르기 화면', '좋음·수정·별로, 창고 한눈에'), ('GPU 큐', 'ComfyUI에 한꺼번에 주문')]
sec('skills', head('스킬 · 도구', '반복을 줄이려고 만든 것') + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:44px 34px;align-items:start;margin:16px 0 10px">' + ''.join(memo(E(a), [E(b)]) for a, b in SK) + '</div>',
    notes='12/18: 스킬과 도구를 한 장으로.')
RU = ['재료 그림도 검사', '다시 보낸 핀은 놓친 특징 찾기', '겹치면 어느 템플릿인지 보여 주기', '덩어리가 먼저, 기울기는 그다음', '입체는 글자 자체의 명암으로', '한글은 세게 휘거나 늘리지 않기', '여러 색 무늬 위 글자엔 단색 띠', '브랜드는 가상, 얼굴은 익명']
sec('rules', head('대표님 피드백에서 나온 규칙', '여덟 가지') + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:20px 34px;margin:auto 0">' +
    ''.join(strip(E(r), dot=str(k + 1), style='padding:14px 26px') for k, r in enumerate(RU)) + '</div>', notes='재료 그림 검사: 상표 · 가짜 글자 · 센 그림.')
FM = [('글자 중심 포스터', 111), ('사진이 주인공', 63), ('입체·재질 글자', 24), ('생활 실무물', 21), ('글꼴 견본·짝', 8)]
bars = ''.join(f'<div class="bar" style="margin:0 0 34px"><p class="bl" style="width:330px">{E(a)}</p><div class="bt" style="width:420px"><div class="bf" style="width:{int(b / 111 * 420)}px"></div></div><p class="bv">{b}</p></div>' for a, b in FM)
sec('gaps', head('창고에서 비어 있는 곳', '12/17 기준 227개 — 모두 3:4 세로') + G(40, 'align-items:center;flex:1') + '<div style="flex:none">' + bars + '</div>' +
    memo('거의 없는 것', ['· 정사각 · 가로 (SNS · 배너)', '· 여러 장짜리 (카드뉴스 · 발표)', '· 일러스트 · 아이콘 · 차트', '· 굿즈 목업 · 로고 세트'], style='flex:1') + '</div>')
AH = [('바로', ['판정 대기 106개 정리', '정사각 · 가로 형식', '여러 장 형식 (이 발표가 첫 시험)']),
      ('다음', ['틀 × 주제 자동 조합', '자동 품질 검사', '굿즈 · 일러스트 · 차트']),
      ('목표', ['템플릿 1,000 → 10,000개', '의뢰 글 → 시안 3장', '운영자 작업에 바로 쓰기'])]
sec('ahead', head('앞으로 채울 것 · 진행 방향', '비어 있는 곳부터, 뿌리를 늘려 가지를 친다') + G(34, 'align-items:flex-start;margin:16px 0 10px') +
    ''.join(memo(f'<span class="tag {"u" if k == 0 else "d"}" style="font-size:34px;padding:6px 26px">{E(t)}</span>', [f'· {E(x)}' for x in xs], style='flex:1;padding:40px 36px') for k, (t, xs) in enumerate(AH)) + '</div>',
    notes='다음: 사진 부분은 그날 바로 GPU 큐, 젠스파크 VOL.2 A 47장 이용 조건 확인, 바뀐 pin-study를 PinStudy 저장소에.')
LINK = 'https://claude.ai/artifact/A2qgbY4aY1ewbeC8eqHXht'
sec('link', G(80, 'margin-top:auto;margin-bottom:auto;align-items:center') + '<div class="col">' + head('창고 둘러보기', 'CanAG 저장소 한눈에') +
    f'<div class="strip" style="padding:18px 30px"><p style="font-size:34px;word-break:break-all"><a href="{LINK}" target="_blank" rel="noopener" style="color:#c2008c;text-decoration:underline">{LINK}</a></p></div>' +
    '<p class="body" style="margin-top:28px">템플릿 227개 · 좋음 모음 · 분위기 카드</p><p class="body">대표님 계정으로 열림 · 공유를 켠 뒤 QR로</p></div>' +
    f'<a href="{LINK}" target="_blank" rel="noopener" style="flex:none;background:#fff;padding:26px;display:block;box-shadow:0 12px 30px rgba(0,0,0,.2);transform:rotate(2deg)">' + img('qr-inventory', 400, 400, '창고 링크 QR', extra='box-shadow:none;border-radius:0') + '</a></div>')
sec('drafts', head('이 발표의 디자인도 CanvaAG로', '분위기 카드 15장으로 같은 장을 만들어 보고 → O 선택') + flat('th', 1720, 690, '발표 디자인 시안 15개', 'margin-top:auto'),
    notes='A~E: 브루탈리즘·사이버펑크·클래식·애시드·네온 / F~O: 힙합·브루탈·픽셀·베이퍼웨이브·Y2K·클래식 2·사이버펑크·네온·그래피티. 처음엔 J(유리 알약), 12/18 오전에 O(그래피티 테이프 메모)로.')
# ===== 5부 · 12/18 오후 — PT 템플릿 학습 =====
divider('p6', '5부 · 12/18 오후', '<span>PT 템플릿도</span><br>같은 방법으로', 'PT 템플릿 캡처 열두 묶음(159쪽)을 보고 구조 · 표기 · 색 규칙만 뽑아, 콘셉트마다 새 내용 3개로 바로 만들었다 — 393장',
        notes='원본 캡처는 workspace/pt-ref(저장소 제외). 캡처에 miricanvas.com이 보임 — 이용 조건 확인 필요. 규칙은 data/pt/concepts.json, 코드는 scripts/pt/.')
PTC = [('c01', 1, '빛 선 비즈니스 리포트', 16, 48, 1950 / 1110, '따뜻한 색 + 차가운 색, 화면을 가로지르는 선', '빵집 · 러닝 크루 · 바다 줍기'),
       ('c02', 2, '한 색 진하기 · 완료 보고서', 18, 54, 2930 / 830, '한 색의 진하기 5단계 + 쪽마다 맨 아래 결론 알약', '카페 앱 · 도서관 · 학교 축제'),
       ('c03', 3, '브랜드(CI) 가이드라인', 10, 30, 2440 / 550, '코드(BS 01) · 큰 영문 · 옅은 판 — 굵기로만 위계', '밀과 결 · DAWN 10K · WAVE PICK'),
       ('c04', 4, '파스텔 바탕 회사 소개', 13, 39, 2440 / 830, '파스텔 바탕 위 흰 둥근 판, 제목 위 점 세 개', '출판사 · 자전거 공방 · 앱 스튜디오'),
       ('c05', 5, '사진 위 그라데이션 IR', 7, 21, 1950 / 550, '두 색 그라데이션 하나를 사진 · 글자 · 원에 똑같이', '식물가게 · 젤라또 · 로스터리'),
       ('c06', 6, '3D 방 무대 회사 소개', 10, 30, 2440 / 550, '원근 있는 방 + 주제 소품, 옆 세로 띠에 큰 세로 제목', '사진관 · 팟캐스트 · 공연 기획'),
       ('c07', 7, '검정 바탕 타운홀 30쪽', 30, 36, 2930 / 1390, '검정 바탕 빛 번짐 + 아주 큰 그라데이션 영문 제목', '앱 회사 · 자전거 공방 · 식물 가게'),
       ('c08', 8, '두 색 그라데이션 채용설명회', 20, 30, 2440 / 1110, 'CHAPTER 꼬리표 + 흐르는 띠 장식 + 표 · 합계 막대', '첫 팀원 채용 · 도서관 봉사 · 페이서 모집'),
       ('c09', 9, '숯색 장식 세리프 에이전시', 8, 24, 1950 / 550, '숯색 바탕 + 장식 세리프, 강조 한 칸만 색', '꽃집 · 빈티지 옷가게 · 도예 공방'),
       ('c10', 10, '젖빛 흰 판 안내 발표', 9, 27, 1460 / 830, '젖빛 흰 판 + 세리프 번호 + 한 색 5단계', '북카페 · 요리 교실 · 자전거 안전'),
       ('c11', 11, '심플&모던 발표', 9, 27, 1460 / 830, '점선 제목 + 영문 꼬리표 + 3D 원그래프 · 분자 모양', '해변 정화 · 꽃시장 · 코딩 동아리'),
       ('c12', 12, '하늘색 회사 소개서', 9, 27, 1460 / 830, '회색 → 중간 → 선명한 본색 3단계로 순서', '실내 정원 · 도자기 · 자전거 회사')]
for c, n, nm, k, m, r, learn, decks in PTC:
    if r < 2.2:
        w = 820; h = int(w / r)
        body = G(40, 'align-items:flex-start;justify-content:center') + ''.join(f'<div><span class="tag {tg}">{lb}</span><br>{img(f"{pre}-{c}", w, h, lb)}</div>' for tg, lb, pre in [('o', '원본', 'orig'), ('u', '우리', 'ours')]) + '</div>'
    else:
        h = 360; w = min(1500, int(h * r)); h = int(w / r)
        body = COL(20, 'align-items:center') + ''.join(f'<div style="display:flex;align-items:center;gap:24px"><span class="tag {tg}" style="width:110px;text-align:center">{lb}</span>{img(f"{pre}-{c}", w, h, lb)}</div>' for tg, lb, pre in [('o', '원본', 'orig'), ('u', '우리', 'ours')]) + '</div>'
    sec(f'pt{c}', head(f'PT 콘셉트 {n} · {nm}', f'원본 {k}쪽 → 새 내용 3개 {m}장') + body + strip(f'<b>배운 것</b> {E(learn)}', 'hot', 'margin-top:26px'),
        notes=f'위(왼쪽) 원본 캡처 {k}쪽, 아래(오른쪽) 같은 규칙으로 만든 첫 번째 새 내용. 원본의 글 · 그림 · 색 값은 쓰지 않음.')
    sec(f'pt{c}b', head(f'PT 콘셉트 {n} · 우리가 만든 것', E(decks)) + img(f'picks-{c}', 1720, 648, '응용 템플릿 여섯 쪽', fit='contain', extra='box-shadow:none;align-self:center'),
        notes='세 가지 새 내용에서 두 쪽씩. 색 · 글꼴 · 사진은 내용에 맞춤.')
for si, (sid, part) in enumerate([('ptsum', PTC[:6]), ('ptsum2', PTC[6:])]):
    sec(sid, head('PT 템플릿 학습 정리' + (' (2)' if si else ''), '콘셉트 12개 · 쪽 구조 159가지 · 시험 393장') +
        '<table class="t" style="border-spacing:0 10px"><tr><th>콘셉트</th><th>배운 것</th><th>시험</th></tr>' +
        ''.join(f'<tr><td class="k" style="padding:10px 24px">{n}. {E(nm)}</td><td style="padding:10px 24px">{E(learn)}</td><td class="hi" style="padding:10px 24px;white-space:nowrap">{m}장</td></tr>' for c, n, nm, k, m, r, learn, decks in part) + '</table>' +
        strip('원본을 떼어 오지 않고 <b>규칙만</b> — 색은 매번 내용에서 다시 고른다', 'hot', 'margin-top:auto'),
        notes='쪽마다 넘침 검사 통과(장식은 의도). 비율은 작은 캡처 눈대중 — 큰 캡처를 받으면 코드로 잴 수 있음.')

sec('end', '<div style="margin-top:auto;margin-bottom:auto"><p class="eyebrow">정리</p><h1 class="title"><span>많이 읽되 같은 질문으로,</span><br>기법을 뽑고,<br>새 주제로 바로 검증한다</h1><p class="lead" style="margin-top:36px">12/10 시안 1,981장 → 12/17 템플릿 227개 · 모두 한·영</p></div>', 'accent')

order = [i for i, _ in S]
os.makedirs(f'{R}/slides', exist_ok=True)
for f in os.listdir(f'{R}/slides'): os.remove(f'{R}/slides/{f}')
for i, h in S: open(f'{R}/slides/{i}.html', 'w').write(h)
deck = {"v": 5, "createdOnFiles": {"v": 1, "at": "2026-12-17T07:44:19Z"}, "lists": "css", "format": {"v": 1, "shared": ["project/deck.css"]}, "title": "CanAG 발표 12/18", "order": order,
        "sections": {"s1": {"description": "1부 중간정산 12/10–12/15 + 정리 다시 씀", "start": "m01"}, "s2": {"description": "2부 12/16 밤 — 글자를 디자인처럼", "start": "p2"}, "s3": {"description": "3부 12/17 — 무엇을 했나", "start": "p3"},
                     "s5": {"description": "사례 개발자 포트폴리오", "start": "pf"}, "s6": {"description": "4부 달라진 방식 · 앞으로 · 창고 링크 · 디자인 시안", "start": "p5"}, "s7": {"description": "5부 12/18 오후 — PT 템플릿 학습", "start": "p6"}},
        "cover": "m01", "faces": {"jua": {"family": "Jua", "href": "https://fonts.googleapis.com/css2?family=Jua&display=swap"}, "black-han-sans": {"family": "Black Han Sans", "href": "https://fonts.googleapis.com/css2?family=Black+Han+Sans&display=swap"},
                                   "bungee": {"family": "Bungee", "href": "https://fonts.googleapis.com/css2?family=Bungee&display=swap"}}, "designSystems": []}
json.dump(deck, open(f'{R}/deck.json', 'w'), ensure_ascii=False)
print(len(order))
