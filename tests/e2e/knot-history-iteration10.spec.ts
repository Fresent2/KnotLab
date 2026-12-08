import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import history from '../../data/knowledge/iteration-10/knot-history.json' with { type: 'json' };
import stories from '../../data/knowledge/history-story-index.json' with { type: 'json' };
import plates from '../../data/knowledge/history-plates.json' with { type: 'json' };
import enrichment from '../../data/knowledge/iteration-10/course-enrichment.json' with { type: 'json' };
import { drawTrefoilByMouse, drawingStudio } from './drawing-support';

test('moves through three illustrated steps, the archival magnification and the chronology on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#history');
  const story = page.locator('.history-milestone');
  const archive = story.locator('.story-archive');
  await archive.getByRole('button', { name: '看显微图' }).click();
  await expect.poll(() => archive.locator('img').evaluate(async image => {
    const photo = image as HTMLImageElement;
    await photo.decode(); return photo.naturalWidth;
  })).toBe(1902);
  await archive.getByRole('button', { name: '看石片' }).click();
  await expect(archive.locator('img')).toHaveAttribute('src', /maras-stone\.jpg$/);
  const plate = story.locator('.story-plate');
  const tabs = plate.getByRole('tab');
  await tabs.first().focus();
  await page.keyboard.press('End');
  await expect(tabs.nth(2)).toBeFocused();
  await expect(plate.getByRole('tabpanel')).toContainText('合股');
  await page.keyboard.press('ArrowRight');
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
  const slider = page.getByRole('slider', { name: '选择历史节点' });
  await slider.focus();
  await page.keyboard.press('End');
  await expect(slider).toHaveAttribute('aria-valuetext', /2026/);
  await expect(story).toHaveAttribute('data-history-id', 'first-cord');
  await page.locator('.timeline-preview a').click();
  await expect(story).toHaveAttribute('data-history-id', 'unknot-sum');
  expect(await page.locator('.knot-history-page').evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  await page.goto('/#history/history-jones-1985');
  const jones = page.locator('.story-plate');
  await jones.getByRole('tab').last().click();
  await jones.getByLabel('取值 t').selectOption('2');
  await expect(jones.getByRole('tabpanel').locator('p')).toHaveText(/三叶结读作 -6，镜像读作 9\/16/);
  await jones.getByLabel('取值 t').selectOption('-1');
  await expect(jones.getByRole('tabpanel').locator('p')).toHaveText(/三叶结读作 -3，镜像读作 -3/);
});

test('reads recent deposits on demand and keeps an accessible bibliography when the journal is offline', async ({ page }) => {
  let requested = 0;
  await page.route('https://api.crossref.org/journals/0218-2165/works?**', route => {
    requested++;
    if (requested > 1) return route.abort();
    return route.fulfill({ json: { message: { items: [
      { DOI: '10.1234/example', title: ['Sample knot paper'], 'published-online': { 'date-parts': [[2026, 1, 2]] } }
    ] } } });
  });
  await page.goto('/#history');
  const shelf = page.locator('.history-research');
  await expect(shelf.locator('summary')).toBeVisible();
  expect(requested).toBe(0);
  await shelf.locator('summary').click();
  await expect(shelf.getByRole('link', { name: 'Sample knot paper' })).toHaveAttribute('href', 'https://doi.org/10.1234/example');
  await expect(shelf.getByRole('status')).toContainText('已同步');
  await shelf.getByRole('button', { name: '刷新题录' }).click();
  await expect(shelf.getByRole('status')).toContainText('暂时无法连接');
  await expect(shelf.locator('time')).toHaveText('2026-01-02');
  await page.reload();
  await shelf.locator('summary').click();
  await expect(shelf.getByRole('status')).toContainText('暂时无法连接');
  await expect(shelf.getByRole('link')).toHaveCount(3);
});

