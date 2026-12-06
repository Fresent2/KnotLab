# Iteration08 · 二元 Kauffman 条件归一化的 Lean 范围

本轮新增 `formalization/KnotLab/Kauffman.lean`，证明明确给定正、负卷曲系数律以后，整数 writhe 校正如何抵消一次卷曲因子。它没有构造任意图的二元 Kauffman 多项式。新增教学命题 `kauffman-ri-normalization` 的状态 A 仅对应下面这个有明确条件的系数定理。

## 约定及精确对象

采用原始 Kauffman 的和式约定

\[
\Lambda_++\Lambda_-=z(\Lambda_0+\Lambda_\infty),\qquad
\Lambda_{\bigcirc}=1,\qquad F_D=a^{-w(D)}\Lambda_D.
\]

它不是 Dubrovnik 的差式约定，也不是 Jones 路线的单变量 Kauffman bracket。模块的 `SumSkein` 只是对五个给定环元素定义上述等式谓词；该定义本身不提供对任意图赋值的存在性、唯一性或正则同痕不变性。

核心定理量化任意交换环 `R`、显式单位 `a : Rˣ`、任意整数 `w : ℤ` 以及两个环元素 `base curled : R`。归一化定义为

```lean
def normalize (a : Rˣ) (w : ℤ) (lambda : R) : R :=
  (↑(a ^ (-w)) : R) * lambda
```

以下是实际声明的完整参数和结论；外围隐式参数为 `{R : Type*} [CommRing R]`。

```lean
theorem positive_curl_normalization (a : Rˣ) (w : ℤ) (base curled : R)
    (curl : curled = (a : R) * base) :
    normalize a (w + 1) curled = normalize a w base

theorem negative_curl_normalization (a : Rˣ) (w : ℤ) (base curled : R)
    (curl : curled = (↑(a⁻¹) : R) * base) :
    normalize a (w - 1) curled = normalize a w base
```

卷曲律是显式前提。`w+1`、`w-1` 也直接出现在目标中，并非从某个几何图类型推导出来。应用到实际有向图时，仍须另行证明该图变换满足相应的原始卷曲律及 writhe 变化。教学注册表将这一应用边界列在注意事项，避免把它混写成已经完成的几何证明。

## 两个代数证明

正卷曲先代入给定的 `curled = a * base`，再用单位的整数幂律合并前两个因子：

\[
a^{-(w+1)}(a\,base)
=a^{-(w+1)+1}base
=a^{-w}base.
\]

负卷曲同理：

\[
a^{-(w-1)}(a^{-1}base)
=a^{-(w-1)-1}base
=a^{-w}base.
\]

实际证明项使用 `normalize`、`Units.val_mul` 以及 Mathlib 的 `zpow_add_one` 或 `zpow_sub_one`，整数指数相等由环运算证明。`SumSkein` 不在这两个证明的直接依赖中；没有以和式关系代替尚未证明的几何卷曲律。这里不需要 `z`，也没有隐藏 `z` 可逆的要求。

## 单圆、卷曲与额外圆的系数例

| 声明全名（均以 `KnotLab.Kauffman.` 开头） | 结论及范围 |
| --- | --- |
| `circle_normalization` | 给定系数值 1 和 writhe 0，校正后仍为 1。 |
| `positive_curled_circle` | 给定系数值 a 和 writhe 1，校正后为 1。 |
| `negative_curled_circle` | 给定系数值 a⁻¹ 和 writhe −1，校正后为 1。 |
| `loopFactor` | 对显式单位 a、z 定义 z⁻¹(a+a⁻¹)−1。 |
| `circle_sum_skein` | 上述给定系数满足 a+a⁻¹=z(1+loopFactor a z)。 |

前三项没有构造或识别几何圆。最后一项使用额外前提 `z : Rˣ`，仅证明给定系数的和式恒等式，不证明任意图增加一个分离圆时的乘法定理。可逆条件不会被从例子推广到核心 RI 定理。

公式中的减一由

\[
a+a^{-1}=z(1+\delta_F)
\quad\Longrightarrow\quad
\delta_F=z^{-1}(a+a^{-1})-1
\]

直接决定。官方作者 PDF 的印刷第 422 页相邻正文出现加一，但第 423 页 Figure 4(1) 的图解关系及上述代数推出减一。本项目使用减一，并记录这处原文内部不一致；这不是声称找到了出版社发布的勘误文件。

## 与 Jones 特化的边界

原文 Proposition 3.2 给出在其约定下

\[
\langle D\rangle(A)=\Lambda_D(-A^3,A+A^{-1}),\qquad
f_D(A)=F_D(-A^3,A+A^{-1}).
\]

`A+A⁻¹` 不是整数 Laurent 环中的单位。因此涉及 `z⁻¹` 的代换应先在有理函数域或适当局部化解释，再使用经典定理说明结果化简为 Laurent 多项式。本轮 Lean 没有形式化这一特化定理，也没有把 `z=A+A⁻¹` 直接当成 `ℤ[A±1]` 中的单位。

## 构建与审计

新增 3 个定义和 6 个 theorem，共 9 项公开审计声明。技术目录从 470/287 变为 **479/293**。旧 43 个 `KnotLab/*.lean` 数学模块逐字节保留，旧 470 项审计记录逐项相等；新增模块通过顶层导入、Audit 目录与正式验证脚本接入。

`circle_normalization` 的实际公理集为 `propext`，其余 5 个新 theorem 为 `propext`、`Quot.sound`。项目仍使用原来的标准公理白名单 `propext`、`Classical.choice`、`Quot.sound`；没有新增自定义公理、opaque 声明、`sorry` 或 `admit`。

`Audit.lean` 从实际 Lean 环境读取类型、源码模块、声明种类，并分别用表达式中的常量提取类型依赖与证明/定义体依赖。它同时扫描全部项目模块声明是否含占位证明或未批准的公理/opaque。这个自动过程核对形式对象和引用结构，不能自行判断中文与 Lean 语义等价。

正式构建、精确类型、源码位置及公理见：

- `evidence/iteration-08/lean/formal-verify-kauffman-development.log`
- `evidence/iteration-08/lean/development-validation.json`
- `evidence/iteration-08/lean/kauffman-declarations.json`
- `evidence/iteration-08/independent-kauffman-review.md`
- `docs/iteration-08/LEAN-VALIDATION.md`

数学源码集合 SHA-256：`ba23453e372f6e7672ebb05f0731537232801afaee1800d210f9aff6f7f77bc1`。

## 本轮没有完成的结论

一般二元 Kauffman 多项式存在唯一性、任意图上的正则同痕不变性、几何 RI/RII/RIII 识别、Jones 特化以及当前用户输入的二元多项式证书均未由本模块证明。原 Jones `curl-normalization` 仍为 B；原几何 RIII 仍为 B；六项 D 没有因此升级。

## 一手文献

Louis H. Kauffman, *An Invariant of Regular Isotopy*, Transactions of the American Mathematical Society 318(2), **1990**, 417–471，[作者官方 PDF](https://homepages.math.uic.edu/~kauffman/IRH.pdf)。

本轮核读定位：印刷第 420–421 页 Lemma 2.1；第 421 页 Definition 2.2、Theorem 2.3；第 422 页 Definition 2.4、Proposition 2.5；第 423 页 Figure 4(1)；第 432 页 Proposition 3.2。一般存在唯一性证明位于第 VI 节，第 452–465 页，作为经典外部依据引用，不记为本轮本地或 Lean 完整证明。首页的 1988 年日期是收到稿件日期，不能替代正式刊年 1990。
