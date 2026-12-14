// Retakes the 4 screenshots by really playing TIDE & TALLY in headless
// Chromium: title at dawn, a hooked fish mid-reel (line taut, tension
// in the green), the catch card with the log filling up, and the pier
// shop with a full bucket. Deterministic seed.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';

const require = createRequire('/home/hatch/workspace/shot-tools/package.json');
const { chromium } = require('playwright-core');

const here = new URL('.', import.meta.url).pathname;
const shotsDir = here + '../screenshots';
mkdirSync(shotsDir, { recursive: true });

const browser = await chromium.launch({
  executablePath: '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
  args: ['--no-sandbox'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exitCode = 1; });
await page.goto('file://' + here + '../game/index.html');
await page.waitForTimeout(700);
await page.evaluate(() => { window.TIDE.seed(20261214); window.TIDE.state.clock = 6 * 60 + 35; });
await page.waitForTimeout(400);

// 1 — title over the dawn pier
await page.screenshot({ path: shotsDir + '/1-title.jpg', type: 'jpeg', quality: 84 });
console.log('1-title');

// cast far, wait for the bite, strike, then reel with a human rhythm:
// hold while tension is safe, ease off when it climbs
await page.evaluate(() => window.TIDE.cast(86));
await page.waitForFunction(() => window.TIDE.state.phase === 'waiting', null, { timeout: 8000 });
await page.evaluate(() => window.TIDE.forceBite());
await page.waitForFunction(() => window.TIDE.state.phase === 'bite', null, { timeout: 8000 });
await page.keyboard.down('Space');
await page.waitForTimeout(120);
await page.keyboard.up('Space');
await page.waitForFunction(() => window.TIDE.state.phase === 'reeling', null, { timeout: 8000 });
console.log('hooked', await page.evaluate(() => window.TIDE.state.hooked.sp.name));

let shot2 = false;
const t0 = Date.now();
while (Date.now() - t0 < 45000) {
  const s = await page.evaluate(() => {
    const G = window.TIDE.state;
    return { phase: G.phase, tension: G.tension, reel: G.reel };
  });
  if (s.phase !== 'reeling') break;
  if (!shot2 && s.reel > 42 && s.reel < 78) {
    await page.screenshot({ path: shotsDir + '/2-reeling.jpg', type: 'jpeg', quality: 84 });
    console.log('2-reeling reel', Math.round(s.reel), 'tension', Math.round(s.tension));
    shot2 = true;
  }
  if (s.tension < 58) await page.keyboard.down('Space');
  else await page.keyboard.up('Space');
  await page.waitForTimeout(110);
}
await page.keyboard.up('Space');
const after = await page.evaluate(() => {
  const G = window.TIDE.state;
  return { phase: G.phase, bucket: G.bucket.length, log: G.log.length };
});
console.log('after reel', after);
if (after.bucket < 1) throw new Error('the scripted playthrough did not land a fish');
if (!shot2) throw new Error('never reached the mid-reel screenshot window');

// 3 — catch card + log: land a few more through the real scoring path
await page.evaluate(() => {
  const T = window.TIDE;
  T.state.phase = 'ready';
  T.giveCatch('snapper', 3.4);
});
await page.waitForTimeout(500);
await page.evaluate(() => {
  const T = window.TIDE;
  T.state.phase = 'ready';
  T.giveCatch('koi', 4.2);
  T.state.clock = 10 * 60 + 20; // mid-morning light
});
await page.waitForTimeout(600);
await page.screenshot({ path: shotsDir + '/3-catch-log.jpg', type: 'jpeg', quality: 84 });
console.log('3-catch-log');

// 4 — pier shop: full bucket, coins to spend, golden afternoon
await page.evaluate(() => {
  const T = window.TIDE, G = T.state;
  G.phase = 'ready'; G.clock = 16 * 60 + 40; G.coins = 185;
  G.bannerUntil = 0;
  document.getElementById('hint').innerHTML = 'Golden hour — sell the bucket and upgrade before dark! 🌇';
  document.getElementById('btnAction').textContent = 'HOLD TO CAST 🎣';
  G.tab = 'shop';
  document.getElementById('tabShop').click();
});
await page.waitForTimeout(600);
await page.screenshot({ path: shotsDir + '/4-shop.jpg', type: 'jpeg', quality: 84 });
console.log('4-shop');

const summary = await page.evaluate(() => {
  const G = window.TIDE.state;
  return { bucket: G.bucket.length, value: window.TIDE.bucketValue(G), coins: G.coins, catches: G.totalCatches };
});
console.log('summary', summary);
await browser.close();
