import json, os, html
from assets import A
R='/home/claude/deck/root/project'; E=html.escape
S=[]  # (id, html)
def sec(id_, body, cls='', notes=''):
    a=f'<aside>{E(notes)}</aside>' if notes else ''
    S.append((id_, f'<section id="{id_}" class="{cls}">\n{body}\n{a}\n</section>'))
def head(eb, h, light=False): return f'<p class="eyebrow">{E(eb)}</p>\n<h2 class="head">{h}</h2>'
def img(name, w, h, alt, fit='cover', extra=''): return f'<img src="{A[name]}" alt="{E(alt)}" style="width:{w}px;height:{h}px;object-fit:{fit};{extra}">'
def gallery(items, maxh=540, gap=24, ratio=4/3, total=1664):
    n=len(items); w=(total-gap*(n-1))/n; h=w*ratio
    if h>maxh: h=maxh; w=h/ratio
    w,h=int(w),int(h)
    out='<div class="gal">'
    for name,cap,sub in items:
        out+=f'<div class="it" style="width:{w}px">{img(name,w,h,cap)}<p class="cap">{E(cap)}</p>'+(f'<p class="sub">{E(sub)}</p>' if sub else '')+'</div>'
    return out+'</div>'
def quote(t, who=''): return f'<p class="quote">“{E(t)}”'+(f'<span class="who"> — {E(who)}</span>' if who else '')+'</p>'

# ---- cover & agenda
sec('cover', f'''<img src="{A['cover']}" alt="CanAG 글자 템플릿 16장 모음" style="position:absolute;left:0;top:0;width:1920px;height:1080px;object-fit:cover;opacity:.55">
<div style="position:absolute;left:0;top:0;width:1920px;height:1080px;background:linear-gradient(90deg,#17140f 0%,#17140f 45%,rgba(23,20,15,.55) 100%)"></div>
<div style="position:absolute;left:128px;top:300px;width:1500px">
<p class="eyebrow">CanAG 발표 · 2026. 12. 18</p>
<h1 class="title">레퍼런스를 읽는 법에서<br>템플릿을 늘리는 법으로</h1>
<p class="lead" style="margin-top:36px">중간정산(12/10–12/15)과 12/16 밤 – 12/17 저녁 작업 기록</p></div>''', 'dark', '중간정산 30쪽은 그대로 쓰고, 그 뒤 이틀 동안 바뀐 방식과 결과를 이어 붙였습니다.')
parts=[('1부','중간정산 12/10–12/15','30쪽 + 정리 다시 씀: “한 장을 깊게”도 실패 → 스킬을 고치고, 많이 정확하게 읽는 법으로'),('2부','12/16 밤 — 글자를 디자인처럼','따라 그리기에서 “글자 조립 기법”으로'),('3부','12/17 — 무엇을 했나','템플릿 222개 · GPU를 쓴 곳과 안 쓴 곳 · 쓴 도구 · 원본과 비교'),('사례','개발자 포트폴리오','디자인을 빌리는 것과 주제에서 출발하는 것'),('4부','달라진 방식 · 스킬 · 다음 단계','규칙, 숫자, 비어 있는 형식, 창고 링크')]
rows=''.join(f'<div class="ag"><p class="agn">{a}</p><div><h3 class="agt">{E(b)}</h3><p class="ags">{E(c)}</p></div></div>' for a,b,c in parts)
sec('agenda', head('순서','오늘 이야기할 것')+f'<div class="agl">{rows}</div>')
# ---- part 1: PDF pages (12쪽 = 빈 자리에 NO SIGNAL, 13쪽 삭제, 손글씨 FLUX는 핀2 뒤로, 정리는 다시 씀)
for i in range(1,30):
    if i==11: continue
    sec(f'm{i:02d}', f'<img src="{A["p-10b" if i==10 else f"p-{i:02d}"]}" alt="중간정산 {i}쪽" style="position:absolute;left:0;top:0;width:1920px;height:1080px;object-fit:cover">', 'bleed')
sec('d16d', head('손으로 그린 제목 · ComfyUI + FLUX','그림 AI는 칠을 잘하고, 수준은 밑그림이 정한다')+
 '<div class="two"><div class="col" style="gap:20px">'+img('paint-verygood',860,330,'VERY GOOD FLUX 덧칠',fit='cover')+img('paint-knockout',860,330,'KNOCK OUT FLUX 덧칠',fit='cover')+'</div><div class="col">'+
 '<p class="body">원본에 없는 단어(VERY GOOD·KNOCK OUT·RIDE ON)로 검증</p>'+
 '<p class="body">① FLUX가 글자 모양만 → 철자 맞음 4/6 · 3/6 · 4/6</p><p class="body">② 핀2에서 잰 규칙으로 밑그림(기울기·띠·밑줄 막대)</p><p class="body">③ FLUX 덧칠(denoise 0.7)</p>'+
 quote('VERY GOOD은 오히려 1차가 나아 보인다','대표님 16:23')+'<p class="body"><b>배운 것</b> 덩어리(크기·굵기)가 먼저, 기울기·띠는 덩어리를 해치지 않는 만큼만</p></div></div>')
