import { ExternalLink } from 'lucide-react';
import { sourceFor, uniqueReferences, type SourceReference } from '../../../../packages/knowledge-engine/sources';
import { ReadingText } from './ReadingText';

export function SourceReferences({ references, compact = false }: { references?: SourceReference[]; compact?: boolean }) {
  if (!references?.length) return null;
  return <div className={'source-references' + (compact ? ' compact' : '')} aria-label="本段文献依据">
    {uniqueReferences(references).map(reference => {
      const source = sourceFor(reference.sourceId);
      if (!source) return null; // Exports reject unknown IDs before publication.
      return <details className="source-reference" key={reference.sourceId + reference.locator}>
        <summary><span className="source-marker">来源</span> {source.title}<small>{reference.locator}</small></summary>
        <div className="source-reference-body">
          <p><ReadingText>{reference.supports}</ReadingText></p>
          <p className="muted">{source.authors.join(' · ')} · {source.year ?? '年份未标'}</p>
          <a href={source.url} target="_blank" rel="noreferrer">打开原文 · {reference.locator} <ExternalLink size={13} /></a>
          <small>{source.readStatus === 'read' ? '已核读所列段落' : '仅题录 · 延伸阅读'}。<ReadingText>{source.readNote}</ReadingText></small>
        </div>
      </details>;
    })}
  </div>;
}
