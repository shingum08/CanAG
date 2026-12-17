"""포트폴리오 주제에서 새로 출발한 시안 1~5(12/17 오후): 바탕화면 · 공구 벽 · 하루 시계 · 커밋 그래프 · 질문과 답."""
import math, random
from base import *

C7 = ['#2f6bff', '#c8962c', '#1f9e7a', '#9a6ad8', '#ff6a3d', '#5a5a66', '#e0435c']

def icon(i, s=64):
    """프로젝트마다 다른 앱 아이콘(둥근 네모 + 단순 기호)."""
    c = C7[i]; k = s / 64
    glyph = [
        f'<circle cx="32" cy="40" r="11" fill="#fff"/><circle cx="32" cy="32" r="11" fill="#fff" opacity=".8"/><circle cx="32" cy="24" r="11" fill="#fff" opacity=".6"/>',
        f'<rect x="19" y="13" width="26" height="36" rx="3" fill="#fff"/><path d="M24 33 l6 6 11-13" stroke="{c}" stroke-width="4" fill="none" stroke-linecap="round"/>',
        f'<rect x="27" y="14" width="10" height="36" rx="2" fill="#fff"/><rect x="14" y="27" width="36" height="10" rx="2" fill="#fff"/>',
        f'<rect x="14" y="20" width="36" height="26" rx="3" fill="#fff"/><path d="M14 22 L32 36 L50 22" stroke="{c}" stroke-width="3" fill="none"/><circle cx="46" cy="18" r="6" fill="#f3d0ff"/>',
        f'<circle cx="22" cy="42" r="7" fill="none" stroke="#fff" stroke-width="4"/><circle cx="42" cy="42" r="7" fill="none" stroke="#fff" stroke-width="4"/><path d="M26 37 L44 14 M38 37 L20 14" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
        f'<path d="M12 26 h40 l-6 8 h-8 v10 h6 v6 h-24 v-6 h6 v-10 h-14z" fill="#fff"/><circle cx="26" cy="22" r="2.4" fill="#fff"/><circle cx="38" cy="22" r="2.4" fill="#fff"/>',
        f'<rect x="12" y="16" width="40" height="28" rx="3" fill="none" stroke="#fff" stroke-width="4"/><path d="M28 24 l10 6 -10 6z" fill="#fff"/><rect x="24" y="48" width="16" height="4" fill="#fff"/>',
    ][i]
    return f'<svg width="{s}" height="{s}" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="{c}"/><rect width="64" height="32" rx="15" fill="#fff" opacity=".08"/>{glyph}</svg>'