SM=[('1','레퍼런스를 많이 던지는 것이 핵심이 아니었다','121장 + 핀 306개, 시안 1,981장',False),('2','일부는 바로 먹혔지만 대부분은 효과가 없었다','좋음 비율 77% → 40%',False),('3','레퍼런스를 해석하는 단계가 코드에서 빠졌다','숫자만 세고, 왜 좋은지는 못 옮김',False),
    ('4','“자세히 읽은 한 장이 수백 장보다 정확하다” — 이것도 실패했다','핀 2장에 사흘(12/14–16), 따라 그리기 13차 · 11차(88점) → 템플릿 창고에 들어간 것 0개',True)]
rows=''.join(f'<div style="display:flex;gap:40px;align-items:flex-start;margin:0 0 34px"><p style="font-size:72px;font-weight:900;color:#ff6a1a;margin:0;line-height:1;width:56px">{n}</p><div><p style="font-size:{40 if f else 36}px;font-weight:900;margin:0;line-height:1.3;{"color:#ff6a1a" if f else ""}">{E(a)}</p><p class="body" style="margin:6px 0 0">{E(b)}</p></div></div>' for n,a,b,f in SM)
sec('sum', head('정리 (12/16에 다시 씀)','')+rows+quote('핀 이틀 동안 얻은 게 거의 없다. 글자를 디자인처럼 못 쓰는 것 아니냐','대표님 12/16')+'<p class="body" style="margin-top:8px"><b>원인</b> 목표가 “원본을 정확히 따라 그리기”였다 — 읽은 것을 <b>새 내용에 옮기는 단계</b>가 없었다</p>', notes='중간정산 30쪽의 4번 “자세히 읽은 한 장이 수백 장보다 정확했다”를 고쳐 씀.')
FX=[('목표','원본을 픽셀까지 따라 그리기 (캔바 80% 재현)','어떤 내용에도 옮길 수 있는 규칙 뽑기 — ① 구조 ② 제목 처리 ③ 색·질감·사진 처리'),
    ('결과물','따라 그린 그림','템플릿 재료 = 코드 함수 하나'),
    ('검증','원본과 점수 비교 (88점)','원본에 없는 새 내용 3개로 그날 바로 · 한·영'),
    ('글자','원본 윤곽을 재서 맵핑','글자 조립 기법은 코드로 · 그림 AI는 재료·칠·질감만'),
    ('막혔을 때','수치만 더 맞춤','두 번 탈락하면 방식을 바꿈 · 도구부터 고르고 한 줄로 알림'),
    ('단위','핀 한 장 × 13차','핀 20장 묶음 × 30분 안팎')]
sec('fix', head('그래서 스킬셋을 이렇게 고쳤다','pin-study 스킬 · CLAUDE.md (12/16–17)')+'<table class="t"><tr><th></th><th>고치기 전</th><th>고친 뒤</th></tr>'+''.join(f'<tr><td class="k">{E(a)}</td><td>{E(b)}</td><td class="hi">{E(c)}</td></tr>' for a,b,c in FX)+'</table>'+
    '<p class="body" style="margin-top:28px">스킬 첫 줄: “목표는 픽셀 재현이 아니라 템플릿을 <b>읽고 응용</b>하는 것” · 12/17 더한 것: 겹친다고 넘기지 않기, 다시 보낸 핀은 놓친 특징 찾기, 브랜드는 가상 브랜드로</p>', 'light')
RL=[('① 겹침부터','지난 핀·창고와 비교 — 같은 구조면 어느 템플릿과 겹치는지 표시'),('② 세 가지만 읽기','구조(배치 비율) · 제목 처리(글자를 어떻게 조립했나) · 색·질감·사진'),('③ 큰 차이부터 말로','움직임 · 덩어리 · 테두리 겹 · 장식이 어디서 나오나 · 구도'),
    ('④ 나누기','코드로 되는 것 / GPU 사진 재료가 필요한 것 / 이 핀에만 있는 것(버림)'),('⑤ 기법 = 함수 하나','원본에 없는 새 주제로 바로, 한·영 두 벌'),('⑥ 모음판으로 검토','약한 장 고치기 → 피드백은 같은 눈으로 전체 다시')]
