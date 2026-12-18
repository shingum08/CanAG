"""CanAG 발표 12/18 — J(Y2K 유리 알약) 디자인 + 12/18 오전 운영자 수정사항.
python3 gen_j.py → root/project/slides/*.html, deck.json"""
import json, os, html
from assets import A
R = '/home/claude/deck/root/project'; E = html.escape
S = []
def sec(id_, body, cls='', notes='', style=''):
    a = f'<aside>{E(notes)}</aside>' if notes else ''
    st = f' style="{style}"' if style else ''
    S.append((id_, f'<section id="{id_}" class="{cls}"{st}>\n{body}\n{a}\n</section>'))
def head(eb, h): return (f'<p class="eyebrow">{E(eb)}</p>\n' if eb else '') + f'<h2 class="head">{h}</h2>'
def img(name, w, h, alt, fit='cover', extra='', cls='shot'): return f'<img class="{cls}" src="{A[name]}" alt="{E(alt)}" style="width:{w}px;height:{h}px;object-fit:{fit};{extra}">'
def gallery(items, maxh=520, gap=24, ratio=4/3, total=1700):
    n = len(items); w = (total - gap * (n - 1)) / n; h = w * ratio
    if h > maxh: h = maxh; w = h / ratio
    w, h = int(w), int(h)
    out = f'<div class="gal" style="gap:{gap}px">'
    for name, cap, sub in items:
        out += f'<div class="it" style="width:{w}px">{img(name, w, h, cap)}<p class="cap">{E(cap)}</p>' + (f'<p class="sub">{E(sub)}</p>' if sub else '') + '</div>'
    return out + '</div>'
def quote(t, who=''): return f'<p class="quote">“{E(t)}”' + (f'<span class="who"> — {E(who)}</span>' if who else '') + '</p>'
def divider(id_, eb, t, sub, notes=''):
    sec(id_, f'<div style="margin-top:auto;margin-bottom:auto"><p class="eyebrow">{E(eb)}</p><h1 class="title">{t}</h1><p class="lead" style="margin-top:32px;max-width:1500px">{E(sub)}</p></div>', 'accent', notes)
def frame(id_, name, alt, notes=''):
    sec(id_, img(name, 1720, 968, alt, fit='cover', extra='border-radius:28px;box-shadow:0 18px 48px rgba(76,29,149,.22)'), 'framed', notes)
def pairs(items, iw, ih, per_row, labels=('원본', '우리'), gap=48, capw=None):
    rows = [items[i:i + per_row] for i in range(0, len(items), per_row)]
    out = '<div style="display:flex;flex-direction:column;gap:28px;margin-top:auto;margin-bottom:auto">'
    for r in rows:
        out += f'<div style="display:flex;gap:{gap}px">'
        for a, b, t, s in r:
            out += f'<div style="width:{2 * iw + 14}px"><div style="display:flex;gap:14px">'
            for k, nm in enumerate((a, b)):
                out += f'<div><span class="tag {"o" if k == 0 else "u"}">{labels[k]}</span><br>{img(nm, iw, ih, labels[k])}</div>'
            out += f'</div><p class="cap">{E(t)}</p>' + (f'<p class="sub">{E(s)}</p>' if s else '') + '</div>'
        out += '</div>'
    return out + '</div>'

# ===== 1부 · 중간정산 (12/18: 표지·순서 삭제, 12쪽 다시, 13쪽 삭제, 17~19쪽은 21쪽 뒤 한 장으로) =====

sec('m01', '<div style="margin-top:auto;margin-bottom:auto"><p class="eyebrow">CanAG 중간정산 · 12/10 – 12/15</p><h1 class="title">레퍼런스 수백 장보다,<br>제대로 읽은 한 장</h1><p class="lead" style="margin-top:32px">캔바 80%를 목표로 한 6일의 기록</p></div>', 'accent')
TL6 = [('12/10', '뼈대·분위기 카드', '구조 × 분위기 짝짓기'), ('12/11–14', '템플릿 생성 1~10차', '시안 1,981장 · 투표 454개'), ('12/12', '레퍼런스 투입', 'Genspark 121장'), ('12/14', '핀 연동', '운영자 핀 306개'), ('12/14–15', '핀 2장 따라 그리기', '핀1 13차 · 핀2 11차')]
sec('m02', head('지난 6일', '많이 만들고, 많이 던지고, 한 장을 파고들었다') + '<div style="display:flex;gap:20px;margin-top:20px;flex:1;margin-bottom:30px">' + ''.join(f'<div class="card" style="flex:1;padding:36px 30px"><span class="tag u" style="font-size:28px">{a}</span><h3 style="margin-top:22px;font-size:42px">{E(b)}</h3><p style="font-size:32px;margin-top:14px">{E(c)}</p></div>' for a, b, c in TL6) + '</div><p class="body" style="margin-top:auto;color:#4b3f66">숫자는 저장소 기록(data/templates, 투표 저장소)에서 코드로 센 값</p>')
sec('m03', head('1. 레퍼런스를 많이 던졌다', '121장 + 핀 306개 + 이미지 검색') + img('c03', 1700, 580, 'Genspark · 핀 · 이미지 검색', fit='contain', extra='box-shadow:none;border-radius:0;margin-top:10px'))
GEN = [(4, '템플릿 생성 1차 · 12/11', '좋음 57 · 별로 40', '안 누른 것 중에도 별로가 많음', '대표님 (고르기 메모)'), (5, '템플릿 생성 2차 · 12/11', '좋음 85 · 별로 31', '꽃 85% 좋음 vs 러닝 0/10 — 같은 구성 16종에 색·사진만 바뀜', ''),
       (6, '템플릿 생성 6차 · 12/12', '좋음 51 · 별로 6', '새 템플릿 느낌이 없고 몇 개 카테고리가 반복된다', '대표님'), (7, '템플릿 생성 7차 · 12/12 · 레퍼런스를 틀로', '좋음 37 · 별로 42', '복사·색칠놀이 말고 변형 · 무엇을 표현할 것인가가 먼저', '대표님')]
for n, eb, h, q, who in GEN:
    sec(f'm{n:02d}', head(eb, h) + (quote(q, who) if who else f'<p class="body">{E(q)}</p>') + img(f'c{n:02d}', 1700, 563, h, fit='contain', extra='box-shadow:none;border-radius:0;margin-top:26px'))
RT = [('1차', 59, '57/97'), ('2차', 73, '85/116'), ('6차', 77, '51/66'), ('7차', 40, '37/92'), ('9차', 38, '74/194')]
sec('m08', head('2. 일부는 바로 먹혔지만, 대부분은 아니었다', '레퍼런스를 틀로 쓴 7차부터 좋음 비율이 떨어졌다') + '<div style="margin-top:20px">' + ''.join(f'<div class="bar" style="margin:0 0 30px"><p class="bl" style="width:120px;font-family:Jua,sans-serif;font-size:36px">{a}</p><div class="bt" style="width:1000px;height:58px"><div class="bf" style="height:58px;width:{b * 10}px;{"background:linear-gradient(90deg,#f031b0,#f97316)" if b < 50 else ""}"></div></div><p class="bv" style="width:auto;font-size:40px">{b}%</p><p class="body" style="margin:0 0 0 16px;font-size:28px;color:#4b3f66">({c})</p></div>' for a, b, c in RT) + '</div><p class="body" style="margin-top:auto;color:#4b3f66;font-size:27px">좋음 ÷ 그 차례 투표 수. 9차는 좋은 것만 표시해서, 보여 준 194장 전체로 나눔</p>')
FL = [('레퍼런스', '121장'), ('숫자 세기', '자간 · 글꼴 · 색 · 배치'), ('왜 좋은가?', '빠짐'), ('코드', '틀 + 색 바꾸기'), ('결과', '색칠놀이')]
sec('m09', head('3. 왜?', '레퍼런스를 “해석”하는 단계가 코드에서 빠졌다') + '<div class="flow" style="margin-top:10px">' + '<div class="arr">→</div>'.join(f'<div class="fb" style="{"background:rgba(240,49,176,.14);border-color:#f5b5de" if a in ("왜 좋은가?", "결과") else ""}"><h3 style="font-size:34px">{E(a)}</h3><p style="font-size:28px">{E(b)}</p></div>' for a, b in FL) + '</div>' +
    '<div style="display:flex;gap:28px;margin-top:40px;flex:1">' + ''.join(f'<div class="card" style="flex:1;padding:36px 40px"><span class="tag {t}" style="font-size:27px">{E(a)}</span>' + ''.join(f'<p class="body" style="font-size:30px;margin:18px 0 0">· {E(x)}</p>' for x in xs) + '</div>' for t, a, xs in [('u', '바로 먹힌 것', ['“한글 제목이 주인공” 44장 중 35장 → 한글 레시피', '자간 −0.075em, 줄 간격 1.04 같은 숫자']), ('o', '먹히지 않은 것', ['분위기 · 의도 · 붓 자국 · 왜 그 각도인지', '숫자로 셀 수 없는 것은 코드에 들어가지 못함'])]) + '</div>')
