import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { SmoothingStateView } from '../../apps/web/src/components/DiagramView';
import library from '../../data/knots/library.json';
import { countCircles, diagramFromBraid, smoothing, traceSmoothingCircles } from '../../packages/diagram-engine/diagram';
import { embedBraid } from '../../packages/geometry-engine/embedding';
import { projectGeometry } from '../../packages/geometry-engine/projection';
import type { Port } from '../../packages/knot-model/diagram';
import { bracketAndJones } from '../../packages/polynomial-engine/bracket';

it('traces each actual arc exactly once around the smoothed circles, including untouched components', () => {
  for (const braid of [...library.map(preset => preset.braid), { strands: 4, word: [1, -1] }]) {
    const diagram = diagramFromBraid(braid);
    for (const { choices, circles } of bracketAndJones(diagram).states) {
      const traces = traceSmoothingCircles(diagram, choices);
      const visitedArcs = traces.circles.flat().map(({ arc }) => arc).sort((left, right) => left - right);
      expect(visitedArcs).toEqual(diagram.arcs.map((_, index) => index));
      expect(traces.circles.length + traces.isolatedCircles).toBe(circles);
      for (const trace of traces.circles) {
        trace.forEach(({ arc, from, to }, index) => {
          const original = diagram.arcs[arc];
          const endpoints = [original.from, original.to];
          expect(endpoints).toContain(from);
          expect(endpoints).toContain(to);
          expect(from).not.toBe(to);
          const crossing = Math.floor(to / 4);
          const next = trace[(index + 1) % trace.length].from;
          expect(Math.floor(next / 4)).toBe(crossing);
          expect(smoothing(diagram.crossings[crossing], choices[crossing]).some(pair =>
            pair.includes((to % 4) as Port) && pair.includes((next % 4) as Port))).toBe(true);
        });
      }
    }
  }
});

it('renders traced loops for the standard library and a spectator circle', () => {
  for (const braid of [...library.map(preset => preset.braid), { strands: 3, word: [1] }]) {
    for (const kind of ['xy', 'tilt'] as const) {
      const projection = projectGeometry(embedBraid(braid), kind);
      const choices = projection.diagram.crossings.map((_, index) => index === 1 ? 'B' as const : 'A' as const);
      const expectedCircles = countCircles(projection.diagram, choices);
      const markup = renderToStaticMarkup(createElement(SmoothingStateView, { projection, choices, selected: 1, expectedCircles }));
      expect(markup).toContain('aria-label="当前平滑态"');
      expect(markup.match(/<path d="[^"]+Z" data-testid="smoothed-loop"/g)).toHaveLength(expectedCircles);
    }
  }
});

it('reports mismatches between the computed count and the drawn loops', () => {
  const projection = projectGeometry(embedBraid({ strands: 2, word: [1, 1, 1] }), 'xy');
  const markup = renderToStaticMarkup(createElement(SmoothingStateView, {
    projection, choices: ['A', 'A', 'A'], selected: 1, expectedCircles: 1,
  }));
  expect(markup).toContain('图形追踪得到 2 个闭环，态求和得到 1 个闭环。');
});
