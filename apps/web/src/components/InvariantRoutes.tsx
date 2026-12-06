import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowDown, ArrowRight, BookOpen, ChevronLeft, ChevronRight, Download, Link2, RefreshCw } from 'lucide-react';
import { crossingSign } from '../../../../packages/knot-model/diagram';
import { knowledgeHref, type KnowledgeSection } from '../../../../packages/knowledge-engine/knowledge';
import { courseHref } from '../../../../packages/knowledge-engine/curriculum';
import { theoremFor, theoremHref } from '../../../../packages/knowledge-engine/theorems';
import type { FoxAlexanderResult } from '../../../../packages/polynomial-engine/fox-alexander';
import { useDrawingCalculation } from '../use-drawing-calculation';
import { DiagramView, SmoothingSketch, SmoothingStateView } from './DiagramView';
import { DrawingFoxCertificate } from './DrawingFoxCertificate';
import { MathText, Polynomial } from './MathText';
import { SourceReferences } from './SourceReferences';
import { bivariateLatex, canonicalInvariantTrefoil, invariantArcGroups, INVARIANT_CONVENTION_CLARIFICATION, KAUFFMAN_PORTS,
  kauffmanCurlExample, kauffmanExtraCircleFactor, originalMinorCell } from './invariant-route-model';
import { fitInvariantProjection, invariantStatePage, INVARIANT_STATE_PAGE_SIZE, type InvariantDrawingInput } from './drawing-invariant-input';
import './invariant-routes.css';

type InvariantRoute = 'jones' | 'alexander' | 'kauffman' | 'history';
export interface InvariantRoutesProps {
  history?: ReactNode;
  initialRoute?: InvariantRoute;
  onLearn?: (id: string, section?: KnowledgeSection) => void;
  onLesson?: (id: string) => void;
  onTheorem?: (id: string) => void;
  drawingInput?: InvariantDrawingInput;
  onDrawing?: () => void;
}
const jonesSteps = ['A / B 平滑', '八个状态', '相加得 bracket', '方向与归一化', '换成 Jones 的 t'];
const alexanderSteps = ['生成弧与关系字', '逐字 Fox 微分', 'Alexander 矩阵', '取一个余子式', '行列式与单位', '核验这次计算'];
const routeLabels: Record<InvariantRoute, string> = { jones: 'Jones 路线', alexander: 'Alexander 路线', kauffman: '二元 Kauffman', history: '历史与关系' };
const rememberKey = 'knotlab-invariant-routes-v1';
type ReadingPosition = { route: InvariantRoute; jones: number; alexander: number; state: number; crossing: number; generator: number | null };
const initialPosition: ReadingPosition = { route: 'jones', jones: 0, alexander: 0, state: 0, crossing: 0, generator: null };
function rememberedPosition(): ReadingPosition {
  const fallback = initialPosition;
  try {
    const parsed: unknown = JSON.parse(sessionStorage.getItem(rememberKey) ?? 'null');
    if (!parsed || typeof parsed !== 'object') return fallback;
    const p = parsed as Partial<ReadingPosition>;
    const bounded = (n: unknown, max: number) => Number.isInteger(n) && Number(n) >= 0 && Number(n) <= max ? Number(n) : 0;
    return { route: p.route && Object.hasOwn(routeLabels, p.route) ? p.route : 'jones', jones: bounded(p.jones, 4), alexander: bounded(p.alexander, 5),
      state: bounded(p.state, 7), crossing: bounded(p.crossing, 2), generator: p.generator === null || p.generator === undefined ? null : bounded(p.generator, 2) };
  } catch { return fallback; }
}

function EvidenceLinks({ definition, theorem, lesson, onLearn, onTheorem, onLesson }: InvariantRoutesProps & {
  definition: string; theorem?: string; lesson?: string;
}) {
  const registered = theorem ? theoremFor(theorem) : undefined;
  return <nav className="ir-evidence-links" aria-label="本步定义与证明">
    <a href={knowledgeHref(definition)} onClick={event => { if (onLearn) { event.preventDefault(); onLearn(definition); } }}><BookOpen size={14} /> 定义与约定</a>
    {theorem && <a href={theoremHref(theorem)} onClick={event => { if (onTheorem) { event.preventDefault(); onTheorem(theorem); } }}>
      <Link2 size={14} /> 定理、证明与 Lean {registered && <span className="ir-evidence-status">{registered.status}</span>}</a>}
    {lesson && <a href={courseHref(lesson)} onClick={event => { if (onLesson) { event.preventDefault(); onLesson(lesson); } }}>阅读课程</a>}
  </nav>;
}

function StepNavigation({ steps, value, onChange, name }: { steps: string[]; value: number; onChange: (step: number) => void; name: string }) {
  return <nav className="ir-step-nav" aria-label={`${name}步骤`}>
    {steps.map((label, index) => <button type="button" key={label} className={value === index ? 'active' : ''}
      aria-current={value === index ? 'step' : undefined} onClick={() => onChange(index)}><span>{index + 1}</span>{label}</button>)}
  </nav>;
}

function StepFooter({ step, total, onChange }: { step: number; total: number; onChange: (value: number) => void }) {
  return <div className="ir-step-footer"><button type="button" disabled={step === 0} onClick={() => onChange(step - 1)}><ChevronLeft size={15} /> 上一步</button>
    <span>{step + 1} / {total}</span><button type="button" disabled={step === total - 1} onClick={() => onChange(step + 1)}>下一步 <ChevronRight size={15} /></button></div>;
}

function StatePages({ count, page, onPage, label = '状态分页' }: { count: number; page: number; onPage: (page: number) => void; label?: string }) {
  const window = invariantStatePage(count, page);
  if (window.pages === 1) return null;
  return <nav className="ir-state-pages" aria-label={label}>
    <button type="button" disabled={window.page === 0} onClick={() => onPage(window.page - 1)}>上一页</button>
    <label>第 <select aria-label={`${label}页码`} value={window.page} onChange={event => onPage(Number(event.target.value))}>
      {Array.from({ length: window.pages }, (_, index) => <option key={index} value={index}>{index + 1}</option>)}
    </select> / {window.pages} 页</label>
    <button type="button" disabled={window.page + 1 === window.pages} onClick={() => onPage(window.page + 1)}>下一页</button>
    <span>{window.start + 1}–{window.end} / {count}；全部状态保留在下载账本中</span>
  </nav>;
}

