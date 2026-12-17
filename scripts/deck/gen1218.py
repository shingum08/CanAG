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
parts=[('1부','중간정산 12/10–12/15','레퍼런스 수백 장보다, 제대로 읽은 한 장 (30쪽 그대로)'),('2부','12/16 밤 — 글자를 디자인처럼','따라 그리기에서 “글자 조립 기법”으로'),('3부','12/17 — 하루 동안 템플릿 227개','오전 핀 → 점심 GPU 사진 → 오후 100개 채우기 → 무작위 100장'),('4부','핀 20장 × 9묶음','한 장을 오래 보던 것을, 기법을 빠르게 뽑는 것으로'),('5부','12/17 저녁 — 사진 템플릿 46개','놀던 GPU로 재료 100장, 남김없이 템플릿으로'),('6부','달라진 방식 · 스킬 · 다음 단계','규칙, 도구, 숫자, 창고 링크')]
rows=''.join(f'<div class="ag"><p class="agn">{a}</p><div><h3 class="agt">{E(b)}</h3><p class="ags">{E(c)}</p></div></div>' for a,b,c in parts)
sec('agenda', head('순서','오늘 이야기할 것')+f'<div class="agl">{rows}</div>')
# ---- part 1: PDF pages
for i in range(1,31):
    sec(f'm{i:02d}', f'<img src="{A[f"p-{i:02d}"]}" alt="중간정산 {i}쪽" style="position:absolute;left:0;top:0;width:1920px;height:1080px;object-fit:cover">', 'bleed')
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
sec('d16d', head('손으로 그린 제목 · ComfyUI + FLUX','그림 AI는 칠을 잘하고, 수준은 밑그림이 정한다')+
 '<div class="two"><div class="col" style="gap:20px">'+img('paint-verygood',860,330,'VERY GOOD FLUX 덧칠',fit='cover')+img('paint-knockout',860,330,'KNOCK OUT FLUX 덧칠',fit='cover')+'</div><div class="col">'+
 '<p class="body">원본에 없는 단어(VERY GOOD·KNOCK OUT·RIDE ON)로 검증</p>'+
 '<p class="body">① FLUX가 글자 모양만 → 철자 맞음 4/6 · 3/6 · 4/6</p><p class="body">② 핀2에서 잰 규칙으로 밑그림(기울기·띠·밑줄 막대)</p><p class="body">③ FLUX 덧칠(denoise 0.7)</p>'+
 quote('VERY GOOD은 오히려 1차가 나아 보인다','대표님 16:23')+'<p class="body"><b>배운 것</b> 덩어리(크기·굵기)가 먼저, 기울기·띠는 덩어리를 해치지 않는 만큼만</p></div></div>')
sec('d16e', head('그날 밤 · 참고 시안 5장 더','두 장은 바로, 사진이 필요한 두 장은 다음 날로')+
 gallery([('t7-loud','T7 글자마다 색 + 찢은 종이 띠',''),('t8-seeyou','T8 잘린 거대 글자 + 색 뒤집기 + 줄무늬 구',''),('t3a-piano','T3 템플릿',''),('t6-records','T6 템플릿','')], maxh=520))
