// Render a time-driven WebGL page (window.renderAt(t), window.DURATION, window.READY)
// to MP4. Usage: node render.mjs <html> <out.mp4> [fps] [startFrame endFrame]
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import path from 'node:path';

const [html, out, fpsArg] = process.argv.slice(2);
const FPS = Number(fpsArg || 30);
const W = 1080, H = 1920;
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width: W, height: H } });
page.on('console', m => console.log('[page]', m.text()));
page.on('pageerror', e => console.error('[pageerror]', e));
await page.goto('file://' + path.resolve(html) + '?render');
await page.waitForFunction(() => window.READY === true, null, { timeout: 120000 });
const duration = await page.evaluate(() => window.DURATION);
const frames = Math.round(duration * FPS);

const ff = spawn(process.env.FFMPEG || 'ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe',
  '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16',
  '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const done = new Promise((res, rej) => ff.on('close', c => (c === 0 ? res() : rej(new Error('ffmpeg ' + c)))));
const t0 = Date.now();
for (let i = 0; i < frames; i++) {
  const b64 = await page.evaluate(t => window.renderAt(t), i / FPS);
  const buf = Buffer.from(b64, 'base64');
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  process.stdout.write(`\rframe ${i + 1}/${frames}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
ff.stdin.end();
await done;
await browser.close();
console.log(`\nWrote ${out}`);
