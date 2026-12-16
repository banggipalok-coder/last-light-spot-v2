// Logic tests for Last Light Harbor II: drives the real game in headless
// Chromium and verifies scene/difference/object counts, that every
// difference is reachable and unambiguous, the sun law, hints, and the
// win/lose paths. Run: node test.ts

import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = fileURLToPath(new URL('.', import.meta.url));
const require = createRequire(import.meta.url);
function loadPlaywright(): any {
  for (const c of ['playwright-core', '/home/hatch/workspace/shorts/tarsius/node_modules/playwright-core']) {
    try { return require(c); } catch { /* next */ }
  }
  throw new Error('playwright-core not found');
}
const CHROME = [
  '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell',
  '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
].find((p) => existsSync(p));

let pass = 0, fail = 0;
function check(name: string, cond: boolean, extra = '') {
  if (cond) { pass++; console.log('  ok  ' + name); }
  else { fail++; console.log('FAIL  ' + name + (extra ? ' — ' + extra : '')); }
}

async function main() {
  const { chromium } = loadPlaywright();
  const html = readFileSync(join(here, 'game', 'index.html'));
  const server = createServer((_req, res) => { res.writeHead(200, { 'content-type': 'text/html' }); res.end(html); });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const port = (server.address() as any).port;
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on('pageerror', (e: any) => { fail++; console.log('FAIL  page error: ' + e.message); });
  await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'load' });
  await page.waitForTimeout(500);

  const report: any = await page.evaluate(() => {
    const L = (window as any).LLH2;
    const out: any = {};
    out.sceneCount = L.SCENES.length;
    out.totalDiffs = L.TOTAL_DIFFS;
    out.totalObjects = L.TOTAL_OBJECTS;
    out.perScene = L.SCENES.map((s: any) => s.diffs.length);
    out.objCounts = L.objectCounts();
    out.envCounts = L.envCounts();
    out.typeCounts = {};
    L.SCENES.forEach((s: any) => s.diffs.forEach((d: any) => { out.typeCounts[d.type] = (out.typeCounts[d.type] || 0) + 1; }));
    // every difference reachable + unambiguous + inside panel
    out.unreachable = []; out.ambiguous = [];
    for (let si = 0; si < L.SCENES.length; si++) {
      const ts = L.diffTargets(si);
      ts.forEach((t: any, di: number) => {
        t.pts.forEach((p: any) => {
          const hit = L.hitDiff(si, p.x, p.y);
          if (hit !== di) out.unreachable.push(`scene ${si + 1} diff ${di} (${t.type}) pt(${p.x},${p.y}) -> ${hit}`);
          if (p.x < 8 || p.x > 472 || p.y < 8 || p.y > 352) out.unreachable.push(`scene ${si + 1} diff ${di} out of panel (${p.x},${p.y})`);
        });
      });
      for (let a = 0; a < ts.length; a++) for (let b = a + 1; b < ts.length; b++) {
        let dmin = 1e9;
        ts[a].pts.forEach((pa: any) => ts[b].pts.forEach((pb: any) => { dmin = Math.min(dmin, Math.hypot(pa.x - pb.x, pa.y - pb.y)); }));
        if (dmin < L.HIT_R) out.ambiguous.push(`scene ${si + 1} diffs ${a}/${b} dist ${dmin.toFixed(0)}`);
      }
    }
    // panel B really differs: mutated object table differs from A
    out.mutationMismatch = [];
    for (let si = 0; si < L.SCENES.length; si++) {
      const a = L.SCENES[si].objs.length, b = L.mutatedObjects(L.SCENES[si]).length;
      const removes = L.SCENES[si].diffs.filter((d: any) => d.type === 'remove').length;
      const adds = L.SCENES[si].diffs.filter((d: any) => d.type === 'add').length;
      if (b !== a - removes + adds) out.mutationMismatch.push(`scene ${si + 1}: A=${a} B=${b} removes=${removes} adds=${adds}`);
    }
    // sun law: wrong tap +1, find -0.5, counter drops
    L.startScene(0);
    out.sunStart = L.state.sunStep;
    out.wrongResult = L.tapAt(240, 30); // top-centre sky: no diff target there
    out.sunAfterWrong = L.state.sunStep;
    const t0 = L.diffTargets(0)[0].pts[0];
    out.findResult = L.tapAt(t0.x, t0.y);
    out.sunAfterFind = L.state.sunStep;
    out.foundAfterFind = L.state.found.size;
    out.againResult = L.tapAt(t0.x, t0.y);
    out.sunAfterAgain = L.state.sunStep;
    // hint points at an unfound difference
    out.hintIdx = L.useHint();
    out.hintsLeft = L.state.hintsLeft;
    // win path: find everything
    L.startScene(2);
    L.diffTargets(2).forEach((t: any) => L.tapAt(t.pts[0].x, t.pts[0].y));
    out.winFound = L.state.found.size;
    out.winTotal = L.SCENES[2].diffs.length;
    // lose path: repeated wrong taps set the sun
    L.startScene(1);
    for (let i = 0; i < 8; i++) L.tapAt(240, 30);
    out.loseSun = L.state.sunStep;
    out.loseWrongs = L.state.wrongs;
    return out;
  });

  console.log(JSON.stringify(report, null, 1));
  check('30 scenes', report.sceneCount === 30, String(report.sceneCount));
  check('total diffs = sum per scene', report.totalDiffs === report.perScene.reduce((a: number, b: number) => a + b, 0));
  check('every scene 7-9 diffs', report.perScene.every((n: number) => n >= 7 && n <= 9), report.perScene.join(','));
  check('every scene >=35 objects', report.objCounts.every((n: number) => n >= 35), report.objCounts.join(','));
  check('>=6 environments', Object.keys(report.envCounts).length >= 6, JSON.stringify(report.envCounts));
  check('all 8 diff types used', Object.keys(report.typeCounts).length === 8, JSON.stringify(report.typeCounts));
  check('no unreachable diffs', report.unreachable.length === 0, report.unreachable.slice(0, 5).join('; '));
  check('no ambiguous diffs', report.ambiguous.length === 0, report.ambiguous.slice(0, 5).join('; '));
  check('panel B mutation counts consistent', report.mutationMismatch.length === 0, report.mutationMismatch.join('; '));
  check('wrong tap drops sun +1', report.wrongResult === 'wrong' && Math.abs(report.sunAfterWrong - (report.sunStart + 1)) < 1e-9, `${report.sunStart}->${report.sunAfterWrong}`);
  check('find holds sun -0.5', report.findResult === 'find' && Math.abs(report.sunAfterFind - (report.sunAfterWrong - 0.5)) < 1e-9, `${report.sunAfterWrong}->${report.sunAfterFind}`);
  check('re-tap found ring is free', report.againResult === 'already' && report.sunAfterAgain === report.sunAfterFind);
  check('hint targets unfound diff', report.hintIdx >= 0 && report.hintsLeft === 2);
  check('win path finds all', report.winFound === report.winTotal, `${report.winFound}/${report.winTotal}`);
  check('lose path reaches sunset', report.loseSun >= 6 && report.loseWrongs >= 5, `sun=${report.loseSun} wrongs=${report.loseWrongs}`);

  await page.waitForTimeout(900); // let win/lose overlays settle
  await browser.close();
  server.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  if (fail) process.exitCode = 1;
}

main().catch((e) => { console.error(e); process.exitCode = 1; });