/** The four panels share these exact outside paths and boundary points. */
export function KauffmanLocalFigure({ kind, oriented = false }: { kind: 'over02' | 'over13' | 'zero' | 'infinity'; oriented?: boolean }) {
  const marker = useId().replace(/:/g, '');
  const cross = kind === 'over02' || kind === 'over13';
  const over = kind === 'over02' ? 'M 44 136 L 136 44' : 'M 136 136 L 44 44';
  const under = kind === 'over02' ? 'M 136 136 L 99 99 M 81 81 L 44 44' : 'M 44 136 L 81 99 M 99 81 L 136 44';
  const title = kind === 'over02' ? '对径股零到二在上' : kind === 'over13' ? '对径股一到三在上' : kind === 'zero' ? '零一、二三配对' : '零三、一二配对';
  return <svg className="ir-kauffman-svg" viewBox="0 0 180 180" role="img" aria-label={`${title}；盘外接线相同`} data-kind={kind}>
    <title>{`${title}；共同的盘外配对为零三、一二`}</title>
    <defs><marker id={marker} markerWidth="6" markerHeight="6" refX="4.7" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0,0 L5,3 L0,6" fill="none" stroke="currentColor" strokeWidth="1.2" /></marker></defs>
    <circle cx="90" cy="90" r="65" className="ir-local-disk" />
    <g className="ir-outside" data-testid="kauffman-outside" fill="none"><path d="M136 44 C184 48 184 132 136 136" /><path d="M44 136 C-4 132 -4 48 44 44" /></g>
    <g className="ir-local-strands" fill="none">
      {cross ? <><path d={under} /><path d={over} /></> : kind === 'zero'
        ? <><path d="M136 44 Q90 75 44 44" /><path d="M44 136 Q90 105 136 136" /></>
        : <><path d="M136 44 Q105 90 136 136" /><path d="M44 136 Q75 90 44 44" /></>}
      {oriented && cross && <g className="ir-curl-arrows" markerEnd={`url(#${marker})`}><path d="M58 122 L71 109" /><path d="M122 122 L109 109" /><path d="M170.56 76.96 C171.52 81.2 172 85.6 172 90" /><path d="M8 90 C8 94.4 8.48 98.8 9.44 103.04" /></g>}
    </g>
    {KAUFFMAN_PORTS.map(([x, y], index) => <g key={index}><circle cx={x} cy={y} r="3" className="ir-port" /><text x={x + (x > 90 ? 7 : -7)} y={y + (y > 90 ? 13 : -7)} textAnchor={x > 90 ? 'start' : 'end'}>{index}</text></g>)}
  </svg>;
}