cards=[('핵심 순환','템플릿 창고를 늘리기 위해 템플릿을 학습하고, 학습한 자료로 템플릿을 늘린다. 공부한 날 원본에 없는 새 내용 3개로 검증'),('적어 두고 그냥 진행 금지','CHANGELOG의 “한계 → 다음 도구”와 tools·scripts를 먼저 확인. 적어 둔 도구가 있으면 그걸 먼저'),('도구부터 고른다','새 재료가 필요하면 가장 잘 만드는 도구·모델을 먼저 따지고 한 줄로 알린 뒤 시작'),('두 번 탈락하면 방식을 바꾼다','수치만 더 맞추지 않는다')]
sec('d16f', head('12/16에 생긴 규칙','CLAUDE.md에 들어간 네 가지')+'<div class="cards">'+''.join(f'<div class="card"><h3>{E(a)}</h3><p>{E(b)}</p></div>' for a,b in cards)+'</div>', 'light')
# ---- part 3
divider('p3','3부 · 12/17','하루 동안<br>템플릿 227개','오전에는 핀을 코드로, 점심에는 GPU로 사진 재료를, 오후에는 100개 채우기와 무작위 조합을, 핀 20장 묶음 9번, 저녁에는 GPU 재료로 사진 템플릿')
tl=[('오전','핀 3묶음(12·12·20장) → GPU 없이 되는 기법','T11~T26 16개 + 템플릿마다 자유 주제 변형 21장'),('점심','학교 PC GPU(FLUX)로 사진 재료 58장','사진 템플릿 T9·T10·T27~T38 14개'),('오후','“오늘 100개” → 공통 도구로 한꺼번에','T39~T103 65개 + 틀 × 주제 무작위 100장(좋음 66)'),('오후','핀 20장 × 9묶음(178장)','T104~T184 81개 + 브랜드는 가상 브랜드로'),('저녁','GPU(FLUX) 재료 100장 + 다시 뽑기 7장','사진 템플릿 T185~T230 46개 → 모두 시안 OK')]
sec('day', head('12/17 하루','시간대별로 만든 것')+'<div class="tbl">'+''.join(f'<div class="tr"><p class="td1">{a}</p><p class="td2">{E(b)}</p><p class="td3">{E(c)}</p></div>' for a,b,c in tl)+'</div>', notes='템플릿 수는 data/templates/lettering.json에서 번호 범위로 센 값: 12/16 5개, 오전 16, 점심 14, 오후 65, 핀 묶음 81, 저녁 GPU 사진 46 = 227.')
sec('am1', head('오전 1 · 핀 12장','GPU 없이 되는 5가지 × 새 주제')+gallery([('t11-flea','T11 그루비 겹테 글자',''),('t12-solace','T12 굵기 사다리',''),('t13-riders','T13 어반 고딕 + 붓 손글씨',''),('t14-greetings','T14 아르데코 금빛 격자',''),('t15-signal','T15 칸으로 짠 테크노 글자','')], maxh=470)+quote('다 너무 좋아','대표님 10:45'))
sec('am2', head('오전 2 · 핀 12장','미로 글자부터 견본표까지')+gallery([('t16-codecamp','T16 미로 글자',''),('t17-pairs','T17 글꼴 짝 카드',''),('t18-burger','T18 스크롤 멈춤 견본표',''),('t19-jovian','T19 목록 + 행성 구슬',''),('t20-sundaybake','T20 둥근 글꼴 견본','')], maxh=470)+quote('아주 좋아','대표님 11:06'))
sec('am3', head('오전 3 · 핀 20장','6가지 기법 × 영·한')+gallery([('t21-lovenotes','T21 꿈꾸는 손글씨 카드',''),('t22-toolsale','T22 공구판 글자',''),('t23-liquidsilver','T23 액체 크롬',''),('t24-sound','T24 글자 터널',''),('t25-letterpress','T25 글자 색종이',''),('t26-noise','T26 틀을 깨는 글자','')], maxh=440)+quote('다 너무 좋아','대표님 11:26'))
sec('am4', head('검정도 값 하나','“검정 글씨도 다른 색 응용 가능” → 잉크 색을 값으로')+gallery([('t13-riders','기본',''),('t13-riders-mint','민트',''),('t13-riders-yellow','노랑',''),('t13-riders-dark','어두운 판','')], maxh=560), 'light')
sec('am5', head('템플릿마다 자유 주제 1장','원본·이전 시안과 다른 주제로 21개')+img('variations',1300,732,'자유 주제 변형 21장 모음',fit='contain',extra='align-self:center'))
gp=[('Claude','클라우드 작업 공간'),('앱 안 브라우저','학교 PC의 Claude 앱'),('ComfyUI','127.0.0.1:8188 /prompt'),('FLUX schnell','글자·상표 없는 재료'),('결과 폴더','읽기 전용 연결'),('코드로 조립','글자·배치·색은 코드')]
flow='<div class="flow">'+'<div class="arr">→</div>'.join(f'<div class="fb"><h3>{E(a)}</h3><p>{E(b)}</p></div>' for a,b in gp)+'</div>'
sec('gpu', head('점심 · GPU 사진 재료','터미널 입력이 막혀서, 앱 안 브라우저로 ComfyUI에 직접 주문')+flow+
 '<div class="nums"><div><p class="n">58장</p><p class="nl">29가지 × 시드 2</p></div><div><p class="n">6~7초</p><p class="nl">장당 (첫 장은 약 3분)</p></div><div><p class="n">0</p><p class="nl">실존 인물·글자·상표</p></div></div>')
