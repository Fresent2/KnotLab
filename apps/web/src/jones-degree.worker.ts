import { countCircles, diagramFromBraid } from '../../../packages/diagram-engine/diagram';
import { crossingSign } from '../../../packages/knot-model/diagram';
import { normalizedStateDegrees } from '../../../packages/knowledge-engine/jones-state-degrees';

function getExamples() {
  const trefoil = diagramFromBraid({ strands: 2, word: [1, 1, 1] });
  const states = [(['A', 'A', 'A'] as const), (['A', 'B', 'A'] as const)].map(choices =>
    ({ name: choices.join(''), ...normalizedStateDegrees(trefoil, choices) }));
  const oriented = [{ name: '三叶', diagram: trefoil }, { name: 'Hopf 链', diagram: diagramFromBraid({ strands: 2, word: [1, 1] }) }].map(({ name, diagram }) => {
    const choices = diagram.crossings.map(x => crossingSign(x) > 0 ? 'A' as const : 'B' as const);
    return { name, components: countCircles(diagram), ...normalizedStateDegrees(diagram, choices) };
  });
  return { states, oriented };
}
export type DegreeExamples = ReturnType<typeof getExamples>;
self.onmessage = () => self.postMessage(getExamples());
