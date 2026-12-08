import { expect, test, type Locator, type Page } from '@playwright/test';

const readerFor = (page: Page) => page.getByTestId('knowledge-reader');
const scrollTop = (element: Locator) => element.evaluate(node => node.scrollTop);

async function readingPosition(reader: Locator) {
  return reader.evaluate(node => ({ top: node.scrollTop, height: node.clientHeight }));
}

async function expectPositionRestored(reader: Locator, position: { top: number; height: number }) {
  // Compare the actual departure position, allowing a small fraction of a viewport
  // for subpixel font/layout differences rather than depending on an article height.
  await expect.poll(async () => Math.abs(await scrollTop(reader) - position.top))
    .toBeLessThan(Math.max(2, position.height / 25));
}

async function expectHistoryFocus(page: Page, destination: string) {
  const active = await page.evaluate(() => {
    const element = document.activeElement;
    return {
      tag: element?.tagName,
      role: element?.getAttribute('role'),
      label: element?.getAttribute('aria-label'),
      className: element?.className,
      inReader: Boolean(element?.closest('[data-testid="knowledge-reader"]')),
    };
  });
  console.log('History focus:', destination, JSON.stringify(active));
  await test.info().attach('history-focus-' + destination, { body: JSON.stringify(active, null, 2), contentType: 'application/json' });
  expect.soft(active.tag, `History navigation to ${destination} must not leave keyboard focus on the page body`).not.toBe('BODY');
}

async function moveOverVisibleContent(page: Page, target: Locator) {
  const reader = readerFor(page);
  const [box, viewport] = await Promise.all([target.boundingBox(), reader.boundingBox()]);
  expect(box).not.toBeNull();
  expect(viewport).not.toBeNull();
  const left = Math.max(box!.x, viewport!.x);
  const right = Math.min(box!.x + box!.width, viewport!.x + viewport!.width);
  const top = Math.max(box!.y, viewport!.y);
  const bottom = Math.min(box!.y + box!.height, viewport!.y + viewport!.height);
  expect(right).toBeGreaterThan(left);
  expect(bottom).toBeGreaterThan(top);
  await page.mouse.move((left + right) / 2, (top + bottom) / 2);
}

async function wheelReader(page: Page) {
  const reader = readerFor(page);
  const before = await readingPosition(reader);
  await moveOverVisibleContent(page, reader);
  await page.mouse.wheel(0, before.height * 0.8);
  await expect.poll(() => scrollTop(reader)).toBeGreaterThan(before.top);
  return before;
}

async function expectFixedShell(page: Page, headerTop: number) {
  const header = page.locator('.app-header');
  await expect(header).toBeInViewport();
  await expect.poll(async () => Math.abs((await header.boundingBox())!.y - headerTop)).toBeLessThan(1);
  await expect.poll(() => page.evaluate(() => Math.abs(window.scrollY))).toBeLessThan(1);
  const [heading, reader, toolbar] = await Promise.all([
    header.boundingBox(), readerFor(page).boundingBox(), page.locator('.reader-toolbar').boundingBox(),
  ]);
  expect(reader!.y).toBeGreaterThanOrEqual(heading!.y + heading!.height - 1);
  expect(reader!.y + reader!.height).toBeLessThanOrEqual(page.viewportSize()!.height + 1);
  expect(toolbar!.y).toBeGreaterThanOrEqual(heading!.y + heading!.height - 1);
  const buttons = await header.getByRole('button').evaluateAll(elements => elements.map(element => {
    const box = element.getBoundingClientRect();
    return { name: element.getAttribute('aria-label') || element.textContent, left: box.left, right: box.right, top: box.top, bottom: box.bottom };
  }));
  expect(buttons.length).toBeGreaterThan(0);
  for (const button of buttons) {
    const message = `Header button ${button.name} should stay inside the header and above the reading toolbar`;
    expect(button.left, message).toBeGreaterThanOrEqual(heading!.x - 1);
    expect(button.right, message).toBeLessThanOrEqual(heading!.x + heading!.width + 1);
    expect(button.top, message).toBeGreaterThanOrEqual(heading!.y - 1);
    expect(button.bottom, message).toBeLessThanOrEqual(heading!.y + heading!.height + 1);
    expect(button.bottom, message).toBeLessThanOrEqual(toolbar!.y + 1);
  }
}

const readingPages = [
  { name: 'knowledge entry', hash: '#knowledge/trefoil-eight-states', ready: '.node-detail .teaching-steps' },
  { name: 'course lesson', hash: '#course/state-sum', ready: '.worked-example .worked-steps' },
  { name: 'source catalog', hash: '#sources', ready: '.source-catalog .source-card' },
];

