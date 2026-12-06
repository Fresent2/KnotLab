import data from '../../data/knowledge/theorems.json';
import type { SourceReference } from './sources';
export type ProofStatus = 'A' | 'B' | 'C' | 'D' | 'E';
export interface ProofStep {
  id: string; title: string; text: string; formula?: string; lean?: string[]; basis?: string;
  basisRole?: 'application';
}
export interface FormalProofReference {
  name: string; kind: string; module: string; file: string; line: number; endLine: number;
  type: string; imports: string[]; axioms: string[]; compiled: boolean; sourceHash: string;
}
export interface RegisteredTheorem {
  id: string; name: string; english: string; domain: string; statement: string; formula: string | null;
  hypotheses: string[]; goal: string; strategy: string; proofSteps: ProofStep[];
  motivation?: string; pitfalls?: string[]; figureIds?: string[]; unprovedDependencies?: string[];
  dependencies: string[]; definitionDependencies?: string[]; learningPrerequisites: string[]; leanNames: string[];
  leanCoverage: 'complete' | 'partial' | 'instance' | 'none'; naturalComplete: boolean;
  obligations: string[]; example: string; references: SourceReference[]; legacySources?: string[];
  nodeIds: string[]; lessonIds: string[]; entryKind: 'theorem' | 'instance';
  origin: string; status: ProofStatus; lean: FormalProofReference[]; leanDependencies: string[];
  occurrences: { kind: string; lessonId: string; sectionId?: string; location: string }[];
}
export const theoremRegistry = data;
export const registeredTheorems = data.records as RegisteredTheorem[];
export const proofStatusLabels: Record<ProofStatus,string> = data.statusLabels;
const byId = new Map(registeredTheorems.map(t => [t.id,t]));
const aliases = data.aliases as Record<string,string>;
export const theoremFor = (id: string) => byId.get(aliases[id] ?? id);
export const theoremHref = (id: string) => '#theorem/' + encodeURIComponent(id);
export const theoremsForLesson = (id: string) => registeredTheorems.filter(t => t.lessonIds.includes(id));
export const theoremForNode = (id: string) => registeredTheorems.find(t => t.nodeIds.includes(id));
export function readTheoremHref(hash: string): string | undefined {
  const match = /^#theorem\/([^/]+)$/.exec(hash);
  if (!match) return;
  try { const id = decodeURIComponent(match[1]); return theoremFor(id)?.id; }
  catch { return; }
}
