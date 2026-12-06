import { useId, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, FlaskConical, RotateCcw } from 'lucide-react';
import type { SurgeryExperiment } from '../../../../packages/knowledge-engine/curriculum';
import { parseInteger, type AbelianGroup } from '../../../../packages/surgery-engine';
import { useSurgeryCalculation } from '../use-surgery-calculation';
import { MathText } from './MathText';
import { ReadingText } from './ReadingText';
import { FormalProofPanel } from './FormalProofPanel';
import { WirtingerExperiment } from './WirtingerExperiment';
import './surgery.css';

export const surgeryKinds = ['peripheral', 'wirtinger', 'dehn', 'surgery-matrix'] as const;
export const surgeryLabels: Record<SurgeryExperiment['kind'], string> = {
  peripheral: '纽结外部', wirtinger: '纽结群', dehn: 'Dehn 手术', 'surgery-matrix': '带标架链环',
};
const lessonFor = { peripheral: 'exterior-peripheral', wirtinger: 'wirtinger-trefoil', dehn: 'dehn-homology-examples', 'surgery-matrix': 'framed-link-homology' };

export function surgeryHref(config: SurgeryExperiment) {
  const params = new URLSearchParams();
  if (config.p !== undefined) params.set('p', String(config.p));
  if (config.q !== undefined) params.set('q', String(config.q));
  if (config.preset) params.set('preset', config.preset);
  if (config.framings) params.set('f', config.framings.join(','));
  return `#surgery/${config.kind}${params.size ? '?' + params : ''}`;
}
export function readSurgeryHref(hash: string): SurgeryExperiment | undefined {
  const match = /^#surgery\/(peripheral|wirtinger|dehn|surgery-matrix)(?:\?(.*))?$/.exec(hash);
  if (!match) return;
  const params = new URLSearchParams(match[2]);
  const config: SurgeryExperiment = { kind: match[1] as SurgeryExperiment['kind'] };
  for (const key of ['p', 'q'] as const) {
    const value = params.get(key);
    if (value !== null) {
      if (!/^-?\d{1,7}$/.test(value) || Math.abs(Number(value)) > 1_000_000) return;
      config[key] = Number(value);
    }
  }
  const preset = params.get('preset');
  if (preset) {
    if (!['unknot', 'trefoil', 'hopf', 'unlink'].includes(preset)) return;
    config.preset = preset as SurgeryExperiment['preset'];
  }
  const framings = params.get('f');
  if (framings) {
    const values = framings.split(',');
    if (values.length > 2 || values.some(value => !/^-?\d{1,7}$/.test(value) || Math.abs(Number(value)) > 1_000_000)) return;
    config.framings = values.map(Number);
  }
  return config;
}
export function groupLatex(group: AbelianGroup): string {
  const terms = [...group.torsion.filter(value => value > 1n).map(value => `\\mathbb Z/${value}\\mathbb Z`)];
  if (group.freeRank) terms.push(group.freeRank === 1 ? '\\mathbb Z' : `\\mathbb Z^{${group.freeRank}}`);
  return terms.join('\\oplus') || '0';
}
const matrixLatex = (matrix: bigint[][]) => `\\begin{pmatrix}${matrix.map(row => row.join('&')).join('\\\\')}\\end{pmatrix}`;
function inputInteger(text: string): bigint {
  const value = parseInteger(text);
  if (value < -1_000_000n || value > 1_000_000n) throw new Error('本实验输入范围为 −1,000,000 到 1,000,000 的整数。');
  return value;
}