for (const entry of readingPages) test(`scrolls the ${entry.name} with a real wheel while the application header stays visible`, async ({ page }) => {
  await page.goto('/' + entry.hash);
  const reader = readerFor(page);
  await expect(reader).toHaveAccessibleName('知识正文');
  await expect(reader).toHaveAttribute('tabindex', '0');
  await expect(reader.locator(entry.ready).first()).toBeAttached();
  await expect(page.locator('.app-shell')).toHaveClass(/reading-session/);
  await expect.poll(() => reader.evaluate(node => node.scrollHeight - node.clientHeight)).toBeGreaterThan(0);
  const headerTop = (await page.locator('.app-header').boundingBox())!.y;
  await wheelReader(page);
  await expectFixedShell(page, headerTop);
  const nestedScrollers = await reader.evaluate(node => Array.from(node.querySelectorAll<HTMLElement>('*'))
    .filter(child => child.scrollHeight > child.clientHeight + 2 &&
      /^(auto|scroll)$/.test(getComputedStyle(child).overflowY))
    .map(child => child.getAttribute('aria-label') || child.className || child.tagName));
  expect(nestedScrollers, 'Long reading content should use the main vertical scrollbar').toEqual([]);
});

test('lets vertical wheel input over long Lean source continue through the main reader', async ({ page }) => {
  await page.goto('/#lean/KnotLab.PortDiagram.openSkeleton_restore/source');
  const reader = readerFor(page);
  const source = reader.locator('.lean-source pre');
  await expect(source).toContainText('theorem openSkeleton_restore');
  await source.evaluate(node => node.scrollIntoView({ block: 'start' }));
  const before = await readingPosition(reader);
  const sourceTop = await scrollTop(source);
  await moveOverVisibleContent(page, source);
  await page.mouse.wheel(0, before.height / 2);
  await expect.poll(() => scrollTop(reader)).toBeGreaterThan(before.top);
  expect(await scrollTop(source)).toBe(sourceTop);
  expect(await source.evaluate(node => node.scrollHeight - node.clientHeight)).toBeLessThanOrEqual(2);
  await expect.poll(() => page.evaluate(() => Math.abs(window.scrollY))).toBeLessThan(1);
});

