import { expect, test } from '@playwright/test';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import type { DrawingFoxCertificate } from '../../packages/certificate-engine/fox';
import { checkerBinary } from './support';

test('preserves an actual lemma chain but resets its origin across App pushState into another workbench proof', async ({ page }) => {
  const original = '#theorem/fox-certificate-soundness';
  await page.goto('/' + original);
  const proof = page.getByTestId('proof-workspace');
  await proof.locator('.proof-dependency-list a[href="#theorem/abelianized-fox-product-rule"]').click();
  await expect(page).toHaveURL(/#theorem\/abelianized-fox-product-rule$/);
  const back = page.getByRole('navigation', { name: '证明追溯返回', exact: true });
  await expect(back.getByRole('link')).toHaveAttribute('href', original);
  await back.getByRole('link').click();
  await expect(page).toHaveURL(/#theorem\/fox-certificate-soundness$/);
  await proof.getByLabel('本命题使用的定义').getByRole('link', { name: 'KnotLab.FoxCheck.Claim', exact: true }).click();
  await expect(page).toHaveURL(/#lean\/KnotLab.FoxCheck.Claim$/);
  await expect(page.locator('.lean-source pre')).toContainText('structure Claim');
  await expect(back.getByRole('link')).toHaveAttribute('href', original);

  // This toolbar button updates App state and history.pushState; it does not
  // perform a native hash navigation. Exercise that actual integration path.
  await page.evaluate(() => {
    const state = window as unknown as { __proofHashEvents: number };
    state.__proofHashEvents = 0;
    window.addEventListener('hashchange', () => { state.__proofHashEvents++; });
  });
  await page.getByRole('navigation', { name: '工作区', exact: true }).getByRole('button', { name: '不变量脉络', exact: true }).click();
  await expect(page).toHaveURL(/#invariants$/);
  expect(await page.evaluate(() => (window as unknown as { __proofHashEvents: number }).__proofHashEvents)).toBe(0);
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem('knotlab-proof-origin-v1'))).toBeNull();
  await expect(back).toHaveCount(0);

  const invariants = page.getByTestId('invariant-routes');
  await invariants.getByRole('button', { name: '二元 Kauffman', exact: true }).click();
  await invariants.getByRole('link', { name: /定理、证明与 Lean/ }).click();
  await expect(page).toHaveURL(/#theorem\/kauffman-ri-normalization$/);
  await expect(back).toHaveCount(0);
  await proof.getByLabel('本命题使用的定义').getByRole('link', { name: 'KnotLab.Kauffman.normalize', exact: true }).click();
  await expect(page).toHaveURL(/#lean\/KnotLab.Kauffman.normalize$/);
  await expect(back.getByRole('link')).toHaveAttribute('href', '#theorem/kauffman-ri-normalization');
  await expect(back).not.toContainText('当前 Fox');
});

test('keyboard activation of a contract step focuses its real proof heading and identifies the source of teaching edges', async ({ page }) => {
  await page.goto('/#theorem/fox-certificate-soundness');
  const proof = page.getByTestId('proof-workspace');
  const stepButton = proof.getByTestId('proof-contract').first().locator('.proof-covered-steps button').first();
  await stepButton.focus();
  await page.keyboard.press('Enter');
  const heading = proof.locator('#fox-certificate-derivative h3');
  await expect(heading).toBeFocused();
  await expect(heading).toHaveAttribute('tabindex', '-1');
  await expect(heading).toBeInViewport();
  await expect(proof.locator('#fox-certificate-derivative .proof-step-references')).toContainText('作者/代理逐项整理');
  await expect(proof.locator('#fox-certificate-derivative .proof-step-references')).toContainText('本轮真人试用人数为 0');
});

interface HeldFoxReply {
  holdNext: boolean;
  ready: boolean;
  delivered: boolean;
  submitted?: DrawingFoxCertificate;
  actualReply?: unknown;
  release: () => void;
}

test('a real Lean rejection arriving after coefficient A to B to A cannot resurrect the aborted pending experiment', async ({ page }, info) => {
  test.setTimeout(90_000);
  await page.addInitScript(() => {
    const nativeFetch = window.fetch.bind(window);
    const state = { holdNext: false, ready: false, delivered: false, submitted: undefined as unknown,
      actualReply: undefined as unknown, release: () => {} };
    (window as unknown as { __heldFoxReply: typeof state }).__heldFoxReply = state;
    window.fetch = async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      if (!state.holdNext || !url.endsWith('/api/verify-fox')) return nativeFetch(input, init);
      state.holdNext = false;
      state.submitted = typeof init?.body === 'string' ? JSON.parse(init.body) : undefined;
      // Transport control only: ignore this request's cancellation so a late
      // real result can reach the component. The body and server are unchanged.
      const response = await nativeFetch(input, { ...init, signal: undefined });
      const nativeJson = response.json.bind(response);
      response.json = async () => {
        const actual = await nativeJson();
        state.actualReply = actual;
        await new Promise<void>(resolve => { state.release = resolve; state.ready = true; });
        state.delivered = true;
        return actual; // Return the exact parsed server reply, never a mock verdict.
      };
      return response;
    };
  });
  await page.goto('/#invariants');
  const routes = page.getByTestId('invariant-routes');
  await routes.getByRole('button', { name: 'Alexander 路线', exact: true }).click();
  await routes.getByRole('navigation', { name: 'Alexander步骤' }).getByRole('button', { name: /核验这次计算/ }).click();
  const certificate = routes.getByRole('region', { name: '当前绘图 Fox 计算证书', exact: true });
  const acceptedResponsePromise = page.waitForResponse(response => response.url().endsWith('/api/verify-fox') && response.request().method() === 'POST');
  await certificate.getByRole('button', { name: '用 Lean 核验当前 Fox 计算', exact: true }).click();
  const acceptedResponse = await acceptedResponsePromise;
  const original = acceptedResponse.request().postDataJSON() as DrawingFoxCertificate;
  const accepted = await acceptedResponse.json();
  expect(accepted).toEqual({ status: 'accepted', theorem: 'KnotLab.FoxCheck.check_sound', inputKey: original.inputKey });
  await expect(page.getByTestId('drawing-fox-certificate-status')).toHaveText('Lean 已核验当前 Fox 计算');

  const input = certificate.getByRole('textbox', { name: '反例矩阵系数', exact: true });
  const submit = certificate.getByRole('button', { name: '提交改动后的证书', exact: true });
  const status = page.getByTestId('fox-tamper-status');
  await certificate.getByRole('button', { name: '填入一个错误系数', exact: true }).click();
  const coefficientA = await input.inputValue();
  const correct = original.matrix.flat().find(entry => entry.length)![0][1];
  let coefficientB = BigInt(coefficientA) + 1n;
  while (coefficientB === 0n || coefficientB.toString() === correct || coefficientB.toString() === coefficientA) coefficientB++;
  await page.evaluate(() => { (window as unknown as { __heldFoxReply: HeldFoxReply }).__heldFoxReply.holdNext = true; });
  await submit.click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __heldFoxReply: HeldFoxReply }).__heldFoxReply.ready), { timeout: 20_000 }).toBe(true);
  const held = await page.evaluate(() => { const state = (window as unknown as { __heldFoxReply: HeldFoxReply }).__heldFoxReply;
    return { submitted: state.submitted, actualReply: state.actualReply }; });
  expect(held.actualReply).toMatchObject({ status: 'rejected', stage: 'lean' });
  expect(held.submitted?.drawing).toEqual(original.drawing);
  expect(held.submitted?.presentation).toEqual(original.presentation);

  await input.fill(coefficientB.toString());
  await input.fill(coefficientA);
  await expect(status).toHaveText('错误副本尚未提交');
  await expect(submit).toBeEnabled();
  await page.evaluate(() => { (window as unknown as { __heldFoxReply: HeldFoxReply }).__heldFoxReply.release(); });
  await expect.poll(() => page.evaluate(() => (window as unknown as { __heldFoxReply: HeldFoxReply }).__heldFoxReply.delivered)).toBe(true);
  // Let the real JSON continuation and the component's guarded callback settle.
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => resolve())));
  await expect(status).toHaveText('错误副本尚未提交');
  await expect(submit).toBeEnabled();

  const finalResponsePromise = page.waitForResponse(response => response.url().endsWith('/api/verify-fox') && response.request().method() === 'POST');
  await submit.click();
  const finalResponse = await finalResponsePromise;
  const finalReply = await finalResponse.json();
  expect(finalReply).toMatchObject({ status: 'rejected', stage: 'lean' });
  await expect(status).toHaveText('本机 Lean 已实际拒绝改动后的矩阵');
  const observation = JSON.stringify({
    mockedVerdicts: false, transportControl: 'Held one actual response.json result; ignored only that held request AbortSignal; response contents unchanged.',
    productionPreview: process.env.KNOTLAB_E2E_PREVIEW === '1', checkedAt: new Date().toISOString(),
    checkerSha256: createHash('sha256').update(readFileSync(checkerBinary)).digest('hex'),
    original, accepted, held, editSequence: [coefficientA, coefficientB.toString(), coefficientA], finalReply,
  }, null, 2) + '\n';
  mkdirSync('evidence/iteration-08/browser', { recursive: true });
  writeFileSync('evidence/iteration-08/browser/late-fox-rejection.json', observation);
  await info.attach('Actual Lean replies with delayed delivery only', { contentType: 'application/json', body: observation });
});
