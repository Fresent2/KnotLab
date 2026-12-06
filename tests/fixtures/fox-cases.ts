import { makeDrawingFoxCertificate, type DrawingFoxCertificate } from '../../packages/certificate-engine/fox';
import { analyzeDrawing, drawingEdgeKey, drawingInputKey, mirrorDrawing, reverseDrawing, type KnotDrawing } from '../../packages/geometry-engine/drawing';
import { makeDrawingExample } from '../../packages/geometry-engine/drawing-examples';
import { embedBraid } from '../../packages/geometry-engine/embedding';
import { projectGeometry } from '../../packages/geometry-engine/projection';
import type { Braid } from '../../packages/knot-model/braid';
import { foxAlexanderOfDiagram } from '../../packages/polynomial-engine/fox-alexander';

/** A genuine PL drawing obtained from a separately supported braid embedding. */
export function certificateDrawingOfBraid(braid: Braid): KnotDrawing {
  const projection = projectGeometry(embedBraid(braid, 15), 'xy');
  const drawing: KnotDrawing = { format: 'knotlab-drawing', version: 1, name: '证书交叉验证图', choices: {},
    components: projection.paths.map((path, c) => ({ id: `c${c}`, closed: true,
      points: path.map(([x, y], i) => ({ id: `c${c}p${i}`, x, y })) })) };
  for (const hit of analyzeDrawing(drawing).crossings) {
    const source = projection.crossings.find(c => Math.hypot(c.point[0] - hit.point[0], c.point[1] - hit.point[1]) < 1e-6);
    if (!source) throw new Error('Test drawing failed to preserve an actual projected crossing');
    drawing.choices[hit.key] = drawingEdgeKey(drawing.components[source.over.component], source.over.edge);
  }
  return drawing;
}

export function foxClaimOfDrawing(drawing: KnotDrawing): DrawingFoxCertificate {
  const analysis = analyzeDrawing(drawing);
  if (!analysis.projection) throw new Error(analysis.issues.join(' ') || 'Test drawing has unresolved crossings');
  const diagram = analysis.projection.diagram;
  return makeDrawingFoxCertificate(drawing, drawingInputKey(drawing, diagram), foxAlexanderOfDiagram(diagram));
}

export interface FoxCertificateCase { name: string; accepted: boolean; certificate: DrawingFoxCertificate }

/** Exact mutations shared by standalone CLI and HTTP tests; none modifies the checker. */
export function foxCertificateCases(): FoxCertificateCase[] {
  const accepted = ['unknot', 'trefoil', 'mirror-trefoil', 'figure-eight', 'cinquefoil', 'ri-unknot'].map(id =>
    ({ name: id, accepted: true, certificate: foxClaimOfDrawing(makeDrawingExample(id)) }));
  accepted.push({ name: 'negative-ri-unknot', accepted: true, certificate: foxClaimOfDrawing(mirrorDrawing(makeDrawingExample('ri-unknot'))) });
  accepted.push({ name: 'reversed-trefoil', accepted: true, certificate: foxClaimOfDrawing(reverseDrawing(makeDrawingExample('trefoil'))) });
  accepted.push({ name: 'six-crossing-stabilized-cinquefoil', accepted: true,
    certificate: foxClaimOfDrawing(certificateDrawingOfBraid({ strands: 3, word: [1, 1, 1, 1, 1, 2] })) });
  const base = accepted.find(row => row.name === 'trefoil')!.certificate;
  // Deliberately untrusted JSON permits the same malformed field values a client may submit.
  const mutations: [string, (claim: ReturnType<typeof JSON.parse>) => void][] = [
    ['raw coefficient', c => { c.raw[0][1] = '2'; }],
    ['matrix coefficient', c => { c.matrix[0][0][0][1] = '2'; }],
    ['noncanonical coefficient', c => { c.matrix[0][0][0][1] = '-01'; }],
    ['matrix exponent', c => { c.matrix[0][0][0][0] = -7; }],
    ['overpass', c => { c.diagram.crossings[0].over ^= 1; }],
    ['rebound overpass with old words', c => { c.diagram.crossings[0].over ^= 1; c.inputKey = drawingInputKey(c.drawing, c.diagram); }],
    ['incoming orientation', c => { c.diagram.crossings[0].incoming[0] = !c.diagram.crossings[0].incoming[0]; }],
    ['arc endpoint', c => { c.diagram.arcs[0].to = c.diagram.arcs[1].to; }],
    ['rebound arc with old generators', c => { [c.diagram.arcs[0].to, c.diagram.arcs[1].to] = [c.diagram.arcs[1].to, c.diagram.arcs[0].to]; c.inputKey = drawingInputKey(c.drawing, c.diagram); }],
    ['arc direction', c => { [c.diagram.arcs[0].to, c.diagram.arcs[0].from] = [c.diagram.arcs[0].from, c.diagram.arcs[0].to]; }],
    ['isolated circle', c => { c.diagram.isolatedCircles++; }],
    ['relation letter sign', c => { c.presentation.relations[0].word[0].exponent *= -1; }],
    ['relation crossing sign', c => { c.presentation.relations[0].exponent *= -1; }],
    ['relation repeated generator', c => { c.presentation.relations[0].word[1].generator = c.presentation.relations[0].word[0].generator; }],
    ['generator arc coverage', c => { c.presentation.generators[0].arcIndices.pop(); }],
    ['generator port ownership', c => { c.presentation.generatorOfPort[0] = (c.presentation.generatorOfPort[0] + 1) % 3; }],
    ['Fox prefix', c => { c.fox.derivatives[0].steps[1].prefixExponent += 1; }],
    ['Fox next prefix', c => { c.fox.derivatives[0].steps[1].nextPrefixExponent += 1; }],
    ['Fox contribution', c => { c.fox.derivatives[0].steps[0].contribution[0][1] = '7'; }],
    ['Fox derivative entry', c => { c.fox.derivatives[0].derivatives[0] = []; }],
    ['row sum', c => { c.fox.rowSums[0] = [[0, '1']]; }],
    ['deleted row', c => { c.deletedRow = 0; }],
    ['deleted column', c => { c.deletedColumn = 0; }],
    ['minor entry', c => { c.minor[0][0] = []; }],
    ['normalizing shift', c => { c.unit.shift++; }],
    ['normalizing sign', c => { c.unit.sign *= -1; }],
    ['normalized polynomial', c => { c.normalized = [[0, '1']]; }],
    ['input key', c => { c.inputKey += 'changed'; }],
    ['geometry coordinate', c => { c.drawing.components[0].points[0].x += .001; }],
    ['component direction', c => { c.drawing.components[0].points.reverse(); }],
    ['unconfirmed crossing', c => { delete c.drawing.choices[Object.keys(c.drawing.choices)[0]]; }],
    ['unknown version', c => { c.version = 99; }],
    ['claimed accepted flag', c => { c.accepted = true; }],
  ];
  return [...accepted, ...mutations.map(([name, change]) => {
    const certificate = JSON.parse(JSON.stringify(base));
    change(certificate);
    return { name: `tampered ${name}`, accepted: false, certificate };
  })];
}
