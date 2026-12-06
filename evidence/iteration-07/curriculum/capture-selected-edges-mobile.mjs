/** Focused actual screenshot after the independent navigation review passed. */
import { createServer } from 'vite';
import { chromium, expect } from '@playwright/test';
const server = await createServer({ root: 'apps/web', server: { host: '127.0.0.1', port: 4197, strictPort: true } });
await server.listen();
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
try {
  await page.addInitScript(() => localStorage.setItem('knotlab-theme', 'dark'));
  await page.goto('http://127.0.0.1:4197/#spatial?example=trefoil');
  const studio = page.getByRole('region', { name: '三维空间纽结建模实验室', exact: true });
  await studio.getByRole('button', { name: '投影证据', exact: true }).click();
  await studio.getByRole('button', { name: '重新生成并复核投影证据', exact: true }).click();
  await expect(studio.getByTestId('projection-evidence-decision')).toHaveAttribute('data-status', 'verified');
  await studio.locator('.evidence-crossing-list summary').first().click();
  await studio.getByRole('button', { name: '在空间中查看这两条边', exact: true }).click();
  await expect(studio.locator('.spatial-canvas-host')).toHaveAttribute('data-evidence-edge-count', '2');
  await studio.locator('.spatial-canvas-host').screenshot({ path: 'evidence/iteration-07/curriculum/independent-selected-edges-mobile.png' });
  console.log(JSON.stringify({ timeUTC: new Date().toISOString(), browser: browser.version(), width: 390, theme: 'dark', scope: 'Canvas screenshot scrolls the actual selected viewport into view; no image editing or mathematical object substitution.' }));
} finally { await browser.close(); await server.close(); }
