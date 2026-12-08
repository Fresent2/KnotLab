import { createContext, useContext, useId, useMemo, useState, type ReactNode } from 'react';
import { buildBibliography, type BibliographyEntry, type CitationUse } from '../../../../packages/knowledge-engine/sources';
import { ReadingText } from './ReadingText';
import './bibliography.css';

type Context = { prefix: string; entries: Map<string, BibliographyEntry>; marker: HTMLButtonElement | null; setMarker: (button: HTMLButtonElement) => void };
const DocumentCitations = createContext<Context | null>(null);

export function CitationDocument({ references, children }: { references: CitationUse[]; children: ReactNode }) {
  const prefix = useId();
  const entries = useMemo(() => buildBibliography(references), [references]);
  const [marker, setMarker] = useState<HTMLButtonElement | null>(null);
  return <DocumentCitations.Provider value={{ prefix, entries, marker, setMarker }}>{children}</DocumentCitations.Provider>;
}

export function useDocumentCitations() { return useContext(DocumentCitations) !== null; }

/** In-page controls leave the document's hash route and browser history intact. */
export function Cites({ references }: { references?: readonly Pick<CitationUse, 'sourceId'>[] }) {
  const doc = useContext(DocumentCitations);
  if (!doc || !references?.length) return null;
  return <sup className="citation-marks">{[...new Set(references.map(r => r.sourceId))].map(id => {
    const entry = doc.entries.get(id);
    if (!entry) return null;
    const target = doc.prefix + '-' + id;
    return <button key={id} type="button" aria-controls={target} aria-label={'参考文献 ' + entry.number + '，' + entry.source.title}
      title={entry.source.title} onClick={e => {
        const detail = document.getElementById(target) as HTMLDetailsElement | null;
        if (!detail) return;
        doc.setMarker(e.currentTarget);
        detail.open = true;
        detail.querySelector('summary')?.focus({ preventScroll: true });
        detail.scrollIntoView({ block: 'start' });
      }}>[{entry.number}]</button>;
  })}</sup>;
}

export function Bibliography({ label = '参考文献', className = '', headingId, legacyUrls = [] }: { label?: string; className?: string; headingId?: string; legacyUrls?: readonly string[] }) {
  const doc = useContext(DocumentCitations);
  if (!doc) return null;
  const citedUrls = new Set([...doc.entries.values()].flatMap(({ source, uses }) =>
    [source.url, ...(source.doi ? ['https://doi.org/' + source.doi] : []), ...uses.map(use => use.url)]));
  const extraUrls = [...new Set(legacyUrls)].filter(url => !citedUrls.has(url));
  if (!doc.entries.size && !extraUrls.length) return null;
  return <section className={'reading-bibliography ' + className} aria-label={label}>
    <h3 id={headingId} tabIndex={-1} data-reader-heading>参考文献</h3>
    <ol>{[...doc.entries.values()].map(({ number, source, uses }) => <li key={source.id}>
      <details className="source-reference bibliography-entry" id={doc.prefix + '-' + source.id} data-source-id={source.id}>
        <summary><span className="bibliography-number">[{number}]</span><span>{source.authors.join(', ')}. <cite>{source.title}</cite>. {source.publication && source.publication + ', '}{source.year ?? '年代未详'}.</span></summary>
        <div className="bibliography-detail"><p><a href={source.url} target="_blank" rel="noreferrer">打开原文</a>
          {source.doi && <> · <a href={'https://doi.org/' + source.doi.replace(/^https?:\/\/doi\.org\//i, '')} target="_blank" rel="noreferrer">DOI {source.doi}</a></>}</p>
          <ul>{uses.map((use, i) => <li key={i}>{use.locator && <strong>{use.locator} </strong>}<ReadingText>{use.supports}</ReadingText>
            {use.readScope && <p><ReadingText>{use.readScope}</ReadingText></p>}{use.url && <a href={use.url} target="_blank" rel="noreferrer">核对这一出处</a>}</li>)}</ul>
          <small>{source.readStatus === 'read' ? '已核读所列段落' : '仅题录 · 延伸阅读'}。<ReadingText>{source.readNote}</ReadingText></small>
          {doc.marker?.isConnected && doc.marker.getAttribute('aria-controls') === doc.prefix + '-' + source.id &&
            <button className="text-button citation-return" type="button" onClick={() => {
              doc.marker?.focus({ preventScroll: true }); doc.marker?.scrollIntoView({ block: 'center' });
            }}>返回引用处</button>}
        </div>
      </details>
    </li>)}</ol>
    {extraUrls.length > 0 && <details className="bibliography-supplement"><summary>补充来源链接</summary>
      <ul>{extraUrls.map(url => <li key={url}><a href={url} target="_blank" rel="noreferrer">{url}</a></li>)}</ul>
    </details>}
  </section>;
}
