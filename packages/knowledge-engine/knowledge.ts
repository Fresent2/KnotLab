import nodes from '../../data/knowledge/nodes.json';
import labs from '../../data/experiments/labs.json';
import audit from '../../data/knowledge/lean-audit.json';
import entrySearch from '../../data/knowledge/entry-search.json';
import declarationIndex from '../../data/knowledge/declaration-index.json';
import { searchItems, type SearchField } from './search';

export const knowledge = nodes;
export const experiments = labs;
export type KnowledgeNode = typeof nodes[number];
export type Experiment = typeof labs[number];
export interface LeanDependency { name: string; module: string }
export interface AuditedDeclaration {
  name: string;
  module: string;
  theorem: boolean;
  type?: string;
  axioms: string[];
  typeDependencies: LeanDependency[];
  valueDependencies: LeanDependency[];
}

export const declarations: AuditedDeclaration[] = audit.declarations;
const auditedByName = new Map(declarations.map(declaration => [declaration.name, declaration]));
export const auditFor = (name: string | null) => name ? auditedByName.get(name) : undefined;
export const declarationLocations: Record<string, { module: string; line: number; end: number }> = declarationIndex;

export const kindLabels = {
  construction: '构造', definition: '定义', algorithm: '算法', theorem: '定理',
  proposition: '命题', lemma: '引理', example: '例题',
};

const moduleEntries: Record<string, string> = {
  'KnotLab.Braid': 'braid', 'KnotLab.Certificates': 'certificate-sound', 'KnotLab.TemperleyLieb': 'tl',
  'KnotLab.TwoStrand': 'r2-two-strand-bracket', 'KnotLab.Tangle': 'matching-closure',
  'KnotLab.Gluing': 'seam-component-count', 'KnotLab.GluingPaths': 'seam-boundary-partner',
  'KnotLab.GluingClosure': 'seam-bracket-weight', 'KnotLab.GluingIdentity': 'seam-planarity',
  'KnotLab.MatchingConnectivity': 'seam-boundary-partner', 'KnotLab.MatchingSurgery': 'seam-planarity',
  'KnotLab.GluingPlanarity': 'seam-planarity', 'KnotLab.GluingAssociativity': 'seam-associativity',
  'KnotLab.VerticalStack': 'seam-associativity', 'KnotLab.BraidGluing': 'braid-turnback-square',
  'KnotLab.VerticalUnit': 'matching-algebra', 'KnotLab.MatchingAlgebra': 'matching-algebra',
  'KnotLab.MatchingStates': 'annular-state-sum', 'KnotLab.StateWiring': 'annular-state-sum',
  'KnotLab.PortDiagram': 'port-annular-count', 'KnotLab.FiniteConnectivity': 'port-circle-count',
  'KnotLab.SmoothingWeight': 'smoothing-state-check', 'KnotLab.SmoothingCheck': 'smoothing-state-check',
  'KnotLab.AnnularBraid': 'r2-annular', 'KnotLab.AnnularStateSum': 'annular-state-sum',
  'KnotLab.BraidMatching': 'braid-layer-loops', 'KnotLab.BraidState': 'state-product-expansion',
  'KnotLab.R3Check': 'braid-r3',
};

const labels = entrySearch as Record<string, { aliases: string[]; use: string; example: string }>;
const nodeById = new Map(knowledge.map(node => [node.id, node]));
const nodeByDeclaration = new Map(knowledge.flatMap(node => node.lean ? [[node.lean, node] as const] : []));

export const knowledgeFor = (id: string) => nodeById.get(id);
export const knowledgeLabel = (id: string) => nodeById.get(id)?.name ?? id;
export const kindLabel = (kind: string) => kindLabels[kind as keyof typeof kindLabels] ?? kind;
const shortName = (name: string) => name.slice(name.lastIndexOf('.') + 1);

