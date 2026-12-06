export type Port = 0 | 1 | 2 | 3;
export type PortPair = readonly [Port, Port];
export const PORTS = [0, 1, 2, 3] as const;

/** The ports are in counterclockwise order, with opposite ports on the same strand. */
export interface Crossing {
  over: 0 | 1;
  incoming: readonly [boolean, boolean, boolean, boolean];
}

export interface Arc {
  /** Global port numbers 4 × crossing + port, oriented out → in. */
  from: number;
  to: number;
}

export interface Diagram {
  crossings: readonly Crossing[];
  arcs: readonly Arc[];
  isolatedCircles: number;
}

export interface Encounter { crossing: number; inPort: Port; outPort: Port }

export const portId = (crossing: number, port: Port) => crossing * 4 + port;

export function crossingSign(crossing: Crossing): 1 | -1 {
  return (crossing.over === 0) === (crossing.incoming[0] === crossing.incoming[1]) ? 1 : -1;
}

export function diagramFromEncounters(crossings: readonly Crossing[], visits: readonly Encounter[][]): Diagram {
  const arcs: Arc[] = [];
  let isolatedCircles = 0;
  for (const component of visits) {
    if (component.length === 0) isolatedCircles++;
    component.forEach((current, index) => {
      const next = component[(index + 1) % component.length];
      arcs.push({ from: portId(current.crossing, current.outPort), to: portId(next.crossing, next.inPort) });
    });
  }
  return { crossings, arcs, isolatedCircles };
}
