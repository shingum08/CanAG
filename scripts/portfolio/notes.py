"""작업 노트(폴라로이드) 컨셉 5장: 스케치북 · 도서 카드 · 밀착 인화지 · 벽에 붙인 사진 · 물건 스크랩."""
import random, math
from base import *

def ui_card(p, w, dark='#1f2233', fg='#fff', scale=1.0):
    a, b, c = p['ui']
    return f'''<div style="background:{dark};color:{fg};border-radius:{10*scale:.0f}px;padding:{12*scale:.0f}px {14*scale:.0f}px;width:{w}px">
    <div style="font:{11*scale:.0f}px 'IBMPlexSansKR-Medium';opacity:.7">{esc(a)}</div><div style="font:{20*scale:.0f}px/1.25 'IBMPlexSansKR-Bold';margin:{3*scale:.0f}px 0">{esc(b)}</div>
    <div style="font:{11*scale:.0f}px 'IBMPlexSansKR-Regular';opacity:.75">{esc(c)}</div></div>'''

# ---------- 1. 스케치북 ----------
def n1():
    toc = ''.join(f'<div class="tc"><span>{p["name"]}</span><i></i><span>{(i+1)*12}쪽</span></div>' for i, p in enumerate(P))
    wf = f'''<svg class="abs" style="left:760px;top:120px" width="560" height="640" filter="url(#rough)">
    <rect x="40" y="40" width="250" height="470" rx="26" fill="none" stroke="#2b3a67" stroke-width="2.4"/>
    <rect x="62" y="90" width="206" height="36" rx="6" fill="none" stroke="#2b3a67" stroke-width="1.6"/>
    <rect x="62" y="150" width="206" height="120" rx="12" fill="#2b3a67" opacity=".12" stroke="#2b3a67" stroke-width="1.6"/>
    <line x1="62" y1="300" x2="268" y2="300" stroke="#2b3a67" stroke-width="1.4"/><line x1="62" y1="330" x2="230" y2="330" stroke="#2b3a67" stroke-width="1.4"/><line x1="62" y1="360" x2="248" y2="360" stroke="#2b3a67" stroke-width="1.4"/>
    <rect x="62" y="430" width="206" height="46" rx="23" fill="none" stroke="#2b3a67" stroke-width="1.8"/>
    <path d="M290,210 C360,200 380,150 420,140" fill="none" stroke="#d0402b" stroke-width="2"/><path d="M412,132 l10,8 -12,4" fill="none" stroke="#d0402b" stroke-width="2"/>
    <path d="M268,452 C340,470 360,520 410,530" fill="none" stroke="#d0402b" stroke-width="2"/>
    <ellipse cx="165" cy="210" rx="110" ry="74" fill="none" stroke="#d0402b" stroke-width="2"/></svg>'''
    notes = f'''<div class="abs hw" style="left:1180px;top:200px;width:200px">320,000원을<br>제일 크게!</div>
    <div class="abs hw" style="left:1175px;top:610px;width:200px">"온결 AI에게 묻기"<br>버튼은 아래로</div>
    <div class="abs hw2" style="left:830px;top:96px">01 온결은행 — 이번 달 지출 화면</div>'''
    body = f'''<div class="abs book" style="left:70px;top:50px;width:1300px;height:860px"></div><div class="abs gut" style="left:716px;top:50px;height:860px"></div>
    <div class="abs" style="left:130px;top:110px;width:520px"><div class="k">작업 노트 · 2026</div><div class="t">{NAME}의<br>작업 노트</div><div class="i">{nl(INTRO)}</div>
    <div class="toc">{toc}</div><div class="sig">소프트웨어 개발자 {NAME} · GitHub</div></div>{wf}{notes}
    <div class="abs pencil" style="left:640px;top:880px"></div><div class="abs clip" style="left:1240px;top:34px"></div>'''
    css = '''.book{background:#f7f3e8;background-image:radial-gradient(#c9c2ae 1.1px,transparent 1.2px);background-size:24px 24px;box-shadow:0 20px 40px rgba(0,0,0,.35);border-radius:4px}
    .gut{width:8px;background:linear-gradient(90deg,rgba(0,0,0,.12),rgba(0,0,0,0) 60%,rgba(0,0,0,.08))}
    .k{font:16px 'NanumPenScript-Regular';font-size:24px;color:#d0402b}.t{font:62px/1.1 'NotoSerifKR-W900';color:#1f2a4d;letter-spacing:-.03em;margin:4px 0 14px}.i{font:16px/1.7 'IBMPlexSansKR-Regular';color:#3a3f52}
    .toc{margin-top:30px}.tc{display:flex;align-items:baseline;gap:8px;font:26px/1.55 'NanumPenScript-Regular';color:#2b3a67}.tc i{flex:1;border-bottom:1.5px dotted #9aa0b5}
    .sig{margin-top:22px;font:13px 'IBMPlexSansKR-Medium';color:#6a6e7c}
    .hw{font:30px/1.15 'NanumPenScript-Regular';color:#d0402b}.hw2{font:28px 'NanumPenScript-Regular';color:#2b3a67}
    .pencil{width:420px;height:16px;background:linear-gradient(90deg,#e9c46a 0 88%,#d9b382 88% 96%,#333 96%);border-radius:2px;transform:rotate(-4deg);box-shadow:0 4px 6px rgba(0,0,0,.3)}
    .clip{width:34px;height:110px;border:4px solid #9aa3ab;border-radius:18px;transform:rotate(8deg)}'''
    page('notes-1-스케치북', body + grain_layer(.6), css, '#3c3733')

