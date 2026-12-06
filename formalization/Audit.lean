import KnotLab
import Main
import Lean.Elab.Command
import Lean.Util.CollectAxioms
import Lean.Util.Sorry

/-! # Export the elaborated declarations behind the first knowledge graph. -/

open Lean Elab Command

private def catalog : List Name :=
  [``KnotLab.Braid.Diagram, ``KnotLab.Braid.GeneratorValid, ``KnotLab.Braid.Diagram.valid,
   ``KnotLab.Braid.spliceInversePair, ``KnotLab.Braid.ReidemeisterStep, ``KnotLab.Braid.ReidemeisterStep.reverse,
   ``KnotLab.Certificate.Certificate, ``KnotLab.Certificate.checkInsert, ``KnotLab.Certificate.checkInsert_sound,
   ``KnotLab.Certificate.check, ``KnotLab.Certificate.check_sound,
   ``KnotLab.TL.Pairing, ``KnotLab.TL.unit, ``KnotLab.TL.stack, ``KnotLab.TL.crossing, ``KnotLab.TL.loopValue,
   ``KnotLab.TL.weight, ``KnotLab.TL.weight_inverse, ``KnotLab.TL.inverse_crossings, ``KnotLab.TL.r2_laurent,
   ``KnotLab.TL.stack_assoc, ``KnotLab.TL.stack_unit, ``KnotLab.TL.inverse_crossings_context,
   ``KnotLab.TwoStrand.delta, ``KnotLab.TwoStrand.generator, ``KnotLab.TwoStrand.evaluate,
   ``KnotLab.TwoStrand.close, ``KnotLab.TwoStrand.bracket, ``KnotLab.TwoStrand.writhe,
   ``KnotLab.TwoStrand.normalization, ``KnotLab.TwoStrand.jones,
   ``KnotLab.TwoStrand.evaluate_append, ``KnotLab.TwoStrand.generator_inverse,
   ``KnotLab.TwoStrand.evaluate_insert, ``KnotLab.TwoStrand.writhe_append,
   ``KnotLab.TwoStrand.writhe_insert, ``KnotLab.TwoStrand.bracket_of_step,
   ``KnotLab.TwoStrand.writhe_of_step, ``KnotLab.TwoStrand.jones_of_step, ``KnotLab.TwoStrand.invariants_of_check,
   ``KnotLab.Tangle.BoundaryMatching, ``KnotLab.Tangle.Connected, ``KnotLab.Tangle.Components,
   ``KnotLab.Tangle.loopCount, ``KnotLab.Tangle.loopCount_pos, ``KnotLab.Tangle.loopCount_comm,
   ``KnotLab.Tangle.Expansion, ``KnotLab.Tangle.closeBasis, ``KnotLab.Tangle.closeBasis_extraLoops,
   ``KnotLab.Tangle.close, ``KnotLab.Tangle.close_single, ``KnotLab.Tangle.closeAgainst, ``KnotLab.Tangle.closeAgainst_congr,
   ``KnotLab.Tangle.through, ``KnotLab.Tangle.turn, ``KnotLab.Tangle.loopCount_through_through,
   ``KnotLab.Tangle.loopCount_turn_turn, ``KnotLab.Tangle.loopCount_through_turn, ``KnotLab.Tangle.fromPairing,
   ``KnotLab.Tangle.fromPairing_injective,
   ``KnotLab.Tangle.close_pairing_through, ``KnotLab.Tangle.close_pairing_turn, ``KnotLab.Tangle.closeAgainst_single,
   ``KnotLab.Tangle.closeAgainst_through_eq_twoStrand_close, ``KnotLab.Tangle.close_r2_laurent,
   ``KnotLab.Tangle.close_generator_inverse, ``KnotLab.Tangle.componentsEquivOfSetoid,
   ``KnotLab.Tangle.loopCount_of_colors,
   ``KnotLab.Gluing.closeSetoid, ``KnotLab.Gluing.closedBoundarySetoid, ``KnotLab.Gluing.InternalComponents,
   ``KnotLab.Gluing.closedComponents_equiv, ``KnotLab.Gluing.closedComponentCount_eq,
   ``KnotLab.Gluing.normalizedClosureWeight_eq, ``KnotLab.Gluing.outer_injective,
   ``KnotLab.Gluing.stackSetoid, ``KnotLab.Gluing.stackDegree_eq, ``KnotLab.Gluing.boundarySetoid,
   ``KnotLab.Gluing.stackGraph_reachable_iff, ``KnotLab.Gluing.connected_exposed_count,
   ``KnotLab.Gluing.boundaryClass_card_eq_two, ``KnotLab.Gluing.exteriorPartner,
   ``KnotLab.Gluing.boundarySetoid_iff_exteriorPartner, ``KnotLab.Gluing.exteriorPartner_ne,
   ``KnotLab.Gluing.exteriorPartner_involutive,
   ``KnotLab.Gluing.stackClosedComponentCount_eq, ``KnotLab.Gluing.RepresentsBoundary,
   ``KnotLab.Gluing.compressedConnected_iff, ``KnotLab.Gluing.closedCount_eq_matching,
   ``KnotLab.Gluing.closedWeight_eq_matching, ``KnotLab.Gluing.stackClosedWeight_eq,
   ``KnotLab.Gluing.ExteriorNoncrossing, ``KnotLab.Gluing.exteriorMatching,
   ``KnotLab.Gluing.exteriorMatching_represents, ``KnotLab.Gluing.stackExteriorClosedWeight_eq,
   ``KnotLab.Gluing.identityAbove_represents, ``KnotLab.Gluing.identityAbove_noInternal,
   ``KnotLab.Gluing.identityAbove_closedWeight,
   ``KnotLab.Gluing.closeSetoid_boundary_iff, ``KnotLab.Gluing.matchingSetoid,
   ``KnotLab.Gluing.addPair_matching_iff, ``KnotLab.MatchingSurgery.splice,
   ``KnotLab.MatchingSurgery.splice_noncrossing, ``KnotLab.MatchingSurgery.spliceMatching,
   ``KnotLab.MatchingSurgery.disjoint, ``KnotLab.Gluing.verticalMatching,
   ``KnotLab.Gluing.verticalMatching_represents, ``KnotLab.Gluing.verticalMatching_partner,
   ``KnotLab.Gluing.exteriorNoncrossing, ``KnotLab.Gluing.verticalClosedWeight_eq,
   ``KnotLab.Gluing.internalComponentCount_compress, ``KnotLab.Gluing.internalComponentCount_attachment_order,
   ``KnotLab.Gluing.tripleSetoid_assoc, ``KnotLab.Gluing.stack_boundary_assoc, ``KnotLab.Gluing.stack_internalCount_assoc,
   ``KnotLab.Gluing.verticalMatching_assoc, ``KnotLab.Gluing.verticalCircles, ``KnotLab.Gluing.verticalCircles_assoc,
   ``KnotLab.Gluing.LoopMatching, ``KnotLab.Gluing.LoopMatching.stack,
   ``KnotLab.Gluing.LoopMatching.stack_assoc, ``KnotLab.Gluing.LoopMatching.stack_turnback,
   ``KnotLab.BraidGluing.turnbackLayer, ``KnotLab.BraidGluing.turnbackStack_represents,
   ``KnotLab.BraidGluing.turnbackStack_internalCount, ``KnotLab.BraidGluing.turnbackStack_closedWeight,
   ``KnotLab.Certificate.check_diagrams_valid, ``KnotLab.Tangle.loopCount_of_equiv,
   ``KnotLab.BraidGluing.turnbackLayer_loopCount, ``KnotLab.Gluing.identityMatching,
   ``KnotLab.Gluing.identityMatching_loopCount, ``KnotLab.Gluing.verticalMatching_identity_left,
   ``KnotLab.Gluing.verticalMatching_identity_right, ``KnotLab.Gluing.verticalCircles_identity_left,
   ``KnotLab.Gluing.verticalCircles_identity_right,
   ``KnotLab.MatchingAlgebra, ``KnotLab.MatchingAlgebra.compose, ``KnotLab.MatchingAlgebra.compose_single,
   ``KnotLab.MatchingAlgebra.compose_assoc, ``KnotLab.MatchingAlgebra.compose_unit_left,
   ``KnotLab.MatchingAlgebra.compose_unit_right, ``KnotLab.MatchingAlgebra.coefficients_mul,
   ``KnotLab.MatchingAlgebra.basis_mul_basis, ``KnotLab.MatchingAlgebra.basis_turnback_square,
   ``KnotLab.MatchingStates.State, ``KnotLab.MatchingStates.smoothings, ``KnotLab.MatchingStates.closeState,
   ``KnotLab.MatchingStates.map_smoothings, ``KnotLab.MatchingStates.closedBracket,
   ``KnotLab.Gluing.rawStack_boundary_eq, ``KnotLab.Gluing.rawStack_internal_eq,
   ``KnotLab.StateWiring.wiring, ``KnotLab.StateWiring.annularCircles_eq,
   ``KnotLab.StateWiring.wiredBracket, ``KnotLab.StateWiring.wiredBracket_eq,
   ``KnotLab.PortDiagram.layerPort_injective, ``KnotLab.PortDiagram.localSmoothing_partner,
   ``KnotLab.PortDiagram.localSmoothing_exponent,
   ``KnotLab.PortDiagram.smoothedCircleCount_eq,
   ``KnotLab.PortDiagram.globalPort, ``KnotLab.PortDiagram.globalPort_injective,
   ``KnotLab.PortDiagram.spectatorLayer_close_eq, ``KnotLab.PortDiagram.openSkeleton_restore,
   ``KnotLab.PortDiagram.globalPartner, ``KnotLab.PortDiagram.annularSkeleton,
   ``KnotLab.PortDiagram.annularSkeleton_restore, ``KnotLab.PortDiagram.selectedLayers,
   ``KnotLab.PortDiagram.openSmoothing_eq_wiring, ``KnotLab.PortDiagram.smoothedCircleCount_eq_annular,
   ``KnotLab.PortDiagram.annularSkeletonEdges, ``KnotLab.PortDiagram.annularSkeletonEdges_eq,
   ``KnotLab.FiniteConnectivity.partition, ``KnotLab.FiniteConnectivity.partition_iff,
   ``KnotLab.FiniteConnectivity.countOutside_eq, ``KnotLab.FiniteConnectivity.countAll_eq,
   ``KnotLab.SmoothingWeight.coefficients, ``KnotLab.SmoothingWeight.coefficients_value,
   ``KnotLab.SmoothingCheck.decodeArcs, ``KnotLab.SmoothingCheck.portFit_sound,
   ``KnotLab.SmoothingCheck.chosenState_mem, ``KnotLab.SmoothingCheck.check, ``KnotLab.SmoothingCheck.check_sound,
   ``KnotLab.AnnularBraid.operators, ``KnotLab.AnnularBraid.realize, ``KnotLab.AnnularBraid.realize_expansion,
   ``KnotLab.AnnularBraid.closure, ``KnotLab.AnnularBraid.bracket, ``KnotLab.AnnularBraid.jones,
   ``KnotLab.AnnularBraid.bracket_empty, ``KnotLab.AnnularBraid.bracket_single_positive,
   ``KnotLab.AnnularBraid.invariants_of_check, ``KnotLab.AnnularBraid.stateTerm_stack,
   ``KnotLab.AnnularBraid.bracket_eq_stateSum, ``KnotLab.AnnularBraid.bracket_eq_wiredBracket,
   ``KnotLab.AnnularBraid.stateSum_of_check, ``KnotLab.AnnularBraid.wiredBracket_of_check,
   ``KnotLab.BraidMatching.identity, ``KnotLab.BraidMatching.turnback,
   ``KnotLab.BraidMatching.loopCount_identity, ``KnotLab.BraidMatching.loopCount_turnback,
   ``KnotLab.BraidMatching.closeBasis_identity, ``KnotLab.BraidMatching.closeBasis_turnback,
   ``KnotLab.BraidState.stateProducts, ``KnotLab.BraidState.length_stateProducts, ``KnotLab.BraidState.sum_stateProducts,
   ``KnotLab.BraidState.LocalOperators, ``KnotLab.BraidState.expand, ``KnotLab.BraidState.expand_append,
   ``KnotLab.BraidState.expand_of_step, ``KnotLab.BraidState.closedBracket_eq_stateSum,
   ``KnotLab.BraidState.TurnbackAlgebra, ``KnotLab.BraidState.universalOperators,
   ``KnotLab.BraidState.realize_turnback, ``KnotLab.BraidState.augmentation_algebraMap,
   ``KnotLab.BraidState.universal_expansion_of_check, ``KnotLab.BraidState.universal_invariants_of_check,
   ``KnotLab.LessonExamples.oppositePort, ``KnotLab.LessonExamples.negativeRow, ``KnotLab.LessonExamples.generatorRows_cancel,
   ``KnotLab.LessonExamples.differentValuesExclude, ``KnotLab.LessonExamples.differentBracketsExcludeRII,
   ``KnotLab.LessonExamples.groupedBracket, ``KnotLab.LessonExamples.trefoilNormalization,
   ``KnotLab.LessonExamples.differentJonesCoefficients, ``KnotLab.LessonExamples.positiveRow,
   ``KnotLab.LessonExamples.trefoilCofactor, ``KnotLab.LessonExamples.differentAlexanderEvaluations,
   ``KnotLab.Surgery.conjugation_abelianizes,
   ``KnotLab.Surgery.wirtinger_abelianizes,
   ``KnotLab.Surgery.trefoil_wirtinger_iff,
   ``KnotLab.Surgery.trefoil_third_relation,
   ``KnotLab.Surgery.trefoil_noncommuting_permutations,
   ``KnotLab.Surgery.trefoil_abelian_relation,
   ``KnotLab.Surgery.slope_neg_relation,
   ``KnotLab.Surgery.peripheral_slope_inverse,
   ``KnotLab.Surgery.Primitive,
   ``KnotLab.Surgery.primitive_neg_iff,
   ``KnotLab.Surgery.bezout_completion,
   ``KnotLab.Surgery.nonprimitive_two_four,
   ``KnotLab.Surgery.primitive_five_two,
   ``KnotLab.Surgery.filling_relation,
   ``KnotLab.Surgery.filling_kills_iff,
   ``KnotLab.Surgery.FillingQuotient,
   ``KnotLab.Surgery.fillingQuotientEquiv,
   ``KnotLab.Surgery.zeroFillingEquiv,
   ``KnotLab.Surgery.unit_filling_trivial,
   ``KnotLab.Surgery.filling_class_zero_iff,
   ``KnotLab.Surgery.filling_relations_neg,
   ``KnotLab.Surgery.trefoil_additive_relation,
   ``KnotLab.Surgery.exponentSum,
   ``KnotLab.Surgery.trefoil_relation_kernel,
   ``KnotLab.Surgery.trefoilAbelianEquiv,
   ``KnotLab.Surgery.linkingMatrix,
   ``KnotLab.Surgery.slideMatrix,
   ``KnotLab.Surgery.slide_congruence,
   ``KnotLab.Surgery.slide_inverse,
   ``KnotLab.Surgery.hopfLeft,
   ``KnotLab.Surgery.hopfRight,
   ``KnotLab.Surgery.hopf_smith_factorization,
   ``KnotLab.Surgery.hopf_unimodular,
   ``KnotLab.Surgery.singular_hopf_factorization,
   ``KnotLab.Surgery.hopfRelations,
   ``KnotLab.Surgery.hopfResidue,
   ``KnotLab.Surgery.hopf_kernel,
   ``KnotLab.Surgery.hopfCokernelEquiv,
   ``KnotLab.Surgery.singularHopfRelations,
   ``KnotLab.Surgery.differenceCoordinate,
   ``KnotLab.Surgery.singular_hopf_kernel,
   ``KnotLab.Surgery.singularHopfCokernelEquiv,
   ``KnotLab.ClassicalCourse.crossingDet,
   ``KnotLab.ClassicalCourse.crossing_swap,
   ``KnotLab.ClassicalCourse.crossing_reverse_one,
   ``KnotLab.ClassicalCourse.crossing_reverse_both,
   ``KnotLab.ClassicalCourse.positive_curl_factor,
   ``KnotLab.ClassicalCourse.negative_curl_factor,
   ``KnotLab.ClassicalCourse.normalization_successor,
   ``KnotLab.ClassicalCourse.positive_curl_normalization,
   ``KnotLab.ClassicalCourse.negative_curl_normalization,
   ``KnotLab.ClassicalCourse.burauFirst,
   ``KnotLab.ClassicalCourse.burauSecond,
   ``KnotLab.ClassicalCourse.burau_braid_relation,
   ``KnotLab.ClassicalCourse.seifert_reciprocity,
   ``KnotLab.ClassicalCourse.trefoil_seifert_polynomial,
   ``KnotLab.Surgery.torus_commutator_iff,
   ``KnotLab.Surgery.peripheralHom,
   ``KnotLab.Surgery.peripheral_kernel,
   ``KnotLab.Surgery.peripheralQuotientEquiv,
   ``KnotLab.Surgery.preferred_longitude_unique,
   ``KnotLab.FoxDerivative.Letter,
   ``KnotLab.FoxDerivative.inverseLetter,
   ``KnotLab.FoxDerivative.letterValue,
   ``KnotLab.FoxDerivative.letterDerivative,
   ``KnotLab.FoxDerivative.value,
   ``KnotLab.FoxDerivative.derivative,
   ``KnotLab.FoxDerivative.derivative_nil,
   ``KnotLab.FoxDerivative.derivative_positive,
   ``KnotLab.FoxDerivative.derivative_negative,
   ``KnotLab.FoxDerivative.value_append,
   ``KnotLab.FoxDerivative.derivative_append,
   ``KnotLab.FoxDerivative.inverse_letter_value,
   ``KnotLab.FoxDerivative.value_cancel,
   ``KnotLab.FoxDerivative.derivative_cancel,
   ``KnotLab.FoxDerivative.derivative_cancel_context,
   ``KnotLab.FoxDerivative.value_cancel_context,
   ``KnotLab.FoxDerivative.evaluation,
   ``KnotLab.FoxDerivative.groupDerivative,
   ``KnotLab.FoxDerivative.groupDerivative_mk,
   ``KnotLab.FoxDerivative.groupDerivative_one,
   ``KnotLab.FoxDerivative.groupDerivative_mul,
   ``KnotLab.FoxDerivative.groupDerivative_inv,
   ``KnotLab.FoxDerivative.wirtinger_positive,
   ``KnotLab.FoxDerivative.wirtinger_negative,
   ``KnotLab.FoxDerivative.letter_fundamental,
   ``KnotLab.FoxDerivative.fundamental_identity,
   ``KnotLab.FoxDerivative.group_fundamental_identity,
   ``KnotLab.FoxDerivative.wirtinger_row_sum,
   ``KnotLab.FoxDerivative.smoothing_state_count,
   ``KnotLab.GroupCourse.freeGroup_universal,
   ``KnotLab.GroupCourse.presentedGroup_universal,
   ``KnotLab.GroupCourse.reduced_representative_unique,
   ``KnotLab.GroupCourse.free_reduction_terminates,
   ``KnotLab.FoxAlexanderExamples.trefoilMinor,
   ``KnotLab.FoxAlexanderExamples.trefoil_minor,
   ``KnotLab.FoxAlexanderExamples.figureEightMinor,
   ``KnotLab.FoxAlexanderExamples.figure_eight_minor,
   ``KnotLab.FoxAlexanderExamples.trefoil_normalized,
   ``KnotLab.FoxAlexanderExamples.figure_eight_normalized,
   ``KnotLab.FoxAlgebra.Term, ``KnotLab.FoxAlgebra.Poly, ``KnotLab.FoxAlgebra.value,
   ``KnotLab.FoxAlgebra.insert, ``KnotLab.FoxAlgebra.add, ``KnotLab.FoxAlgebra.mono,
   ``KnotLab.FoxAlgebra.termMul, ``KnotLab.FoxAlgebra.mul, ``KnotLab.FoxAlgebra.sum,
   ``KnotLab.FoxAlgebra.value_insert, ``KnotLab.FoxAlgebra.value_add, ``KnotLab.FoxAlgebra.value_mono,
   ``KnotLab.FoxAlgebra.value_termMul, ``KnotLab.FoxAlgebra.value_mul, ``KnotLab.FoxAlgebra.value_sum,
   ``KnotLab.FoxAlgebra.derivative, ``KnotLab.FoxAlgebra.derivative_value, ``KnotLab.FoxAlgebra.variable_inverse,
   ``KnotLab.FoxAlgebra.signed_monomial_isUnit, ``KnotLab.FoxAlgebra.derivative_freeGroup, ``KnotLab.FoxAlgebra.determinant,
   ``KnotLab.FoxAlgebra.determinant_value, ``KnotLab.FoxDiagram.Crossing, ``KnotLab.FoxDiagram.Diagram,
   ``KnotLab.FoxDiagram.Generator, ``KnotLab.FoxDiagram.Relation, ``KnotLab.FoxDiagram.Presentation,
   ``KnotLab.FoxDiagram.opposite, ``KnotLab.FoxDiagram.valid, ``KnotLab.FoxDiagram.presentation?,
   ``KnotLab.FoxCheck.Step, ``KnotLab.FoxCheck.RowTrace, ``KnotLab.FoxCheck.Claim,
   ``KnotLab.FoxCheck.dimension, ``KnotLab.FoxCheck.wordAt, ``KnotLab.FoxCheck.computedMatrix,
   ``KnotLab.FoxCheck.minorMatrix, ``KnotLab.FoxCheck.computedMinor, ``KnotLab.FoxCheck.algebraCheck,
   ``KnotLab.FoxCheck.check, ``KnotLab.FoxCheck.semanticMinor, ``KnotLab.FoxCheck.algebraCheck_sound,
   ``KnotLab.FoxCheck.check_sound, ``KnotLab.FoxCheck.check_unit, ``KnotLab.FoxJson.verify,
   ``KnotLab.FoxDiagram.arcAssignments, ``KnotLab.FoxDiagram.portAssignments, ``KnotLab.FoxDiagram.coverageCheck,
   ``KnotLab.FoxDiagram.presentation_coverage, ``KnotLab.FoxDiagram.presentation_arc_owner, ``KnotLab.FoxDiagram.presentation_port_owner,
   ``KnotLab.FoxCheck.check_presentation, ``KnotLab.FoxCheck.check_arc_owner, ``KnotLab.FoxCheck.check_port_owner,
   ``KnotLab.FoxCoverage.check, ``KnotLab.FoxCoverage.check_sound, ``KnotLab.FoxCoverage.unique_owner,
   ``KnotLab.FoxCoverage.owner_in_range, ``KnotLab.TrefoilPresentation.threeRelator, ``KnotLab.TrefoilPresentation.threeRelations,
   ``KnotLab.TrefoilPresentation.twoRelator, ``KnotLab.TrefoilPresentation.twoRelations, ``KnotLab.TrefoilPresentation.Three,
   ``KnotLab.TrefoilPresentation.Two, ``KnotLab.TrefoilPresentation.meridian3, ``KnotLab.TrefoilPresentation.meridian2,
   ``KnotLab.TrefoilPresentation.relation_x, ``KnotLab.TrefoilPresentation.relation_z, ``KnotLab.TrefoilPresentation.relation_two,
   ``KnotLab.TrefoilPresentation.relation_three, ``KnotLab.TrefoilPresentation.toTwoGenerators, ``KnotLab.TrefoilPresentation.toTwo_relations,
   ``KnotLab.TrefoilPresentation.toTwo, ``KnotLab.TrefoilPresentation.toThreeGenerators, ``KnotLab.TrefoilPresentation.toThree_relations,
   ``KnotLab.TrefoilPresentation.toThree, ``KnotLab.TrefoilPresentation.toTwo_meridian, ``KnotLab.TrefoilPresentation.toThree_meridian,
   ``KnotLab.TrefoilPresentation.toThree_toTwo, ``KnotLab.TrefoilPresentation.toTwo_toThree, ``KnotLab.TrefoilPresentation.equivalence,
   ``KnotLab.TrefoilPresentation.equivalence_z, ``KnotLab.TrefoilPresentation.exists_equivalence,
   ``KnotLab.LocalSkein.crossing, ``KnotLab.LocalSkein.inverse_crossing,
   ``KnotLab.LocalSkein.triple_expansion, ``KnotLab.LocalSkein.braid_relation,
   ``KnotLab.LocalSkein.mirror_braid_relation, ``KnotLab.LocalSkein.closure_braid_relation,
   ``KnotLab.SixPort.leftTurnback, ``KnotLab.SixPort.rightTurnback,
   ``KnotLab.SixPort.leftTurnback_partner, ``KnotLab.SixPort.rightTurnback_partner,
   ``KnotLab.SixPort.leftRight, ``KnotLab.SixPort.rightLeft,
   ``KnotLab.SixPort.stackEdges, ``KnotLab.SixPort.stackEdges_setoid,
   ``KnotLab.SixPort.internalCircleCount, ``KnotLab.SixPort.internalCircleCount_eq,
   ``KnotLab.SixPort.glue_left_right, ``KnotLab.SixPort.glue_right_left,
   ``KnotLab.SixPort.glue_left_right_left, ``KnotLab.SixPort.glue_right_left_right,
   ``KnotLab.SixPort.circles_left_right, ``KnotLab.SixPort.circles_right_left,
   ``KnotLab.SixPort.circles_left_right_left, ``KnotLab.SixPort.circles_right_left_right,
   ``KnotLab.SixPort.leftElement, ``KnotLab.SixPort.rightElement,
   ``KnotLab.SixPort.left_square, ``KnotLab.SixPort.right_square,
   ``KnotLab.SixPort.left_sandwich, ``KnotLab.SixPort.right_sandwich,
   ``KnotLab.SixPort.positive_braid, ``KnotLab.SixPort.mirror_braid,
   ``KnotLab.SixPort.close_positive, ``KnotLab.SixPort.close_mirror,
   ``KnotLab.SixPortLayers.leftPositive, ``KnotLab.SixPortLayers.leftNegative, ``KnotLab.SixPortLayers.rightPositive,
   ``KnotLab.SixPortLayers.rightNegative, ``KnotLab.SixPortLayers.portLayer, ``KnotLab.SixPortLayers.portLayer_left_positive,
   ``KnotLab.SixPortLayers.portLayer_left_negative, ``KnotLab.SixPortLayers.portLayer_right_positive, ``KnotLab.SixPortLayers.portLayer_right_negative,
   ``KnotLab.SixPortLayers.portLayer_eq_stateTerms, ``KnotLab.SixPortLayers.MoveKind, ``KnotLab.SixPortLayers.heightRank,
   ``KnotLab.SixPortLayers.heightRank_injective, ``KnotLab.SixPortLayers.heightRank_complete, ``KnotLab.SixPortLayers.leftWord,
   ``KnotLab.SixPortLayers.rightWord, ``KnotLab.SixPortLayers.leftWord_height_signs, ``KnotLab.SixPortLayers.rightWord_height_signs,
   ``KnotLab.SixPortLayers.portExpansion, ``KnotLab.SixPortLayers.portExpansion_append, ``KnotLab.SixPortLayers.portExpansion_eq_stateSum,
   ``KnotLab.SixPortLayers.portExpansion_r3, ``KnotLab.SixPortLayers.portExpansion_context_r3, ``KnotLab.SixPortLayers.stateSum_context_r3,
   ``KnotLab.SixPortLayers.wiredBracket_context_r3, ``KnotLab.SixPortLayers.close_portExpansion_r3,
   ``KnotLab.Kauffman.SumSkein, ``KnotLab.Kauffman.normalize,
   ``KnotLab.Kauffman.positive_curl_normalization, ``KnotLab.Kauffman.negative_curl_normalization,
   ``KnotLab.Kauffman.circle_normalization, ``KnotLab.Kauffman.positive_curled_circle,
   ``KnotLab.Kauffman.negative_curled_circle, ``KnotLab.Kauffman.loopFactor,
   ``KnotLab.Kauffman.circle_sum_skein,
   ``KnotLab.R3Check.Move, ``KnotLab.R3Check.Claim, ``KnotLab.R3Check.decodeWord,
   ``KnotLab.R3Check.decodeKind, ``KnotLab.R3Check.heightList, ``KnotLab.R3Check.strandIds,
   ``KnotLab.R3Check.sourceWord, ``KnotLab.R3Check.targetWord,
   ``KnotLab.R3Check.CoreFacts, ``KnotLab.R3Check.Header, ``KnotLab.R3Check.checkCore,
   ``KnotLab.R3Check.check, ``KnotLab.R3Check.context_invariance,
   ``KnotLab.R3Check.checkCore_sound, ``KnotLab.R3Check.check_sound,
   ``KnotLab.R3Check.accepted_heights, ``KnotLab.R3Check.bracket_of_values,
   ``KnotLab.R3Check.bracket_of_check]