sec('photo', head('점심 · 사진 템플릿','“다 좋아” → 템플릿 11개 추가 (12:18)')+img('photo12',1664,731,'사진 템플릿 12장 모음',fit='contain'),
 notes='배운 것: 원근 글자는 가로로 긴 상자에 만든 뒤 사다리꼴로 펴야 읽힌다. 오리기는 상자를 인물 폭에 맞게. 금빛 글자는 밝은 배경에서 어두운 금색 + 갈색 테.')
sec('t38', head('피드백 세 번 · T36~T38','롤러를 세워 들면 얼굴이 가리고, 세로로 들면 롤러 느낌이 안 난다')+gallery([('t38-paintparty-v1','T38 1판','롤러가 얼굴을 가림'),('t38-paintparty','T38 최종','롤러 원통을 가로로, 털 면이 보는 쪽'),('t36-wildstyle','T36 스프레이 흘림','형광 하나 + 분홍 포인트'),('t37-prism','T37 수정 입체 견본','')], maxh=500),
 notes='FLUX 글자 철자: 9장 중 3장만 맞음 → 시드 4개 이상 돌리고 눈으로 고름. 한글은 FLUX가 못 써서 글꼴 + 코드로.')
sec('pm1', '<div class="two"><div class="col">'+head('오후 · “오늘 100개”','공통 도구를 먼저 만들고 한꺼번에')+
 '<p class="body">kit.py 원 위 글자·곡선 위 글자·곱하기 칠·속 빈 글자·바코드·문단</p><p class="body">register.py 템플릿 창고 + 시안 창고 등록 한 줄</p><p class="body">묶음 6개 b100a~f, 묶음마다 10~15가지</p><p class="body">사진은 점심 재료 재사용(GPU 0) · 글꼴 25종 추가(OFL)</p></div>'+
 '<div class="col" style="align-items:center;justify-content:center"><p class="bignum">65</p><p class="lead">개, 한 오후 (T39~T103)</p></div></div>')
sec('pm2', head('T39~T103','스위스·바우하우스·리소·티켓·메뉴판·성분표까지 65개')+img('b100',1640,823,'T39~T103 65개 모음',fit='contain'))
sec('pm3', head('레퍼런스 정리','많이 모은 것을 “틀 대표”만 남기기')+'<div class="two"><div class="col">'+
 '<div class="tl"><p class="tlt">Muse</p><p class="tlb">300종 → 틀 대표 27장 (약 12가지 틀에 색만 바꾼 것)</p></div>'+
 '<div class="tl"><p class="tlt">젠스파크 1차</p><p class="tlb">77장 → 58장</p></div>'+
 '<div class="tl"><p class="tlt">젠스파크 VOL.2</p><p class="tlb">300장 → 쓸 만한 134장 → 원본 창고와 섞어 같은 구조 17장 정리 → 117장</p></div>'+
 '<p class="body">두 서비스 이용 조건은 확인 필요</p></div><div>'+img('dupcheck',820,560,'같은 구조 정리 모음',fit='contain')+'</div></div>')