test('the standalone story directory supports dates, keyboard selection and original Fox references', async ({ page }) => {
  await page.goto('/#academy');
  await page.getByRole('link', { name: '阅读纽结历史故事', exact: true }).click();
  const article = page.locator('.history-milestone');
  await expect(article).toHaveAttribute('data-history-id', 'first-cord');
  const directory = page.getByRole('complementary', { name: '历史故事目录' });
  await directory.getByLabel('搜索历史问题、人物或年份').fill('Fox 1954');
  const result = directory.locator('a[href="#history/history-fox-1954"]');
  await result.press('Enter');
  await expect(article).toHaveAttribute('data-history-id', 'history-fox-1954');
  await article.locator('.citation-marks button').first().click();
  const ref = article.locator('.bibliography-entry[open]').first();
  await expect(ref).toContainText('Theorem (2.1)');
  await expect(ref.getByRole('link', { name: '打开原文' })).toHaveAttribute('href', /fox2\.pdf$/);
  await ref.getByRole('button', { name: '返回引用处' }).click();
  await expect(article.locator('.citation-marks button').first()).toBeFocused();
  await directory.getByRole('button', { name: '清除筛选' }).click();
  await directory.locator('.history-list a').first().focus();
  await page.keyboard.press('End');
  await expect(directory.locator('.history-list a').last()).toBeFocused();
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#history\/net$/);
});

test('every story renders its full manuscript, monochrome illustration and references in reading order', async ({ page }) => {
  test.setTimeout(150_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/#history');
  for (const chapter of stories.chapters) {
    await page.evaluate(id => { location.hash = 'history/' + id; }, chapter.id);
    const article = page.locator('.history-milestone');
    await expect(article).toHaveAttribute('data-history-id', chapter.id);
    const sections = article.locator('.story-section');
    expect(await sections.count()).toBeGreaterThanOrEqual(4);
    const plate = article.locator('.story-plate');
    const expected = plates[chapter.id as keyof typeof plates];
    await expect(plate.getByRole('tab')).toHaveText(expected.steps.map(step => step.title));
    for (let i = 0; i < expected.steps.length; i++) {
      const tab = plate.getByRole('tab').nth(i);
      await tab.click();
      await expect(plate.getByRole('tabpanel')).toContainText(expected.steps[i].caption);
      await expect(plate.getByRole('img')).toHaveAccessibleName(expected.steps[i].caption);
    }
    const paragraphs = readFileSync('data/knowledge/history-stories/' + chapter.id + '.md', 'utf8').split(/\r?\n/).filter(line => line.trim() && !line.startsWith('#'));
    expect((await sections.locator(':scope > p').allTextContents()).map(p => p.replace(/(?:\[\d+\])+$/g, ''))).toEqual(paragraphs);
    const image = article.locator('.reading-sketch img');
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBe(260);
    await expect(image).toHaveAttribute('alt', chapter.caption);
    const refs = chapter.citations.length ? chapter.citations : history.milestones.find(item => item.id === chapter.id)!.citations.map(c => c.sourceId);
    for (const id of refs) await expect(article.locator('[data-source-id="' + id + '"]')).toHaveCount(1);
    await expect(article.locator('.story-section + .reading-bibliography + nav')).toHaveCount(1);
    await expect(article.locator('a[href^="#course"], a[href^="#theorem"], a[href^="#academy"], .history-activity')).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

test('eight enriched old lessons expose24 new sections and16 distinct hinted and answered exercises at390px', async ({ page }, info) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 390, height: 844 });
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const [index, lesson] of enrichment.lessons.entries()) {
    await page.goto('/#course/' + lesson.lessonId);
    if (index === 4) await page.getByRole('button', { name: '切换深色主题', exact: true }).click();
    // A sixth global destination used to wrap beyond a fixed 42px header row.
    // No horizontal overflow alone could detect the resulting reader-toolbar overlap.
    const headerLayout = await page.evaluate(() => {
      const header = document.querySelector<HTMLElement>('.app-header')!;
      const toolbar = document.querySelector<HTMLElement>('.reader-toolbar')!;
      const bounds = (element: Element) => {
        const rect = element.getBoundingClientRect();
        return { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right };
      };
      return { header: bounds(header), toolbar: bounds(toolbar),
        buttons: Array.from(header.querySelectorAll('button')).filter(button => button.getClientRects().length > 0)
          .map(button => ({ label: button.getAttribute('aria-label') ?? button.innerText, ...bounds(button) })) };
    });
    expect(headerLayout.buttons.length).toBeGreaterThanOrEqual(6);
    for (const button of headerLayout.buttons) {
      expect(button.left, lesson.lessonId + ': ' + button.label + ' left').toBeGreaterThanOrEqual(headerLayout.header.left - 1);
      expect(button.right, lesson.lessonId + ': ' + button.label + ' right').toBeLessThanOrEqual(headerLayout.header.right + 1);
      expect(button.top, lesson.lessonId + ': ' + button.label + ' top').toBeGreaterThanOrEqual(headerLayout.header.top - 1);
      expect(button.bottom, lesson.lessonId + ': ' + button.label + ' bottom').toBeLessThanOrEqual(headerLayout.header.bottom + 1);
    }
    expect(headerLayout.header.bottom, lesson.lessonId + ': global header must not cover the reading toolbar')
      .toBeLessThanOrEqual(headerLayout.toolbar.top + 1);
    await info.attach(lesson.lessonId + ' header geometry', { body: JSON.stringify(headerLayout, null, 2), contentType: 'application/json' });
    const article = page.locator('.course-article');
    await expect(article.getByRole('region', { name: '本课在历史中的位置' })).toContainText(lesson.motivation.slice(0, 15));
    for (const section of lesson.sections) {
      const current = article.locator('[data-lecture-section="' + section.id + '"]');
      await current.scrollIntoViewIfNeeded();
      await expect(current).toBeVisible();
      await expect(current).toContainText(section.title);
    }
    const activities = article.locator('.course-exercise').filter({ hasText: 'Iteration10 · ' });
    await expect(activities).toHaveCount(2);
    for (let i = 0; i < 2; i++) {
      const activity = activities.nth(i);
      await activity.getByText('先看提示', { exact: true }).click();
      await activity.getByText('核对答案与理由', { exact: true }).click();
      await expect(activity.locator('details[open]')).toHaveCount(2);
    }
    await expect(article.locator('.katex-error')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), lesson.lessonId).toBe(true);
    if (index === 0 || index === 4 || index === 7) await page.screenshot({ path: info.outputPath(lesson.lessonId + '-answered-390.png') });
  }
  expect(errors).toEqual([]);
});