sec('m10', head('4. 방향 전환 · 핀 연동', '핀을 “많이”가 아니라 “한 장씩”') +
    '<div class="two" style="align-items:flex-start;gap:48px">' +
    f'<div style="flex:none;width:370px">{img("nosignal", 370, 555, "NO SIGNAL 핀")}<p class="cap">핀1 · NO SIGNAL</p><p class="sub">따라 그리기 13차 → 응용 시안 10장 → 새 주제 5장</p></div>' +
    f'<div class="col">{img("pingrid", 1280, 584, "핀 306개", fit="cover")}<p class="body" style="margin-top:22px"><b>306개</b>를 다 넣는 대신, 원본 1장을 정해 끝까지 따라 그린다</p></div></div>')

sec('m12', head('핀1 → 응용 템플릿 10장', 'A5 · B2 · X3') + '<p class="body" style="font-size:29px">A 바로 사용 · B 나쁘지 않음 · X 별로 — 제목 반복 벽 · 원형 배지는 사이버펑크로 다듬은 뒤 A</p>' + img('c12', 1700, 634, '응용 템플릿 10장', fit='contain', extra='box-shadow:none;border-radius:0;margin-top:8px'))
CH = {13: ('핀1 · 주고받은 말 ① 1~5차', '원본을 어떻게 보고 있나', [('원본', '원본을 너의 방식대로 한번 베껴볼래? 원본을 네가 어떻게 인식하고 있는지가 궁금해', '1·2차 원본을 어떻게 보는지 첫 답'),
                                                              ('1·2차', '캐릭터의 얼굴 각도와 표정이 중요해 … 원본은 영화 속 주인공 같은 느낌. 스마일도 페인트가 흘러내린 느낌이 있지?', '3차 올려다본 인물 · 흘러내리는 스마일 · 붓끝'),
                                                              ('3차', '파란 동그라미도 원본은 페인트를 벽에 통째로 집어던진 느낌 … 반지·목걸이 같은 포인트는 사진에 가깝게', '4차 통째로 던진 파랑 · 장신구는 사진 결'),
                                                              ('4차', '오~ 많이 좋아졌다! No signal 문구도 원본처럼 조금 더 거칠게, 페인트 붓으로 날려 쓴 느낌이 될까?', '5차 제목을 붓 획으로 다시 긋기')]),
      14: ('핀1 · 주고받은 말 ② 5~9차', '각도와 끝처리', [('5차', '글자가 왕관을 쓴 느낌이야~ NO의 N은 원본이 더 각이 벌어지고 각져 있는데, 너껀 각이 모이고 선이 둥글어', '6차 갈래는 한두 곳만 · N을 각지게'),
                                                     ('6차', 'N의 각도나 디자인이 원본이랑 완전 동일했으면 좋겠는데…ㅜㅜ', '7차 원본 N을 재서 각도를 맞춤'),
                                                     ('7차', '각도가 비슷해지니까 훨씬 예뻐졌어. S도 끝처리를 위로 꺾어 중앙을 향하느냐에 따라 질감이 완전히 달라', '8차 끝을 글자 중심 쪽으로 꺾기'),
                                                     ('8차', '지금 각도가 12시 10분이라면, 2시 40분쯤이 좋겠어. 끝선 가운데 선 때문에 뱀을 그려 놓은 것처럼 보여', '9차 방향은 시계로 · 가운데 선 빼기')]),
      15: ('핀1 · 주고받은 말 ③ 9~13차', '한 곳 → 전체로', [('9차', '꼬리가 나오기는 해야지… 원본 끝점이랑 비교해 봐. 각도도 1시 40분으로 올려 볼래?', '10차 S 꼬리 1시 40분 · 폭의 절반'),
                                                      ('10차', 'i도 원본은 점과 선이 보이는데 너는 선만 보이지? 넌 내 피드백으로 전체에 적용할 방법을 찾아야 해', '11차 모든 글자를 점검표로 다시'),
                                                      ('11차', '오른쪽 O에는 노란 페인트가 묻은 느낌 … 번개 … 바코드 유무, 빨간색의 사용 빈도', '12차 장식은 붓 자국 · 빨강 13곳 · 바코드'),
                                                      ('12차', '남자 손목이 잘린 것처럼 보여. 번개 구간만 잘라 왔는데, 파랑 / 파랑이 아닌 색의 비율을 볼래?', '13차 손을 제목 위로 · 번개 칸 파랑 31 : 69')])}
for n, (eb, h, rows) in CH.items():
    sec(f'm{n}', head(eb, h) + '<div style="display:flex;flex-direction:column;gap:24px;flex:1;justify-content:center">' + ''.join(
        f'<div style="display:flex;gap:22px;align-items:center"><div style="flex:none;width:110px;text-align:center"><p style="font-family:Jua,sans-serif;font-size:36px;margin:0;color:#7c2ee0">{E(v)}</p></div>'
        f'<div class="card" style="flex:1;padding:22px 30px;border-radius:26px"><p style="font-size:31px;line-height:1.45">“{E(q)}”</p></div>'
        f'<div class="pill" style="flex:none;width:520px;padding:16px 24px;background:rgba(148,56,240,.14)"><p class="body" style="margin:0;font-size:29px">→ {E(nx)}</p></div></div>' for v, q, nx in rows) + '</div>',
        notes='시안 그림은 중간정산 PDF 원본 쪽에 있습니다(글이 잘 읽히도록 이 장은 말만).')
sec('m19', head('핀1 · 대표님이 잘라 보낸 곳 (11~13차)', '같은 자리를 잘라, 숫자로 잰다') + img('c19', 1700, 334, '잘라 보낸 일곱 곳', fit='contain', extra='box-shadow:none;border-radius:0') +
    '<div style="display:flex;gap:26px;margin-top:34px">' + ''.join(f'<div class="card" style="flex:1;padding:28px 34px"><p class="n" style="font-size:{86 if len(a) < 8 else 72}px">{E(a)}</p><p class="nl" style="font-size:28px">{E(b)}</p></div>' for a, b in [('31 : 69', '원본 번개 칸 파랑 : 나머지 (우리 첫 시도 75 : 25)'), ('13곳', '원본 빨강 — 작게 여러 곳'), ('붓 자국', '노란 선 · 밑줄 · X · 번개 모두')]) + '</div>')
sec('m20', head('핀1 · 따라 그리기', '1차 → 원본 ← 13차') + '<div class="two" style="align-items:flex-start;gap:50px">' + img('c20', 1180, 742, '1차 원본 13차', fit='contain', extra='box-shadow:none;border-radius:0') +
    '<div class="col">' + quote('그래도 지금까지의 아웃풋 중에 젤 맘에 든다아!!! ㅎㅎ', '대표님') + '<div class="card" style="margin-top:28px"><h3>1차 → 13차</h3><p style="font-size:29px">고개 숙인 인물 · 글꼴 제목<br>→ 올려다본 인물 · 붓 제목 · 던진 파랑</p></div></div></div>')
