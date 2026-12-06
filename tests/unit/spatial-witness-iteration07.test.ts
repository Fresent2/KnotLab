import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { certifyVertexMotion, recheckVertexMotionWitness, vertexMotionWitnessFile, applyVertexMotion, spatialGeometryKey } from '../../packages/geometry-engine/spatial-witness';
import { makeVertexMotionFixture } from '../../packages/geometry-engine/spatial-witness-fixtures';
import { createProjectionEvidence, recheckProjectionEvidence, projectionEvidenceFile } from '../../packages/geometry-engine/spatial-projection-witness';
import { makeSpatialExample } from '../../packages/geometry-engine/spatial-examples';
import { analyzeSpatialKnot, validateSpatialKnot, type SpatialKnot } from '../../packages/geometry-engine/spatial';
import { diagramSignature } from '../../packages/diagram-engine/diagram';
import * as R from '../../packages/geometry-engine/spatial-witness-exact';
import type { ProjectionEvidence, VertexMotionResult } from '../../packages/geometry-engine/spatial-witness-types';
import oracle from '../../data/spatial/iteration-07/exact-predicate-regression.json';

const clone = <T>(value: T): T => structuredClone(value);
const exact = (a: number[]) => R.vec(a);
const moveFixture = (id: 'safe' | 'blocked' | 'uncertain') => { const f = makeVertexMotionFixture(id); return { ...f, result: certifyVertexMotion(f.before, f.request) }; };
function verifiedTrefoil(): ProjectionEvidence {
  const r = createProjectionEvidence(makeSpatialExample('trefoil'));
  expect(r.status, r.issues.join(' ')).toBe('verified'); return r.evidence!;
}

describe('exact rational predicates used by whole-path witnesses', () => {
  it('matches an independent Python affine-feasibility oracle on transverse, coplanar and boundary inputs', () => {
    expect(oracle.triangles).toHaveLength(128); expect(oracle.segments).toHaveLength(96);
    for (const row of oracle.triangles) {
      const actual = R.triangleIntersection(exact(row.a), exact(row.b), exact(row.c), exact(row.p), exact(row.q));
      expect(!!actual.points, row.id).toBe(row.intersects);
    }
    for (const row of oracle.segments) {
      const actual = R.segmentIntersection(exact(row.a), exact(row.b), exact(row.c), exact(row.d));
      expect(!!actual.points, row.id).toBe(row.intersects);
    }
  });
  it('represents binary64 exactly instead of decimal-grid rounding', () => {
    expect(R.text(R.fromNumber(0.1))).toBe('3602879701896397/36028797018963968');
    expect(R.text(R.fromNumber(-0))).toBe('0');
    expect(R.eq(R.add(R.fromNumber(0.1), R.fromNumber(0.2)), R.fromNumber(0.3))).toBe(false);
    const big = R.q((1n << 1500n) + 1n, 1n << 1500n); expect(R.number(big)).toBe(1);
  });
  it('finds a nearly parallel true intersection without subtractive determinant loss', () => {
    const r = R.segmentIntersection(exact([-1, 0, 0]), exact([1, 0, 0]), exact([-1, -1e-12, 0]), exact([1, 1e-12, 0]));
    expect(r.points?.map(R.exactXYZ)).toEqual([['0', '0', '0'], ['0', '0', '0']]);
    expect(R.segmentIntersection(exact([0, 0, 0]), exact([1, 0, 0]), exact([0, 1, 1]), exact([1, 1, 1])).points).toBeUndefined();
  });
  it('clips coplanar triangle intersections including a sole allowed corner and a boundary interval', () => {
    const a = exact([0, 0, 0]), b = exact([2, 0, 0]), c = exact([0, 2, 0]);
    expect(R.triangleIntersection(a, b, c, exact([-1, -1, 0]), a).points?.map(R.exactXYZ)).toEqual([['0', '0', '0'], ['0', '0', '0']]);
    expect(R.triangleIntersection(a, b, c, exact([-1, 0, 0]), exact([1, 0, 0])).points?.map(R.exactXYZ)).toEqual([['0', '0', '0'], ['1', '0', '0']]);
    expect(R.triangleIntersection(a, b, c, exact([3, 0, -1]), exact([3, 0, 1])).points).toBeUndefined();
  });
});

