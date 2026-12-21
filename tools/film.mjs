// Baseline film: records a slow scroll-through of the desktop journey as a video, to judge pacing.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { serve } from './_serve.mjs';
const root = path.resolve(process.argv[2] || '.');
const SECS = +(process.env.FILM_SECS || 60);
const { srv, port } = await serve(root);
fs.mkdirSync('qa/film', { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
const page = await ctx.newPage();
await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'load', timeout: 120000 });
await page.waitForTimeout(2000);
const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
// step the scroll position and take JPEG frames (a real-time recording would be dragged down by software rendering)
const FPS = 6, N = SECS * FPS, dir = 'qa/film/frames';
fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
for (let i = 0; i < N; i++) {
  await page.evaluate(y => window.scrollTo(0, y), Math.round(total * i / (N - 1)));
  await page.waitForTimeout(120);
  await page.screenshot({ path: `${dir}/${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 70 });
}
await ctx.close(); await browser.close(); srv.close();
const out = 'qa/film/baseline.mp4';
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', `${dir}/%05d.jpg`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '26', '-pix_fmt', 'yuv420p', out]);
fs.rmSync(dir, { recursive: true, force: true });
console.log('film:', out, (fs.statSync(out).size / 1024).toFixed(0) + ' KB');