sec('logic', head('수많은 레퍼런스를 정확하게 읽는 로직','한 장을 오래 보는 대신, 같은 질문을 모든 장에')+'<div class="cards c3">'+''.join(f'<div class="card"><h3>{E(a)}</h3><p>{E(b)}</p></div>' for a,b in RL)+'</div>'+
    '<div class="nums" style="margin-top:44px"><div><p class="n">178장</p><p class="nl" style="color:#5c544a">핀 9묶음 (12/17 오후)</p></div><div><p class="n">81개</p><p class="nl" style="color:#5c544a">새 템플릿 T104~T184</p></div><div><p class="n">30분</p><p class="nl" style="color:#5c544a">한 묶음 안팎</p></div></div>', 'light')

# ---- part 2
def divider(id_, eb, t, sub, notes=''):
    sec(id_, f'<div style="margin-top:auto;margin-bottom:auto"><p class="eyebrow">{E(eb)}</p><h1 class="title">{t}</h1><p class="lead" style="margin-top:32px;max-width:1500px">{E(sub)}</p></div>', 'accent', notes)
divider('p2', '2부 · 12/16 밤', '글자를<br>디자인처럼', '“핀 이틀 동안 얻은 게 거의 없다, 글자를 디자인처럼 못 쓰는 것 아니냐” — 대표님. 여기서 방향이 바뀌었습니다.')
sec('d16a', head('12/16 밤 · 첫 시험','따라 그리기 대신, 글자를 “조립”하는 기법 5가지')+
 '<p class="lead" style="margin-bottom:32px">핀2(붓 그래피티)는 그림이라 코드로 가장 어려운 종류였고, 보여 주신 참고 시안 5장 중 3~4장은 글자를 조립하는 기법이라 코드로 된다고 판단 → 바로 시험</p>'+
 gallery([('t1a-skate','T1 모듈 블록 + 필기체 리본',''),('t2a-books','T2 입체로 쌓은 세리프',''),('t3a-piano','T3 잘린 거대 세리프 + 정보 격자','★ 첫 템플릿 (19:08 “쓸만하다”)'),('t4a-soda','T4 사물을 채운 글자','1판'),('t5a-bakery','T5 줄마다 꽉 맞춘 빈티지','')], maxh=500),
 notes='원본 글·그림은 쓰지 않고 구성 원리만. T3가 첫 템플릿이 됐습니다.')
sec('d16b', head('T4 · 사물이 된 글자','그릇을 그리지 않고, 글자가 곧 사물이 되게')+
 '<div class="two"><div>'+gallery([('t4a-soda','1판','글자를 잔 안에 채움'),('t4v2-can','2판','회전체 곡면에 감싸기'),('t4v3-mug','3판','글자 획이 손잡이가 됨'),('t4v3-balloon','3판','맨 아래 획이 바구니 줄')], maxh=420, total=1100)+'</div><div class="col">'+
 quote('찻잔 원본은 잔을 따로 그리지 않았다. 을의 ㅡ가 잔과 이어져 손잡이가 되고, 글자가 잔 모양을 띤다','대표님 22:47')+quote('비슷하다~ 풍선도 너무 좋아','대표님 23:11')+'</div></div>')
sec('d16c', head('T6 · 거친 인쇄 콜라주','피드백 네 번에 템플릿이 되다')+
 '<div class="two"><div>'+gallery([('t6-records','08 RECORD STORES',''),('t6-market','5 서울 야시장 산책 코스','')], maxh=600, total=900)+'</div><div class="col">'+
 '<div class="tl"><p class="tlt">23:29</p><p class="tlb">글자 줄이 왼쪽→오른쪽으로 살짝 올라간다 (2.5°)</p></div>'+
 '<div class="tl"><p class="tlt">23:36</p><p class="tlb">입체감의 핵심은 띠·그림자가 아니라 글자 자체의 명암 — 몇 글자만 옆면을 보여 줘도 두꺼운 입체로 읽힌다</p></div>'+
 '<div class="tl"><p class="tlt">23:52</p><p class="tlb">강조 낱말은 형광 — 위아래 검정 글자와 대비</p></div>'+
 '<div class="tl"><p class="tlt">23:55</p><p class="tlb">“오 매우 좋다” → T6 템플릿 등록</p></div></div></div>')
sec('d16e', head('그날 밤 · 참고 시안 5장 더','두 장은 바로, 사진이 필요한 두 장은 다음 날로')+
 gallery([('t7-loud','T7 글자마다 색 + 찢은 종이 띠',''),('t8-seeyou','T8 잘린 거대 글자 + 색 뒤집기 + 줄무늬 구',''),('t3a-piano','T3 템플릿',''),('t6-records','T6 템플릿','')], maxh=520))