test('history detours preserve real mouse drawing, current route selection, undo and the history reading position', async ({ page }, info) => {
  test.setTimeout(90_000);
  await page.goto('/#draw');
  await drawTrefoilByMouse(page);
  const originalCurve = await drawingStudio(page).getByTestId('drawing-curve').getAttribute('d');
  const crossingLabels = drawingStudio(page).locator('.drawing-crossing-label');
  await expect(crossingLabels).toHaveText(['C1 +', 'C2 +', 'C3 +']);
  await drawingStudio(page).getByRole('button', { name: '镜像', exact: true }).click();
  await expect(crossingLabels).toHaveText(['C1 −', 'C2 −', 'C3 −']);
  const mirrorCurve = await drawingStudio(page).getByTestId('drawing-curve').getAttribute('d');
  await drawingStudio(page).getByRole('button', { name: '送入同图推导', exact: true }).click();
  const routes = page.getByTestId('invariant-routes');
  await routes.getByRole('button', { name: 'Alexander 路线', exact: true }).click();
  await routes.getByRole('navigation', { name: 'Alexander步骤' }).getByRole('button', { name: /Alexander 矩阵/ }).click();
  await routes.getByRole('button', { name: '矩阵 C2 x3', exact: true }).click();
  const selection = await routes.getByTestId('ir-selection').innerText();
  await page.getByRole('button', { name: '结理论历史', exact: true }).click();
  await page.locator('.history-list a[href="#history/history-fox-1954"]').click();
  await page.locator('.story-section').nth(1).evaluate(el => el.scrollIntoView({ block: 'start' }));
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  const historyY = await page.evaluate(() => scrollY);
  await page.getByRole('button', { name: '不变量脉络', exact: true }).click();
  await expect(routes.getByTestId('ir-selection')).toHaveText(selection);
  await page.getByRole('button', { name: '结理论历史', exact: true }).click();
  await expect(page.locator('.history-milestone')).toHaveAttribute('data-history-id', 'history-fox-1954');
  await expect(page.locator('.story-section').nth(1)).toBeInViewport();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(historyY, 0);
  await page.getByRole('button', { name: '不变量脉络', exact: true }).click();
  await page.getByRole('button', { name: '返回编辑当前绘图', exact: true }).click();
  await expect(drawingStudio(page).getByTestId('drawing-curve')).toHaveAttribute('d', mirrorCurve!);
  await expect(crossingLabels).toHaveText(['C1 −', 'C2 −', 'C3 −']);
  await drawingStudio(page).getByRole('button', { name: '撤销绘图', exact: true }).click();
  await expect(drawingStudio(page).getByTestId('drawing-curve')).toHaveAttribute('d', originalCurve!);
  await expect(crossingLabels).toHaveText(['C1 +', 'C2 +', 'C3 +']);
  await expect(drawingStudio(page).getByRole('button', { name: '重做绘图', exact: true })).toBeEnabled();
  await info.attach('History detour observation', { body: JSON.stringify({ historyY, drawingWasMouseCreated: true, preservedRouteSelection: selection,
    crossingSignsBeforeMirror: ['+', '+', '+'], afterMirrorAndReturn: ['−', '−', '−'], afterUndo: ['+', '+', '+'], undoAvailable: true }), contentType: 'application/json' });
});