type ExperimentProps = { config: SurgeryExperiment; onOpen?: (config: SurgeryExperiment) => void; onChange?: (config: SurgeryExperiment) => void };
export function SurgeryExperimentView({ config, onOpen, onChange }: ExperimentProps) {
  const [preset, setPreset] = useState<'trefoil' | 'unknot'>(config.preset === 'unknot' ? 'unknot' : 'trefoil');
  return <section className="surgery-experiment" aria-label={config.kind === 'dehn' ? 'Dehn 斜率实验' : config.kind === 'wirtinger' ? 'Wirtinger 实验' : config.kind === 'surgery-matrix' ? '手术矩阵实验' : '纽结外部图解'}>
    <div className="experiment-eyebrow"><FlaskConical size={15} /><span>观察 · 预测 · 操作 · 解释</span><span>内置数学实验</span></div>
    {config.kind === 'dehn' ? <DehnExperiment config={config} onOpen={onOpen} onChange={onChange} />
      : config.kind === 'surgery-matrix' ? <FramingExperiment config={config} onOpen={onOpen} onChange={onChange} />
        : config.kind === 'wirtinger' ? <><WirtingerExperiment preset={preset} onPreset={next => { setPreset(next); onChange?.({ ...config, preset: next }); }} />
          {onOpen && <button className="text-button experiment-open" onClick={() => onOpen({ kind: 'wirtinger', preset })}>带着当前预设进入实验室 <ArrowRight size={15} /></button>}</>
          : <PeripheralExperiment onOpen={onOpen} />}
  </section>;
}

