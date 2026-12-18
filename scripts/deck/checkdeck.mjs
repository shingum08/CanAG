import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto('file:///home/claude/deck/preview.html'); await p.waitForTimeout(1500);
const r = await p.$$eval('.frame', fs => fs.map(f => {
  const s = f.querySelector('section'); const R = s.getBoundingClientRect(); const bad = []; const small = new Set();
  for (const el of s.querySelectorAll('*')) {
    if (el.tagName === 'ASIDE' || el.closest('aside')) continue;
    const r = el.getBoundingClientRect(); if (!r.width) continue;
    if (r.bottom > R.bottom - 20 || r.right > R.right - 20 || r.left < R.left + 10) bad.push(el.tagName + '.' + el.className + ' b' + Math.round(r.bottom - R.top) + ' r' + Math.round(r.right - R.left));
    if (el.scrollHeight > el.clientHeight + 4 && getComputedStyle(el).overflow !== 'visible') bad.push('clip ' + el.className);
    const t = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (t) { const fs = parseFloat(getComputedStyle(el).fontSize); const c = el.closest('.cap,.sub,.tag,.who,.w,.eyebrow,.k,a,.circ'); if (fs < 37.5 && !c) small.add(Math.round(fs) + ':' + el.textContent.trim().slice(0, 18)); }
  }
  return f.id.slice(2) + (bad.length ? ' OVER ' + bad.slice(0, 3).join(' | ') : '') + (small.size ? ' SMALL ' + [...small].slice(0, 4).join(' | ') : '');
}));
console.log(r.filter(x => x.includes('OVER') || x.includes('SMALL')).join('\n')); await b.close();
