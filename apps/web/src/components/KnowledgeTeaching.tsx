import { useEffect, useRef } from 'react';
import content from '../../../../data/knowledge/teaching.json';
import { knowledgeLabel, type KnowledgeNode, type KnowledgeSection } from '../../../../packages/knowledge-engine/knowledge';
import { KnowledgeFigure, type Figure } from './KnowledgeFigures';
import { MathText } from './MathText';
import type { SourceReference } from '../../../../packages/knowledge-engine/sources';
import { Cites } from './Bibliography';
import { ReadingText } from './ReadingText';

const texts: Record<string, {
  figure: Figure;
  steps: { title: string; text: string; formula?: string; basis?: string; references?: SourceReference[] }[];
  uses: { summary: string; example: string; entry: string };
  references?: SourceReference[];
  proofScope?: string;
}> = content;

export default function KnowledgeTeaching({ node, focus, onOpen, navigationVersion, restorePosition }: {
  node: KnowledgeNode; focus?: KnowledgeSection; onOpen: (id: string, section?: KnowledgeSection) => void;
  navigationVersion: number; restorePosition: boolean;
}) {
  const teaching = texts[node.id];
  const proof = useRef<HTMLElement>(null);
  const uses = useRef<HTMLElement>(null);
  const theorem = ['theorem', 'proposition', 'lemma'].includes(node.kind);
  useEffect(() => {
    if (restorePosition) return;
    const target = focus === 'proof' ? proof.current : focus === 'uses' ? uses.current : null;
    target?.scrollIntoView({ block: 'start' });
  }, [focus, node.id, navigationVersion, restorePosition]);
  return <>
    <section className="teaching-section" aria-label="图示与直观">
      <h3 data-reader-heading>图示与直观</h3>
      <KnowledgeFigure node={node.id} figure={teaching.figure} />
      <p><ReadingText>{node.intuition}</ReadingText> <Cites references={teaching.references}/></p>
    </section>
    <section className="teaching-section" ref={proof} aria-label={theorem ? '详细证明' : '定义与推导'}>
      <h3 data-reader-heading>{theorem ? '详细证明' : node.kind === 'algorithm' ? '算法与推导' : '定义与构造'}</h3>
      {teaching.proofScope && <p className="proof-scope"><ReadingText>{teaching.proofScope}</ReadingText></p>}
      {theorem && !node.lean && <p className="muted">文献依据与中文论证；此条目尚未由项目 Lean 完整形式化。</p>}
      <ol className="teaching-steps">
        {teaching.steps.map(step => <li key={step.title}>
          <h5>{step.title}</h5><p><ReadingText>{step.text}</ReadingText> <Cites references={step.references}/></p>
          {step.formula && <MathText block>{step.formula}</MathText>}
          {step.basis && <button type="button" className="text-button" onClick={() => onOpen(step.basis!, 'proof')}>
            查依据 · {knowledgeLabel(step.basis)}
          </button>}
        </li>)}
      </ol>
    </section>
    <section className="teaching-section" ref={uses} aria-label="具体用途">
      <h3 data-reader-heading>具体用途</h3>
      <p><ReadingText>{teaching.uses.summary}</ReadingText></p>
      <p><ReadingText>{teaching.uses.example}</ReadingText></p>
      <button type="button" onClick={() => onOpen(teaching.uses.entry)}>继续看 · {knowledgeLabel(teaching.uses.entry)}</button>
    </section>
  </>;
}