# ---------- 2. 도서 카드 ----------
def n2():
    cards = ''
    pos = [(470, 70), (790, 60), (1110, 80), (470, 360), (790, 350), (1110, 370), (630, 650)]
    for i, p in enumerate(P):
        x, y = pos[i]; tilt = [-1.2, .8, -.5, 1.1, -.9, .6, -.4][i]
        cards += f'''<div class="cd" style="left:{x}px;top:{y}px;transform:rotate({tilt}deg)"><div class="call">DEV<br>00{i+1}<br>{p['en'][:3].upper()}</div>
        <div class="body"><div class="nm">{p['name']}</div><div class="ln">{p['ko']} — {p['en']}</div><div class="ln">{esc(p['ui'][1])} / {esc(p['ui'][2])}</div><div class="ln">지은이: {NAME}</div></div>
        <div class="st" style="transform:rotate({[-8,6,-4,9,-6,5,-7][i]}deg)">완성</div></div>'''
    body = f'''<div class="abs" style="left:64px;top:80px;width:360px"><div class="k">도서 목록 카드</div><div class="t">{NAME}<br>소장 목록</div>
    <div class="i">{nl(INTRO)}<br><br>카드 한 장에 도구 한 가지.<br>모두 일곱 장입니다.</div></div>{cards}
    <div class="abs" style="left:64px;bottom:50px;font:13px 'CourierPrime-Regular';color:#6b6252">소프트웨어 개발자 {NAME} · GitHub</div>
    <div class="abs cd big" style="left:950px;top:650px;transform:rotate(1.4deg)"><div class="body" style="padding-left:24px"><div class="nm" style="font-size:22px">새 카드</div><div class="ln">다음 도구는 여기에 적힙니다.</div><div class="ln">&nbsp;</div><div class="ln">&nbsp;</div></div></div>'''
    css = '''.cd{position:absolute;width:300px;height:240px;background:#fbf8ef;box-shadow:0 2px 0 #e2dccb,0 10px 20px rgba(60,40,20,.18);display:flex;
    background-image:repeating-linear-gradient(180deg,transparent 0 27px,#bcd0e6 27px 28px);background-position:0 58px}
    .cd:before{content:'';position:absolute;left:0;right:0;top:56px;height:2px;background:#d9534f}
    .cd:after{content:'';position:absolute;left:50%;bottom:14px;width:16px;height:16px;margin-left:-8px;border-radius:50%;background:#efe9dc;box-shadow:inset 0 1px 2px rgba(0,0,0,.25)}
    .call{width:62px;padding:16px 0 0 14px;font:13px/1.5 'CourierPrime-Bold';color:#3c3a34;border-right:1px solid #d9534f}
    .body{padding:16px 14px 0 12px;font-family:'CourierPrime-Regular';color:#2a2824;flex:1}.nm{font:21px/28px 'IBMPlexSansKR-Bold';height:40px}.ln{font:13.5px/28px 'IBMPlexSansKR-Regular'}
    .st{position:absolute;right:16px;bottom:24px;font:15px 'IBMPlexSansKR-Bold';color:#6a3fa0;border:2px solid #6a3fa0;padding:2px 10px;border-radius:4px;opacity:.75;filter:url(#ink)}
    .big .ln{color:#9a9384}
    .k{font:14px 'CourierPrime-Bold';color:#d9534f;letter-spacing:.1em}.t{font:58px/1.1 'NotoSerifKR-W900';color:#2a2824;margin:10px 0 22px;letter-spacing:-.03em}.i{font:15px/1.75 'IBMPlexSansKR-Regular';color:#4b463c}'''
    page('notes-2-도서카드', body + grain_layer(.8), css, '#e7dfcf')