cards=[('핵심 순환','템플릿 창고를 늘리기 위해 템플릿을 학습하고, 학습한 자료로 템플릿을 늘린다. 공부한 날 원본에 없는 새 내용 3개로 검증'),('적어 두고 그냥 진행 금지','CHANGELOG의 “한계 → 다음 도구”와 tools·scripts를 먼저 확인. 적어 둔 도구가 있으면 그걸 먼저'),('도구부터 고른다','새 재료가 필요하면 가장 잘 만드는 도구·모델을 먼저 따지고 한 줄로 알린 뒤 시작'),('두 번 탈락하면 방식을 바꾼다','수치만 더 맞추지 않는다')]
sec('d16f', head('12/16에 생긴 규칙','CLAUDE.md에 들어간 네 가지')+'<div class="cards">'+''.join(f'<div class="card"><h3>{E(a)}</h3><p>{E(b)}</p></div>' for a,b in cards)+'</div>', 'light')
# ---- part 3: 12/17 — 무엇을 했나 (시간 순서 대신 종합)
divider('p3','3부 · 12/17','무엇을<br>했나','템플릿 222개 — GPU를 쓴 곳과 안 쓴 곳, 쓴 도구, 원본과 우리 것을 나란히')
N3=[('222','12/17에 만든 템플릿'),('148','GPU 없이 코드만'),('74','GPU 사진 재료 사용'),('222','핀(참고 디자인) 학습 · 44 + 178'),('165','GPU 사진 재료 (점심 58 · 저녁 107)'),('66 / 100','무작위 조합 중 좋음')]
sec('what', head('12/17 한눈에','핀 학습 · 100개 채우기 · GPU 재료 · 무작위 조합')+'<div class="grid6">'+''.join(f'<div class="nb"><p class="n">{a}</p><p class="nl">{E(b)}</p></div>' for a,b in N3)+'</div>'+
    '<p class="body" style="margin-top:36px">모든 템플릿은 한·영 두 벌 · 브랜드가 든 핀은 가상 브랜드로 · 템플릿 수는 lettering.json에서, GPU 사용 여부는 템플릿 코드가 사진 재료를 읽는지로 셈</p>')
def colbox(t, n, items, why, accent):
    return f'<div class="card" style="flex:1;border-top-color:{accent}"><p class="eyebrow" style="color:{accent}">{E(t)}</p><p style="font-size:64px;font-weight:900;margin:0 0 16px;color:#1d1a15">{n}</p>'+''.join(f'<p class="body" style="font-size:26px;margin:0 0 8px">· {E(x)}</p>' for x in items)+f'<p class="body" style="font-size:26px;margin-top:18px"><b>왜</b> {E(why)}</p></div>'
sec('gpu2', head('GPU를 쓴 곳과 안 쓴 곳','글자는 코드로, 사진만 GPU로')+'<div style="display:flex;gap:40px">'+
    colbox('GPU 없이 · 코드만','148개',['글자 조립: 겹침·잘림·조각·반복','입체·재질: 소실점 압출·빛 소용돌이·점토·천','글꼴 견본·글꼴 짝, 메뉴·티켓·명함·달력','도형·패턴·앱 카드·SNS 피드 세트'],'철자·한글·자간이 그대로 나오고, 색·문구는 값 하나로 바뀐다. 사용량 0','#1d1a15')+
    colbox('GPU 사진 재료 + 코드','74개',['익명 인물: 점프·덩크·거리·모델','사물: 컵·병·카세트·티셔츠·로봇','장면·질감: 산·눈밭·사막·비단·고무·슬라임','팝아트 입·판화 눈·빛 양 같은 그림 재료'],'사진은 코드로 못 그리고, 무료 사진은 구도·상표·실존 인물이 안 맞는다. FLUX로 “글자·상표·실존 인물 없는” 재료를 핀 구도에 맞춰 뽑고, 글자는 그래도 코드(FLUX 철자 9장 중 3장, 한글은 못 씀)','#ff6a1a')+'</div>', 'light')
TL=[('ComfyUI 포터블','학교 PC GPU에서 그림 AI를 돌리는 판. 12/17은 추가 노드 없이 기본 노드 7개로 주문'),('FLUX.1 schnell (fp8)','사진 재료 165장 · 4단계로 장당 6~18초. 12/16 손글씨 제목 덧칠에도'),('SDXL + ControlNet union · IP-Adapter Plus','12/14–15 글자 안내·구도 붙잡기·스타일 참고 (함께 깐 것: SAM2, LaMa 글자 지우기, Manager)'),
    ('Claude 앱 안 브라우저 + PC 폴더 연결','터미널 입력이 막혀 브라우저로 ComfyUI에 /prompt 주문 · 결과 폴더는 읽기 전용으로 가져옴'),('코드 (Python · PIL · NumPy · OpenCV)','오려 내기(GrabCut) · 원 찾기 · 원근 변환 · 높이 지도로 입체 · 글꼴은 Google Fonts(OFL)'),('Claude 스킬 · 아티팩트','pin-study 스킬 · 시안 창고 · 저장소 한눈에 · 발표 자료 · 화면 확인과 PDF는 Playwright')]
