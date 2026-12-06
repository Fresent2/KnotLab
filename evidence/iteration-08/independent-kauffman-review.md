# Independent review of the conditional Kauffman identities

Reviewed `formalization/KnotLab/Kauffman.lean` as source, without modifying it or running another Lean build. This is an independent mathematical scope review; the formal build receipt is maintained by the proof agent.

The ambient coefficient assumptions are a commutative ring and an explicit unit `a : Rˣ`. Integer writhe is an arbitrary `w : ℤ`. The positive curl identity has the raw coefficient equation `curled = a * base` as an explicit premise, and the correction cancels by `−(w+1)+1 = −w`. The negative curl premise uses `a⁻¹`, with cancellation `−(w−1)−1 = −w`. Both exponent signs are correct.

The three circle statements concern prescribed coefficients at writhe 0, 1 and −1. They do not construct or recognize a circle, a Reidemeister move, or an isotopy. `SumSkein` is only a predicate on five supplied ring elements; no assignment to arbitrary diagrams is assumed or produced by this predicate.

The extra-circle expression is `z⁻¹(a+a⁻¹)−1`. Its definition requires both `a` and `z` to be units. The minus-one sign is forced by `a+a⁻¹ = z(1+δ)`, and `circle_sum_skein` proves this exact coefficient identity. No division by a potentially nonunit is hidden.

No substantive mathematical discrepancy was found. The file explicitly excludes general polynomial existence/uniqueness, geometric curl identification, regular-isotopy invariance, and current-input Kauffman certificates. The UI must preserve those exclusions when linking these declarations. Human reviewer/participant count: **0**.