private def allowed : List Name := [``propext, ``Classical.choice, ``Quot.sound]

private def moduleOf (env : Environment) (name : Name) : String :=
  ((env.getModuleIdxFor? name).bind (fun index => env.allImportedModuleNames[index.toNat]?)).getD .anonymous |>.toString

private def dependencies (env : Environment) (names : Array Name) : Json :=
  toJson <| (names.qsort (fun left right => left.toString < right.toString)).map fun name =>
    Json.mkObj [("name", toJson name.toString), ("module", toJson (moduleOf env name))]

run_cmd do
  let env ← getEnv
  let projectDeclarations := env.constants.fold (fun (rows : Array (Name × ConstantInfo)) name info =>
    let moduleName := moduleOf env name
    if moduleName == "Main" || moduleName == "KnotLab" || moduleName.startsWith "KnotLab." then
      rows.push (name, info)
    else rows) #[]
  for (name, info) in projectDeclarations do
    match getOriginalConstKind? env name with
    | some .axiom | some .opaque => throwError "Unapproved project declaration {name}"
    | _ => pure ()
    if info.type.hasSorry || (info.value? true).any Expr.hasSorry then
      throwError "Unfinished project declaration {name}"
  let mut rows : Array Json := #[]
  for name in catalog do
    let some info := env.find? name | throwError "Missing declaration {name}"
    let axioms ← collectAxioms name
    unless axioms.all allowed.contains do throwError "Declaration {name} has disallowed axioms: {axioms}"
    let values := (info.value? true).map Expr.getUsedConstants |>.getD #[]
    let sortedAxioms := (axioms.map Name.toString).qsort (· < ·)
    let declarationType ← liftTermElabM <| Meta.ppExpr info.type
    rows := rows.push <| Json.mkObj
      [("name", toJson name.toString), ("module", toJson (moduleOf env name)),
       ("theorem", toJson (wasOriginallyTheorem env name)), ("type", toJson (toString declarationType)), ("axioms", toJson sortedAxioms),
       ("typeDependencies", dependencies env info.type.getUsedConstants), ("valueDependencies", dependencies env values)]
  liftIO <| IO.println ("KNOTLAB_DECLARATIONS=" ++ (toJson rows).compress)