# ---------- 1. 바탕화면 ----------
def f1():
    desk = ''.join(f'<div class="di" style="top:{60 + k*112}px">{icon(k, 60)}<span>{P[k]["name"]}</span></div>' for k in range(7))
    dock = ''.join(f'<div class="dk">{icon(k, 54)}</div>' for k in range(7))
    win1 = f'''<div class="abs win" style="left:120px;top:120px;width:560px;height:520px"><div class="bar"><i></i><i></i><i></i><span>온결은행</span></div>
      <div style="padding:30px 34px"><div class="w-k">온결 AI · 12월</div><div class="w-s">이번 달 지출</div><div class="w-n">320,000<small>원</small></div>
      <div class="bars">{''.join(f'<div style="height:{h}px;background:{"#2f6bff" if j == 4 else "#d8e2ff"}"></div>' for j, h in enumerate([60, 90, 50, 120, 160, 80, 110, 70]))}</div>
      <div class="ask">온결 AI에게 물어보기 →</div></div></div>'''
    win2 = f'''<div class="abs win" style="left:640px;top:360px;width:560px;height:380px"><div class="bar"><i></i><i></i><i></i><span>README.md — {NAME}</span></div>
      <div class="md"><div class="h">안녕하세요, {NAME}입니다.</div><p>{INTRO.replace(chr(10), ' ')}</p>
      <p class="li">{''.join(f'<span>{p["name"]}</span>' for p in P)}</p><p class="ft">바탕화면 아이콘을 두 번 누르면 열려요 · GitHub</p></div></div>'''
    moru = f'''<div class="abs" style="left:1060px;top:258px"><div class="bub">오늘은 뭐 할까?</div><svg width="110" height="100" viewBox="0 0 64 58">
      <path d="M2 14 h60 l-8 10 h-10 v14 h8 v8 h-40 v-8 h8 v-14 h-18z" fill="#5a5a66"/><circle cx="24" cy="20" r="3" fill="#fff"/><circle cx="40" cy="20" r="3" fill="#fff"/><path d="M28 27 q4 3 8 0" stroke="#fff" stroke-width="2" fill="none"/></svg></div>'''
    body = f'''<div class="abs menu"><b>{NAME}</b><span>파일</span><span>프로젝트</span><span>연락하기</span><span class="r">GitHub &nbsp; 오후 2:02</span></div>
    <div class="abs" style="right:28px;top:40px;width:110px">{desk}</div>{win1}{win2}{moru}<div class="abs dock">{dock}</div>'''
    css = '''.menu{left:0;top:0;width:100%;height:32px;background:rgba(250,248,242,.86);display:flex;align-items:center;gap:22px;padding:0 18px;font:14px 'IBMPlexSansKR-Medium';color:#222}.menu b{font-family:'IBMPlexSansKR-Bold'}.menu .r{margin-left:auto}
    .di{position:absolute;right:0;width:110px;text-align:center;font:12.5px 'IBMPlexSansKR-Bold';color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.5)}.di span{display:block;margin-top:4px}
    .win{background:#fbfaf7;border-radius:12px;box-shadow:0 30px 60px rgba(0,0,0,.35),0 0 0 1px rgba(0,0,0,.08);overflow:hidden}
    .bar{height:36px;background:#ecebe6;display:flex;align-items:center;gap:7px;padding:0 14px;font:13px 'IBMPlexSansKR-Bold';color:#555}.bar i{width:12px;height:12px;border-radius:50%;background:#d0cec6}.bar span{margin-left:10px}
    .w-k{font:14px 'IBMPlexSansKR-Bold';color:#2f6bff}.w-s{font:18px 'IBMPlexSansKR-Medium';color:#444;margin-top:18px}.w-n{font:72px 'IBMPlexSansKR-Bold';letter-spacing:-.03em;color:#111}.w-n small{font-size:30px;margin-left:4px}
    .bars{display:flex;align-items:flex-end;gap:10px;height:170px;margin-top:20px}.bars div{flex:1;border-radius:4px}.ask{margin-top:26px;font:15px 'IBMPlexSansKR-Bold';color:#2f6bff}
    .md{padding:28px 34px;font:16px/1.75 'IBMPlexSansKR-Regular';color:#333}.md .h{font:30px 'NotoSerifKR-W900';color:#111;margin-bottom:10px}.li span{display:inline-block;margin:0 8px 6px 0;padding:2px 10px;border:1px solid #bbb;border-radius:14px;font-size:13px}.ft{font-size:13px;color:#888;margin-top:8px}
    .bub{background:#fff;border-radius:16px 16px 16px 4px;padding:8px 14px;font:15px 'IBMPlexSansKR-Bold';margin:0 0 6px 50px;box-shadow:0 6px 14px rgba(0,0,0,.2)}
    .dock{left:50%;bottom:18px;transform:translateX(-50%);display:flex;gap:12px;padding:10px 14px;background:rgba(255,255,255,.22);border-radius:22px;backdrop-filter:blur(8px)}'''
    page('fresh-01-바탕화면', body, css, 'radial-gradient(circle at 30% 20%,#3d6b5c,#1f3a33 70%)')

