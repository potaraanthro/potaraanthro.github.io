// Baseline QA: plays the whole journey at two viewports.
//   act1   scroll the heartbeat story to the TV
//   act2   press "Skip tape", scroll the drawing board, Nixy, the orrery and the earrings
//   ears   open each earring's sub-page, screenshot it, go back
// A screenshot per step into qa/shots/<viewport>/, console errors, rough fps, qa/report.json and a contact sheet per viewport.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { serve } from './_serve.mjs';
const root = path.resolve(process.argv[2] || '.');
const STEPS = +(process.env.QA_STEPS || 30);
const sizes = [{ name: 'desktop', w: 1440, h: 900, mobile: false }, { name: 'mobile', w: 390, h: 844, mobile: true }];
const only = process.env.QA_ONLY;
const { srv, port } = await serve(root);
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const report = { root, steps: STEPS, runs: [] };
for (const s of sizes.filter(s => !only || s.name === only)) {
  const ctx = await browser.newContext({ viewport: { width: s.w, height: s.h }, isMobile: s.mobile, hasTouch: s.mobile, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [], warns = [], failed = [], notes = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); if (m.type() === 'warning') warns.push(m.text().slice(0, 200)); });
  page.on('pageerror', e => errors.push('PAGEERROR ' + String(e).slice(0, 300)));
  page.on('requestfailed', r => failed.push(r.url().slice(0, 120)));
  const dir = `qa/shots/${s.name}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const rows = []; let n = 0;
  const total = () => page.evaluate(() => window.__VS ? Math.max(0, window.__VS.h - innerHeight) : document.documentElement.scrollHeight - innerHeight);
  const fpsNow = () => page.evaluate(() => new Promise(r => { let c = 0; const t = performance.now(); const f = () => { c++; if (performance.now() - t < 1000) requestAnimationFrame(f); else r(c) }; requestAnimationFrame(f) }));
  const fig = () => page.evaluate(() => ((document.querySelector('#fig') || {}).textContent || '').trim());
  const snap = async (phase, label) => {
    const fps = await fpsNow();
    const name = `${String(n).padStart(3, '0')}-${phase}`;
    await page.screenshot({ path: `${dir}/${name}.jpg`, type: 'jpeg', quality: 70 });
    rows.push({ n, phase, label: label || await fig(), fps }); n++;
  };
  const scrollRange = async (phase, from, to, steps) => {
    for (let i = 0; i <= steps; i++) {
      await page.evaluate(y => window.scrollTo(0, y), Math.round(from + (to - from) * i / steps));
      await page.waitForTimeout(900);
      await snap(phase);
    }
  };
  const t0 = Date.now();
  await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'load', timeout: 120000 });
  const loadMs = Date.now() - t0;
  await page.waitForTimeout(2500);
  // act 1
  let tot = await total();
  await scrollRange('act1', 0, tot, STEPS);
  // act 2: skip the tape (also notes that skipping loses the personalisation)
  let skipped = false;
  try { await page.click('#skipTape', { timeout: 5000 }); skipped = true } catch (e) { notes.push('skipTape not clickable: ' + String(e).slice(0, 100)) }
  await page.waitForTimeout(3500);
  const y0 = await page.evaluate(() => window.scrollY), tot2 = await total();
  await scrollRange('act2', y0, tot2, STEPS);
  await page.waitForTimeout(2500);
  // earrings
  const ears = await page.evaluate(() => [...document.querySelectorAll('.earBtn')].map(e => e.getAttribute('aria-label') || e.title || ''));
  notes.push(`earrings found: ${ears.length}`);
  const earResults = [];
  for (let i = 0; i < ears.length; i++) {
    const pos = await page.evaluate(i => { const e = document.querySelectorAll('.earBtn')[i]; if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.width, r.height] }, i);
    if (!pos || !pos[2]) { earResults.push({ i, name: ears[i], ok: false, why: 'no box' }); continue }
    const before = errors.length;
    try {
      if (s.mobile) await page.touchscreen.tap(pos[0], pos[1]); else await page.mouse.click(pos[0], pos[1]);
      await page.waitForTimeout(6500);
      await snap('ear' + i, ears[i].replace(/: see it in action/, ''));
      const frames = page.frames().length;
      // back to the menu: a button in the page or its frames
      let back = false;
      for (const f of page.frames()) { const b = f.getByText(/back to the menu/i).first(); if (await b.count()) { try { await b.click({ timeout: 2000 }); back = true; break } catch (e) { } } }
      if (!back) { await page.keyboard.press('Escape') }
      await page.waitForTimeout(2500);
      earResults.push({ i, name: ears[i], ok: true, frames, back, newErrors: errors.length - before });
    } catch (e) { earResults.push({ i, name: ears[i], ok: false, why: String(e).slice(0, 120) }) }
  }
  report.runs.push({ viewport: s.name, loadMs, skipped, scrollHeightAct1: tot, scrollHeightAct2: tot2, earrings: earResults, notes, errors: [...new Set(errors)], warnings: [...new Set(warns)].slice(0, 10), failedRequests: [...new Set(failed)].slice(0, 20), rows });
  await ctx.close();
  try { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-pattern_type', 'glob', '-framerate', '1', '-i', `${dir}/*.jpg`, '-vf', `scale=${s.mobile ? 160 : 288}:-1,tile=${s.mobile ? 12 : 8}x${Math.ceil(rows.length / (s.mobile ? 12 : 8))}`, '-frames:v', '1', `qa/sheet-${s.name}.jpg`]) } catch (e) { notes.push('contact sheet failed') }
}
await browser.close(); srv.close();
fs.mkdirSync('qa', { recursive: true });
fs.writeFileSync('qa/report.json', JSON.stringify(report, null, 1));
for (const r of report.runs) {
  const f = r.rows.map(x => x.fps);
  console.log(r.viewport, 'load', r.loadMs + 'ms', 'shots', r.rows.length, 'fps min/avg', Math.min(...f), Math.round(f.reduce((a, b) => a + b, 0) / f.length), 'earrings ok', r.earrings.filter(e => e.ok).length + '/' + r.earrings.length, 'console errors', r.errors.length);
}
process.exit(report.runs.reduce((a, r) => a + r.errors.length, 0) ? 1 : 0);
