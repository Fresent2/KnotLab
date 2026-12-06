import { useId, useMemo, useState } from 'react';
import { ArrowRight, Network } from 'lucide-react';
import relations from '../../../../data/knowledge/relations.json';
import { curriculum } from '../../../../packages/knowledge-engine/curriculum';
import { auditFor, formalLinks, knowledgeFor, knowledgeHref, type KnowledgeNode, type KnowledgeSection } from '../../../../packages/knowledge-engine/knowledge';
import type { SourceReference } from '../../../../packages/knowledge-engine/sources';
import { SourceReferences } from './SourceReferences';
import { theoremForNode } from '../../../../packages/knowledge-engine/theorems';
import { LeanDependencyGraph } from './ProofTracePanels';
import { ReadingText } from './ReadingText';

type Relation = { from: string; to: string; type: string; description?: string; references?: SourceReference[]; formal?: boolean; provenance?: string; declaration?: string; targetDeclaration?: string; dependencyKinds?: string[] };
const labels: Record<string, string> = {
  prerequisite: '前置知识', 'concept-prerequisite': '前置知识', 'definition-of': '给出定义', 'used-in-proof': '用于证明',
  implies: '推出', generalizes: '推广', 'example-of': '具体例子', 'computed-by': '由此计算', 'applied-in': '应用于',
  'formal-dependency': 'Lean 形式依赖', construction: '构造联系', specialization: '特化', application: '应用联系', analogy: '类比',
};
function category(type: string) {
  if (['prerequisite', 'concept-prerequisite', 'definition-of'].includes(type)) return 'prerequisite';
  if (['used-in-proof', 'implies', 'formal-dependency'].includes(type)) return 'proof';
  return 'application';
}
function label(id: string) { return knowledgeFor(id)?.name ?? id; }
export function LocalKnowledgeGraph({ node, onOpen }: { node: KnowledgeNode; onOpen: (id: string, section?: KnowledgeSection) => void }) {
  const [filter, setFilter] = useState('all'), [chapter, setChapter] = useState('');
  const [expanded, setExpanded] = useState(false);
  const arrow = useId().replaceAll(':', '');
  const edges = useMemo(() => {
    const selected:Relation[] = (relations as Relation[]).filter(edge => edge.from === node.id || edge.to === node.id).map(edge=>({...edge,provenance:'人工教学整理：data/knowledge/relations.json，沿用原条目与文献说明。'}));
    for (const id of node.prerequisites) if (!selected.some(edge => edge.from === node.id && edge.to === id && category(edge.type) === 'prerequisite')) selected.unshift({ from: node.id, to: id, type: 'concept-prerequisite', description: '这项概念为当前条目的阅读准备必要的语言与条件。', provenance:'人工先修来源：data/knowledge/nodes.json 的 prerequisites；不是编译依赖。' });
    const actual = auditFor(node.lean);
    for (const dependency of formalLinks(node)) selected.push({ from: node.id, to: dependency.id, type: 'formal-dependency', formal: true, declaration:node.lean??undefined,targetDeclaration:dependency.lean??undefined,dependencyKinds:[...(actual?.typeDependencies.some(d=>d.name===dependency.lean)?['类型引用']:[]),...(actual?.valueDependencies.some(d=>d.name===dependency.lean)?['证明项引用']:[])],provenance:'自动提取来源：正式 Lean Audit.lean 的 type.getUsedConstants / value.getUsedConstants；以实际声明名匹配节点。',description: '这条概念边来自已审计声明间的实际直接引用；概念页的完整数学范围仍需分别核对。' });
    return selected;
  }, [node]);
  const allowed = new Set(curriculum.find(item => item.id === chapter)?.lessons.flatMap(lesson => [lesson.node, ...lesson.prerequisites ?? [], ...(lesson.workedExample?.steps.flatMap(step => step.basis ? [step.basis] : []) ?? [])]));
  const selected = edges.filter(edge => (filter === 'all' || category(edge.type) === filter) && (!chapter || allowed.has(edge.from) && allowed.has(edge.to)));
  const visible = expanded ? selected : selected.slice(0, 6);
  const uniqueNeighbors = [...new Set(visible.map(edge => edge.from === node.id ? edge.to : edge.from))];
  const rows = Math.ceil(uniqueNeighbors.length / 2), height = Math.max(180, 35 + rows * 85);
  return <section className="local-knowledge" aria-label="概念关系子图">
    <div className="local-knowledge-heading"><Network size={17} /><h3 data-reader-heading>理解它，需要哪些知识？</h3><span>{edges.length} 条局部关系</span></div>
    <div className="relation-filters" aria-label="知识关系类型">{[['all', '全部关系'], ['prerequisite', '概念前置'], ['proof', '证明依赖'], ['application', '后续应用']].map(([value, name]) => <button key={value} aria-pressed={filter === value} onClick={() => { setFilter(value); setExpanded(false); }}>{name}</button>)}</div>
    <label className="graph-chapter-filter">按课程查看 <select aria-label="关系图课程筛选" value={chapter} onChange={event => { setChapter(event.target.value); setExpanded(false); }}><option value="">全部课程</option>{curriculum.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
    {visible.length ? <>
      <details className="local-graph-disclosure"><summary>展开当前条目的局部关系图</summary><div className="local-graph-canvas"><svg viewBox={`0 0 740 ${height}`} role="group" aria-label="可点击的知识关系图">
        <defs><marker id={arrow} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="var(--border-strong)" /></marker></defs>
        {uniqueNeighbors.map((id, i) => {
          const left = i % 2 === 0, x = left ? 5 : 525, y = 20 + Math.floor(i / 2) * 85;
          const relation = visible.find(edge => edge.from === id || edge.to === id)!;
          const incoming = relation.from === id;
          const a = left ? 215 : 525, b = left ? 265 : 475;
          const from = incoming ? [a, y + 26] : [b, height / 2];
          const to = incoming ? [b, height / 2] : [a, y + 26];
          const title = label(id), pieces = [title.slice(0, 14), title.slice(14, 28)].filter(Boolean);
          return <g key={id}>
            <path d={`M${from[0]} ${from[1]}C370 ${from[1]},370 ${to[1]},${to[0]} ${to[1]}`} fill="none" stroke={relation.formal ? 'var(--good)' : 'var(--border-strong)'} strokeDasharray={relation.formal ? '4 3' : undefined} markerEnd={`url(#${arrow})`} />
            <g role="button" tabIndex={0} aria-label={`打开知识条目：${title}`} onClick={() => onOpen(id)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onOpen(id); } }}>
              <rect x={x} y={y} width="210" height="56" rx="7" fill="var(--panel)" stroke="var(--border-strong)" />
              {pieces.map((part, row) => <text key={row} x={x + 105} y={y + (pieces.length === 1 ? 31 : 24) + row * 19} textAnchor="middle" fill="var(--ink)" fontSize="13">{part}</text>)}
              <text x={x + 105} y={y + 72} textAnchor="middle" fill="var(--muted)" fontSize="11">{labels[relation.type] ?? relation.type}</text>
            </g>
          </g>;
        })}
        <rect x="265" y={height / 2 - 34} width="210" height="68" rx="9" fill="var(--violet-wash)" stroke="var(--violet)" />
        <text x="370" y={height / 2 - 8} textAnchor="middle" fill="var(--violet)" fontSize="10">当前条目</text>
        <text x="370" y={height / 2 + 14} textAnchor="middle" fill="var(--ink)" fontSize="13">{node.name.slice(0, 15)}</text>
      </svg></div></details>
      <div className="local-relation-list">{visible.map((edge, i) => <article className="local-relation" key={`${edge.from}-${edge.to}-${edge.type}-${i}`}>
        <div className="local-graph-path"><div><small>{labels[edge.type] ?? edge.type}{edge.formal ? ' · 机器提取' : ' · 教学整理'}</small><button className={edge.from === node.id ? 'current-node' : ''} onClick={() => onOpen(edge.from)}>{label(edge.from)}</button></div><ArrowRight size={16} /><button className={edge.to === node.id ? 'current-node' : ''} onClick={() => onOpen(edge.to)}>{label(edge.to)}</button></div>
        {edge.description && <p><ReadingText>{edge.description}</ReadingText></p>}
        <p className="relation-provenance">{edge.provenance}</p>
        {edge.formal&&<p>{edge.dependencyKinds?.join('、')}：<a href={knowledgeHref(edge.declaration!)}>{edge.declaration}</a> → <a href={knowledgeHref(edge.targetDeclaration!)}>{edge.targetDeclaration}</a></p>}
        <SourceReferences references={edge.references} compact />
      </article>)}</div>
      {selected.length > 6 && <button className="text-button" onClick={() => setExpanded(value => !value)}>{expanded ? '收起更多关系' : `显示全部 ${selected.length} 条关系`}</button>}
    </> : <p className="muted">这个筛选下尚无局部关系；可以切回全部课程或全部关系。</p>}
    <p><a href="#invariants">查看 Alexander、Jones 与二元 Kauffman 的不变量脉络</a></p>
    <LeanDependencyGraph names={node.lean?[node.lean]:theoremForNode(node.id)?.leanNames??[]}/>
    <p className="relation-provenance">实线与文字关系由教学整理；Lean 形式依赖来自已审计声明，单独标注。阅读依赖不能替代数学证明。</p>
  </section>;
}
