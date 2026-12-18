import { chromium } from 'playwright-core'; import fs from 'fs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto('file:///home/claude/deck/preview.html'); await p.waitForTimeout(1500);
const r = await p.$$eval('.frame', fs => { const out = {};
  for (const f of fs) { const s = f.querySelector('section'); const fit = s.querySelector('.fit'); if (!fit) continue;
    const R = s.getBoundingClientRect(); const cs = getComputedStyle(s); const B = R.bottom - parseFloat(cs.paddingBottom), RR = R.right - parseFloat(cs.paddingRight) + 6;
    fit.style.flex = 'none'; let best = 1;
    for (let z = 1.4; z > 1.01; z -= 0.05) { fit.style.zoom = z; let ok = fit.getBoundingClientRect().bottom <= B + 2;
      if (ok) for (const el of fit.querySelectorAll('*')) { const q = el.getBoundingClientRect(); if (q.width && (q.right > RR || q.bottom > B + 2)) { ok = false; break; } }
      if (ok) { best = Math.floor(z * 100) / 100; break; } }
    fit.style.zoom = ''; fit.style.flex = ''; out[f.id.slice(2)] = best; }
  return out; });
fs.writeFileSync('/home/claude/deck/zoom.json', JSON.stringify(r)); console.log(JSON.stringify(r)); await b.close();
