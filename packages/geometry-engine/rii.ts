import { checkCertificate, type R2Certificate } from '../certificate-engine/r2';
import { angularPosition, annularWindow, assembleAnnularGeometry, crossingSections, exitColumn, neutralSection,
  strandRadius, type AnnularSection, type Geometry, type Vec2, type Vec3 } from './embedding';
import { matchBraidProjection, projectGeometry, type Projection } from './projection';

export interface RiiDeformation {
  before: Geometry;
  after: Geometry;
  beforeProjection: Projection;
  afterProjection: Projection;
  window: Vec2[];
  handle: Vec2;
  axis: Vec2;
  travel: number;
  touchProgress: number;
  gripAt: (progress: number) => Vec2;
  frame: (progress: number) => Geometry;
}

interface TrackChange {
  start: readonly AnnularSection[];
  finish: readonly AnnularSection[];
  before: AnnularSection['tracks'];
  after: AnnularSection['tracks'];
  window: Vec2[];
  gripAt: (progress: number) => Vec2;
}

const fraction = (value: number) => Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
const radius = ([x, y]: Vec3) => Math.hypot(x, y);

function flatTracks(sections: readonly AnnularSection[], strands: number): AnnularSection['tracks'] {
  return Array.from({ length: strands }, (_, entering) => {
    const vertices: Vec3[] = [];
    let column = entering;
    for (const [index, section] of sections.entries()) {
      vertices.push(...section.tracks[column].slice(index ? 1 : 0));
      column = exitColumn(section.generator, column);
    }
    return vertices;
  });
}

function division(tracks: AnnularSection['tracks'], generator: number, from: number, to: number): AnnularSection {
  return { generator, tracks: tracks.map(track => track.slice(from, to + 1)) };
}

function windowPolygon(geometry: Geometry, tracks: AnnularSection['tracks'], generator: number): Vec2[] {
  const reference = tracks[0];
  const from = angularPosition(reference[0], geometry.seamAngle);
  const end = angularPosition(reference[reference.length - 1], geometry.seamAngle);
  const to = end < from ? end + 2 * Math.PI : end;
  if (to - from < 1e-6 || to - from > 2 * Math.PI - 1e-6) {
    throw new Error('这个 RII 窗口的角宽超出当前支持范围。');
  }
  return annularWindow(tracks.length, from, to, generator);
}

function interpolate(left: Vec3, right: Vec3, progress: number, extraDepth = 0): Vec3 {
  return [
    left[0] + (right[0] - left[0]) * progress,
    left[1] + (right[1] - left[1]) * progress,
    left[2] + (right[2] - left[2]) * progress + extraDepth,
  ];
}

function gripTrack(before: Vec3, after: Vec3) {
  return (progress: number): Vec2 => {
    const [x, y] = interpolate(before, after, fraction(progress));
    return [x, y];
  };
}

/** Add vertices on the same PL edges when a previous move left few vertices in a gap. */
function subdivideNeutral(section: AnnularSection): AnnularSection {
  const steps = section.tracks[0].length - 1;
  const subdivisions = Math.ceil(10 / steps);
  if (subdivisions <= 1) return section;
  return {
    generator: 0,
    tracks: section.tracks.map(track => track.flatMap((point, index) => {
      if (index + 1 === track.length) return [point];
      return [point, ...Array.from({ length: subdivisions - 1 }, (_, subdivision) =>
        interpolate(point, track[index + 1], (subdivision + 1) / subdivisions))];
    })),
  };
}

function insert(geometry: Geometry, certificate: R2Certificate) {
  const { offset, generator } = certificate.move;
  const index = neutralSection(geometry, offset);
  if (index === undefined) throw new Error('这个切口没有可拖动的中性绳段。请选择相邻的 RII 窗口。');
  const section = subdivideNeutral(geometry.layout[index]);
  const inner = Math.abs(generator) - 1;
  const outer = inner + 1;
  const steps = section.tracks[0].length - 1;
  const first = 1;
  const last = certificate.before.word.length === 0 ? Math.min(steps - 1, 1 + Math.floor(steps / 7))
    : steps - 1;
  const intervals = last - first - (last - first) % 2;
  if (intervals < 6) throw new Error('这个切口的中性绳段太短，无法稳定绘制 RII。请选择较宽的窗口。');
  const end = first + intervals;
  const middle = intervals / 2;
  const { strands } = certificate.before;
  const initial = division(section.tracks, 0, first, end).tracks;
  const changed = initial.map((track, column) => {
    if (column !== inner && column !== outer) return track;
    const fromRadius = strandRadius(strands, column);
    const toRadius = strandRadius(strands, column === inner ? outer : inner);
    const depthSign = (column === inner) === (generator > 0) ? 1 : -1;
    return track.map((point, sample): Vec3 => {
      if (sample === 0 || sample === intervals) return point;
      const parameter = sample / intervals;
      const bump = (4 * parameter * (1 - parameter)) ** 2;
      const scale = (fromRadius + (toRadius - fromRadius) * bump) / fromRadius;
      return [point[0] * scale, point[1] * scale, point[2] + depthSign * 0.49 * bump];
    });
  });
  const start = [...geometry.layout.slice(0, index), division(section.tracks, 0, 0, first)];
  const finish = [division(section.tracks, 0, end, steps), ...geometry.layout.slice(index + 1)];
  const firstHalf = division(changed, generator, 0, middle);
  const secondHalf = division(changed.map((_, column) => changed[exitColumn(generator, column)]),
    -generator, middle, intervals);
  const layout = [...start, firstHalf, secondHalf, ...finish];
  return {
    layout,
    change: { start, finish, before: initial, after: changed,
      window: windowPolygon(geometry, initial, generator), gripAt: gripTrack(initial[inner][middle], changed[inner][middle]) },
  };
}

