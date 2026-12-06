import { DisjointSet } from '../math-core/disjoint-set';

/** A crossing-free matching, numbered along the top left to right, then the bottom right to left. */
export class BoundaryMatching {
  readonly partners: readonly number[];

  constructor(readonly top: number, readonly bottom: number, partners: readonly number[]) {
    if (![top, bottom].every(size => Number.isSafeInteger(size) && size >= 0) ||
        partners.length !== top + bottom) throw new Error('边界端点数无效。');
    for (const [index, mate] of partners.entries()) {
      if (!Number.isInteger(mate) || mate === index || partners[mate] !== index) {
        throw new Error('边界配对必须是无不动点的对合。');
      }
      for (let inside = index + 1; inside < mate; inside++) {
        if (partners[inside] > mate) throw new Error('边界弧交错，配对不能平面嵌入圆盘。');
      }
    }
    this.partners = Object.freeze([...partners]);
  }

  static identity(width: number): BoundaryMatching {
    return new BoundaryMatching(width, width, Array.from({ length: 2 * width }, (_, index) => 2 * width - 1 - index));
  }

  static turnback(width: number, left: number): BoundaryMatching {
    if (!Number.isInteger(left) || left < 0 || left + 1 >= width) throw new Error('回接必须连接相邻两股。');
    const partners = [...BoundaryMatching.identity(width).partners];
    const below = partners[left + 1];
    partners[left] = left + 1;
    partners[left + 1] = left;
    partners[below] = below + 1;
    partners[below + 1] = below;
    return new BoundaryMatching(width, width, partners);
  }
}

/** Glue equal-width seams, returning the surviving boundary pairs and the internal circles. */
export function stackMatchings(upper: BoundaryMatching, lower: BoundaryMatching): MatchingWithCircles {
  if (upper.bottom !== lower.top) throw new Error('粘合的两条边必须有相同的端点数。');
  const offset = upper.partners.length;
  const graph = new DisjointSet(offset + lower.partners.length);
  upper.partners.forEach((mate, index) => graph.join(index, mate));
  lower.partners.forEach((mate, index) => graph.join(offset + index, offset + mate));
  for (let index = 0; index < upper.bottom; index++) graph.join(offset - 1 - index, offset + index);

  const outside = [
    ...Array.from({ length: upper.top }, (_, index) => index),
    ...Array.from({ length: lower.bottom }, (_, index) => offset + lower.top + index),
  ];
  return recoverBoundary(graph, outside, upper.top, lower.bottom);
}

interface MatchingWithCircles { boundary: BoundaryMatching; circles: number }

function recoverBoundary(graph: DisjointSet, outside: readonly number[], top: number, bottom: number): MatchingWithCircles {
  const ends = new Map<number, number[]>();
  for (const [index, endpoint] of outside.entries()) {
    const root = graph.root(endpoint);
    const pair = ends.get(root);
    if (pair) pair.push(index);
    else ends.set(root, [index]);
  }
  const partners = new Array<number>(outside.length);
  for (const pair of ends.values()) {
    if (pair.length !== 2) throw new Error('开放连通分支必须恰有两个边界端点。');
    const [left, right] = pair;
    partners[left] = right;
    partners[right] = left;
  }
  return { boundary: new BoundaryMatching(top, bottom, partners), circles: graph.size - ends.size };
}

/** Close the spectator strands at an annular cut, exposing the four ends of the omitted window. */
export function closeSpectatorStrands(exterior: BoundaryMatching, left: number): MatchingWithCircles {
  const width = exterior.top;
  if (width !== exterior.bottom || !Number.isInteger(left) || left < 0 || left + 1 >= width) {
    throw new Error('四端窗口需要在等宽矩形中选择相邻两股。');
  }
  const bottom = (column: number) => 2 * width - 1 - column;
  const graph = new DisjointSet(2 * width);
  exterior.partners.forEach((mate, index) => graph.join(index, mate));
  for (let column = 0; column < width; column++) {
    if (column !== left && column !== left + 1) graph.join(column, bottom(column));
  }
  // The exterior runs from the lower seam of the window back to its upper seam.
  return recoverBoundary(graph, [bottom(left), bottom(left + 1), left + 1, left], 2, 2);
}

/** Join two disk matchings along all corresponding endpoints, then count alternating circles. */
export function closureCircles(inside: BoundaryMatching, outside: BoundaryMatching): number {
  if (inside.top !== outside.top || inside.bottom !== outside.bottom) throw new Error('闭包内外边界必须一致。');
  const graph = new DisjointSet(inside.partners.length);
  inside.partners.forEach((mate, index) => graph.join(index, mate));
  outside.partners.forEach((mate, index) => graph.join(index, mate));
  return graph.size;
}