LEFT = [('① 1~3차 · 원본을 어떻게 읽었나', '“원본을 네 방식대로 베껴 볼래? 어떻게 인식하는지 궁금해” → 제목 크기·자리, 마른 붓, 색의 역할, 층이 섞이는 방식을 잘못 보고 있었다'),
        ('② 5~11차 · 한 글자 → 모든 글자', '“하나하나 말하지만 전체에 적용할 방법을 찾아야 해” → 모든 글자를 점검표 8가지로 다시 (원본 글자 폭: S 0.83 · N 0.72 · A 0.56 · L 0.44)')]
BUB = [('u', '대표님', '오른쪽이 원본, 왼쪽이 너야. O라는 글자에 노란 페인트가 묻은 느낌 … 번개 … 바코드 유무, 빨간색의 사용 빈도 … 아까 글자를 맵핑하는 기능을 스킬셋으로 만들 수 있겠어? 앞으로 무수히 많은 자료들을 지금처럼 학습해야 해'),
       ('c', 'Claude · 요지', '같은 자리를 코드로 재 보니 번개 칸 원본은 파랑 31 : 나머지 69, 우리는 75 : 25. 장식은 깨끗한 도형이 아니라 붓 자국이고, 빨강은 작게 13곳에 흩어져 있습니다'),
       ('u', '대표님', '그래도 지금까지의 아웃풋 중에 젤 맘에 든다!!! 지금까지의 과정을 다음에도 반복하지 않도록 스킬셋으로 저장할 수 있겠어?'),
       ('c', 'Claude · 요지', 'pin-study 스킬로 묶었습니다: 핀 한 장 학습 순서 + 받은 피드백 규칙 + 글자 점검표 + 도구 명령')]
sec('m16', head('핀1 · 주고받은 프롬프트 ①②③ (12/14–15)', '③ 11~13차 — 숫자로 재고, 스킬로 남기기') +
    '<div class="two" style="align-items:flex-start;gap:40px"><div style="flex:none;width:470px;display:flex;flex-direction:column;gap:20px">' +
    ''.join(f'<div class="card" style="padding:24px 28px"><h3 style="font-size:30px">{E(a)}</h3><p style="font-size:26px">{E(b)}</p></div>' for a, b in LEFT) +
    '</div><div class="col">' + ''.join(f'<p class="bub {k}"><span class="w">{E(w)}</span>{E(t)}</p>' for k, w, t in BUB) + '</div></div>',
    notes='중간정산 17·18·19쪽을 한 장으로. ③(19쪽)을 크게.')
PL = [('원본 따라 그리기', '원본을 어떻게 보는지 먼저 확인받기', '원본 | 우리 나란히 비교판, 짚은 곳은 같은 자리 2~3배 확대'),
      ('넓게 비교', '색 면적 · 덩어리 수 · 12칸 요소 목록', 'postercmp — 색 계열 면적 %, 빨강 덩어리 13곳, 자른 칸만 재기(--box) → 31 : 69'),
      ('글자 맵핑', '원본 글자를 재서 옮기기', 'mappedtitle.py — 글자 영역 → 씨앗점으로 글자마다 나누기 → 곡선·직선 → 꺾인 각도(Z 27–32°) → 겹침 순서대로 칠하기'),
      ('피드백 → 전체', '한 곳 지적을 모든 글자 · 칸에', 'matchTemplate으로 캡처 위치 찾기 · 글자 점검표 8가지 · 남의 조각은 주인에게(give)'),
      ('규칙 기록', '같은 지적을 두 번 받지 않게', 'feedback-rules.md · pins.md · tools.md'),
      ('새 디자인', '규칙으로 5~10장', 'brushtitle.py 획 + 점검표 · QA check.mjs')]
sec('pinlogic', head('PinStudy 로직 · 코딩 해석', '말을 숫자로, 숫자를 코드로') +
    '<table class="t tt"><tr><th></th><th>하는 일</th><th>코드로는</th></tr>' + ''.join(f'<tr><td class="k"><span class="dot" style="display:inline-flex;width:46px;height:46px;font-size:25px;margin-right:12px;vertical-align:middle">{k + 1}</span>{E(a)}</td><td>{E(b)}</td><td class="hi">{E(c)}</td></tr>' for k, (a, b, c) in enumerate(PL)) + '</table>' +
    '<div style="display:flex;gap:18px;margin-top:22px">' + ''.join(f'<div class="pill" style="flex:1;padding:10px 24px"><p class="body" style="margin:0;font-size:27px">“{E(a)}” → <b>{E(b)}</b></p></div>' for a, b in [('꼬리 1시 40분', '각도 값'), ('번개 칸 파랑', '면적 비율 31 : 69'), ('R 윗변이 E에', '조각을 R에 돌려줌')]) + '</div>')

ST6 = [('원본 따라 그리기', '원본을 어떻게 보는지 확인받기'), ('넓게 비교', '색 면적 · 칸 비율을 숫자로'), ('글자 맵핑', '원본 글자를 재서 옮기기'), ('피드백 → 전체', '한 곳 → 모든 글자 · 모든 칸'), ('규칙 기록', '스킬에 쌓기'), ('새 디자인', '5~10장, 구조가 다르게')]
sec('m21', head('그 과정에서 만든 스킬 · pin-study', '핀 한 장을 학습하는 순서를 스킬로') + '<div style="display:flex;gap:18px;flex:1">' + ''.join(f'<div class="card" style="flex:1;padding:30px 26px"><span class="dot">{k + 1}</span><h3 style="margin-top:18px;font-size:38px">{E(a)}</h3><p style="font-size:30px;margin-top:10px">{E(b)}</p></div>' for k, (a, b) in enumerate(ST6)) + '</div>' +
    '<div style="display:flex;gap:24px;margin-top:24px;margin-bottom:10px">' + ''.join(f'<div class="card" style="flex:1"><h3>{E(a)}</h3><p style="font-size:30px">{E(b)}</p></div>' for a, b in [('들어 있는 것', 'SKILL.md(순서) · feedback-rules(받은 피드백 규칙) · letter-checklist(글자 점검표·맵핑) · pins(핀 사례집) · tools(명령)'), ('어디에', 'CanAG 저장소 skills/pin-study에서 쓰고 고치고 → GitHub shingum08/PinStudy에 사본(포트폴리오)')]) + '</div>')
sec('m22', '<div class="two" style="align-items:center;gap:70px;margin-top:auto;margin-bottom:auto">' + img('c22', 560, 838, 'GROUND//ZERO 원본 핀') + '<div class="col"><p class="eyebrow">핀2 · 12/15</p><h1 class="title" style="font-size:96px">GROUND//ZERO</h1>' +
    quote('아까와 비슷한 구도이지만, 다른 색감과 디테일한 운동화 및 캐릭터 의상, 앉아 있는 구도가 잡지 표지 같아서 더욱 간지남. 제목이 캐릭터 뒤에 있는 듯한 원근감이 살아 있음. 갈색 + 주황색 계열이라 통일성이 느껴지면서 종이 질감을 매우 잘 살림', '대표님') + '</div></div>')
sec('m23', head('핀2 · 주고받은 말 ①', '왕관 · 글자 굵기 · 지그재그 · 명도') + img('c23', 1700, 175, '왕관과 글자', fit='contain', extra='box-shadow:none;border-radius:0') +
    '<div class="two" style="align-items:flex-start;gap:40px;margin-top:28px"><div class="col card"><h3>대표님</h3><p style="font-size:29px;line-height:1.55">왕관 디테일이 너무 떨어지는 점 / 그라운드 제로 글자의 굵기가 너무 얇고 입체감이 떨어지는 점 … 제로 밑 지그재그가 일자로 표현됨 / 의상의 구김 그림자로 검정색이 많이 쓰여 명도를 통한 디자인처럼 보인다 / 배경은 원본이 훨씬 사실적인데, 그림을 그린 것 같은 효과</p></div>' +
    '<div style="flex:none;width:330px">' + img('c23p', 330, 419, '인물 · 운동화 · 옷의 명도', extra='box-shadow:none') + '<p class="cap">인물 · 운동화 · 옷의 명도</p></div></div>')
