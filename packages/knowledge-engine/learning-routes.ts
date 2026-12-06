import routes from '../../data/knowledge/learning-paths.json';

const prerequisites: Record<string, readonly string[]> = routes.lessonPrerequisites;
const orderedLessons = routes.stages.flatMap(stage => stage.lessons);

/** The actual transitive prerequisite closure, in the documented course order.
 * Curated learning prerequisites are not claimed to be Lean proof dependencies.
 */
export function prerequisiteRoute(targets: readonly string[]): string[] {
  const result = new Set<string>();
  const visiting = new Set<string>();
  function visit(id: string) {
    if (!Object.hasOwn(prerequisites, id)) throw new Error(`未知课程：${id}`);
    if (visiting.has(id)) throw new Error(`课程先修存在循环：${id}`);
    if (result.has(id)) return;
    visiting.add(id);
    for (const dep of prerequisites[id]) visit(dep);
    visiting.delete(id);
    result.add(id);
  }
  for (const target of targets) visit(target);
  return orderedLessons.filter(id => result.has(id));
}