sec('pm4', head('틀 × 주제 무작위 100장','이미 만든 틀을 고치지 않고 새 주제로 다시 돌리기')+'<div class="two"><div class="col">'+
 '<p class="body">① 틀이 글자를 그리는 순간을 가로챔</p><p class="body">② 크기로 역할 찾기(제목·부제·정보·항목)</p><p class="body">③ 글자 수·숫자 유무가 비슷한 새 문구로 바꿈 — 주제 100가지 한·영</p><p class="body">④ 색상 돌리기, 제목 글꼴 바꾸기</p><p class="body">⑤ 고르기 화면 → 좋음은 창고, 수정필요는 수정 대기, 별로는 삭제</p></div>'+
 '<div class="nums" style="flex-direction:column;gap:24px"><div><p class="n">66</p><p class="nl">좋음 → 시안 창고</p></div><div><p class="n">16</p><p class="nl">수정필요 (주로 “주제와 무관”)</p></div><div><p class="n">12</p><p class="nl">별로 → 삭제</p></div></div></div>', notes='53개 틀 × 100주제. 고르지 않은 6장은 남아 있음.')
sec('pm5', head('무작위 100장 중 좋음 66장','같은 틀이라도 주제·색·글꼴이 바뀌면 다른 시안')+img('remix66',1150,825,'좋음 66장 모음',fit='contain',extra='align-self:center'))
# ---- part 4
divider('p4','4부 · 핀 20장 × 9묶음','기법을<br>빠르게 뽑기','한 장을 13차까지 따라 그리던 방식에서, 20장에서 기법만 뽑아 원본에 없는 새 주제로 바로 한·영 시안을 만드는 방식으로')
fl=[('받기','핀 20장'),('겹침 확인','지난 핀·창고와 비교'),('분류','GPU 없이 / GPU / 겹침'),('만들기','새 주제 · 한·영'),('모음판 검토','약한 장 고치기'),('등록·보고','창고 · PC · 모음판')]
sec('pinflow', head('핀 20장을 받으면','한 묶음 = 30분 안팎')+'<div class="flow">'+'<div class="arr">→</div>'.join(f'<div class="fb"><h3>{E(a)}</h3><p>{E(b)}</p></div>' for a,b in fl)+'</div>'+
 '<div class="nums"><div><p class="n">9</p><p class="nl">묶음 (178장)</p></div><div><p class="n">81</p><p class="nl">새 템플릿 T104~T184</p></div><div><p class="n">한·영</p><p class="nl">모든 템플릿 두 벌</p></div></div>')
B=[('pins1','1차 · T104~T113','글자 꼬리 번짐, 겹친 소문자, 유리 굴절, 잉크 번짐 대칭…','“1·3번은 입체감이 특징” → 평면으로 만든 것을 다시: T112 소실점 압출, T113 접힌 리본'),
 ('pins2','2차 · T114~T122','UNLIMITED: 흰 앞면 + 깊이에 따라 색이 바뀌는 옆면 + 렌즈','“한글판도 오케이, 다른 도구 없이 3D를 잘 표현한다”'),
 ('pins3','3차 · T127~T136','흰 입체+테이프, 물결 렌즈 크롬, 구겨진 종이, 무지개 테, 접힌 복도','“캬아! 너무 좋아~ 바로 시안으로”'),
 ('pins4','4차 · T137~T144','천으로 감싼 글자, 정육면체 면, 점토, 크롬 가시','높이 지도 → 빛 방향 명암으로 입체'),
 ('pins5','5차 · T145~T156','녹아 흐르는 글자, 틈에 이름, 초점 흐림, 한글 타자 쌓기','“모든 아웃풋이 좋아”'),
 ('pins67','6·7차 · T157~T168','붓 띠 스포츠, 등각 글자, 끈적 부푼 글자, 픽셀 입체','“나머지는 좋아”'),
 ('pins8','8차 · T169~T174','SNS 9칸 피드 세트, 접힌 포스터, 굿즈 세트 목업','저장소에 비어 있던 형식부터'),
 ('pins9','9차 · T175~T184','결산 빛 물결, 떠 있는 앱 카드, 글자·아이콘 타일','브랜드 핀은 가상 브랜드로')]
from PIL import Image as _I
def bw(n):
    im=_I.open(f'/home/claude/deck/img/{n}.jpg'); return min(1200, int(800*im.width/im.height))