sec('m24', head('핀2 · 주고받은 말 ②', 'G와 Z의 디테일, 끼여 있는 글자들') + img('c24', 1700, 310, '원본 네 곳', fit='contain', extra='box-shadow:none;border-radius:0') +
    '<div class="card" style="margin-top:30px"><h3>대표님</h3><p style="font-size:30px;line-height:1.6">이번 작업의 관건은 G와 Z의 디테일을 얼만큼 재현하느냐 — G 뒤에 R이 살짝 끼여 있고, O는 R과 U 사이에 낑겨 비좁아 보이는 느낌, Z가 E에 살짝 걸쳐 E의 일부를 가리는 점 … ZERO 아래 지그재그가 원본은 “휘리릭” 스쳐 간 느낌이라면 우리 버전은 꾸욱! 눌러서 굵게 그린 느낌이지?</p></div>', notes='네 그림 모두 원본(GROUND//ZERO 핀)에서 자른 것.')
sec('m25', head('핀2 · 전환점', '“맵핑을 해”') + '<div class="two" style="align-items:flex-start;gap:44px"><div class="col card"><h3>대표님</h3><p style="font-size:30px;line-height:1.6">동일한 사이즈만큼 잘라 왔어. 지금 폰트가 훨씬 퇴보했어. 크기도 작아지고 굵기도 얇아지고 심지어 삐뚤빼뚤해졌어. 원본은 … 정확한 곡선과 직선으로 이루어져 있고, 필요한 구간은 날카로운 각(약 25~30도)으로 꺾여 있어. G와 Z의 내부 각이야.</p></div>' +
    '<div style="flex:none;width:860px">' + img('c25z', 778, 340, '원본 Z · 손으로 다시 그린 Z', fit='contain', extra='box-shadow:none;border-radius:0') + img('c25g', 860, 328, '3차 제목', extra='margin-top:16px') + '<p class="cap">3차 손으로 다시 그린 제목 — “퇴보”</p></div></div>')
sec('m26', head('핀2 · 원본 한 장을 읽는 법 = 맵핑', '왜 GROUND//ZERO 처음부터 맵핑하지 않았나') +
    '<div class="two" style="align-items:flex-start;gap:44px"><div style="flex:none;width:900px">' + img('c26', 900, 291, '맵핑 다섯 단계', fit='contain', extra='box-shadow:none;border-radius:0') +
    '<div style="display:flex;gap:16px;margin-top:22px">' + ''.join(f'<div class="pill" style="flex:1;padding:10px 20px;justify-content:center"><p class="body" style="margin:0;font-size:26px">{E(x)}</p></div>' for x in ['1~3차 손으로 → “퇴보”', '4차 mappedtitle.py', '11차 88점']) + '</div></div>' +
    '<div class="col"><div class="card"><h3>답</h3>' + ''.join(f'<p class="body" style="font-size:28px;margin:0 0 12px">· {E(x)}</p>' for x in [
        '맵핑은 핀1 끝에 스킬 순서(③ 글자 맵핑)로 적어만 두었고, 붓 그래피티 글자를 재는 도구는 아직 없었다',
        '그래서 핀2 1~3차는 “구조 먼저(인물·배경·색)”를 따랐고, 제목은 핀1처럼 획을 손으로 정의 → 작아지고 얇아지고 삐뚤빼뚤',
        '“맵핑을 해” 뒤 4차에 mappedtitle.py를 만들어 원본 글자를 재서 옮김']) +
    '<p class="body" style="font-size:28px;margin:6px 0 0"><b>배운 것</b> 적어 둔 단계는 다음 핀 전에 도구로 만든다 → CLAUDE.md “적어 두고 그냥 진행 금지” · “도구부터 고른다”</p></div></div></div>')

sec('m27', head('핀2 · 주고받은 말 ③ — 디테일', '명암 · 반듯한 획 · 그림자 · 공간') + img('c27', 1700, 260, '디테일 네 곳', fit='contain', extra='box-shadow:none;border-radius:0') +
    '<div class="cards" style="margin-top:28px;gap:22px;flex:1;margin-bottom:10px">' + ''.join(f'<div class="card" style="padding:30px 36px;display:flex;align-items:center"><p style="font-size:32px;line-height:1.5">“{E(q)}”</p></div>' for q in ['원본 글자는 빛에 비친 명암이 들어가 반짝이는 금속 질감인데, 우리 글씨는 명암 없이 흙바위 같은 질감', '원본은 지붕이 뚫려 있지만 계단을 중심으로 건물 사이에 앉아 있는데, 너는 오른쪽만 시멘트벽인 허공에 떠 있어', '원본은 흰 글씨에 붉은 페인트가 묻은 설정 — 글씨는 반듯하고 끝 마감만 삐뚤빼뚤한데, 우리는 글씨 자체가 삐뚤빼뚤해', '원본엔 글자에도 그림자가 져 있어']) + '</div>')
sec('m28', head('핀2 · 주고받은 말 ④ — 확인 없이 고치면', '지우지 말고 주인에게 돌려준다') + img('c28', 1700, 257, '확인 없이 고친 곳', fit='contain', extra='box-shadow:none;border-radius:0') +
    '<div style="display:flex;gap:18px;margin-top:28px;flex:1">' + ''.join(f'<div class="card" style="flex:1;padding:30px 28px"><p style="font-size:32px;line-height:1.5">“{E(q)}”</p></div>' for q in ['R 위에 이상한 걸 뒤집어쓰고 있어', 'E의 끝선 오류가 R을 여전히 침범하고 있어', '이거 지워야 해', 'R이 쓰고 있는 뚜껑을 지워 달랬는데 왜 E가 고장 난 거지…?']) + '</div>' +
    '<div class="pill" style="margin-top:26px;margin-bottom:10px;padding:20px 32px;background:rgba(148,56,240,.16)"><p class="body" style="margin:0;font-size:31px"><b>원인</b> R의 윗변이 E 조각에 잘못 들어가 있었다 → 지우지 말고 주인에게 돌려준다 · 고쳤다고 말하기 전에 숫자로 확인</p></div>')
sec('m29', head('핀2 · 따라 그리기', '1차 → 원본 ← 11차') + '<div class="two" style="align-items:flex-start;gap:50px">' + img('c29', 1180, 742, '1차 원본 11차', fit='contain', extra='box-shadow:none;border-radius:0') +
    '<div class="col"><p class="n" style="font-size:150px">88점</p>' + quote('지금 정도면 100점 만점에 88점 정도!! ㅎㅎ', '대표님') + '<div class="card" style="margin-top:26px"><p style="font-size:29px">4차에 맵핑으로 바꾼 뒤 빠르게 올라감</p></div></div></div>')
sec('d16d', head('손으로 그린 제목 · ComfyUI + FLUX', '그림 AI는 칠을 잘하고, 수준은 밑그림이 정한다') +
    '<div class="two"><div class="col" style="gap:20px;flex:none;width:860px">' + img('paint-verygood', 860, 320, 'VERY GOOD FLUX 덧칠') + img('paint-knockout', 860, 320, 'KNOCK OUT FLUX 덧칠') + '</div><div class="col">' +
    '<p class="body">원본에 없는 단어(VERY GOOD · KNOCK OUT · RIDE ON)로 검증</p><p class="body">① FLUX가 글자 모양만 → 철자 맞음 4/6 · 3/6 · 4/6</p><p class="body">② 핀2에서 잰 규칙으로 밑그림(기울기 · 띠 · 밑줄 막대)</p><p class="body">③ FLUX 덧칠(denoise 0.7)</p>' +
    quote('VERY GOOD은 오히려 1차가 나아 보인다', '대표님') + '<p class="body" style="margin-top:18px"><b>배운 것</b> 덩어리(크기·굵기)가 먼저, 기울기·띠는 덩어리를 해치지 않는 만큼만</p></div></div>')
SM = [('1', '레퍼런스를 많이 던지는 것이 핵심이 아니었다', '121장 + 핀 306개, 시안 1,981장', False), ('2', '일부는 바로 먹혔지만 대부분은 효과가 없었다', '좋음 비율 77% → 40%', False), ('3', '레퍼런스를 해석하는 단계가 코드에서 빠졌다', '숫자만 세고, 왜 좋은지는 못 옮김', False),
      ('4', '“자세히 읽은 한 장이 수백 장보다 정확하다” — 이것도 실패했다', '핀 2장에 사흘(12/14–16), 따라 그리기 13차 · 11차(88점) → 템플릿 창고에 들어간 것 0개', True)]
