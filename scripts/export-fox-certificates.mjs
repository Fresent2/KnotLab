import { createServer } from 'vite';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const server = await createServer({ root, configFile: false, server: { middlewareMode: true }, appType: 'custom' });
try {
  const { foxCertificateCases } = await server.ssrLoadModule('/tests/fixtures/fox-cases.ts');
  const cases = foxCertificateCases();
  writeFileSync(new URL('../tests/fixtures/fox-cases.json', import.meta.url), JSON.stringify(cases, null, 2) + '\n');
  console.log(`Fox fixtures: ${cases.filter(row => row.accepted).length} actual drawings; ${cases.filter(row => !row.accepted).length} deliberate changes.`);
} finally { await server.close(); }
