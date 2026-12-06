import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// A measurement-only harness. It serves an explicitly selected, already-built
// directory and never builds or changes the application.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distribution = process.env.KNOTLAB_READER_DIST;
if (!distribution) throw new Error('Set KNOTLAB_READER_DIST to the frozen existing production build.');
const output = resolve(root, process.env.KNOTLAB_READER_OUTPUT ?? 'evidence/iteration-02/baseline');
const port = Number(process.env.KNOTLAB_READER_PORT ?? 4186);
await mkdir(output, { recursive: true });
const server = spawn(process.execPath, ['scripts/serve-static.mjs', '--dir', distribution, '--port', String(port)], {
  cwd: root, stdio: ['ignore', 'pipe', 'pipe'],
});
let serverLog = '';
server.stdout.on('data', chunk => { serverLog += chunk; });
server.stderr.on('data', chunk => { serverLog += chunk; });
const base = `http://127.0.0.1:${port}/`;
let browser;
const report = {
  capturedAt: new Date().toISOString(), distribution, output,
  scope: 'Automated browser measurements of the frozen pre-change production distribution. No human usability participants.',
  humanParticipants: 0, cases: [], specialProbes: [],
};

async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

async function measure(page, selector) {
  return page.evaluate(selector => {
    const rect = element => {
      if (!element) return null;
      const r = element.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width, height: r.height };
    };
    const identify = element => ({
      tag: element.tagName.toLowerCase(), id: element.id, className: String(element.className),
      label: element.getAttribute('aria-label'), scrollTop: element.scrollTop,
      clientHeight: element.clientHeight, scrollHeight: element.scrollHeight,
      overflowY: getComputedStyle(element).overflowY, rect: rect(element),
    });
    const main = document.querySelector(selector);
    const header = document.querySelector('.app-header');
    const scroller = document.scrollingElement;
    const nested = [...document.querySelectorAll('body *')].filter(element => {
      if (!(element instanceof HTMLElement)) return false;
      const style = getComputedStyle(element);
      return /^(auto|scroll)$/.test(style.overflowY) && element.scrollHeight > element.clientHeight + 3 && element.clientHeight > 20;
    }).map(identify);
    return {
      window: { x: scrollX, y: scrollY, innerWidth, innerHeight },
      document: { tag: scroller.tagName.toLowerCase(), scrollTop: scroller.scrollTop,
        scrollHeight: scroller.scrollHeight, clientHeight: scroller.clientHeight,
        scrollWidth: scroller.scrollWidth, clientWidth: scroller.clientWidth,
        atBottom: Math.abs(scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop) <= 3 },
      header: { position: header ? getComputedStyle(header).position : null, rect: rect(header) },
      main: rect(main), nestedVerticalScrollers: nested,
    };
  }, selector);
}

async function wheelOverVisibleContent(page, selector, delta) {
  const point = await page.evaluate(selector => {
    const target = document.querySelector(selector);
    const r = target?.getBoundingClientRect();
    const x = Math.max(8, Math.min(innerWidth - 12, r ? r.left + r.width * 0.72 : innerWidth * 0.65));
    const visibleTop = Math.max(0, r?.top ?? 0);
    const visibleBottom = Math.min(innerHeight, r?.bottom ?? innerHeight);
    const y = visibleBottom > visibleTop + 40
      ? Math.max(16, Math.min(innerHeight - 16, (visibleTop + visibleBottom) / 2))
      : innerHeight * 0.78;
    const hit = document.elementFromPoint(x, y);
    return { x, y, hit: hit ? { tag: hit.tagName, className: String(hit.className), text: hit.textContent?.slice(0, 100) } : null };
  }, selector);
  await page.mouse.move(point.x, point.y);
  await page.mouse.wheel(0, delta);
  await page.waitForTimeout(130);
  await settle(page);
  return { ...point, delta };
}

async function freshPage(viewport, hash, waitSelector) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(String(error)));
  const failedResponses = [];
  page.on('response', response => { if (response.status() >= 400) failedResponses.push({ url: response.url(), status: response.status() }); });
  await page.goto(`${base}${hash}`, { waitUntil: 'networkidle' });
  await page.locator(waitSelector).first().waitFor({ state: 'visible' });
  await settle(page);
  return { page, context, errors, failedResponses };
}

