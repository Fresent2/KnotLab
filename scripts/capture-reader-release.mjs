import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Independently measures the already-built reader. No build, source mutation,
// test mutation, or baseline overwrite occurs in this script.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distribution = resolve(root, process.env.KNOTLAB_READER_DIST ?? 'apps/web/dist');
const output = resolve(root, process.env.KNOTLAB_READER_OUTPUT ?? 'evidence/iteration-02/release');
if (output.includes('/baseline')) throw new Error('Release capture must not overwrite baseline evidence.');
const port = Number(process.env.KNOTLAB_READER_PORT ?? 4186);
const base = `http://127.0.0.1:${port}/`;
const readerSelector = '[data-testid="knowledge-reader"]';
await mkdir(output, { recursive: true });
const report = {
  capturedAt: new Date().toISOString(), distribution, output, browserVersion: null,
  scope: 'Automated measurements of the existing production build; actual wheel, keyboard, and native-scrollbar pointer input. No human usability participants.',
  browserConfiguration: { headless: true, ignoreDefaultArgs: ['--hide-scrollbars'], reducedMotion: 'reduce', deviceScaleFactor: 1 },
  humanParticipants: 0, cases: [], specialProbes: [], screenshots: [], failures: [],
};
let browser;
let server;
let serverLog = '';
const captureLog = [];
function log(message) { captureLog.push(message); console.log(message); }