sec('sum', head('정리 (12/16에 다시 씀)', '네 가지') + '<div style="display:flex;flex-direction:column;gap:16px">' +
    ''.join(f'<div class="pill" style="border-radius:32px;padding:18px 30px;{"background:rgba(148,56,240,.16);border-color:#c7a6f7" if f else ""}"><span class="dot">{n}</span><div><p style="font-family:Jua,sans-serif;font-size:{38 if f else 34}px;margin:0;line-height:1.25;{"color:#6d28d9" if f else ""}">{E(a)}</p><p class="body" style="margin:4px 0 0;font-size:28px">{E(b)}</p></div></div>' for n, a, b, f in SM) + '</div>' +
    quote('핀 이틀 동안 얻은 게 거의 없다. 글자를 디자인처럼 못 쓰는 것 아니냐', '대표님 12/16') + '<p class="body" style="margin-top:14px"><b>원인</b> 목표가 “원본을 정확히 따라 그리기”였다 — 읽은 것을 새 내용에 옮기는 단계가 없었다</p>')
FX = [('목표', '원본을 픽셀까지 따라 그리기', '어떤 내용에도 옮길 규칙 뽑기 — 구조 · 제목 처리 · 색·질감·사진'),
      ('결과물', '따라 그린 그림', '템플릿 재료 = 코드 함수 하나'),
      ('검증', '원본과 점수 비교 (88점)', '원본에 없는 새 내용 3개로 그날 바로 · 한·영'),
      ('글자', '원본 윤곽을 재서 맵핑', '글자 조립 기법은 코드로 · 그림 AI는 재료·칠·질감만'),
      ('막혔을 때', '수치만 더 맞춤', '두 번 탈락하면 방식을 바꿈 · 도구부터 고름'),
      ('단위', '핀 한 장 × 13차', '핀 20장 묶음 × 30분 안팎')]
sec('fix', head('그래서 스킬셋을 이렇게 고쳤다', '고치기 전 → 고친 뒤') + '<table class="t"><tr><th></th><th>고치기 전</th><th>고친 뒤</th></tr>' + ''.join(f'<tr><td class="k">{E(a)}</td><td style="color:#4b3f66">{E(b)}</td><td class="hi">{E(c)}</td></tr>' for a, b, c in FX) + '</table>' +
    '<p class="body" style="margin-top:16px;font-size:29px">pin-study 첫 줄: “목표는 픽셀 재현이 아니라 <b>읽고 응용</b>하는 것” · 12/17 더한 것: 겹친다고 넘기지 않기, 다시 보낸 핀은 놓친 특징 찾기, 브랜드는 가상으로</p>')
RL = [('겹침부터', '지난 핀 · 창고와 비교 — 같은 구조면 어느 템플릿과 겹치는지 표시'), ('세 가지만 읽기', '구조(배치 비율) · 제목 처리 · 색·질감·사진'), ('큰 차이부터 말로', '움직임 · 덩어리 · 테두리 겹 · 장식 출처 · 구도'),
      ('나누기', '코드로 되는 것 / GPU 재료가 필요한 것 / 버릴 것'), ('기법 = 함수 하나', '원본에 없는 새 주제로 바로, 한·영 두 벌'), ('모음판으로 검토', '약한 장 고치기 → 피드백은 같은 눈으로 전체 다시')]
sec('logic', head('정리 · 수많은 레퍼런스를 정확하게 읽는 로직', '한 장을 오래 보는 대신, 같은 질문을 모든 장에') +
    '<div class="two" style="align-items:flex-start;gap:50px"><div class="col" style="gap:12px">' + ''.join(f'<div class="pill"><span class="dot">{k + 1}</span><p style="font-family:Jua,sans-serif;font-size:32px;margin:0;width:260px;flex:none">{E(a)}</p><p class="body" style="margin:0;font-size:28px">{E(b)}</p></div>' for k, (a, b) in enumerate(RL)) + '</div>' +
    '<div style="flex:none;width:400px;display:flex;flex-direction:column;gap:20px">' + ''.join(f'<div class="card" style="padding:22px 30px"><p class="n" style="font-size:72px">{a}</p><p class="nl">{E(b)}</p></div>' for a, b in [('178', '핀 9묶음 (12/17 오후)'), ('81', '새 템플릿 T104~T184'), ('30분', '한 묶음 안팎')]) + '</div></div>')

# ===== 2부 · 12/16 밤 =====
divider('p2', '2부 · 12/16 밤', '글자를<br>디자인처럼', '“핀 이틀 동안 얻은 게 거의 없다, 글자를 디자인처럼 못 쓰는 것 아니냐” — 대표님. 여기서 방향이 바뀌었습니다.')
D16 = [('o5', 't1a-skate', 'T1 모듈 블록 + 필기체 리본', ''), ('o8', 't2a-books', 'T2 입체로 쌓은 세리프', ''), ('o6', 't3a-piano', 'T3 잘린 거대 세리프 + 정보 격자', '★ 첫 템플릿'),
       ('o4', 't4a-soda', 'T4 사물을 채운 글자', ''), ('o7', 't5a-bakery', 'T5 줄마다 꽉 맞춘 빈티지', '')]
sec('d16a', head('12/16 밤 · 첫 시험', '따라 그리기 대신, 글자를 “조립”하는 기법 5가지') + pairs(D16, 205, 273, 3, gap=56), notes='원본 글·그림은 쓰지 않고 구성 원리만.')
sec('d16b', head('T4 · 사물이 된 글자', '그릇을 그리지 않고, 글자가 곧 사물이 되게') +
    '<div class="two" style="align-items:flex-start"><div style="flex:none;width:1120px">' + gallery([('o4', '원본', '찻잔 핀'), ('t4a-soda', '1판', '잔 안에 채움'), ('t4v2-can', '2판', '곡면에 감싸기'), ('t4v3-mug', '3판', '획이 손잡이'), ('t4v3-balloon', '3판', '획이 바구니 줄')], maxh=420, total=1120, gap=18) + '</div><div class="col">' +
    quote('찻잔 원본은 잔을 따로 그리지 않았다. 을의 ㅡ가 잔과 이어져 손잡이가 되고, 글자가 잔 모양을 띤다', '대표님') + quote('비슷하다~ 풍선도 너무 좋아', '대표님') + '</div></div>')
sec('d16c', head('T6 · 거친 인쇄 콜라주', '피드백 네 번에 템플릿이 되다') +
    '<div class="two" style="align-items:flex-start"><div style="flex:none;width:900px">' + gallery([('o10', '원본', ''), ('t6-records', '08 RECORD STORES', ''), ('t6-market', '서울 야시장', '')], maxh=560, total=900, gap=18) + '</div><div class="col">' +
    ''.join(f'<div class="tl"><p class="tlt">{a}</p><p class="tlb">{E(b)}</p></div>' for a, b in [('23:29', '글자 줄이 왼쪽→오른쪽으로 살짝 올라간다 (2.5°)'), ('23:36', '입체감은 띠·그림자가 아니라 글자 자체의 명암 — 몇 글자만 옆면을 보여 줘도 두꺼운 입체'), ('23:52', '강조 낱말은 형광 — 위아래 검정 글자와 대비'), ('23:55', '“오 매우 좋다” → T6 템플릿 등록')]) + '</div></div>')
