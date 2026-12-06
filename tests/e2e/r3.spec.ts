import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { r3InputKey, r3Theorem, type R3Certificate } from '../../packages/certificate-engine/r3';

const binary = new URL('../../formalization/.lake/build/bin/knotcheck', import.meta.url);
const fixtures = JSON.parse(readFileSync(new URL('../fixtures/r3-cases.json', import.meta.url), 'utf8')) as {
  name: string; accepted: boolean; certificate: R3Certificate;
}[];
const evidence = resolve(process.env.KNOTLAB_R3_BROWSER_EVIDENCE_DIR ?? 'evidence/iteration-09/r3-development');

async function enter(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'RIII 当前输入', exact: true }).click();
  await expect(page.getByRole('region', { name: '当前 RIII 证书', exact: true })).toBeVisible();
  await page.getByRole('region', { name: '受限 RIII 工作台', exact: true }).getByRole('button', { name: '载入三股 RIII 示例', exact: true }).click();
  const panel = page.getByRole('region', { name: '当前 RIII 证书', exact: true });
  await expect(panel.getByRole('button', { name: '用 Lean 核验当前 RIII 证书', exact: true })).toBeEnabled();
  return panel;
}

test.describe('actual current-input three-strand RIII', () => {
  test.skip(!existsSync(binary), 'Build the pinned actual Lean knotcheck; no simulated acceptance is allowed.');

  test('HTTP checks all six strict heights and native mathematical counterexamples', async ({ request }, info) => {
    const receipts = [];
    for (const row of fixtures.filter(row => row.name !== 'unknown-version')) {
      const response = await request.post('/api/verify-r3', { data: row.certificate });
      const payload = await response.json();
      receipts.push({ name: row.name, httpStatus: response.status(), expectedAccepted: row.accepted, payload });
      expect(response.status(), row.name).toBe(200);
      expect(payload.status, row.name).toBe(row.accepted ? 'accepted' : 'rejected');
      if (row.accepted) {
        expect(payload.theorem).toBe(r3Theorem);
        expect(payload.inputKey).toBe(row.certificate.inputKey);
      } else expect(payload.stage, row.name).toBe('lean');
    }
    const changed = structuredClone(fixtures[0].certificate);
    changed.intent = 'different-intent-with-stale-key';
    const mismatch = await request.post('/api/verify-r3', { data: changed });
    expect(await mismatch.json()).toMatchObject({ status: 'rejected', stage: 'transport' });
    changed.inputKey = r3InputKey(changed);
    const rebound = await request.post('/api/verify-r3', { data: changed });
    expect(await rebound.json()).toMatchObject({ status: 'accepted', inputKey: changed.inputKey });
    mkdirSync(evidence, { recursive: true });
    const report = { verifiedAt: new Date().toISOString(), mocked: false, productionPreview: process.env.KNOTLAB_E2E_PREVIEW === '1',
      executableSha256: createHash('sha256').update(readFileSync(binary)).digest('hex'), receipts };
    const body = JSON.stringify(report, null, 2) + '\n';
    writeFileSync(resolve(evidence, 'r3-http-receipts.json'), body);
    await info.attach('actual RIII HTTP and native checker receipts', { body, contentType: 'application/json' });
  });

  test('mouse path accepts, rejects an altered coefficient, applies and undoes the checked window', async ({ page }, info) => {
    const panel = await enter(page);
    await expect(panel.getByRole('status').filter({ hasText: '当前 RIII 证书尚未提交 Lean' })).toBeVisible();
    const request = page.waitForResponse(response => response.url().endsWith('/api/verify-r3'));
    await panel.getByRole('button', { name: '用 Lean 核验当前 RIII 证书', exact: true }).click();
    expect(await (await request).json()).toMatchObject({ status: 'accepted', theorem: r3Theorem });
    await expect(panel.getByText('Lean 已核验当前三股 RIII 证书', { exact: true })).toBeVisible();
    mkdirSync(evidence, { recursive: true });
    await page.screenshot({ path: resolve(evidence, 'r3-current-accepted.png'), fullPage: true });
    await panel.getByRole('button', { name: '改动前态系数', exact: true }).click();
    await expect(panel.getByRole('button', { name: '应用已核验 RIII', exact: true })).toBeDisabled();
    const rejection = page.waitForResponse(response => response.url().endsWith('/api/verify-r3'));
    await panel.getByRole('button', { name: '用 Lean 核验当前 RIII 证书', exact: true }).click();
    expect(await (await rejection).json()).toMatchObject({ status: 'rejected', stage: 'lean' });
    await expect(panel.getByText('Lean 拒绝当前 RIII 证书', { exact: true })).toBeVisible();
    await page.screenshot({ path: resolve(evidence, 'r3-coefficient-rejected.png'), fullPage: true });
    await panel.getByRole('button', { name: '恢复真实态账本', exact: true }).click();
    await panel.getByRole('button', { name: '用 Lean 核验当前 RIII 证书', exact: true }).click();
    await expect(panel.getByRole('button', { name: '应用已核验 RIII', exact: true })).toBeEnabled();
    await panel.getByRole('button', { name: '应用已核验 RIII', exact: true }).click();
    await expect(panel.getByRole('table', { name: 'RIII 完整输入及窗口身份' }).getByText('[1,2,1,2,-2]', { exact: true }).first()).toBeVisible();
    await expect(panel.getByText('Lean 已核验当前三股 RIII 证书', { exact: true })).toHaveCount(0);
    await page.getByRole('button', { name: '撤销', exact: true }).click();
    await expect(panel.getByRole('table', { name: 'RIII 完整输入及窗口身份' }).getByText('[1,1,2,1,-2]', { exact: true }).first()).toBeVisible();
    await expect(panel.getByText('Lean 已核验当前三股 RIII 证书', { exact: true })).toHaveCount(0);
    await panel.getByText('真实 Lean 声明、类型、公理与证明正文', { exact: true }).click();
    await expect(panel.locator('.lean-source pre')).toContainText('theorem check_sound');
    const download = page.waitForEvent('download');
    await panel.getByRole('button', { name: '下载完整 Lean 模块', exact: true }).click();
    const module = await download;
    expect(module.suggestedFilename()).toBe('R3Check.lean');
    const downloaded = await module.path();
    expect(downloaded).toBeTruthy();
    expect(readFileSync(downloaded!, 'utf8')).toBe(readFileSync(new URL('../../formalization/KnotLab/R3Check.lean', import.meta.url), 'utf8'));
    await info.attach('RIII mouse path', { body: 'Actual native acceptance → changed coefficient rejected → recovered acceptance → apply → undo → source/module download.', contentType: 'text/plain' });
  });

  test('cancel, new intent and same-geometry history discard genuinely accepted late HTTP receipts', async ({ page }) => {
    const panel = await enter(page);
    for (const action of ['cancel', 'new-intent', 'same-geometry-history'] as const) {
      let release: () => void = () => {};
      let captured: () => void = () => {};
      let delivered: () => void = () => {};
      const gate = new Promise<void>(resolveGate => { release = resolveGate; });
      const arrived = new Promise<void>(resolveArrived => { captured = resolveArrived; });
      const completed = new Promise<void>(resolveCompleted => { delivered = resolveCompleted; });
      await page.route('**/api/verify-r3', async route => {
        const realResponse = await route.fetch();
        expect(await realResponse.json()).toMatchObject({ status: 'accepted', theorem: r3Theorem });
        captured();
        await gate;
        await route.fulfill({ response: realResponse }).catch(() => {});
        delivered();
      });
      await panel.getByRole('button', { name: '用 Lean 核验当前 RIII 证书', exact: true }).click();
      await arrived;
      if (action === 'cancel') await panel.getByRole('button', { name: '取消 RIII 核验', exact: true }).click();
      else if (action === 'new-intent') await panel.getByRole('button', { name: '重新绑定当前输入', exact: true }).click();
      else await page.getByRole('region', { name: '受限 RIII 工作台', exact: true }).getByRole('button', { name: '载入三股 RIII 示例', exact: true }).click();
      release();
      await completed;
      await expect(panel.getByText(action === 'cancel' ? 'RIII 核验已取消' : '当前 RIII 证书尚未提交 Lean', { exact: true })).toBeVisible();
      await expect(panel.getByRole('button', { name: '应用已核验 RIII', exact: true })).toBeDisabled();
      await page.unroute('**/api/verify-r3');
    }
    await panel.getByRole('button', { name: '用 Lean 核验当前 RIII 证书', exact: true }).click();
    await expect(panel.getByText('Lean 已核验当前三股 RIII 证书', { exact: true })).toBeVisible();
  });
});
