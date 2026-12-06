import { Fragment } from 'react';
import { MathText } from './MathText';
import { readingTokens } from '../../../../packages/knowledge-engine/reading-math';

/** Author-delimited mathematics shares one safe renderer throughout the reader. */
export function ReadingText({ children }: { children: string }) {
  return <>{readingTokens(children).map((part, index) => <Fragment key={index}>
    {part.kind === 'math' ? <MathText block={part.block}>{part.value}</MathText>
      : part.kind === 'code' ? <code>{part.value}</code> : part.value}
  </Fragment>)}</>;
}