describe('complete single-vertex linear-motion witnesses', () => {
  it('certifies a full swept path with all initial pairs and only allowed fixed anchors', () => {
    const f = moveFixture('safe'); expect(f.result.status).toBe('certified');
    expect(f.result.summary).toEqual({ points: 5, fixedPairs: 10, sweepPairs: 6, movingPairs: 1, identityMotion: false });
    expect(f.result.triangles).toHaveLength(2);
    expect(f.result.pairChecks.filter(p => p.phase === 'sweep' && p.result === 'shared-endpoint')).toHaveLength(2);
    expect(vertexMotionWitnessFile(f.result)).toEqual(f.result);
    expect(recheckVertexMotionWitness(JSON.parse(JSON.stringify(f.result)), applyVertexMotion(f.before, f.request))).toMatchObject({ accepted: true, status: 'certified', matchesCurrent: 'after' });
  });
  it('rejects actual midpath contact although BOTH endpoint models are valid', () => {
    const f = moveFixture('blocked');
    expect(validateSpatialKnot(f.before).valid).toBe(true);
    expect(validateSpatialKnot(applyVertexMotion(f.before, f.request)).valid).toBe(true);
    expect(f.result.status).toBe('blocked');
    expect(f.result.collision).toMatchObject({ kind: 'swept-edge-contact', timeExact: '1/2', pointExact: ['0', '0', '0'], firstEdge: 0, secondEdge: 5 });
    const mid = applyVertexMotion(f.before, { ...f.request, to: [0, 0, 0] });
    expect(validateSpatialKnot(mid).valid).toBe(false);
    expect(recheckVertexMotionWitness(f.result).accepted).toBe(true); // Accepted blocked report does not authorize an edit.
  });
  it('returns uncertainty for a strict rational near-degeneration threshold, with no invented collision', () => {
    const f = moveFixture('uncertain'); expect(f.result.status).toBe('uncertain');
    expect(f.result.reasons.join(' ')).toMatch(/接近退化/); expect(f.result.collision).toBeUndefined();
    expect(validateSpatialKnot(f.before).valid).toBe(true);
    expect(validateSpatialKnot(applyVertexMotion(f.before, f.request)).valid).toBe(true);
  });
  it('checks initial unchanged edges exactly, including a collision far from the moved vertex', () => {
    const f = makeVertexMotionFixture('safe');
    f.before.components.push({ id: 'obstacle', closed: true, orientation: 1, visible: true, color: '#e36639', points:
      [[0, -3, -1], [0, -1, 1], [0, -3, 1]].map(([x, y, z], i) => ({ id: `q${i}`, x, y, z })) });
    const r = certifyVertexMotion(f.before, f.request);
    expect(r.status).toBe('blocked'); expect(r.collision?.kind).toBe('initial-edge-contact');
    expect([r.collision?.firstEdge, r.collision?.secondEdge]).not.toContain(0);
    expect([r.collision?.firstEdge, r.collision?.secondEdge]).not.toContain(1);
  });
  it('does not confuse overlap of two swept surfaces at DIFFERENT times with simultaneous edge collision', () => {
    const f = makeVertexMotionFixture('safe'); f.request.to = [3, 2, 0];
    const r = certifyVertexMotion(f.before, f.request); expect(r.status, r.reasons.join(' ')).toBe('certified');
    // Both planar triangles contain [1,1.5,0], but at distinct times along their respective moving edges.
    const p = exact([1, 1.5, 0]), t0 = R.barycentric(exact([-2, 0, 0]), exact([0, 2, 0]), exact([3, 2, 0]), p);
    const t1 = R.barycentric(exact([2, 0, 0]), exact([0, 2, 0]), exact([3, 2, 0]), p);
    expect(t0.every(x => R.sign(x) >= 0)).toBe(true); expect(t1.every(x => R.sign(x) >= 0)).toBe(true);
    expect(R.eq(R.div(t0[2], R.add(t0[1], t0[2])), R.div(t1[2], R.add(t1[1], t1[2])))).toBe(false);
  });
  it('treats a straight-through neighbour-line boundary conservatively and an actual vertex collapse as blocked', () => {
    const f = makeVertexMotionFixture('safe');
    const straight = certifyVertexMotion(f.before, { ...f.request, to: [0, -1, 0] });
    expect(straight.status).toBe('uncertain'); expect(straight.reasons.join(' ')).toMatch(/共线/);
    const collapsed = certifyVertexMotion(f.before, { ...f.request, to: [-2, 0, 0] });
    expect(collapsed.status).toBe('blocked'); expect(collapsed.collision?.timeExact).toBe('1');
  });
  it('does not exempt an entire fixed adjacent edge merely because the anchor is allowed', () => {
    const f = makeVertexMotionFixture('safe');
    const r = certifyVertexMotion(f.before, { ...f.request, to: [-3, -2, 0] });
    expect(r.status).toBe('blocked'); expect(r.collision?.kind).toBe('swept-edge-contact');
    expect(r.collision?.pointExact).not.toEqual(['-2', '0', '0']);
  });
  it('defines identity motion separately and keeps the full initial exact check', () => {
    const f = makeVertexMotionFixture('safe'), r = certifyVertexMotion(f.before, { ...f.request, to: [0, 2, 0] });
    expect(r.status).toBe('certified'); expect(r.summary.identityMotion).toBe(true); expect(r.triangles).toEqual([]); expect(r.summary.fixedPairs).toBe(10);
    expect(recheckVertexMotionWitness(r, f.before).matchesCurrent).toBe('both');
  });
  it('binds geometry and orientation while ignoring camera, projection, colour and visibility', () => {
    const f = moveFixture('safe'), changed = clone(f.before), key = spatialGeometryKey(changed);
    changed.projection.azimuth += 31; changed.view.azimuth -= 52; changed.name = 'display only';
    changed.components[0].visible = false; changed.components[0].color = '#123456';
    expect(spatialGeometryKey(changed)).toBe(key); expect(recheckVertexMotionWitness(f.result, changed).accepted).toBe(true);
    changed.components[0].orientation = -1; expect(recheckVertexMotionWitness(f.result, changed).accepted).toBe(false);
  });
  it('refuses tampered accepted flags, pair omissions, false collision times and unrelated current geometry', () => {
    const safe = moveFixture('safe'), missing = clone(safe.result); missing.pairChecks.pop(); expect(recheckVertexMotionWitness(missing).accepted).toBe(false);
    const forged = clone(moveFixture('blocked').result); forged.status = 'certified'; expect(recheckVertexMotionWitness(forged).accepted).toBe(false);
    const wrongTime = clone(moveFixture('blocked').result); wrongTime.collision!.timeExact = '1/3'; expect(recheckVertexMotionWitness(wrongTime).accepted).toBe(false);
    expect(recheckVertexMotionWitness({ ...safe.result, accepted: true }).accepted).toBe(false);
    const other = clone(safe.before); other.components[0].points[0].z += 0.125; expect(recheckVertexMotionWitness(safe.result, other).accepted).toBe(false);
  });
  it('keeps explicit smaller certification budgets and rejects malformed requests/imports', () => {
    const large = makeSpatialExample('figure-eight'), p = large.components[0].points[0];
    expect(certifyVertexMotion(large, { componentId: large.components[0].id, pointId: p.id, to: [p.x, p.y, p.z] }).status).toBe('uncertain');
    const f = makeVertexMotionFixture('safe'); f.before.components[0].points[0].z = Number.MIN_VALUE;
    expect(certifyVertexMotion(f.before, f.request).reasons.join(' ')).toMatch(/256 位/);
    expect(() => certifyVertexMotion(f.before, { ...f.request, to: [NaN, 0, 0] })).toThrow(/有限/);
    expect(recheckVertexMotionWitness({ format: 'knotlab-vertex-motion-witness', version: 1 }).accepted).toBe(false);
    const sparse = moveFixture('safe').result as VertexMotionResult; sparse.request.to = Array(3) as [number, number, number];
    expect(recheckVertexMotionWitness(sparse).accepted).toBe(false);
  });
});

