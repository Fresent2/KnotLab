import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SmoothingStateView } from '../../apps/web/src/components/DiagramView';
import { crossingNeighborhoodRadii, projectionCrossingRadii, type NeighborhoodCurve } from '../../packages/geometry-engine/crossing-neighborhood';
import { analyzeDrawing, drawingFile, emptyDrawing, parseDrawing, reverseDrawing, type KnotDrawing } from '../../packages/geometry-engine/drawing';
import { makeDrawingExample } from '../../packages/geometry-engine/drawing-examples';
import { countCircles } from '../../packages/diagram-engine/diagram';

function segmentKeys(drawing: KnotDrawing): string[] {
  return drawing.components.flatMap(c => c.points.flatMap((p, i) => {
    if (!c.closed && i + 1 === c.points.length) return [];
    return [c.id + ':' + [p.id, c.points[(i + 1) % c.points.length].id].sort().join('~')];
  })).sort();
}

describe('drawing boundary and local display reliability', () => {
  it('reverses an unfinished curve without replacing its geometric segments', () => {
    const drawing: KnotDrawing = { ...emptyDrawing(), components: [{ id: 'c0', closed: false,
      points: [[-2, -1], [2, 1], [-2, 1], [2, -1]].map(([x, y], i) => ({ id: `p${i}`, x, y })) }] };
    const before = analyzeDrawing(drawing);
    expect(before.crossings).toHaveLength(1);
    drawing.choices[before.crossings[0].key] = before.crossings[0].first.edgeKey;
    const reversed = reverseDrawing(drawing);
    expect(reversed.components[0].points[0].id).toBe('p3');
    expect(segmentKeys(reversed)).toEqual(segmentKeys(drawing));
    expect(analyzeDrawing(reversed).crossings.map(c => c.point)).toEqual(before.crossings.map(c => c.point));
    expect(Object.keys(reversed.choices)).toHaveLength(1);
    expect(reverseDrawing(reversed)).toEqual(drawing);
  });

  it('keeps an unselected component untouched during an open-component reversal', () => {
    const drawing = makeDrawingExample('unlink');
    drawing.components[1].closed = false;
    const reversed = reverseDrawing(drawing, 1);
    expect(reversed.components[0]).toBe(drawing.components[0]);
    expect(segmentKeys(reversed)).toEqual(segmentKeys(drawing));
  });

  it('uses the same finite-coordinate boundary in interactive analysis and imported data', () => {
    for (const bad of [1000.01, -1000.01, Infinity, -Infinity, NaN]) {
      const drawing = makeDrawingExample('unknot');
      drawing.components[0].points[0].x = bad;
      const analysis = analyzeDrawing(drawing);
      expect(analysis.issues).toContain('控制点坐标必须是有限数且在允许范围内。');
      expect(analysis.projection).toBeUndefined();
      expect(() => parseDrawing(drawing)).toThrow(/坐标/);
    }
  });

  it('rejects a saved diagram with unbounded shape before graph allocation or traversal', () => {
    const file = drawingFile(makeDrawingExample('trefoil'));
    expect(() => parseDrawing({ ...file, diagram: { ...file.diagram, arcs: new Array(1_000_000) } })).toThrow(/组合图/);
    expect(() => parseDrawing({ ...file, diagram: { ...file.diagram, crossings: [null, null, null] } })).toThrow(/组合图/);
  });

  it('bounds a crossing glyph before the endpoints of either actual straight edge', () => {
    const curves: NeighborhoodCurve[] = [
      { points: [[-1, 0], [1, 0]], closed: false },
      { points: [[-.999, -1], [-.999, 1]], closed: false },
    ];
    const radii = crossingNeighborhoodRadii(curves, [{ point: [-.999, 0], branches: [
      { component: 0, edge: 0, t: .0005 }, { component: 1, edge: 0, t: .5 },
    ] }]);
    expect(radii[0]).toBeCloseTo(.0008, 12);
  });

  it('keeps the disks of two nearby crossings disjoint even when they share an edge', () => {
    const curves: NeighborhoodCurve[] = [
      { points: [[-2, 0], [2, 0]], closed: false },
      { points: [[0, -1], [0, 1]], closed: false },
      { points: [[.01, -1], [.01, 1]], closed: false },
    ];
    const radii = crossingNeighborhoodRadii(curves, [
      { point: [0, 0], branches: [{ component: 0, edge: 0, t: .5 }, { component: 1, edge: 0, t: .5 }] },
      { point: [.01, 0], branches: [{ component: 0, edge: 0, t: .5025 }, { component: 2, edge: 0, t: .5 }] },
    ]);
    expect(radii).toEqual([.004, .004]);
    expect(radii[0] + radii[1]).toBeLessThan(.01);
  });

  it('keeps a local glyph away from unrelated nearby segments, not just other crossing centers', () => {
    const curves: NeighborhoodCurve[] = [
      { points: [[-1, 0], [1, 0]], closed: false },
      { points: [[0, -1], [0, 1]], closed: false },
      { points: [[.02, .02], [.03, .02], [.02, .03]], closed: true },
    ];
    const radius = crossingNeighborhoodRadii(curves, [{ point: [0, 0], branches: [
      { component: 0, edge: 0, t: .5 }, { component: 1, edge: 0, t: .5 },
    ] }])[0];
    expect(radius).toBeCloseTo(.8 * Math.hypot(.02, .02), 12);
  });

  it('scales the safe display disks with actual geometry without changing the Diagram', () => {
    const drawing = makeDrawingExample('trefoil');
    const original = analyzeDrawing(drawing).projection!;
    const factor = .05;
    const scaled = { ...drawing, components: drawing.components.map(c => ({ ...c,
      points: c.points.map(p => ({ ...p, x: p.x * factor, y: p.y * factor })) })) };
    const projection = analyzeDrawing(scaled).projection!;
    expect(projection.diagram).toEqual(original.diagram);
    const originalRadii = projectionCrossingRadii(original, .3);
    const scaledRadii = projectionCrossingRadii(projection, .3 * factor);
    scaledRadii.forEach((r, i) => expect(r).toBeCloseTo(originalRadii[i] * factor, 12));
  });

  it('does not quantize a very small smoothing to a four-decimal coordinate grid and warns about display resolution', () => {
    const drawing = makeDrawingExample('trefoil');
    const scaled = { ...drawing, components: drawing.components.map(c => ({ ...c,
      points: c.points.map(p => ({ ...p, x: p.x * .0001, y: p.y * .0001 })) })) };
    const analysis = analyzeDrawing(scaled);
    expect(analysis.issues).toEqual([]);
    const projection = analysis.projection!;
    const choices = projection.diagram.crossings.map(() => 'A' as const);
    const circles = countCircles(projection.diagram, choices);
    const markup = renderToStaticMarkup(createElement(SmoothingStateView, { projection, choices,
      selected: 0, expectedCircles: circles }));
    const paths = [...markup.matchAll(/<path d="([^"]+)" data-testid="smoothed-loop"/g)].map(match => match[1]);
    expect(paths).toHaveLength(circles);
    expect(paths.every(path => /\d\.\d{6,}/.test(path))).toBe(true);
    expect(markup).toContain('缩略图不能可靠分辨每条细弧');
    expect(markup).not.toContain('NaN');
  });
});
