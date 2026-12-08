import index from '../../data/knowledge/sources.json';

/** A bibliographic work is counted once, even when several mirrors or chapters are used. */
export interface LiteratureSource {
  id: string;
  authors: string[];
  title: string;
  year: number | string | null;
  url: string;
  doi?: string;
  publication?: string;
  readStatus: 'read' | 'metadata-only';
  locators: string[];
  supports: string[];
  lessonIds: string[];
  nodeIds: string[];
  licenseNote: string;
  readNote: string;
}

export interface SourceReference { sourceId: string; locator: string; supports: string }
export interface EvidenceScope { kind: 'literature' | 'mixed' | 'formal'; scope: string }
export interface WorkedExample {
  title: string;
  input?: string;
  presetId?: string;
  steps: { title: string; text: string; formula?: string; basis?: string; references?: SourceReference[] }[];
  conclusion: string;
  figure?: { caption: string; panels: string[][] };
}
export interface CourseExercise { question: string; hint: string; answer: string }

// The strict source schema is checked by data:validate before every production build.
export const sources = index as LiteratureSource[];
const byId = new Map(sources.map(source => [source.id, source]));
export const sourceFor = (id: string) => byId.get(id);
export const evidenceLabel = (scope?: EvidenceScope) => scope?.kind === 'literature' ? '文献依据'
  : scope?.kind === 'mixed' ? '文献与局部形式化' : scope?.kind === 'formal' ? '已审计声明依据' : '数学依据';

export function uniqueReferences(references: SourceReference[]): SourceReference[] {
  return [...new Map(references.map(reference => [reference.sourceId + '\n' + reference.locator, reference])).values()];
}

export interface CitationUse extends SourceReference { url?: string; readScope?: string }
export interface BibliographyEntry { number: number; source: LiteratureSource; uses: CitationUse[] }

/** Number each work once, retaining distinct passages and reasons for citation. */
export function buildBibliography(references: readonly CitationUse[]): Map<string, BibliographyEntry> {
  const entries = new Map<string, BibliographyEntry>();
  for (const ref of references) {
    const source = sourceFor(ref.sourceId);
    if (!source) throw new Error('未登记的文献 ' + ref.sourceId);
    let entry = entries.get(source.id);
    if (!entry) {
      entry = { number: entries.size + 1, source, uses: [] };
      entries.set(source.id, entry);
    }
    if (!entry.uses.some(use => use.locator === ref.locator && use.supports === ref.supports &&
      use.url === ref.url && use.readScope === ref.readScope)) entry.uses.push(ref);
  }
  return entries;
}