/** Straight lift (pt,qt) cut at integer lattice lines; opposite square edges are identified. */
function SlopeSquare({ p, q, fraction = 1 }: { p: number; q: number; fraction?: number }) {
  const id = useId().replaceAll(':', '');
  const cuts = new Set([0, fraction]);
  for (const n of [Math.abs(p), Math.abs(q)]) for (let k = 1; k < n; k++) if (k / n < fraction) cuts.add(k / n);
  const sorted = [...cuts].sort((a, b) => a - b);
  const segments = sorted.slice(1).map((end, i) => {
    const start = sorted[i], middle = (start + end) / 2;
    const xTile = Math.floor(p * middle), yTile = Math.floor(q * middle);
    const point = (t: number) => [78 + 256 * (p * t - xTile), 316 - 256 * (q * t - yTile)];
    return { from: point(start), to: point(end) };
  });
  return <svg className="slope-square" viewBox="0 0 420 380" role="img" aria-label={`环面基本多边形：经线绕行 ${p} 次，纬线绕行 ${q} 次`}>
    <defs><marker id={`${id}arrow`} markerWidth="5" markerHeight="5" refX="2.5" refY="2.5" orient="auto"><path d="M0 0L5 2.5L0 5" fill="var(--diagram-ink)" /></marker></defs>
    <rect x="78" y="60" width="256" height="256" fill="var(--canvas)" stroke="var(--border)" />
    {[1, 2, 3].map(n => <g key={n} stroke="var(--plot-grid)" strokeDasharray="3 5"><path d={`M${78 + n * 64} 60V316`} /><path d={`M78 ${60 + n * 64}H334`} /></g>)}
    <path d="M78 60H334M78 316H334" fill="none" stroke="var(--violet)" strokeWidth="2" />
    <path d="M78 60V316M334 60V316" fill="none" stroke="var(--good)" strokeWidth="2" />
    <path d="M194 55L202 60L194 65M194 311L202 316L194 321" fill="none" stroke="var(--violet)" strokeWidth="2" />
    <path d="M73 188L78 180L83 188M329 188L334 180L339 188" fill="none" stroke="var(--good)" strokeWidth="2" />
    {segments.map(({ from, to }, i) => <g key={i}>
      <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke="var(--diagram-ink)" strokeWidth="3" strokeLinecap="round" />
      <line x1={(from[0] * .51 + to[0] * .49)} y1={(from[1] * .51 + to[1] * .49)} x2={(from[0] * .49 + to[0] * .51)} y2={(from[1] * .49 + to[1] * .51)} markerEnd={`url(#${id}arrow)`} stroke="var(--diagram-ink)" />
      <circle cx={to[0]} cy={to[1]} r="3.5" fill="var(--panel)" stroke="var(--diagram-ink)" strokeWidth="1.5" />
    </g>)}
    <circle cx="78" cy="316" r="5" fill="var(--diagram-ink)" />
    <text x="206" y="347" textAnchor="middle" fill="var(--violet)">经线 μ · 水平方向</text>
    <text x="27" y="188" textAnchor="middle" transform="rotate(-90 27 188)" fill="var(--good)">纬线 λ · 竖直方向</text>
    <text x="206" y="31" textAnchor="middle" fill="var(--muted)">将相对的两条边分别识别</text>
    <text x="206" y="371" textAnchor="middle" fill="var(--muted)" fontSize="11">平面画线的斜率为 q/p；手术系数约定为 p/q</text>
  </svg>;
}
function DehnExperiment({ config, onOpen, onChange }: ExperimentProps) {
  const [pText, setP] = useState(String(config.p ?? 5)), [qText, setQ] = useState(String(config.q ?? 2));
  const [progress, setProgress] = useState(100), [step, setStep] = useState(0);
  const parsed = useMemo(() => {
    try { return { input: { kind: 'slope' as const, p: inputInteger(pText), q: inputInteger(qText) } }; }
    catch (error) { return { error: error instanceof Error ? error.message : '请输入整数。' }; }
  }, [pText, qText]);
  const computed = useSurgeryCalculation(parsed.input);
  const error = parsed.error ?? computed.error;
  function change(p: string, q: string) {
    setP(p); setQ(q); setProgress(100);
    try { onChange?.({ ...config, p: Number(inputInteger(p)), q: Number(inputInteger(q)) }); } catch { /* Invalid draft stays visible and has no saved calculation. */ }
  }
  const slope = computed.slope;
  const drawable = slope && (slope.p !== 0n || slope.q !== 0n) && slope.p >= -24n && slope.p <= 24n && slope.q >= -24n && slope.q <= 24n;
  const presets = [[1, 0, '∞'], [0, 1, '0'], [1, 1, '1/1'], [5, 2, '5/2'], [2, 4, '2/4 · 检查本原性']];
  return <>
    <div className="surgery-experiment-heading"><h3>一条边界曲线，怎样改变同调？</h3><p><ReadingText>{String.raw`先猜测改变 $q$ 会不会改变 $H_1$，再修改斜率。`}</ReadingText></p></div>
    <div className="surgery-visual-grid">
      <div className="surgery-diagram">
        {drawable ? <SlopeSquare p={Number(slope.p)} q={Number(slope.q)} fraction={progress / 100} />
          : <div className="surgery-empty">{computed.busy ? '正在核对当前整数斜率…' : slope && (slope.p || slope.q) ? '数值仍可精确计算。为保持图形可读，仅绘制 |p|、|q| ≤ 24 的曲线。' : '输入非零整数对，观察环面上的闭曲线。'}</div>}
        <label className="surgery-drawing-progress">沿曲线行进 <input aria-label="斜率曲线绘制进度" type="range" min="0" max="100" value={progress} onChange={event => setProgress(Number(event.target.value))} /><span>{progress}%</span></label>
        <p className="diagram-note">{slope && !slope.primitive ? '当前是多重绕行示意，不能作为新经线的嵌入像。' : '原创新图：方形边界的识别模型；端点落在配对边上后继续行进。'}</p>
      </div>
      <div className="surgery-controls">
        <div className="slope-inputs"><label>经线系数 p<input aria-label="经线系数 p" inputMode="numeric" value={pText} onChange={event => change(event.target.value, qText)} /></label>
          <label>纬线系数 q<input aria-label="纬线系数 q" inputMode="numeric" value={qText} onChange={event => change(pText, event.target.value)} /></label></div>
        <div className="surgery-chip-row" aria-label="斜率预设">{presets.map(([p, q, label]) => <button key={label} aria-pressed={pText === String(p) && qText === String(q)} onClick={() => change(String(p), String(q))}>{label}</button>)}</div>
        {computed.busy && <p className="surgery-pending" role="status" data-reader-pending="true">正在精确计算当前斜率…</p>}
        {error && <p className="surgery-error" role="alert">{error}</p>}
        {slope && <div className={`slope-validation ${slope.primitive ? 'valid' : 'invalid'}`} role="status">
          <strong>{slope.primitive ? '本原斜率' : '不能直接作为填充斜率'}</strong>
          <MathText>{`\\gcd(${slope.p},${slope.q})=${slope.gcd}`}</MathText>
          {!slope.primitive && <p>{slope.reason ?? '经线必须粘到一条本原简单闭曲线；本实验不会自动约分输入。'}</p>}
        </div>}
        {slope?.primitive && <div className="surgery-result" data-testid="dehn-homology">
          <span>单分支纽结 · <MathText>{String.raw`S^3`}</MathText> · 首选纬线</span>
          <MathText block>{`\\gamma=${slope.p}\\mu+(${slope.q})\\lambda`}</MathText>
          <MathText block>{`H_1(M_{p/q}(K);\\mathbb Z)\\cong ${groupLatex(slope.homology!)}`}</MathText>
          <p>{slope.p === 0n ? '零斜率没有增加非零的经线同调关系，因此保留一个自由生成元。' : slope.p === 1n || slope.p === -1n ? '经线被消去，第一同调群为零。这本身不能识别手术流形。' : '商群只留下 p 的绝对值；q 仍影响粘合和流形的其他性质。'}</p>
        </div>}
        {slope?.primitive && <button className="text-button" onClick={() => change(String(-slope.p), String(-slope.q))}>同时反转方向 (p,q) ↔ (−p,−q)</button>}
      </div>
    </div>
    <nav className="surgery-steps" aria-label="手术推导步骤">{['边界曲线', '粘合经线', '交换化求 H₁'].map((label, index) => <button key={label} aria-current={step === index ? 'step' : undefined} onClick={() => setStep(index)}><span>{index + 1}</span>{label}{index < 2 && <ChevronRight size={14} />}</button>)}</nav>
    <div className="surgery-step-explanation">
      {step === 0 ? <><MathText block>{'\\gamma=p\\mu+q\\lambda,\\quad \\gcd(p,q)=1'}</MathText><p>同一无向斜率由 (p,q) 与 (−p,−q) 表示。只有互素的非零整数对才能作为新实心环面的经线像。</p></>
        : step === 1 ? <><MathText block>{'M_{p/q}(K)=E(K)\\cup_\\varphi(D^2\\times S^1),\\quad \\varphi(\\partial D^2)=\\gamma'}</MathText><p>被粘入的经线围出一个圆盘，于是边界元素 μᵖλᑫ 在新空间里变成单位元。Van Kampen 给出的关系是取其正规闭包后求商。</p></>
          : <><MathText block>{'[\\lambda]=0\\quad\\Longrightarrow\\quad p[\\mu]+q[\\lambda]=p[\\mu]=0'}</MathText><p>纽结外部的一阶同调由经线生成，首选纬线在其中为零。加入这个关系后得到 ℤ/pℤ；p=0 时仍为 ℤ。</p></>}
    </div>
    <p className="surgery-scope"><ReadingText>{String.raw`适用条件：$S^3$ 中的单分支纽结、首选纬线与本页 $p\mu+q\lambda$ 约定。此实验显示边界识别和精确代数，不重建任意手术后三维流形。相同 $H_1$ 不能推出同胚。`}</ReadingText></p>
    <FormalProofPanel names={['KnotLab.Surgery.bezout_completion', 'KnotLab.Surgery.primitive_neg_iff', 'KnotLab.Surgery.filling_relation', 'KnotLab.Surgery.fillingQuotientEquiv', 'KnotLab.Surgery.zeroFillingEquiv']}
      scope="这些声明验证本原整数向量的补基、共同反向、以及假设首选纬线像为零后的代数商群。$S^3$ 中纽结外部的同调识别、van Kampen 的拓扑粘合和屏幕图形尚未由本模块形式化；本实验没有为当前输入签发 Lean 证书。" />
    {onOpen && <button className="text-button experiment-open" disabled={!slope?.primitive} onClick={() => slope && onOpen({ ...config, p: Number(slope.p), q: Number(slope.q) })}>带着当前斜率进入实验室 <ArrowRight size={15} /></button>}
  </>;
}

