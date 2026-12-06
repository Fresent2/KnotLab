/** Small exact rational predicates for the bounded Iteration-07 witnesses.
 * This module imports no floating collision/projection predicate. */
export interface Q { n: bigint; d: bigint }
export type Q3 = [Q, Q, Q];
export type Q2 = [Q, Q];
const abs = (n: bigint) => n < 0n ? -n : n;
const gcd = (a: bigint, b: bigint): bigint => { a = abs(a); b = abs(b); while (b) [a, b] = [b, a % b]; return a; };
export function q(n: bigint, d = 1n): Q {
  if (!d) throw new Error('Exact division by zero.');
  if (!n) return { n: 0n, d: 1n };
  if (d < 0n) { n = -n; d = -d; }
  const g = gcd(n, d); return { n: n / g, d: d / g };
}
export const ZERO = q(0n), ONE = q(1n);
export const add = (a: Q, b: Q) => q(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a: Q, b: Q) => q(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a: Q, b: Q) => q(a.n * b.n, a.d * b.d);
export const div = (a: Q, b: Q) => q(a.n * b.d, a.d * b.n);
export const neg = (a: Q) => ({ n: -a.n, d: a.d });
export const cmp = (a: Q, b: Q) => { const v = a.n * b.d - b.n * a.d; return v < 0n ? -1 : v > 0n ? 1 : 0; };
export const eq = (a: Q, b: Q) => a.n === b.n && a.d === b.d;
export const sign = (a: Q) => a.n < 0n ? -1 : a.n > 0n ? 1 : 0;
export const min = (a: Q, b: Q) => cmp(a, b) <= 0 ? a : b;
export const max = (a: Q, b: Q) => cmp(a, b) >= 0 ? a : b;
export const unit = (a: Q) => cmp(a, ZERO) >= 0 && cmp(a, ONE) <= 0;
export const strictUnit = (a: Q) => cmp(a, ZERO) > 0 && cmp(a, ONE) < 0;
export const text = (a: Q) => a.d === 1n ? String(a.n) : `${a.n}/${a.d}`;
/** Display approximation only; predicates never use this conversion. */
export const number = (a: Q): number => {
  if (!a.n) return 0;
  const numerator = abs(a.n), nb = numerator.toString(2).length, db = a.d.toString(2).length;
  const ns = Math.max(0, nb - 54), ds = Math.max(0, db - 54);
  return (a.n < 0n ? -1 : 1) * Number(numerator >> BigInt(ns)) / Number(a.d >> BigInt(ds)) * 2 ** (ns - ds);
};
export const bits = (a: Q) => Math.max(abs(a.n).toString(2).length, a.d.toString(2).length);
export function fromNumber(value: number): Q {
  if (!Number.isFinite(value)) throw new Error('Exact input must be finite.');
  if (value === 0) return ZERO;
  const view = new DataView(new ArrayBuffer(8)); view.setFloat64(0, value, false);
  const raw = view.getBigUint64(0, false), negative = (raw >> 63n) !== 0n;
  const exponent = Number((raw >> 52n) & 2047n), fraction = raw & ((1n << 52n) - 1n);
  const mantissa = exponent === 0 ? fraction : (1n << 52n) + fraction;
  const power = exponent === 0 ? -1074 : exponent - 1023 - 52;
  const numerator = negative ? -mantissa : mantissa;
  return power >= 0 ? q(numerator << BigInt(power)) : q(numerator, 1n << BigInt(-power));
}
export const vec = (a: readonly number[]): Q3 => [fromNumber(a[0]), fromNumber(a[1]), fromNumber(a[2])];
export const vadd = (a: Q3, b: Q3): Q3 => [add(a[0], b[0]), add(a[1], b[1]), add(a[2], b[2])];
export const vsub = (a: Q3, b: Q3): Q3 => [sub(a[0], b[0]), sub(a[1], b[1]), sub(a[2], b[2])];
export const scale = (a: Q3, t: Q): Q3 => [mul(a[0], t), mul(a[1], t), mul(a[2], t)];
export const dot = (a: Q3, b: Q3): Q => add(add(mul(a[0], b[0]), mul(a[1], b[1])), mul(a[2], b[2]));
export const cross = (a: Q3, b: Q3): Q3 => [sub(mul(a[1], b[2]), mul(a[2], b[1])), sub(mul(a[2], b[0]), mul(a[0], b[2])), sub(mul(a[0], b[1]), mul(a[1], b[0]))];
export const cross2 = (a: Q2, b: Q2) => sub(mul(a[0], b[1]), mul(a[1], b[0]));
export const same = (a: Q3, b: Q3) => a.every((v, i) => eq(v, b[i]));
export const zeroVec = (a: Q3) => a.every(v => v.n === 0n);
export const lerp = (a: Q3, b: Q3, t: Q) => vadd(a, scale(vsub(b, a), t));
export const xyz = (a: Q3): [number, number, number] => a.map(number) as [number, number, number];
export const exactXYZ = (a: Q3): [string, string, string] => a.map(text) as [string, string, string];
export function boundsDisjoint(a: Q3, b: Q3, c: Q3, d: Q3): boolean {
  return a.some((_, k) => cmp(max(a[k], b[k]), min(c[k], d[k])) < 0 || cmp(max(c[k], d[k]), min(a[k], b[k])) < 0);
}
export interface SegmentIntersection { method: string; points?: [Q3, Q3] }
/** Exact intersection of nonzero closed 3D segments, including coplanar/collinear boundaries. */
export function segmentIntersection(a: Q3, b: Q3, c: Q3, d: Q3): SegmentIntersection {
  if (boundsDisjoint(a, b, c, d)) return { method: 'strict-aabb-separation' };
  const r = vsub(b, a), s = vsub(d, c), w = vsub(c, a), normal = cross(r, s);
  if (!zeroVec(normal)) {
    if (sign(dot(w, normal))) return { method: 'noncoplanar-lines' };
    const k = normal.findIndex(v => v.n !== 0n);
    const t = div(cross(w, s)[k], normal[k]), u = div(cross(w, r)[k], normal[k]);
    if (!unit(t) || !unit(u)) return { method: 'line-parameters-outside-segments' };
    const point = lerp(a, b, t); return { method: 'transverse-segment-contact', points: [point, point] };
  }
  if (!zeroVec(cross(w, r))) return { method: 'parallel-distinct-lines' };
  const k = r.findIndex(v => v.n !== 0n);
  if (k < 0) throw new Error('Zero segment must be rejected before intersection predicates.');
  const t0 = div(sub(c[k], a[k]), r[k]), t1 = div(sub(d[k], a[k]), r[k]);
  const lo = max(ZERO, min(t0, t1)), hi = min(ONE, max(t0, t1));
  if (cmp(lo, hi) > 0) return { method: 'collinear-disjoint-intervals' };
  return { method: 'collinear-interval-contact', points: [lerp(a, b, lo), lerp(a, b, hi)] };
}
export interface TriangleHit { method: string; points?: [Q3, Q3]; barycentric?: [Q, Q, Q] }
/** Barycentric coordinates for a point in the plane of a nondegenerate triangle. */
export function barycentric(anchor: Q3, from: Q3, to: Q3, point: Q3): [Q, Q, Q] {
  const r = vsub(from, anchor), s = vsub(to, anchor), w = vsub(point, anchor), normal = cross(r, s);
  const k = normal.findIndex(v => v.n !== 0n);
  if (k < 0) throw new Error('Degenerate triangle is outside this exact predicate.');
  const b = div(cross(w, s)[k], normal[k]), c = div(cross(r, w)[k], normal[k]);
  return [sub(sub(ONE, b), c), b, c];
}
/** Exact closed segment/closed triangle intersection. Coplanar clipping uses all three halfplanes. */
export function triangleIntersection(anchor: Q3, from: Q3, to: Q3, p: Q3, r: Q3): TriangleHit {
  const normal = cross(vsub(from, anchor), vsub(to, anchor));
  if (zeroVec(normal)) throw new Error('Degenerate swept triangle.');
  const d0 = dot(vsub(p, anchor), normal), d1 = dot(vsub(r, anchor), normal);
  if (sign(d0) && sign(d0) === sign(d1)) return { method: 'strict-triangle-plane-separation' };
  if (sign(d0) || sign(d1)) {
    const t = div(d0, sub(d0, d1)), point = lerp(p, r, t), bary = barycentric(anchor, from, to, point);
    if (bary.some(v => sign(v) < 0)) return { method: 'plane-contact-outside-triangle' };
    return { method: 'segment-triangle-contact', points: [point, point], barycentric: bary };
  }
  const b0 = barycentric(anchor, from, to, p), b1 = barycentric(anchor, from, to, r);
  let lo = ZERO, hi = ONE;
  for (let k = 0; k < 3; k++) {
    const slope = sub(b1[k], b0[k]);
    if (!sign(slope)) { if (sign(b0[k]) < 0) return { method: 'coplanar-halfplane-separation' }; continue; }
    const root = div(neg(b0[k]), slope);
    if (sign(slope) > 0) lo = max(lo, root); else hi = min(hi, root);
    if (cmp(lo, hi) > 0) return { method: 'coplanar-empty-clip' };
  }
  return { method: 'coplanar-triangle-interval-contact', points: [lerp(p, r, lo), lerp(p, r, hi)] };
}
