import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { delimiter, join } from 'node:path';
import { auditPath, binary, formalDirectory, formalSources, root, sourceHash } from './formal-sources.mjs';

const elanBin = join(homedir(), '.elan', 'bin');
const lakeShim = join(elanBin, process.platform === 'win32' ? 'lake.exe' : 'lake');
const lake = existsSync(lakeShim) ? lakeShim : 'lake';
const env = { ...process.env, PATH: `${elanBin}${delimiter}${process.env.PATH ?? ''}`, MATHLIB_NO_CACHE_ON_UPDATE: '1' };
const allowed = new Set(['propext', 'Classical.choice', 'Quot.sound']);

function runLake(args, capture = false) {
  const result = spawnSync(lake, args, { cwd: formalDirectory, env, encoding: 'utf8',
    stdio: capture ? ['ignore', 'pipe', 'inherit'] : 'inherit', maxBuffer: 16 * 1024 * 1024 });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`lake ${args.join(' ')} exited with status ${result.status}\n${result.stdout ?? ''}`);
  return result.stdout;
}

function exerciseChecker() {
  const fixtures = JSON.parse(readFileSync(join(root, 'tests', 'fixtures', 'r2-cases.json'), 'utf8'));
  for (const { name, accepted, certificate } of fixtures) {
    const result = spawnSync(binary, [], { input: JSON.stringify(certificate), encoding: 'utf8', timeout: 10_000 });
    if (result.error) throw result.error;
    assert.equal(result.status, 0, name);
    const decision = JSON.parse(result.stdout);
    assert.equal(decision.accepted, accepted, name);
    if (accepted) {
      assert.equal(decision.theorem, 'KnotLab.Certificate.check_sound', name);
      assert.equal(decision.strands, certificate.before.strands, name);
    } else assert.equal(decision.strands, undefined, name);
  }
  console.log(`Lean executable: ${fixtures.length} positive and negative certificate cases passed.`);
}

function exerciseSmoothingChecker() {
  const fixtures = JSON.parse(readFileSync(join(root, 'tests', 'fixtures', 'smoothing-cases.json'), 'utf8'));
  function verify(name, claim, accepted) {
    const run = spawnSync(binary, [], { input: JSON.stringify(claim), encoding: 'utf8', timeout: 10_000 });
    if (run.error) throw run.error;
    assert.equal(run.status, 0, name);
    const decision = JSON.parse(run.stdout);
    assert.equal(decision.accepted, accepted, name);
    if (accepted) {
      assert.equal(decision.theorem, 'KnotLab.SmoothingCheck.check_sound', name);
      assert.equal(decision.circles, claim.circles, name);
    } else {
      assert.equal(decision.circles, undefined, name);
      assert.equal(decision.theorem, undefined, name);
    }
  }
  for (const { name, claim } of fixtures) verify(name, claim, true);
  const changes = [
    ['circle count', claim => { claim.circles++; }],
    ['coefficient', claim => { claim.contribution[0][1] = '-2'; }],
    ['choice', claim => { claim.choices[1] = 'B'; }],
    ['incomplete state', claim => { claim.choices.pop(); }],
    ['incoming flag', claim => { claim.diagram.crossings[0].incoming[0] = true; }],
    ['overpass', claim => { claim.diagram.crossings[0].over ^= 1; }],
    ['arc incidence', claim => {
      const [a, b] = claim.diagram.arcs;
      [a.to, b.to] = [b.to, a.to];
    }],
    ['arc direction', claim => {
      const [arc] = claim.diagram.arcs;
      [arc.to, arc.from] = [arc.from, arc.to];
    }],
    ['isolated count', claim => { claim.diagram.isolatedCircles++; }],
    ['unknown version', claim => { claim.version++; }],
    ['invalid generator', claim => { claim.braid.word[0] = 2; }],
    ['coefficient encoding', claim => { claim.contribution[0][1] = '-01'; }],
  ];
  for (const [name, change] of changes) {
    const claim = structuredClone(fixtures[0].claim);
    change(claim);
    verify(name, claim, false);
  }
  console.log(`Lean executable: ${fixtures.length} accepted smoothing states and ${changes.length} rejected changes.`);
}