#print axioms KnotLab.Certificate.check_sound
#print axioms KnotLab.TL.r2_laurent
#print axioms KnotLab.TL.inverse_crossings_context
#print axioms KnotLab.TwoStrand.invariants_of_check
#print axioms KnotLab.Tangle.closeAgainst_through_eq_twoStrand_close
#print axioms KnotLab.Tangle.close_generator_inverse
#print axioms KnotLab.Gluing.stackDegree_eq
#print axioms KnotLab.Gluing.stackClosedWeight_eq
#print axioms KnotLab.Gluing.exteriorPartner_involutive
#print axioms KnotLab.Gluing.stackExteriorClosedWeight_eq
#print axioms KnotLab.MatchingSurgery.splice_noncrossing
#print axioms KnotLab.Gluing.verticalMatching_represents
#print axioms KnotLab.Gluing.exteriorNoncrossing
#print axioms KnotLab.Gluing.verticalClosedWeight_eq
#print axioms KnotLab.Gluing.LoopMatching.stack_assoc
#print axioms KnotLab.Gluing.LoopMatching.stack_turnback
#print axioms KnotLab.BraidGluing.turnbackStack_closedWeight
#print axioms KnotLab.Gluing.verticalMatching_identity_right
#print axioms KnotLab.MatchingAlgebra.compose_assoc
#print axioms KnotLab.MatchingAlgebra.basis_turnback_square
#print axioms KnotLab.StateWiring.wiredBracket_eq
#print axioms KnotLab.PortDiagram.localSmoothing_partner
#print axioms KnotLab.PortDiagram.localSmoothing_exponent
#print axioms KnotLab.PortDiagram.smoothedCircleCount_eq
#print axioms KnotLab.PortDiagram.globalPort_injective
#print axioms KnotLab.PortDiagram.annularSkeleton_restore
#print axioms KnotLab.PortDiagram.smoothedCircleCount_eq_annular
#print axioms KnotLab.PortDiagram.annularSkeletonEdges_eq
#print axioms KnotLab.SmoothingCheck.portFit_sound
#print axioms KnotLab.SmoothingWeight.coefficients_value
#print axioms KnotLab.SmoothingCheck.check_sound
#print axioms KnotLab.AnnularBraid.realize_expansion
#print axioms KnotLab.AnnularBraid.bracket_eq_stateSum
#print axioms KnotLab.AnnularBraid.bracket_eq_wiredBracket
#print axioms KnotLab.AnnularBraid.wiredBracket_of_check
#print axioms KnotLab.AnnularBraid.invariants_of_check
#print axioms KnotLab.BraidMatching.loopCount_turnback
#print axioms KnotLab.BraidState.universal_expansion_of_check
#print axioms KnotLab.BraidState.universal_invariants_of_check