function FramedLinkFigure({ preset, framings }: { preset: 'unknot' | 'hopf' | 'unlink'; framings: string[] }) {
  const arc = (cx: number, a: number) => Array.from({ length: 15 }, (_, i) => {
    const angle = a - .15 + i * .3 / 14;
    return `${i ? 'L' : 'M'}${cx + 80 * Math.cos(angle)},${144 + 95 * Math.sin(angle)}`;
  }).join(' ');
  return <svg className="framed-link-figure" viewBox="0 0 430 305" role="img" aria-label={preset === 'hopf' ? '链接数为正一的 Hopf 链环，两个交叉交替上下穿' : preset === 'unlink' ? '两个无链接的圆环' : '一个整数标架平凡结'}>
    {preset === 'hopf' ? <g fill="none" strokeWidth="8"><ellipse cx="175" cy="144" rx="80" ry="95" stroke="var(--diagram-ink)" /><ellipse cx="255" cy="144" rx="80" ry="95" stroke="var(--good)" />
      {[{ cx: 175, a: -Math.PI / 3, color: 'var(--diagram-ink)' }, { cx: 255, a: 2 * Math.PI / 3, color: 'var(--good)' }].map(({ cx, a, color }) => <g key={cx}><path d={arc(cx, a)} stroke="var(--canvas)" strokeWidth="17" /><path d={arc(cx, a)} stroke={color} /></g>)}</g>
      : preset === 'unlink' ? <g fill="none" strokeWidth="8"><circle cx="126" cy="144" r="65" stroke="var(--diagram-ink)" /><circle cx="304" cy="144" r="65" stroke="var(--good)" /></g>
        : <circle cx="215" cy="144" r="92" fill="none" strokeWidth="8" stroke="var(--diagram-ink)" />}
    {preset === 'hopf' && <g><path d="M89 151L95 139L101 151" fill="var(--diagram-ink)" /><path d="M329 137L335 149L341 137" fill="var(--good)" /></g>}
    <text x={preset === 'unknot' ? 215 : 104} y="32" textAnchor="middle" fill="var(--diagram-ink)">K₁ · 标架 {framings[0]}</text>
    {preset !== 'unknot' && <text x="326" y="32" textAnchor="middle" fill="var(--good)">K₂ · 标架 {framings[1]}</text>}
    <text x="215" y="282" textAnchor="middle" fill="var(--muted)">{preset === 'hopf' ? '取两分支同向，lk(K₁,K₂)=+1' : preset === 'unlink' ? 'lk(K₁,K₂)=0' : '标架系数相对零标架'}</text>
  </svg>;
}
function FramingExperiment({ config, onOpen, onChange }: ExperimentProps) {
  const [preset, setPreset] = useState<'hopf' | 'unlink' | 'unknot'>(config.preset === 'unlink' || config.preset === 'unknot' ? config.preset : 'hopf');
  const [framings, setFramings] = useState([String(config.framings?.[0] ?? 2), String(config.framings?.[1] ?? 2)]);
  const [selectedStep, setSelectedStep] = useState(0);
  const parsed = useMemo(() => {
    try {
      const first = inputInteger(framings[0] ?? '2');
      const second = preset === 'unknot' ? 0n : inputInteger(framings[1] ?? '2');
      const link = preset === 'hopf' ? 1n : 0n;
      const matrix = preset === 'unknot' ? [[first]] : [[first, link], [link, second]];
      return { input: { kind: 'matrix' as const, matrix } };
    } catch (error) { return { error: error instanceof Error ? error.message : '矩阵计算失败。' }; }
  }, [framings, preset]);
  const computed = useSurgeryCalculation(parsed.input);
  const error = parsed.error ?? computed.error;
  function change(nextPreset: typeof preset, nextFramings: string[]) {
    const normalized = [nextFramings[0] ?? '2', nextFramings[1] ?? '2'];
    setPreset(nextPreset); setFramings(normalized); setSelectedStep(0);
    try { onChange?.({ kind: 'surgery-matrix', preset: nextPreset, framings: normalized.slice(0, nextPreset === 'unknot' ? 1 : 2).map(value => Number(inputInteger(value))) }); } catch { /* Invalid draft has no result. */ }
  }
  const figureFramings = framings.map(value => { try { inputInteger(value); return value; } catch { return '待校正'; } });
  const smith = computed.smith;
  const trace = smith?.steps.filter(item => item.operation !== 'start') ?? [];
  const step = Math.min(selectedStep, trace.length);
  const stepMatrix = step ? trace[step - 1].matrix : computed.matrix;
  return <>
    <div className="surgery-experiment-heading"><h3>从带标架链环，算到阿贝尔群</h3><p>对角线记录标架，非对角线记录链接数。逐步查看整数行列变换。</p></div>
    <div className="surgery-visual-grid">
      <div className="surgery-diagram"><FramedLinkFigure preset={preset} framings={figureFramings} /><p className="diagram-note">{parsed.error ? '当前标架输入无效；图仅显示链环预设，请先修正整数系数。' : '限定预设的原创链环图；改变数字改变整数手术标架。'}</p></div>
      <div className="surgery-controls">
        <label>链环预设<select aria-label="手术链环预设" value={preset} onChange={event => change(event.target.value as typeof preset, framings)}><option value="hopf">Hopf 链环 · lk = +1</option><option value="unlink">两分支无链环 · lk = 0</option><option value="unknot">平凡结 · 单分支</option></select></label>
        <div className="slope-inputs">{Array.from({ length: preset === 'unknot' ? 1 : 2 }, (_, i) => <label key={i}>K{i + 1} 的整数标架<input aria-label={`分支 ${i + 1} 标架`} inputMode="numeric" value={framings[i] ?? '2'} onChange={event => { const next = [...framings]; next[i] = event.target.value; change(preset, next); }} /></label>)}</div>
        <div className="surgery-chip-row"><button onClick={() => change('hopf', ['2', '2'])}>Hopf (2,2)</button><button onClick={() => change('hopf', ['1', '1'])}>奇异 (1,1)</button><button onClick={() => change('unlink', ['2', '2'])}>ℤ/2 ⊕ ℤ/2</button><button onClick={() => change('unlink', ['0', '0'])}>自由 ℤ²</button></div>
        {computed.busy && <p className="surgery-pending" role="status" data-reader-pending="true">正在精确计算当前矩阵…</p>}
        {error && <p className="surgery-error" role="alert">{error}</p>}
        {smith && <div className="surgery-result" data-testid="surgery-matrix-result"><span>精确整数计算 · Smith 标准形</span><MathText block>{`D=${matrixLatex(smith.diagonal)}`}</MathText><MathText block>{`H_1(M_L;\\mathbb Z)\\cong ${groupLatex(smith)}`}</MathText><p>秩 {smith.rank} · 自由秩 {smith.freeRank} · 非平凡挠因子 {smith.torsion.length ? smith.torsion.join('，') : '无'}</p></div>}
      </div>
    </div>
    {smith && <div className="smith-trace"><div className="smith-trace-heading"><h4>跟随整数变换</h4><span>第 {step} / {trace.length} 步</span><button className="icon-button" aria-label="重置 Smith 步骤" onClick={() => setSelectedStep(0)}><RotateCcw size={15} /></button></div>
      <MathText block>{`${step ? 'A_{' + step + '}' : 'A'}=${matrixLatex(stepMatrix!)}`}</MathText>
      <p aria-live="polite">{step ? trace[step - 1].description : <ReadingText>{String.raw`初始链接矩阵：$A_{ii}=f_i$，$A_{ij}=\operatorname{lk}(K_i,K_j)$。`}</ReadingText>}</p>
      <div className="smith-trace-controls"><button disabled={step === 0} onClick={() => setSelectedStep(step - 1)}><ArrowLeft size={14} /> 上一步</button><input aria-label="Smith 变换步骤" type="range" min="0" max={trace.length} value={step} onChange={event => setSelectedStep(Number(event.target.value))} /><button disabled={step === trace.length} onClick={() => setSelectedStep(step + 1)}>下一步 <ArrowRight size={14} /></button></div>
      <details><summary>检查完整变换证据 U A V = D</summary><p>U、V 由整数初等变换累积，程序重新验证等式、可逆性和非零对角元的整除链。这里的算法验证与 Lean 中固定算例的证明各有范围。</p><MathText block>{`U=${matrixLatex(smith.left)},\\quad V=${matrixLatex(smith.right)}`}</MathText><div className="smith-verified"><Check size={15} /> 当前整数矩阵恒等式检查通过</div></details>
    </div>}
    <p className="surgery-scope"><ReadingText>{String.raw`适用条件：$S^3$ 中整数标架链环的手术。矩阵给出 $H_1$ 的有限表示；$\det A\ne0$ 时，$|\det A|$ 给出有限群的阶，不能代替 Smith 分解。矩阵合同、同调相等都不是一般 Kirby 等价的充分判据。`}</ReadingText></p>
    <FormalProofPanel names={['KnotLab.Surgery.hopf_smith_factorization', 'KnotLab.Surgery.hopf_unimodular', 'KnotLab.Surgery.hopfCokernelEquiv', 'KnotLab.Surgery.singularHopfCokernelEquiv', 'KnotLab.Surgery.slide_congruence']}
      scope="固定 Hopf (2,2) 与 (1,1) 算例具有完整代数商群同构的 Lean 构造；矩阵合同公式也经过编译审计。浏览器可变矩阵的通用 Smith 算法、链接矩阵与三维同调的拓扑对应、实际柄滑动的几何合法性不包含在这些证明中。" />
    {onOpen && <button className="text-button experiment-open" disabled={!smith} onClick={() => onOpen({ kind: 'surgery-matrix', preset, framings: framings.slice(0, preset === 'unknot' ? 1 : 2).map(Number) })}>带着当前标架进入实验室 <ArrowRight size={15} /></button>}
  </>;
}
function PeripheralExperiment({ onOpen }: { onOpen?: ExperimentProps['onOpen'] }) {
  const [stage, setStage] = useState(0);
  const labels = ['纽结 K', '管状邻域 N(K)', '外部 E(K)', '边界与经纬线'];
  return <>
    <div className="surgery-experiment-heading"><h3>从一条纽结，到一个有边界的空间</h3><p>选择构造的阶段，区分纽结、邻域、外部和共同边界。</p></div>
    <nav className="surgery-chip-row" aria-label="纽结外部构造阶段">{labels.map((label, index) => <button key={label} aria-pressed={index === stage} onClick={() => setStage(index)}>{label}</button>)}</nav>
    <div className="peripheral-diagram"><svg viewBox="0 0 640 300" role="img" aria-label={`教学示意：${labels[stage]}`}>
      <rect x="28" y="25" width="584" height="240" rx="18" fill={stage >= 2 ? 'var(--violet-wash)' : 'var(--canvas)'} stroke="var(--border)" />
      <text x="50" y="53" fill="var(--muted)">S³ 的局部示意</text>
      {stage > 0 && <ellipse cx="310" cy="152" rx="155" ry="55" fill="none" stroke={stage === 2 ? 'var(--panel)' : 'var(--violet-wash)'} strokeWidth="48" />}
      {stage === 2 ? <><ellipse cx="310" cy="152" rx="180" ry="80" fill="none" stroke="var(--violet)" strokeDasharray="5 5" /><ellipse cx="310" cy="152" rx="129" ry="29" fill="none" stroke="var(--violet)" strokeDasharray="5 5" /><text x="310" y="157" textAnchor="middle" fill="var(--muted)">切去 int N(K)</text></>
        : <ellipse cx="310" cy="152" rx="155" ry="55" fill="none" stroke="var(--diagram-ink)" strokeWidth={stage ? 2 : 5} strokeDasharray={stage ? '4 5' : undefined} />}
      {stage === 3 && <><ellipse cx="465" cy="152" rx="16" ry="25" fill="none" stroke="var(--good)" strokeWidth="4" /><text x="499" y="159" fill="var(--good)">μ</text><ellipse cx="310" cy="136" rx="155" ry="55" fill="none" stroke="var(--violet)" strokeWidth="3" /><text x="310" y="74" textAnchor="middle" fill="var(--violet)">λ · 首选零标架的抽象标记</text></>}
      <text x="310" y="289" textAnchor="middle" fill="var(--muted)">{labels[stage]}</text>
    </svg></div>
    <div className="surgery-step-explanation"><MathText block>{['K:S^1\\hookrightarrow S^3','N(K)\\cong D^2\\times S^1','E(K)=S^3\\setminus\\operatorname{int}N(K)','\\partial E(K)\\cong T^2,\\quad H_1(E(K))=\\mathbb Z[\\mu],\\quad [\\lambda]=0'][stage]}</MathText><p>{['这里用无结环代表局部构造的对象。空间中的纽结是嵌入，图形只是它的示意。','沿每个点取一个小法向圆盘，组成实心环面；圆盘边界是经线。','保留邻域的边界，得到紧致纽结外部。开补空间 S³\\K 与它同伦等价，但它们作为空间并不相同。','μ 绕法向圆盘一次；首选 λ 由零链接条件确定，可用 Seifert 曲面的边界理解。图中 λ 是该类的抽象标记，未从任意三维管道计算出零标架。'][stage]}</p></div>
    {onOpen && <button className="text-button experiment-open" onClick={() => onOpen({ kind: 'peripheral' })}>在实验室查看构造 <ArrowRight size={15} /></button>}
  </>;
}

export function SurgeryWorkspace({ config, onConfig, onChange, onLesson, onReturn }: {
  config: SurgeryExperiment; onConfig: (config: SurgeryExperiment) => void; onChange: (config: SurgeryExperiment) => void; onLesson: (id: string) => void; onReturn?: () => void;
}) {
  return <div className="surgery-workspace">
    <header className="surgery-workspace-heading"><div><p className="eyebrow">KNOTLAB / GEOMETRY LAB</p><h1>从纽结，到手术流形</h1><p>让图、群关系与精确整数计算相互对应。</p></div><button className="text-button" onClick={() => onLesson(lessonFor[config.kind])}><BookOpen size={16} /> 阅读配套课程</button></header>
    <nav className="surgery-tabs" aria-label="低维拓扑实验">{surgeryKinds.map(kind => <button key={kind} aria-current={kind === config.kind ? 'page' : undefined} onClick={() => onConfig({ kind })}>{surgeryLabels[kind]}</button>)}</nav>
    <SurgeryExperimentView key={config.kind} config={config} onChange={onChange} />
    {onReturn && <button className="text-button surgery-return" onClick={onReturn}><ArrowLeft size={15} /> 返回进入实验室前的课程</button>}
  </div>;
}
