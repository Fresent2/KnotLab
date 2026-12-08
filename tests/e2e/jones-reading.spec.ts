import { expect, test } from '@playwright/test';

test('the Fox lesson starts the lecture straight after its introduction at both reading widths', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/#course/fox-calculus');
    const course = page.locator('.course-article');
    const intro = course.locator('.lecture-intro');
    const lecture = course.locator('.course-lecture');
    const exercises = course.getByRole('region', { name: '课末练习', exact: true });
    await expect(exercises.locator('.course-question')).toHaveCount(0);
    await expect(exercises.locator('.course-exercise').first()).toContainText('练习 1');
    const bibliography = course.getByRole('region', { name: '本节原文出处', exact: true });
    const [a, b, e, f] = await Promise.all([intro.boundingBox(), lecture.boundingBox(), exercises.boundingBox(), bibliography.boundingBox()]);
    expect(b!.y - (a!.y + a!.height)).toBeLessThan(72);
    expect(e!.y).toBeGreaterThanOrEqual(b!.y + b!.height - 1);
    expect(f!.y).toBeGreaterThanOrEqual(e!.y + e!.height - 1);
    await course.getByRole('button', { name: '跳到课末练习' }).click();
    await expect(exercises.getByRole('heading', { name: '课末练习' })).toBeFocused();
  }
});

test('reads a Jones lesson with end exercises, follows a footnote and computes a new triple', async ({ page }) => {
  await page.goto('/#course/jones-variable');
  const course = page.locator('.course-article');
  const notes = course.getByRole('region', { name: '课末练习', exact: true });
  const main = course.locator('.worked-example');
  const [left, right] = await Promise.all([main.boundingBox(), notes.boundingBox()]);
  expect(right!.y).toBeGreaterThanOrEqual(left!.y + left!.height);
  await notes.getByRole('button', { name: '查看解答', exact: true }).click();
  await expect(notes.locator('.course-answer')).toBeVisible();
  await course.getByRole('button', { name: '进入三图关系实验' }).click();
  const lab = course.getByRole('region', { name: 'Jones 三图关系实验' });
  await expect(lab.getByRole('status')).toContainText('系数都相等');
  await lab.getByLabel('闭辫示例').selectOption({ label: '单个卷曲' });
  await expect(lab.getByRole('row', { name: /定向平滑/ })).toContainText('空词');
  await expect(lab.getByRole('row', { name: /定向平滑/ }).locator('annotation')).toHaveText('-t^{-\\frac{1}{2}}-t^{\\frac{1}{2}}');
  await lab.getByLabel('闭辫示例').selectOption({ label: '八字结' });
  await lab.getByLabel('替换位置').selectOption('1');
  await expect(lab.getByRole('row', { name: /负交叉/ })).toContainText('1, -2, 1, -2');
  const marker = course.locator('[data-lecture-section="jones-reading-skein"]').getByRole('button', {name: /^参考文献 /}).first();
  await marker.click();
  const entry = course.locator('.bibliography-entry[open]').filter({ has: page.locator('.citation-return') });
  await expect(entry.getByRole('link', { name: '打开原文', exact: true })).toHaveAttribute('href', /kauffmanjones/);
  await entry.getByRole('button', { name: '返回引用处' }).click();
  await expect(marker).toBeFocused();
  await expect(page).toHaveURL(/#course\/jones-variable$/);
});

test('navigates to the end exercises on a phone and keeps the historical bibliography last', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#course/state-sum');
  await page.getByRole('button', { name: '跳到课末练习' }).click();
  const notes = page.getByRole('region', { name: '课末练习', exact: true });
  await expect(notes.getByRole('heading', { name: '课末练习' })).toBeInViewport();
  expect(await page.locator('[data-reader-scroll]').evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  await page.goto('/#history/history-khovanov-2000');
  const milestone = page.locator('.history-milestone');
  await expect(milestone.getByRole('region', { name: '参考文献' })).toContainText('Proposition 27');
  expect(await milestone.locator('.reading-bibliography').evaluate(el => el.previousElementSibling?.classList.contains('story-section'))).toBe(true);
  await milestone.locator('.story-section .citation-marks button').click();
  await expect(milestone.locator('.bibliography-entry[open]')).toContainText('Duke Math. J.');
});

test('aligns the two Jones proof figures with their paragraphs and computes their examples', async ({ page }) => {
  await page.goto('/#course/jones-variable');
  for (const [section, kind, value] of [
    ['iteration04-variable-mod-four', 'residue', ['ABA', '1', '-8']],
    ['iteration04-variable-oriented-state', 'oriented', ['Hopf 链', '2', '2']]
  ] as const) {
    const block = page.locator('[data-lecture-section="' + section + '"]');
    const image = block.locator('..').locator('[data-sketch="' + kind + '"]');
    await image.scrollIntoViewIfNeeded();
    const [text, art] = await Promise.all([block.boundingBox(), image.boundingBox()]);
    expect(art!.x).toBeGreaterThanOrEqual(text!.x + text!.width);
    expect(Math.abs(art!.y - text!.y)).toBeLessThan(35);
    await expect(image.locator('tbody tr').last().locator('th, td')).toHaveText([...value]);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const section = page.locator('[data-lecture-section="iteration04-variable-mod-four"]');
  const image = section.locator('..').locator('[data-sketch="residue"]');
  const [a, b] = await Promise.all([section.boundingBox(), image.boundingBox()]);
  expect(b!.y).toBeGreaterThanOrEqual(a!.y + a!.height);
  expect(await page.locator('[data-reader-scroll]').evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
});
