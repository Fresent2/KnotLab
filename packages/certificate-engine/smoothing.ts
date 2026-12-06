import type { Braid } from '../knot-model/braid';
import type { Diagram } from '../knot-model/diagram';
import type { LaurentJSON } from '../math-core/laurent';

export const smoothingTheorem = 'KnotLab.SmoothingCheck.check_sound';

/** Exact inputs and claimed output for one complete bracket state of an XY port diagram. */
export interface SmoothingClaim {
  kind: 'bracket.state';
  version: 1;
  braid: Braid;
  diagram: Diagram;
  choices: readonly ('A' | 'B')[];
  circles: number;
  contribution: LaurentJSON;
}
