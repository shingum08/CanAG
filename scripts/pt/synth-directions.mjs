// PT 합성 '방향(개성)' 층(12/22 오후) — 대표님: "도형 · 위치가 바뀌면 다른 디자인들도 변화된 방향성이 따라와야 한다.
// 단순한 도형놀이 · 색칠놀이는 디자인 프로그램 신뢰도를 떨어뜨린다. AI스러운 디자인 = 개성 없이 다 똑같이 생긴 것."
import { esc } from './ptkit.mjs';
// 덱마다 방향 하나를 먼저 정하고, 판 · 도형 · 쪽 구조 · 글꼴 · 카드 질감 · 제목 굵기가 모두 그 방향을 따른다.
export const DIRECTIONS = {
  editorial: { name: '잡지형(차분)', why: '명조 · 가는 선 · 카드 대신 여백 · 각진 모서리 · 사진 크게',
    frames: ['streak', 'slash', 'folder', 'pillars'], shapes: ['slant', 'block', 'polaroid'], fonts: ['Hahmlet', 'Nanum Myeongjo', 'Gowun Batang'],
    head: (t, p) => `<p style="position:absolute;right:110px;top:150px;font:italic 400 26px '${t.head}';color:${t.ink2}">${esc(p.kick || '')} — ${esc(p.page || '')}</p><h2 style="position:absolute;left:110px;top:96px;font:400 78px '${t.head}';color:${t.ink}">${esc(p.title)}</h2>
      <div style="position:absolute;left:110px;right:110px;top:212px;border-top:1.5px solid ${t.ink}"></div>${p.lead ? `<p style="position:absolute;left:112px;top:236px;width:1300px;font:400 26px '${t.body}';color:${t.ink2}">${esc(p.lead)}</p>` : ''}`,
    card: (t) => `background:transparent;border-top:2px solid ${t.ink};border-radius:0;box-shadow:none`,
    css: (t) => `h1,h2{font-weight:400!important;letter-spacing:-.02em!important} img{filter:saturate(.85) contrast(1.05)}`,
    variants: { cover: ['split', 'center'], contents: ['list2', 'columns'], cards: ['rows'], process: ['timeline', 'stairs'], compare: ['base', 'table'], center: ['pyramid', 'base'], stats: ['strip'], chart: ['area'], photoText: ['right', 'band'], closing: ['left'] } },
  bold: { name: '힘있는형(에너지)', why: '아주 굵은 제목 · 사선 · 화살 · 꽉 찬 사진 · 거대한 숫자 · 굵은 테두리',
    frames: ['bracket', 'slash', 'bar', 'pillars'], shapes: ['slant', 'chevron', 'block', 'diamond'], fonts: ['Black Han Sans', 'Do Hyeon'],
    head: (t, p) => `<div style="position:absolute;left:0;right:0;top:0;height:250px;background:${t.main};clip-path:polygon(0 0,100% 0,100% 72%,0 100%)"></div><p style="position:absolute;left:110px;top:52px;font:800 24px 'Poppins','${t.body}';color:${t.soft};letter-spacing:.12em;text-transform:uppercase">${esc(p.kick || t.brand)}</p>
      <h2 style="position:absolute;left:106px;top:88px;font:400 76px '${t.head}';color:#fff">${esc(p.title)}</h2>${p.lead ? `<p style="position:absolute;left:112px;top:268px;width:1400px;font:500 26px '${t.body}';color:${t.ink2}">${esc(p.lead)}</p>` : ''}`,
    card: (t) => `background:#fff;border-left:12px solid ${t.main};border-radius:0;box-shadow:0 10px 0 ${t.soft}`,
    css: (t) => `h1{letter-spacing:-.02em!important} h2{letter-spacing:-.01em!important}`,
    variants: { cover: ['full', 'split'], contents: ['pillars', 'list2'], cards: ['headband', 'plusJoin'], process: ['arrowBand', 'stairs'], compare: ['panel'], center: ['hub', 'dome'], stats: ['bigLeft'], chart: ['base'], photoText: ['band', 'base'], closing: ['left', 'base'] } },
  soft: { name: '다정형(생활)', why: '둥근 글꼴 · 큰 둥근 모서리 · 부드러운 그림자 · 아치 · 알약',
    frames: ['halo', 'glass', 'sheet', 'folder'], shapes: ['pill', 'orb', 'polaroid'], fonts: ['Jua', 'Gowun Dodum'],
    head: (t, p) => `<p style="position:absolute;left:0;right:0;top:110px;text-align:center"><span style="display:inline-block;background:${t.soft};color:${t.ink};border-radius:30px;padding:6px 26px;font:500 22px '${t.body}'">${esc(p.kick || '')}</span></p>
      <h2 style="position:absolute;left:0;right:0;top:160px;text-align:center;font:400 62px '${t.head}';color:${t.ink}">${esc(p.title)}</h2>${p.lead ? `<p style="position:absolute;left:0;right:0;top:250px;text-align:center;font:400 26px '${t.body}';color:${t.ink2}">${esc(p.lead)}</p>` : ''}`,
    card: (t) => `background:${t.pale};border-radius:36px;box-shadow:0 14px 30px rgba(0,0,0,.06)`,
    css: (t) => `h1,h2{font-weight:400!important}`,
    variants: { cover: ['base', 'center'], contents: ['base', 'columns'], cards: ['base', 'plusJoin'], process: ['base', 'timeline'], compare: ['base'], center: ['dome', 'hub', 'base'], stats: ['base', 'strip'], chart: ['donut', 'area'], photoText: ['base', 'band'], closing: ['base'] } },
  clean: { name: '단정형(제안서)', why: '고딕 · 얇은 테두리 카드 · 표 · 피라미드 · 중심 고리 · 촘촘한 정렬',
    frames: ['bar', 'sheet', 'pillars', 'bracket', 'streak'], shapes: ['ring', 'pill', 'diamond', 'block'], fonts: ['IBM Plex Sans KR', 'Noto Sans KR', 'Gothic A1'],
    card: (t) => `background:#fff;border:2px solid ${t.soft};border-radius:12px;box-shadow:none`,
    css: (t) => `h1,h2{font-weight:700!important;letter-spacing:-.01em!important}`,
    variants: { cover: ['center', 'split'], contents: ['pillars', 'columns'], cards: ['headband', 'rows'], process: ['arrowBand', 'base'], compare: ['table', 'panel'], center: ['hub', 'pyramid'], stats: ['strip', 'base'], chart: ['area', 'donut', 'base'], photoText: ['right'], closing: ['base', 'left'] } },
  collage: { name: '스크랩형(기록)', why: '폴라로이드 · 테이프 · 점선 · 손으로 붙인 듯한 조각',
    frames: ['folder', 'halo', 'sheet'], shapes: ['polaroid', 'diamond'], fonts: ['Jua', 'Do Hyeon', 'Gowun Dodum'],
    head: (t, p) => `<div style="position:absolute;left:96px;top:110px;width:${Math.min(1100, 160 + String(p.title).length * 58)}px;height:104px;background:${t.soft};transform:rotate(-1.5deg)"></div><span style="position:absolute;left:${90 + Math.min(1100, 160 + String(p.title).length * 58) - 60}px;top:96px;width:110px;height:34px;background:${t.accent};opacity:.6;transform:rotate(8deg)"></span>
      <h2 style="position:absolute;left:130px;top:118px;font:400 62px '${t.head}';color:${t.ink}">${esc(p.title)}</h2>${p.lead ? `<p style="position:absolute;left:132px;top:246px;width:1300px;font:400 26px '${t.body}';color:${t.ink2}">${esc(p.lead)}</p>` : ''}`,
    card: (t) => `background:#fff;border:2px dashed ${t.soft2 || t.soft};border-radius:6px;box-shadow:5px 5px 0 ${t.soft}`,
    css: (t) => `h1,h2{font-weight:400!important}`,
    variants: { cover: ['base', 'full'], contents: ['base', 'list2'], cards: ['base', 'rows'], process: ['base', 'timeline'], compare: ['base'], center: ['base', 'dome'], stats: ['base', 'bigLeft'], chart: ['base', 'donut'], photoText: ['base', 'band'], closing: ['base'] } },
};
// 주제마다 어울리는 방향(먼저 나온 것이 가장 어울림)
export const TOPIC_DIRECTIONS = { h1: ['clean', 'soft', 'bold'], h2: ['editorial', 'clean', 'collage'], h3: ['collage', 'soft', 'bold'], h4: ['bold', 'editorial', 'clean'], h5: ['soft', 'clean', 'editorial'], h6: ['soft', 'collage', 'editorial'] };
