import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const declarationStart = /^(?:@\[[^\]]+\]\s*)?(?:(?:private|protected|noncomputable|scoped|partial)\s+)*(?:theorem|lemma|def|structure|inductive|abbrev|class)\s+([^\s:([{]+)/;
const commandStart = /^(?:\/-|\s*$|namespace |section\b|end\b|attribute\b|instance\b|open\b|set_option\b|@\[(?:.+)\]\s*$|#)/;

function scanSource(source) {
  const lines = source.split(/\r?\n/);
  const scopes = [];
  const positions = new Map();
  let commentDepth = 0;
  for (const [index, line] of lines.entries()) {
    const inComment = commentDepth !== 0;
    for (const [token] of line.matchAll(/\/-|-\/|--/g)) {
      if (token === '--' && !commentDepth) break;
      if (token === '/-') commentDepth++;
      if (token === '-/' && commentDepth) commentDepth--;
    }
    if (commentDepth || inComment || line.startsWith('/-')) continue;
    const namespace = /^namespace\s+(\S+)/.exec(line);
    if (namespace) scopes.push(namespace[1]);
    if (/^(?:noncomputable )?section\b/.test(line)) scopes.push('');
    if (/^end\b/.test(line)) scopes.pop();
    const declaration = declarationStart.exec(line);
    if (!declaration) continue;
    const name = declaration[1].startsWith('_root_.') ? declaration[1].slice(7)
      : [...scopes.filter(Boolean), declaration[1]].join('.');
    let end = index + 1;
    while (end < lines.length && !declarationStart.test(lines[end]) &&
           (!commandStart.test(lines[end]) || lines[end].trim() === '')) end++;
    while (end > index + 1 && !lines[end - 1].trim()) end--;
    positions.set(name, { line: index + 1, end });
  }
  return positions;
}

export function declarationLocations(root, declarations) {
  const modules = new Map();
  return Object.fromEntries(declarations.map(({ name, module }) => {
    if (!modules.has(module)) {
      const filename = join(root, 'formalization', module.replaceAll('.', '/') + '.lean');
      modules.set(module, scanSource(readFileSync(filename, 'utf8')));
    }
    const location = modules.get(module).get(name);
    assert.ok(location, 'Missing exact Lean source location for ' + name);
    return [name, { module, ...location }];
  }));
}