sec('tools', head('쓴 도구 · 플러그인','그림 AI는 재료만, 조립은 코드')+'<div class="cards c3">'+''.join(f'<div class="card"><h3>{E(a)}</h3><p>{E(b)}</p></div>' for a,b in TL)+'</div>', 'light')
PR=json.load(open('/home/claude/deck/pairs.json'))
def pairs(items):
    out='<div style="display:flex;gap:52px;margin-top:auto;margin-bottom:auto">'
    for i,n,t,s in items:
        out+=f'<div style="width:520px"><div style="display:flex;gap:14px;align-items:flex-start">'
        for lab,nm in (('원본',f'o-{i}'),('우리',n)):
            out+=f'<div><p style="font-size:20px;font-weight:700;margin:0 0 6px;color:{"#a89f90" if lab=="원본" else "#ff6a1a"}">{lab}</p>{img(nm,253,337,lab,fit="cover",extra="border-radius:6px")}</div>'
        out+=f'</div><p class="cap">{E(t)}</p><p class="sub">{E(s)}</p></div>'
    return out+'</div>'
for k in range(0,len(PR['code']),3):
    sec(f'cc{k//3+1}', head(f'원본 → 우리 · GPU 없이 ({k//3+1}/3)','원본의 글·그림·브랜드는 쓰지 않고 구성만 — 새 문구, 코드로')+pairs(PR['code'][k:k+3]))
sec('d3', head('코드로 만든 입체감','다른 도구 없이 원리를 코드로')+gallery([('t112-vanish-en','소실점 압출','소실점으로 줄여 가며 뒤에서부터 칠함'),('t113-ribbon-en','접힌 리본','접힌 면마다 밝기 뒤집기'),('t114-vortex-en','빛 소용돌이','깊이·위아래로 옆면 색'),('t115-twist-en','꼬인 띠','cos(비틀림)만큼 높이, 음수면 뒤집기'),('t140-cube-text-en','정육면체 면','세 면에 원근 변환'),('t142-clay-en','점토','높이 지도 + 빛 + 오목한 곳 어둡게')], maxh=420))
sec('pm2', head('T39~T103','스위스·바우하우스·리소·티켓·메뉴판·성분표까지 65개')+img('b100',1640,823,'T39~T103 65개 모음',fit='contain'))
for k in range(0,len(PR['gpu']),3):
    sec(f'cg{k//3+1}', head(f'원본 → 우리 · GPU 사진 재료 ({k//3+1}/4)','사진 부분만 FLUX 재료, 글자·배치·색은 코드')+pairs(PR['gpu'][k:k+3]))
sec('gq', head('GPU 재료 100장','받은 재료도 검사한다 — 그대로 쓰지 않는 그림이 있다')+'<div class="two" style="align-items:flex-start"><div style="flex:none">'+img('gpu-mat',990,712,'GPU 재료 모음판',fit='contain')+'</div><div class="col">'+
 '<div class="nums" style="margin-top:0;gap:48px"><div><p class="n">100</p><p class="nl">재료 (시드 2~3)</p></div><div><p class="n">11~18초</p><p class="nl">장당</p></div></div>'+
 '<p class="body"><b>상표 같은 글자</b> 매니큐어 병 → 그 장은 뺌</p><p class="body"><b>가짜 간판 글자</b> 아케이드 도시 → 글자 없는 판으로 다시 뽑음</p><p class="body"><b>너무 센 그림</b> 실사 괴물 입 → 팝아트 입으로 다시</p><p class="body"><b>모음판</b> 어느 핀의 재료인지 이름 옆에</p>'+
 quote('이건 갑자기 왜 나온 거지..?','대표님')+'</div></div>')
sec('g205', head('T205 NEVER STOP · 한 장을 끝까지','무서운 재료 → 순화 → 원본 구성 → 실사판도')+gallery([('mouth-raw','처음 재료','실사 괴물 입'),('mouth-pop','다시 뽑은 재료','팝아트 입'),('t205-acid-star-en','T205','첫 판'),('t205-acid-star-en-b','-b','꽉 찬 길쭉한 제목 · 연기 · 부푼 별'),('t205-acid-star-en-c','-c','실사 입을 두 색으로')], maxh=470)+
 '<div class="two" style="margin-top:24px;gap:40px">'+quote('그렇게 무서운 디자인은 아니었던 것 같은데','대표님 17:38')+quote('둘 다 괜찮은데? 둘 다 올려도 될 것 같아','대표님 17:45')+'</div>')
