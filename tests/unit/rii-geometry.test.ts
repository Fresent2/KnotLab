import { describe, expect, it } from 'vitest';
import { makeCertificate } from '../../packages/certificate-engine/r2';
import { embedBraid, neutralSection, SAMPLING_OPTIONS } from '../../packages/geometry-engine/embedding';
import { matchBraidProjection, projectGeometry } from '../../packages/geometry-engine/projection';
import { prepareRiiDeformation } from '../../packages/geometry-engine/rii';

const trefoil = { strands: 2, word: [1, 1, 1] };

describe('RII annular deformation', () => {
  it('creates both inverse orders at every trefoil gap without moving the old crossings', () => {
    for (const samples of SAMPLING_OPTIONS) {
      const geometry = embedBraid(trefoil, samples);
      for (let offset = 0; offset <= trefoil.word.length; offset++) {
        for (const generator of [1, -1]) {
          const certificate = makeCertificate(trefoil, 'r2.insert', offset, generator);
          const move = prepareRiiDeformation(geometry, certificate);
          const { beforeProjection, afterProjection } = move;
          expect(matchBraidProjection(trefoil, beforeProjection)).toBe(true);
          expect(matchBraidProjection(certificate.after, afterProjection)).toBe(true);
          expect(afterProjection.crossings.filter((_, i) => i !== offset && i !== offset + 1)
            .map(crossing => crossing.point)).toEqual(beforeProjection.crossings.map(crossing => crossing.point));
          expect(move.frame(0)).toBe(geometry);
          expect(move.frame(1)).toBe(move.after);
          const reverse = prepareRiiDeformation(move.after, makeCertificate(certificate.after, 'r2.remove', offset, generator));
          expect(reverse.after).toBe(geometry);
          expect(reverse.frame(0.75).components).toEqual(move.frame(0.25).components);
        }
      }
    }
  });

  it('keeps the window boundaries, spectator columns and external sections fixed during a drag', () => {
    const braid = { strands: 3, word: [1, -2, 1, -2] };
    const geometry = embedBraid(braid);
    const offset = 2;
    const section = neutralSection(geometry, offset)!;
    const certificate = makeCertificate(braid, 'r2.insert', offset, 2);
    const move = prepareRiiDeformation(geometry, certificate);
    for (const progress of [0.25, 0.5, 0.75, 1]) {
      const image = move.frame(progress);
      for (const original of geometry.layout.filter((_, index) => index !== section)) {
        expect(image.layout.some(candidate => candidate === original)).toBe(true);
      }
      const replaced = image.layout.slice(section, image.layout.length - geometry.layout.length + section + 1);
      const spectator = replaced.flatMap((candidate, index) => candidate.tracks[0].slice(index ? 1 : 0));
      expect(spectator).toEqual(geometry.layout[section].tracks[0]);
      for (const column of [1, 2]) {
        expect(replaced[0].tracks[column][0]).toBe(geometry.layout[section].tracks[column][0]);
        expect(replaced.at(-1)!.tracks[column].at(-1)).toBe(geometry.layout[section].tracks[column].at(-1));
      }
    }
    expect(projectGeometry(move.frame(0.25), 'xy').crossings).toHaveLength(4);
    expect(() => projectGeometry(move.frame(move.touchProgress), 'xy')).toThrow(/退化/);
    expect(projectGeometry(move.frame(0.75), 'xy').crossings).toHaveLength(6);
    expect(move.gripAt(0)).toEqual(move.handle);
    expect(Math.hypot(move.gripAt(1)[0] - move.handle[0], move.gripAt(1)[1] - move.handle[1])).toBeCloseTo(move.travel);
  });

  it('removes a pair from a freshly loaded braid and supports insertion on an empty closed braid', () => {
    const input = { strands: 2, word: [-1, 1, 1, 1, 1] };
    const before = embedBraid(input);
    const undo = makeCertificate(input, 'r2.remove', 0, -1);
    const removal = prepareRiiDeformation(before, undo);
    expect(matchBraidProjection(trefoil, removal.afterProjection)).toBe(true);
    expect(removal.after.layout.slice(2)).toEqual(before.layout.slice(4));

    const empty = { strands: 3, word: [] };
    const insertion = makeCertificate(empty, 'r2.insert', 0, -2);
    const move = prepareRiiDeformation(embedBraid(empty), insertion);
    expect(move.afterProjection.diagram.isolatedCircles).toBe(1);
    expect(move.after.components[0]).toEqual(move.before.components[0]);

    const twoCrossings = { strands: 2, word: [1, -1] };
    const unlink = prepareRiiDeformation(embedBraid(twoCrossings), makeCertificate(twoCrossings, 'r2.remove', 0, 1));
    expect(unlink.afterProjection.diagram.crossings).toHaveLength(0);
    expect(unlink.afterProjection.diagram.isolatedCircles).toBe(2);
  });

  it('reuses an exterior neutral strip left by an earlier insertion', () => {
    const first = makeCertificate(trefoil, 'r2.insert', 0, 1);
    const move = prepareRiiDeformation(embedBraid(trefoil), first);
    const second = makeCertificate(first.after, 'r2.insert', 0, -1);
    const repeated = prepareRiiDeformation(move.after, second);
    expect(repeated.afterProjection.crossings).toHaveLength(7);
    expect(repeated.after.components.map(points => points.length))
      .not.toEqual(move.after.components.map(points => points.length));
    expect(prepareRiiDeformation(repeated.after, makeCertificate(second.after, 'r2.remove', 0, -1))
      .after).toBe(move.after);
  });

  it('does not reinterpret an empty geometric gap or mismatched geometry as a supported move', () => {
    const certificate = makeCertificate(trefoil, 'r2.insert', 0, 1);
    expect(() => prepareRiiDeformation(embedBraid({ strands: 2, word: [1] }), certificate)).toThrow(/辫词不一致/);
    const { after } = prepareRiiDeformation(embedBraid(trefoil), certificate);
    const nested = makeCertificate(certificate.after, 'r2.insert', 1, 1);
    expect(() => prepareRiiDeformation(after, nested)).toThrow(/没有可拖动的中性绳段/);
  });
});
