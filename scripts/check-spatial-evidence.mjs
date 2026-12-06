#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { createServer } from 'vite';

const args = process.argv.slice(2);
const usage = 'node scripts/check-spatial-evidence.mjs FILE.json [--current MODEL.spatial.json] [--require-positive]';
let server;
try {
  if (!args.length || args.includes('--help')) {
    console.log(usage + '\nRecomputes all predicates from original coordinates; no browser or dist is used.\nExit 0 means the report was faithfully rechecked. A blocked/uncertain motion report is NOT permission to apply.\nUse --require-positive to require motion certified or projection verified.');
    process.exitCode = args.includes('--help') ? 0 : 2;
  } else {
    const file = args[0]; let currentFile, requirePositive = false;
    for (let i = 1; i < args.length; i++) {
      if (args[i] === '--current' && args[i + 1]) currentFile = args[++i];
      else if (args[i] === '--require-positive') requirePositive = true;
      else throw new Error('Unknown or incomplete argument. ' + usage);
    }
    const readJson = async filename => {
      const metadata = await fs.stat(filename);
      if (!metadata.isFile() || metadata.size > 2_000_000) throw new Error('Input must be a JSON file of at most 2,000,000 bytes.');
      return JSON.parse(await fs.readFile(filename, 'utf8'));
    };
    const value = await readJson(file), current = currentFile ? await readJson(currentFile) : undefined;
    server = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom' });
    let recheck, scope, positive;
    if (value?.format === 'knotlab-vertex-motion-witness') {
      const api = await server.ssrLoadModule('/packages/geometry-engine/spatial-witness.ts');
      recheck = api.recheckVertexMotionWitness(value, current);
      positive = recheck.accepted && recheck.status === 'certified';
      scope = 'One existing vertex follows its declared straight segment for every t in [0,1]; exact binary64 rational predicates; no time sampling; not a Lean or arbitrary-isotopy certificate.';
    } else if (value?.format === 'knotlab-projection-evidence') {
      const api = await server.ssrLoadModule('/packages/geometry-engine/spatial-projection-witness.ts');
      recheck = api.recheckProjectionEvidence(value, current);
      positive = recheck.accepted && recheck.status === 'verified';
      scope = 'One recorded rational linear projection; every unordered edge pair is rescanned from xyz and basis; no all-angle neighbourhood claim and no Lean geometry certificate.';
    } else throw new Error('Unsupported evidence format. Expected knotlab-vertex-motion-witness or knotlab-projection-evidence.');
    const output = { format: 'knotlab-independent-evidence-recheck', version: 1, file: path.resolve(file),
      accepted: recheck.accepted, positive, status: recheck.status, scope, issues: recheck.issues,
      ...(currentFile ? { boundToCurrentModel: path.resolve(currentFile) } : {}),
      ...(recheck.matchesCurrent ? { matchesCurrent: recheck.matchesCurrent } : {}),
      ...(recheck.result ? { beforeGeometryKey: recheck.result.beforeGeometryKey, afterGeometryKey: recheck.result.afterGeometryKey,
        summary: recheck.result.summary, ...(recheck.result.collision ? { collision: recheck.result.collision } : {}) } : {}),
      ...(recheck.evidence ? { geometryKey: recheck.evidence.geometryKey, inputKey: recheck.evidence.inputKey,
        enumeration: recheck.evidence.enumeration, crossings: recheck.evidence.crossings.length } : {}),
      humanParticipants: 0 };
    console.log(JSON.stringify(output, null, 2));
    process.exitCode = recheck.accepted && (!requirePositive || positive) ? 0 : 1;
  }
} catch (error) {
  console.error(JSON.stringify({ accepted: false, positive: false, status: 'invalid', issues: [error instanceof Error ? error.message : String(error)] }));
  process.exitCode = 1;
} finally { if (server) await server.close(); }
