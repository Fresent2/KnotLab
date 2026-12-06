import { describe, expect, it } from 'vitest';
import Ajv from 'ajv';
import certificateSchema from '../../data/schemas/fox-certificate.schema.json';
import exportedFixtures from '../fixtures/fox-cases.json';
import { checkDrawingFoxCertificate, checkDrawingFoxInput, FOX_CERTIFICATE_CROSSINGS, makeDrawingFoxCertificate } from '../../packages/certificate-engine/fox';
import { analyzeDrawing, drawingInputKey, mirrorDrawing } from '../../packages/geometry-engine/drawing';
import { makeDrawingExample } from '../../packages/geometry-engine/drawing-examples';
import { foxAlexanderOfDiagram } from '../../packages/polynomial-engine/fox-alexander';
import { certificateDrawingOfBraid, foxCertificateCases, foxClaimOfDrawing } from '../fixtures/fox-cases';

const cases = foxCertificateCases();
const schema = new Ajv({ allErrors: true }).compile(certificateSchema);

describe('Fox certificate transport and current-input binding (not a Lean acceptance substitute)', () => {
  it('keeps the shipped CLI/HTTP fixture file reproducible from the actual drawing inputs', () => {
    expect(exportedFixtures).toEqual(cases);
  });
  it('exports valid versioned JSON for every supported actual drawing', () => {
    for (const row of cases.filter(row => row.accepted)) expect(schema(row.certificate), JSON.stringify(schema.errors)).toBe(true);
  });
  it('passes bounded mathematical changes through transport so the real Lean checker, not TypeScript, must reject them', () => {
    for (const name of ['raw coefficient', 'matrix coefficient', 'relation letter sign', 'Fox prefix', 'deleted row', 'deleted column', 'normalizing shift', 'normalizing sign']) {
      const row = cases.find(item => item.name === `tampered ${name}`)!;
      expect(schema(row.certificate), name).toBe(true);
      expect(checkDrawingFoxInput(row.certificate).accepted, name).toBe(true);
      expect(checkDrawingFoxCertificate(row.certificate).accepted, name).toBe(false);
    }
  });
  it.each(cases)('$name', ({ accepted, certificate }) => {
    expect(checkDrawingFoxCertificate(certificate).accepted).toBe(accepted);
  });

  it('preserves the mathematical empty presentation and empty determinant of the unknot', () => {
    const claim = foxClaimOfDrawing(makeDrawingExample('unknot'));
    expect(claim.presentation.generators).toHaveLength(1);
    expect(claim.presentation.relations).toEqual([]);
    expect(claim.matrix).toEqual([]);
    expect(claim.minor).toEqual([]);
    expect(claim.deletedRow).toBeNull();
    expect(claim.deletedColumn).toBe(0);
    expect(claim.raw).toEqual([[0, '1']]);
    expect(claim.normalized).toEqual([[0, '1']]);
  });

  it('retains independent standard knot values and signs in the checked payload', () => {
    for (const id of ['trefoil', 'mirror-trefoil', 'reversed-trefoil']) {
      expect(cases.find(row => row.name === id)!.certificate.normalized).toEqual([[-1, '1'], [0, '-1'], [1, '1']]);
    }
    const figureEight = cases.find(row => row.name === 'figure-eight')!.certificate;
    expect(figureEight.normalized).toEqual([[-1, '-1'], [0, '3'], [1, '-1']]);
    expect(figureEight.unit.sign).toBe(-1);
    for (const id of ['cinquefoil', 'six-crossing-stabilized-cinquefoil']) {
      expect(cases.find(row => row.name === id)!.certificate.normalized).toEqual([[-2, '1'], [-1, '-1'], [0, '1'], [1, '-1'], [2, '1']]);
    }
  });

  it('does not inherit a valid receipt or claim from the previous mirrored drawing', () => {
    const drawing = makeDrawingExample('trefoil'), claim = foxClaimOfDrawing(drawing);
    const mirror = mirrorDrawing(drawing), currentKey = drawingInputKey(mirror, analyzeDrawing(mirror).projection!.diagram);
    expect(checkDrawingFoxCertificate(claim, currentKey).accepted).toBe(false);
    expect(checkDrawingFoxCertificate(claim, claim.inputKey).accepted).toBe(true);
  });

  it('checks object data independently of JSON property order and rejects ignored extra fields', () => {
    const claim = foxClaimOfDrawing(makeDrawingExample('trefoil'));
    const reordered = Object.fromEntries(Object.entries(claim).reverse());
    expect(checkDrawingFoxCertificate(reordered).accepted).toBe(true);
    expect(checkDrawingFoxCertificate({ ...claim, trustMe: true }).accepted).toBe(false);
  });

  it('takes a detached snapshot of the Worker result for reproducible export', () => {
    const drawing = makeDrawingExample('trefoil'), diagram = analyzeDrawing(drawing).projection!.diagram;
    const result = foxAlexanderOfDiagram(diagram), claim = makeDrawingFoxCertificate(drawing, drawingInputKey(drawing, diagram), result);
    result.presentation.relations[0].word[0].exponent *= -1;
    drawing.components[0].points[0].x += 1;
    expect(checkDrawingFoxCertificate(claim).accepted).toBe(true);
  });

  it('keeps the independent six-crossing certificate budget separate from twelve-crossing exact mathematics', () => {
    expect(FOX_CERTIFICATE_CROSSINGS).toBe(6);
    const drawing = certificateDrawingOfBraid({ strands: 2, word: [1, 1, 1, 1, 1, 1, 1] });
    const diagram = analyzeDrawing(drawing).projection!.diagram;
    const result = foxAlexanderOfDiagram(diagram);
    expect(result.normalized).toEqual([[-3, '1'], [-2, '-1'], [-1, '1'], [0, '-1'], [1, '1'], [2, '-1'], [3, '1']]);
    expect(() => makeDrawingFoxCertificate(drawing, drawingInputKey(drawing, diagram), result)).toThrow(/6/);
  });

  it.each(['hopf', 'unlink'])('does not apply the knot certificate to %s', id => {
    expect(() => foxClaimOfDrawing(makeDrawingExample(id))).toThrow(/单分支/);
  });
});
