import { assertPlanarDiagram, countCircles, diagramSignature } from '../diagram-engine/diagram';
import { crossingSign, type Diagram } from '../knot-model/diagram';
import { MAX_CROSSINGS } from '../knot-model/braid';

/** A letter of the free group on zero-based meridian generators. */
export interface FreeLetter { generator: number; exponent: 1 | -1 }
export type FreeWord = readonly FreeLetter[];

export interface DiagramWirtingerGenerator {
  index: number;
  id: string;
  /** Actual indices of the oriented Diagram arcs, not synthetic display arcs. */
  arcIndices: number[];
  ports: number[];
  startCrossing: number | null;
  endCrossing: number | null;
}

export interface DiagramWirtingerRelation {
  crossing: number;
  over: number;
  underIn: number;
  underOut: number;
  exponent: 1 | -1;
  /** o^epsilon u o^(-epsilon) v^(-1), preserving repeated letters. */
  word: FreeLetter[];
  wordLatex: string;
  latex: string;
  abelianizedLatex: string;
  abelianizedExponent: number;
}

export interface DiagramWirtingerPresentation {
  diagramKey: string;
  componentCount: 1;
  generators: DiagramWirtingerGenerator[];
  relations: DiagramWirtingerRelation[];
  generatorOfArc: number[];
  generatorOfPort: number[];
  presentationLatex: string;
  convention: string;
  scope: string;
}

export function validateFreeWord(word: FreeWord, generatorCount: number): void {
  if (!Number.isSafeInteger(generatorCount) || generatorCount < 1 || generatorCount > 4096) {
    throw new Error('自由群生成元数量必须是 1–4096 之间的整数。');
  }
  if (!Array.isArray(word) || word.length > 16384) throw new Error('自由群字超过当前精确计算预算。');
  for (const letter of word) {
    if (!letter || !Number.isSafeInteger(letter.generator) || letter.generator < 0 ||
      letter.generator >= generatorCount || (letter.exponent !== 1 && letter.exponent !== -1)) {
      throw new Error('自由群字包含未知生成元或非法指数。');
    }
  }
}

/** Adjacent inverse cancellation. The returned word represents the same free-group element. */
export function reduceFreeWord(word: FreeWord, generatorCount: number): FreeLetter[] {
  validateFreeWord(word, generatorCount);
  const reduced: FreeLetter[] = [];
  for (const letter of word) {
    const last = reduced[reduced.length - 1];
    if (last && last.generator === letter.generator && last.exponent === -letter.exponent) reduced.pop();
    else reduced.push({ ...letter });
  }
  return reduced;
}

export function inverseFreeWord(word: FreeWord, generatorCount: number): FreeLetter[] {
  validateFreeWord(word, generatorCount);
  return [...word].reverse().map(letter => ({ generator: letter.generator, exponent: -letter.exponent as 1 | -1 }));
}

export function freeWordLatex(word: FreeWord): string {
  return word.map(letter => `x_{${letter.generator + 1}}${letter.exponent < 0 ? '^{-1}' : ''}`).join('') || '1';
}

/**
 * Standard meridians for a validated oriented planar diagram of ONE knot.
 * Cut the oriented knot at each underpass, but continue through every overpass.
 * The result is a finite presentation; no group-isomorphism solver is asserted.
 */