sec('d16e', head('그날 밤 · 참고 시안 더', '두 장은 바로, 사진이 필요한 두 장은 다음 날로') + pairs([('o15', 't7-loud', 'T7 글자마다 색 + 찢은 종이 띠', ''), ('o16', 't8-seeyou', 'T8 잘린 거대 글자 + 색 뒤집기 + 줄무늬 구', '')], 300, 400, 2, gap=90))
CR = [('핵심 순환', '창고를 늘리기 위해 학습하고, 학습한 자료로 창고를 늘린다. 공부한 날 원본에 없는 새 내용 3개로 검증'), ('적어 두고 그냥 진행 금지', 'CHANGELOG의 “한계 → 다음 도구”와 tools·scripts를 먼저 확인'), ('도구부터 고른다', '새 재료가 필요하면 가장 잘 만드는 도구·모델을 먼저 따지고 한 줄로 알린 뒤 시작'), ('두 번 탈락하면 방식을 바꾼다', '수치만 더 맞추지 않는다')]
sec('d16f', head('12/16에 생긴 규칙', 'CLAUDE.md에 들어간 네 가지') + '<div class="cards" style="flex:1;margin-bottom:10px">' + ''.join(f'<div class="card" style="padding:40px 44px"><h3 style="font-size:42px"><span class="dot" style="display:inline-flex;width:48px;height:48px;font-size:25px;margin-right:14px;vertical-align:middle">{k + 1}</span>{E(a)}</h3><p style="font-size:31px">{E(b)}</p></div>' for k, (a, b) in enumerate(CR)) + '</div>')

# ===== 3부 · 12/17 =====
divider('p3', '3부 · 12/17', '무엇을<br>했나', '템플릿 222개 — GPU를 쓴 곳과 안 쓴 곳, 쓴 도구, 원본과 우리 것을 나란히')
def colbox(t, n, items, why, grad):
    return (f'<div class="card" style="flex:1;padding:34px 38px"><span class="tag {grad}" style="font-size:25px">{E(t)}</span><p class="n" style="font-size:80px;margin:10px 0 14px">{n}</p>' +
            ''.join(f'<p class="body" style="font-size:29px;margin:0 0 8px">· {E(x)}</p>' for x in items) + f'<p class="body" style="font-size:28px;margin-top:16px;color:#3b2d55"><b>왜</b> {E(why)}</p></div>')
sec('gpu2', head('GPU를 쓴 곳과 안 쓴 곳', '글자는 코드로, 사진만 GPU로') + '<div style="display:flex;gap:36px">' +
    colbox('GPU 없이 · 코드만', '148개', ['글자 조립: 겹침·잘림·조각·반복', '입체·재질: 소실점 압출·빛 소용돌이·점토·천', '글꼴 견본·짝, 메뉴·티켓·명함·달력', '도형·패턴·앱 카드·SNS 피드 세트'], '철자·한글·자간이 그대로 나오고, 색·문구는 값 하나로 바뀐다. 사용량 0', 'o') +
    colbox('GPU 사진 재료 + 코드', '74개', ['익명 인물: 점프·덩크·거리·모델', '사물: 컵·병·카세트·티셔츠·로봇', '장면·질감: 산·눈밭·사막·비단·고무', '팝아트 입·판화 눈·빛 양 같은 그림 재료'], '사진은 코드로 못 그리고, 무료 사진은 구도·상표·실존 인물이 안 맞는다. 글자는 그래도 코드(FLUX 철자 9장 중 3장, 한글은 못 씀)', 'u') + '</div>')
TL = [('ComfyUI 포터블', '학교 PC GPU에서 그림 AI를 돌리는 판 · 12/17은 기본 노드 7개로 주문'), ('FLUX.1 schnell (fp8)', '사진 재료 165장 · 4단계로 장당 6~18초 · 12/16 손글씨 덧칠에도'), ('SDXL + ControlNet · IP-Adapter', '12/14–15 글자 안내·구도·스타일 참고 (SAM2, LaMa 글자 지우기도 설치)'),
      ('앱 안 브라우저 + PC 폴더 연결', '터미널 입력이 막혀 브라우저로 ComfyUI에 주문 · 결과 폴더는 읽기 전용'), ('Python · PIL · NumPy · OpenCV', '오려 내기(GrabCut) · 원 찾기 · 원근 변환 · 높이 지도로 입체 · 글꼴은 OFL'), ('Claude 스킬 · 아티팩트', 'pin-study 스킬 · 시안 창고 · 저장소 한눈에 · 발표 자료 · 확인과 PDF는 Playwright')]
sec('tools', head('쓴 도구 · 플러그인', '그림 AI는 재료만, 조립은 코드') + '<div class="cards c3" style="flex:1;margin-bottom:10px">' + ''.join(f'<div class="card" style="padding:36px 38px"><h3 style="font-size:40px">{E(a)}</h3><p style="font-size:29px">{E(b)}</p></div>' for a, b in TL) + '</div>')
PR = json.load(open('/home/claude/deck/pairs.json'))
CC = [(f'o-{i}', n, t, '') for i, n, t, s in PR['code']]
sec('cc', head('원본 → 우리 · GPU 없이 (8쌍)', '원본의 글·그림·브랜드는 쓰지 않고 구성만 — 새 문구, 코드로') + pairs(CC, 180, 240, 4, gap=40), notes='12/18: 세 장(45~47쪽)을 한 장으로.')
sec('d3', head('코드로 만든 입체감', '다른 도구 없이 원리를 코드로') + gallery([('t112-vanish-en', '소실점 압출', '소실점으로 줄여 가며 뒤에서부터'), ('t113-ribbon-en', '접힌 리본', '접힌 면마다 밝기 뒤집기'), ('t114-vortex-en', '빛 소용돌이', '깊이로 옆면 색'), ('t115-twist-en', '꼬인 띠', 'cos(비틀림)만큼 높이'), ('t140-cube-text-en', '정육면체 면', '세 면에 원근 변환'), ('t142-clay-en', '점토', '높이 지도 + 빛')], maxh=420))
sec('pm2', head('T39~T103 · 100개 채우기', '스위스·바우하우스·리소·티켓·메뉴판·성분표까지 65개') + img('b100', 1700, 800, 'T39~T103 65개 모음', fit='contain', extra='box-shadow:none'))
for k in range(0, len(PR['gpu']), 3):
    sec(f'cg{k // 3 + 1}', head(f'원본 → 우리 · GPU 사진 재료 ({k // 3 + 1}/4)', '사진 부분만 FLUX 재료, 글자·배치·색은 코드') + pairs([(f'o-{i}', n, t, s) for i, n, t, s in PR['gpu'][k:k + 3]], 253, 337, 3, gap=56))
sec('gq', head('GPU 재료 100장', '받은 재료도 검사한다 — 그대로 쓰지 않는 그림이 있다') + '<div class="two" style="align-items:flex-start"><div style="flex:none">' + img('gpu-mat', 960, 690, 'GPU 재료 모음판', fit='contain', extra='box-shadow:none') + '</div><div class="col">' +
    '<div style="display:flex;gap:40px;margin-bottom:18px"><div><p class="n">100</p><p class="nl">재료 (시드 2~3)</p></div><div><p class="n" style="font-size:72px">11~18초</p><p class="nl">장당</p></div></div>' +
    ''.join(f'<div class="pill" style="margin-bottom:12px;padding:12px 24px"><p class="body" style="margin:0;font-size:28px"><b>{E(a)}</b> {E(b)}</p></div>' for a, b in [('상표 같은 글자', '매니큐어 병 → 그 장은 뺌'), ('가짜 간판 글자', '아케이드 → 글자 없는 판으로 다시'), ('너무 센 그림', '실사 괴물 입 → 팝아트 입도'), ('모음판', '어느 핀의 재료인지 이름 옆에')]) + '</div></div>')
sec('g205', head('T205 NEVER STOP · 한 장을 끝까지', '원본 → 무서운 재료 → 순화 → 원본 구성 → 실사판도') + gallery([('o-225', '원본', 'NEVER STOP 핀'), ('mouth-raw', '처음 재료', '실사 괴물 입'), ('mouth-pop', '다시 뽑은 재료', '팝아트 입'), ('t205-acid-star-en', 'T205', '첫 판'), ('t205-acid-star-en-b', '-b', '원본 구성처럼'), ('t205-acid-star-en-c', '-c', '실사 입을 두 색으로')], maxh=430, gap=20) +
    '<div class="two" style="margin-top:8px;gap:36px">' + quote('그렇게 무서운 디자인은 아니었던 것 같은데', '대표님') + quote('둘 다 괜찮은데? 둘 다 올려도 될 것 같아', '대표님') + '</div>')