function exerciseFoxChecker() {
  const result = spawnSync(process.execPath, [join(root, 'scripts', 'test-fox-checker.mjs')], {
    cwd: root, env, encoding: 'utf8', stdio: 'inherit', timeout: 120_000,
  });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, 'Actual Fox CLI accepting and rejecting current drawing certificates');
}

function exerciseR3Checker() {
  const result = spawnSync(process.execPath, [join(root, 'scripts', 'test-r3-checker.mjs')], {
    cwd: root, env, encoding: 'utf8', stdio: 'inherit', timeout: 120_000,
  });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, 'Actual RIII CLI accepts legal heights and rejects changed exterior/state ledgers');
}

if (process.argv[2] === 'prepare') {
  if (!existsSync(join(formalDirectory, '.lake', 'packages', 'mathlib', 'lean-toolchain'))) {
    runLake(['update']);
  }
  runLake(['exe', 'cache', 'get', 'Mathlib.Algebra.Polynomial.Laurent', 'Mathlib.Tactic.Ring', 'Mathlib.Data.Fintype.Card',
    'Mathlib.LinearAlgebra.Finsupp.LSum', 'Mathlib.Tactic.FinCases', 'Mathlib.SetTheory.Cardinal.Finite',
    'Mathlib.Algebra.BigOperators.Ring.List', 'Mathlib.Algebra.FreeAlgebra', 'Mathlib.Algebra.RingQuot',
    'Mathlib.Combinatorics.SimpleGraph.Acyclic', 'Mathlib.Combinatorics.SimpleGraph.DegreeSum',
    'Mathlib.Data.Finite.Sum', 'Mathlib.Logic.Equiv.Sum',
    'Mathlib.GroupTheory.FreeGroup.Basic', 'Mathlib.GroupTheory.FreeGroup.Reduce', 'Mathlib.GroupTheory.PresentedGroup', 'Mathlib.Data.Int.GCD', 'Mathlib.Data.ZMod.QuotientGroup',
    'Mathlib.LinearAlgebra.Matrix.Determinant.Basic',
    'Mathlib.Tactic.Group', 'Mathlib.Tactic.Abel', 'Mathlib.Tactic.LinearCombination', 'Mathlib.Tactic.Module', 'Mathlib.Tactic.DeriveFintype']);
} else if (process.argv[2] === 'verify') {
  for (const path of formalSources().filter(path => path.endsWith('.lean'))) {
    const source = readFileSync(path, 'utf8');
    const forbidden = source.match(/\b(sorry|admit)\b|^\s*(?:(?:private|protected|noncomputable)\s+)?(?:axiom|opaque)\s+/m);
    assert.equal(forbidden, null, `Unfinished or unapproved declaration in ${path}`);
  }
  runLake(['build']);
  const output = runLake(['env', 'lean', '-DwarningAsError=true', 'Audit.lean'], true);
  const marker = 'KNOTLAB_DECLARATIONS=';
  const lines = output.trim().split(/\r?\n/);
  const audit = lines.find(line => line.startsWith(marker));
  assert.ok(audit, 'Expected an elaborated declaration export from Lean');
  const declarations = JSON.parse(audit.slice(marker.length));
  assert.equal(new Set(declarations.map(row => row.name)).size, declarations.length);
  for (const row of declarations) assert.ok(row.axioms.every(axiom => allowed.has(axiom)), row.name);
  for (const core of ['KnotLab.Certificate.check_sound', 'KnotLab.TL.r2_laurent', 'KnotLab.TL.inverse_crossings_context',
    'KnotLab.TwoStrand.invariants_of_check', 'KnotLab.Tangle.closeAgainst_through_eq_twoStrand_close',
    'KnotLab.Tangle.close_generator_inverse', 'KnotLab.Gluing.stackClosedWeight_eq',
    'KnotLab.Gluing.exteriorPartner_involutive', 'KnotLab.Gluing.stackExteriorClosedWeight_eq',
    'KnotLab.MatchingSurgery.splice_noncrossing', 'KnotLab.Gluing.verticalMatching_represents',
    'KnotLab.Gluing.exteriorNoncrossing', 'KnotLab.Gluing.verticalClosedWeight_eq',
    'KnotLab.Gluing.LoopMatching.stack_assoc', 'KnotLab.Gluing.LoopMatching.stack_turnback',
    'KnotLab.BraidGluing.turnbackStack_closedWeight',
    'KnotLab.Gluing.verticalMatching_identity_right', 'KnotLab.MatchingAlgebra.compose_assoc',
    'KnotLab.MatchingAlgebra.basis_turnback_square', 'KnotLab.StateWiring.wiredBracket_eq',
    'KnotLab.PortDiagram.localSmoothing_partner', 'KnotLab.PortDiagram.localSmoothing_exponent',
    'KnotLab.PortDiagram.smoothedCircleCount_eq', 'KnotLab.PortDiagram.globalPort_injective',
    'KnotLab.PortDiagram.annularSkeleton_restore', 'KnotLab.PortDiagram.smoothedCircleCount_eq_annular',
    'KnotLab.PortDiagram.annularSkeletonEdges_eq', 'KnotLab.SmoothingCheck.portFit_sound',
    'KnotLab.SmoothingWeight.coefficients_value', 'KnotLab.SmoothingCheck.check_sound',
    'KnotLab.AnnularBraid.realize_expansion', 'KnotLab.AnnularBraid.bracket_eq_stateSum',
    'KnotLab.AnnularBraid.bracket_eq_wiredBracket', 'KnotLab.AnnularBraid.wiredBracket_of_check',
    'KnotLab.AnnularBraid.invariants_of_check',
    'KnotLab.BraidMatching.loopCount_turnback', 'KnotLab.BraidState.universal_expansion_of_check',
    'KnotLab.BraidState.universal_invariants_of_check',
    'KnotLab.FoxAlgebra.derivative_freeGroup', 'KnotLab.FoxAlgebra.determinant_value',
    'KnotLab.FoxCheck.check_sound', 'KnotLab.FoxCheck.check_unit',
    'KnotLab.FoxCoverage.unique_owner', 'KnotLab.FoxCheck.check_arc_owner',
    'KnotLab.FoxCheck.check_port_owner', 'KnotLab.TrefoilPresentation.exists_equivalence',
    'KnotLab.LocalSkein.braid_relation', 'KnotLab.LocalSkein.mirror_braid_relation',
    'KnotLab.LocalSkein.closure_braid_relation',
    'KnotLab.SixPort.left_sandwich', 'KnotLab.SixPort.right_sandwich',
    'KnotLab.SixPort.positive_braid', 'KnotLab.SixPort.close_positive',
    'KnotLab.SixPortLayers.portLayer_eq_stateTerms', 'KnotLab.SixPortLayers.heightRank_complete',
    'KnotLab.SixPortLayers.portExpansion_r3', 'KnotLab.SixPortLayers.wiredBracket_context_r3',
    'KnotLab.SixPortLayers.close_portExpansion_r3',
    'KnotLab.Kauffman.positive_curl_normalization', 'KnotLab.Kauffman.negative_curl_normalization',
    'KnotLab.Kauffman.circle_normalization', 'KnotLab.Kauffman.positive_curled_circle',
    'KnotLab.Kauffman.negative_curled_circle', 'KnotLab.Kauffman.circle_sum_skein',
    'KnotLab.R3Check.context_invariance', 'KnotLab.R3Check.checkCore_sound',
    'KnotLab.R3Check.check_sound', 'KnotLab.R3Check.accepted_heights',
    'KnotLab.R3Check.bracket_of_values', 'KnotLab.R3Check.bracket_of_check']) {
    const declaration = declarations.find(row => row.name === core);
    assert.ok(declaration?.theorem && declaration.valueDependencies.length > 0, core);
  }
  console.log(lines.filter(line => !line.startsWith(marker)).join('\n'));
  exerciseChecker();
  exerciseSmoothingChecker();
  exerciseFoxChecker();
  exerciseR3Checker();
  writeFileSync(auditPath, JSON.stringify({ version: 1, sourceHash: sourceHash(), declarations }, null, 2) + '\n');
  console.log(`Exported ${declarations.length} declarations, including ${declarations.filter(row => row.theorem).length} theorems.`);
} else {
  throw new Error('Use prepare or verify.');
}