export function wirtingerOfDiagram(diagram: Diagram): DiagramWirtingerPresentation {
  if (diagram.crossings.length > MAX_CROSSINGS) throw new Error(`Wirtinger/Fox 当前最多处理 ${MAX_CROSSINGS} 个交叉。`);
  assertPlanarDiagram(diagram);
  const components = countCircles(diagram);
  if (components !== 1) throw new Error(`Fox–Alexander 当前只支持单分支纽结；该图有 ${components} 个分支。`);
  const convention = '端口逆时针排列；正交叉满足下穿出弧 = 上穿弧 · 下穿入弧 · 上穿弧⁻¹。所有经线在交换化下送到 t。';
  const scope = '经一般位置、定向和平面旋转系统检查的单分支图；给出标准 Wirtinger 表示，不判定群同构，也不计算首选纬线群字。';
  if (diagram.crossings.length === 0) return {
    diagramKey: diagramSignature(diagram), componentCount: 1,
    generators: [{ index: 0, id: 'x_{1}', arcIndices: [], ports: [], startCrossing: null, endCrossing: null }],
    relations: [], generatorOfArc: [], generatorOfPort: [], presentationLatex: '\\langle x_{1}\\mid\\ \\rangle\\cong\\mathbb Z',
    convention, scope,
  };

  const arcByFrom = new Map(diagram.arcs.map((arc, index) => [arc.from, index]));
  const generatorOfArc = new Array<number>(diagram.arcs.length).fill(-1);
  const generatorOfPort = new Array<number>(4 * diagram.crossings.length).fill(-1);
  const generators = diagram.crossings.map((crossing, startCrossing): DiagramWirtingerGenerator => {
    const under = 1 - crossing.over;
    const underOut = crossing.incoming[under] ? under + 2 : under;
    let port = 4 * startCrossing + underOut;
    const arcIndices: number[] = [], ports = [port];
    let endCrossing: number | null = null;
    for (let visited = 0; visited <= diagram.arcs.length; visited++) {
      const arcIndex = arcByFrom.get(port);
      if (arcIndex === undefined || generatorOfArc[arcIndex] !== -1) {
        throw new Error('Wirtinger 弧追踪未到达唯一的下一下穿点。');
      }
      generatorOfArc[arcIndex] = startCrossing;
      arcIndices.push(arcIndex);
      const incoming = diagram.arcs[arcIndex].to;
      ports.push(incoming);
      const nextCrossing = Math.floor(incoming / 4), local = incoming % 4;
      if (local % 2 !== diagram.crossings[nextCrossing].over) {
        endCrossing = nextCrossing;
        break;
      }
      port = 4 * nextCrossing + (local + 2) % 4;
      ports.push(port);
    }
    if (endCrossing === null) throw new Error('Wirtinger 弧追踪超过图的有限边界。');
    for (const p of ports) {
      if (generatorOfPort[p] !== -1 && generatorOfPort[p] !== startCrossing) throw new Error('Wirtinger 端口重复归属。');
      generatorOfPort[p] = startCrossing;
    }
    return { index: startCrossing, id: `x_{${startCrossing + 1}}`, arcIndices, ports, startCrossing, endCrossing };
  });
  if (generatorOfArc.some(index => index < 0) || generatorOfPort.some(index => index < 0)) {
    throw new Error('Wirtinger 生成弧未覆盖当前图的所有定向弧和端口。');
  }
  const relations = diagram.crossings.map((crossing, index): DiagramWirtingerRelation => {
    const under = 1 - crossing.over;
    const inPort = crossing.incoming[under] ? under : under + 2;
    const outPort = (inPort + 2) % 4;
    const over = generatorOfPort[4 * index + crossing.over];
    if (over !== generatorOfPort[4 * index + crossing.over + 2]) throw new Error('上穿两端必须属于同一 Wirtinger 生成弧。');
    const underIn = generatorOfPort[4 * index + inPort];
    const underOut = generatorOfPort[4 * index + outPort];
    const exponent = crossingSign(crossing);
    const word: FreeLetter[] = [
      { generator: over, exponent }, { generator: underIn, exponent: 1 },
      { generator: over, exponent: -exponent as 1 | -1 }, { generator: underOut, exponent: -1 },
    ];
    return {
      crossing: index, over, underIn, underOut, exponent, word, wordLatex: freeWordLatex(word),
      latex: `${generators[underOut].id}=${freeWordLatex(word.slice(0, 3))}`,
      abelianizedLatex: `[${generators[underOut].id}]=[${generators[underIn].id}]`,
      abelianizedExponent: word.reduce((sum, letter) => sum + letter.exponent, 0),
    };
  });
  return {
    diagramKey: diagramSignature(diagram), componentCount: 1, generators, relations, generatorOfArc, generatorOfPort,
    presentationLatex: `\\langle ${generators.map(generator => generator.id).join(',')}\\mid ${relations.map(relation => relation.latex).join(',\\ ')}\\rangle`,
    convention, scope,
  };
}
