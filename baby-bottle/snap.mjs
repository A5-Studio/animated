// Grab stills: node snap.mjs index.html outdir t1 t2 ...
import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs';
const [html, dir, ...times] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('console', m => console.log('[page]', m.text()));
page.on('pageerror', e => console.error('[pageerror]', e));
await page.goto('file://' + path.resolve(html) + '?render');
await page.waitForFunction(() => window.READY === true, null, { timeout: 120000 });
for (const t of times) {
  const s = Date.now();
  const b64 = await page.evaluate(t => window.renderAt(t), Number(t));
  fs.writeFileSync(path.join(dir, `t${t}.jpg`), Buffer.from(b64, 'base64'));
  console.log(`t=${t} ${Date.now() - s}ms`);
}
await browser.close();
