import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { foxCertificateTheorem, type DrawingFoxCertificate } from '../../packages/certificate-engine/fox';
import { drawingStudio } from './drawing-support';

const binary = new URL('../../formalization/.lake/build/bin/knotcheck', import.meta.url);
const routeApp = (page: Page) => page.getByTestId('invariant-routes');
const status = (page: Page) => routeApp(page).getByTestId('drawing-fox-certificate-status');
async function enterFox(page: Page) {
  const app = routeApp(page);
  await app.getByRole('button', { name: 'Alexander 路线', exact: true }).click();
  await app.getByRole('navigation', { name: 'Alexander步骤' }).getByRole('button', { name: /核验这次计算/ }).click();
  await expect(app.getByRole('button', { name: '用 Lean 核验当前 Fox 计算', exact: true })).toBeEnabled();
}
async function send(page: Page) { await drawingStudio(page).getByRole('button', { name: '送入同图推导', exact: true }).click(); await enterFox(page); }
async function edit(page: Page) { await page.getByRole('region', { name: '同图推导输入来源', exact: true }).getByRole('button', { name: '返回编辑当前绘图', exact: true }).click(); }

test.describe('Iteration09 current drawing → actual Lean Fox bridge', () => {
  test.skip(!existsSync(binary), 'The real knotcheck binary is absent; this skip is not an acceptance result.');

  test('accepts the current four-crossing drawing, rejects one changed matrix coefficient, and exposes the exact proof module', async ({ page }, info) => {
    await page.goto('/#draw?example=figure-eight'); await send(page);
    const responsePromise = page.waitForResponse(response => response.url().endsWith('/api/verify-fox') && response.request().method() === 'POST');
    await routeApp(page).getByRole('button', { name: '用 Lean 核验当前 Fox 计算', exact: true }).click();
    const response = await responsePromise, submitted = response.request().postDataJSON() as DrawingFoxCertificate, accepted = await response.json();
    expect(accepted).toMatchObject({ status: 'accepted', theorem: foxCertificateTheorem, inputKey: submitted.inputKey });
    expect(submitted.diagram.crossings).toHaveLength(4); expect(submitted.matrix).toHaveLength(4);
    await expect(status(page)).toHaveText('Lean 已核验当前 Fox 计算');
    await routeApp(page).getByRole('button', { name: '放大图面', exact: true }).click();
    await expect(status(page)).toHaveText('Lean 已核验当前 Fox 计算');
    await routeApp(page).getByRole('button', { name: '填入一个错误系数', exact: true }).click();
    const rejectedPromise = page.waitForResponse(response => response.url().endsWith('/api/verify-fox') && response.request().method() === 'POST');
    await routeApp(page).getByRole('button', { name: '提交改动后的证书', exact: true }).click();
    const rejectedResponse = await rejectedPromise, altered = rejectedResponse.request().postDataJSON(), rejected = await rejectedResponse.json();
    expect(rejected).toMatchObject({ status: 'rejected', stage: 'lean' });
    expect(altered.matrix).not.toEqual(submitted.matrix); expect(altered.presentation).toEqual(submitted.presentation);
    await expect(routeApp(page).getByTestId('fox-tamper-status')).toHaveText('本机 Lean 已实际拒绝改动后的矩阵');
    const receiptPath = info.outputPath('current-figure-eight-real-fox-accept-reject.json');
    writeFileSync(receiptPath, JSON.stringify({ mocked: false, checkedAt: new Date().toISOString(), submitted, accepted, altered, rejected }, null, 2) + '\n');
    await info.attach('current editable diagram real acceptance and rejection', { contentType: 'application/json', path: receiptPath });
    await page.screenshot({ path: info.outputPath('current-figure-eight-actual-lean-accepted-and-rejected.png'), fullPage: true });
    await routeApp(page).getByRole('link', { name: /定理、证明与 Lean/ }).click();
    const contract = page.getByTestId('proof-contract').filter({ has: page.getByText(foxCertificateTheorem, { exact: true }) }).first();
    await contract.getByText('展开实际类型、证明正文与公理', { exact: true }).click();
    const downloadPromise = page.waitForEvent('download');
    await contract.getByRole('button', { name: '下载完整 Lean 模块', exact: true }).click();
    expect(readFileSync((await (await downloadPromise).path())!, 'utf8')).toBe(readFileSync(new URL('../../formalization/KnotLab/FoxCheck.lean', import.meta.url), 'utf8'));
    await page.goBack(); await expect(status(page)).toHaveText('Lean 已核验当前 Fox 计算');
    await edit(page); await send(page);
    await expect(status(page)).toHaveText('当前 Fox 计算尚未提交 Lean');
    await expect(routeApp(page).getByTestId('fox-tamper-status')).toHaveText('错误副本尚未提交');
  });

  test('holds actual native replies to check cancellation and same-geometry new intent isolation without fabricating acceptance', async ({ page }, info) => {
    test.setTimeout(90_000);
    const held: Array<{ release: () => void; input: unknown; reply: unknown }> = [];
    await page.route('**/api/verify-fox', async route => {
      const response = await route.fetch();
      const reply = await response.json();
      expect(reply.status).toBe('accepted');
      const pause = new Promise<void>(resolve => held.push({ release: resolve, input: route.request().postDataJSON(), reply }));
      await pause;
      await route.fulfill({ response }).catch(() => undefined);
    });
    await page.goto('/#draw?example=trefoil'); await send(page);
    await routeApp(page).getByRole('button', { name: '用 Lean 核验当前 Fox 计算', exact: true }).click();
    await expect.poll(() => held.length).toBe(1);
    await routeApp(page).getByRole('button', { name: '取消 Fox 证书核验', exact: true }).click(); held[0].release();
    await expect(status(page)).toHaveText('已取消 Fox 核验');
    await routeApp(page).getByRole('button', { name: '用 Lean 核验当前 Fox 计算', exact: true }).click();
    await expect.poll(() => held.length).toBe(2);
    await edit(page); await send(page);
    held[1].release();
    await expect(status(page)).toHaveText('当前 Fox 计算尚未提交 Lean');
    await routeApp(page).getByRole('button', { name: '用 Lean 核验当前 Fox 计算', exact: true }).click();
    await expect.poll(() => held.length).toBe(3); held[2].release();
    await expect(status(page)).toHaveText('Lean 已核验当前 Fox 计算');
    await edit(page); await drawingStudio(page).getByRole('button', { name: '镜像', exact: true }).click();
    await expect(page.getByText('Lean 已核验当前 Fox 计算', { exact: true })).toHaveCount(0);
    const receiptPath = info.outputPath('delayed-real-native-receipts.json');
    writeFileSync(receiptPath, JSON.stringify({ mocked: false, checkedAt: new Date().toISOString(), intervention: 'Held response timing only; every payload was obtained with route.fetch from the actual bridge.', receipts: held.map(({ input, reply }) => ({ input, reply })) }, null, 2) + '\n');
    await info.attach('delayed real native receipts', { path: receiptPath, contentType: 'application/json' });
  });
});
