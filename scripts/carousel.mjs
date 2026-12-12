// Export each .slide of a carousel page to PNG (1080×1350).
// Usage: node scripts/carousel.mjs <html> <outDir>
import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs';

const [html, outDir] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 1500 } });
await page.goto('file://' + path.resolve(html));
await page.evaluate(() => document.fonts.ready);
const slides = await page.locator('.slide').all();
for (const [i, s] of slides.entries()) {
  await s.screenshot({ path: path.join(outDir, `slide-${i + 1}.png`) });
}
await browser.close();
console.log(`${slides.length} slides -> ${outDir}`);