function remove(geometry: Geometry, certificate: R2Certificate) {
  const { offset, generator } = certificate.move;
  const crossings = crossingSections(geometry);
  const first = crossings[offset];
  const last = crossings[offset + 1];
  const inner = Math.abs(generator) - 1;
  const outer = inner + 1;
  const { strands } = certificate.before;
  const old = flatTracks(geometry.layout.slice(first, last + 1), strands);
  const over = generator > 0 ? inner : outer;
  const under = generator > 0 ? outer : inner;
  if (old[over].some((point, index) => point[2] < old[under][index][2] - 1e-7) ||
      [inner, outer].some(column => Math.abs(old[column][0][2]) > 1e-7 || Math.abs(old[column].at(-1)![2]) > 1e-7)) {
    throw new Error('这对交叉与相邻变形共享空间弧，当前操作不支持此窗口的拖动。');
  }
  const radiusAtLane = strandRadius(strands, inner);
  let grip = 0;
  const changed = old.map((track, column) => {
    if (column !== inner && column !== outer) return track;
    const lane = strandRadius(strands, column);
    return track.map((point, sample): Vec3 => {
      if (sample === 0 || sample + 1 === track.length) return point;
      const r = radius(point);
      if (column === inner && r > radius(old[inner][grip])) grip = sample;
      const scale = lane / r;
      return [point[0] * scale, point[1] * scale, 0];
    });
  });
  if (radius(old[inner][grip]) < radiusAtLane + 0.1) {
    throw new Error('这对交叉的空间位移不足，当前操作不支持此窗口的拖动。');
  }
  const start = geometry.layout.slice(0, first);
  const finish = geometry.layout.slice(last + 1);
  const layout = [...start, { generator: 0, tracks: changed }, ...finish];
  return { layout, change: { start, finish, before: old, after: changed,
    window: windowPolygon(geometry, old, generator), gripAt: gripTrack(old[inner][grip], changed[inner][grip]) } };
}

const reverseMoves = new WeakMap<Geometry, { source: RiiDeformation; certificate: R2Certificate }>();

/** Preview a checked two-crossing local move within annular PL geometry. Both endpoints
 * must pass the projection checks. Intermediate samples can have a degenerate projection. */
export function prepareRiiDeformation(geometry: Geometry, value: R2Certificate): RiiDeformation {
  const verdict = checkCertificate(value);
  if (!verdict.accepted) throw new Error(verdict.reason);
  const { certificate } = verdict;
  const { strands, word } = certificate.before;
  const generators = geometry.layout.filter(section => section.generator !== 0);
  if (geometry.layout[0].tracks.length !== strands || generators.length !== word.length ||
      generators.some((section, index) => section.generator !== word[index])) {
    throw new Error('当前空间曲线与 RII 证书的辫词不一致。');
  }
  const prior = reverseMoves.get(geometry);
  const reversing = prior && prior.certificate.move.kind !== certificate.move.kind &&
    prior.certificate.move.offset === certificate.move.offset && prior.certificate.move.generator === certificate.move.generator;
  if (reversing) {
    const original = prior.source;
    const reversed: RiiDeformation = {
      before: original.after, after: original.before,
      beforeProjection: original.afterProjection, afterProjection: original.beforeProjection,
      window: original.window, handle: original.gripAt(1), axis: [-original.axis[0], -original.axis[1]],
      travel: original.travel, touchProgress: 1 - original.touchProgress,
      frame: progress => original.frame(1 - fraction(progress)), gripAt: progress => original.gripAt(1 - fraction(progress)),
    };
    return reversed;
  }
  const insertion = certificate.move.kind === 'r2.insert';
  const { layout, change } = insertion ? insert(geometry, certificate) : remove(geometry, certificate);
  const makeGeometry = (sections: readonly AnnularSection[]) =>
    assembleAnnularGeometry(sections, strands, geometry.samplesPerSector, geometry.seamAngle);
  const after = makeGeometry(layout);
  const beforeProjection = projectGeometry(geometry, 'xy');
  const afterProjection = projectGeometry(after, 'xy');
  if (!matchBraidProjection(certificate.before, beforeProjection) || !matchBraidProjection(certificate.after, afterProjection)) {
    throw new Error('RII 两端的投影与端口图不一致。请选择其他窗口。');
  }
  const { generator } = certificate.move;
  const inner = Math.abs(generator) - 1;
  const outer = inner + 1;
  const handle = change.gripAt(0);
  const destination = change.gripAt(1);
  const travel = Math.hypot(destination[0] - handle[0], destination[1] - handle[1]);
  const axis: Vec2 = [(destination[0] - handle[0]) / travel, (destination[1] - handle[1]) / travel];
  const result: RiiDeformation = {
    before: geometry, after, beforeProjection, afterProjection, handle, axis, travel,
    window: change.window, touchProgress: 0.5, gripAt: change.gripAt,
    frame: progress => {
      const amount = fraction(progress);
      if (amount === 0) return geometry;
      if (amount === 1) return after;
      const tracks = change.before.map((track, column) => {
        if (column !== inner && column !== outer) return track;
        const depthSign = (column === inner) === (generator > 0) ? 1 : -1;
        return track.map((point, index) => {
          if (index === 0 || index + 1 === track.length) return point;
          const depth = depthSign * amount * (1 - amount) * Math.sin(Math.PI * index / (track.length - 1)) ** 2;
          return interpolate(point, change.after[column][index], amount, depth);
        });
      });
      return makeGeometry([...change.start, { generator: 0, tracks }, ...change.finish]);
    },
  };
  reverseMoves.set(after, { source: result, certificate });
  return result;
}
