# Independent source review of proof tracing and the Fox rejection experiment

## Scope and method

Read `ProofTracePanels.tsx`, `ProofReturnLink.tsx`, `FoxCoefficientExperiment.tsx`, their integration in `TheoremRegistryView.tsx` / `DrawingFoxCertificate.tsx`, the existing Fox hook and the actual bridge reply shape. This pass was **source review only**. It did not start a browser, rerun Lean, or claim new browser results. Human participants and human review sessions: **0**.

The assigned small accessibility fix was applied only to the new invariant page: its outer `main` is now `section aria-label="不变量脉络工作台"`. Class names and test ID are unchanged. App retains the single main landmark. No mathematical or computation changes were made.

## Findings reported to the owner

1. **A saved proof origin can survive an unrelated workbench visit.** `ProofReturnLink` hides itself outside theorem/knowledge/lean hashes but does not clear its stored origin. The source-level path is: theorem A → a definition (A becomes origin) → `#invariants` → a different theorem B → its definition. `rememberProofLink` preserves A because the previous record exists and the current hash is not A. This can show “return to the original proposition A” during a newly entered B reading sequence. Suggested resolution: end the active reading chain when leaving the supported proof/definition routes, or explicitly distinguish a new proof entry. This scenario was established by tracing the real source branches; it was not re-enacted in a browser during this pass.

2. **Contract-to-step navigation moves the view but not keyboard focus.** The “对应中文步骤” buttons call only `scrollIntoView`; their target `.proof-step` is a nonfocusable div. A keyboard or screen-reader user therefore stays focused on the button lower in the document after the visible page has moved to another step. Suggested resolution: focus the target step or its heading after assigning an appropriate `tabIndex=-1`, with `preventScroll` to preserve the chosen scroll position. Existing theorem section navigation already uses scroll followed by focus, so the same interaction can be used consistently.

3. **Review attribution should avoid implying a human review.** `StepTraceDependencies` says “由人工数学审阅整理”. The recorded human review count is zero. “由作者/代理逐项整理” or explicit “代理审阅” preserves the distinction from automatically extracted Lean syntax edges without implying a human participant. This is a wording/scope issue, not a receipt-binding defect.

These components were not edited by this reviewer, to preserve ownership and avoid simultaneous changes. Resolution status should be recorded by the owner or a subsequent read-only confirmation.

## Authorized follow-up fixes

The owner subsequently assigned `ProofReturnLink.tsx` and `ProofTracePanels.tsx` to this reviewer for the three fixes. They are now implemented: reading-chain storage is cleared outside theorem/knowledge/lean routes; a microtask after each React commit also observes App's parent-effect `history.pushState`, which emits no hashchange, without replacing the global history API. Origin updates compare stored values to avoid a repeated-render loop. Real lemma chains retain their original proposition. Contract-to-step buttons now scroll to the step and programmatically focus its heading with `tabIndex=-1`. The attribution explicitly says author/agent preparation, separates the manually arranged teaching relationships from automatic Lean dependencies, and records zero human trial participants.

While designing the late-response regression, a further edge case was found in the experiment: pending coefficient A → B → A could resurrect the old pending verdict after its request was aborted. This was missed by the first review. The root owner fixed it with a shared coefficient-change handler that synchronously aborts, clears the request reference and clears the verdict before applying the new text. The reviewer read and confirmed that handler; ownership of `FoxCoefficientExperiment.tsx` remained with the root.

`tests/e2e/proof-trace-lifecycle.spec.ts` adds three targeted scenarios: preserved genuine lemma chain plus reset across the actual App pushState workbench path, keyboard focus after a contract-step action, and actual Lean rejection held until after A → B → A. The last test delays parsing delivery and suppresses only that held request's transport cancellation; every submitted claim is still checked by the real server, and accepted/rejected JSON is never fabricated. It attaches the exact server replies and checker binary hash. These new browser tests were prepared for the owner's production run; this follow-up did not start another browser or service. TypeScript checking passed with exit 0.

## State and scope checks without a substantive defect

The altered Fox claim is a fresh JSON copy of the current immutable claim. Exactly one stored matrix coefficient is replaced; relation words, prefix ledger, determinant and original geometry remain unchanged. The input requires a distinct, canonical nonzero integer so that the intended example can reach the mathematical checker rather than being rejected only as malformed transport data.

The displayed experiment verdict is synchronously bound to both the claim object and coefficient string. Changes invalidate the display before effect cleanup. Requests additionally use an AbortController, current-controller identity and a ref holding the live claim/coefficient. A late reply after change, cancellation or unmount therefore fails the live check. Repeated submissions use a new controller and a new pending verdict.

Submission requires an actual accepted original receipt. A transport rejection is explicitly distinguished from `stage: lean`; unexpected acceptance is shown as a failure requiring investigation, not as successful rejection. Unavailability and cancellation are separate states. Current status uses a live status region, invalid coefficient messages use an alert, and coefficient controls have real labels. The exported observation is described as an observation of the current experiment, not a reusable trusted proof.

The actual Fox bridge's rejected reply shape contains stage/reason and no claim key; the component associates that response with its live HTTP request. The independent original-claim hook additionally checks theorem and input key before showing accepted. This review found no cross-input or late-response acceptance path in the new experiment.

The proof panels distinguish author/agent semantic mapping from actual Lean type/proof-term constant dependencies, and separate these direct syntax references from the transitive axiom audit. Definitions, theorem gaps and Lean declarations use actual project link helpers. Actual types and declaration bodies are loaded from the corresponding compiled/exported entries. No general topology claim was inferred from a coefficient-level accepted receipt in these components.