sec('brand', head('브랜드가 든 핀', '빼지 않고, 구성만 배우고 이름은 가상 브랜드로') + gallery([('t183-prepaid-card-en', '카드 결제 광고 → 페이로', '도박 주제는 쇼핑으로'), ('t184-font-promo-ko', '글꼴 홍보 → 타입민트', ''), ('t176-wrapped-ribbons-en', '결산 카드 → Craftly', ''), ('t180-sticker-card-ko', '트렌드 카드 → Postly', '')], maxh=520), notes='실존 인물은 얼굴 대신 익명 인물(GPU)이나 실루엣으로.')
FB = [('v1a', 't118-spiral-ko', 'T118 회오리', '“글자도 회오리를 타고” → 글자에 소용돌이 변형'), ('v1b', 't121-arrows-en', 'T121 투어', '“삼각형이 아니라 파형” → 솟고 잦아드는 곡선'), ('v1c', 't123-glass-script-ko', 'T123 눈 오는 날', '“조금 더 크고 반듯하게, 비율은 작게”')]
sec('fb', head('피드백을 받으면', '처음 → 고친 뒤 · 한 곳을 고치고, 같은 눈으로 전체를 다시') + pairs(FB, 245, 327, 3, labels=('처음', '고친 뒤'), gap=60))
sec('pm3', head('레퍼런스 정리', '많이 모은 것을 “틀 대표”만 남기기') + '<div class="two"><div class="col">' +
    ''.join(f'<div class="tl"><p class="tlt">{a}</p><p class="tlb">{E(b)}</p></div>' for a, b in [('Muse', '300종 → 틀 대표 27장 (약 12가지 틀에 색만 바꾼 것)'), ('젠스파크 1차', '77장 → 58장'), ('젠스파크 VOL.2', '300장 → 쓸 만한 134장 → 같은 구조 17장 정리 → 117장')]) +
    '<p class="body" style="color:#4b3f66">두 서비스 이용 조건은 확인 필요</p></div><div>' + img('dupcheck', 820, 560, '같은 구조 정리 모음', fit='contain', extra='box-shadow:none') + '</div></div>')
sec('pm5', head('틀 × 주제 무작위 100장 → 좋음 66장', '같은 틀이라도 주제·색·글꼴이 바뀌면 다른 시안 · 수정필요 16 · 별로 12') + img('remix66', 1130, 812, '좋음 66장 모음', fit='contain', extra='align-self:center;box-shadow:none'))

# ===== 사례 · 포트폴리오 =====
divider('pf', '사례 · 개발자 포트폴리오', '디자인을 빌리는 것과<br>주제에서 출발하는 것', '이장훈(개발자) 포트폴리오 — “AI 티 안 나게” 4가지 × 5장 요청에서 시작')
ROWS = [('r1', '① 꽃 그림', '정원'), ('r2', '② 사진 · 손글씨', '작업 노트'), ('r3', '③ 산 · 풍경', '산책'), ('r4', '④ 물결', '물결')]
sec('pf1', head('처음 20장', '원래 포트폴리오의 그림 방식 4가지를 빌려 × 5장 → “디자인을 차용했다”') + '<div style="display:flex;flex-direction:column;gap:14px">' +
    ''.join(f'<div style="display:flex;align-items:center;gap:26px"><div style="width:250px;flex:none"><span class="tag u" style="font-size:22px">원본 방식</span><p style="font-family:Jua,sans-serif;font-size:32px;margin:4px 0 0">{E(a)}</p><p class="sub">→ {E(b)} 5장</p></div>{img(r, 1290, 196, b, fit="contain", extra="box-shadow:none;border-radius:0")}</div>' for r, a, b in ROWS) + '</div>',
    style='padding:70px 110px', notes='★ = 받은 사람이 고른 것. 원래 포트폴리오 4쪽 그림은 이 폴더에 없어 방식 이름으로 묶었습니다.')
GR = [('g1', '화면 · 도구 은유', 1150), ('g2', '기록 · 데이터', 858), ('g3', '인쇄물 · 공간', 858)]
sec('pf2', head('새로 만든 10장', '원본에서 뽑은 방향으로 · 그림 방식은 버리고 주제에서 출발') +
    '<div class="two" style="align-items:flex-start;gap:36px"><div style="flex:none;width:520px" class="card"><h3>원본에서 뽑은 것</h3>' +
    ''.join(f'<p class="body" style="font-size:27px;margin:0 0 10px"><b>{E(a)}</b> {E(b)}</p>' for a, b in [('사람', '생활에 쓰이는 도구를 만드는 개발자'), ('프로젝트 7개', '온결은행 · 계약 의무 관리 · 케어플로우 · 타임 라일락 · TokSnip · 모루 · Classroom Live'), ('요청', '“AI 티 안 나게”')]) +
    '<h3 style="margin-top:16px">작업할 방향</h3><p class="body" style="font-size:27px;margin:0">개발자가 실제로 만지는 물건 · 화면 · 기록을 은유로, 이름과 프로젝트는 큰 라벨로</p></div>' +
    '<div class="col" style="gap:10px">' + ''.join(f'<div><span class="tag u" style="font-size:22px">{E(t)}</span><br>{img(g, w * 222 // 268, 222, t, fit="contain", extra="box-shadow:none;border-radius:0")}</div>' for g, t, w in GR) + '</div></div>',
    style='padding:70px 110px', notes='★ = 받은 사람이 고른 것(바탕화면, 키캡).')

sec('pf3', head('받은 사람이 고른 5장', '개발자가 실제로 만지는 물건 · 환경을 은유로 쓴 시안이 뽑혔다') + img('cpf3', 1468, 760, '받은 사람이 고른 5장', fit='contain', extra='box-shadow:none;border-radius:0;align-self:center'))

# ===== 4부 · 달라진 방식 =====
divider('p5', '4부 · 달라진 방식', '많이 → 깊게 →<br>빠르고 넓게', '많이 던지기도, 한 장을 깊게도 아닌 — 같은 질문으로 많이 읽고 바로 만들기')
T = [('레퍼런스', '많이 던짐 (121장 + 핀 306개)', '한 장을 13차까지', '20장 묶음에서 기법만 뽑아 바로'), ('검증', '투표 454개', '짚은 곳 확대 비교', '원본에 없는 새 주제로 한·영'), ('글자', '틀 + 색 바꾸기', '붓 획을 손으로 → 맵핑', '코드로 조립 · 그림 AI는 재료만'),
     ('겹침', '눈으로', '—', '지난 핀·창고와 비교 후 겹치는 템플릿 표시'), ('고르기', '좋음·별로 투표', '점수', '좋음 / 수정필요 / 별로 화면')]
loop = [('핀 공부', '구조·제목·색'), ('기법 = 재료', '코드 함수 하나'), ('새 주제로 검증', '원본에 없는 내용'), ('창고 등록', 'register 한 줄'), ('무작위 조합', '틀 × 주제 × 색'), ('고르기', '좋음·수정·별로')]
sec('way', head('무엇이 바뀌었나 · 핵심 순환', '12/10–15 → 12/16 → 12/17') + '<table class="t"><tr><th></th><th>12/10–12/15</th><th>12/16</th><th>12/17</th></tr>' + ''.join(f'<tr><td class="k">{E(a)}</td><td style="color:#4b3f66">{E(b)}</td><td style="color:#4b3f66">{E(c)}</td><td class="hi">{E(d)}</td></tr>' for a, b, c, d in T) + '</table>' +
    '<div class="flow" style="margin-top:22px">' + '<div class="arr">→</div>'.join(f'<div class="fb"><h3>{E(a)}</h3><p>{E(b)}</p></div>' for a, b in loop) + '</div>', notes='12/18: 무엇이 바뀌었나 + 핵심 순환을 한 장으로.')
