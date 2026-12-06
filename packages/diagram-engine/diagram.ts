import { DisjointSet } from '../math-core/disjoint-set';
import { parseBraid, traceBraid, type Braid } from '../knot-model/braid';
import { crossingSign, diagramFromEncounters, PORTS, portId, type Crossing, type Diagram,
  type Encounter, type Port, type PortPair } from '../knot-model/diagram';

const THROUGH: readonly PortPair[] = [[0, 3], [1, 2]];
const TURN: readonly PortPair[] = [[0, 1], [2, 3]];
const STRANDS: readonly PortPair[] = [[0, 2], [1, 3]];

export function diagramFromBraid(input: Braid): Diagram {
  const braid = parseBraid(input);
  const crossings: Crossing[] = braid.word.map(generator => ({
    over: generator > 0 ? 0 : 1,
    incoming: [true, true, false, false],
  }));
  const visits = traceBraid(braid).map(component => component.flatMap<Encounter>(({ slot, from, to }) => {
    if (from === to) return [];
    return [{ crossing: slot, inPort: from < to ? 0 : 1, outPort: from < to ? 2 : 3 }];
  }));
  return diagramFromEncounters(crossings, visits);
}

export function smoothing(crossing: Crossing, choice: 'A' | 'B'): readonly PortPair[] {
  return (choice === 'A') === (crossing.over === 0) ? THROUGH : TURN;
}

export function writhe(diagram: Diagram): number {
  return diagram.crossings.reduce((total, crossing) => total + crossingSign(crossing), 0);
}

export function countCircles(diagram: Diagram, state?: readonly ('A' | 'B')[]): number {
  if (state && state.length !== diagram.crossings.length) throw new Error('每个交叉点必须选择一种平滑。');
  const graph = new DisjointSet(4 * diagram.crossings.length);
  for (const { from, to } of diagram.arcs) graph.join(from, to);
  diagram.crossings.forEach((crossing, index) => {
    const pairs = state ? smoothing(crossing, state[index]) : STRANDS;
    for (const [left, right] of pairs) graph.join(portId(index, left), portId(index, right));
  });
  return graph.size + diagram.isolatedCircles;
}

export interface SmoothingArcStep {
  arc: number;
  from: number;
  to: number;
}

/** Follow each circle by alternating actual arcs with the selected crossing pairings.
 * Traversal may reverse an arc's orientation. Circles with no crossing ports retain their own count.
 */
export function traceSmoothingCircles(diagram: Diagram, choices: readonly ('A' | 'B')[]) {
  assertPlanarDiagram(diagram);
  if (choices.length !== diagram.crossings.length || choices.some(choice => choice !== 'A' && choice !== 'B')) {
    throw new Error('每个交叉点必须选择一种平滑。');
  }
  const arcOfPort: number[] = [];
  diagram.arcs.forEach(({ from, to }, arc) => {
    arcOfPort[from] = arc;
    arcOfPort[to] = arc;
  });
  const pairedPort: number[] = [];
  diagram.crossings.forEach((crossing, index) => {
    for (const [left, right] of smoothing(crossing, choices[index])) {
      pairedPort[portId(index, left)] = portId(index, right);
      pairedPort[portId(index, right)] = portId(index, left);
    }
  });
  const visited = new Set<number>();
  const circles: SmoothingArcStep[][] = [];
  for (const { from: start } of diagram.arcs) {
    if (visited.has(arcOfPort[start])) continue;
    const steps: SmoothingArcStep[] = [];
    let from = start;
    do {
      const arc = arcOfPort[from];
      const original = diagram.arcs[arc];
      const to = original.from === from ? original.to : original.from;
      visited.add(arc);
      steps.push({ arc, from, to });
      from = pairedPort[to];
    } while (from !== start);
    circles.push(steps);
  }
  return { circles, isolatedCircles: diagram.isolatedCircles };
}

/** Validate the oriented rotation system, including genus zero on every connected block. */
export function assertPlanarDiagram(diagram: Diagram): void {
  const size = 4 * diagram.crossings.length;
  if (!Number.isSafeInteger(diagram.isolatedCircles) || diagram.isolatedCircles < 0 || diagram.arcs.length * 2 !== size) {
    throw new Error('图的弧段数量或独立圆环数量无效。');
  }
  for (const crossing of diagram.crossings) {
    const { over, incoming } = crossing;
    if ((over !== 0 && over !== 1) || incoming.length !== 4 ||
        !incoming.every(value => typeof value === 'boolean') || incoming[0] === incoming[2] || incoming[1] === incoming[3]) {
      throw new Error('交叉点的端口方向或上下穿越无效。');
    }
  }
  const edge = new Array<number>(size).fill(-1);
  const connected = new DisjointSet(diagram.crossings.length);
  for (const { from, to } of diagram.arcs) {
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to < 0 || from >= size || to >= size ||
        from === to || edge[from] !== -1 || edge[to] !== -1 || isIncoming(diagram, from) || !isIncoming(diagram, to)) {
      throw new Error('每个端口必须恰好连一条定向弧。');
    }
    edge[from] = to;
    edge[to] = from;
    connected.join(Math.floor(from / 4), Math.floor(to / 4));
  }
  const visited = new Set<number>();
  let faces = 0;
  for (let start = 0; start < size; start++) {
    if (visited.has(start)) continue;
    faces++;
    let port = start;
    do {
      visited.add(port);
      const across = edge[port];
      port = across - across % 4 + (across + 1) % 4;
    } while (port !== start);
  }
  if (diagram.crossings.length - diagram.arcs.length + faces !== 2 * connected.size) {
    throw new Error('该旋转系统存在正亏格连通块。');
  }
}

function isIncoming(diagram: Diagram, port: number): boolean {
  return diagram.crossings[Math.floor(port / 4)].incoming[port % 4];
}

function underIn(crossing: Crossing): Port {
  const under = (1 - crossing.over) as Port;
  return (crossing.incoming[under] ? under : under + 2) as Port;
}

/** PD tuples start at the incoming underpass and advance counterclockwise. */
export function pdCode(diagram: Diagram): number[][] {
  const labels = new Map<number, number>();
  diagram.arcs.forEach(({ from, to }, index) => {
    labels.set(from, index + 1);
    labels.set(to, index + 1);
  });
  return diagram.crossings.map((crossing, index) => PORTS.map(offset =>
    labels.get(portId(index, ((underIn(crossing) + offset) % 4) as Port))!));
}

/** Compare oriented rotations at an agreed crossing order, modulo the numbering of arcs. */
export function diagramSignature(diagram: Diagram): string {
  const canonicalPort = (id: number) => {
    const crossing = Math.floor(id / 4);
    return 4 * crossing + (id % 4 + 4 - underIn(diagram.crossings[crossing])) % 4;
  };
  const arcs = diagram.arcs.map(({ from, to }) => [canonicalPort(from), canonicalPort(to)])
    .sort(([left], [right]) => left - right);
  return JSON.stringify([diagram.isolatedCircles, diagram.crossings.map(crossingSign), arcs]);
}
