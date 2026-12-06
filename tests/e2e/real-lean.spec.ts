import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';
import type { R2Certificate } from '../../packages/certificate-engine/r2';
import type { SmoothingClaim } from '../../packages/certificate-engine/smoothing';

const binary = new URL(`../../formalization/.lake/build/bin/${process.platform === 'win32' ? 'knotcheck.exe' : 'knotcheck'}`, import.meta.url);
const r2Cases = JSON.parse(readFileSync(new URL('../fixtures/r2-cases.json', import.meta.url), 'utf8')) as {
  name: string; accepted: boolean; certificate: R2Certificate;
}[];
const smoothingCases = JSON.parse(readFileSync(new URL('../fixtures/smoothing-cases.json', import.meta.url), 'utf8')) as {
  name: string; claim: SmoothingClaim;
}[];
const evidenceDirectory = resolve(process.env.KNOTLAB_EVIDENCE_DIR ?? 'evidence/iteration-05/real-lean');

test.describe('actual local Lean bridge', () => {
  test.skip(!existsSync(binary), 'Run npm run formal:prepare and npm run formal:verify to build the real knotcheck executable.');
  test.beforeEach(() => {
    mkdirSync(evidenceDirectory, { recursive: true });
    test.info().annotations.push({ type: 'scope', description: 'Actual HTTP service and compiled knotcheck; no route or response mocks.' });
  });

  test('accepts and rejects actual RII and smoothing claims over HTTP', async ({ request }, info) => {
    const cases = [
      ...r2Cases.map(row => ({ name: row.name, endpoint: '/api/verify-certificate', data: row.certificate,
        accepted: row.accepted, theorem: 'KnotLab.Certificate.check_sound' })),
      ...smoothingCases.map(row => ({ name: row.name, endpoint: '/api/verify-smoothing', data: row.claim,
        accepted: true, theorem: 'KnotLab.SmoothingCheck.check_sound' })),
    ];
    const original = smoothingCases[0].claim;
    const wrongArc = structuredClone(original);
    const [first, second] = wrongArc.diagram.arcs;
    [first.to, second.to] = [second.to, first.to];
    for (const [name, claim] of [
      ['tampered circle count', { ...original, circles: 1 }],
      ['tampered Laurent coefficient', { ...original, contribution: [[1, '4']] }],
      ['tampered complete arc wiring', wrongArc],
    ] as const) cases.push({ name, endpoint: '/api/verify-smoothing', data: claim as SmoothingClaim,
      accepted: false, theorem: 'KnotLab.SmoothingCheck.check_sound' });

    const receipts: { name: string; endpoint: string; httpStatus: number; acceptedExpected: boolean; response: unknown }[] = [];
    for (const row of cases) {
      const response = await request.post(row.endpoint, { data: row.data });
      const payload = await response.json();
      expect(response.status(), row.name).toBe(200);
      expect(payload.status, row.name).toBe(row.accepted ? 'accepted' : 'rejected');
      if (row.accepted) {
        expect(payload.theorem, row.name).toBe(row.theorem);
        if ('circles' in row.data) expect(payload.circles, row.name).toBe(row.data.circles);
        else expect(payload.strands, row.name).toBe(row.data.before.strands);
      } else {
        expect(typeof payload.reason, row.name).toBe('string');
        expect(payload.theorem, row.name).toBeUndefined();
      }
      receipts.push({ name: row.name, endpoint: row.endpoint, httpStatus: response.status(), acceptedExpected: row.accepted, response: payload });
    }
    const report = {
      verifiedAt: new Date().toISOString(), backend: 'actual Vite Lean bridge → compiled knotcheck',
      mocked: false, productionPreview: process.env.KNOTLAB_E2E_PREVIEW === '1',
      executableSha256: createHash('sha256').update(readFileSync(binary)).digest('hex'),
      accepted: receipts.filter(row => row.acceptedExpected).length,
      rejected: receipts.filter(row => !row.acceptedExpected).length,
      receipts,
    };
    const body = JSON.stringify(report, null, 2) + '\n';
    writeFileSync(resolve(evidenceDirectory, 'http-receipts.json'), body);
    await info.attach('actual Lean HTTP receipts', { body, contentType: 'application/json' });
    console.log(`Actual Lean HTTP: ${report.accepted} accepted, ${report.rejected} rejected; production preview: ${report.productionPreview}; no mocks.`);
  });

  test('shows an RII receipt only after the real local checker accepts this operation', async ({ page }, info) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'RII 变换', exact: true }).click();
    await page.getByRole('button', { name: '插入逆交叉对', exact: true }).click();
    const receipt = page.getByRole('region', { name: '当前 RII 证书', exact: true });
    await expect(receipt.getByRole('status')).toHaveText('当前证书尚未提交 Lean');
    const replyPromise = page.waitForResponse(response => response.url().endsWith('/api/verify-certificate') && response.request().method() === 'POST');
    await receipt.getByRole('button', { name: '用 Lean 核验当前证书', exact: true }).click();
    const response = await replyPromise;
    const reply = await response.json();
    expect(response.ok()).toBe(true);
    expect(reply).toMatchObject({ status: 'accepted', theorem: 'KnotLab.Certificate.check_sound', strands: 2 });
    await expect(receipt.getByRole('status')).toHaveText('Lean 已验证当前证书');
    const path = resolve(evidenceDirectory, 'rii-accepted.png');
    await receipt.screenshot({ path });
    await info.attach('Actual RII acceptance', { path, contentType: 'image/png' });
    await page.getByRole('button', { name: '撤销', exact: true }).click();
    await page.getByRole('button', { name: '恢复', exact: true }).click();
    await expect(receipt.getByRole('status')).toHaveText('当前证书尚未提交 Lean');
  });

  test('binds real AAA and ABA receipts to the selected state and withdraws the option on a tilted projection', async ({ page }, info) => {
    await page.goto('/');
    await page.getByRole('button', { name: '多项式', exact: true }).click();
    const original = page.getByRole('region', { name: '多项式的原结图', exact: true });
    const c2 = original.getByRole('button', { name: '交叉点 C2，正交叉', exact: true });
    if (await c2.getAttribute('aria-pressed') !== 'true') await c2.press('Enter');
    const guide = page.getByRole('region', { name: '逐步推导', exact: true });
    const receipt = guide.getByRole('region', { name: '当前平滑态 Lean 核验', exact: true });
    const observed: unknown[] = [];
    for (const [state, circles, contribution] of [['AAA', 2, '-A^{5}-A'], ['ABA', 1, 'A']] as const) {
      if (state === 'ABA') await guide.getByRole('button', { name: 'B 平滑', exact: true }).click();
      await expect(guide.getByTestId('smoothing-state')).toContainText(state);
      await expect(guide.getByTestId('smoothing-contribution').locator('annotation')).toHaveText(contribution);
      await expect(receipt.getByRole('status')).toHaveText('本态尚未提交 Lean');
      const replyPromise = page.waitForResponse(response => response.url().endsWith('/api/verify-smoothing') && response.request().method() === 'POST');
      await receipt.getByRole('button', { name: '用 Lean 核验本态', exact: true }).click();
      const response = await replyPromise;
      const submitted = response.request().postDataJSON() as SmoothingClaim;
      const reply = await response.json();
      expect(submitted.choices.join('')).toBe(state);
      expect(submitted.circles).toBe(circles);
      expect(response.ok()).toBe(true);
      expect(reply).toMatchObject({ status: 'accepted', theorem: 'KnotLab.SmoothingCheck.check_sound', circles });
      await expect(receipt.getByRole('status')).toHaveText('Lean 已核验当前平滑态');
      observed.push({ state, submitted, reply });
    }
    const path = resolve(evidenceDirectory, 'aba-accepted.png');
    await guide.screenshot({ path });
    await info.attach('Actual ABA acceptance', { path, contentType: 'image/png' });
    const body = JSON.stringify({ mocked: false, productionPreview: process.env.KNOTLAB_E2E_PREVIEW === '1', observed }, null, 2) + '\n';
    writeFileSync(resolve(evidenceDirectory, 'ui-smoothing-receipts.json'), body);
    await info.attach('Actual submitted states and receipts', { body, contentType: 'application/json' });
    await original.getByLabel('数学投影').selectOption('tilt');
    await expect(receipt).toHaveCount(0);
    await expect(guide.getByText(/选用已逐端口核对的 XY 图/)).toBeVisible();
  });
});