sec('brand', head('브랜드가 든 핀','빼지 않고, 구성만 배우고 이름은 가상 브랜드로 (16:35)')+gallery([('t183-prepaid-card-en','카드 결제 광고 → 페이로','도박 주제는 쇼핑으로'),('t184-font-promo-ko','글꼴 홍보 → 타입민트',''),('t176-wrapped-ribbons-en','결산 카드 → 손공방 Craftly',''),('t180-sticker-card-ko','트렌드 카드 → 포스틀리 Postly','')], maxh=500), notes='실존 인물은 얼굴 대신 익명 인물(GPU)이나 실루엣으로.')
sec('fb', head('피드백을 받으면','한 곳을 고치고, 같은 눈으로 전체를 다시')+gallery([('t118-spiral-ko','T118 회오리','“글자도 회오리를 타고” → 글자에 소용돌이 변형'),('t121-arrows-en','T121','“삼각형이 아니라 파형” → 솟고 잦아드는 곡선'),('t123-glass-script-ko','T123 눈 오는 날','“조금 더 크고 반듯하게, 비율은 작게”'),('t137-cloth-ko','T137 한글','세게 휘면 받침이 뭉개짐 → 절반으로')], maxh=470), 'light')
sec('pm3', head('레퍼런스 정리','많이 모은 것을 “틀 대표”만 남기기')+'<div class="two"><div class="col">'+
 '<div class="tl"><p class="tlt">Muse</p><p class="tlb">300종 → 틀 대표 27장 (약 12가지 틀에 색만 바꾼 것)</p></div>'+
 '<div class="tl"><p class="tlt">젠스파크 1차</p><p class="tlb">77장 → 58장</p></div>'+
 '<div class="tl"><p class="tlt">젠스파크 VOL.2</p><p class="tlb">300장 → 쓸 만한 134장 → 원본 창고와 섞어 같은 구조 17장 정리 → 117장</p></div>'+
 '<p class="body">두 서비스 이용 조건은 확인 필요</p></div><div>'+img('dupcheck',820,560,'같은 구조 정리 모음',fit='contain')+'</div></div>')
sec('pm4', head('틀 × 주제 무작위 100장','이미 만든 틀을 고치지 않고 새 주제로 다시 돌리기')+'<div class="two"><div class="col">'+
 '<p class="body">① 틀이 글자를 그리는 순간을 가로챔</p><p class="body">② 크기로 역할 찾기(제목·부제·정보·항목)</p><p class="body">③ 글자 수·숫자 유무가 비슷한 새 문구로 바꿈 — 주제 100가지 한·영</p><p class="body">④ 색상 돌리기, 제목 글꼴 바꾸기</p><p class="body">⑤ 고르기 화면 → 좋음은 창고, 수정필요는 수정 대기, 별로는 삭제</p></div>'+
 '<div class="nums" style="flex-direction:column;gap:24px"><div><p class="n">66</p><p class="nl">좋음 → 시안 창고</p></div><div><p class="n">16</p><p class="nl">수정필요 (주로 “주제와 무관”)</p></div><div><p class="n">12</p><p class="nl">별로 → 삭제</p></div></div></div>', notes='53개 틀 × 100주제. 고르지 않은 6장은 남아 있음.')
sec('pm5', head('무작위 100장 중 좋음 66장','같은 틀이라도 주제·색·글꼴이 바뀌면 다른 시안')+img('remix66',1150,825,'좋음 66장 모음',fit='contain',extra='align-self:center'))

# ---- portfolio case
divider('pf','사례 · 개발자 포트폴리오','디자인을 빌리는 것과<br>주제에서 출발하는 것','이장훈(개발자) 포트폴리오 첫 화면 — “AI 티 안 나게” 4가지 × 5장 요청에서 시작')
for k,(im,alt) in enumerate([('pf02','처음 20장'),('pf03','새로 만든 10장'),('pf01','받은 사람이 고른 5장')]):
    sec(f'pf{k+1}', f'<img src="{A[im]}" alt="{alt}" style="position:absolute;left:0;top:0;width:1920px;height:1080px;object-fit:cover">', 'bleed')
