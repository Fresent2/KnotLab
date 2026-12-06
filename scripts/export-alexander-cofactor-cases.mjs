/** Actual standard drawing inputs; every legal row/column choice is recomputed.
 * This exporter is an experiment ledger, not a proof of the general theorem.
 */
import { createServer } from 'vite';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

const destination = 'data/knowledge/iteration-09/cofactor-cases.json';
const check = process.argv.includes('--check');
const sha = value => createHash('sha256').update(value).digest('hex');
const sources = [
  'packages/geometry-engine/drawing-examples.ts',
  'packages/geometry-engine/drawing.ts',
  'packages/surgery-engine/diagram-wirtinger.ts',
  'packages/polynomial-engine/fox-alexander.ts',
];
const server = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom' });
try {
  const [{ makeDrawingExample }, { analyzeDrawing, drawingInputKey },
    { diagramSignature }, { foxAlexanderOfDiagram }, { Laurent }] = await Promise.all([
    server.ssrLoadModule('/packages/geometry-engine/drawing-examples.ts'),
    server.ssrLoadModule('/packages/geometry-engine/drawing.ts'),
    server.ssrLoadModule('/packages/diagram-engine/diagram.ts'),
    server.ssrLoadModule('/packages/polynomial-engine/fox-alexander.ts'),
    server.ssrLoadModule('/packages/math-core/laurent.ts'),
  ]);
  const cases = ['trefoil', 'figure-eight', 'cinquefoil', 'unknot', 'ri-unknot'].map(id => {
    const drawing = makeDrawingExample(id);
    const analysis = analyzeDrawing(drawing);
    if (!analysis.projection) throw new Error(id + ': drawing did not produce a valid Diagram');
    const diagram = analysis.projection.diagram;
    const primary = foxAlexanderOfDiagram(diagram);
    const size = diagram.crossings.length;
    const choices = [];
    if (size) {
      for (let row = 0; row < size; row++) for (let column = 0; column < size; column++) {
        const result = foxAlexanderOfDiagram(diagram, { deletedRow: row, deletedColumn: column });
        choices.push({
          deletedRow: row, deletedColumn: column,
          retainedRows: Array.from({ length: size }, (_, i) => i).filter(i => i !== row),
          retainedColumns: Array.from({ length: size }, (_, i) => i).filter(i => i !== column),
          minor: result.minor, raw: result.raw, rawLatex: Laurent.fromJSON(result.raw).toLatex('t'),
          normalized: result.normalized, shift: result.shift, sign: result.sign, atOne: result.atOne,
        });
      }
    } else choices.push({
      deletedRow: null, deletedColumn: 0, retainedRows: [], retainedColumns: [],
      minor: primary.minor, raw: primary.raw, rawLatex: Laurent.fromJSON(primary.raw).toLatex('t'),
      normalized: primary.normalized, shift: primary.shift, sign: primary.sign, atOne: primary.atOne,
    });
    const matrixLatex = primary.matrix.length
      ? '\\begin{pmatrix}' + primary.matrix.map(row => row.map(p => Laurent.fromJSON(p).toLatex('t')).join('&')).join('\\\\') + '\\end{pmatrix}'
      : '\\text{no relation rows; one generator}';
    return {
      id, inputSource: 'makeDrawingExample(' + JSON.stringify(id) + ')',
      pointCount: drawing.components.reduce((n, c) => n + c.points.length, 0),
      drawing, drawingSha256: sha(JSON.stringify(drawing)),
      inputKey: drawingInputKey(drawing, diagram), diagramKey: diagramSignature(diagram), diagram,
      presentation: primary.presentation, derivatives: primary.derivatives,
      matrix: primary.matrix, matrixLatex,
      normalized: primary.normalized, normalizedLatex: Laurent.fromJSON(primary.normalized).toLatex('t'),
      defaultDeletedRow: primary.deletedRow, defaultDeletedColumn: primary.deletedColumn,
      choices,
      scope: size ? 'Every actual legal cofactor of this one valid single-knot drawing.' :
        'Zero-crossing circle: one generator, no relations, absolute module zero, empty determinant one.',
    };
  });
  const output = {
    format: 'KnotLab-alexander-cofactor-experiments', version: 1,
    convention: {
      ring: 'Z[t,t^-1]', moduleSide: 'left', coordinates: 'columns',
      programGenerator: 'x_i=mu_i^-1', integerCharacter: 'phi(x_i)=1, phi(mu_i)=-1',
      ringMap: 'alpha(g)=t^phi(g)', matrixRows: 'relations', matrixColumns: 'generators',
      boundaryTwo: 'J^T', absolutePresentation: '(J_without_row_and_column)^T',
    },
    sources: sources.map(path => ({ path, sha256: sha(readFileSync(path)) })),
    cases,
    proofScope: 'Finite calculation and convention checks only. General proof is the existing alexander-cofactor-theorem, naturally complete but not fully formalized in Lean.',
    checker: 'scripts/check-alexander-cofactor-cases.py',
  };
  const contents = JSON.stringify(output, null, 2) + '\n';
  if (check) {
    if (readFileSync(destination, 'utf8') !== contents) throw new Error('Cofactor experiment ledger is stale.');
  } else {
    mkdirSync('data/knowledge/iteration-09', { recursive: true });
    writeFileSync(destination, contents);
  }
  console.log(JSON.stringify({ mode: check ? 'check' : 'export', destination,
    sha256: sha(contents), cases: cases.map(c => ({ id: c.id, points: c.pointCount,
      crossings: c.diagram.crossings.length, cofactorChoices: c.choices.length, normalized: c.normalizedLatex })) }));
} finally { await server.close(); }