# ---------- 3. 밀착 인화지 ----------
def n3():
    bgs = ['#c9d6e8', '#f0d2b4', '#cfe8dc', '#e2d4ef', '#eeeac4', '#f2cfd8', '#cde8ee']
    strips = ''
    rows = [[0, 1, 2, 3], [4, 5, 6, None]]
    for r, row in enumerate(rows):
        y = 200 + r * 330; frames = ''
        for c, i in enumerate(row):
            x = 30 + c * 300
            if i is None:
                frames += f'<div class="fr" style="left:{x}px;background:#111"></div>'; continue
            p = P[i]
            frames += f'''<div class="fr" style="left:{x}px;background:{bgs[i]}"><div style="position:absolute;left:24px;top:40px;transform:rotate({[-3,2,-2,3,-2,2,-3][i]}deg)">{ui_card(p, 190)}</div>
            <div class="cap">{p['name']}</div></div><div class="code" style="left:{x+8}px">{i+1}A ▸</div>'''
        strips += f'<div class="abs strip" style="left:{120 + (r*40)}px;top:{y}px;transform:rotate({[-.6,.5][r]}deg)">{frames}</div>'
    body = f'''<div class="abs" style="left:120px;top:56px"><div class="tape">{NAME} · 작업 노트 · 롤 1</div></div>
    <div class="abs i" style="right:90px;top:60px;text-align:right">{nl(INTRO)}</div>{strips}
    <svg class="abs" style="left:0;top:0" width="{W}" height="{H}"><ellipse cx="{120+30+300*1+130}" cy="{200+130}" rx="160" ry="150" fill="none" stroke="#e0281e" stroke-width="5" opacity=".85" transform="rotate(-6 580 330)"/>
    <path d="M760,160 l60,-40" stroke="#e0281e" stroke-width="4"/></svg>
    <div class="abs hw" style="left:830px;top:90px">이거! 제일 자신 있음</div>
    <div class="abs" style="left:120px;bottom:40px;font:13px 'SpaceMono-Regular';color:#777">소프트웨어 개발자 {NAME} · GitHub</div>'''
    css = '''.strip{width:1230px;height:290px;background:#121212;padding:0;box-shadow:0 6px 14px rgba(0,0,0,.25)}
    .strip:before,.strip:after{content:'';position:absolute;left:0;right:0;height:14px;background:repeating-linear-gradient(90deg,transparent 0 14px,#f0eee8 14px 26px,transparent 26px 34px)}
    .strip:before{top:8px}.strip:after{bottom:8px}
    .fr{position:absolute;top:34px;width:270px;height:222px;overflow:hidden}.cap{position:absolute;left:12px;bottom:10px;font:16px 'IBMPlexSansKR-Bold';color:#1f2233}
    .code{position:absolute;bottom:-2px;font:11px 'SpaceMono-Bold';color:#e8902a;letter-spacing:.08em}
    .tape{background:rgba(240,234,214,.9);padding:10px 22px;font:28px 'NanumPenScript-Regular';color:#222;transform:rotate(-1.5deg);box-shadow:0 1px 3px rgba(0,0,0,.12)}
    .i{font:16px/1.7 'IBMPlexSansKR-Regular';color:#333}.hw{font:34px 'NanumPenScript-Regular';color:#e0281e;transform:rotate(-4deg)}'''
    page('notes-3-밀착인화지', body + grain_layer(.6), css, '#f2f1ec')