for k,(im,t,a,b) in enumerate(B):
    sec(f'b{k+1}', f'<p class="eyebrow">핀 묶음 {E(t)}</p>'+'<div class="two" style="align-items:flex-start"><div style="flex:none;width:'+str(bw(im))+'px">'+img(im,bw(im),800,t+' 모음판',fit='contain',extra='object-position:left top')+f'</div><div class="col"><p class="body">{E(a)}</p><p class="quote">{E(b)}</p></div></div>')
sec('d3', head('코드로 만든 입체감','다른 도구 없이 원리를 코드로')+gallery([('t112-vanish-en','소실점 압출','소실점으로 줄여 가며 뒤에서부터 칠함'),('t113-ribbon-en','접힌 리본','접힌 면마다 밝기 뒤집기'),('t114-vortex-en','빛 소용돌이','깊이·위아래로 옆면 색'),('t115-twist-en','꼬인 띠','cos(비틀림)만큼 높이, 음수면 뒤집기'),('t140-cube-text-en','정육면체 면','세 면에 원근 변환'),('t142-clay-en','점토','높이 지도 + 빛 + 오목한 곳 어둡게')], maxh=420))
sec('fb', head('피드백을 받으면','한 곳을 고치고, 같은 눈으로 전체를 다시')+gallery([('t118-spiral-ko','T118 회오리','“글자도 회오리를 타고” → 글자에 소용돌이 변형'),('t121-arrows-en','T121','“삼각형이 아니라 파형” → 솟고 잦아드는 곡선'),('t123-glass-script-ko','T123 눈 오는 날','“조금 더 크고 반듯하게, 비율은 작게”'),('t137-cloth-ko','T137 한글','세게 휘면 받침이 뭉개짐 → 절반으로')], maxh=470), 'light')
sec('brand', head('브랜드가 든 핀','빼지 않고, 구성만 배우고 이름은 가상 브랜드로 (16:35)')+gallery([('t183-prepaid-card-en','카드 결제 광고 → 페이로','도박 주제는 쇼핑으로'),('t184-font-promo-ko','글꼴 홍보 → 타입민트',''),('t176-wrapped-ribbons-en','결산 카드 → 손공방 Craftly',''),('t180-sticker-card-ko','트렌드 카드 → 포스틀리 Postly','')], maxh=500), notes='실존 인물은 얼굴 대신 익명 인물(GPU)이나 실루엣으로.')
# ---- part 5: evening GPU
divider('p4b','5부 · 12/17 저녁','놀던 GPU로<br>사진 템플릿 46개','핀에서 사진이 필요해 미뤄 둔 부분을 학교 PC GPU에 한꺼번에 주문하고, 받은 재료를 남김없이 템플릿으로 (17:00–17:55)')
sec('gq', head('GPU 재료 100장','받은 재료도 검사한다 — 그대로 쓰지 않는 그림이 있다')+'<div class="two" style="align-items:flex-start"><div style="flex:none">'+img('gpu-mat',990,712,'GPU 재료 모음판',fit='contain')+'</div><div class="col">'+
 '<div class="nums" style="margin-top:0;gap:48px"><div><p class="n">100</p><p class="nl">재료 (시드 2~3)</p></div><div><p class="n">11~18초</p><p class="nl">장당</p></div></div>'+
 '<p class="body"><b>상표 같은 글자</b> 매니큐어 병 → 그 장은 뺌</p><p class="body"><b>가짜 간판 글자</b> 아케이드 도시 → 글자 없는 판으로 다시 뽑음</p><p class="body"><b>너무 센 그림</b> 실사 괴물 입 → 팝아트 입으로 다시</p><p class="body"><b>모음판</b> 어느 핀의 재료인지 이름 옆에</p>'+
 quote('이건 갑자기 왜 나온 거지..?','대표님')+'</div></div>')
sec('g1', head('사진 템플릿 1차 · T185~T194','사진에서 자리를 찾아 글자를 앉힌다')+img('gpu1',1664,483,'사진 템플릿 1차 모음',fit='contain')+
 '<div class="cards c3" style="margin-top:36px"><div class="card"><h3>산 뒤 글자</h3><p>열마다 첫 윤곽선으로 능선을 찾아 글자를 산 뒤로</p></div><div class="card"><h3>레코드 라벨</h3><p>가장 큰 밝은 덩어리를 라벨로 찾아 둘레 글자</p></div><div class="card"><h3>세로 필름</h3><p>영문은 세워 늘리고, 한글은 가로 두 줄로</p></div></div>')
