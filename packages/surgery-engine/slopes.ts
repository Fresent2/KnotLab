import { absInteger, gcdInteger, MAX_INTEGER_DIGITS } from './integer';

export interface AbelianGroup {
  freeRank: number;
  /** Positive cyclic orders strictly greater than one, in divisibility order. */
  torsion: bigint[];
}

export interface SlopeAnalysis {
  p: bigint;
  q: bigint;
  gcd: bigint;
  primitive: boolean;
  normalized: { p: bigint; q: bigint } | null;
  kind: 'infinity' | 'zero' | 'integer' | 'rational' | 'invalid';
  homology: AbelianGroup | null;
  reason?: string;
}

/** p is the meridian coefficient and q the preferred-longitude coefficient.
 * The H1 conclusion assumes an oriented single knot in S³ with preferred longitude.
 * A nonprimitive input is rejected, never silently divided by its gcd.
 */
export function analyzeSlope(p: bigint, q: bigint): SlopeAnalysis {
  if (typeof p !== 'bigint' || typeof q !== 'bigint' ||
      [p, q].some(value => absInteger(value).toString().length > MAX_INTEGER_DIGITS)) {
    throw new Error(`斜率参数必须是最多 ${MAX_INTEGER_DIGITS} 位的精确整数。`);
  }
  const gcd = gcdInteger(p, q);
  if (gcd !== 1n) return { p, q, gcd, primitive: false, normalized: null, kind: 'invalid', homology: null,
    reason: gcd === 0n ? '(0,0) 不代表环面上的本原斜率。' : `gcd(|p|,|q|) = ${gcd}，该参数不是本原斜率；请明确重新选择互素参数。` };
  const sign = q < 0n || (q === 0n && p < 0n) ? -1n : 1n;
  const normalized = { p: sign * p, q: sign * q };
  const order = absInteger(p);
  return { p, q, gcd, primitive: true, normalized,
    kind: q === 0n ? 'infinity' : p === 0n ? 'zero' : absInteger(q) === 1n ? 'integer' : 'rational',
    homology: { freeRank: p === 0n ? 1 : 0, torsion: order > 1n ? [order] : [] } };
}

export function sameUnorientedSlope(left: { p: bigint; q: bigint }, right: { p: bigint; q: bigint }): boolean {
  const a = analyzeSlope(left.p, left.q), b = analyzeSlope(right.p, right.q);
  return a.primitive && b.primitive && a.normalized!.p === b.normalized!.p && a.normalized!.q === b.normalized!.q;
}

export function abelianGroupLabel(group: AbelianGroup): string {
  const summands = [group.freeRank === 1 ? 'ℤ' : group.freeRank > 1 ? `ℤ^${group.freeRank}` : '',
    ...group.torsion.map(order => `ℤ/${order}ℤ`)].filter(Boolean);
  return summands.join(' ⊕ ') || '0';
}
