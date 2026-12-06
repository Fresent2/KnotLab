import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { foxCertificateTheorem, type DrawingFoxCertificate } from '../../packages/certificate-engine/fox';
import type { FoxCertificateCase } from '../fixtures/fox-cases';
import { drawByMouse, drawTrefoilByMouse, drawingAnnotation, drawingPanel, drawingStudio } from './drawing-support';

const binary = new URL(`../../formalization/.lake/build/bin/${process.platform === 'win32' ? 'knotcheck.exe' : 'knotcheck'}`, import.meta.url);
const fixtures = JSON.parse(readFileSync(new URL('../fixtures/fox-cases.json', import.meta.url), 'utf8')) as FoxCertificateCase[];
const evidenceDirectory = resolve(process.env.KNOTLAB_FOX_EVIDENCE_DIR ?? 'evidence/iteration-05/fox');
const certificatePanel = (page: Page) => page.getByRole('region', { name: '当前绘图 Fox 计算证书', exact: true });

async function submitCurrent(page: Page) {
  const panel = certificatePanel(page);
  await expect(panel.getByRole('status')).toHaveText('当前 Fox 计算尚未提交 Lean');
  const responsePromise = page.waitForResponse(response => response.url().endsWith('/api/verify-fox') && response.request().method() === 'POST');
  await panel.getByRole('button', { name: '用 Lean 核验当前 Fox 计算', exact: true }).click();
  const response = await responsePromise;
  const submitted = response.request().postDataJSON() as DrawingFoxCertificate;
  const reply = await response.json();
  expect(response.ok()).toBe(true);
  expect(reply).toMatchObject({ status: 'accepted', theorem: foxCertificateTheorem, inputKey: submitted.inputKey });
  await expect(panel.getByRole('status')).toHaveText('Lean 已核验当前 Fox 计算');
  return { submitted, reply };
}

