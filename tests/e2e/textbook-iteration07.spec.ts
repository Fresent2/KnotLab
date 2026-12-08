import { expect, test } from '@playwright/test';
import audit from '../../data/knowledge/iteration-07/textbook-audit.json' with { type: 'json' };
import figures from '../../data/knowledge/iteration-07/figure-catalogue.json' with { type: 'json' };

test('eight deepened lectures expose every new section and four distinct answered activities', async ({ page }) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const lesson of audit.lessons) {
    await page.goto('/#course/' + lesson.id);
    const article = page.locator('.course-article');
    for (const id of lesson.newSectionIds) await expect(article.locator('[data-lecture-section="' + id + '"]')).toHaveCount(1);
    const exercises = article.locator('.course-exercise').filter({ hasText: '（第七轮）' });
    await expect(exercises).toHaveCount(4);
    for (let i = 0; i < 4; i++) {
      const exercise = exercises.nth(i);
      await exercise.getByText('先看提示', { exact: true }).click();
      await exercise.getByText('核对答案与理由', { exact: true }).click();
      await expect(exercise.locator('details[open]')).toHaveCount(2);
      await expect(exercise.locator('details[open] p')).toHaveCount(2);
    }
    await expect(article.locator('.katex-error')).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

test('all ten original figures load in real lessons and support local enlargement at 390px in dark mode', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#course/local-moves');
  await page.getByRole('button', { name: '切换深色主题', exact: true }).click();
  for (const item of figures.figures) {
    await page.goto('/#course/' + item.lessonIds[0]);
    const figure = page.locator('[data-figure-id="' + item.id + '"]').first();
    await figure.scrollIntoViewIfNeeded();
    await expect(figure.locator('img')).toBeVisible();
    await expect.poll(() => figure.locator('img').evaluate(img => (img as HTMLImageElement).naturalWidth)).toBe(900);
    await figure.getByRole('button', { name: '放大图形', exact: true }).click();
    const sizes = await figure.locator('.textbook-figure-paper').evaluate(element => ({
      own: element.clientWidth, inner: element.scrollWidth, body: document.body.scrollWidth, viewport: innerWidth,
    }));
    expect(sizes.inner).toBeGreaterThan(sizes.own);
    expect(sizes.body).toBeLessThanOrEqual(sizes.viewport + 1);
    await figure.getByRole('button', { name: '适合页面', exact: true }).click();
    await figure.locator('summary').click();
    await expect(figure).toContainText(item.computed ? '由实际数学对象生成' : '数学构造示意');
    await expect(figure.locator('a[download]')).toHaveAttribute('href', new RegExp(item.path + '$'));
    await expect(figure.locator('.katex-error')).toHaveCount(0);
  }
});

test('the inverse-meridian dictionary and exact experiment navigation remain explicit in rendered reading', async ({ page }) => {
  await page.goto('/#course/diagram-wirtinger');
  const local = page.locator('[data-lecture-section="wirtinger-local"]');
  await expect(local).toContainText('几何正经线');
  await expect(local).toContainText('逆');
  const illustration = page.locator('[data-figure-id="meridian-handle-change"]');
  await illustration.locator('summary').click();
  await expect(illustration).toContainText('程序生成元');
  await expect(illustration).toContainText('反向');
  await page.goto('/#course/alexander-module');
  await expect(page.locator('[data-lecture-section="module-definition"]')).toContainText('几何正经线');
  await expect(page.locator('[data-lecture-section="module-definition"] .katex')).not.toHaveCount(0);
  await page.getByRole('link', { name: '进入本课的可修改实验 →', exact: true }).click();
  // Iteration09 deepens this lesson with the shared-Diagram route. Keep the
  // original spatial deep link checked separately rather than erasing it.
  await expect(page).toHaveURL(/#invariants$/);
  await expect(page.getByTestId('ir-jones-result')).toBeVisible();
  await expect(page.getByTestId('ir-alexander-result')).toBeVisible();
  await page.goto('/#spatial?example=trefoil');
  await expect(page).toHaveURL(/#spatial\?example=trefoil$/);
  await expect(page.getByRole('region', { name: '三维空间纽结建模实验室', exact: true })).toBeVisible();
  await expect(page.getByTestId('spatial-counts')).toContainText('3 交叉');
});
