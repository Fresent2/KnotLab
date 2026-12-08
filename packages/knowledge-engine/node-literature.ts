import teaching from '../../data/knowledge/teaching.json';
import relations from '../../data/knowledge/relations.json';
import type { SourceReference } from './sources';

type Cited = { references?: SourceReference[] };
const entries: Record<string, Cited & { steps: (Cited & { title: string })[] }> = teaching;
const edges: (Cited & { from: string; to: string })[] = relations;

export function nodeLiterature(id: string) {
  const entry = entries[id];
  return [...(entry?.references ?? []), ...(entry?.steps ?? []).flatMap(step => step.references ?? []),
    ...edges.filter(edge => edge.from === id || edge.to === id).flatMap(edge => edge.references ?? [])];
}