async function distributionHashes() {
  const files = [];
  const visit = async directory => {
    for (const entry of (await readdir(directory, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
      const name = resolve(directory, entry.name);
      if (entry.isDirectory()) await visit(name);
      else if (entry.isFile()) files.push({ path: relative(distribution, name), sha256: createHash('sha256').update(await readFile(name)).digest('hex') });
    }
  };
  await visit(distribution);
  return files;
}

async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

async function measure(page, selector = '.node-detail') {
  return page.evaluate(({ readerSelector, selector }) => {
    const rect = element => {
      if (!element) return null;
      const r = element.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width, height: r.height };
    };
    const identify = element => element ? {
      tag: element.tagName.toLowerCase(), id: element.id,
      className: String(element.className), label: element.getAttribute('aria-label'),
      testId: element.getAttribute('data-testid'), text: element.textContent?.replace(/\s+/g, ' ').trim().slice(0, 90),
    } : null;
    const dimensions = element => {
      if (!element) return null;
      const style = getComputedStyle(element);
      return { ...identify(element), scrollTop: element.scrollTop, scrollLeft: element.scrollLeft,
        scrollHeight: element.scrollHeight, clientHeight: element.clientHeight,
        scrollWidth: element.scrollWidth, clientWidth: element.clientWidth,
        overflowY: style.overflowY, overflowX: style.overflowX, rect: rect(element) };
    };
    const reader = document.querySelector(readerSelector);
    const style = getComputedStyle(reader);
    const scrollbarStyle = getComputedStyle(reader, '::-webkit-scrollbar');
    const thumbStyle = getComputedStyle(reader, '::-webkit-scrollbar-thumb');
    const header = document.querySelector('.app-header');
    const toolbar = document.querySelector('.reader-toolbar');
    const documentScroller = document.scrollingElement;
    const active = document.activeElement;
    const reserve = reader.offsetWidth - reader.clientWidth - parseFloat(style.borderLeftWidth) - parseFloat(style.borderRightWidth);
    const nested = [...reader.querySelectorAll('*')].filter(element => {
      if (!(element instanceof HTMLElement)) return false;
      return /^(auto|scroll)$/.test(getComputedStyle(element).overflowY) && element.scrollHeight > element.clientHeight + 3 && element.clientHeight > 20;
    }).map(dimensions);
    const directory = document.querySelector('.reader-sidebar');
    const directoryVisible = Boolean(directory && directory.getClientRects().length && getComputedStyle(directory).visibility !== 'hidden');
    return {
      theme: document.documentElement.dataset.theme,
      hash: location.hash,
      window: { x: scrollX, y: scrollY, innerWidth, innerHeight },
      document: dimensions(documentScroller),
      header: { position: getComputedStyle(header).position, rect: rect(header) },
      headerControls: [...header.querySelectorAll('button')].filter(element => element.getClientRects().length > 0).map(element => ({ ...identify(element), rect: rect(element) })),
      topTabs: rect(document.querySelector('.top-tabs')),
      toolbar: rect(toolbar),
      toolbarTargets: ['.reader-directory-toggle', '.reader-object', '.reader-toc-toggle'].map(selector => {
        const element = document.querySelector(selector);
        if (!element) return { selector, exists: false };
        const box = element.getBoundingClientRect();
        const hit = document.elementFromPoint((box.left + box.right) / 2, (box.top + box.bottom) / 2);
        return { selector, exists: true, rect: rect(element), centerHitsControl: Boolean(hit && element.contains(hit)), hit: identify(hit) };
      }),
      reader: { ...dimensions(reader), tabIndex: reader.tabIndex,
        atBottom: Math.abs(reader.scrollHeight - reader.clientHeight - reader.scrollTop) <= 3,
        scrollbar: { overflowY: style.overflowY, width: style.scrollbarWidth, gutter: style.scrollbarGutter,
          color: style.scrollbarColor, reservedWidth: reserve, webkitWidth: scrollbarStyle.width,
          thumbColor: thumbStyle.backgroundColor, thumbMinHeight: thumbStyle.minHeight,
          hasScrollableRange: reader.scrollHeight > reader.clientHeight + 3,
          hasReservedTrack: reserve > 0 } },
      content: dimensions(document.querySelector(selector)),
      nestedVerticalScrollers: nested,
      focus: { ...identify(active), withinReader: reader.contains(active), withinDirectory: Boolean(directory?.contains(active)) },
      directory: { visible: directoryVisible, rect: rect(directory),
        mainInert: Boolean(document.querySelector('.reader-main')?.inert) },
      progress: document.querySelector('[role="progressbar"][aria-label="正文滚动位置"]')?.getAttribute('aria-valuenow'),
    };
  }, { readerSelector, selector });
}

async function pointOver(page, selector) {
  return page.evaluate(({ readerSelector, selector }) => {
    const reader = document.querySelector(readerSelector);
    const target = document.querySelector(selector);
    if (!target) throw new Error(`Missing wheel target: ${selector}`);
    const r = reader.getBoundingClientRect();
    const t = target.getBoundingClientRect();
    const left = Math.max(r.left, t.left, 0);
    const right = Math.min(r.right - Math.max(12, reader.offsetWidth - reader.clientWidth), t.right, innerWidth);
    const top = Math.max(r.top, t.top, 0);
    const bottom = Math.min(r.bottom, t.bottom, innerHeight);
    if (right <= left || bottom <= top) throw new Error(`Wheel target has no visible intersection with reader: ${selector}`);
    const x = left + (right - left) * 0.68;
    const y = top + (bottom - top) * 0.5;
    const hit = document.elementFromPoint(x, y);
    return { x, y, hit: hit ? { tag: hit.tagName, className: String(hit.className),
      label: hit.getAttribute('aria-label'), text: hit.textContent?.trim().slice(0, 70),
      withinReader: reader.contains(hit), withinTarget: target.contains(hit) } : null };
  }, { readerSelector, selector });
}

async function wheel(page, selector, deltaY, deltaX = 0) {
  const point = await pointOver(page, selector);
  await page.mouse.move(point.x, point.y);
  await page.mouse.wheel(deltaX, deltaY);
  await page.waitForTimeout(140);
  await settle(page);
  return { ...point, deltaX, deltaY };
}

async function freshPage(viewport, hash, ready, theme = 'light') {
  const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 1, reducedMotion: 'reduce', colorScheme: theme });
  // The production UI persists the theme in this key; record the chosen theme.
  await context.addInitScript(theme => localStorage.setItem('knotlab-theme', theme), theme);
  const page = await context.newPage();
  const errors = [];
  const failedResponses = [];
  page.on('pageerror', error => errors.push(String(error)));
  page.on('response', response => { if (response.status() >= 400) failedResponses.push({ url: response.url(), status: response.status() }); });
  await page.goto(`${base}${hash}`, { waitUntil: 'networkidle' });
  await page.locator(readerSelector).waitFor({ state: 'visible' });
  await page.locator(ready).first().waitFor({ state: 'attached' });
  await settle(page);
  return { page, context, errors, failedResponses };
}

