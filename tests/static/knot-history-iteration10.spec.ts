import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import history from '../../data/knowledge/iteration-10/knot-history.json' with { type: 'json' };

test('ordinary static root and subpath serve independent story routes, course citations and exact new diagrams', async ({ page, request, baseURL }, info) => {
  await page.goto('./#history/history-alexander-1928');
  await page.reload();
  await expect(page.locator('.history-milestone')).toHaveAttribute('data-history-id', 'history-alexander-1928');
  const manuscript = readFileSync('data/knowledge/history-stories/history-alexander-1928.md', 'utf8');
  const headings = manuscript.split(/\r?\n/).filter(line => line.startsWith('## ')).map(line => line.slice(3));
  await expect(page.locator('.story-section > h3')).toHaveText(headings);
  await expect(page.locator('.story-plate').getByRole('tab')).toHaveCount(3);
  await expect(page.locator('.history-primary-sources')).toContainText('Alexander');
  await expect(page.locator('.knot-history-page a[href^="#course"]')).toHaveCount(0);
  await page.goto('./#course/alex-minor');
  await expect(page.locator('[data-lecture-section="iteration10-minor-row-sum-counterexample"]')).toBeAttached();
  await page.locator('.course-history-context a[href="#history/history-alexander-1928"]').click();
  await expect(page.locator('.history-milestone')).toHaveAttribute('data-history-id', 'history-alexander-1928');
  await page.goto('./#history/unknot-sum');
  const image = page.locator('.story-section .reading-sketch img');
  await expect(page.locator('.story-closing-figure img')).toHaveCount(1);
  await image.scrollIntoViewIfNeeded();
  await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBe(260);
  await expect(page.locator('.history-primary-sources')).toContainText('Hermiller');
  const figures = ['course', 'history'].flatMap(kind => JSON.parse(readFileSync('data/knowledge/iteration-10/' + kind + '-figure-catalogue.json', 'utf8')).figures);
  const observations = [];
  for (const figure of figures) {
    const url = new URL(figure.path, baseURL!).href;
    const response = await request.get(url);
    expect(response.status(), figure.id).toBe(200);
    expect(response.headers()['content-type']).toContain('image/svg+xml');
    const bytes = await response.body();
    expect(createHash('sha256').update(bytes).digest('hex')).toBe(figure.sha256);
    const milestone = history.milestones.find(item => item.figureIds.includes(figure.id));
    observations.push({ id: figure.id, sha256: figure.sha256, url, historicalEntry: milestone?.id ?? null });
  }
  await expect(page.locator('.knot-history-page .katex-error')).toHaveCount(0);
  await info.attach('Static history assets', { body: JSON.stringify({ checkedAt: new Date().toISOString(), baseURL, observations }, null, 2), contentType: 'application/json' });
  await page.screenshot({ path: info.outputPath('static-history-primary-locators.png') });
});