test.describe('actual compiled Lean Fox certificates', () => {
  test.skip(!existsSync(binary), 'Real knotcheck is absent: run the fixed Lean build. A skip is not an acceptance test.');
  test.beforeEach(() => {
    mkdirSync(evidenceDirectory, { recursive: true });
    test.info().annotations.push({ type: 'scope', description: 'Actual Vite HTTP bridge and compiled Lean checker. No route interception or fake acceptance.' });
  });

  test('accepts real diagrams and rejects all altered Fox fields over HTTP', async ({ request }, info) => {
    test.setTimeout(120_000);
    const receipts: unknown[] = [];
    let leanRejected = 0, transportRejected = 0;
    const mustReachLean = new Set(['raw coefficient', 'matrix coefficient', 'relation letter sign', 'Fox prefix',
      'deleted row', 'deleted column', 'normalizing shift', 'normalizing sign'].map(name => `tampered ${name}`));
    for (const row of fixtures) {
      const response = await request.post('/api/verify-fox', { data: row.certificate });
      const payload = await response.json();
      expect(response.status(), row.name).toBe(200);
      expect(payload.status, row.name).toBe(row.accepted ? 'accepted' : 'rejected');
      if (row.accepted) expect(payload).toMatchObject({ theorem: foxCertificateTheorem, inputKey: row.certificate.inputKey });
      else {
        expect(typeof payload.reason, row.name).toBe('string');
        expect(payload.theorem, row.name).toBeUndefined();
        expect(payload.inputKey, row.name).toBeUndefined();
        if (mustReachLean.has(row.name)) expect(payload.stage, `${row.name} must reach the actual Lean checker`).toBe('lean');
        if (payload.stage === 'lean') leanRejected++;
        if (payload.stage === 'transport') transportRejected++;
      }
      receipts.push({ name: row.name, acceptedExpected: row.accepted, httpStatus: response.status(), response: payload });
    }
    const report = { verifiedAt: new Date().toISOString(), backend: 'actual Vite bridge with numerical preflight → compiled knotcheck',
      mocked: false, productionPreview: process.env.KNOTLAB_E2E_PREVIEW === '1',
      executableSha256: createHash('sha256').update(readFileSync(binary)).digest('hex'),
      accepted: fixtures.filter(row => row.accepted).length, rejected: fixtures.filter(row => !row.accepted).length,
      leanRejected, transportRejected, receipts };
    const body = JSON.stringify(report, null, 2) + '\n';
    writeFileSync(resolve(evidenceDirectory, 'http-receipts.json'), body);
    await info.attach('actual Fox HTTP receipts', { body, contentType: 'application/json' });
    console.log(`Actual Fox HTTP: ${report.accepted} accepted, ${report.leanRejected} rejected by Lean, ${report.transportRejected} rejected at the input boundary; production ${report.productionPreview}; no mocks.`);
  });

  test('draws an unknot with the mouse and actually certifies the empty determinant', async ({ page }, info) => {
    await page.goto('/#draw');
    await drawByMouse(page, Array.from({ length: 12 }, (_, i) => ({ x: 2 * Math.cos(i * Math.PI / 6), y: 2 * Math.sin(i * Math.PI / 6) })));
    await drawingStudio(page).getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
    await drawingPanel(page, 'Alexander');
    await expect(drawingAnnotation(page, 'alexander')).toHaveText('1');
    const evidence = await submitCurrent(page);
    expect(evidence.submitted.diagram.isolatedCircles).toBe(1);
    expect(evidence.submitted.presentation.generators).toHaveLength(1);
    expect(evidence.submitted.presentation.relations).toEqual([]);
    expect(evidence.submitted.minor).toEqual([]);
    expect(evidence.submitted.raw).toEqual([[0, '1']]);
    const body = JSON.stringify({ mocked: false, inputMethod: 'real mouse events from blank canvas', ...evidence }, null, 2) + '\n';
    writeFileSync(resolve(evidenceDirectory, 'mouse-unknot-receipt.json'), body);
    const path = resolve(evidenceDirectory, 'mouse-unknot-accepted.png');
    await certificatePanel(page).screenshot({ path });
    await info.attach('actual mouse unknot acceptance', { path, contentType: 'image/png' });
  });

  test('certifies a mouse trefoil, exports the exact claim, and withdraws it after a crossing edit and undo', async ({ page }, info) => {
    test.setTimeout(90_000);
    await page.goto('/#draw');
    await drawTrefoilByMouse(page);
    const studio = drawingStudio(page), panel = certificatePanel(page);
    const calculate = studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true });
    await calculate.click();
    await drawingPanel(page, 'Alexander');
    await expect(drawingAnnotation(page, 'alexander')).toHaveText('t^{-1}-1+t');
    const first = await submitCurrent(page);
    expect(first.submitted.presentation.relations).toHaveLength(3);
    expect(first.submitted.fox.derivatives.every(row => row.steps.length === 4)).toBe(true);
    expect(first.submitted.normalized).toEqual([[-1, '1'], [0, '-1'], [1, '1']]);
    await panel.getByText('证书内容与证明范围', { exact: true }).click();
    const downloadPromise = page.waitForEvent('download');
    await panel.getByRole('button', { name: '下载当前 Fox 证书 JSON', exact: true }).click();
    const download = await downloadPromise, filename = info.outputPath('mouse-trefoil-fox-certificate.json');
    await download.saveAs(filename);
    expect(JSON.parse(readFileSync(filename, 'utf8'))).toEqual(first.submitted);
    const path = resolve(evidenceDirectory, 'mouse-trefoil-accepted.png');
    await panel.screenshot({ path });
    await info.attach('actual mouse trefoil acceptance', { path, contentType: 'image/png' });

    await studio.getByRole('button', { name: '绘图交叉 C1，已确认', exact: true }).locator('circle').click();
    await expect(page.getByText('Lean 已核验当前 Fox 计算', { exact: true })).toHaveCount(0);
    await calculate.click();
    await expect(drawingAnnotation(page, 'alexander')).toHaveText('1');
    const changed = await submitCurrent(page);
    expect(changed.submitted.inputKey).not.toBe(first.submitted.inputKey);
    expect(changed.submitted.normalized).toEqual([[0, '1']]);
    await studio.getByRole('button', { name: '撤销绘图', exact: true }).click();
    await expect(page.getByText('Lean 已核验当前 Fox 计算', { exact: true })).toHaveCount(0);
    await calculate.click();
    await expect(drawingAnnotation(page, 'alexander')).toHaveText('t^{-1}-1+t');
    const restored = await submitCurrent(page);
    expect(restored.submitted.inputKey).toBe(first.submitted.inputKey);
    const body = JSON.stringify({ mocked: false, inputMethod: 'real mouse events from blank canvas', first, changed, restored }, null, 2) + '\n';
    writeFileSync(resolve(evidenceDirectory, 'mouse-trefoil-receipts.json'), body);
    await info.attach('current input bindings through edit and undo', { body, contentType: 'application/json' });
  });

  test('actually certifies the repeated-generator Fox row of a newly inserted geometric RI curl and its elimination', async ({ page }, info) => {
    await page.goto('/#draw');
    await drawByMouse(page, [{ x: -2, y: -1 }, { x: 2, y: -1 }, { x: 0, y: 2 }]);
    const studio = drawingStudio(page);
    await studio.getByRole('button', { name: 'RI 局部变换', exact: true }).click();
    const canvas = studio.getByTestId('drawing-canvas');
    await canvas.scrollIntoViewIfNeeded();
    const midpoint = await canvas.evaluate(element => {
      const point = new DOMPoint(0, 1).matrixTransform((element as SVGSVGElement).getScreenCTM()!);
      return { x: point.x, y: point.y };
    });
    await page.mouse.click(midpoint.x, midpoint.y);
    await expect(studio.getByTestId('ri-window-status')).toContainText('空圆盘检查通过');
    await studio.getByLabel('RI 圆盘半径').fill('0.45');
    await studio.getByRole('button', { name: '插入负 RI 卷曲', exact: true }).click();
    await expect(studio.getByTestId('drawing-validation')).toContainText('图已通过检查');
    await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
    await drawingPanel(page, 'Alexander');
    await expect(drawingAnnotation(page, 'alexander')).toHaveText('1');
    const curled = await submitCurrent(page);
    expect(curled.submitted.presentation.generators).toHaveLength(1);
    expect(curled.submitted.presentation.relations[0].exponent).toBe(-1);
    expect(curled.submitted.presentation.relations[0].word.every(letter => letter.generator === 0)).toBe(true);
    expect(curled.submitted.matrix).toEqual([[[]]]);
    expect(curled.submitted.minor).toEqual([]);
    expect(curled.submitted.raw).toEqual([[0, '1']]);

    await studio.getByRole('button', { name: 'RI 实验', exact: true }).click();
    await studio.getByRole('button', { name: '消去本次 RI 卷曲', exact: true }).click();
    await expect(page.getByText('Lean 已核验当前 Fox 计算', { exact: true })).toHaveCount(0);
    await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
    await drawingPanel(page, 'Alexander');
    await expect(drawingAnnotation(page, 'alexander')).toHaveText('1');
    const eliminated = await submitCurrent(page);
    expect(eliminated.submitted.presentation.relations).toEqual([]);
    expect(eliminated.submitted.inputKey).not.toBe(curled.submitted.inputKey);
    const body = JSON.stringify({ mocked: false, scope: 'Actual Fox algebra receipts after geometric RI insertion and witnessed elimination; not a Lean geometric RI certificate.', curled, eliminated }, null, 2) + '\n';
    writeFileSync(resolve(evidenceDirectory, 'mouse-ri-fox-receipts.json'), body);
    await info.attach('actual Fox receipts for a new RI curl', { body, contentType: 'application/json' });
  });

  test('opens the current receipt proof, downloads its exact Lean module and returns to the unchanged drawing', async ({ page }, info) => {
    await page.goto('/#draw?example=trefoil');
    const studio = drawingStudio(page);
    await studio.getByRole('button', { name: '计算 Jones 与 Alexander', exact: true }).click();
    await drawingPanel(page, 'Alexander');
    await expect(drawingAnnotation(page, 'alexander')).toHaveText('t^{-1}-1+t');
    await submitCurrent(page);
    const curve = await studio.getByTestId('drawing-curve').getAttribute('d');
    await certificatePanel(page).getByText('证书内容与证明范围', { exact: true }).click();
    await certificatePanel(page).getByRole('link', { name: '阅读本检查器的自然语言证明、Lean 源码与审计', exact: true }).click();
    await expect(page).toHaveURL(/#theorem\/fox-certificate-soundness$/);
    const proof = page.getByTestId('proof-workspace');
    await expect(proof.getByRole('heading', { name: '自然语言证明', exact: true })).toBeVisible();
    const formal = proof.locator('details.proof-formal').filter({ has: page.getByText(foxCertificateTheorem, { exact: true }) });
    await formal.locator('summary').click();
    await expect(formal.locator('.proof-axioms')).toContainText('实际构建与白名单审计通过');
    const downloadPromise = page.waitForEvent('download');
    await formal.getByRole('button', { name: '下载完整 Lean 模块', exact: true }).click();
    const download = await downloadPromise, path = info.outputPath('FoxCheck.lean');
    await download.saveAs(path);
    expect(readFileSync(path, 'utf8')).toBe(readFileSync(new URL('../../formalization/KnotLab/FoxCheck.lean', import.meta.url), 'utf8'));
    await page.goBack();
    await expect(studio).toBeVisible();
    await expect(studio.getByTestId('drawing-curve')).toHaveAttribute('d', curve!);
    await expect(drawingAnnotation(page, 'alexander')).toHaveText('t^{-1}-1+t');
    await expect(certificatePanel(page).getByRole('status')).toHaveText('Lean 已核验当前 Fox 计算');
  });
});
