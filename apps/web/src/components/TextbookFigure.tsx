import catalogue from '../../../../data/knowledge/textbook-figures.json';
import sources from '../../../../data/knowledge/sources.json';
import { useState } from 'react';
import { Cites, useDocumentCitations } from './Bibliography';
import { ReadingText } from './ReadingText';
import { ReadingDetails } from './ReadingDetails';
import './textbook-figures.css';

export const textbookFigures = catalogue.figures;
export function figureReferences(ids: readonly string[]) {
  return textbookFigures.filter(figure => ids.includes(figure.id)).flatMap(figure =>
    figure.source.referenceIds.map(sourceId => ({ sourceId, locator: '', supports: '图 ' + figure.number + '《' + figure.title + '》的数学背景。' })));
}
export function TextbookFigure({ id }: { id: string }) {
  const [enlarged, setEnlarged] = useState(false);
  const inDocument = useDocumentCitations();
  const figure = textbookFigures.find(item => item.id === id);
  if (!figure) return null;
  return <figure className={`textbook-figure${enlarged ? ' is-enlarged' : ''}`} data-figure-id={figure.id} aria-label={`图 ${figure.number}：${figure.title}`}>
    <div className="textbook-figure-actions"><button type="button" aria-pressed={enlarged} onClick={() => setEnlarged(value => !value)}>{enlarged ? '适合页面' : '放大图形'}</button>{enlarged && <span>在图内左右滚动查看细节</span>}</div>
    <div className="textbook-figure-paper"><img src={`${import.meta.env.BASE_URL}${figure.path}`} width={figure.width} height={figure.height}
      loading="lazy" decoding="async" alt={figure.caption} /></div>
    <figcaption><strong>图 {figure.number} · {figure.title}</strong><p><ReadingText>{figure.caption}</ReadingText></p></figcaption>
    <ReadingDetails disclosureKey={`figure-source:${figure.id}`} className="textbook-figure-source"><summary>{figure.computed ? '由实际数学对象生成' : '数学构造示意'} · 原创图与约定</summary>
      <p><ReadingText>{figure.convention}</ReadingText></p><p>{figure.source.note}</p>
      {figure.source.referenceIds.length > 0 && <p>数学背景 {inDocument ? <Cites references={figure.source.referenceIds.map(sourceId => ({ sourceId }))}/> : figure.source.referenceIds.map((sourceId, index) => {
        const source = sources.find(item => item.id === sourceId);
        return source && <span key={sourceId}>{index > 0 ? '；' : ''}<a href={source.url} target="_blank" rel="noreferrer">{source.authors.join('、')} · {source.title}</a></span>;
      })}</p>}
      <a href={`${import.meta.env.BASE_URL}${figure.path}`} download={`${figure.id}.svg`}>下载原创 SVG</a>
    </ReadingDetails>
  </figure>;
}
