import { defineConfig } from '@playwright/test';
import base from '../playwright.config';
import { resolve } from 'node:path';

export default defineConfig({
  ...base,
  testDir: resolve(process.cwd(), 'tests/e2e'),
  testMatch: 'math-reading.spec.ts',
  outputDir: './run',
});