SK = [('pin-study 스킬', '학습 순서 · 피드백 규칙 · 글자 점검표'), ('kit.py · register.py', '공통 그리기 + 창고 등록 한 줄'), ('remix.py', '틀 × 주제 무작위 조합 · 고른 결과 정리'), ('dupcheck.py', '배치 상자 + 그림 신호로 같은 구조 찾기'), ('고르기 화면 · 저장소 한눈에', '좋음/수정/별로 · 창고를 한 페이지에'), ('GPU 큐', '앱 안 브라우저로 ComfyUI에 한꺼번에')]
RU = ['재료 그림도 검사 — 상표·가짜 글자·센 그림', '다시 보낸 핀은 놓친 특징 찾기', '겹치면 어느 템플릿과 겹치는지 보여 주기', '덩어리가 먼저, 기울기·띠는 그다음', '입체는 글자 자체의 명암으로', '한글은 세게 휘거나 늘리지 않기', '여러 색 무늬 위 글자엔 단색 띠', '브랜드는 가상으로, 얼굴은 익명으로']
sec('skills', head('스킬 · 도구와 규칙', '반복을 줄이려고 만든 것 · 대표님 피드백에서 나온 것') + '<div class="two" style="align-items:flex-start;gap:40px"><div class="cards" style="flex:none;width:900px;gap:18px">' +
    ''.join(f'<div class="card" style="padding:22px 26px"><h3 style="font-size:30px">{E(a)}</h3><p style="font-size:26px">{E(b)}</p></div>' for a, b in SK) + '</div><div class="col" style="gap:10px">' +
    ''.join(f'<div class="pill" style="padding:8px 22px;gap:16px"><span class="dot" style="width:44px;height:44px;font-size:22px">{k + 1}</span><p class="body" style="margin:0;font-size:27px">{E(r)}</p></div>' for k, r in enumerate(RU)) + '</div></div>',
    notes='12/18: 스킬과 도구 + 오늘 생긴 규칙을 한 장으로.')
FM = [('글자 중심 포스터', 111), ('사진이 주인공', 63), ('입체·재질 글자', 24), ('생활 실무물', 21), ('글꼴 견본·짝', 8)]
bars = ''.join(f'<div class="bar" style="margin:0 0 46px"><p class="bl" style="font-size:30px">{E(a)}</p><div class="bt" style="height:56px"><div class="bf" style="height:56px;width:{int(b / 111 * 560)}px"></div></div><p class="bv" style="font-size:40px">{b}</p></div>' for a, b in FM)
sec('gaps', head('창고에서 비어 있는 곳', '12/17 18시 기준 227개를 형식으로 — 모두 3:4 세로') + '<div class="two" style="align-items:center;flex:1"><div style="flex:none;margin-top:30px">' + bars + '</div><div class="col card" style="padding:40px 44px"><h3 style="font-size:42px">거의 없는 것</h3>' +
    ''.join(f'<p class="body" style="font-size:30px;margin:0 0 18px">· {E(x)}</p>' for x in ['정사각 · 가로 비율 (SNS · 배너 · 썸네일)', '여러 장짜리 (카드뉴스 · 발표 자료)', '일러스트 · 아이콘, 차트 · 인포그래픽', '포장 · 굿즈 목업, 로고 · 브랜드 세트']) + '</div></div>')
AH = [('바로', ['판정 대기 106개 정리 (T39~T103 65 + 핀 묶음 41)', '정사각 · 가로 형식 (SNS · 배너 · 썸네일)', '여러 장 형식 — 카드뉴스, 발표 자료 (이 발표가 첫 시험)', '바뀐 pin-study를 PinStudy 저장소에']),
      ('다음', ['뿌리 × 가지 자동 조합 — 틀 × 주제·색·글꼴 짝·사진·크기·언어', '자동 품질 검사 (글자 겹침 · 대비 · 잘림)', '새 핀의 사진 부분은 그날 바로 GPU 큐', '굿즈 · 브랜드 세트, 일러스트 · 아이콘 · 차트', '젠스파크 VOL.2 A 47장 · 이용 조건 확인']),
      ('목표', ['템플릿 1,000개 → 10,000개', 'CanvaAG: 의뢰 글 → 뼈대 × 분위기 카드 → 시안 3장', '디자인 · 발표 자료 같은 운영자 작업에 바로 쓰기'])]
sec('ahead', head('앞으로 채울 것 · 진행 방향', '비어 있는 곳부터, 뿌리를 늘려 가지를 친다') + '<div style="display:flex;gap:28px;flex:1;margin-bottom:10px">' +
    ''.join(f'<div class="card" style="flex:1;padding:36px 36px"><span class="tag u" style="font-size:28px;padding:8px 26px">{E(t)}</span>' + ''.join(f'<p class="body" style="font-size:28px;margin:20px 0 0">· {E(x)}</p>' for x in xs) + '</div>' for t, xs in AH) + '</div>')
LINK = 'https://claude.ai/artifact/A2qgbY4aY1ewbeC8eqHXht'
sec('link', '<div class="two" style="margin-top:auto;margin-bottom:auto;gap:90px"><div class="col">' + head('창고 둘러보기', 'CanAG 저장소 한눈에') +
    f'<div class="pill" style="padding:18px 30px"><p class="lead" style="font-size:34px;word-break:break-all;margin:0"><a href="{LINK}" target="_blank" rel="noopener" style="color:#6d28d9;text-decoration:underline">{LINK}</a></p></div>' +
    '<p class="body" style="margin-top:24px">템플릿 227개를 형식별로 · 무작위 조합 좋음 · 자유 주제 변형 · 분위기 카드 · 뼈대·주제·글꼴 숫자</p><p class="body" style="color:#4b3f66">대표님 계정으로 열립니다. 다른 분께 보여 주려면 공유를 켠 뒤 QR로.</p></div>' +
    f'<a href="{LINK}" target="_blank" rel="noopener" style="flex:none;background:#fff;padding:26px;border-radius:32px;display:block;box-shadow:0 12px 30px rgba(148,56,240,.2)">' + img('qr-inventory', 400, 400, '창고 링크 QR', extra='box-shadow:none;border-radius:0') + '</a></div>')
sec('drafts', head('이 발표의 디자인도 CanvaAG로', '분위기 카드 15장으로 같은 장을 만들어 보고 → J 선택') + img('th', 1700, 645, '발표 디자인 시안 15개', fit='contain', extra='box-shadow:none;border-radius:0'),
    notes='A~E: 브루탈리즘·사이버펑크·클래식·애시드·네온 / F~O: 힙합·브루탈·픽셀·베이퍼웨이브·Y2K·클래식 2·사이버펑크·네온·그래피티. 구조도 서로 다르게.')
sec('end', '<div style="margin-top:auto;margin-bottom:auto"><p class="eyebrow">정리</p><h1 class="title">많이 읽되 같은 질문으로,<br>기법을 뽑고,<br>새 주제로 바로 검증한다</h1><p class="lead" style="margin-top:36px">12/10 시안 1,981장 → 12/17 템플릿 227개 · 모두 한·영</p></div>', 'accent')

order = [i for i, _ in S]
os.makedirs(f'{R}/slides', exist_ok=True)
for f in os.listdir(f'{R}/slides'): os.remove(f'{R}/slides/{f}')
for i, h in S: open(f'{R}/slides/{i}.html', 'w').write(h)
deck = {"v": 5, "createdOnFiles": {"v": 1, "at": "2026-12-17T07:44:19Z"}, "lists": "css", "format": {"v": 1, "shared": ["project/deck.css"]}, "title": "CanAG 발표 12/18", "order": order,
        "sections": {"s1": {"description": "1부 중간정산 12/10–12/15 + 정리 다시 씀", "start": "m01"}, "s2": {"description": "2부 12/16 밤 — 글자를 디자인처럼", "start": "p2"}, "s3": {"description": "3부 12/17 — 무엇을 했나", "start": "p3"},
                     "s5": {"description": "사례 개발자 포트폴리오", "start": "pf"}, "s6": {"description": "4부 달라진 방식 · 앞으로 · 창고 링크 · 디자인 시안", "start": "p5"}},
        "cover": "m01", "faces": {"jua": {"family": "Jua", "href": "https://fonts.googleapis.com/css2?family=Jua&display=swap"}, "gothic-a1": {"family": "Gothic A1", "href": "https://fonts.googleapis.com/css2?family=Gothic+A1:wght@400;700;900&display=swap"},
                                   "syne": {"family": "Syne", "href": "https://fonts.googleapis.com/css2?family=Syne:wght@700;800&display=swap"}}, "designSystems": []}
json.dump(deck, open(f'{R}/deck.json', 'w'), ensure_ascii=False)
print(len(order))
