import data from '../../data/knowledge/experiment-links.json';

export const experimentNavigation = data;
const links = new Map(data.groups.flatMap(group => group.nodeIds.map(id => [id, group.links] as const)));

/** An experiment is a navigable activity, not a new knowledge or proof edge. */
export function experimentsForNode(id: string) {
  return links.get(id) ?? [];
}