# ---------- 2. 공구 벽 ----------
TOOLS = {  # 64칸 기준 실루엣
    0: '<rect x="14" y="6" width="36" height="52" rx="5"/><rect x="20" y="12" width="24" height="12" rx="2" fill="#000" opacity=".25"/>' + ''.join(f'<rect x="{20 + (k % 3) * 9}" y="{30 + (k // 3) * 8}" width="6" height="5" rx="1" fill="#000" opacity=".25"/>' for k in range(9)),
    1: '<path d="M24 4 h16 v26 l6 8 v8 h-28 v-8 l6 -8z"/><rect x="14" y="50" width="36" height="8" rx="2"/>',
    2: '<path d="M18 4 v22 a14 14 0 0 0 28 0 v-22" fill="none" stroke-width="5"/><path d="M32 40 v8 a8 8 0 0 0 16 0 v-6" fill="none" stroke-width="5"/><circle cx="48" cy="38" r="6"/>',
    3: '<path d="M16 4 h32 v4 l-12 20 v8 l12 20 v4 h-32 v-4 l12 -20 v-8 l-12 -20z"/>',
    4: '<circle cx="18" cy="48" r="9" fill="none" stroke-width="5"/><circle cx="46" cy="48" r="9" fill="none" stroke-width="5"/><path d="M22 40 L48 4 M42 40 L16 4" stroke-width="5"/>',
    5: '<path d="M2 16 h60 l-10 12 h-12 v14 h10 v10 h-44 v-10 h10 v-14 h-24z"/>',
    6: '<rect x="22" y="4" width="20" height="30" rx="10"/><path d="M14 26 a18 18 0 0 0 36 0" fill="none" stroke-width="4"/><rect x="30" y="44" width="4" height="12"/><rect x="20" y="56" width="24" height="4"/>',
}
TOOL_NAME = ['계산기', '도장', '청진기', '모래시계', '가위', '모루', '마이크']
def f2():
    holes = '<pattern id="hp" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="14" cy="14" r="3.2" fill="#8a6a43"/></pattern>'
    spots = [(120, 210, 190), (400, 150, 170), (650, 230, 200), (930, 140, 170), (1180, 220, 180), (260, 560, 230), (620, 590, 180), (900, 560, 180)]
    g = ''; labels = ''
    for i, (x, y, s) in enumerate(spots):
        if i == 7:
            g += f'<g transform="translate({x},{y}) scale({s/64})" fill="none" stroke="#3a2a1a" stroke-width="1.2" stroke-dasharray="3 3"><rect x="10" y="6" width="44" height="52" rx="8"/></g>'
            labels += f'<div class="abs lb" style="left:{x}px;top:{y+s+10}px;width:{s}px;opacity:.6">다음 도구<br><small>만드는 중</small></div>'; continue
        t = TOOLS[i]
        g += f'<g transform="translate({x+5},{y+7}) scale({s/64})" fill="#2c1f12" stroke="#2c1f12" opacity=".28">{t}</g>'
        g += f'<g transform="translate({x},{y}) scale({s/64})" fill="{C7[i]}" stroke="{C7[i]}">{t}</g>'
        labels += f'<div class="abs lb" style="left:{x}px;top:{y+s+10}px;width:{s}px"><span class="tape">{TOOL_NAME[i]}</span>{P[i]["name"]}<br><small>{P[i]["ko"]} · {esc(P[i]["ui"][1])}</small></div>'
    svg = f'<svg class="abs" style="left:0;top:0" width="{W}" height="{H}"><defs>{holes}</defs><rect width="100%" height="100%" fill="url(#hp)"/>{g}</svg>'
    body = f'''{svg}{labels}<div class="abs sign" style="left:1140px;top:560px"><div class="s1">도구를 만드는 사람</div><div class="s2">{NAME}</div><div class="s3">{nl(INTRO)}</div><div class="s4">GitHub</div></div>'''
    css = '''.lb{text-align:center;font:19px/1.25 'GothicA1-Black';color:#2a1d10}.lb small{font:12.5px 'GothicA1-Bold';color:#5a4126}
    .tape{display:block;margin:0 auto 6px;width:max-content;background:#f2e6c8;padding:1px 10px;font:12px 'GothicA1-Bold';color:#6b4f2a;transform:rotate(-2deg)}
    .sign{width:250px;background:#1d1d1d;color:#f4efe2;padding:22px 22px 18px;box-shadow:0 10px 20px rgba(0,0,0,.3)}.s1{font:14px 'GothicA1-Bold';color:#f2b632}.s2{font:56px 'BlackHanSans-Regular';margin:4px 0 10px}.s3{font:14px/1.6 'GothicA1-Regular';color:#cfc8b8}.s4{margin-top:12px;font:13px 'GothicA1-Bold';color:#f2b632}'''
    page('fresh-02-공구벽', body + grain_layer(.9), css, '#c69c6d')

