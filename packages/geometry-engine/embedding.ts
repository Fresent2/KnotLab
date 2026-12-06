import { parseBraid, type Braid } from '../knot-model/braid';

export type Vec2 = readonly [number, number];
export type Vec3 = readonly [number, number, number];

export interface Geometry {
  components: Vec3[][];
  source: 'annular-braid';
  samplesPerSector: number;
  seamAngle: number;
  layout: readonly AnnularSection[];
}

export const SAMPLING_OPTIONS = [15, 25, 41] as const;

/** Consecutive angular strip. A zero generator is a neutral strip, with identity exits.
 * Each track covers both boundaries and is indexed by its entering column. */
export interface AnnularSection {
  generator: number;
  tracks: readonly (readonly Vec3[])[];
}

export function strandRadius(strands: number, column: number): number {
  if (strands === 1) return 1.84;
  const inner = strands > 3 ? 0.9 : 1.08;
  return inner + 1.53 * column / (strands - 1);
}

export const polarPoint = (angle: number, radius: number, depth = 0): Vec3 =>
  [radius * Math.cos(angle), radius * Math.sin(angle), depth];

export function exitColumn(generator: number, column: number): number {
  const inner = Math.abs(generator) - 1;
  if (generator === 0 || (column !== inner && column !== inner + 1)) return column;
  return column === inner ? column + 1 : column - 1;
}

/** Follow the exits of consecutive strips, storing every shared boundary exactly once. */
export function assembleAnnularGeometry(layout: readonly AnnularSection[], strands: number,
  samplesPerSector: number, seamAngle: number): Geometry {
  const visited = new Set<number>();
  const components: Vec3[][] = [];
  for (let start = 0; start < strands; start++) {
    if (visited.has(start)) continue;
    const points: Vec3[] = [];
    let column = start;
    do {
      visited.add(column);
      for (const { generator, tracks } of layout) {
        const track = tracks[column];
        for (let i = 0; i + 1 < track.length; i++) points.push(track[i]);
        column = exitColumn(generator, column);
      }
    } while (column !== start);
    components.push(points);
  }
  return { components, seamAngle, samplesPerSector, source: 'annular-braid', layout };
}

/** Piecewise-linear samples of a closed annular braid, oriented by increasing angle. */
export function embedBraid(input: Braid, samplesPerSector = 25): Geometry {
  const braid = parseBraid(input);
  if (!SAMPLING_OPTIONS.some(value => value === samplesPerSector)) throw new Error('不支持该采样精度。');
  const slots = Math.max(1, braid.word.length);
  const sweep = 2 * Math.PI / slots;
  const seamAngle = Math.PI / 2 - sweep / 2;
  const section = (fromSlot: number, toSlot: number, generator: number, samples: number): AnnularSection => ({
    generator,
    tracks: Array.from({ length: braid.strands }, (_, from) => {
      const to = exitColumn(generator, from);
      const over = generator > 0 ? from < to : from > to;
      const fromRadius = strandRadius(braid.strands, from);
      const toRadius = strandRadius(braid.strands, to);
      return Array.from({ length: samples + 1 }, (_, index) => {
        const u = index / samples;
        const angle = seamAngle + sweep * ((1 - u) * fromSlot + u * toSlot);
        const blend = (1 - Math.cos(Math.PI * u)) / 2;
        const radius = fromRadius * (1 - blend) + toRadius * blend;
        const depth = from === to || index === samples ? 0 : (over ? 1 : -1) * 0.58 * Math.sin(Math.PI * u) ** 2;
        return polarPoint(angle, radius, depth);
      });
    }),
  });
  const reserve = 0.19;
  const layout = braid.word.length === 0 ? [section(0, 1, 0, 4 * samplesPerSector)] : [
    section(0, reserve, 0, 10),
    ...braid.word.flatMap((generator, index) => [
      section(index + reserve, index + 1 - reserve, generator, samplesPerSector),
      section(index + 1 - reserve, Math.min(slots, index + 1 + reserve), 0, index + 1 === slots ? 10 : 16),
    ]),
  ];
  return assembleAnnularGeometry(layout, braid.strands, samplesPerSector, seamAngle);
}

export function annularWindow(strands: number, from: number, to: number, generator: number): Vec2[] {
  const index = Math.abs(generator) - 1;
  const inner = strandRadius(strands, index);
  const outer = strandRadius(strands, index + 1);
  const margin = Math.min((outer - inner) * 0.43, 0.27);
  const angles = Array.from({ length: 41 }, (_, index) => from + (to - from) * index / 40);
  const at = (radius: number, angle: number): Vec2 => [radius * Math.cos(angle), radius * Math.sin(angle)];
  return [...angles.map(angle => at(outer + margin, angle)), ...angles.reverse().map(angle => at(inner - margin, angle))];
}

export function crossingSections(geometry: Geometry): number[] {
  return geometry.layout.flatMap((section, index) => section.generator === 0 ? [] : [index]);
}

export function angularPosition(point: Vec3, seam: number): number {
  const full = 2 * Math.PI;
  const relative = Math.atan2(point[1], point[0]) - seam;
  return seam + ((relative + full * 2) % full);
}

/** Locate a neutral sampled span lying strictly between consecutive crossing layers. */
export function neutralSection(geometry: Geometry, offset: number): number | undefined {
  const crossings = crossingSections(geometry);
  const start = offset === 0 ? 0 : crossings[offset - 1] + 1;
  const finish = crossings[offset] ?? geometry.layout.length;
  let best: number | undefined;
  let width = 0;
  for (let i = start; i < finish; i++) {
    const track = geometry.layout[i].tracks[0];
    const [firstX, firstY] = track[0];
    const [lastX, lastY] = track[track.length - 1];
    const angle = Math.atan2(firstX * lastY - firstY * lastX, firstX * lastX + firstY * lastY);
    const candidate = angle > 0.00001 ? angle : angle + 2 * Math.PI;
    if (candidate > width) {
      width = candidate;
      best = i;
    }
  }
  return best;
}

/** Draw the candidate RII strip against the current history frame's angular layout. */
export function localWindow(braid: Braid, geometry: Geometry, offset: number, generator: number, inversePair: boolean): Vec2[] | undefined {
  const crossings = crossingSections(geometry);
  const first = inversePair ? crossings[offset] : neutralSection(geometry, offset);
  if (first === undefined) return undefined;
  const last = inversePair ? crossings[offset + 1] : first;
  if (last === undefined) return undefined;
  const track = geometry.layout[first].tracks[0];
  const endTrack = geometry.layout[last].tracks[0];
  const from = angularPosition(track[0], geometry.seamAngle);
  const end = angularPosition(endTrack[endTrack.length - 1], geometry.seamAngle);
  const width = ((end - from + 2 * Math.PI) % (2 * Math.PI)) || 2 * Math.PI;
  if (braid.word.length === 0) return annularWindow(braid.strands, from, from + Math.min(width, 1.1), generator);
  return annularWindow(braid.strands, from, from + width, generator);
}
