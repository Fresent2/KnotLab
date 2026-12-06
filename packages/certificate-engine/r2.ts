import { isGenerator, isRecord, MAX_CROSSINGS, parseBraid, type Braid } from '../knot-model/braid.ts';

export const CERTIFICATE_LIMIT = 16_384;
export type MoveKind = 'r2.insert' | 'r2.remove';

export interface R2Move {
  kind: MoveKind;
  offset: number;
  generator: number;
  boundary: { inner: number; outer: number; orientation: 'forward' };
}

export interface R2Certificate {
  version: 1;
  before: Braid;
  after: Braid;
  move: R2Move;
}

export type CertificateCheck = { accepted: true; certificate: R2Certificate } | { accepted: false; reason: string };

function moveBoundary(generator: number): R2Move['boundary'] {
  return { inner: Math.abs(generator), outer: Math.abs(generator) + 1, orientation: 'forward' };
}

function pairAt(word: readonly number[], offset: number, generator: number): boolean {
  return word[offset] === generator && word[offset + 1] === -generator;
}

export function inversePairOffsets(braid: Braid): number[] {
  return braid.word.flatMap((generator, offset) => pairAt(braid.word, offset, generator) ? [offset] : []);
}

/** Construct a certificate for a single oriented RII window in an annular braid. */
export function makeCertificate(input: Braid, kind: MoveKind, offset: number, generator: number): R2Certificate {
  const before = parseBraid(input);
  if (!isGenerator(before.strands, generator) || !Number.isInteger(offset) || offset < 0 || offset > before.word.length) {
    throw new Error('RII 的位置或相邻股编号无效。');
  }
  if (kind !== 'r2.insert' && kind !== 'r2.remove') throw new Error('变换类型无效。');
  if (kind === 'r2.remove' && !pairAt(before.word, offset, generator)) throw new Error('指定位置没有相邻逆生成元。');
  const change = kind === 'r2.insert' ? [generator, -generator] : [];
  const suffixStart = kind === 'r2.insert' ? offset : offset + 2;
  const after = parseBraid({ strands: before.strands, word: [...before.word.slice(0, offset), ...change, ...before.word.slice(suffixStart)] });
  return { version: 1, before, after, move: { kind, offset, generator, boundary: moveBoundary(generator) } };
}

/** Validate an untrusted versioned certificate by reconstructing the long word from the short word. */
export function checkCertificate(value: unknown): CertificateCheck {
  try {
    if (!isRecord(value) || Object.keys(value).length !== 4 || value.version !== 1 ||
        !isRecord(value.move) || Object.keys(value.move).length !== 4) throw new Error('证书版本或结构无效。');
    const before = parseBraid(value.before);
    const after = parseBraid(value.after);
    const { kind, generator, offset, boundary } = value.move;
    if (kind !== 'r2.insert' && kind !== 'r2.remove') throw new Error('该变换类型目前不受支持。');
    if (after.strands !== before.strands || !isGenerator(before.strands, generator) ||
        typeof offset !== 'number' || !Number.isSafeInteger(offset) || offset < 0) throw new Error('变换位置、股数或生成元无效。');
    const expectedBoundary = moveBoundary(generator);
    if (!isRecord(boundary) || Object.keys(boundary).length !== 3 || boundary.inner !== expectedBoundary.inner ||
        boundary.outer !== expectedBoundary.outer || boundary.orientation !== expectedBoundary.orientation) {
      throw new Error('证书的局部边界或方向无效。');
    }
    const [short, long] = kind === 'r2.insert' ? [before, after] : [after, before];
    const expected = [...short.word.slice(0, offset), generator, -generator, ...short.word.slice(offset)];
    if (offset > short.word.length || long.word.length !== expected.length ||
        !long.word.every((value, index) => value === expected[index])) throw new Error('交叉顺序、符号或未变部分的连接不匹配。');
    return { accepted: true, certificate: { version: 1, before, after, move: { kind, offset, generator, boundary: expectedBoundary } } };
  } catch (error) {
    return { accepted: false, reason: error instanceof Error ? error.message : '证书验证失败。' };
  }
}

export const canInsertR2 = (braid: Braid) => braid.strands > 1 && braid.word.length <= MAX_CROSSINGS - 2;
