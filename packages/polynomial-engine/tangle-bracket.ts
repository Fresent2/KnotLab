import { checkCertificate, type R2Certificate } from '../certificate-engine/r2';
import { BoundaryMatching, closureCircles, closeSpectatorStrands, stackMatchings } from '../diagram-engine/tangle';
import { parseBraid, type Braid } from '../knot-model/braid';
import { Laurent, type LaurentJSON } from '../math-core/laurent';
import { delta } from './bracket';

interface BoundaryTerm { boundary: BoundaryMatching; coefficient: Laurent }

/** Fold a valid braid word, combining equal boundary matchings after every layer. */
function boundaryExpansion(strands: number, word: readonly number[]): BoundaryTerm[] {
  const through = BoundaryMatching.identity(strands);
  const zero = new Laurent();
  let terms: BoundaryTerm[] = [{ boundary: through, coefficient: Laurent.monomial(0) }];
  const turns = Array.from({ length: strands - 1 }, (_, index) => BoundaryMatching.turnback(strands, index));
  for (const generator of word) {
    const next = new Map<string, BoundaryTerm>();
    const sign = Math.sign(generator);
    const turnback = turns[Math.abs(generator) - 1];
    for (const { boundary, coefficient } of terms) {
      const turn = stackMatchings(boundary, turnback);
      const contributions = [
        { boundary, coefficient: coefficient.shift(sign) },
        { boundary: turn.boundary, coefficient: coefficient.shift(-sign).multiply(delta.pow(turn.circles)) },
      ];
      for (const contribution of contributions) {
        const key = contribution.boundary.partners.join(',');
        const previous = next.get(key);
        if (previous) previous.coefficient = previous.coefficient.add(contribution.coefficient);
        else next.set(key, contribution);
      }
    }
    terms = [...next.values()].filter(({ coefficient }) => !coefficient.equals(zero));
  }
  return terms;
}

function closeExpansion(terms: readonly BoundaryTerm[], outside: BoundaryMatching): Laurent {
  return terms.reduce((total, { boundary, coefficient }) =>
    total.add(coefficient.multiply(delta.pow(closureCircles(boundary, outside) - 1))), new Laurent());
}

export function braidBracketByMatching(input: Braid): LaurentJSON {
  const { strands, word } = parseBraid(input);
  return closeExpansion(boundaryExpansion(strands, word), BoundaryMatching.identity(strands)).toJSON();
}

export interface RIIClosureEvaluation {
  /** Values of the independently assembled exterior on the two local basis pairings. */
  through: LaurentJSON;
  turn: LaurentJSON;
  inversePair: LaurentJSON;
}

/** Obtain the actual four-end exterior by moving the annular seam to the checked window. */
export function evaluateRIIClosure(input: R2Certificate): RIIClosureEvaluation {
  const verified = checkCertificate(input);
  if (!verified.accepted) throw new Error(verified.reason);
  const { before, after, move } = verified.certificate;
  const short = move.kind === 'r2.insert' ? before : after;
  const rotated = [...short.word.slice(move.offset), ...short.word.slice(0, move.offset)];
  const left = move.boundary.inner - 1;
  const exterior = boundaryExpansion(short.strands, rotated).map(({ boundary, coefficient }) => {
    const term = closeSpectatorStrands(boundary, left);
    return { boundary: term.boundary, coefficient: coefficient.multiply(delta.pow(term.circles)) };
  });
  const local = boundaryExpansion(2, [Math.sign(move.generator), -Math.sign(move.generator)]);
  const inversePair = local.reduce((sum, { boundary, coefficient }) =>
    sum.add(coefficient.multiply(closeExpansion(exterior, boundary))), new Laurent());
  return {
    through: closeExpansion(exterior, BoundaryMatching.identity(2)).toJSON(),
    turn: closeExpansion(exterior, BoundaryMatching.turnback(2, 0)).toJSON(),
    inversePair: inversePair.toJSON(),
  };
}
