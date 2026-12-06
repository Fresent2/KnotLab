export type Braid = Readonly<{ strands: number; word: readonly number[] }>;

export const MAX_STRANDS = 6;
export const MAX_CROSSINGS = 12;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isGenerator(strands: number, generator: unknown): generator is number {
  return typeof generator === 'number' && Number.isSafeInteger(generator) &&
    Math.abs(generator) > 0 && Math.abs(generator) < strands;
}

export function parseBraid(value: unknown): Braid {
  if (!isRecord(value) || Object.keys(value).length !== 2) throw new Error('辫词必须包含 strands 与 word 两个字段。');
  const { strands, word } = value;
  if (typeof strands !== 'number' || !Number.isSafeInteger(strands) || strands < 1 || strands > MAX_STRANDS) {
    throw new Error(`股数必须在 1 至 ${MAX_STRANDS} 之间。`);
  }
  if (!Array.isArray(word) || word.length > MAX_CROSSINGS || ![...word].every(generator => isGenerator(strands, generator))) {
    throw new Error(`辫词最多含 ${MAX_CROSSINGS} 个生成元。每个生成元都必须满足 0 < |i| < 股数。`);
  }
  return { strands, word: [...word] };
}

export function mirrorBraid(braid: Braid): Braid {
  return { strands: braid.strands, word: braid.word.map(generator => -generator) };
}

/** The closure of (σ₁ ⋯ σₚ₋₁)^q, including its permutation cycles when gcd(p,q) > 1. */
export function torusBraid(p: number, q: number): Braid {
  if (!Number.isSafeInteger(p) || p < 1 || p > MAX_STRANDS || !Number.isSafeInteger(q) || q === 0 ||
      (p - 1) * Math.abs(q) > MAX_CROSSINGS) throw new Error('环面辫参数超出当前计算范围。');
  const word = p === 1 ? [] : Array.from({ length: (p - 1) * Math.abs(q) }, (_, index) => {
    const position = index % (p - 1);
    return q > 0 ? position + 1 : position - (p - 1);
  });
  return parseBraid({ strands: p, word });
}

export interface BraidPiece { slot: number; from: number; to: number }

/** Follow the permutation cycles at the annulus seam to obtain the oriented components. */
export function traceBraid(braid: Braid): BraidPiece[][] {
  const visited = new Set<number>();
  const components: BraidPiece[][] = [];
  for (let start = 0; start < braid.strands; start++) {
    if (visited.has(start)) continue;
    const pieces: BraidPiece[] = [];
    let column = start;
    do {
      visited.add(column);
      if (braid.word.length === 0) pieces.push({ slot: 0, from: column, to: column });
      braid.word.forEach((generator, slot) => {
        const inner = Math.abs(generator) - 1;
        const from = column;
        if (column === inner) column++;
        else if (column === inner + 1) column--;
        pieces.push({ slot, from, to: column });
      });
    } while (column !== start);
    components.push(pieces);
  }
  return components;
}
