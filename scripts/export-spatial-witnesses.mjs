import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createServer } from 'vite';

const check = process.argv.includes('--check'), root = process.cwd(), target = path.join(root, 'data/spatial/iteration-07');
const server = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom' });
try {
  const [motion, fixtures, projection, examples, bracket, fox] = await Promise.all([
    server.ssrLoadModule('/packages/geometry-engine/spatial-witness.ts'),
    server.ssrLoadModule('/packages/geometry-engine/spatial-witness-fixtures.ts'),
    server.ssrLoadModule('/packages/geometry-engine/spatial-projection-witness.ts'),
    server.ssrLoadModule('/packages/geometry-engine/spatial-examples.ts'),
    server.ssrLoadModule('/packages/polynomial-engine/bracket.ts'),
    server.ssrLoadModule('/packages/polynomial-engine/fox-alexander.ts'),
  ]);
  const files = new Map(), motionSummary = [];
  for (const id of fixtures.VERTEX_MOTION_FIXTURE_IDS) {
    const fixture = fixtures.makeVertexMotionFixture(id), result = motion.certifyVertexMotion(fixture.before, fixture.request);
    if (result.status !== fixture.expectedStatus || !motion.recheckVertexMotionWitness(result).accepted) throw new Error(`Motion fixture failed: ${id}`);
    files.set(`motion-${id}.json`, result);
    motionSummary.push({ id, name: fixture.name, expectedStatus: fixture.expectedStatus, status: result.status,
      geometryKey: result.beforeGeometryKey, request: fixture.request, ...(result.collision ? { collision: result.collision } : {}) });
  }
  const trefoil = examples.makeSpatialExample('trefoil'), generated = projection.createProjectionEvidence(trefoil);
  if (!generated.evidence || !projection.recheckProjectionEvidence(generated.evidence).accepted) throw new Error(generated.issues.join(' '));
  files.set('projection-trefoil.json', generated.evidence);
  const omitted = structuredClone(generated.evidence); omitted.crossings.splice(1, 1); omitted.enumeration.crossingPairs--; omitted.enumeration.disjointPairs++;
  const omissionRecheck = projection.recheckProjectionEvidence(omitted);
  if (omissionRecheck.accepted) throw new Error('Omission counterexample was accepted.');
  files.set('projection-omission.invalid.json', omitted);
  const offsets = [[0, 0], [-.02, 0], [.02, 0], [0, -.02], [0, .02], [-.02, -.02], [-.02, .02], [.02, -.02], [.02, .02]];
  const fixedGeometryKey = motion.spatialGeometryKey(trefoil), records = [];
  for (const [da, de] of offsets) {
    const model = structuredClone(trefoil); model.projection = { azimuth: 17 + da, elevation: 75 + de, locked: true };
    if (motion.spatialGeometryKey(model) !== fixedGeometryKey) throw new Error('Projection experiment moved geometry.');
    const result = projection.createProjectionEvidence(model);
    if (!result.evidence) throw new Error('Fixed-direction perturbation could not be checked: ' + result.issues.join(' '));
    const evidence = result.evidence, jones = bracket.bracketAndJones(evidence.diagram), alexander = fox.foxAlexanderOfDiagram(evidence.diagram);
    records.push({ angles: model.projection, geometryKey: evidence.geometryKey, inputKey: evidence.inputKey, status: result.status,
      basis: evidence.basis, enumeration: evidence.enumeration, crossings: evidence.crossings.length, signs: evidence.crossings.map(c => c.sign),
      minimumDepthDifferenceExact: evidence.minimumDepthDifferenceExact, diagramSignature: evidence.diagramSignature,
      bracket: jones.bracket, jones: jones.jones, alexander: alexander.normalized });
  }
  if (records.some(r => JSON.stringify(r.jones) !== JSON.stringify(records[0].jones) || JSON.stringify(r.alexander) !== JSON.stringify(records[0].alexander)))
    throw new Error('Normalized invariant disagreement in fixed-geometry finite perturbations.');
  files.set('projection-stability.json', { format: 'knotlab-finite-projection-experiment', version: 1,
    scope: 'Nine independently checked fixed angles; this is NOT an all-directions neighbourhood certificate.',
    fixedGeometry: trefoil, fixedGeometryKey, centre: { azimuth: 17, elevation: 75 }, deltaDegrees: .02, records, humanParticipants: 0 });
  // Separate experiment: SAME projection direction, six different xyz inputs and six entire straight-path checks.
  const geometrySource = structuredClone(trefoil); geometrySource.projection = { azimuth: 17, elevation: 75, locked: true };
  const geometryBase = projection.createProjectionEvidence(geometrySource);
  if (!geometryBase.evidence) throw new Error(geometryBase.issues.join(' '));
  const baseJones = bracket.bracketAndJones(geometryBase.evidence.diagram), baseFox = fox.foxAlexanderOfDiagram(geometryBase.evidence.diagram);
  const point = geometrySource.components[0].points[0], xyz = [point.x, point.y, point.z], geometryRecords = [];
  for (const [axis, coordinate] of ['x', 'y', 'z'].entries()) for (const direction of [-1, 1]) {
    const to = [...xyz]; to[axis] += direction / 1024;
    const request = { componentId: geometrySource.components[0].id, pointId: point.id, to };
    const motionResult = motion.certifyVertexMotion(geometrySource, request), current = motion.applyVertexMotion(geometrySource, request);
    const motionCheck = motion.recheckVertexMotionWitness(motionResult, current), projectionResult = projection.createProjectionEvidence(current);
    const projectionCheck = projectionResult.evidence ? projection.recheckProjectionEvidence(projectionResult.evidence, current) : undefined;
    const algebra = projectionResult.evidence ? { bracketAndJones: bracket.bracketAndJones(projectionResult.evidence.diagram),
      fox: fox.foxAlexanderOfDiagram(projectionResult.evidence.diagram) } : undefined;
    if (JSON.stringify(current.projection) !== JSON.stringify(geometrySource.projection)) throw new Error('Fixed-direction geometry experiment changed projection settings.');
    if (motion.spatialGeometryKey(current) === motion.spatialGeometryKey(geometrySource)) throw new Error('Geometry perturbation did not change xyz.');
    if (projectionResult.evidence && JSON.stringify(projectionResult.evidence.basis) !== JSON.stringify(geometryBase.evidence.basis)) throw new Error('Fixed-direction experiment changed the actual basis.');
    const invariantsAgree = algebra ? JSON.stringify(algebra.bracketAndJones.jones) === JSON.stringify(baseJones.jones) && JSON.stringify(algebra.fox.normalized) === JSON.stringify(baseFox.normalized) : null;
    if (motionResult.status === 'certified' && algebra && !invariantsAgree) throw new Error('Certified path changed a measured normalized invariant.');
    geometryRecords.push({ id: `${coordinate}-${direction > 0 ? 'plus' : 'minus'}`, axis: coordinate, requestedDelta: direction / 1024,
      request, after: current, motion: motionResult,
      motionRecheck: { accepted: motionCheck.accepted, status: motionCheck.status, issues: motionCheck.issues, matchesCurrent: motionCheck.matchesCurrent },
      projection: projectionResult,
      ...(projectionCheck ? { projectionRecheck: { accepted: projectionCheck.accepted, status: projectionCheck.status, issues: projectionCheck.issues } } : {}),
      ...(algebra ? { algebra } : {}),
      diagramSignatureUnchanged: projectionResult.evidence ? projectionResult.evidence.diagramSignature === geometryBase.evidence.diagramSignature : null,
      normalizedInvariantsAgree: invariantsAgree });
  }
  files.set('fixed-direction-geometry-perturbations.json', { format: 'knotlab-fixed-direction-geometry-experiment', version: 1,
    scope: 'Six separately certified straight vertex paths at one fixed basis; not a certificate of every xyz point in an open neighbourhood.',
    before: geometrySource, fixedBasis: geometryBase.evidence.basis, baseline: { evidence: geometryBase.evidence, bracketAndJones: baseJones, fox: baseFox },
    delta: 1 / 1024, records: geometryRecords, humanParticipants: 0 });
  const serialize = value => JSON.stringify(value, null, 2) + '\n';
  const manifest = { format: 'knotlab-spatial-witness-fixtures', version: 1, humanParticipants: 0,
    motion: motionSummary, projection: { id: 'trefoil', status: generated.status, crossings: generated.evidence.crossings.length,
      enumeration: generated.evidence.enumeration },
    rejectedOmission: { file: 'projection-omission.invalid.json', accepted: omissionRecheck.accepted, issues: omissionRecheck.issues },
    perturbations: { count: records.length, allVerified: true, normalizedInvariantsAgree: true, neighbourhoodCertified: false },
    fixedDirectionGeometryPerturbations: { count: geometryRecords.length, motionStatuses: geometryRecords.map(r => r.motion.status),
      projectionStatuses: geometryRecords.map(r => r.projection.status), allMeasuredInvariantsAgree: geometryRecords.every(r => r.normalizedInvariantsAgree === true), neighbourhoodCertified: false },
    files: [...files].map(([name, value]) => ({ name, bytes: Buffer.byteLength(serialize(value)), sha256: createHash('sha256').update(serialize(value)).digest('hex') })) };
  files.set('manifest.json', manifest);
  if (!check) await fs.mkdir(target, { recursive: true });
  for (const [name, value] of files) {
    const content = serialize(value), destination = path.join(target, name);
    if (check) { if (await fs.readFile(destination, 'utf8') !== content) throw new Error(`Stale witness fixture: ${name}`); }
    else await fs.writeFile(destination, content);
  }
  console.log(JSON.stringify({ mode: check ? 'check' : 'export', motion: motionSummary.map(m => [m.id, m.status]),
    projectionCrossings: generated.evidence.crossings.length, enumeratedPairs: generated.evidence.enumeration.totalPairs,
    rejectedOmission: true, finitePerturbations: records.length, fixedDirectionGeometryPerturbations: geometryRecords.length,
    motionStatuses: geometryRecords.map(r => r.motion.status), projectionStatuses: geometryRecords.map(r => r.projection.status),
    neighbourhoodCertificate: false, files: files.size }));
} finally { await server.close(); }