sec('pf4', head('포트폴리오에서 배운 것','시안 요청이 오면 주제(무엇을 · 누구에게)부터')+'<div class="cards">'+''.join(f'<div class="card"><h3>{E(a)}</h3><p>{E(b)}</p></div>' for a,b in [('그림 방식을 바꾼 것','꽃·산·물결·사진을 다듬은 20장 → “디자인을 차용했다”'),('주제에서 출발한 것','생활 도구를 만드는 개발자 + 7개 프로젝트 → 바탕화면·키캡·이정표…'),('뽑힌 공통점','개발자가 실제로 만지는 물건·환경을 은유로, 이름·프로젝트가 큰 라벨로'),('안 뽑힌 것','물결·모아레·주기율표·시계 같은 추상 패턴')])+'</div>', 'light')
# ---- part 5
divider('p5','4부 · 달라진 방식','많이 → 깊게 →<br>빠르고 넓게','중간정산의 결론(“자세히 읽은 한 장”)을 지키면서 속도를 올린 방법')
T=[('레퍼런스','많이 던짐 (121장 + 핀 306개)','한 장을 13차까지','20장 묶음에서 기법만 뽑아 바로'),('검증','투표 454개','대표님이 짚은 곳 확대 비교','원본에 없는 새 주제로 한·영'),('글자','틀 + 색 바꾸기','붓 획을 손으로 → 맵핑','코드로 조립 · 그림 AI는 재료·질감만'),('겹침','눈으로','—','지난 핀·창고와 자동 비교 후 어느 템플릿과 겹치는지 표시'),('고르기','좋음·별로 투표','점수','좋음 / 수정필요 / 별로 화면 → 자동 정리'),('기록','CHANGELOG','pin-study 스킬','스킬 + 규칙 파일 + 등록 도우미')]
sec('way', head('무엇이 바뀌었나','12/10–12/15 → 12/16 → 12/17')+'<table class="t"><tr><th></th><th>12/10–12/15</th><th>12/16</th><th>12/17</th></tr>'+''.join(f'<tr><td class="k">{E(a)}</td><td>{E(b)}</td><td>{E(c)}</td><td class="hi">{E(d)}</td></tr>' for a,b,c,d in T)+'</table>', 'light')
loop=[('핀 공부','구조 · 제목 처리 · 색·질감'),('기법 = 재료','코드 함수 하나'),('새 주제로 검증','원본에 없는 내용 · 한·영'),('창고 등록','register 한 줄'),('무작위 조합','틀 × 주제 × 색 × 글꼴'),('고르기','좋음 · 수정 · 별로')]
sec('loop', head('핵심 순환','창고를 늘리기 위해 학습하고, 학습한 것으로 창고를 늘린다')+'<div class="flow">'+'<div class="arr">→</div>'.join(f'<div class="fb"><h3>{E(a)}</h3><p>{E(b)}</p></div>' for a,b in loop)+'</div><p class="lead" style="margin-top:48px">뿌리(구조)가 많을수록 가지(주제·색·글꼴 짝·사진·크기·언어)를 많이 칠 수 있다 — 1,000개, 10,000개로</p>')
SK=[('pin-study 스킬','핀 한 장 학습 10단계 · 받은 피드백 규칙 · 글자 점검표 · 도구 명령. 오늘 더한 것: 겹침이라 넘기지 않기, 다시 보낸 핀은 놓친 특징 찾기, 브랜드는 가상 브랜드로'),('kit.py · register.py','공통 그리기 도구 + 창고 등록 한 줄 → 한 묶음을 30분 안팎에'),('remix.py · remix_sort.py','틀 × 주제 무작위 조합, 고른 결과를 창고·수정 대기·삭제로'),('dupcheck.py','배치 상자 + 그림 신호로 같은 구조 찾기'),('고르기 화면 · 저장소 한눈에','좋음/수정/별로 버튼, 창고 전체를 형식별로 한 페이지에'),('GPU 큐','앱 안 브라우저로 ComfyUI에 한꺼번에 주문, 결과 폴더는 읽기 전용 연결')]
sec('skills', head('스킬과 도구','반복을 줄이려고 만든 것')+'<div class="cards c3">'+''.join(f'<div class="card"><h3>{E(a)}</h3><p>{E(b)}</p></div>' for a,b in SK)+'</div>', 'light', notes='pin-study는 CanAG 저장소 skills/pin-study에서 쓰고, 사본을 shingum08/PinStudy에 둡니다(오늘 바뀐 내용 사본 복사는 아직).')
RU=['재료 그림도 검사 — 상표·가짜 글자·너무 센 그림은 빼거나 다시 뽑고, 어느 핀의 재료인지 적는다','같은 핀을 다시 보내면 “이미 했다”로 넘기지 않는다 — 지난번에 놓친 특징(입체감)을 찾는다','겹친다고 판단하면 어느 템플릿과 겹치는지 보여 주고, GPU 없는 부분은 바로 만든다','덩어리(크기·굵기)가 먼저, 기울기·띠는 덩어리를 해치지 않는 만큼만','입체는 글자 자체의 명암으로 — 띠·그림자로 흉내 내지 않는다','한글은 세게 휘거나 한 글자를 화면 폭까지 늘리면 안 읽힌다','여러 색 무늬 위 글자에는 단색 띠를 깐다','브랜드·실존 인물이 든 핀도 배운다 — 이름은 가상 브랜드로, 얼굴은 익명 인물로',]
sec('rules', head('오늘 생긴 규칙','대표님 피드백에서 나온 것')+'<ol class="rl">'+''.join(f'<li>{E(r)}</li>' for r in RU)+'</ol>')
N=[('227','글자 템플릿'),('121','대표님 OK'),('106','판정 대기'),('508','시안 창고 항목'),('100','저녁 GPU 재료'),('78','12/16 이후 커밋')]
sec('nums', head('숫자로 보면','12/17 18시 기준, 저장소에서 코드로 센 값')+'<div class="grid6">'+''.join(f'<div class="nb"><p class="n">{a}</p><p class="nl">{E(b)}</p></div>' for a,b in N)+'</div>')
FM=[('글자 중심 포스터',111),('사진이 주인공',63),('입체·재질 글자',24),('생활 실무물(메뉴·티켓·명함·달력)',21),('글꼴 견본·글꼴 짝',8)]
bars=''.join(f'<div class="bar"><p class="bl">{E(a)}</p><div class="bt"><div class="bf" style="width:{int(b/111*560)}px"></div></div><p class="bv">{b}</p></div>' for a,b in FM)
sec('gaps', head('창고에서 비어 있는 곳','18시 기준 227개를 형식으로 나눠 봄 — 모두 3:4 세로 (사진이 주인공 17 → 63)')+'<div class="two"><div>'+bars+'</div><div class="col"><p class="body"><b>거의 없는 것</b></p><p class="body">정사각·가로 비율(SNS·배너·썸네일)</p><p class="body">여러 장짜리(카드뉴스·발표 자료)</p><p class="body">일러스트·아이콘, 차트·인포그래픽</p><p class="body">포장·굿즈 목업, 로고·브랜드 세트</p><p class="body" style="color:#ff6a1a">→ 8차부터 SNS 9칸 피드·굿즈 세트 시작</p></div></div>')
NX=[('GPU 바로 쓰기','새 핀에서 사진이 필요한 부분은 그날 바로 큐에 — 재료 모음판에 핀 이름'),('판정 대기 106개','T39~T103 65개 + 핀 묶음 41개'),('뿌리 × 가지','틀 × 주제·색·글꼴 짝·사진·크기·언어 + 자동 품질 검사'),('빈 형식','정사각·가로·여러 장, 굿즈·브랜드 세트'),('레퍼런스','젠스파크 VOL.2 A 47장을 생성기로 · Muse·젠스파크 이용 조건 확인'),('스킬 사본','오늘 바뀐 pin-study를 PinStudy 저장소에')]
sec('next', head('다음 단계','')+'<div class="cards c3">'+''.join(f'<div class="card"><h3>{E(a)}</h3><p>{E(b)}</p></div>' for a,b in NX)+'</div>', 'light')
sec('link', '<div class="two" style="margin-top:auto;margin-bottom:auto;gap:96px"><div class="col">'+head('창고 둘러보기','CanAG 저장소 한눈에')+
 '<p class="lead" style="font-size:36px;word-break:break-all"><a href="https://claude.ai/artifact/A2qgbY4aY1ewbeC8eqHXht" target="_blank" rel="noopener" style="color:#a63a0b;text-decoration:underline">https://claude.ai/artifact/A2qgbY4aY1ewbeC8eqHXht</a></p>'+
 '<p class="body">템플릿 227개를 형식별로 · 무작위 조합 좋음 · 자유 주제 변형 · 분위기 카드 · 뼈대·주제·글꼴 숫자</p><p class="body">대표님 계정으로 열립니다. 다른 분께 보여 주려면 공유를 켠 뒤 QR로.</p></div>'+
 '<a href="https://claude.ai/artifact/A2qgbY4aY1ewbeC8eqHXht" target="_blank" rel="noopener" style="flex:none;background:#fff;padding:24px;border-radius:12px;display:block">'+img('qr-inventory',420,420,'창고 링크 QR')+'</a></div>', 'light')
