import { assertPlanarDiagram, diagramFromBraid, diagramSignature } from '../diagram-engine/diagram';
import { crossingSign, type Diagram } from '../knot-model/diagram';
import type { Braid } from '../knot-model/braid';
import type { IntegerMatrix } from './integer';
import { smithNormalForm } from './smith';
import type { AbelianGroup } from './slopes';

export type WirtingerPresetId = 'trefoil' | 'unknot';

export interface WirtingerGenerator {
  id: string;
  /** Indices into diagram.arcs. An arc continues through overpasses, stopping at underpasses. */
  arcIndices: number[];
  ports: number[];
  startCrossing: number | null;
  endCrossing: number | null;
}

export interface WirtingerRelation {
  crossing: number;
  over: string;
  underIn: string;
  underOut: string;
  exponent: 1 | -1;
  latex: string;
  abelianizedLatex: string;
}

export interface WirtingerPreset {
  id: WirtingerPresetId;
  title: string;
  braid: Braid;
  diagram: Diagram;
  generators: WirtingerGenerator[];
  relations: WirtingerRelation[];
  /** Columns are abelianized relations in the listed generator order. */
  abelianizationMatrix: IntegerMatrix;
  homology: AbelianGroup;
  presentationLatex: string;
  reducedPresentationLatex: string;
  convention: string;
  scope: string;
}

/** Transfer the finite preset's arc labels to an equivalent numbered rotation system.
 * A projected diagram may cyclically rotate each crossing's ports or reorder arcs;
 * array index equality must therefore never be assumed by the visualizer.
 */
export function mapWirtingerToDiagram(preset: WirtingerPreset, target: Diagram): WirtingerGenerator[] {
  assertPlanarDiagram(target);
  if (diagramSignature(preset.diagram) !== diagramSignature(target)) throw new Error('当前图与已核对的 Wirtinger 预设端口不匹配。');
  const canonical = (diagram: Diagram, port: number) => {
    const index = Math.floor(port / 4), crossing = diagram.crossings[index];
    const under = 1 - crossing.over;
    const underIn = crossing.incoming[under] ? under : under + 2;
    return index * 4 + (port % 4 - underIn + 4) % 4;
  };
  const targetArcs = new Map(target.arcs.map((arc, index) => [`${canonical(target, arc.from)}:${canonical(target, arc.to)}`, index]));
  const targetPorts = new Map(target.crossings.flatMap((_, crossing) => [0, 1, 2, 3]
    .map(port => [canonical(target, 4 * crossing + port), 4 * crossing + port] as const)));
  return preset.generators.map(generator => ({ ...generator,
    arcIndices: generator.arcIndices.map(index => {
      const arc = preset.diagram.arcs[index];
      const mapped = targetArcs.get(`${canonical(preset.diagram, arc.from)}:${canonical(preset.diagram, arc.to)}`);
      if (mapped === undefined) throw new Error('投影弧缺少对应的预设弧。');
      return mapped;
    }),
    ports: generator.ports.map(port => targetPorts.get(canonical(preset.diagram, port))!),
  }));
}

/** Verified finite teaching presets. This API deliberately does not accept arbitrary diagrams.
 * Their arcs are nevertheless traced from the project's actual oriented port diagram.
 * Meridian loops are chosen so a positive crossing reads out = over · in · over⁻¹.
 */
export function getWirtingerPreset(id: WirtingerPresetId): WirtingerPreset {
  if (id !== 'trefoil' && id !== 'unknot') throw new Error('Wirtinger 实验目前只支持已核对的平凡结与正三叶结预设。');
  const braid: Braid = id === 'trefoil' ? { strands: 2, word: [1, 1, 1] } : { strands: 1, word: [] };
  const diagram = diagramFromBraid(braid);
  assertPlanarDiagram(diagram);
  const convention = '经线环路取向约定：正交叉的下穿出弧 = 上穿弧 · 下穿入弧 · 上穿弧⁻¹。生成元是外部空间中绕弧的经线环路，彩色结弧是其标签。';
  const scope = '仅核对平凡结与正三叶结的有限预设；从真实端口图追踪弧，不声称支持任意输入的基本群算法。';
  if (id === 'unknot') return { id, title: '平凡结', braid, diagram,
    generators: [{ id: 'x', arcIndices: [], ports: [], startCrossing: null, endCrossing: null }],
    relations: [], abelianizationMatrix: [[0n]], homology: { freeRank: 1, torsion: [] },
    presentationLatex: '\\langle x\\mid\\ \\rangle', reducedPresentationLatex: '\\mathbb Z', convention, scope };

  const arcByFrom = new Map(diagram.arcs.map((arc, index) => [arc.from, index]));
  const names = ['x', 'z', 'y'];
  const generators: WirtingerGenerator[] = diagram.crossings.map((crossing, startCrossing) => {
    const underBase = 1 - crossing.over;
    const underOut = crossing.incoming[underBase] ? underBase + 2 : underBase;
    let port = 4 * startCrossing + underOut;
    const arcIndices: number[] = [], ports = [port];
    let endCrossing = -1;
    for (let visited = 0; visited <= diagram.arcs.length; visited++) {
      const index = arcByFrom.get(port);
      if (index === undefined || arcIndices.includes(index)) throw new Error('预设的 Wirtinger 弧追踪没有到达下一下穿点。');
      arcIndices.push(index);
      const next = diagram.arcs[index].to;
      ports.push(next);
      const nextCrossing = Math.floor(next / 4), local = next % 4;
      if (local % 2 !== diagram.crossings[nextCrossing].over) { endCrossing = nextCrossing; break; }
      port = 4 * nextCrossing + (local + 2) % 4;
      ports.push(port);
    }
    if (endCrossing < 0) throw new Error('预设的 Wirtinger 弧没有终点。');
    return { id: names[startCrossing], arcIndices, ports, startCrossing, endCrossing };
  }).sort((left, right) => left.id.localeCompare(right.id));
  const nameAtPort = new Map(generators.flatMap(generator => generator.ports.map(port => [port, generator.id] as const)));
  const relations = diagram.crossings.map((crossing, index): WirtingerRelation => {
    const underBase = 1 - crossing.over;
    const underInPort = crossing.incoming[underBase] ? underBase : underBase + 2;
    const underOutPort = (underInPort + 2) % 4;
    const over = nameAtPort.get(4 * index + crossing.over)!;
    const underIn = nameAtPort.get(4 * index + underInPort)!;
    const underOut = nameAtPort.get(4 * index + underOutPort)!;
    const exponent = crossingSign(crossing);
    const conjugate = exponent === 1 ? `${over}${underIn}${over}^{-1}` : `${over}^{-1}${underIn}${over}`;
    return { crossing: index, over, underIn, underOut, exponent, latex: `${underOut}=${conjugate}`,
      abelianizedLatex: `[${underOut}]=[${underIn}]` };
  });
  const abelianizationMatrix = generators.map(generator => relations.map(relation =>
    (relation.underOut === generator.id ? 1n : 0n) - (relation.underIn === generator.id ? 1n : 0n)));
  const reduced = smithNormalForm(abelianizationMatrix);
  return { id, title: '正三叶结', braid, diagram, generators, relations, abelianizationMatrix,
    homology: { freeRank: reduced.freeRank, torsion: reduced.torsion },
    presentationLatex: `\\langle x,y,z\\mid ${relations.map(relation => relation.latex).join(',\\ ')}\\rangle`,
    reducedPresentationLatex: '\\langle x,y\\mid xyx=yxy\\rangle', convention, scope };
}
