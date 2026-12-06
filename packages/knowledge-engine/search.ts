/** Normalize mathematical typography while preserving signs and mirror marks. */
function normalize(query: string): string {
  return query.normalize('NFKC').toLowerCase()
    .replace(/[−‐‑‒–—]/g, '-')
    .replace(/\b(?:r2|rii)\b/g, 'rii')
    .replace(/\b(?:r3|riii)\b/g, 'riii')
    .replace(/\\(sigma|delta|lambda)(?![A-Za-z])/g, (_, name: string) => ({ sigma: 'σ', delta: 'δ', lambda: 'λ' })[name] ?? name)
    .replace(/[{}^]/g, '')
    .trim();
}

const compact = (value: string) => value.replace(/[\s_]+/g, '');
const tokens = (value: string) => value.split(/\s+/).filter(Boolean).map(compact);

export type SearchField = { text: string; weight: number };

/** Exact names and identifiers rank above prefixes, aliases and explanatory text. */
export function searchItems<T>(items: readonly T[], query: string, fields: (item: T) => SearchField[]) {
  const normalized = normalize(query);
  if (!normalized) return items.map(item => ({ item, match: '' }));
  const whole = compact(normalized);
  const words = tokens(normalized);
  return items.flatMap(item => {
    const values = fields(item).filter(field => field.text.trim()).map(field => ({ ...field, key: compact(normalize(field.text)) }));
    let best = { score: 0, match: '' };
    for (const { text, key, weight } of values) {
      const quality = key === whole ? 3 : key.startsWith(whole) ? 2 : key.includes(whole) ? 1 : 0;
      const score = quality ? weight + quality * 12 : 0;
      if (score > best.score) best = { score, match: text };
    }
    if (best.score === 0 && words.length > 1 && words.every(word => values.some(field => field.key.includes(word)))) {
      best = { score: 1, match: values.find(field => field.key.includes(words[0]))?.text ?? '' };
    }
    return best.score ? [{ item, ...best }] : [];
  }).sort((left, right) => right.score - left.score).map(({ item, match }) => ({ item, match }));
}