# ---------- 3. 하루 24시간 ----------
def f3():
    cx, cy, R = 470, 490, 330
    slots = [(7.5, 8.5, 5), (9, 11, 6), (11.5, 12.5, 0), (13.5, 15, 1), (15.5, 17, 2), (20, 22, 4), (23, 23.9, 3)]
    def pt(h, r): a = (h / 24) * 2 * math.pi - math.pi / 2; return cx + r * math.cos(a), cy + r * math.sin(a)
    g = f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="none" stroke="#1c1c1c" stroke-width="2"/><circle cx="{cx}" cy="{cy}" r="{R-90}" fill="none" stroke="#1c1c1c" stroke-width=".8"/>'
    for h in range(24):
        x1, y1 = pt(h, R); x2, y2 = pt(h, R - (18 if h % 6 == 0 else 9)); g += f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#1c1c1c" stroke-width="{2 if h % 6 == 0 else 1}"/>'
        if h % 3 == 0: tx, ty = pt(h, R + 26); g += f'<text x="{tx}" y="{ty+5}" text-anchor="middle" class="hr">{h}</text>'
    for a, b, i in slots:
        x1, y1 = pt(a, R - 8); x2, y2 = pt(b, R - 8); x3, y3 = pt(b, R - 82); x4, y4 = pt(a, R - 82); lg = 1 if b - a > 12 else 0
        g += f'<path d="M{x1},{y1} A{R-8},{R-8} 0 {lg},1 {x2},{y2} L{x3},{y3} A{R-82},{R-82} 0 {lg},0 {x4},{y4}Z" fill="{C7[i]}"/>'
        mx, my = pt((a + b) / 2, R - 45); nm = P[i]['name']
        lx, ly = pt((a + b) / 2, R + 70); anchor = 'start' if lx > cx + 20 else 'end' if lx < cx - 20 else 'middle'
        g += f'<line x1="{pt((a+b)/2, R+4)[0]}" y1="{pt((a+b)/2, R+4)[1]}" x2="{pt((a+b)/2, R+48)[0]}" y2="{pt((a+b)/2, R+48)[1]}" stroke="#1c1c1c" stroke-width=".8"/>'
        g += f'<text x="{lx}" y="{ly}" text-anchor="{anchor}" class="nm">{esc(nm)}</text><text x="{lx}" y="{ly+18}" text-anchor="{anchor}" class="ui">{esc(P[i]["ui"][1])}</text>'
    g += f'<text x="{cx}" y="{cy-14}" text-anchor="middle" class="c1" dy="-40">도구로 보는</text><text x="{cx}" y="{cy+34}" text-anchor="middle" class="c2">하루</text>'
    svg = f'<svg class="abs" style="left:0;top:0" width="{W}" height="{H}">{g}</svg>'
    rows = ''.join(f'<div class="r"><i style="background:{C7[i]}"></i><b>{a:05.2f}</b>'.replace('.50', ':30').replace('.00', ':00').replace('.90', ':54') + f'<span>{P[i]["name"]}</span><em>{esc(P[i]["ui"][1])}</em></div>' for a, b, i in sorted(slots))
    body = f'''{svg}<div class="abs" style="left:960px;top:90px;width:420px"><div class="k">{NAME} · 소프트웨어 개발자</div><div class="t">생활에 쓰이는<br>일곱 가지 도구</div>
    <div class="i">아침에 말을 거는 펫부터 밤에 쓰는 편지까지,<br>하루 동안 손이 가는 순서로 늘어놓았어요.</div><div class="tb">{rows}</div><div class="f">시간은 예시예요 · GitHub</div></div>'''
    css = '''.hr{font:14px 'SpaceGrotesk-W700';fill:#1c1c1c}.nm{font:19px 'IBMPlexSansKR-Bold';fill:#1c1c1c}.ui{font:13px 'IBMPlexSansKR-Regular';fill:#555}
    .c1{font:22px 'IBMPlexSansKR-Medium';fill:#1c1c1c}.c2{font:62px 'NotoSerifKR-W900';fill:#1c1c1c}
    .k{font:14px 'IBMPlexSansKR-Bold';color:#e0435c}.t{font:46px/1.15 'NotoSerifKR-W900';color:#1c1c1c;margin:8px 0 14px;letter-spacing:-.02em}.i{font:15px/1.7 'IBMPlexSansKR-Regular';color:#444}
    .tb{margin-top:26px;border-top:1.5px solid #1c1c1c}.r{display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid #d6d1c4;font:15px 'IBMPlexSansKR-Medium'}
    .r i{width:12px;height:12px;border-radius:50%}.r b{font:14px 'SpaceGrotesk-W700';width:54px}.r span{font-family:'IBMPlexSansKR-Bold';width:130px}.r em{font-style:normal;color:#666;font-size:13.5px}.f{margin-top:14px;font:12.5px 'IBMPlexSansKR-Regular';color:#888}'''
    page('fresh-03-하루시계', body + grain_layer(.4), css, '#f4f1ea')