function KauffmanRoute(props: InvariantRoutesProps) {
  const [curl, setCurl] = useState<-1 | 0 | 1>(1);
  const circleMarker = useId().replace(/:/g, '');
  const example = kauffmanCurlExample(curl);
  return <section className="ir-kauffman" aria-label="二元 Kauffman 的定义与卷曲计算">
    <div className="ir-section-heading"><span className="ir-kicker">先分清两个名字</span><h2>二元 Kauffman 多项式，不等于 Kauffman bracket</h2></div>
    <p><MathText>{String.raw`\langle D\rangle`}</MathText> 是 Jones 路线中的单变量态和。这里的 <MathText>{String.raw`\Lambda_D(a,z)`}</MathText> 使用另一组局部规则；乘上 writhe 校正后，得到二元的 <MathText>{'F_D(a,z)'}</MathText>。</p>
    <div className="ir-equation"><MathText>{String.raw`\Lambda_{\bigcirc}=1,\qquad \Lambda_{\text{curl}+}=a\Lambda_D,\qquad\Lambda_{\text{curl}-}=a^{-1}\Lambda_D`}</MathText></div>
    <div className="ir-four-diagrams" aria-label="相同盘外接线的四图关系">
      {([{ kind: 'over02', label: '交叉图 +', formula: String.raw`\Lambda_+` }, { kind: 'over13', label: '交叉图 −', formula: String.raw`\Lambda_-` },
        { kind: 'zero', label: '平滑 0', formula: String.raw`\Lambda_0` }, { kind: 'infinity', label: '平滑 ∞', formula: String.raw`\Lambda_\infty` }] as const).map(item =>
        <figure key={item.kind}><KauffmanLocalFigure kind={item.kind} /><figcaption>{item.label} · <MathText>{item.formula}</MathText></figcaption></figure>)}
    </div>
    <div className="ir-equation"><MathText>{String.raw`\Lambda_++\Lambda_-=z(\Lambda_0+\Lambda_\infty)`}</MathText></div>
    <p>四图只有虚线盘内不同。边界端口按逆时针记为 0、1、2、3，盘外始终连接 (0,3) 与 (1,2)。这是<strong>无向局部关系</strong>，平滑图不强加原交叉的入出箭头。若交叉图沿 2→0、3→1 取向，上穿 (0,2) 对应 +，上穿 (1,3) 对应 −。</p>
    <p>系数取在 <MathText>{String.raw`\mathbb Z[a^{\pm1},z^{\pm1}]`}</MathText>；下面解出额外圆因子时使用了 z 可逆。</p>
    <details className="ir-details"><summary>沿相同盘外接线闭合后，为什么出现额外圆因子？</summary>
      <p>两个交叉图各是一个卷曲圆；平滑 0 闭合成一个圆，平滑 ∞ 闭合成两个圆。把这四个完整图代入局部关系：</p>
      <div className="ir-equation"><MathText>{String.raw`a+a^{-1}=z(1+\delta_F),\qquad\delta_F=` + bivariateLatex(kauffmanExtraCircleFactor())}</MathText></div>
      <p>这里的 <MathText>{String.raw`\delta_F=(a+a^{-1})/z-1`}</MathText> 是二元的额外圆因子。Jones bracket 使用的 <MathText>{String.raw`\delta=-A^2-A^{-2}`}</MathText> 是不同公式。</p>
    </details>
    <h3>亲手核对：单圆与正、负卷曲</h3>
    <div className="ir-choice-row" role="group" aria-label="二元卷曲例子">{([0, 1, -1] as const).map(value => <button type="button" key={value} aria-pressed={curl === value} onClick={() => setCurl(value)}>{value === 0 ? '无卷曲单圆' : value === 1 ? '正卷曲' : '负卷曲'}</button>)}</div>
    <div className="ir-curl-example">
      <div className="ir-curl-figure">{curl === 0 ? <svg viewBox="0 0 180 180" role="img" aria-label="有向的无卷曲单圆"><defs><marker id={circleMarker} markerWidth="6" markerHeight="6" refX="4.7" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0,0 L5,3 L0,6" fill="none" stroke="currentColor" strokeWidth="1.2" /></marker></defs><circle cx="90" cy="90" r="57" fill="none" stroke="currentColor" strokeWidth="4" /><path d="M147 90 A57 57 0 0 1 143.562 109.495" fill="none" stroke="currentColor" strokeWidth="1.7" markerEnd={`url(#${circleMarker})`} /></svg> : <KauffmanLocalFigure kind={curl === 1 ? 'over02' : 'over13'} oriented />}</div>
      <ol className="ir-curl-ledger" data-testid="kauffman-curl-ledger">
        <li>从单圆开始：<MathText>{String.raw`\Lambda_{\bigcirc}=` + bivariateLatex(example.circle)}</MathText>。</li>
        <li>{curl === 0 ? '没有卷曲因子' : curl === 1 ? '应用正卷曲律' : '应用负卷曲律'}：<MathText>{String.raw`\Lambda_D=` + bivariateLatex(example.regular)}</MathText>。</li>
        <li>按有向上穿、下穿读符号：<MathText>{`w(D)=${example.writhe}`}</MathText>。</li>
        <li>乘校正项：<MathText>{String.raw`a^{-w(D)}=` + bivariateLatex(example.correction)}</MathText>。</li>
        <li><MathText>{String.raw`F_D=a^{-w(D)}\Lambda_D=(` + bivariateLatex(example.correction) + ')(' + bivariateLatex(example.regular) + ')=' + bivariateLatex(example.normalized)}</MathText>。</li>
      </ol>
    </div>
    <p className="ir-scope">{example.scope} 上面的有向卷曲沿 2→0、3→1 行进；取行列式 det(上穿方向, 下穿方向) 读正负。一般 <MathText>{String.raw`\Lambda`}</MathText> 的存在与正则同痕不变性是另一个定理，不能由三个小例子代替。</p>
    <EvidenceLinks {...props} definition="kauffman-two" theorem="kauffman-ri-normalization" />
    <h3>它怎样联系 Jones？</h3>
    <div className="ir-equation"><MathText>{String.raw`a=-A^3,\quad z=A+A^{-1},\qquad F_D(-A^3,A+A^{-1})=f_D(A),\quad A=t^{-1/4}`}</MathText></div>
    <p>这是所引文献给出的 Jones 特化，单圆均归一化为 1，并使用同一有向图的 writhe。由于 <MathText>{'A+A^{-1}'}</MathText> 不是整数 Laurent 环中的单位，先在有理函数域 <MathText>{String.raw`\mathbb Q(A)`}</MathText> 或把它变为可逆元的局部化中解释代换；经典定理保证化简后落回 Laurent 多项式。Alexander 在本页由同图的 Wirtinger–Fox 链独立得到；这里没有把它标成二元 Kauffman 的特化。</p>
    <SourceReferences references={[
      { sourceId: 'kauffman-regular-isotopy-1990', locator: '印刷第 421–423 页，Definition 2.2、Theorem 2.3、Definition 2.4、Proposition 2.5、Figure 4', supports: '二元正则同痕多项式的局部关系、单圆值、卷曲律、writhe 校正及额外圆因子。' },
      { sourceId: 'kauffman-regular-isotopy-1990', locator: '印刷第 432 页（PDF 第 17 页），Proposition 3.2', supports: '在此归一化下代入 a=−A³、z=A+A⁻¹得到 Jones 的归一化 bracket。' },
    ]} />
  </section>;
}

function FoxMatrix({ result, minor, selectedRow, selectedColumn, select }: { result: FoxAlexanderResult; minor?: boolean;
  selectedRow: number; selectedColumn: number | null; select: (row: number, column: number) => void }) {
  const matrix = minor ? result.minor : result.matrix;
  const columns = result.presentation.generators.map((_, index) => index).filter(index => !minor || index !== result.deletedColumn);
  return <div className="ir-table-scroll"><table className="ir-matrix" aria-label={minor ? '选定的 Alexander 余子式' : '完整 Alexander 矩阵'}>
    <thead><tr><th scope="col">关系 / 生成元</th>{columns.map(column => <th key={column} scope="col"><button type="button" aria-label={`定位生成弧 x${column + 1}`} onClick={() => select(selectedRow, column)}><MathText>{`x_{${column + 1}}`}</MathText></button></th>)}</tr></thead>
    <tbody>{matrix.map((row, i) => { const originalRow = minor ? originalMinorCell(result, i, 0).row : i;
      return <tr key={originalRow} className={originalRow === selectedRow ? 'selected-row' : ''}><th scope="row"><button type="button" onClick={() => select(originalRow, selectedColumn ?? 0)}>C{result.presentation.relations[originalRow].crossing + 1}</button></th>
        {row.map((entry, j) => { const column = columns[j]; return <td key={column} className={selectedColumn === column ? 'selected-column' : ''}>
          <button type="button" aria-label={`${minor ? '余子式' : '矩阵'} C${result.presentation.relations[originalRow].crossing + 1} x${column + 1}`} aria-pressed={originalRow === selectedRow && column === selectedColumn}
            onClick={() => select(originalRow, column)}><Polynomial terms={entry} variable="t" /></button></td>; })}</tr>;
    })}</tbody>
  </table></div>;
}

function ZeroCrossingFoxRoute({ fox, reference, step, setStep, ...proofProps }: InvariantRoutesProps & {
  fox: FoxAlexanderResult; reference: ReturnType<typeof canonicalInvariantTrefoil>; step: number; setStep: (step: number) => void;
}) {
  return <section aria-label="同图 Alexander 计算路线" data-testid="ir-zero-crossing-fox">
    <StepNavigation steps={alexanderSteps} value={step} onChange={setStep} name="Alexander" />
    <article className="ir-step-content"><span className="ir-kicker">Alexander · 零交叉单圆边界情形</span><h2>{alexanderSteps[step]}</h2>
      {step === 0 && <><p>这张有效单分支平面图没有交叉，整个有向圆就是生成弧 x₁。没有交叉关系，也没有隐含的 C1。</p>
        <div className="ir-equation"><MathText>{fox.presentation.presentationLatex}</MathText></div>
        <p>{INVARIANT_CONVENTION_CLARIFICATION}</p><EvidenceLinks {...proofProps} definition="wirtinger-presentation" theorem="wirtinger-presentation" /></>}
      {step === 1 && <><p>关系列表为空，因此没有需要逐字求导的关系字，也没有正、负字母的前缀贡献。不能凭空添加一个零关系。</p><EvidenceLinks {...proofProps} definition="fox-derivative" theorem="abelianized-fox-product-rule" /></>}
      {step === 2 && <><p>完整 Fox 矩阵有 0 个关系行、1 个生成元列，即 0×1 矩阵。其转置给出零二边界。循环覆盖链的一边界是乘以 t−1；在整数 Laurent 环上它是单射，所以绝对一阶同调为零模。</p>
        <div className="ir-equation"><MathText>{String.raw`C_2=0,\quad C_1=\Lambda\xrightarrow{\ t-1\ }C_0=\Lambda,\qquad H_1=0`}</MathText></div>
        <EvidenceLinks {...proofProps} definition="alexander-matrix" theorem="alexander-cover-chain-model" /></>}
      {step === 3 && <><p>没有关系行可删，账本中的 deletedRow 为 null。去除唯一生成元列后得到 0×0 方阵。数学上这里独立规定零模的阶理想为整个环，生成元的单位类记为 1；不把空数组当作未说明的拓扑论证。</p><EvidenceLinks {...proofProps} definition="alexander-cofactor-theorem" theorem="alexander-cofactor-theorem" /></>}
      {step === 4 && <><p>空方阵行列式定义为 1，这是行列式乘法的零阶约定。本次账本没有“首行展开”项，选取规范单位 1，得到平凡结的 Alexander 多项式 1。</p>
        <dl className="ir-ledger"><div><dt>0×0 行列式</dt><dd><Polynomial terms={fox.raw} variable="t" /></dd></div><div><dt>规范单位</dt><dd><Polynomial terms={[[fox.shift, String(fox.sign)]]} variable="t" /></dd></div><div><dt>规范化 Alexander</dt><dd><Polynomial terms={fox.normalized} variable="t" /></dd></div></dl>
        <EvidenceLinks {...proofProps} definition="alexander-unit-normalization" theorem="alexander-unit-normalization" /></>}
      {step === 5 && <><p>提交当前单圆图、一个生成元、空关系／矩阵、0×0 余子式及单位 1。检查器接受仍是一次必须实际取得的前提；没有可改动的非零矩阵系数，所以此边界情形不显示系数反例按钮。</p>
        <DrawingFoxCertificate drawing={reference.drawing} inputKey={reference.inputKey} result={fox} />
        <EvidenceLinks {...proofProps} definition="fox-derivative" theorem="fox-certificate-soundness" /></>}
    </article><StepFooter step={step} total={alexanderSteps.length} onChange={setStep} />
  </section>;
}

export function InvariantRoutes(props: InvariantRoutesProps) {
  const fixed = useMemo(canonicalInvariantTrefoil, []);
  const [source, setSource] = useState<'reference' | 'drawing'>(props.drawingInput ? 'drawing' : 'reference');
  const positions = useRef(new Map<string, ReadingPosition>());
  useLayoutEffect(() => { if (props.drawingInput) setSource('drawing'); }, [props.drawingInput?.intent]);
  const editable = source === 'drawing' ? props.drawingInput : undefined;
  const key = source === 'drawing' ? `drawing:${editable?.intent ?? 'none'}` : 'reference';
  const reference = editable?.current ? editable : fixed;
  return <div className="ir-input-workbench">
    <section className="ir-input-source" aria-label="同图推导输入来源">
      <div className="ir-choice-row"><button type="button" aria-pressed={source === 'reference'} onClick={() => setSource('reference')}>固定 12 点三叶参考</button>
        <button type="button" aria-pressed={source === 'drawing'} disabled={!props.drawingInput} onClick={() => setSource('drawing')}>自由绘图当前输入</button>
        {props.onDrawing && <button type="button" onClick={props.onDrawing}>返回编辑当前绘图</button>}</div>
      <p>{source === 'reference' ? '固定参考独立保留；要推导你自己的图，请从自由绘图工作台点击「送入同图推导」。'
        : `当前选择：自由绘图发送 #${editable?.intent ?? '—'}。改变几何、上下穿、导入或撤销后，须明确重新发送。`}</p>
    </section>
    {source === 'drawing' && !editable?.current ? <section className="invariant-routes ir-revoked" data-testid="invariant-routes" aria-label="不变量脉络工作台">
      <h1>当前绘图需要重新发送</h1><p role="status" data-testid="ir-input-revoked">{editable?.revokedReason ?? '还没有从自由绘图发送输入。'} 旧结果、选中项和 Lean 回执已撤下。</p>
      {props.onDrawing && <button type="button" onClick={props.onDrawing}>返回绘图，确认并重新发送</button>}
      <p>固定三叶参考仍可从上方独立打开；它不代表当前编辑后的输入。</p>
    </section> : <InvariantRouteCalculation key={key} {...props} reference={reference} editable={editable}
      readingPosition={positions.current.get(key)} onPosition={position => positions.current.set(key, position)} />}
  </div>;
}

function InvariantRouteCalculation(props: InvariantRoutesProps & { reference: ReturnType<typeof canonicalInvariantTrefoil>;
  editable?: InvariantDrawingInput; readingPosition?: ReadingPosition; onPosition: (position: ReadingPosition) => void }) {
  const { reference, editable } = props;
  const [position, setPosition] = useState(() => ({ ...(props.readingPosition ?? (editable ? initialPosition : rememberedPosition())), ...(props.initialRoute ? { route: props.initialRoute } : {}) }));
  const [term, setTerm] = useState<number | undefined>();
  const [letter, setLetter] = useState(0);
  const [diagramZoom, setDiagramZoom] = useState(1);
  const [statePage, setStatePage] = useState(Math.floor(position.state / INVARIANT_STATE_PAGE_SIZE)), [termPage, setTermPage] = useState(0);
  const { route: storedRoute, jones: jonesStep, alexander: alexanderStep, state: stateIndex, crossing: selected, generator } = position;
  const route = storedRoute === 'history' && !props.history ? 'jones' : storedRoute;
  const set = (patch: Partial<ReadingPosition>) => { if (patch.state !== undefined) setStatePage(Math.floor(patch.state / INVARIANT_STATE_PAGE_SIZE)); setPosition(current => ({ ...current, ...patch })); };
  const calculation = useDrawingCalculation(reference.drawing, reference.inputKey, editable ? undefined : 'trefoil');
  const launched = useRef(false);
  useEffect(() => { if (!launched.current) { launched.current = true; calculation.start(); } }, [calculation.start]);
  useLayoutEffect(() => { props.onPosition(position); }, [position, props.onPosition]);
  useEffect(() => { if (editable) return; try { sessionStorage.setItem(rememberKey, JSON.stringify(position)); } catch { /* Reading remains usable without storage. */ } }, [position, editable]);
  const result = calculation.result;
  const bracket = result?.bracket;
  const fox = result?.alexander;
  const state = bracket?.states[stateIndex];
  const fitted = useMemo(() => editable ? fitInvariantProjection(reference.projection) : { projection: reference.projection, scale: 1, center: [0, 0] }, [reference, editable]);
  const displayProjection = fitted.projection;
  const stateWindow = invariantStatePage(bracket?.states.length ?? 0, statePage);
  const visibleStates = bracket?.states.slice(stateWindow.start, stateWindow.end) ?? [];
  const arcGroups = useMemo(() => fox ? invariantArcGroups(fox) : [], [fox]);
  const relationIndex = fox?.presentation.relations.findIndex(relation => relation.crossing === selected) ?? 0;
  const relation = fox?.presentation.relations[relationIndex];
  const derivative = fox?.derivatives[relationIndex];
  const contribution = derivative?.steps[Math.min(letter, derivative.steps.length - 1)];
  const signs = reference.diagram.crossings.map(crossingSign);
  const selectedTerm = bracket?.jones.find(([exponent]) => exponent === term);
  const normalizationPower = bracket?.normalization[0]?.[0] ?? 0;
  const origin = selectedTerm && bracket?.bracket.find(([exponent]) => exponent === selectedTerm[0] - normalizationPower);
  const termStates = useMemo(() => origin && bracket ? bracket.states.flatMap((entry, index) => {
    const coefficient = entry.contribution.find(([power]) => power === origin[0]); return coefficient ? [{ entry, index, coefficient }] : [];
  }) : [], [origin, bracket]);
  const termWindow = invariantStatePage(termStates.length, termPage);
  const selectMatrix = (row: number, column: number) => { if (fox?.presentation.relations[row] && fox.presentation.generators[column]) { set({ crossing: fox.presentation.relations[row].crossing, generator: column }); setLetter(0); } };
  const selectCrossing = (index: number) => { set({ crossing: index }); setLetter(0); };
  const smooth = (choice: 'A' | 'B') => { if (state && bracket && reference.diagram.crossings[selected]) { const next = [...state.choices]; next[selected] = choice;
    set({ state: bracket.states.findIndex(entry => entry.choices.every((item, index) => item === next[index])) }); } };
  const download = () => { if (!result) return; const url = URL.createObjectURL(new Blob([JSON.stringify({ format: 'KnotLab-invariant-route-ledger', version: 1,
    input: reference.drawing, diagram: reference.diagram, inputKey: reference.inputKey, result,
    identity: { source: editable ? 'current-drawing' : 'fixed-trefoil-reference', intent: editable?.intent ?? null, sourceRevision: editable?.sourceRevision ?? null, diagramKey: reference.diagramKey },
    conventionClarification: INVARIANT_CONVENTION_CLARIFICATION,
    scope: 'Jones 与 Fox 使用这份输入在同一次 Worker 调用中的同一个 Diagram 计算；多分支只提供 Jones。导出文件不代表 Lean 已接受。' }, null, 2) + '\n'], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = url; link.download = 'KnotLab-invariant-route-ledger.json'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); };
  const proofProps = { onLearn: props.onLearn, onLesson: props.onLesson, onTheorem: props.onTheorem };
  const stepsJones = editable ? [jonesSteps[0], '全部平滑状态', ...jonesSteps.slice(2)] : jonesSteps;
  const drawingView = <DiagramView projection={displayProjection} selected={signs.length ? selected : null} directions arcLabels={false} showSigns localDirections
    onSelect={selectCrossing} arcGroups={route === 'alexander' ? arcGroups : undefined} selectedArc={generator === null ? null : `x${generator + 1}`}
    onArcSelect={id => set({ generator: Number(id.slice(1)) - 1 })} />;

  return <section aria-label="不变量脉络工作台" className="invariant-routes" data-testid="invariant-routes">
    <header className="ir-page-heading"><div><span className="ir-kicker">从一张图走到两个不变量</span><h1>不变量脉络</h1>
      <p>{editable ? '这次推导使用自由绘图明确发送的当前图。' : '保持这张有向三叶结图不变。'}沿平滑态和走向 Jones，沿关系字与 Fox 微分走向 Alexander。</p></div>
      <a href={courseHref('read-diagram')} onClick={event => { if (props.onLesson) { event.preventDefault(); props.onLesson('read-diagram'); } }}><BookOpen size={16} /> 先学会读图</a></header>
    <nav className="ir-route-tabs" aria-label="不变量路线">{(Object.keys(routeLabels) as InvariantRoute[]).filter(name => name !== 'history' || props.history).map(name => <button type="button" key={name}
      aria-pressed={route === name} className={route === name ? 'active' : ''} onClick={() => set({ route: name })}>{routeLabels[name]}</button>)}</nav>
    {route === 'history' && props.history ? props.history : route === 'kauffman' ? <>{editable && <p className="ir-scope" data-testid="ir-kauffman-reference-only">这里继续展示独立的单圆／卷曲规则与文献三叶参考。没有为这次自由绘图求二元 F；Jones 与 Fox 的当前结果不能充当二元 F 的答案。</p>}<KauffmanRoute {...proofProps} /></> : <div className="ir-workspace">
      <aside className="ir-shared-diagram" aria-label={editable ? '两条路线共用的当前有向图' : '两条路线共用的有向三叶结图'}>
        <div className="ir-section-heading"><span className="ir-kicker">共同输入 D</span><h2>{editable ? '当前有向图' : '同一张有向三叶结'}</h2></div>
        <p className="ir-input-identity" data-testid="ir-input-identity">{editable ? `自由绘图发送 #${editable.intent} · 输入版本 ${editable.sourceRevision} · ${reference.drawing.name}` : '固定 12 点三叶参考'}<br />{reference.drawing.components.reduce((count, component) => count + component.points.length, 0)} 点 · {reference.diagram.crossings.length} 交叉 · {reference.drawing.components.length} 分支</p>
        {reference.drawing.components.length !== 1 && <p className="ir-scope" role="status">当前输入是 {reference.drawing.components.length} 分支链环：Jones 可计算，Fox–Alexander 只支持单结，因此本次没有 Alexander 结果或 Fox 证书。</p>}
        {editable ? <><div className="ir-diagram-scroll" style={{ '--ir-zoom': diagramZoom } as CSSProperties}>{drawingView}</div>
          <div className="ir-choice-row" role="group" aria-label="当前图面显示比例"><button type="button" disabled={diagramZoom <= 1} onClick={() => setDiagramZoom(value => Math.max(1, value - .5))}>缩小图面</button>
            <button type="button" disabled={diagramZoom >= 3} onClick={() => setDiagramZoom(value => Math.min(3, value + .5))}>放大图面</button>
            <button type="button" onClick={() => setDiagramZoom(1)}>复位图面</button><span>{Math.round(diagramZoom * 100)}%</span></div>
          <p className="ir-view-scope">放大后可在图框内滚动；这里只改变显示比例，不改输入或证书。</p></> : drawingView}
        <div className="ir-choice-row" role="group" aria-label="定位原图交叉">{signs.map((sign, index) => <button type="button" key={index} aria-pressed={selected === index} onClick={() => selectCrossing(index)}>C{index + 1} · {sign === 1 ? '+1' : '−1'}</button>)}</div>
        <p className="ir-selected" role="status" data-testid="ir-selection">{signs.length ? `当前定位 C${selected + 1}` : '当前图没有交叉'}{route === 'alexander' && generator !== null ? ` 与生成弧 x${generator + 1}` : ''}。箭头来自原图的同一全局取向。</p>
        {route === 'alexander' && fox && <div className="ir-choice-row ir-generator-buttons" role="group" aria-label="定位真实生成弧">{arcGroups.map((group, index) => <button type="button" key={group.id} aria-label={`定位生成弧 x${index + 1}`} style={{ borderColor: group.color }} aria-pressed={generator === index} onClick={() => set({ generator: index })}><span className="ir-arc-dot" style={{ background: group.color }} /><MathText>{`x_{${index + 1}}`}</MathText></button>)}</div>}
        {bracket && <dl className="ir-common-results"><div><dt>Jones</dt><dd data-testid="ir-jones-result"><Polynomial terms={bracket.jones} jones /></dd></div>
          {fox && <div><dt>Alexander</dt><dd data-testid="ir-alexander-result"><Polynomial terms={fox.normalized} variable="t" /></dd></div>}</dl>}
        <details className="ir-details"><summary>怎样确保两条路线真的使用同一图？</summary>
          <p>{editable ? '输入是本次从自由绘图发送的有界、已确认快照，未替换为教学闭辫。' : '输入是既有绘图样例中的 12 点三叶结。'}Worker 从这份有向绘图构造交叉、四端口和弧，把同一个 Diagram 对象交给 Jones 与 Fox。两个引擎都不读取导入文件中的旧答案。</p>
          <p data-testid="ir-shared-diagram-check">{fox && fox.presentation.diagramKey === reference.diagramKey ? '本次 Fox 关系字所绑定的组合图与 Jones 态和输入一致。' : result?.alexanderError ?? '等待同图计算完成。'} 各态与关系行保留当前图的实际交叉编号；无交叉时不虚构 C1。</p>
          {editable && <p>画面仅作正比例缩放与平移以放入视窗，原始控制点、上下穿、端口编号和计算输入保持不变。完整坐标与绑定键见下载账本。</p>}
          {result?.comparison && <p>固定教学案例另经闭辫算法对照：bracket {result.comparison.bracketAgrees ? '相同' : '不同'}；Alexander {result.comparison.alexanderAgrees ? '相同' : '未完成'}。此对照仅限这个已核对案例。</p>}
          <button type="button" disabled={!result} onClick={download}><Download size={14} /> 下载输入与完整计算账本</button>
          <details className="ir-input-key"><summary>查看全量输入绑定键</summary><pre>{reference.inputKey}</pre></details>
          <p>计算范围：640 点／4 分支／12 交叉；最多 4096 个 Jones 状态。Fox–Alexander 限单结；真实本机 Fox 证书另限 6 交叉、5 阶余子式、256 KiB。</p>
          <p>镜像操作切换全部上下穿，保留各分支方向。当前算法重新读取全部交叉；Jones 应按 t↦t⁻¹ 比较，Alexander 按其单位类比较。反向操作另有明确按钮，不能把一处切换称为镜像。</p>
        </details>
      </aside>
      <div className="ir-route-body">
        {!result && <section className="ir-loading" aria-live="polite"><h2>{calculation.busy ? '正在重新计算同一张图…' : calculation.cancelled ? '计算已取消' : '准备精确计算'}</h2>
          <p>Jones 使用 {2 ** reference.diagram.crossings.length} 个真实 A/B 状态；{reference.drawing.components.length === 1 ? 'Alexander 使用这张图的 Wirtinger–Fox 矩阵。' : '当前为多分支链环，Fox–Alexander 分支不适用。'}</p>
          {calculation.error && <p role="alert">{calculation.error}</p>}
          <button type="button" onClick={calculation.busy ? calculation.cancel : calculation.start}><RefreshCw size={15} />{calculation.busy ? '取消计算' : '重新计算'}</button></section>}
        {route === 'jones' && bracket && state && <section aria-label="同图 Jones 计算路线">
          <StepNavigation steps={stepsJones} value={jonesStep} onChange={value => set({ jones: value })} name="Jones" />
          <article className="ir-step-content"><span className="ir-kicker">Jones · 第 {jonesStep + 1} 步</span><h2>{stepsJones[jonesStep]}</h2>
            {jonesStep === 0 && <><p>点原图的交叉，再选 A 或 B 接法。这里只改平滑状态，原有向图 D 保持不变。</p>
              {signs.length ? <div className="ir-smoothing-choices" role="group" aria-label={`原图 C${selected + 1} 的平滑接法`}>{(['A', 'B'] as const).map(choice => <button type="button" key={choice} aria-label={`C${selected + 1} · ${choice} 平滑`} aria-pressed={state.choices[selected] === choice} onClick={() => smooth(choice)}><SmoothingSketch crossing={reference.diagram.crossings[selected]} choice={choice} numbered />C{selected + 1} · {choice} 平滑</button>)}</div>
                : <p className="ir-scope">当前零交叉图没有 A/B 局部选择，只有一个空选择状态。它保留原图全部 {state.circles} 个闭合分支，贡献为 δ 的 {state.circles - 1} 次幂。</p>}
              <div className="ir-equation"><MathText>{String.raw`\langle D\rangle=A\langle D_A\rangle+A^{-1}\langle D_B\rangle,\qquad \delta=-A^2-A^{-2}`}</MathText></div>
              <p>A/B 由上穿、下穿及四端口的固定约定决定，不是“沿箭头平滑”。有向信息在后面的 writhe 校正中使用。</p>
              <EvidenceLinks {...proofProps} definition="smoothing" theorem="smoothing-state-count" />
            </>}
            {jonesStep === 1 && <><p>{reference.diagram.crossings.length} 处交叉各有两种选择，恰好得到 {bracket.states.length} 个状态。点击任一行，下方沿全部真实弧重新画出闭合圈；列表每页最多 32 项。</p>
              <StatePages count={bracket.states.length} page={statePage} onPage={setStatePage} />
              <div className="ir-table-scroll"><table className="ir-state-table" aria-label={editable ? '当前图的全部平滑状态' : '同图的全部八个平滑状态'}><thead><tr><th>状态 {signs.map((_, index) => `C${index + 1}`).join(' ') || '（空选择）'}</th><th>a−b</th><th>圈数 k</th><th>贡献</th></tr></thead><tbody>{visibleStates.map((entry, localIndex) => { const index = stateWindow.start + localIndex; return <tr key={index} className={stateIndex === index ? 'active' : ''}><th scope="row"><button type="button" aria-pressed={stateIndex === index} onClick={() => set({ state: index })}>{entry.choices.join('') || '空选择'}</button></th><td>{entry.aMinusB}</td><td>{entry.circles}</td><td><button type="button" onClick={() => set({ state: index })}><Polynomial terms={entry.contribution} /></button></td></tr>; })}</tbody></table></div>
              <EvidenceLinks {...proofProps} definition="bracket" theorem="smoothing-state-count" />
            </>}
            {jonesStep === 2 && <><p>按下方状态顺序逐项累加。某一项中出现相同 A 次幂时，整数系数精确相加。</p>
              <StatePages count={bracket.states.length} page={statePage} onPage={setStatePage} />
              <div className="ir-choice-row" role="group" aria-label="选择态和的累加位置">{visibleStates.map((entry, localIndex) => { const index = stateWindow.start + localIndex; return <button type="button" key={index} aria-pressed={stateIndex === index} onClick={() => set({ state: index })}>{entry.choices.join('') || '空选择'}</button>; })}</div>
              <dl className="ir-ledger"><div><dt>之前的和</dt><dd><Polynomial terms={bracket.partialSums[stateIndex - 1] ?? []} /></dd></div><div><dt>加上 {state.choices.join('')}</dt><dd><Polynomial terms={state.contribution} /></dd></div><div><dt>累加到第 {stateIndex + 1} 项</dt><dd data-testid="ir-partial-sum"><Polynomial terms={bracket.partialSums[stateIndex]} /></dd></div><div><dt>全部相加的 bracket</dt><dd><Polynomial terms={bracket.bracket} /></dd></div></dl>
              <EvidenceLinks {...proofProps} definition="bracket" theorem="state-expansion-order" />
              <p className="ir-scope">有限状态求和与展开顺序是本步的依据。项目另有闭辫接线的态和形式证明；它的输入是闭辫模型，本页这张自由绘图与该形式模型的逐端口接口没有自动闭合。</p>
              <EvidenceLinks {...proofProps} definition="bracket" theorem="annular-state-sum" />
            </>}
            {jonesStep <= 2 && <div className="ir-smoothing-result"><div><h3>状态 {state.choices.join('') || '空选择'} · {state.circles} 个圈</h3><p>沿着圈号点选，核对闭合路径。</p></div>
              <SmoothingStateView projection={displayProjection} choices={state.choices} selected={signs.length ? selected : null} expectedCircles={state.circles} onSelect={selectCrossing} />
              <div className="ir-equation"><MathText>{`A^{${state.aMinusB}}\\delta^{${state.circles - 1}}=`}</MathText><Polynomial terms={state.contribution} /></div></div>}
            {jonesStep === 3 && <><p>每个符号由 <MathText>{String.raw`\det(v_{\rm over},v_{\rm under})`}</MathText> 读取。点一个符号即可在原图看到对应交叉。</p>
              <div className="ir-choice-row" role="group" aria-label="writhe 的各交叉贡献">{signs.map((sign, index) => <button type="button" key={index} aria-pressed={selected === index} onClick={() => selectCrossing(index)}>C{index + 1}：{sign === 1 ? '+1' : '−1'}</button>)}</div>
              <div className="ir-equation"><MathText>{`w(D)=${signs.map(sign => sign === 1 ? '1' : '(-1)').join('+') || '0'}=${bracket.writhe}`}</MathText></div>
              <dl className="ir-ledger"><div><dt>bracket</dt><dd><Polynomial terms={bracket.bracket} /></dd></div><div><dt><MathText>{String.raw`(-A^3)^{-w(D)}`}</MathText></dt><dd><Polynomial terms={bracket.normalization} /></dd></div><div><dt><MathText>{String.raw`f_D(A)=(-A^3)^{-w(D)}\langle D\rangle`}</MathText></dt><dd><Polynomial terms={bracket.jones} /></dd></div></dl>
              <p>这一步抵消 RI 卷曲造成的 bracket 因子。要断言对任意同痕都不变，还需全部局部不变性及 Reidemeister 定理；下面的证明页会区分这些依赖的完成范围。</p>
              <EvidenceLinks {...proofProps} definition="writhe" theorem="jones-topological-invariance" />
            </>}
            {jonesStep === 4 && <><p>代入 <MathText>{'A=t^{-1/4}'}</MathText>。每个 A 指数 m 变为 t 指数 −m/4，系数不变；点击任一项追溯其来处。</p>
              <div className="ir-term-buttons" role="group" aria-label="Jones 逐项换元">{bracket.jones.map(entry => <button type="button" key={entry[0]} aria-pressed={term === entry[0]} onClick={() => { setTerm(entry[0]); setTermPage(0); }}><Polynomial terms={[entry]} /><ArrowRight size={16} /><Polynomial terms={[entry]} jones /></button>)}</div>
              {selectedTerm && origin && <div className="ir-term-trace" data-testid="ir-jones-term-trace"><p><Polynomial terms={[origin]} /> 乘 <Polynomial terms={bracket.normalization} /> 得 <Polynomial terms={[selectedTerm]} />，再写成 <Polynomial terms={[selectedTerm]} jones />。</p>
                <p>这个 bracket 系数来自下列 {termStates.length} 个状态贡献。点状态可回到该态的闭合圈。</p><StatePages count={termStates.length} page={termPage} onPage={setTermPage} label="系数来源分页" /><div className="ir-choice-row">{termStates.slice(termWindow.start, termWindow.end).map(({ entry, index, coefficient }) => <button type="button" key={index} onClick={() => set({ state: index, jones: 1 })}>{entry.choices.join('') || '空选择'}：<Polynomial terms={[coefficient]} /></button>)}</div></div>}
              <div className="ir-final-result"><span>这张图的 Jones</span><Polynomial terms={bracket.jones} jones /></div>
              <EvidenceLinks {...proofProps} definition="jones-term-trace" theorem="jones-topological-invariance" />
            </>}
          </article><StepFooter step={jonesStep} total={jonesSteps.length} onChange={value => set({ jones: value })} />
        </section>}
        {route === 'alexander' && result && !fox && <p role="alert">{result.alexanderError ?? '当前 Fox 计算未完成。'}</p>}
        {route === 'alexander' && fox && fox.presentation.relations.length === 0 && <ZeroCrossingFoxRoute {...proofProps} fox={fox} reference={reference} step={alexanderStep} setStep={value => set({ alexander: value })} />}
        {route === 'alexander' && fox && relation && derivative && <section aria-label="同图 Alexander 计算路线">
          <StepNavigation steps={alexanderSteps} value={alexanderStep} onChange={value => set({ alexander: value })} name="Alexander" />
          <article className="ir-step-content"><span className="ir-kicker">Alexander · 第 {alexanderStep + 1} 步</span><h2>{alexanderSteps[alexanderStep]}</h2>
            {alexanderStep === 0 && <><p>在每次下穿处切开，沿原方向走到下次下穿；途中上穿不断开。每一整段生成弧对应一个 <MathText>{'x_i'}</MathText>。点左图彩色弧或下面的字母会定位实际路径。</p>
              <p className="ir-scope">本项目程序字母约定 <MathText>{String.raw`x_i=\mu_i^{-1}`}</MathText>，其中 <MathText>{String.raw`\mu_i`}</MathText> 是上方基点约定的几何正经线。这里用 <MathText>{String.raw`x_i\mapsto t`}</MathText> 交换化；几何正经线对应 <MathText>{'t^{-1}'}</MathText>。</p>
              <div className="ir-relation-list">{fox.presentation.relations.map((entry, index) => <button type="button" key={entry.crossing} aria-pressed={selected === entry.crossing} onClick={() => selectMatrix(index, entry.over)}><span>C{entry.crossing + 1}</span><MathText>{entry.wordLatex + '=1'}</MathText></button>)}</div>
              <div className="ir-local-relation"><h3>C{selected + 1} 的三个角色</h3><div className="ir-choice-row">{([{ label: '上穿 o', value: relation.over }, { label: '下穿进入 u', value: relation.underIn }, { label: '下穿离开 v', value: relation.underOut }]).map(role => <button type="button" key={role.label} aria-pressed={generator === role.value} onClick={() => set({ generator: role.value })}>{role.label} = <MathText>{`x_{${role.value + 1}}`}</MathText></button>)}</div>
                <div className="ir-equation"><MathText>{String.raw`r_c=o^{\varepsilon}u\,o^{-\varepsilon}v^{-1},\qquad\varepsilon=` + relation.exponent}</MathText></div></div>
              <EvidenceLinks {...proofProps} definition="wirtinger-presentation" theorem="wirtinger-presentation" />
            </>}
            {alexanderStep === 1 && <><p>Fox 微分先在非交换群环里按乘积律处理关系字，最后才令每个 <MathText>{String.raw`x_i\mapsto t`}</MathText>。它不是对已交换化为 1 的关系做普通微分。</p>
              <div className="ir-equation"><MathText>{String.raw`\partial_j(uv)=\partial_j(u)+u\partial_j(v),\quad\partial_j(x_j)=1,\quad\partial_j(x_j^{-1})=-x_j^{-1}`}</MathText></div>
              <h3>当前关系 C{selected + 1}：<MathText>{relation.wordLatex}</MathText></h3>
              <div className="ir-table-scroll"><table className="ir-fox-prefix" aria-label={`C${selected + 1} 的实际 Fox 前缀贡献`}><thead><tr><th>字母</th><th>此前前缀指数 p</th><th>贡献所在列</th><th>本字母贡献</th><th>之后指数</th></tr></thead><tbody>{derivative.steps.map((entry, index) => <tr key={index} className={letter === index ? 'active' : ''}><th scope="row"><button type="button" aria-pressed={letter === index} onClick={() => { setLetter(index); set({ generator: entry.generator }); }}><MathText>{`x_{${entry.generator + 1}}${entry.letterExponent === -1 ? '^{-1}' : ''}`}</MathText></button></th><td>{entry.prefixExponent}</td><td><button type="button" onClick={() => { setLetter(index); set({ generator: entry.generator }); }}><MathText>{`x_{${entry.generator + 1}}`}</MathText></button></td><td><button type="button" onClick={() => { setLetter(index); set({ generator: entry.generator }); }}><Polynomial terms={entry.contribution} variable="t" /></button></td><td>{entry.nextPrefixExponent}</td></tr>)}</tbody></table></div>
              {contribution && <p className="ir-selected" data-testid="ir-fox-prefix-explanation">第 {contribution.position + 1} 个字母落在 x{contribution.generator + 1} 列。此前指数 p={contribution.prefixExponent}，{contribution.letterExponent === 1 ? '正字母贡献 tᵖ' : '负字母贡献 −tᵖ⁻¹'}：<Polynomial terms={contribution.contribution} variable="t" />。</p>}
              <EvidenceLinks {...proofProps} definition="fox-derivative" theorem="abelianized-fox-product-rule" />
            </>}
            {alexanderStep === 2 && <><p>把同一生成元列的前缀贡献相加，得到每个关系的一行。点一个格子，原图同时定位该关系交叉和该生成弧。</p>
              <div className="ir-equation"><MathText>{String.raw`M_{cj}=\operatorname{ab}\!\left(\frac{\partial r_c}{\partial x_j}\right),\qquad M_c=(1-t^{\varepsilon})e_o+t^{\varepsilon}e_u-e_v`}</MathText></div>
              <FoxMatrix result={fox} selectedRow={relationIndex} selectedColumn={generator} select={selectMatrix} />
              <p>当前 C{selected + 1} 行的系数和为 <Polynomial terms={fox.rowSums[relationIndex]} variable="t" />。若同一个生成元承担多个局部角色，其贡献已经相加，不能把角色当成永远不同的列。</p>
              {generator !== null && <div className="ir-term-trace"><h3>C{selected + 1}，x{generator + 1} 这一格来自哪些字母？</h3><div className="ir-choice-row">{derivative.steps.filter(entry => entry.generator === generator).map(entry => <button type="button" key={entry.position} onClick={() => { setLetter(entry.position); set({ alexander: 1 }); }}>第 {entry.position + 1} 个字母：<Polynomial terms={entry.contribution} variable="t" /></button>)}</div></div>}
              <EvidenceLinks {...proofProps} definition="alexander-matrix" theorem="fox-wirtinger-row" />
            </>}
            {alexanderStep === 3 && <><p>当前是单分支结图。沿既有检查器的约定，固定删除最后一个关系行和最后一个生成元列：C{fox.presentation.relations[fox.deletedRow!].crossing + 1}、x{fox.deletedColumn + 1}。</p>
              <div className="ir-choice-row"><button type="button" onClick={() => selectMatrix(fox.deletedRow!, fox.deletedColumn)}>在原图定位被删除的行与列</button></div>
              {fox.minor.length ? <FoxMatrix result={fox} minor selectedRow={relationIndex} selectedColumn={generator} select={selectMatrix} /> : <p className="ir-scope">本次删行列后是 0×0 空方阵；没有可点击的格子，行列式按零阶约定为 1。</p>}
              <p>表中保留原来的 C 与 x 编号。每个格子直接来自完整矩阵，不重新编号为另一张图。</p>
              <p className="ir-scope">“这个单结的 Wirtinger 余子式代表 Alexander 多项式的单位类”依赖拓扑与表示定理。Lean 的当前计算回执验证下面的代数计算，并没有替代此一般余子式定理。</p>
              <EvidenceLinks {...proofProps} definition="alexander-cofactor-theorem" theorem="alexander-cofactor-theorem" />
            </>}
            {alexanderStep === 4 && <><p>先取所选余子式的精确行列式，再消去 <MathText>{String.raw`\pm t^k`}</MathText> 单位歧义。{fox.minor.length ? '下表是第一行展开的实际账本。' : '当前余子式为 0×0；空行列式定义为 1，没有首行展开项。'}</p>
              {fox.minor.length > 0 && <div className="ir-table-scroll"><table className="ir-determinant" aria-label="余子式行列式展开"><thead><tr><th>首行格子</th><th>符号</th><th>剩余小行列式</th><th>贡献</th></tr></thead><tbody>{fox.determinant.expansion.map(entry => { const cell = originalMinorCell(fox, 0, entry.column); return <tr key={entry.column}><td><button type="button" onClick={() => selectMatrix(cell.row, cell.column)}><Polynomial terms={entry.entry} variable="t" /></button></td><td>{entry.sign === 1 ? '+1' : '−1'}</td><td><Polynomial terms={entry.minorDeterminant} variable="t" /></td><td><button type="button" onClick={() => selectMatrix(cell.row, cell.column)}><Polynomial terms={entry.contribution} variable="t" /></button></td></tr>; })}</tbody></table></div>}
              <dl className="ir-ledger"><div><dt>原始行列式</dt><dd><Polynomial terms={fox.raw} variable="t" /></dd></div><div><dt>规范单位</dt><dd><Polynomial terms={[[fox.shift, String(fox.sign)]]} variable="t" /></dd></div><div><dt>规范化 Alexander</dt><dd><Polynomial terms={fox.normalized} variable="t" /></dd></div></dl>
              <p>乘这个单位后，直接核对 <MathText>{String.raw`\Delta(t)=\Delta(t^{-1}),\quad\Delta(1)=1`}</MathText>。实现遇到不满足条件的输入会报错，不会修改系数来凑出对称答案。</p>
              <EvidenceLinks {...proofProps} definition="alexander-unit-normalization" theorem="alexander-unit-normalization" />
            </>}
            {alexanderStep === 5 && <><p>提交的正是左图提取出的关系字、矩阵、最后行列余子式和规范单位。只有本机 Lean 对当前输入实际返回接受，下面才会显示已核验。</p>
              <DrawingFoxCertificate drawing={reference.drawing} inputKey={reference.inputKey} result={fox} allowTamper />
              <EvidenceLinks {...proofProps} definition="fox-derivative" theorem="fox-certificate-soundness" />
            </>}
          </article><StepFooter step={alexanderStep} total={alexanderSteps.length} onChange={value => set({ alexander: value })} />
        </section>}
        {result && <p className="ir-common-scope">这两条路线共享同一 Diagram，但使用不同构造。相同的不变量值也不保证两个结相同；本页没有一般结等价判定器。</p>}
      </div>
    </div>}
    <footer className="ir-page-footer"><ArrowDown size={17} /><p>选中间量看来源，再进入定义与证明页核对范围。计算结果、自然语言论证和实际 Lean 回执分别提供不同证据。</p></footer>
  </section>;
}
