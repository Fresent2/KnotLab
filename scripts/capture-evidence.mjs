import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const stage = process.env.KNOTLAB_CAPTURE_STAGE || 'final';
if (!/^[a-z0-9-]+$/.test(stage)) throw Error('Invalid evidence stage');
const output = join(root, 'evidence', 'iteration-01', stage);
mkdirSync(output, { recursive: true });
const port = 4182;
const origin = process.env.KNOTLAB_CAPTURE_URL || `http://127.0.0.1:${port}`;
const server = process.env.KNOTLAB_CAPTURE_URL ? undefined : spawn(process.execPath,
  [join(root, 'node_modules/vite/bin/vite.js'), ...(process.env.KNOTLAB_CAPTURE_MODE === 'dev' ? [] : ['preview']),
    'apps/web', '--host', '127.0.0.1', '--port', String(port), '--strictPort'],
  { cwd: process.env.KNOTLAB_CAPTURE_ROOT || root, stdio: ['ignore', 'pipe', 'pipe'] });
let serverLog = '';
server?.stdout.on('data', chunk => { serverLog += chunk; });
server?.stderr.on('data', chunk => { serverLog += chunk; });
const ready = async () => {
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch(origin)).ok) return; } catch { /* wait for the local build preview */ }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw Error('Preview did not start: ' + serverLog);
};
let browser;
const measurements = { capturedAt: new Date().toISOString(), screenshots: [], pageErrors: [], measurements: {} };
try {
  await ready();
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined,
    headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
  measurements.browser = browser.version();
  const page = await browser.newPage({ viewport: { width: 1536, height: 1050 } });
  page.on('pageerror', error => measurements.pageErrors.push(error.message));
  const shot = async (name, fullPage = false) => {
    await page.screenshot({ path: join(output, name + '.png'), fullPage });
    measurements.screenshots.push(name + '.png');
  };
  await page.goto(origin);
  const crossing = page.getByRole('button', { name: /^交叉点 C2，/ }).first();
  await crossing.waitFor();
  await page.locator('.metric-strip').waitFor();
  await shot('01-geometry');
  await page.keyboard.press('Tab');
  await crossing.focus();
  await crossing.press('Enter');
  measurements.measurements.focus = await crossing.evaluate(element => ({
    outlineStyle: getComputedStyle(element).outlineStyle,
    outlineWidth: getComputedStyle(element).outlineWidth,
    localStroke: getComputedStyle(element.querySelector('.crossing-hit')).stroke,
    diagramWidth: element.closest('svg').getBoundingClientRect().width,
  }));
  await shot('02-keyboard-focus');
  await page.getByRole('button', { name: '多项式', exact: true }).click();
  await page.getByRole('button', { name: 'B 平滑', exact: true }).waitFor();
  await shot('03-bracket-aaa');
  await page.getByRole('button', { name: 'B 平滑', exact: true }).click();
  await shot('04-bracket-aba');
  await page.getByRole('button', { name: 'Jones 多项式', exact: true }).click();
  const guide = page.getByLabel('逐步推导', { exact: true });
  await guide.getByRole('button', { name: '下一步', exact: true }).click();
  await guide.getByRole('button', { name: '下一步', exact: true }).click();
  await guide.getByRole('group', { name: '逐项换元' }).getByRole('button')
    .filter({ has: page.locator('annotation', { hasText: '-t^{4}' }) }).click();
  await shot('05-jones-last-term');
  await page.getByRole('button', { name: '载入八字结' }).click();
  await page.getByRole('button', { name: 'Alexander 矩阵', exact: true }).click();
  await page.getByRole('button', { name: '第 4 层', exact: true }).click();
  await page.getByRole('button', { name: '检查第 2 行第 3 列', exact: true }).click();
  await shot('06-alexander-cell');
  await page.getByRole('button', { name: '知识图谱', exact: true }).click();
  await shot('07-course');
  await page.getByRole('button', { name: '查定理', exact: true }).click();
  await page.getByRole('searchbox', { name: '搜索知识条目' }).fill('消去逆交叉');
  await page.getByRole('navigation', { name: '知识节点' }).getByRole('button').first().click();
  await page.getByRole('figure', { name: '数学图解' }).waitFor();
  await shot('08-theorem-proof', true);
  await page.getByRole('button', { name: '图与几何', exact: true }).click();
  await page.getByRole('navigation', { name: '标准纽结' }).getByRole('button', { name: '载入三叶结', exact: true }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await shot('09-mobile-geometry', true);
  measurements.measurements.mobile = await page.evaluate(() => ({
    viewport: innerWidth, scrollWidth: document.documentElement.scrollWidth,
    diagramTop: document.querySelector('.diagram-view').getBoundingClientRect().top,
  }));
  await page.getByRole('button', { name: '多项式', exact: true }).click();
  await shot('10-mobile-polynomials', true);
  await page.setViewportSize({ width: 1536, height: 1050 });
  await page.getByRole('button', { name: '切换深色主题' }).click();
  await shot('11-dark-polynomials');
  writeFileSync(join(output, 'metrics.json'), JSON.stringify(measurements, null, 2) + '\n');
  console.log(JSON.stringify(measurements, null, 2));
} finally {
  await browser?.close();
  server?.kill('SIGTERM');
}
