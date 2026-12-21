// Baseline QA: scroll the whole journey at two viewports, one screenshot per step, console errors, rough fps.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { serve } from './_serve.mjs';
const root = path.resolve(process.argv[2] || '.');
const STEPS = +(process.env.QA_STEPS || 40);
const sizes = [{ name: 'desktop', w: 1440, h: 900, mobile: false }, { name: 'mobile', w: 390, h: 844, mobile: true }];
const { srv, port } = await serve(root);
const exe = process.env.CHROME || '/usr/bin/google-chrome';
const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const report = { root, steps: STEPS, runs: [] };
for (const s of sizes) {
  const ctx = await browser.newContext({ viewport: { width: s.w, height: s.h }, isMobile: s.mobile, hasTouch: s.mobile, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [], warns = [], failed = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); if (m.type() === 'warning') warns.push(m.text().slice(0, 200)); });
  page.on('pageerror', e => errors.push('PAGEERROR ' + String(e).slice(0, 300)));
  page.on('requestfailed', r => failed.push(r.url().slice(0, 120)));
  const dir = `qa/shots/${s.name}`; fs.mkdirSync(dir, { recursive: true });
  const t0 = Date.now();
  await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'load', timeout: 120000 });
  const loadMs = Date.now() - t0;
  await page.waitForTimeout(2500);
  const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const rows = [];
  for (let i = 0; i <= STEPS; i++) {
    const y = Math.round(total * i / STEPS);
    await page.evaluate(y => window.scrollTo(0, y), y);
    await page.waitForTimeout(900);
    const fps = await page.evaluate(() => new Promise(r => { let n = 0; const t = performance.now(); const f = () => { n++; if (performance.now() - t < 1000) requestAnimationFrame(f); else r(n) }; requestAnimationFrame(f) }));
    const label = await page.evaluate(() => (document.querySelector('#fig') || {}).textContent || '');
    await page.screenshot({ path: `${dir}/${String(i).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 70 });
    rows.push({ step: i, scrollY: y, fps, label: label.trim() });
  }
  report.runs.push({ viewport: s.name, loadMs, scrollHeight: total, errors: [...new Set(errors)], warnings: [...new Set(warns)].slice(0, 10), failedRequests: [...new Set(failed)].slice(0, 20), rows });
  await ctx.close();
}
await browser.close(); srv.close();
fs.mkdirSync('qa', { recursive: true });
fs.writeFileSync('qa/report.json', JSON.stringify(report, null, 1));
for (const r of report.runs) {
  const f = r.rows.map(x => x.fps);
  console.log(r.viewport, 'load', r.loadMs + 'ms', 'steps', r.rows.length, 'fps min/avg', Math.min(...f), Math.round(f.reduce((a, b) => a + b, 0) / f.length), 'console errors', r.errors.length);
}
const bad = report.runs.reduce((a, r) => a + r.errors.length, 0);
process.exit(bad ? 1 : 0);
