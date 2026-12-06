import { describe, expect, it } from 'vitest';
import { traceSmoothingCircles } from '../../packages/diagram-engine/diagram';
import { analyzeDrawing, mirrorDrawing } from '../../packages/geometry-engine/drawing';
import { makeDrawingExample } from '../../packages/geometry-engine/drawing-examples';
import { calculateDrawing } from '../../packages/polynomial-engine/drawing-calculation';
import { invariantArcGroups, originalMinorCell } from '../../apps/web/src/components/invariant-route-model';
import { createInvariantDrawingInput, fitInvariantProjection, invariantStatePage, INVARIANT_STATE_PAGE_SIZE } from '../../apps/web/src/components/drawing-invariant-input';
import { twelveCrossingDrawing } from '../fixtures/twelve-crossing-drawing';

describe('Iteration09 editable same-Diagram input', () => {
  it.each(['figure-eight', 'cinquefoil'])('keeps all real crossings and generator labels for %s, without a hidden trefoil or braid substitution', name => {
    const input = createInvariantDrawingInput(makeDrawingExample(name), 1, 7);
    const result = calculateDrawing(input.drawing, input.inputKey);
    const fox = result.alexander!;
    expect(result.comparison).toBeUndefined();
    expect(fox.presentation.diagramKey).toBe(input.diagramKey);
    expect(result.bracket.states).toHaveLength(2 ** input.diagram.crossings.length);
    expect(fox.matrix).toHaveLength(input.diagram.crossings.length);
    expect(invariantArcGroups(fox).flatMap(group => group.arcIndices).sort((a, b) => a - b)).toEqual(input.diagram.arcs.map((_, index) => index));
    fox.minor.forEach((row, r) => row.forEach((value, c) => {
      const cell = originalMinorCell(fox, r, c);
      expect(value).toEqual(fox.matrix[cell.row][cell.column]);
      expect(fox.presentation.relations[cell.row].crossing).toBe(cell.row);
    }));
    fox.derivatives.forEach(derivative => derivative.steps.filter(step => step.letterExponent === -1).forEach(step => {
      expect(step.contribution).toEqual([[step.nextPrefixExponent, '-1']]);
      expect(step.nextPrefixExponent).toBe(step.prefixExponent - 1);
    }));
    for (const state of result.bracket.states) {
      const trace = traceSmoothingCircles(input.diagram, state.choices);
      expect(trace.circles.length + trace.isolatedCircles).toBe(state.circles);
      expect(trace.circles.flat().map(step => step.arc).sort((a, b) => a - b)).toEqual(input.diagram.arcs.map((_, index) => index));
    }
  });

  it('treats a zero-crossing single circle as one generator, no relations and a genuinely empty determinant', () => {
    const input = createInvariantDrawingInput(makeDrawingExample('unknot'), 1, 0);
    const result = calculateDrawing(input.drawing, input.inputKey);
    expect(result.bracket.states).toHaveLength(1);
    expect(result.bracket.states[0].choices).toEqual([]);
    expect(result.bracket.states[0].circles).toBe(1);
    expect(result.bracket.jones).toEqual([[0, '1']]);
    const fox = result.alexander!;
    expect(fox.presentation.generators).toHaveLength(1);
    expect(fox.presentation.relations).toEqual([]);
    expect(fox.matrix).toEqual([]); expect(fox.deletedRow).toBeNull(); expect(fox.minor).toEqual([]);
    expect(fox.determinant.expansion).toEqual([]); expect(fox.raw).toEqual([[0, '1']]);
    expect(invariantArcGroups(fox)[0].isolatedComponents).toEqual([0]);
    expect(() => originalMinorCell(fox, 0, 0)).toThrow(/没有这一格/);
  });

  it('retains Jones for a valid two-component input and records the actual Fox refusal', () => {
    for (const name of ['hopf', 'unlink']) {
      const input = createInvariantDrawingInput(makeDrawingExample(name), 1, 0);
      const result = calculateDrawing(input.drawing, input.inputKey);
      expect(result.bracket.jones.length).toBeGreaterThan(0);
      expect(result.alexander).toBeUndefined();
      expect(result.alexanderError).toContain('只支持单分支');
      expect(result.alexanderError).toContain('2 个分支');
    }
  });

  it('copies the source and distinguishes new intent from equal geometry; a mirrored drawing is recomputed', () => {
    const original = makeDrawingExample('trefoil');
    const first = createInvariantDrawingInput({ ...original, result: { forged: true }, accepted: true }, 1, 3);
    const repeated = createInvariantDrawingInput(original, 2, 3);
    expect(first.inputKey).toBe(repeated.inputKey);
    expect(first.intent).not.toBe(repeated.intent);
    expect(first.drawing).not.toBe(original);
    expect('result' in first.drawing).toBe(false); expect('accepted' in first.drawing).toBe(false);
    const mirror = createInvariantDrawingInput(mirrorDrawing(original), 3, 4);
    const before = calculateDrawing(first.drawing, first.inputKey), after = calculateDrawing(mirror.drawing, mirror.inputKey);
    expect(after.bracket.jones).toEqual(before.bracket.jones.map(([power, coefficient]) => [-power, coefficient]).reverse());
    expect(after.alexander!.normalized).toEqual(before.alexander!.normalized);
    expect(mirror.inputKey).not.toBe(first.inputKey);
    original.components[0].points[0].x += .01;
    expect(first.drawing.components[0].points[0].x).not.toBe(original.components[0].points[0].x);
    expect(analyzeDrawing(first.drawing).projection!.diagram).toEqual(first.diagram);
  });

  it('refuses unresolved crossings, degenerate edges and the existing point budget before creating a route identity', () => {
    const unresolved = { ...makeDrawingExample('trefoil'), choices: {} };
    expect(() => createInvariantDrawingInput(unresolved, 1, 0)).toThrow(/未确认/);
    const bad = makeDrawingExample('unknot'); bad.components[0].points[1].x = bad.components[0].points[0].x; bad.components[0].points[1].y = bad.components[0].points[0].y;
    expect(() => createInvariantDrawingInput(bad, 1, 0)).toThrow(/过短/);
    const tooMany = makeDrawingExample('unknot'); tooMany.components[0].points = Array.from({ length: 641 }, (_, index) => ({ id: `p${index}`, x: Math.cos(index / 641 * 2 * Math.PI), y: Math.sin(index / 641 * 2 * Math.PI) }));
    expect(() => createInvariantDrawingInput(tooMany, 1, 0)).toThrow(/640/);
  });

  it('fits an off-centre large drawing only for display while preserving each edge, parameter and Diagram object', () => {
    const drawing = makeDrawingExample('trefoil');
    drawing.components.forEach(component => component.points.forEach(point => { point.x = point.x * 8 + 80; point.y = point.y * 8 - 160; }));
    const input = createInvariantDrawingInput(drawing, 1, 0), before = JSON.stringify(input);
    const fitted = fitInvariantProjection(input.projection);
    expect(fitted.scale).toBeGreaterThan(0); expect(fitted.projection.diagram).toBe(input.diagram);
    expect(Math.max(...fitted.projection.paths.flat().flatMap(point => point.map(Math.abs)))).toBeLessThan(2.28);
    fitted.projection.crossings.forEach((crossing, index) => {
      const original = input.projection.crossings[index];
      expect(crossing.over.edge).toBe(original.over.edge); expect(crossing.under.edge).toBe(original.under.edge);
      expect(crossing.over.t).toBe(original.over.t); expect(crossing.under.t).toBe(original.under.t);
      expect(crossing.point[0] / fitted.scale + fitted.center[0]).toBeCloseTo(original.point[0], 10);
      expect(crossing.point[1] / fitted.scale + fitted.center[1]).toBeCloseTo(original.point[1], 10);
    });
    expect(JSON.stringify(input)).toBe(before);
  });

  it('computes the full 12-crossing budget and pages all 4096 states without truncating the ledger', () => {
    const input = createInvariantDrawingInput(twelveCrossingDrawing(), 1, 1);
    const result = calculateDrawing(input.drawing, input.inputKey);
    expect(result.bracket.states).toHaveLength(4096);
    expect(result.alexander!.matrix).toHaveLength(12); expect(result.alexander!.minor).toHaveLength(11);
    expect(result.alexander!.presentation.diagramKey).toBe(input.diagramKey);
    const covered: number[] = [];
    for (let page = 0; page < 128; page++) {
      const window = invariantStatePage(result.bracket.states.length, page);
      expect(window.end - window.start).toBe(INVARIANT_STATE_PAGE_SIZE);
      for (let index = window.start; index < window.end; index++) covered.push(index);
    }
    expect(covered).toEqual(result.bracket.states.map((_, index) => index));
    for (const index of [0, 31, 32, 4095]) {
      const trace = traceSmoothingCircles(input.diagram, result.bracket.states[index].choices);
      expect(trace.circles.length + trace.isolatedCircles).toBe(result.bracket.states[index].circles);
      expect(trace.circles.flat().map(step => step.arc).sort((a, b) => a - b)).toEqual(input.diagram.arcs.map((_, arc) => arc));
    }
  });
});
