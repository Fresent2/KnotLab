import type { Page } from '@playwright/test';

const checkerName = process.platform === 'win32' ? 'knotcheck.exe' : 'knotcheck';
export const checkerBinary = new URL(`../../formalization/.lake/build/bin/${checkerName}`, import.meta.url);

/** Mobile deliberately starts with the knot visible and the library folded. */
export async function loadPreset(page: Page, name: string) {
  const library = page.getByRole('navigation', { name: '标准纽结' });
  if (!await library.isVisible()) await page.getByRole('button', { name: '展开纽结库', exact: true }).click();
  await library.getByRole('button', { name, exact: true }).click();
}

export async function openInspector(page: Page) {
  const toggle = page.getByRole('button', { name: '展开数学检查器', exact: true });
  if (await toggle.isVisible()) await toggle.click();
}

/** Knowledge navigation is shared by courses, entries and sources, and folds on phones. */
export async function openKnowledgeDirectory(page: Page) {
  const directory = page.getByRole('complementary', { name: '知识目录', exact: true });
  if (!await directory.isVisible()) await page.getByRole('button', { name: '展开知识目录', exact: true }).click();
  return directory;
}
