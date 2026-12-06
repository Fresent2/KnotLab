var e=`import KnotLab.AnnularBraid
import Mathlib.Tactic.LinearCombination

/-! 工作台四章入门课程的手算例题。使用项目固定的 Lean 与 Mathlib。
下列等式分别写明输入。一般空间纽结的不变性须另行提供。 -/

namespace KnotLab.LessonExamples

open TL

/-- 逆时针编号的四个端口中，沿同一股前进两格。再走两格回到原端口。 -/
theorem oppositePort : ∀ p : Fin 4, p + 2 ≠ p ∧ (p + 2) + 2 = p := by decide

/-- 给定一种变换关系和它保持的量，两个不同的值排除这种关系。 -/
theorem differentValuesExclude {D V : Type*} {rel : D → D → Prop} {value : D → V}
    (preserves : ∀ {x y}, rel x y → value x = value y)
    {left right : D} (different : value left ≠ value right) : ¬ rel left right :=
  fun related => different (preserves related)

/-- 将同一个反证具体应用于项目的正股数闭辫及其单步 RII 关系。 -/
theorem differentBracketsExcludeRII {d e : Braid.Diagram}
    (hd : 0 < d.strands) (he : 0 < e.strands)
    (different : AnnularBraid.bracket d hd ≠ AnnularBraid.bracket e he) :
    ¬ Braid.ReidemeisterStep d e :=
  fun step => different (AnnularBraid.bracket_of_step step hd he)

private theorem monomials_mul (i j : Int) : weight i * weight j = weight (i + j) :=
  (LaurentPolynomial.T_add i j).symm

/-- 将三叶结八态的四组圈权展开并合并。各组的圈数在课文中沿图追踪。 -/
theorem groupedBracket :
    let δ := -weight 2 - weight (-2)
    weight 3 * δ + 3 * weight 1 + 3 * (weight (-1) * δ) + weight (-3) * δ ^ 2 =
      -weight 5 - weight (-3) + weight (-7) := by
  dsimp only
  simp only [pow_two, mul_sub, sub_mul, mul_neg, neg_mul, monomials_mul]
  norm_num1
  ring

/-- 用三个正交叉的 writhe 校正上一式，得到内部 A 变量的 Jones。 -/
theorem trefoilNormalization :
    TwoStrand.normalization (TwoStrand.writhe [1, 1, 1]) *
      (-weight 5 - weight (-3) + weight (-7)) =
      weight (-4) + weight (-12) - weight (-16) := by
  change -weight (-9) * _ = _
  simp only [mul_add, mul_sub, mul_neg, neg_mul, neg_neg, monomials_mul]
  norm_num1
  ring

/-- 比较三叶结及镜像两条展示公式中 A⁻⁴ 的系数。镜像公式的拓扑依据见课文。 -/
theorem differentJonesCoefficients :
    weight (-4) + weight (-12) - weight (-16) ≠ weight 4 + weight 12 - weight 16 := by
  intro equal
  have coeff := congrArg (fun p : LaurentPolynomial ℤ => p (-4)) equal
  change weight (-4) (-4) + weight (-12) (-4) - weight (-16) (-4) =
    weight 4 (-4) + weight 12 (-4) - weight 16 (-4) at coeff
  norm_num [weight] at coeff

/-- 一行 (x,y) 右乘项目约定的两股正 Burau 生成元。 -/
def positiveRow {R : Type*} [CommRing R] (t : R) (row : R × R) : R × R :=
  (row.1 * (1 - t) + row.2, row.1 * t)

/-- 一行右乘项目约定的两股负 Burau 块，u 为变量 t 的逆。 -/
def negativeRow {R : Type*} [CommRing R] (u : R) (row : R × R) : R × R :=
  (row.2 * u, row.1 + row.2 * (1 - u))

/-- 在交换环中，若 t u = 1，则相邻两列上的正、负 Burau 更新互为逆。 -/
theorem generatorRows_cancel {R : Type*} [CommRing R] (t u : R) (h : t * u = 1) (r : R × R) :
    negativeRow u (positiveRow t r) = r ∧ positiveRow t (negativeRow u r) = r := by
  obtain ⟨x, y⟩ := r
  constructor <;> apply Prod.ext <;> dsimp [positiveRow, negativeRow]
  · linear_combination x * h
  · linear_combination -x * h
  · linear_combination -y * h
  · linear_combination y * h

/-- 单位矩阵的末行经过三个正辫层。在 I−B 中删除首行首列后只剩此一格。 -/
theorem trefoilCofactor {R : Type*} [CommRing R] (t : R) :
    let next := positiveRow t
    1 - (next (next (next (0, 1)))).2 = 1 - t + t ^ 2 := by
  dsimp [positiveRow]
  ring

/-- 三叶结的原始余子式与平凡结的 1 在 t = −1 处的绝对值不同。 -/
theorem differentAlexanderEvaluations :
    (1 - (-1 : ℤ) + (-1 : ℤ) ^ 2).natAbs ≠ (1 : ℤ).natAbs := by decide

end KnotLab.LessonExamples
`;export{e as default};