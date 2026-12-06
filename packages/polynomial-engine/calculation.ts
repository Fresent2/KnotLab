import type { R2Certificate } from '../certificate-engine/r2';
import { parseBraid, type Braid } from '../knot-model/braid';
import type { Diagram } from '../knot-model/diagram';
import type { LaurentJSON } from '../math-core/laurent';
import { alexanderOfBraid, type AlexanderResult } from './alexander';
import { bracketAndJones, type BracketResult } from './bracket';
import { braidBracketByMatching, evaluateRIIClosure, type RIIClosureEvaluation } from './tangle-bracket';

export interface Calculation {
  bracket: BracketResult;
  alexander: AlexanderResult;
  matchingBracket?: LaurentJSON;
  windowClosure?: RIIClosureEvaluation;
}

export interface CalculationInput {
  braid: Braid;
  diagram?: Diagram;
  compareMatching: boolean;
  certificate?: R2Certificate;
}

export type CalculationReply = { result: Calculation } | { alexander: AlexanderResult; error?: string } | { error: string };

/**
 * A bounded, worker-local evaluator. Alexander depends on the complete braid,
 * not its projection: retain only the last braid's exact result. The port graph
 * and its state sum are always evaluated from the current request. Replies are
 * structured-cloned by the worker, so the UI cannot mutate the retained value.
 */
export function createCalculationEngine() {
  let cached: { braidKey: string; alexander: AlexanderResult; matchingBracket?: LaurentJSON } | undefined;
  const counts = { alexanderComputations: 0, alexanderCacheHits: 0, bracketComputations: 0, matchingComputations: 0 };

  return {
    /** Exposed for repeatable performance verification; these counters are not mathematical evidence. */
    statistics: () => ({ ...counts }),
    calculate(input: CalculationInput): CalculationReply {
      let alexander: AlexanderResult | undefined;
      try {
        const braid = parseBraid(input.braid);
        const braidKey = JSON.stringify([braid.strands, braid.word]);
        if (cached?.braidKey === braidKey) {
          alexander = cached.alexander;
          counts.alexanderCacheHits++;
        } else {
          alexander = alexanderOfBraid(braid);
          counts.alexanderComputations++;
          cached = { braidKey, alexander };
        }
        if (!input.diagram) return { alexander };

        const bracket = bracketAndJones(input.diagram);
        counts.bracketComputations++;
        let matchingBracket: LaurentJSON | undefined;
        if (input.compareMatching) {
          if (!cached.matchingBracket) {
            cached.matchingBracket = braidBracketByMatching(braid);
            counts.matchingComputations++;
          }
          matchingBracket = cached.matchingBracket;
        }
        const windowClosure = input.certificate ? evaluateRIIClosure(input.certificate) : undefined;
        return { result: { bracket, alexander, matchingBracket, windowClosure } };
      } catch (error) {
        const message = error instanceof Error ? error.message : '计算失败。';
        return alexander ? { alexander, error: message } : { error: message };
      }
    },
  };
}
