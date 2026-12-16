// Screenshot renderer for Last Light Harbor II.
// Serves game/ locally, drives headless Chromium (playwright-core) to the
// game's deterministic ?shot= states, and writes the four dossier
// screenshots. Every pixel is rendered by the game itself.
//
// Run: node shots.ts

import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = fileURLToPath(new URL('.', import.meta.url));
const require = createRequire(import.meta.url);

function loadPlaywright(): any {
  const candidates = [
    'playwright-core',
    '/home/hatch/workspace/shorts/tarsius/node_modules/playwright-core',
  ];
  for (const c of candidates) {
    try { return require(c); } catch { /* try next */ }
  }
  throw new Error('playwright-core not found');
}

const CHROME_CANDIDATES = [
  '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell',
  '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
];

async function main() {
  const { chromium } = loadPlaywright();
  const executablePath = CHROME_CANDIDATES.find((p) => existsSync(p));
  if (!executablePath) throw new Error('no chromium executable found');

  const html = readFileSync(join(here, 'game', 'index.html'));
  const server = createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(html);
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const port = (server.address() as any).port;

  mkdirSync(join(here, 'screenshots'), { recursive: true });
  const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

  const shots: Array<[string, string]> = [
    ['cover', '01-cover.jpg'],
    ['market', '02-market.jpg'],
    ['grid', '03-scenes.jpg'],
    ['win', '04-win.jpg'],
  ];
  for (const [kind, file] of shots) {
    await page.setViewportSize(kind === 'grid' ? { width: 1280, height: 960 } : { width: 1280, height: 800 });
    await page.goto(`http://127.0.0.1:${port}/index.html?shot=${kind}`, { waitUntil: 'load' });
    await page.waitForTimeout(900);
    const path = join(here, 'screenshots', file);
    await page.screenshot({ path, type: 'jpeg', quality: 82 });
    console.log('wrote screenshots/' + file, statSync(path).size, 'bytes');
  }
  await browser.close();
  server.close();
}

main().catch((e) => { console.error(e); process.exitCode = 1; });