test('jumps to the same proof again after the reader has scrolled back to its paragraph links', async ({ page }) => {
  await page.goto('/#knowledge/r2-bracket');
  const reader = readerFor(page);
  const jump = reader.getByRole('button', { name: '跳到证明', exact: true });
  const proof = reader.getByRole('region', { name: '详细证明', exact: true });
  const heading = proof.getByRole('heading', { name: '详细证明', exact: true });
  await expect(proof.locator('.teaching-steps > li')).toHaveCount(3);
  for (let attempt = 0; attempt < 2; attempt++) {
    await jump.scrollIntoViewIfNeeded();
    const before = await scrollTop(reader);
    await jump.click();
    await expect(page).toHaveURL(/#knowledge\/r2-bracket\/proof$/);
    await expect.poll(() => scrollTop(reader)).toBeGreaterThan(before);
    await expect(heading).toBeInViewport();
    const [proofBox, readerBox] = await Promise.all([heading.boundingBox(), reader.boundingBox()]);
    expect(proofBox!.y).toBeGreaterThanOrEqual(readerBox!.y - 1);
    expect(proofBox!.y - readerBox!.y).toBeLessThan(readerBox!.height / 4);
  }
});

test('restores the source filters and the actual reading position after a course visit', async ({ page }) => {
  await page.goto('/#sources');
  const reader = readerFor(page);
  const catalog = reader.getByRole('region', { name: '课程文献索引' });
  const directory = page.getByRole('complementary', { name: '知识目录', exact: true });
  const query = directory.getByRole('searchbox', { name: '搜索文献' });
  const chapter = directory.getByLabel('文献所属章节');
  await query.fill('Jones');
  await chapter.selectOption('jones');
  await expect.poll(() => catalog.locator('.source-card').count()).toBeGreaterThan(1);
  const count = await catalog.locator('.source-card').count();
  await wheelReader(page);
  const courseLink = catalog.locator('.source-card').last().getByRole('button', { name: /^课程 ·/ }).first();
  await courseLink.scrollIntoViewIfNeeded();
  const departure = await readingPosition(reader);
  expect(departure.top).toBeGreaterThan(0);
  await courseLink.click();
  await expect(page.locator('.course-heading h2')).toBeFocused();
  await expect(page.locator('.course-heading h2')).toBeInViewport();
  await page.goBack();
  await expect(page).toHaveURL(/#sources$/);
  await expect(query).toHaveValue('Jones');
  await expect(chapter).toHaveValue('jones');
  await expect(catalog.locator('.source-card')).toHaveCount(count);
  await expectPositionRestored(reader, departure);
  await expect(courseLink).toBeInViewport();
  await expectHistoryFocus(page, 'source-back');
});

test('keeps independent article and course reading positions through back and forward navigation', async ({ page }) => {
  await page.goto('/#knowledge/trefoil-eight-states');
  const reader = readerFor(page);
  const article = reader.locator('.node-detail');
  await expect(article.locator('.teaching-steps > li').first()).toBeAttached();
  const courseLink = article.getByRole('navigation', { name: '相关入门小节' })
    .getByRole('button', { name: '逐态相加与系数抵消', exact: true });
  await courseLink.scrollIntoViewIfNeeded();
  const articlePosition = await readingPosition(reader);
  expect(articlePosition.top).toBeGreaterThan(0);
  await courseLink.click();
  await expect(page).toHaveURL(/#course\/state-sum$/);
  const courseHeading = reader.getByRole('heading', { name: '逐态相加与系数抵消', exact: true });
  await expect(courseHeading).toBeFocused();
  await expect(courseHeading).toBeInViewport();
  await wheelReader(page);
  const coursePosition = await readingPosition(reader);
  await page.goBack();
  await expect(page).toHaveURL(/#knowledge\/trefoil-eight-states$/);
  await expect(article.locator('.teaching-steps > li').first()).toBeAttached();
  await expectPositionRestored(reader, articlePosition);
  await expect(courseLink).toBeInViewport();
  await expectHistoryFocus(page, 'knowledge-back');
  await page.goForward();
  await expect(page).toHaveURL(/#course\/state-sum$/);
  await expect(reader.locator('.worked-example .worked-steps')).toBeAttached();
  await expectPositionRestored(reader, coursePosition);
  await expectHistoryFocus(page, 'course-forward');
  await expect.poll(() => page.evaluate(() => Math.abs(window.scrollY))).toBeLessThan(1);
});

test('supports native PageDown when the main reading area has keyboard focus', async ({ page }) => {
  await page.goto('/#course/state-sum');
  const reader = readerFor(page);
  await expect(reader.locator('.worked-example .worked-steps')).toBeAttached();
  await reader.focus();
  await expect(reader).toBeFocused();
  const before = await readingPosition(reader);
  const headerTop = (await page.locator('.app-header').boundingBox())!.y;
  await page.keyboard.press('PageDown');
  await expect.poll(() => scrollTop(reader)).toBeGreaterThan(before.top);
  await expect(reader).toBeFocused();
  await expectFixedShell(page, headerTop);
});

test('returns focus when the 390px directory closes and keeps wide formulas inside the reader', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#knowledge/trefoil-eight-states');
  const reader = readerFor(page);
  await expect(reader.locator('.teaching-steps')).toBeAttached();
  await expectFixedShell(page, (await page.locator('.app-header').boundingBox())!.y);
  const toggle = page.getByRole('button', { name: '展开知识目录', exact: true });
  await expect(toggle).toBeVisible();
  await toggle.press('Enter');
  const close = page.getByRole('complementary', { name: '知识目录', exact: true })
    .getByRole('button', { name: '收起知识目录', exact: true });
  await expect(close).toBeVisible();
  await close.press('Enter');
  await expect(toggle).toBeFocused();
  await expect(toggle).toBeInViewport();
  await toggle.press('Enter');
  await page.getByRole('navigation', { name: '知识节点', exact: true })
    .getByRole('button', { name: '正三叶结的八态账本', exact: true }).press('Enter');
  await expect(toggle).toBeVisible();
  await expect(reader.locator('.node-detail')).toBeFocused();
  await expect(page.getByRole('searchbox', { name: '搜索知识条目' })).toBeHidden();

  const formula = reader.locator('.node-detail .statement-card + .math-block').first();
  await formula.scrollIntoViewIfNeeded();
  await expect.poll(() => formula.evaluate(node => node.scrollWidth - node.clientWidth)).toBeGreaterThan(0);
  await moveOverVisibleContent(page, formula);
  await page.mouse.wheel(await formula.evaluate(node => node.clientWidth), 0);
  await expect.poll(() => formula.evaluate(node => node.scrollLeft)).toBeGreaterThan(0);
  const before = await readingPosition(reader);
  await page.mouse.wheel(0, before.height / 2);
  await expect.poll(() => scrollTop(reader)).toBeGreaterThan(before.top);
  expect(await formula.evaluate(node => node.scrollTop)).toBe(0);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect(await reader.evaluate(node => node.scrollWidth)).toBeLessThanOrEqual(await reader.evaluate(node => node.clientWidth));
});

test('keeps the 390px directory open while typing a theorem search and closes it after Enter selects the result', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#knowledge/trefoil-eight-states');
  await expect(readerFor(page).locator('.teaching-steps')).toBeAttached();
  await expectFixedShell(page, (await page.locator('.app-header').boundingBox())!.y);
  const toggle = page.getByRole('button', { name: '展开知识目录', exact: true });
  await toggle.press('Enter');
  const directory = page.getByRole('complementary', { name: '知识目录', exact: true });
  const search = directory.getByRole('searchbox', { name: '搜索知识条目' });
  await search.focus();
  const title = 'RII 的局部 Laurent 恒等式';
  let typed = '';
  for (const character of title) {
    await search.pressSequentially(character);
    typed += character;
    await expect(search).toHaveValue(typed);
    await expect(search).toBeFocused();
    await expect(directory).toBeVisible();
  }
  await expect(directory.getByRole('navigation', { name: '知识节点', exact: true })
    .getByRole('button', { name: title, exact: true })).toBeVisible();
  await search.press('Enter');
  await expect(toggle).toBeVisible();
  await expect(directory).toBeHidden();
  await expect(page).toHaveURL(/#knowledge\/r2-bracket$/);
  const article = readerFor(page).locator('.node-detail');
  await expect(article).toBeFocused();
  await expect(article.getByRole('heading', { name: title, exact: true })).toBeInViewport();
});

test('returns to the latest workbench and its actual scroll position after reading a proof or lesson', async ({ page }) => {
  await page.goto('/');
  const algebraTab = page.getByRole('button', { name: '多项式', exact: true });
  const geometryTab = page.getByRole('button', { name: '图与几何', exact: true });
  await algebraTab.click();
  const method = page.locator('.polynomial-method');
  await expect(method).toBeVisible();
  const box = (await method.boundingBox())!;
  const viewport = page.viewportSize()!;
  await page.mouse.move(box.x + box.width / 2,
    (Math.max(0, box.y) + Math.min(viewport.height, box.y + box.height)) / 2);
  const initialScroll = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, viewport.height * 0.8);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(initialScroll);

  const proofLink = page.getByRole('button', { name: '查阅本方法的图解与依据', exact: true });
  await proofLink.scrollIntoViewIfNeeded();
  const algebraPosition = await page.evaluate(() => ({ top: window.scrollY, height: window.innerHeight }));
  expect(algebraPosition.top).toBeGreaterThan(0);
  await proofLink.click();
  await expect(page).toHaveURL(/#knowledge\/bracket\/proof$/);
  await expect(readerFor(page).getByRole('region', { name: '定义与推导', exact: true })).toBeVisible();
  const returnToWorkbench = page.getByRole('button', { name: '返回工作台', exact: true });
  await returnToWorkbench.click();
  await expect(algebraTab).toHaveAttribute('aria-current', 'page');
  await expect(readerFor(page)).toBeHidden();
  await expect.poll(() => page.evaluate(top => Math.abs(window.scrollY - top), algebraPosition.top))
    .toBeLessThan(Math.max(2, algebraPosition.height / 25));
  await expect(proofLink).toBeInViewport();

  await geometryTab.click();
  await page.getByRole('button', { name: '逐步推导', exact: true }).click();
  const guide = page.getByRole('region', { name: '逐步推导', exact: true });
  const lessonLink = guide.getByRole('button', { name: '读这一步的中文讲解', exact: true });
  await lessonLink.scrollIntoViewIfNeeded();
  const geometryPosition = await page.evaluate(() => ({ top: window.scrollY, height: window.innerHeight }));
  await lessonLink.click();
  await expect(page).toHaveURL(/#course\/ab-smoothing$/);
  await expect(readerFor(page).getByRole('region', { name: '纽结入门课程', exact: true })).toBeVisible();
  await returnToWorkbench.click();
  await expect(geometryTab).toHaveAttribute('aria-current', 'page');
  await expect(algebraTab).not.toHaveAttribute('aria-current', 'page');
  await expect(readerFor(page)).toBeHidden();
  await expect.poll(() => page.evaluate(top => Math.abs(window.scrollY - top), geometryPosition.top))
    .toBeLessThan(Math.max(2, geometryPosition.height / 25));
  await expect(lessonLink).toBeInViewport();
});
