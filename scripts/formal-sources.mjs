import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const formalDirectory = join(root, 'formalization');
export const auditPath = join(root, 'data', 'knowledge', 'lean-audit.json');
export const binary = join(formalDirectory, '.lake', 'build', 'bin', process.platform === 'win32' ? 'knotcheck.exe' : 'knotcheck');

function leanFiles(folder) {
  return readdirSync(folder, { withFileTypes: true }).flatMap(entry => {
    const path = join(folder, entry.name);
    if (entry.isDirectory() && !entry.name.startsWith('.')) return leanFiles(path);
    return entry.name.endsWith('.lean') && entry.isFile() ? [path] : [];
  });
}

export function formalSources() {
  return [...leanFiles(formalDirectory), ...['lean-toolchain', 'lakefile.toml', 'lake-manifest.json']
    .map(name => join(formalDirectory, name))]. sort();
}

export function sourceHash() {
  const digest = createHash('sha256');
  for (const path of formalSources()) {
    digest.update(relative(formalDirectory, path).split(sep).join('/'));
    digest.update('\0');
    digest.update(readFileSync(path, 'utf8').replaceAll('\r\n', '\n'));
    digest.update('\0');
  }
  return digest.digest('hex');
}