describe('independent complete projection evidence', () => {
  it('keeps one exact basis while separately certifying six actual xyz perturbations without seeking new angles', () => {
    const experiment = JSON.parse(readFileSync(new URL('../../data/spatial/iteration-07/fixed-direction-geometry-perturbations.json', import.meta.url), 'utf8')) as {
      before: SpatialKnot; fixedBasis: ProjectionEvidence['basis']; records: { axis: 'x' | 'y' | 'z'; requestedDelta: number;
        after: SpatialKnot; motion: VertexMotionResult; projection: { status: string; evidence: ProjectionEvidence };
        diagramSignatureUnchanged: boolean; normalizedInvariantsAgree: boolean }[];
    };
    expect(experiment.records).toHaveLength(6);
    for (const record of experiment.records) {
      expect(record.after.projection).toEqual(experiment.before.projection);
      expect(record.projection.evidence.basis).toEqual(experiment.fixedBasis);
      expect(spatialGeometryKey(record.after)).not.toBe(spatialGeometryKey(experiment.before));
      record.after.components.forEach((c, ci) => c.points.forEach((point, i) => {
        const original = experiment.before.components[ci].points[i];
        for (const coordinate of ['x', 'y', 'z'] as const) {
          const expectedDelta = point.id === record.motion.request.pointId && coordinate === record.axis ? record.requestedDelta : 0;
          expect(point[coordinate] - original[coordinate]).toBeCloseTo(expectedDelta, 14);
        }
      }));
      expect(recheckVertexMotionWitness(record.motion, record.after)).toMatchObject({ accepted: true, status: 'certified', matchesCurrent: 'after' });
      expect(recheckProjectionEvidence(record.projection.evidence, record.after).accepted).toBe(true);
      expect(record.diagramSignatureUnchanged).toBe(true); expect(record.normalizedInvariantsAgree).toBe(true);
    }
  });
  it('re-enumerates every pair and reconstructs the current trefoil ports and signs', () => {
    const e = verifiedTrefoil(); expect(e.enumeration).toEqual({ totalPairs: 630, adjacentPairs: 36, disjointPairs: 591, crossingPairs: 3 });
    expect(e.diagramSignature).toBe(diagramSignature(analyzeSpatialKnot(e.model).projection!.diagram));
    expect(e.crossings.map(c => c.sign)).toEqual([1, 1, 1]);
    for (const c of e.crossings) {
      expect(c.first.parameter).toBeGreaterThan(0); expect(c.first.parameter).toBeLessThan(1);
      expect(c.depthDifference).toBeGreaterThan(0); expect(c.ports).toHaveLength(4);
      expect((c.first.inPort + 2) % 4).toBe(c.first.outPort);
    }
    expect(projectionEvidenceFile(e)).toEqual(e);
  });
  it('checks mixed and hidden component pairs, with the real Hopf crossings', () => {
    const model = makeSpatialExample('hopf'); model.components[1].visible = false;
    const r = createProjectionEvidence(model); expect(r.status, r.issues.join(' ')).toBe('verified');
    expect(r.evidence!.enumeration).toEqual({ totalPairs: 2016, adjacentPairs: 64, disjointPairs: 1950, crossingPairs: 2 });
    expect(r.evidence!.crossings.map(c => c.sign)).toEqual([1, 1]);
  });
  it('rejects an omitted crossing even if the imported count and Diagram are forged consistently', () => {
    const e = verifiedTrefoil(), missing = clone(e); missing.crossings.pop(); missing.enumeration.crossingPairs--;
    expect(recheckProjectionEvidence(missing).accepted).toBe(false);
    const empty = clone(e); empty.crossings = []; empty.enumeration.crossingPairs = 0; empty.enumeration.disjointPairs += 3;
    empty.diagram = { crossings: [], arcs: [], isolatedCircles: 1 }; empty.diagramSignature = diagramSignature(empty.diagram);
    expect(recheckProjectionEvidence(empty).accepted).toBe(false);
  });
  it('rejects modified parameters, depths, signs, ports, basis and unknown trusted-result fields', () => {
    const e = verifiedTrefoil();
    const mutate: ((x: ProjectionEvidence) => void)[] = [x => { x.crossings[0].first.parameterExact = '1/2'; },
      x => { x.crossings[0].depthDifferenceExact = '999'; }, x => { x.crossings[0].sign = -1; },
      x => { x.crossings[0].first.inPort = (x.crossings[0].first.inPort + 1) % 4; }, x => { x.basis.n = [x.basis.n[0], x.basis.n[1], -x.basis.n[2]]; }];
    for (const f of mutate) { const bad = clone(e); f(bad); expect(recheckProjectionEvidence(bad).accepted).toBe(false); }
    expect(recheckProjectionEvidence({ ...e, accepted: true }).accepted).toBe(false);
  });
  it('requires current xyz, orientation and projection but permits display-only changes', () => {
    const e = verifiedTrefoil(), current = clone(e.model); current.view.zoom *= 2; current.components[0].color = '#123456';
    expect(recheckProjectionEvidence(e, current).accepted).toBe(true);
    current.components[0].points[0].z += 0.02; expect(recheckProjectionEvidence(e, current).accepted).toBe(false);
    const angle = clone(e.model); angle.projection.azimuth += 2; expect(recheckProjectionEvidence(e, angle).accepted).toBe(false);
    const reversed = clone(e.model); reversed.components[0].orientation = -1;
    expect(recheckProjectionEvidence(e, reversed).accepted).toBe(false);
    expect(createProjectionEvidence(reversed).status).toBe('verified');
  });
  it('uses exact positive depth margins and preserves the mirror sign convention', () => {
    const mirror = createProjectionEvidence(makeSpatialExample('mirror-trefoil'));
    expect(mirror.status).toBe('verified'); expect(mirror.evidence!.crossings.map(c => c.sign)).toEqual([-1, -1, -1]);
    const flat = makeSpatialExample('trefoil'); flat.components[0].points.forEach(p => { p.z *= 1e-8; });
    const rejected = createProjectionEvidence(flat); expect(rejected.status).toBe('uncertain');
    expect(rejected.issues.join(' ')).toMatch(/精确深度差/);
  });
  it('reports projection degeneration and independent evidence budgets without reclassifying the spatial model', () => {
    const model = makeSpatialExample('unknot'); model.projection = { azimuth: 0, elevation: 0, locked: true };
    expect(validateSpatialKnot(model).valid).toBe(true); expect(createProjectionEvidence(model).status).toBe('uncertain');
    const large = makeSpatialExample('figure-eight'); expect(analyzeSpatialKnot(large).projection).toBeDefined();
    expect(createProjectionEvidence(large).issues.join(' ')).toMatch(/160 点/);
  });
});
