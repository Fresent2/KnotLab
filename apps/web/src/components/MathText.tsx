import katex from 'katex';
import type { LaurentJSON } from '../../../../packages/math-core/laurent';
import { Laurent } from '../../../../packages/math-core/laurent';
import './math-reading.css';

export function MathText({ children, block = false }: { children: string; block?: boolean }) {
  const html = katex.renderToString(children, { displayMode: block, throwOnError: false, trust: false, output: 'htmlAndMathml' });
  return <span className={block ? 'math math-block' : 'math math-inline'} data-math-source={children}
    data-math-mode={block ? 'display' : 'inline'} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Polynomial({ terms, variable = 'A', jones = false }: { terms: LaurentJSON; variable?: 'A' | 't'; jones?: boolean }) {
  const polynomial = Laurent.fromJSON(terms);
  return <MathText>{jones ? polynomial.toLatex('t', -1, 4) : polynomial.toLatex(variable)}</MathText>;
}