#print axioms KnotLab.Surgery.trefoil_wirtinger_iff
#print axioms KnotLab.Surgery.trefoilAbelianEquiv
#print axioms KnotLab.Surgery.fillingQuotientEquiv
#print axioms KnotLab.Surgery.bezout_completion
#print axioms KnotLab.Surgery.hopfCokernelEquiv
#print axioms KnotLab.Surgery.singularHopfCokernelEquiv
#print axioms KnotLab.Surgery.slide_congruence

#print axioms KnotLab.ClassicalCourse.positive_curl_normalization
#print axioms KnotLab.ClassicalCourse.negative_curl_normalization
#print axioms KnotLab.ClassicalCourse.burau_braid_relation
#print axioms KnotLab.ClassicalCourse.seifert_reciprocity
#print axioms KnotLab.Surgery.torus_commutator_iff
#print axioms KnotLab.Surgery.peripheralQuotientEquiv

#print axioms KnotLab.FoxDerivative.groupDerivative_mul
#print axioms KnotLab.FoxDerivative.group_fundamental_identity
#print axioms KnotLab.FoxDerivative.wirtinger_positive
#print axioms KnotLab.FoxDerivative.wirtinger_negative

#print axioms KnotLab.GroupCourse.reduced_representative_unique
#print axioms KnotLab.GroupCourse.presentedGroup_universal
#print axioms KnotLab.FoxAlexanderExamples.figure_eight_minor

