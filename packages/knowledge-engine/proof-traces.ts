import traces from '../../data/knowledge/iteration-09/proof-traces.json';
import { auditFor, knowledgeHref, knowledgeLabel } from './knowledge';
import { theoremFor, theoremHref } from './theorems';

export interface TraceReference { id: string; reason: string }
export interface ProofContract {
  name: string; objects: string; hypotheses: string; conclusion: string;
  stepIds: string[]; coverage: string;
}
export interface ProofTrace {
  theoremId: string; route: string; summary: string; definitions: TraceReference[];
  contracts: ProofContract[]; stepDependencies: Record<string, TraceReference[]>;
  gaps: { id: string; statement: string; status: string }[];
  softwareLimits?: string; demoHref: string; demoLabel: string;
}
export const proofTraces = traces.records as unknown as ProofTrace[];
export const proofTraceFor = (id: string) => proofTraces.find(item => item.theoremId === id);
export function traceHref(id: string): string {
  return theoremFor(id) ? theoremHref(id) : knowledgeHref(id);
}
export function traceLabel(id: string): string {
  return theoremFor(id)?.name ?? (auditFor(id) ? id : knowledgeLabel(id));
}
