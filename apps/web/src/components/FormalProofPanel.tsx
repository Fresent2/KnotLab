import { auditFor } from '../../../../packages/knowledge-engine/knowledge';
import { LeanSource } from './LeanSource';
import { ReadingText } from './ReadingText';
export function FormalProofPanel({ names, scope, title = 'Lean 数学依据' }: { names: string[]; scope: string; title?: string }) {
  return <details className="lecture-lean experiment-lean"><summary>{title} · 展开代码与证明范围</summary><p><ReadingText>{scope}</ReadingText></p>
    {names.map(name => {
      const declaration = auditFor(name);
      return <section className="lecture-declaration" key={name} aria-label={name}>
        <p><strong>{declaration ? declaration.theorem ? '已编译并审计的定理' : '已编译并审计的构造' : '尚无审计记录'}</strong></p>
        <code>{name}</code><LeanSource name={name} />
      </section>;
    })}
  </details>;
}
