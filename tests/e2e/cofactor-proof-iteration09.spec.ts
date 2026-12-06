import { expect, test } from '@playwright/test';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import figures from '../../data/knowledge/iteration-09/figure-catalogue.json' with { type: 'json' };

const directory = process.env.KNOTLAB_MATH_EVIDENCE_DIR || 'evidence/iteration-09/math-browser';
test.beforeEach(() => mkdirSync(directory, { recursive: true }));

test('reads the completed cofactor argument, its actual formal gap and the old cover lemma with a return path', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/#theorem/alexander-cofactor-theorem');
  const proof = page.getByTestId('proof-workspace');
  await expect(proof.locator('.proof-title .proof-badge')).toHaveText('C · 尚待形式化');
  await expect(proof.locator('.proof-scope')).toContainText('本条完整结论尚无匹配的正式证明');
  await expect(proof.locator('.proof-step')).toHaveCount(14);
  await expect(proof.locator('.proof-formal')).toHaveCount(0);
  await expect(proof.locator('#alexander-cofactor-fitting-common-generators-i09')).toContainText('共同生成元');
  await expect(proof.locator('#alexander-cofactor-nonzero-cycle-i09')).toContainText('单分支');
  await expect(proof.locator('#alexander-cofactor-zero-crossing-i09')).toContainText('零交叉');
  await expect(proof.locator('.proof-obligations')).toContainText('Fitting理想');
  await expect(proof.locator('.proof-obligations')).toContainText('FoxCheck.check_sound只检查给定有限代数证书');

  await proof.getByRole('navigation', { name: '定理页内导航' }).getByRole('button', { name: '自然语言证明', exact: true }).click();
  await expect(proof.locator('#proof-natural')).toBeFocused();
  const cover = proof.locator('.proof-step-basis a[href="#theorem/alexander-cover-chain-model"]').first();
  await cover.click();
  await expect(page).toHaveURL(/#theorem\/alexander-cover-chain-model$/);
  await expect(proof.locator('.proof-title .proof-badge')).toHaveText('C · 尚待形式化');
  await page.getByRole('navigation', { name: '证明追溯返回' }).getByRole('link').click();
  await expect(page).toHaveURL(/#theorem\/alexander-cofactor-theorem$/);
  await expect(proof.locator('.proof-step')).toHaveCount(14);

  await proof.getByRole('navigation', { name: '定理页内导航' }).getByRole('button', { name: '文献来源', exact: true }).click();
  // The enriched course contributes another citation to the same work. Identify
  // the original theorem's exact locator, rather than assuming one use per title.
  const primary = proof.locator('.source-reference')
    .filter({ has: page.locator('summary', { hasText: 'Free Differential Calculus. II.' }) })
    .filter({ has: page.locator('summary', { hasText: 'pp.199–202' }) });
  await expect(primary).toHaveCount(1);
  await primary.locator('summary').click();
  await expect(primary).toContainText('pp.199–202');
  await expect(primary).toContainText('已核读所列段落');
  await expect(primary.getByRole('link', { name: /打开原文/ })).toHaveAttribute('href', 'https://webhomes.maths.ed.ac.uk/~v1ranick/papers/fox2.pdf');
  await expect(proof.locator('.katex-error')).toHaveCount(0);
  await proof.locator('#alexander-cofactor-fitting-common-generators-i09').scrollIntoViewIfNeeded();
  await page.screenshot({ path: directory + '/cofactor-common-generators.png' });
  expect(errors).toEqual([]);
});

test('reads the four deepened lessons and exact new diagrams, primary locators and answered activities at 390px', async ({ page }, info) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 390, height: 844 });
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  const observations: object[] = [];
  const sections: Record<string, string> = {
    'fox-calculus': 'iteration09-fox-normal-consequence',
    'alexander-module': 'iteration09-module-fitting-common-generators',
    'fox-alexander-matrix': 'iteration09-matrix-underarc-cycle',
    'alex-minor': 'iteration09-minor-empty-and-one-crossing',
  };
  for (const [lesson, sectionId] of Object.entries(sections)) {
    await page.goto('/#course/' + lesson);
    const article = page.locator('.course-article');
    const section = article.locator('[data-lecture-section="' + sectionId + '"]');
    await section.scrollIntoViewIfNeeded();
    await expect(section).toBeVisible();
    const primary = section.locator('.source-reference').first();
    await primary.locator('summary').click();
    await expect(primary.getByRole('link', { name: /打开原文/ })).toHaveAttribute('href', /^https:\/\//);
    await expect(primary).toContainText('已核读所列段落');
    const exercises = article.locator('.course-exercise').filter({ hasText: 'Iteration09 · ' });
    await expect(exercises).toHaveCount(2);
    for (let index = 0; index < 2; index++) {
      const exercise = exercises.nth(index);
      await exercise.getByText('先看提示', { exact: true }).click();
      await exercise.getByText('核对答案与理由', { exact: true }).click();
      await expect(exercise.locator('details[open]')).toHaveCount(2);
    }
    await expect(article.locator('.katex-error')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), lesson).toBe(true);
    observations.push({ lesson, sectionId, actualSourceText: await primary.innerText(), newAnsweredActivities: 2 });
  }
  for (const [index, item] of figures.figures.entries()) {
    await page.goto('/#course/' + item.lessonIds[0]);
    if (index === 1) await page.getByRole('button', { name: '切换深色主题', exact: true }).click();
    const figure = page.locator('[data-figure-id="' + item.id + '"]').first();
    await figure.scrollIntoViewIfNeeded();
    await expect.poll(() => figure.locator('img').evaluate(image => (image as HTMLImageElement).naturalWidth)).toBe(900);
    await figure.getByRole('button', { name: '放大图形', exact: true }).click();
    const measured = await figure.locator('.textbook-figure-paper').evaluate(element => ({
      localWidth: element.clientWidth, contentWidth: element.scrollWidth,
      pageWidth: document.documentElement.scrollWidth, viewport: innerWidth,
    }));
    expect(measured.contentWidth).toBeGreaterThan(measured.localWidth);
    expect(measured.pageWidth).toBeLessThanOrEqual(measured.viewport + 1);
    await figure.getByRole('button', { name: '适合页面', exact: true }).click();
    await figure.locator('summary').click();
    await expect(figure).toContainText('由实际数学对象生成');
    const downloadPromise = page.waitForEvent('download');
    await figure.getByRole('link', { name: '下载原创 SVG', exact: true }).click();
    const download = await downloadPromise;
    const bytes = readFileSync((await download.path())!);
    expect(createHash('sha256').update(bytes).digest('hex')).toBe(item.sha256);
    expect(bytes.equals(readFileSync('apps/web/public/' + item.path))).toBe(true);
    await figure.scrollIntoViewIfNeeded();
    await page.screenshot({ path: directory + '/' + item.id + '-390.png' });
    observations.push({ figure: item.id, measured, actualDownloadedSha256: item.sha256,
      theme: await page.locator('html').getAttribute('data-theme') });
  }
  expect(errors).toEqual([]);
  const body = JSON.stringify({
    checkedAt: new Date().toISOString(), browser: info.project.use.browserName || 'chromium',
    baseURL: info.project.use.baseURL, productionPreview: process.env.KNOTLAB_E2E_PREVIEW === '1',
    humanParticipants: 0, mockedLean: false,
    scope: 'Real rendered proof/course/source links, SVG loading and downloads, local enlargement and new answer disclosures. No new Lean theorem is claimed.',
    observations,
  }, null, 2) + '\n';
  writeFileSync(directory + '/cofactor-reading-observations.json', body);
  await info.attach('Actual cofactor reading observations', { body, contentType: 'application/json' });
});