# ---------- 4. 커밋 그래프 ----------
def f4():
    lanes = [0, 1, 2, 1, 3, 2, 1]; x0, y0, dy, dx = 110, 190, 96, 34
    cols = ['#1c1c1c', '#2f6bff', '#e0435c', '#1f9e7a']
    g = f'<line x1="{x0}" y1="{y0-40}" x2="{x0}" y2="{y0+dy*7+10}" stroke="{cols[0]}" stroke-width="4"/>'
    txt = ''
    for k, i in enumerate(range(6, -1, -1)):
        y = y0 + k * dy; ln = lanes[i]; x = x0 + ln * dx
        if ln:
            g += f'<path d="M{x0},{y+dy*.75} C{x0},{y+dy*.5} {x},{y+dy*.55} {x},{y+dy*.3} L{x},{y-dy*.1} C{x},{y-dy*.3} {x0},{y-dy*.28} {x0},{y-dy*.5}" fill="none" stroke="{cols[ln]}" stroke-width="4"/>'
        g += f'<circle cx="{x}" cy="{y}" r="10" fill="#f6f4ee" stroke="{cols[ln]}" stroke-width="4"/>'
        p = P[i]
        txt += f'''<div class="abs cm" style="left:{x0 + 4*dx + 30}px;top:{y-26}px"><span class="h">{'%07x' % (0x3f2a9c1 * (i + 3) % 0xfffffff)}</span><span class="tg" style="background:{C7[i]}">{p['name']}</span>
        <span class="m">feat: {esc(p['ui'][1])} — {esc(p['ui'][2])}</span><div class="s">{p['ko']} · {p['en']}</div></div>'''
    svg = f'<svg class="abs" style="left:0;top:0" width="{W}" height="{H}">{g}</svg>'
    body = f'''<div class="abs" style="left:110px;top:52px;right:90px;display:flex;justify-content:space-between;align-items:flex-end">
    <div><div class="pr">$ git log --graph --oneline ~/{NAME_EN.lower().replace(' ', '-')}</div><div class="t">{NAME}의 커밋</div></div><div class="i">{nl(INTRO)}</div></div>
    {svg}{txt}<div class="abs main" style="left:{x0-30}px;top:{y0+dy*7+20}px">main · 첫 커밋부터 지금까지 · GitHub</div>'''
    css = '''.pr{font:15px 'SpaceMono-Regular';color:#777}.t{font:64px 'IBMPlexSansKR-Bold';letter-spacing:-.03em;color:#1c1c1c;margin-top:4px}.i{font:17px/1.6 'IBMPlexSansKR-Medium';color:#333;text-align:right}
    .cm{font:18px 'SpaceMono-Regular';color:#1c1c1c;white-space:nowrap}.h{color:#c8962c;margin-right:14px}.tg{color:#fff;font:15px 'IBMPlexSansKR-Bold';padding:2px 10px;border-radius:12px;margin-right:12px}
    .m{font:22px 'IBMPlexSansKR-Medium'}.s{font:13px 'SpaceMono-Regular';color:#888;margin:4px 0 0 0;padding-left:110px}.main{font:14px 'SpaceMono-Bold';color:#1c1c1c}'''
    page('fresh-04-커밋그래프', body, css, '#f6f4ee')