# ---------- 4. 벽에 붙인 사진 ----------
def n4():
    bgs = ['#3c6df0', '#f08a3c', '#2fae84', '#9b6cf0', '#e0c72f', '#f06c8a', '#2fb4d0']
    specs = [(70, 70, 330, -3), (470, 50, 260, 2), (800, 80, 260, -1.5), (1130, 60, 250, 3), (90, 520, 260, 2.5), (930, 500, 290, -2), (1230, 560, 170, 4)]
    ph = ''
    for i, (x, y, w, t) in enumerate(specs):
        p = P[i]; hgt = int(w * 1.18); inner = w - 24
        pin = f'<div class="pin" style="left:{w/2-9}px"></div>' if i % 3 != 1 else f'<div class="tp"></div>'
        ph += f'''<div class="ph" style="left:{x}px;top:{y}px;width:{w}px;height:{hgt}px;transform:rotate({t}deg)">{pin}
        <div class="img" style="background:{bgs[i]};height:{inner}px"><div style="transform:rotate({-t*1.5:.1f}deg)">{ui_card(p, int(inner*.72), scale=max(.75, inner/300))}</div></div>
        <div class="cap" style="font-size:{max(22, w/9):.0f}px">{p['name']}</div></div>'''
    body = f'''{ph}<div class="abs note" style="left:480px;top:500px;transform:rotate(-1deg)"><div class="k">개발자의 메모</div><div class="t">{NAME}</div>
    <div class="i">{nl(INTRO)}</div><div class="s">사진을 누르면 프로젝트가 열려요 · GitHub</div></div>'''
    css = '''.ph{position:absolute;background:#fdfcf8;padding:12px 12px 0;box-shadow:0 1px 1px rgba(0,0,0,.08),0 12px 20px rgba(30,40,60,.18)}
    .img{display:grid;place-items:center;overflow:hidden}.cap{font-family:'NanumPenScript-Regular';color:#22252e;padding:6px 4px 0;line-height:1}
    .pin{position:absolute;top:-8px;width:18px;height:18px;border-radius:50%;background:#d8352a;box-shadow:inset -3px -3px 0 rgba(0,0,0,.2),0 3px 4px rgba(0,0,0,.3);z-index:2}
    .tp{position:absolute;top:-12px;left:30%;width:90px;height:24px;background:rgba(235,228,205,.85);transform:rotate(-4deg);z-index:2}
    .note{width:420px;background:#fff;padding:26px 28px;box-shadow:0 12px 20px rgba(30,40,60,.18);border-top:6px solid #22252e}
    .k{font:13px 'IBMPlexSansKR-Bold';color:#d8352a;letter-spacing:.08em}.t{font:64px 'NotoSansKR-W900';letter-spacing:-.05em;color:#22252e}.i{font:17px/1.65 'IBMPlexSansKR-Medium';color:#3b3f4a;margin:6px 0 14px}.s{font:13px 'IBMPlexSansKR-Regular';color:#7a7e88}'''
    page('notes-4-벽사진', body + grain_layer(.5), css, '#dfe3e6')

