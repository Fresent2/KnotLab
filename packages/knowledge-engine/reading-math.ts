/** Explicit author markup only: no formula guessing is performed in the reader. */
export type ReadingToken =
  | { kind: 'text' | 'code'; value: string }
  | { kind: 'math'; value: string; block: boolean };

/**
 * Keep prose and code escaped by React; only delimited TeX reaches KaTeX.
 * Inline $…$ and \(…\), display $$…$$ and \[…\], and `code` are supported.
 * An unmatched opener stays visible as text so an authoring error is not hidden.
 */
export function readingTokens(source: string): ReadingToken[] {
  const pattern = /`[^`\n]+`|(?<!\\)\$\$[\s\S]+?(?<!\\)\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|(?<!\\)\$(?!\$)[^$\n]+?(?<!\\)\$(?!\$)/g;
  const tokens: ReadingToken[] = [];
  let end = 0;
  for (const match of source.matchAll(pattern)) {
    const start = match.index!;
    if (start > end) tokens.push({ kind: 'text', value: source.slice(end, start) });
    const part = match[0];
    if (part.startsWith('`')) tokens.push({ kind: 'code', value: part.slice(1, -1) });
    else if (part.startsWith('$$') || part.startsWith('\\[')) {
      tokens.push({ kind: 'math', value: part.slice(2, -2), block: true });
    } else {
      const width = part.startsWith('\\(') ? 2 : 1;
      tokens.push({ kind: 'math', value: part.slice(width, -width), block: false });
    }
    end = start + part.length;
  }
  if (end < source.length) tokens.push({ kind: 'text', value: source.slice(end) });
  return tokens;
}