sec('g2', head('사진 템플릿 2차 · T195~T205','오려 내기 · 원근 벽 · 찢은 종이 · 가상 브랜드')+img('gpu2',1664,438,'사진 템플릿 2차 모음',fit='contain')+
 '<div class="cards c3" style="margin-top:36px"><div class="card"><h3>컵 뒤 부푼 글자</h3><p>손과 컵만 오려서 글자 위에</p></div><div class="card"><h3>원근 방</h3><p>벽 네 면에 원근 변환으로 글자</p></div><div class="card"><h3>가상 브랜드</h3><p>페이로 · 벨벳 레터 · 루마 네일 · 블로 랩</p></div></div>')
sec('g205', head('T205 NEVER STOP · 한 장을 끝까지','무서운 재료 → 순화 → 원본 구성 → 실사판도')+gallery([('mouth-raw','처음 재료','실사 괴물 입'),('mouth-pop','다시 뽑은 재료','팝아트 입'),('t205-acid-star-en','T205','첫 판'),('t205-acid-star-en-b','-b','꽉 찬 길쭉한 제목 · 연기 · 부푼 별'),('t205-acid-star-en-c','-c','실사 입을 두 색으로')], maxh=470)+
 '<div class="two" style="margin-top:24px;gap:40px">'+quote('그렇게 무서운 디자인은 아니었던 것 같은데','대표님 17:38')+quote('둘 다 괜찮은데? 둘 다 올려도 될 것 같아','대표님 17:45')+'</div>')
sec('g3a', '<div class="two" style="align-items:flex-start"><div style="flex:none">'+img('gpu3a',930,894,'사진 템플릿 3차-가 모음',fit='contain')+'</div><div class="col">'+head('3차-가 · T206~T216','남은 재료로 11가지')+
 '<p class="body">스피커: 원 찾기로 우퍼 위치를 재고 둘레에 글자</p><p class="body">덩크: 어두운 실루엣만 글자 앞으로</p><p class="body">잡지 표지: 큰 세리프 제목 앞에 모델</p><p class="body">크롬 캔: 사인 곡선으로 물결치는 제목</p><p class="body">종이테이프 잡지 · 녹는 크롬 얼굴 · 레코드 장터</p>'+
 '<p class="body" style="color:#a63a0b"><b>배운 것</b> 검은 한손 글꼴엔 가운뎃점·줄표가 없어 빈칸 → 날짜 줄은 다른 글꼴</p></div></div>')
sec('g3b', '<div class="two" style="align-items:flex-start"><div style="flex:none">'+img('gpu3b',1000,823,'사진 템플릿 3차-나 모음',fit='contain')+'</div><div class="col">'+head('3차-나 · T217~T230','재료를 남김없이 14가지')+
 '<p class="body">고무: 같은 색으로 눌러 찍은 글자, 빛으로만 보임</p><p class="body">잡지 목업: 밝은 종이 면을 찾아 그 안에만 배치</p><p class="body">금 액자: 파란 안쪽 면을 찾아 제목</p><p class="body">티셔츠: 해골의 밝은 곳만 옷 위에</p><p class="body">여러 색 바탕 위 작은 글은 띠를 깔아 읽히게</p></div></div>')
sec('gpick', head('저녁 사진 템플릿에서 몇 장','“마지막 작업물도 시안에 다 올려줘” (17:58) → 46개 모두 OK')+gallery([('t209-mode-cover-en','T209 잡지 표지',''),('t210-sky-dunk-ko','T210 하늘 덩크',''),('t217-arcade-neon-en','T217 아케이드',''),('t218-rubber-press-en','T218 눌러 찍은 글자',''),('t223-silk-gold-en','T223 비단 금빛',''),('t225-skull-tee-ko','T225 티셔츠 목업','')], maxh=480), 'light')
# ---- portfolio case
divider('pf','사례 · 개발자 포트폴리오','디자인을 빌리는 것과<br>주제에서 출발하는 것','이장훈(개발자) 포트폴리오 첫 화면 — “AI 티 안 나게” 4가지 × 5장 요청에서 시작')
for k,(im,alt) in enumerate([('pf02','처음 20장'),('pf03','새로 만든 10장'),('pf01','받은 사람이 고른 5장')]):
    sec(f'pf{k+1}', f'<img src="{A[im]}" alt="{alt}" style="position:absolute;left:0;top:0;width:1920px;height:1080px;object-fit:cover">', 'bleed')
