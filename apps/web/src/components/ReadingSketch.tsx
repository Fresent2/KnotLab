import type { ReactNode } from 'react';
import './reading-sketch.css';

export function ReadingSketch({ kind, caption, children }: { kind: string; caption: string; children?: ReactNode }) {
  return <figure className="reading-sketch" data-sketch={kind}>
    <img decoding="async" width="260" height="132" alt={caption} src={import.meta.env.BASE_URL + 'figures/reading/' + kind + '.svg'}/>
    <figcaption>{caption}{children}</figcaption>
  </figure>;
}

type Entry = { kind: string; caption: string };
const byId = new Map<string, Entry>();
function register(kind: string, caption: string, ids: string) {
  for (const id of ids.split(/\s+/)) byId.set(id, { kind, caption });
}

register('mirror','镜中图把每个路口的手性翻转。沿绳走一圈，仍会两次遇到同一个路口。','mirror mirror-jones invariant-test jones-chirality-test invariant-separation');
register('trefoil','黑白留隙给出三处交叉的上下关系。沿完整的线绕行，可核对三叶结只有一个分支。','read-diagram trefoil-jones-instance trefoil-bracket-instance trefoil-alexander-instance trefoil-eight-states');
register('rings','这是相扣的两条闭路。经过留白处时，继续沿原来那一股追线。','follow-components knot-link-components linking-matrix hopf-smith-instance hopf-surgery-homology');
register('swap','交换上下时端点位置相同，交叉的符号会反转。','crossing-arrows oriented-sign crossing-sign-reversal crossing-determinant-identity writhe writhe-sum');
register('ports','按本项目的局部端口编号，0 与 2 对置，1 与 3 对置。对置和相邻配对给出不同走法。','four-ports pd pd-relabeling opposite-port-involution projection-degeneracy projection');
register('matching','四端口有两种无交叉的平面配对。交叉平滑后沿实际接法追圈。','braid-ports ab-smoothing smoothing port-local-smoothing smoothing-circle-change boundary-matching matching-algebra braid-turnback-square tl');
register('glue','把两块窗口沿接缝拼起，从接点继续追线。走回原点才数成一圈。','r2-exterior-closure seam-component-count seam-boundary-partner seam-planarity seam-bracket-weight seam-associativity braid-layer-loops annular-state-sum port-circle-count port-annular-count smoothing-state-check r2-annular matching-closure certificate-splice certificate-sound certificate');
register('rii','同一股线连续跨过另一股两次，可以把这一对弯绕一起撤掉。窗外的四端保持原位。','r2-algebra r2-bracket r2-two-strand-bracket r2-two-strand-jones r2-two-strand r2-universal-expansion regular-isotopy local-moves r2-step bracket writhe-regular-isotopy');
register('tree','只看两处交叉，每处有 A、B 两个选择，树的四个叶子已经列尽这两个位置的状态。','state-product-expansion whole-state state-sum state-expansion-order smoothing-state-count bracket-r3-invariance');
register('weight','给第一只圈赋值 1，每多一只分离圈便乘一个圈因子 δ。','loop-weight extra-loop-normalization jones-reading-unlink iteration08-variable-unlink-and-versions');
register('curl','添一个孤立的小卷会改变交叉符号和与括号的刻度。校正时要让两处变化抵消。','curl-correction jones-normalize curl-normalization ri-normalization-compensation kauffman-ri-normalization jones-topological-invariance jones reidemeister-theorem');
register('residue','把一处 A 平滑改成 B，a−b 减 2，圈数增减 1。固定展开项编号，指数相差 0 或 −4，留在同一模 4 余类。','iteration04-variable-mod-four');
register('oriented','两条线都向下。擦去交叉，入端各接一个出端。把全图这样平滑，再数所得的定向圈。','iteration04-variable-oriented-state');
register('half','两行刻度相差半格。换成 Jones 的变量后，单结的幂在整数格上，偶数分支的链落在半整数格上。','iteration04-variable-exponents iteration04-variable-standard jones-knot-exponent-integrality jones-variable');
register('laurent','沿轴平移所有项对应同乘一个单项式，项间的距离保留。对照多项式时还要核对整体符号。','alex-unit alexander-unit-normalization laurent-integer-units jones-term-trace alexander-knot-symmetry');
register('skein','保留窗外接法，窗内取两种交叉及顺箭头的平滑。三幅整图共同进入局部关系。','jones-reading-skein');
register('four','四图的窗口完全相同。两个交叉交换上下，另外两图把相邻端口平滑接起。','kauffman-two iteration08-variable-kauffman-specialization iteration08-variable-trefoil-source-check');
register('braid','从上往下逐层追踪。连着交换的绳股可以回到原来的端点位置。','braid braid-r3 braid-permutation-count burau-braid-relation cut-braid');
register('closure','左边两股交换一次再闭合，右边直接闭合。外面的接线相同，所得分支数不同。','burau-alexander-closure');
register('matrix','选取一行和一列，对应位置分别相乘再相加，得到乘积中的一个格子。','generator-block row-column burau-product burau-inverse-block alexander-fixed-vector');
register('cofactor','虚线标出要删的行和列。框里留下的是一个方阵，取它的行列式再按约定归一化。','alex-minor fox-alexander-matrix alexander-cofactor-theorem alexander-matrix trefoil-fox-cofactor figure-eight-fox-cofactor');
register('bands','两片定向圈所围的盘，以三个原交叉所给的扭带相连。这是三叶结的一张张面。','seifert-circle-band-euler seifert-alexander-formula seifert-determinant-reciprocity seifert-matrix-check');
register('levels','每层都有同样的门。记住路径的起层和终层，便能区别一段闭路怎样提升到覆盖里。','covering-space-classification regular-cover-deck-group alexander-cover-chain-model alexander-module alexander-boundary-kernel-basis alexander');
register('meridian','黑点代表绳的截面，小圈绕它一周。沿不同弧选取这样的圈可以把图读成生成元。','diagram-wirtinger wirtinger-trefoil wirtinger-presentation wirtinger-redundant-relation wirtinger-abelianization trefoil-group trefoil-abelianization trefoil-presentation-equivalence');
register('torus','边界环面上有两条不同方向的闭路，一条绕管口，另一条沿管身走一周。','exterior-peripheral meridian-longitude torus-boundary knot-exterior torus-fundamental-group solid-torus-fundamental-group ambient-isotopy-complement-homeomorphism');
register('slope','把矩形的对边粘起。图中的路横走一周、纵走两周，断在边上的两段实际连着。','primitive-slopes primitive-slope primitive-torus-embedding');
register('surgery','填入实心环面后，指定的边界曲线成为盘的边，在基本群里可以缩掉。','dehn-filling-group dehn-filling surgery-group dehn-homology-examples dehn-surgery-homology unknot-zero-surgery meridian-filling-sphere surgery-trace');
register('rings','相扣两环之间的交叉提供链数，框架手术的矩阵以链数为非对角项。','framed-link-homology handle-slide');
register('fox','把词切成 u、v 两段。数 v 里的贡献，要把已走过的前缀 u 一起带上。','fox-calculus group-ring fox-derivative fox-product-rule fox-fundamental-identity fox-wirtinger-row abelianized-fox-generator-rules abelianized-fox-product-rule abelianized-fox-inverse-rule abelianized-fox-fundamental-identity fox-row-sum-zero fox-certificate-soundness fox-relator-consequence');
register('word','走过 b 又沿 b 的反向回来，中间可以约掉，之前走过的 a 仍在。','free-groups free-group free-word-normal-form free-group-universal-property abelianized-fox-free-cancellation fox-free-group-descent fox-free-cancellation');
register('loops','两条闭路共用一个基点。列出生成元后，还须指明哪些沿路拼成的词成为关系。','group-presentations group-presentation based-loops presentation-universal-property integer-presentation-abelianization van-kampen loops-and-gluing');
register('matrix','把生成元排为列，将各关系的净指数排为行。整数行列变换用来读自由部分与挠部分。','abelianization-homology abelianization-h-one smith-cokernel-decomposition smith-normal-form surgery-homology singular-surgery-homology');
register('attached','把空间分成有公共部分的两块，粘合时需要共同部分映入两边的信息。','mayer-vietoris-sequence');