async function screenshot(page, name, description) {
  const path = resolve(output, `${name}.png`);
  await page.screenshot({ path });
  report.screenshots.push({ name: `${name}.png`, description });
}

function check(name, passed, detail) {
  if (!passed) report.failures.push({ name, detail });
  return { passed, detail };
}

async function persist() {
  await writeFile(resolve(output, 'reader-release.json'), JSON.stringify(report, null, 2) + '\n');
}

try {
  report.distributionBefore = await distributionHashes();
  server = spawn(process.execPath, ['scripts/serve-static.mjs', '--dir', distribution, '--port', String(port)], {
    cwd: root, stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.on('data', chunk => { serverLog += chunk; });
  server.stderr.on('data', chunk => { serverLog += chunk; });
  for (let attempt = 0; attempt < 80; attempt++) {
    try { if ((await fetch(base)).ok) break; } catch {}
    if (attempt === 79) throw new Error(`Static server did not start: ${serverLog}`);
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH,
    // Playwright otherwise hides native scrollbars in headless screenshots and
    // prevents the thumb-drag probe from representing a normal browser window.
    ignoreDefaultArgs: ['--hide-scrollbars'],
    headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  report.browserVersion = browser.version();
  const viewports = [
    { name: 'desktop', width: 1440, height: 900 },
    { name: 'mobile', width: 390, height: 844 },
  ];
  const cases = [
    { name: 'knowledge', hash: '#knowledge/trefoil-eight-states', selector: '.node-detail', ready: '.node-detail .teaching-steps' },
    { name: 'course', hash: '#course/state-sum', selector: '.course-article', ready: '.worked-example .worked-steps' },
    { name: 'sources', hash: '#sources', selector: '.source-catalog', ready: '.source-card' },
  ];
  for (const viewport of viewports) {
    for (const item of cases) {
      const { page, context, errors, failedResponses } = await freshPage(viewport, item.hash, item.ready);
      const result = { viewport, ...item, first: await measure(page, item.selector) };
      await screenshot(page, `${viewport.name}-${item.name}-light-first`, `${viewport.name} ${item.name}, light theme, initial reader`);
      result.wheel = await wheel(page, readerSelector, 950);
      result.afterWheel = await measure(page, item.selector);
      result.bottomWheelSteps = 0;
      for (let step = 0; step < 90; step++) {
        if ((await measure(page, item.selector)).reader.atBottom) break;
        await wheel(page, readerSelector, 2200);
        result.bottomWheelSteps++;
      }
      result.bottom = await measure(page, item.selector);
      if ((viewport.name === 'desktop' && item.name === 'knowledge') || (viewport.name === 'mobile' && item.name === 'sources')) {
        await screenshot(page, `${viewport.name}-${item.name}-light-bottom`, `${viewport.name} ${item.name}, light theme, reached bottom with actual wheel input`);
      }
      const key = `${viewport.name}-${item.name}`;
      result.checks = {
        wheelMovesReader: check(`${key}:wheelMovesReader`, result.afterWheel.reader.scrollTop > result.first.reader.scrollTop, { from: result.first.reader.scrollTop, to: result.afterWheel.reader.scrollTop }),
        fixedShell: check(`${key}:fixedShell`, Math.abs(result.afterWheel.window.y) < 1 && Math.abs(result.bottom.window.y) < 1 && Math.abs(result.afterWheel.header.rect.top - result.first.header.rect.top) < 1, { windowY: result.afterWheel.window.y, headerTop: result.afterWheel.header.rect.top }),
        noHeaderOverlap: check(`${key}:noHeaderOverlap`, result.first.topTabs.bottom <= result.first.header.rect.bottom + 1 && result.first.toolbarTargets.every(target => target.centerHitsControl), { headerBottom: result.first.header.rect.bottom, tabsBottom: result.first.topTabs.bottom, toolbarTargets: result.first.toolbarTargets }),
        headerControlsContained: check(`${key}:headerControlsContained`, result.first.headerControls.every(control => control.rect.top >= result.first.header.rect.top - 1 && control.rect.bottom <= result.first.header.rect.bottom + 1 && control.rect.left >= result.first.header.rect.left - 1 && control.rect.right <= result.first.header.rect.right + 1), { header: result.first.header.rect, controls: result.first.headerControls }),
        reachesBottom: check(`${key}:reachesBottom`, result.bottom.reader.atBottom, { scrollTop: result.bottom.reader.scrollTop, scrollHeight: result.bottom.reader.scrollHeight, clientHeight: result.bottom.reader.clientHeight }),
        noNestedVerticalScroll: check(`${key}:noNestedVerticalScroll`, result.first.nestedVerticalScrollers.length === 0 && result.bottom.nestedVerticalScrollers.length === 0, result.bottom.nestedVerticalScrollers),
        noPageHorizontalOverflow: check(`${key}:noPageHorizontalOverflow`, result.first.document.scrollWidth <= viewport.width && result.first.reader.scrollWidth <= result.first.reader.clientWidth, { documentWidth: result.first.document.scrollWidth, readerWidth: result.first.reader.scrollWidth, readerClientWidth: result.first.reader.clientWidth }),
        nativeScrollbarSpace: check(`${key}:nativeScrollbarSpace`, result.first.reader.scrollbar.overflowY === 'scroll' && result.first.reader.scrollbar.hasScrollableRange && result.first.reader.scrollbar.hasReservedTrack, result.first.reader.scrollbar),
      };
      result.pageErrors = errors;
      result.failedResponses = failedResponses;
      check(`${key}:browserErrors`, errors.length === 0 && failedResponses.length === 0, { errors, failedResponses });
      report.cases.push(result);
      log(`${key}: reader ${result.first.reader.scrollTop}→${result.afterWheel.reader.scrollTop}; window=${result.afterWheel.window.y}; header=${result.afterWheel.header.rect.top}; gutter=${result.first.reader.scrollbar.reservedWidth}; bottom=${result.bottom.reader.atBottom}`);
      await context.close();
      await persist();
    }

    // Same long declaration used in the frozen baseline.
    {
      const hash = '#lean/KnotLab.PortDiagram.openSkeleton_restore/source';
      const theme = viewport.name === 'desktop' ? 'dark' : 'light';
      const { page, context, errors, failedResponses } = await freshPage(viewport, hash, '.lean-source pre code', theme);
      await page.locator('.lean-source pre').evaluate(element => element.scrollIntoView({ block: 'start' }));
      await settle(page);
      const before = await measure(page, '.lean-source pre');
      const input = await wheel(page, '.lean-source pre', 450);
      const after = await measure(page, '.lean-source pre');
      const result = { name: 'long-lean-wheel', viewport, hash, theme, before, input, after, pageErrors: errors, failedResponses };
      result.check = check(`${viewport.name}:longLeanWheel`, after.reader.scrollTop > before.reader.scrollTop && after.content.scrollTop === before.content.scrollTop && after.content.scrollHeight - after.content.clientHeight <= 3 && Math.abs(after.window.y) < 1, { beforeReader: before.reader.scrollTop, afterReader: after.reader.scrollTop, beforeSource: before.content.scrollTop, afterSource: after.content.scrollTop });
      if (viewport.name === 'desktop') await screenshot(page, 'desktop-lean-dark-after-wheel', 'Desktop dark theme: wheel over long Lean source advances the main reader');
      report.specialProbes.push(result);
      await context.close();
    }

    // Repeated paragraph jumps, using real clicks in the same route state.
    {
      const { page, context, errors, failedResponses } = await freshPage(viewport, '#knowledge/r2-bracket', '.node-detail .teaching-steps');
      const jump = page.getByRole('button', { name: '跳到证明', exact: true });
      const proof = page.getByRole('region', { name: '详细证明', exact: true });
      const states = [];
      for (let attempt = 0; attempt < 2; attempt++) {
        await jump.scrollIntoViewIfNeeded();
        await settle(page);
        const before = await measure(page);
        await jump.click();
        await settle(page);
        const after = await measure(page);
        const proofRect = await proof.evaluate(element => ({ top: element.getBoundingClientRect().top, bottom: element.getBoundingClientRect().bottom }));
        const offset = proofRect.top - after.reader.rect.top;
        const passed = after.reader.scrollTop > before.reader.scrollTop && offset >= -1 && offset < after.reader.clientHeight / 4;
        states.push({ attempt: attempt + 1, before, after, proofRect, offsetFromReader: offset, check: check(`${viewport.name}:proofJump${attempt + 1}`, passed, { from: before.reader.scrollTop, to: after.reader.scrollTop, offset }) });
        if (attempt === 0) await wheel(page, readerSelector, 850);
      }
      report.specialProbes.push({ name: 'repeat-proof-jump', viewport, states, pageErrors: errors, failedResponses });
      await context.close();
    }

    // Native track is measured, then its thumb is moved by pointer input.
    // No CSS override or programmatic scroll is used for the drag itself.
    {
      const { page, context, errors, failedResponses } = await freshPage(viewport, '#knowledge/trefoil-eight-states', '.node-detail .teaching-steps', 'dark');
      await screenshot(page, `${viewport.name}-knowledge-dark-first`, `${viewport.name} knowledge reader, dark theme, initial view`);
      const before = await measure(page);
      const gutter = before.reader.scrollbar.reservedWidth;
      let drag = { attempted: false, reason: 'No reserved native scrollbar track' };
      if (gutter > 0) {
        const x = before.reader.rect.right - gutter / 2;
        const y = before.reader.rect.top + Math.min(40, before.reader.clientHeight * before.reader.clientHeight / before.reader.scrollHeight / 2);
        const endY = Math.min(before.reader.rect.bottom - 24, y + before.reader.clientHeight * 0.35);
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x, endY, { steps: 16 });
        await page.mouse.up();
        await page.waitForTimeout(150);
        await settle(page);
        drag = { attempted: true, x, fromY: y, toY: endY };
      }
      const after = await measure(page);
      report.specialProbes.push({ name: 'native-scrollbar-drag', viewport, theme: 'dark', before, drag, after,
        check: check(`${viewport.name}:nativeScrollbarDrag`, drag.attempted && after.reader.scrollTop > before.reader.scrollTop && Math.abs(after.window.y) < 1, { from: before.reader.scrollTop, to: after.reader.scrollTop }),
        pageErrors: errors, failedResponses });

      if (viewport.name === 'mobile') {
        const toggle = page.getByRole('button', { name: '展开知识目录', exact: true });
        await toggle.press('Enter');
        await settle(page);
        const opened = await measure(page);
        await screenshot(page, 'mobile-directory-dark-open', 'Mobile dark theme: knowledge directory open, body inert, close action focused');
        const close = page.getByRole('complementary', { name: '知识目录', exact: true }).getByRole('button', { name: '收起知识目录', exact: true });
        await close.press('Enter');
        await settle(page);
        const closed = await measure(page);
        await toggle.press('Enter');
        await settle(page);
        await page.getByRole('navigation', { name: '知识节点', exact: true }).getByRole('button', { name: '正三叶结的八态账本', exact: true }).press('Enter');
        await settle(page);
        const selected = await measure(page);
        report.specialProbes.push({ name: 'mobile-directory-focus', viewport, theme: 'dark', opened, closed, selected,
          checks: {
            openFocus: check('mobile:directoryOpenFocus', opened.directory.visible && opened.directory.mainInert && opened.focus.withinDirectory, opened.focus),
            closeFocus: check('mobile:directoryCloseFocus', !closed.directory.visible && closed.focus.label === '展开知识目录', closed.focus),
            selectionFocus: check('mobile:directorySelectionFocus', !selected.directory.visible && selected.focus.className.includes('node-detail') && selected.focus.withinReader, selected.focus),
          } });

        const formula = page.locator('.node-detail > .math-block').first();
        await formula.scrollIntoViewIfNeeded();
        await settle(page);
        const formulaSelector = '.node-detail > .math-block';
        const formulaBefore = await measure(page, formulaSelector);
        const horizontalInput = await wheel(page, formulaSelector, 0, formulaBefore.content.clientWidth);
        const formulaAfterHorizontal = await measure(page, formulaSelector);
        const verticalInput = await wheel(page, formulaSelector, formulaAfterHorizontal.reader.clientHeight / 2);
        const formulaAfterVertical = await measure(page, formulaSelector);
        report.specialProbes.push({ name: 'mobile-wide-formula-wheel', viewport, before: formulaBefore, horizontalInput, afterHorizontal: formulaAfterHorizontal, verticalInput, afterVertical: formulaAfterVertical,
          checks: {
            horizontalMath: check('mobile:formulaHorizontalWheel', formulaAfterHorizontal.content.scrollLeft > formulaBefore.content.scrollLeft, { before: formulaBefore.content.scrollLeft, after: formulaAfterHorizontal.content.scrollLeft }),
            verticalReader: check('mobile:formulaVerticalWheel', formulaAfterVertical.reader.scrollTop > formulaAfterHorizontal.reader.scrollTop && formulaAfterVertical.content.scrollTop === 0, { before: formulaAfterHorizontal.reader.scrollTop, after: formulaAfterVertical.reader.scrollTop }),
            noPageOverflow: check('mobile:formulaNoPageOverflow', formulaAfterVertical.document.scrollWidth <= viewport.width && formulaAfterVertical.reader.scrollWidth <= formulaAfterVertical.reader.clientWidth, { document: formulaAfterVertical.document.scrollWidth, reader: formulaAfterVertical.reader.scrollWidth }),
          } });
      }
      await context.close();
    }
    await persist();
  }
  report.distributionAfter = await distributionHashes();
  report.unchangedDistribution = JSON.stringify(report.distributionBefore) === JSON.stringify(report.distributionAfter);
  check('distributionUnchangedDuringCapture', report.unchangedDistribution, { beforeFiles: report.distributionBefore.length, afterFiles: report.distributionAfter.length });
  for (const probe of report.specialProbes) {
    if (probe.pageErrors) check(`${probe.viewport.name}:${probe.name}:browserErrors`, probe.pageErrors.length === 0 && probe.failedResponses.length === 0, { errors: probe.pageErrors, failedResponses: probe.failedResponses });
  }
  log(`Release capture: ${report.cases.length} reading cases, ${report.specialProbes.length} special probes, ${report.screenshots.length} screenshots, ${report.failures.length} failed checks.`);
  if (report.failures.length) process.exitCode = 1;
} catch (error) {
  report.captureFailure = String(error.stack ?? error);
  captureLog.push(report.captureFailure);
  process.exitCode = 1;
  console.error(error);
} finally {
  if (browser) await browser.close();
  if (server) server.kill('SIGTERM');
  if (report.distributionBefore && !report.distributionAfter) {
    report.distributionAfter = await distributionHashes();
    report.unchangedDistribution = JSON.stringify(report.distributionBefore) === JSON.stringify(report.distributionAfter);
  }
  await persist();
  await writeFile(resolve(output, 'static-server.log'), serverLog);
  await writeFile(resolve(output, 'capture.log'), captureLog.join('\n') + '\n');
}