#print axioms KnotLab.FoxAlgebra.derivative_freeGroup
#print axioms KnotLab.FoxAlgebra.determinant_value
#print axioms KnotLab.FoxCheck.check_sound
#print axioms KnotLab.FoxCheck.check_unit

#print axioms KnotLab.FoxCoverage.unique_owner
#print axioms KnotLab.FoxDiagram.presentation_port_owner
#print axioms KnotLab.FoxCheck.check_arc_owner
#print axioms KnotLab.FoxCheck.check_port_owner
#print axioms KnotLab.TrefoilPresentation.exists_equivalence
#print axioms KnotLab.LocalSkein.braid_relation
#print axioms KnotLab.LocalSkein.mirror_braid_relation
#print axioms KnotLab.LocalSkein.closure_braid_relation

#print axioms KnotLab.SixPort.left_sandwich
#print axioms KnotLab.SixPort.right_sandwich
#print axioms KnotLab.SixPort.positive_braid
#print axioms KnotLab.SixPort.mirror_braid
#print axioms KnotLab.SixPort.close_positive
#print axioms KnotLab.SixPort.close_mirror

#print axioms KnotLab.SixPortLayers.portLayer_eq_stateTerms
#print axioms KnotLab.SixPortLayers.heightRank_complete
#print axioms KnotLab.SixPortLayers.portExpansion_r3
#print axioms KnotLab.SixPortLayers.stateSum_context_r3
#print axioms KnotLab.SixPortLayers.wiredBracket_context_r3
#print axioms KnotLab.SixPortLayers.close_portExpansion_r3

#print axioms KnotLab.Kauffman.positive_curl_normalization
#print axioms KnotLab.Kauffman.negative_curl_normalization
#print axioms KnotLab.Kauffman.circle_normalization
#print axioms KnotLab.Kauffman.positive_curled_circle
#print axioms KnotLab.Kauffman.negative_curled_circle
#print axioms KnotLab.Kauffman.circle_sum_skein
#print axioms KnotLab.R3Check.context_invariance
#print axioms KnotLab.R3Check.checkCore_sound
#print axioms KnotLab.R3Check.check_sound
#print axioms KnotLab.R3Check.accepted_heights
#print axioms KnotLab.R3Check.bracket_of_values
#print axioms KnotLab.R3Check.bracket_of_check