const subjects: [RegExp,string][] = [
  [/模\s*4|同余类/u,'iteration04-variable-mod-four'],[/有向平滑|Seifert平滑/iu,'iteration04-variable-oriented-state'],
  [/Fox|福克斯/iu,'fox-calculus'],[/余子式|删行|删列/u,'alex-minor'],[/亏格|扭带|Seifert矩阵/iu,'seifert-alexander-formula'],
  [/整数幂|半整数/u,'jones-variable'],[/镜像|手性/u,'mirror'],[/卷曲|扭数/u,'curl-correction'],
  [/斜率|互素/u,'primitive-slopes'],[/实心环面|填充/u,'dehn-filling'],[/经线|纬线/u,'meridian-longitude'],
  [/基本群|呈示/u,'group-presentations'],[/覆盖|甲板变换/u,'covering-space-classification'],[/交换化|Smith/iu,'abelianization-homology'],
  [/辫关系|闭辫/u,'braid'],[/平滑|端口配对/u,'ab-smoothing'],[/状态|态和/u,'state-sum'],
  [/矩阵|行乘列/u,'row-column'],[/圈因子|无链接/u,'loop-weight'],[/三叶结/u,'read-diagram']
];
export function illustrationFor(id: string, title = '', parent = ''): Entry | undefined {
  const match = subjects.find(([pattern]) => pattern.test(title));
  return byId.get(id) ?? (match && byId.get(match[1])) ?? byId.get(parent);
}