sec('end', '<div style="margin-top:auto;margin-bottom:auto"><p class="eyebrow">정리</p><h1 class="title">많이 읽되 같은 질문으로,<br>기법을 뽑고,<br>새 주제로 바로 검증한다</h1><p class="lead" style="margin-top:36px">12/10 시안 1,981장 → 12/17 템플릿 227개 · 모두 한·영</p></div>', 'accent')
# write files
order=[i for i,_ in S]
for i,h in S: open(f'{R}/slides/{i}.html','w').write(h)
deck={"v":5,"createdOnFiles":{"v":1,"at":"2026-12-17T07:44:19Z"},"lists":"css","format":{"v":1,"shared":["project/deck.css"]},"title":"CanAG 발표 12/18","order":order,
 "sections":{"s0":{"description":"표지와 순서","start":"cover"},"s1":{"description":"1부 중간정산 12/10–12/15 + 정리 다시 씀","start":"m01"},"s2":{"description":"2부 12/16 밤 — 글자를 디자인처럼","start":"p2"},"s3":{"description":"3부 12/17 — 무엇을 했나","start":"p3"},"s5":{"description":"사례 개발자 포트폴리오","start":"pf"},"s6":{"description":"4부 달라진 방식 · 스킬 · 다음 단계 · 창고 링크","start":"p5"}},
 "cover":"cover","faces":{"noto-sans-kr":{"family":"Noto Sans KR","href":"https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;700;900&display=swap"}},"designSystems":[]}
json.dump(deck,open(f'{R}/deck.json','w'),ensure_ascii=False,indent=1)
print(len(order))