sec('pf4', head('포트폴리오에서 배운 것','시안 요청이 오면 주제(무엇을 · 누구에게)부터')+'<div class="cards">'+''.join(f'<div class="card"><h3>{E(a)}</h3><p>{E(b)}</p></div>' for a,b in [('그림 방식을 바꾼 것','꽃·산·물결·사진을 다듬은 20장 → “디자인을 차용했다”'),('주제에서 출발한 것','생활 도구를 만드는 개발자 + 7개 프로젝트 → 바탕화면·키캡·이정표…'),('뽑힌 공통점','개발자가 실제로 만지는 물건·환경을 은유로, 이름·프로젝트가 큰 라벨로'),('안 뽑힌 것','물결·모아레·주기율표·시계 같은 추상 패턴')])+'</div>', 'light')
# ---- part 5
divider('p5','6부 · 달라진 방식','많이 → 깊게 →<br>빠르고 넓게','중간정산의 결론(“자세히 읽은 한 장”)을 지키면서 속도를 올린 방법')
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
 '<p class="lead" style="font-size:40px;word-break:break-all">claude.ai/artifact/A2qgbY4aY1ewbeC8eqHXht</p>'+
 '<p class="body">템플릿 227개를 형식별로 · 무작위 조합 좋음 · 자유 주제 변형 · 분위기 카드 · 뼈대·주제·글꼴 숫자</p><p class="body">대표님 계정으로 열립니다. 다른 분께 보여 주려면 공유를 켠 뒤 QR로.</p></div>'+
 '<div style="flex:none;background:#fff;padding:24px;border-radius:12px">'+img('qr-inventory',420,420,'창고 링크 QR')+'</div></div>', 'light')
sec('end', '<div style="margin-top:auto;margin-bottom:auto"><p class="eyebrow">정리</p><h1 class="title">자세히 읽은 한 장에서<br>기법을 뽑고,<br>새 주제로 바로 검증한다</h1><p class="lead" style="margin-top:36px">12/10 시안 1,981장 → 12/17 템플릿 227개 · 모두 한·영</p></div>', 'accent')
# write files
order=[i for i,_ in S]
for i,h in S: open(f'{R}/slides/{i}.html','w').write(h)
deck={"v":5,"createdOnFiles":{"v":1,"at":"2026-12-17T07:44:19Z"},"lists":"css","format":{"v":1,"shared":["project/deck.css"]},"title":"CanAG 발표 12/18","order":order,
 "sections":{"s0":{"description":"표지와 순서","start":"cover"},"s1":{"description":"1부 중간정산 12/10–12/15 (30쪽 그대로)","start":"m01"},"s2":{"description":"2부 12/16 밤 — 글자를 디자인처럼","start":"p2"},"s3":{"description":"3부 12/17 — 하루 동안 템플릿 227개","start":"p3"},"s4":{"description":"4부 핀 20장 × 9묶음","start":"p4"},"s4b":{"description":"5부 12/17 저녁 — GPU 사진 템플릿 46개","start":"p4b"},"s5":{"description":"사례 개발자 포트폴리오","start":"pf"},"s6":{"description":"6부 달라진 방식 · 스킬 · 다음 단계 · 창고 링크","start":"p5"}},
 "cover":"cover","faces":{"noto-sans-kr":{"family":"Noto Sans KR","href":"https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;700;900&display=swap"}},"designSystems":[]}
json.dump(deck,open(f'{R}/deck.json','w'),ensure_ascii=False,indent=1)
print(len(order))