export function teachingNodeFor(name: string, module: string): KnowledgeNode | undefined {
  const direct = nodeByDeclaration.get(name);
  if (direct) return direct;
  if (module === 'KnotLab.LessonExamples') {
    const short = shortName(name);
    if (/Row|Cofactor|Alexander/.test(short)) return nodeById.get('alexander');
    if (/Normalization|Jones/.test(short)) return nodeById.get('jones');
    return nodeById.get(short === 'oppositePort' ? 'pd' : 'bracket');
  }
  if (name === 'KnotLab.TwoStrand.writhe') return nodeById.get('writhe');
  if (name === 'KnotLab.TwoStrand.normalization' || name === 'KnotLab.AnnularBraid.jones') return nodeById.get('jones');
  return nodeById.get(moduleEntries[module]);
}

export type KnowledgeLookup = { query: string; topic: string; kind: string; status: string; declarationsOnly: boolean };
export const initialLookup: KnowledgeLookup = { query: '', topic: '', kind: '', status: '', declarationsOnly: false };

type Entry = { id: string; title: string; topic: string; kind: string; audited: boolean; summary: string };
const curatedEntries: Entry[] = knowledge.map(node => ({
  id: node.id, title: node.name, topic: node.topic, kind: node.kind, audited: Boolean(auditFor(node.lean)), summary: node.statement,
}));
const leanEntries: Entry[] = declarations.map(declaration => {
  const node = teachingNodeFor(declaration.name, declaration.module);
  return {
    id: declaration.name, title: declaration.name, topic: node?.topic ?? '形式化',
    kind: declaration.theorem ? 'theorem' : 'definition', audited: true,
    summary: node ? '相关知识 · ' + node.name : declaration.module,
  };
});

function searchFields(entry: Entry): SearchField[] {
  const node = nodeById.get(entry.id);
  if (!node) return [
    { text: entry.id, weight: 50 },
    { text: shortName(entry.id), weight: 48 },
  ];
  const teaching = labels[node.id];
  const names = [node.id, node.name, node.english, node.lean ?? '', shortName(node.lean ?? '')];
  return [
    ...names.map(text => ({ text, weight: 50 })),
    ...teaching.aliases.map(text => ({ text, weight: 34 })),
    { text: node.formula ?? '', weight: 23 },
    ...[teaching.use, teaching.example, node.statement, node.intuition].map(text => ({ text, weight: 8 })),
  ];
}

export function lookupKnowledge(lookup: KnowledgeLookup) {
  const entries = lookup.declarationsOnly ? leanEntries : lookup.query.trim()
    ? [...curatedEntries, ...leanEntries.filter(entry => !nodeByDeclaration.has(entry.id))]
    : curatedEntries;
  return searchItems(entries.filter(entry =>
    (!lookup.topic || entry.topic === lookup.topic) && (!lookup.kind || entry.kind === lookup.kind) &&
    (!lookup.status || entry.audited === (lookup.status === 'audited'))), lookup.query, searchFields);
}

export type KnowledgeSection = 'proof' | 'uses' | 'source' | 'certificate';
const sections = new Set<string>(['proof', 'uses', 'source', 'certificate']);

export function knowledgeHref(id: string, section?: KnowledgeSection): string {
  return (auditFor(id) ? '#lean/' : '#knowledge/') + encodeURIComponent(id) + (section ? '/' + section : '');
}

export function readKnowledgeHref(hash: string) {
  const match = /^#(knowledge|lean)\/([^/]+)(?:\/([^/]+))?$/.exec(hash);
  if (!match) return;
  try {
    const id = decodeURIComponent(match[2]);
    if (!(match[1] === 'knowledge' ? nodeById.has(id) : auditFor(id))) return;
    const section = sections.has(match[3]) ? match[3] as KnowledgeSection : undefined;
    return { id, section };
  } catch {
    return;
  }
}

export function formalLinks(node: KnowledgeNode): KnowledgeNode[] {
  const proof = auditFor(node.lean);
  if (!proof) return [];
  const names = new Set([...proof.typeDependencies, ...proof.valueDependencies].map(dependency => dependency.name));
  return knowledge.filter(other => other.lean && names.has(other.lean));
}
