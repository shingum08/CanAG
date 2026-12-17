import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto('file:///home/claude/deck/pdf.html', { waitUntil: 'networkidle' }).catch(()=>{}); await p.waitForTimeout(2500);
await p.pdf({ path: process.argv[2], width: '1920px', height: '1080px', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
await b.close(); console.log('ok');