test('the four archival textbook SVGs enlarge and download unchanged in narrow course and theorem readers', async ({ page }, info) => {
  test.setTimeout(90_000);
  const figures = ['course', 'history'].flatMap(kind => JSON.parse(readFileSync('data/knowledge/iteration-10/' + kind + '-figure-catalogue.json', 'utf8')).figures) as {id: string; width: number; path: string; sha256: string; lessonIds: string[]; theoremIds: string[]}[];
  expect(figures).toHaveLength(4);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [i, item] of figures.entries()) {
    const milestone = history.milestones.find(entry => entry.figureIds.includes(item.id));
    await page.goto(milestone ? '/#theorem/' + item.theoremIds[0] : '/#course/' + item.lessonIds[0]);
    if (i === 2) await page.getByRole('button', { name: '切换深色主题', exact: true }).click();
    const figure = page.locator('[data-figure-id="' + item.id + '"]').first();
    await figure.scrollIntoViewIfNeeded();
    await expect.poll(() => figure.locator('img').evaluate(image => (image as HTMLImageElement).naturalWidth)).toBe(item.width);
    await figure.getByRole('button', { name: '放大图形', exact: true }).click();
    expect(await figure.locator('.textbook-figure-paper').evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await figure.getByRole('button', { name: '适合页面', exact: true }).click();
    await figure.locator('summary').click();
    const pending = page.waitForEvent('download');
    await figure.getByRole('link', { name: '下载原创 SVG', exact: true }).click();
    const download = await pending;
    const bytes = readFileSync((await download.path())!);
    expect(createHash('sha256').update(bytes).digest('hex'), item.id).toBe(item.sha256);
    expect(bytes.equals(readFileSync('apps/web/public/' + item.path))).toBe(true);
    await figure.scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath(item.id + '-390.png') });
  }
});

test('unknown historical deep links stay explicit after reload and the mobile directory can recover without losing the filter', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#history/not-a-published-node');
  await expect(page.getByRole('heading', { name: '没有找到这个历史节点', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: '没有找到这个历史节点', exact: true })).toBeVisible();
  await page.getByRole('button', { name: '打开故事目录', exact: true }).click();
  await page.getByLabel('筛选历史阶段', { exact: true }).selectOption('polynomial-routes');
  await page.getByLabel('搜索历史问题、人物或年份').fill('Jones 1985');
  await expect(page.locator('.history-list a[href="#history/history-jones-1985"]')).toBeVisible();
  await page.locator('.history-list a[href="#history/history-jones-1985"]').click();
  await expect(page.locator('.history-milestone')).toHaveAttribute('data-history-id', 'history-jones-1985');
  await expect(page.getByRole('button', { name: '打开故事目录', exact: true })).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('button', { name: '打开故事目录', exact: true }).click();
  await expect(page.getByLabel('搜索历史问题、人物或年份')).toHaveValue('Jones 1985');
  await page.getByLabel('搜索历史问题、人物或年份').fill('no such entry');
  await expect(page.locator('.history-empty')).toBeVisible();
  await expect(page.locator('.history-milestone')).toHaveAttribute('data-history-id', 'history-jones-1985');
});