# ---------- 5. 물건 스크랩 ----------
def n5():
    objs = f'''
    <div class="abs ob rc" style="left:60px;top:250px;transform:rotate(-3deg) scale(1.25)"><div class="rh">온결은행</div><div class="rl">AI 금융 영수증</div><div class="rr"><span>이번 달 지출</span><b>320,000원</b></div>
      <div class="rr"><span>온결 AI 요약</span><span>완료</span></div><div class="rd">— 01 · 온결은행 —</div></div>
    <div class="abs ob dc" style="left:390px;top:170px;transform:rotate(2deg) scale(1.25)"><div class="dh">제8조 (대금 지급)</div><div class="dl">갑은 을에게 <mark>지급 기한</mark>까지 대금을 지급한다.</div><div class="dl" style="opacity:.45">① ─────────── ② ───────</div>
      <div class="dt">02 · 계약 의무 관리 · 검토 대기</div></div>
    <div class="abs ob ap" style="left:795px;top:140px;transform:rotate(-2deg) scale(1.25)"><div class="ah">케어플로우</div><div class="al">외래 접수팀</div><div class="ab">예약 변경 요청</div><div class="al">환자 문의 · 03</div></div>
    <div class="abs ob ev" style="left:1040px;top:340px;transform:rotate(3deg) scale(1.25)"><div class="ef"></div><div class="es">D-365</div><div class="eh">나에게 보내는 편지</div><div class="el">04 · 타임 라일락 · 개봉까지</div></div>
    <div class="abs ob cs" style="left:420px;top:610px;transform:rotate(-1.5deg) scale(1.25)"><span class="cn">05</span> TokSnip <span class="cm">// 선택 영역 요약 → 토큰 최적화</span></div>
    <div class="abs ob bb" style="left:1060px;top:650px;transform:rotate(4deg) scale(1.25)">오늘은 뭐 할까?<div class="bt">06 · 모루 · 대화하기</div></div>
    <div class="abs ob lv" style="left:760px;top:770px;transform:rotate(-3deg) scale(1.25)"><span class="dot"></span>LIVE<div class="lt">화면 공유 중 &lt;/&gt;</div><div class="ll">07 · Classroom Live</div></div>'''
    body = f'''<div class="abs torn" style="left:40px;top:40px;transform:rotate(-1.5deg)">{NAME}</div>
    <div class="abs sub" style="left:56px;top:170px">일곱 개의 물건으로 보는 작업</div>{objs}
    <div class="abs i" style="left:70px;top:720px;width:340px">{nl(INTRO)}</div>
    <div class="abs" style="left:70px;bottom:44px;font:13px 'IBMPlexSansKR-Bold';color:#5a5040">소프트웨어 개발자 {NAME} · GitHub</div>'''
    css = '''.ob{transform-origin:0 0;box-shadow:0 8px 16px rgba(40,30,20,.22)}
    .torn{background:#111;color:#f3ecdf;font:96px/1 'BlackHanSans-Regular';padding:14px 30px 18px;clip-path:polygon(0 4%,8% 0,22% 3%,41% 0,60% 4%,79% 1%,100% 5%,98% 94%,84% 100%,63% 96%,40% 100%,20% 95%,3% 100%)}
    .sub{font:22px 'GowunBatang-Bold';color:#2a2418;background:#f3ecdf;padding:4px 10px}
    .rc{width:240px;background:#fff;padding:18px 16px 26px;font-family:'CourierPrime-Regular';clip-path:polygon(0 0,100% 0,100% 96%,92% 100%,84% 96%,76% 100%,68% 96%,60% 100%,52% 96%,44% 100%,36% 96%,28% 100%,20% 96%,12% 100%,4% 96%,0 100%)}
    .rh{font:24px 'IBMPlexSansKR-Bold';text-align:center}.rl{font:12px 'IBMPlexSansKR-Regular';text-align:center;color:#666;border-bottom:1px dashed #999;padding-bottom:8px;margin-bottom:8px}
    .rr{display:flex;justify-content:space-between;font:14px/2 'IBMPlexSansKR-Regular'}.rr b{font:20px 'IBMPlexSansKR-Bold'}.rd{text-align:center;font:12px 'CourierPrime-Regular';color:#888;margin-top:10px}
    .dc{width:300px;background:#f9f7f1;padding:22px 20px;border-left:5px solid #c9a24a}.dh{font:20px 'NotoSerifKR-W900'}.dl{font:15px/1.8 'NotoSerifKR-W400';margin-top:8px}.dl mark{background:#ffe36e;padding:0 2px}.dt{font:12px 'IBMPlexSansKR-Bold';color:#8b6b22;margin-top:12px}
    .ap{width:260px;background:#e8f3ee;border:2px solid #2f8f6b;border-radius:10px;padding:16px 18px}.ah{font:14px 'IBMPlexSansKR-Bold';color:#2f8f6b}.ab{font:28px 'IBMPlexSansKR-Bold';margin:8px 0;color:#16382b}.al{font:13px 'IBMPlexSansKR-Regular';color:#3b6b58}
    .ev{width:300px;height:200px;background:#cbb6e6;padding:70px 20px 0;overflow:hidden}.ef{position:absolute;left:0;top:0;width:100%;height:100%;background:linear-gradient(160deg,transparent 49.5%,#b9a1d9 50%) ,linear-gradient(200deg,transparent 49.5%,#b9a1d9 50%);opacity:.6}
    .es{position:absolute;right:16px;top:14px;border:2px dashed #5b3d8a;padding:6px 8px;font:18px 'SpaceMono-Bold';color:#5b3d8a}.eh{position:relative;font:24px 'NanumPenScript-Regular';font-size:34px;color:#2e1e48}.el{position:relative;font:12px 'IBMPlexSansKR-Bold';color:#4a3270}
    .cs{background:#1d1f27;color:#e7e3d6;font:20px 'SpaceMono-Bold';padding:14px 20px;white-space:nowrap}.cn{color:#f2b33d}.cm{color:#8fd19e;font-family:'SpaceMono-Regular';font-size:16px}
    .bb{background:#ff8fab;color:#2a1018;font:30px 'IBMPlexSansKR-Bold';padding:20px 26px;border-radius:28px 28px 28px 4px}.bt{font:12px 'IBMPlexSansKR-Bold';margin-top:6px;opacity:.75}
    .lv{background:#111;color:#fff;font:34px 'Unbounded-W800';padding:14px 22px;border:4px solid #f2f2f2;outline:2px solid #111}.dot{display:inline-block;width:16px;height:16px;border-radius:50%;background:#ff3b30;margin-right:10px}
    .lt{font:16px 'IBMPlexSansKR-Bold';margin-top:4px}.ll{font:12px 'IBMPlexSansKR-Regular';opacity:.7;margin-top:2px}
    .i{font:17px/1.7 'GowunBatang-Bold';color:#2a2418}'''
    page('notes-5-물건스크랩', body + grain_layer(.9), css, '#e4d9c3')

if __name__ == '__main__':
    n1(); n2(); n3(); n4(); n5()
