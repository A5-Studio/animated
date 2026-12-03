// Renders ui/feed.html into two 1080x1920 PNG layers:
//   build/ui_bg.png  - the feed (post area left blank, video goes there)
//   build/ui_caption.png - caption line alone (transparent), so it can shake
//   build/ui_top.png - floating nav pill (transparent), drawn above the hand
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT ?? 'playwright');
import { mkdirSync } from 'fs';
import { resolve } from 'path';
const here = resolve(import.meta.dirname, '..');
mkdirSync(`${here}/build`, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
for (const [mode, out, omit] of [['bgonly', 'ui_bg.png', false], ['top', 'ui_top.png', true], ['caponly', 'ui_caption.png', true], ['', 'ui_preview.png', false]]) {
  await page.goto(`file://${here}/ui/feed.html?mode=${mode}`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${here}/build/${out}`, omitBackground: omit });
}
await browser.close();