try {
  for (let attempt = 0; attempt < 80; attempt++) {
    try { if ((await fetch(base)).ok) break; } catch {}
    if (attempt === 79) throw new Error(`Static server did not start: ${serverLog}`);
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH,
    headless: true,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  report.browserVersion = browser.version();
  const viewports = [
    { name: 'desktop', width: 1440, height: 900 },
    { name: 'mobile', width: 390, height: 844 },
  ];
  const cases = [
    { name: 'knowledge', hash: '#knowledge/trefoil-eight-states', selector: '.node-detail', wait: '.node-detail .teaching-panel' },
    { name: 'course', hash: '#course/state-sum', selector: '.course-article', wait: '.worked-example .teaching-panel' },
    { name: 'sources', hash: '#sources', selector: '.source-catalog', wait: '.source-card' },
  ];
  for (const viewport of viewports) {
    for (const item of cases) {
      const { page, context, errors, failedResponses } = await freshPage(viewport, item.hash, item.wait);
      const stem = `${viewport.name}-${item.name}`;
      const result = { viewport, ...item, first: await measure(page, item.selector) };
      await page.screenshot({ path: resolve(output, `${stem}-first.png`) });
      result.wheel = await wheelOverVisibleContent(page, item.selector, 950);
      result.afterWheel = await measure(page, item.selector);
      result.bottomWheelSteps = 0;
      for (let step = 0; step < 70; step++) {
        if ((await measure(page, item.selector)).document.atBottom) break;
        await wheelOverVisibleContent(page, item.selector, 2200);
        result.bottomWheelSteps++;
      }
      result.bottom = await measure(page, item.selector);
      await page.screenshot({ path: resolve(output, `${stem}-bottom.png`) });
      result.pageErrors = errors;
      result.failedResponses = failedResponses;
      report.cases.push(result);
      console.log(`${stem}: initial window y=${result.first.window.y}; wheel y=${result.afterWheel.window.y}; bottom=${result.bottom.document.atBottom}; nested=${result.first.nestedVerticalScrollers.length}`);
      await context.close();
      await writeFile(resolve(output, 'reader-baseline.json'), JSON.stringify(report, null, 2) + '\n');
    }

    // Explicitly test the independent node-index scroller.
    {
      const { page, context, errors, failedResponses } = await freshPage(viewport, '#knowledge/trefoil-eight-states', '.node-detail .teaching-panel');
      const nav = page.locator('.node-index');
      await nav.scrollIntoViewIfNeeded();
      await page.evaluate(() => { document.querySelector('.node-index').scrollTop = 0; });
      await settle(page);
      const before = await measure(page, '.node-detail');
      const wheel = await wheelOverVisibleContent(page, '.node-index', 500);
      const after = await measure(page, '.node-detail');
      await page.screenshot({ path: resolve(output, `${viewport.name}-node-index-after-wheel.png`) });
      report.specialProbes.push({ name: 'node-index-wheel', viewport, before, wheel, after, pageErrors: errors, failedResponses });
      await context.close();
    }

    // Choose an existing 72-line declaration so max-height can actually be tested.
    {
      const hash = '#lean/KnotLab.PortDiagram.openSkeleton_restore/source';
      const { page, context, errors, failedResponses } = await freshPage(viewport, hash, '.lean-source pre code');
      await page.locator('.lean-source pre').scrollIntoViewIfNeeded();
      await page.evaluate(() => { document.querySelector('.lean-source pre').scrollTop = 0; });
      await settle(page);
      const before = await measure(page, '.node-detail');
      const wheel = await wheelOverVisibleContent(page, '.lean-source pre', 450);
      const after = await measure(page, '.node-detail');
      await page.screenshot({ path: resolve(output, `${viewport.name}-lean-source-after-wheel.png`) });
      report.specialProbes.push({ name: 'lean-source-wheel', viewport, hash, before, wheel, after, pageErrors: errors, failedResponses });
      await context.close();
    }

    // Both activations are real clicks. Bringing the link back into view is
    // recorded, because Playwright's click would otherwise do that implicitly.
    {
      const { page, context, errors, failedResponses } = await freshPage(viewport, '#knowledge/r2-bracket', '.node-detail .teaching-panel');
      const jump = page.getByRole('button', { name: '跳到证明', exact: true });
      await jump.click();
      await settle(page);
      const proof = page.getByRole('region', { name: '详细证明', exact: true });
      const proofRect = async () => proof.evaluate(element => ({ top: element.getBoundingClientRect().top, bottom: element.getBoundingClientRect().bottom }));
      const firstJump = { page: await measure(page, '.node-detail'), proof: await proofRect(), hash: await page.evaluate(() => location.hash) };
      await wheelOverVisibleContent(page, '.node-detail', 850);
      await jump.scrollIntoViewIfNeeded();
      await settle(page);
      const beforeSecond = { page: await measure(page, '.node-detail'), proof: await proofRect(), hash: await page.evaluate(() => location.hash) };
      await jump.click();
      await settle(page);
      const afterSecond = { page: await measure(page, '.node-detail'), proof: await proofRect(), hash: await page.evaluate(() => location.hash) };
      await page.screenshot({ path: resolve(output, `${viewport.name}-repeated-proof-jump.png`) });
      report.specialProbes.push({ name: 'repeat-proof-jump', viewport, firstJump, beforeSecond, afterSecond, pageErrors: errors, failedResponses });
      await context.close();
    }
    await writeFile(resolve(output, 'reader-baseline.json'), JSON.stringify(report, null, 2) + '\n');
  }
} catch (error) {
  report.captureFailure = String(error.stack ?? error);
  process.exitCode = 1;
  console.error(error);
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
  await writeFile(resolve(output, 'reader-baseline.json'), JSON.stringify(report, null, 2) + '\n');
  await writeFile(resolve(output, 'static-server.log'), serverLog);
}