# ---------- 5. 질문과 답 ----------
def f5():
    Q = ['이번 달에 얼마나 썼지?', '대금 지급 기한이 언제였더라?', '예약을 다른 날로 바꿀 수 있나요?', '1년 뒤의 나에게 편지를 쓰고 싶어', '이 긴 맥락, 토큰 좀 줄여 줄래?', '심심해. 오늘은 뭐 할까?', '선생님 화면이 잘 보이나요?']
    msgs = ''; y = 150
    for i, q in enumerate(Q):
        left = 70 + (i % 2) * 40
        msgs += f'<div class="abs row" style="left:{left}px;top:{y}px"><div class="q">{esc(q)}</div><div class="a" style="border-color:{C7[i]}"><b style="color:{C7[i]}">{P[i]["name"]}</b> {esc(P[i]["ui"][1])} · {esc(P[i]["ui"][2])}</div></div>'
        y += 108
    body = f'''<div class="abs" style="left:70px;top:50px;font:15px 'IBMPlexSansKR-Bold';color:#888">생활 속 질문 7개, 그리고 그 답으로 만든 도구</div>
    {msgs}<div class="abs side" style="right:70px;top:150px;width:330px"><div class="t">{NAME}</div><div class="s">소프트웨어 개발자</div><div class="i">{nl(INTRO)}<br><br>질문이 생기면 도구를 만듭니다.</div><div class="g">GitHub</div></div>'''
    css = '''.row{display:flex;align-items:flex-end;gap:12px}.q{background:#ecebe6;border-radius:22px 22px 22px 6px;padding:14px 22px;font:26px 'IBMPlexSansKR-Bold';color:#1c1c1c;max-width:640px}
    .a{background:#fff;border:2px solid;margin-bottom:-18px;white-space:nowrap;border-radius:22px 22px 6px 22px;padding:10px 18px;font:16px 'IBMPlexSansKR-Medium';color:#333;box-shadow:0 4px 0 rgba(0,0,0,.06)}.a b{font-family:'IBMPlexSansKR-Bold';margin-right:6px}
    .side{border-left:2px solid #1c1c1c;padding-left:26px}.t{font:72px 'NotoSansKR-W900';letter-spacing:-.05em;color:#1c1c1c}.s{font:18px 'IBMPlexSansKR-Bold';color:#e0435c}.i{font:16px/1.7 'IBMPlexSansKR-Regular';color:#444;margin-top:16px}.g{margin-top:24px;font:14px 'IBMPlexSansKR-Bold'}'''
    page('fresh-05-질문과답', body, css, '#f8f7f3')

if __name__ == '__main__':
    f1(); f2(); f3(); f4(); f5()
