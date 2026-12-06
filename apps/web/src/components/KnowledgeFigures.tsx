import { useState, type ReactNode } from 'react';
import { diagramFromBraid, pdCode } from '../../../../packages/diagram-engine/diagram';
import { embedBraid } from '../../../../packages/geometry-engine/embedding';
import { projectGeometry } from '../../../../packages/geometry-engine/projection';
import { PORTS } from '../../../../packages/knot-model/diagram';
import { BraidLayers } from './BraidLayers';
import { DiagramView, SmoothingStateView } from './DiagramView';
import { MathText } from './MathText';
import { ReadingText } from './ReadingText';

const trefoil = { strands: 2, word: [1, 1, 1] } as const;
const diagram = diagramFromBraid(trefoil);
const portTuple = pdCode(diagram)[1];
const ports = [[56, 86], [124, 86], [124, 22], [56, 22]] as const;
const aaa = ['A', 'A', 'A'] as const;
const aba = ['A', 'B', 'A'] as const;
let trefoilProjection: ReturnType<typeof projectGeometry> | undefined;
type ArcFocus = 'alpha' | 'beta';

export type Figure = { caption: string; panels: string[][] };

function Canvas({ label, children }: { label: string; children: ReactNode }) {
  return <svg className="teaching-drawing" role="img" aria-label={label} viewBox="0 0 180 108">{children}</svg>;
}

function Path({ d, tone }: { d: string; tone?: string }) {
  return <path className={'teaching-stroke ' + (tone ?? '')} d={d} />;
}

function DirectedStrand({ from, to, tone, directed }: {
  from: number; to: number; tone?: string; directed?: boolean;
}) {
  const [x, y] = ports[from];
  const [endX, endY] = ports[to];
  const vx = endX - x;
  const vy = endY - y;
  const length = Math.hypot(vx, vy);
  const dx = vx / length;
  const dy = vy / length;
  const tx = x + vx * .77;
  const ty = y + vy * .77;
  return <g>
    <Path d={'M ' + x + ' ' + y + ' L ' + endX + ' ' + endY} tone={tone} />
    {directed && <Path d={'M ' + (tx - dx * 8 + dy * 4) + ' ' + (ty - dy * 8 - dx * 4) +
      ' L ' + tx + ' ' + ty + ' L ' + (tx - dx * 8 - dy * 4) + ' ' + (ty - dy * 8 + dx * 4)} tone={tone} />}
  </g>;
}

function Crossing({ negative, focus, directed = true }: { negative?: boolean; focus?: ArcFocus; directed?: boolean }) {
  const over = negative ? 1 : 0;
  const under = 1 - over;
  const tone = (strand: number) => (strand === 0 ? 'alpha' : 'beta') +
    (focus && focus !== (strand === 0 ? 'alpha' : 'beta') ? ' faded' : '');
  return <>
    <DirectedStrand from={under} to={under + 2} tone={tone(under)} directed={directed} />
    <DirectedStrand from={over} to={over + 2} tone="over-gap" />
    <DirectedStrand from={over} to={over + 2} tone={tone(over)} directed={directed} />
  </>;
}

function PortPairing({ turn, top = 22, bottom = 86 }: { turn?: boolean; top?: number; bottom?: number }) {
  const bend = Math.min(24, (bottom - top) * .46);
  return turn
    ? <Path d={'M56 ' + top + ' C56 ' + (top + bend) + ' 124 ' + (top + bend) + ' 124 ' + top +
      ' M56 ' + bottom + ' C56 ' + (bottom - bend) + ' 124 ' + (bottom - bend) + ' 124 ' + bottom} />
    : <Path d={'M56 ' + top + ' V' + bottom + ' M124 ' + top + ' V' + bottom} />;
}

function PortDots({ labels }: { labels?: boolean }) {
  return <>{ports.map(([x, y], index) => <g key={index}>
    <circle cx={x} cy={y} r="3.6" className="teaching-dot" />
    {labels && <text x={x === 56 ? 43 : 137} y={y + 4} textAnchor="middle">{index}</text>}
  </g>)}</>;
}

function ExternalEdges({ top = 22, bottom = 86 }: { top?: number; bottom?: number }) {
  return <Path tone="beta" d={'M56 ' + top + ' C21 ' + top + ' 21 ' + bottom + ' 56 ' + bottom +
    ' M124 ' + top + ' C159 ' + top + ' 159 ' + bottom + ' 124 ' + bottom} />;
}

const stacks: Record<string, readonly [boolean, boolean]> = {
  'stack-ii': [false, false], 'stack-ie': [false, true], 'stack-ei': [true, false], 'stack-loop': [true, true],
};

function PairingStack({ upper, lower, closed }: { upper: boolean; lower: boolean; closed?: boolean }) {
  const loop = upper && lower;
  return <>
    <Path tone="guide" d="M23 54 H157" />
    <PortPairing turn={upper} top={22} bottom={54} />
    <PortPairing turn={lower} top={54} bottom={86} />
    {loop && <><Path tone="loop" d="M56 54 C56 39.28 124 39.28 124 54 C124 68.72 56 68.72 56 54" /><text x="90" y="58" textAnchor="middle">δ</text></>}
    {closed && <ExternalEdges />}
    <PortDots />
  </>;
}

function PdPorts() {
  const [visited, setVisited] = useState(0);
  const crossing = diagram.crossings[1];
  const firstPort = PORTS.find(port => crossing.incoming[port] && port % 2 !== crossing.over) ?? 0;
  return <div className="teaching-pd">
    <Canvas label="三叶结 C₂ 的定向四端口">
      <Crossing negative={crossing.over === 1} />
      {portTuple.map((label, offset) => {
        const [x, y] = ports[(firstPort + offset) % 4];
        return <g key={offset}>
          <circle cx={x} cy={y} r="5.6" className={offset === visited ? 'teaching-dot selected-port' : 'teaching-dot'} />
          <text x={x === 56 ? 37 : 143} y={y + 4} textAnchor="middle">{'a' + label}</text>
        </g>;
      })}
    </Canvas>
    <div className="pd-tuple" role="group" aria-label="逆时针读取 PD 四元组">
      {portTuple.map((label, index) => <button key={index} type="button" aria-pressed={index === visited}
        aria-label={(index === 0 ? '起点，入射下穿弧 ' : '第 ' + (index + 1) + ' 个端口，弧 ') + label}
        onClick={() => setVisited(index)}>{label}</button>)}
    </div>
  </div>;
}

function TrefoilSigns() {
  trefoilProjection ??= projectGeometry(embedBraid(trefoil), 'xy');
  const [selected, setSelected] = useState<number | null>(null);
  return <div className="teaching-knot"><DiagramView projection={trefoilProjection} selected={selected}
    directions showSigns localDirections arcLabels={false} onSelect={setSelected} /></div>;
}

const braids: Record<string, typeof trefoil | { strands: number; word: readonly number[] }> = {
  braid: trefoil, 'inverse-braid': { strands: 2, word: [1, -1] },
  'r3-left': { strands: 3, word: [1, 2, 1] }, 'r3-right': { strands: 3, word: [2, 1, 2] },
};

function PanelGraphic({ art, title, detail, focus, unoriented }: {
  art: string; title: string; detail: string; focus?: ArcFocus; unoriented?: boolean;
}) {
  if (art === 'math') return <div className="teaching-math"><MathText>{detail}</MathText></div>;
  if (art === 'pd') return <PdPorts />;
  if (art === 'trefoil-signs') return <TrefoilSigns />;
  if (Object.hasOwn(braids, art)) return <BraidLayers braid={braids[art]} label={title} />;
  if (art === 'trefoil-aaa' || art === 'trefoil-aba') {
    trefoilProjection ??= projectGeometry(embedBraid(trefoil), 'xy');
    return <div className="teaching-knot"><SmoothingStateView projection={trefoilProjection}
      choices={art === 'trefoil-aaa' ? aaa : aba} selected={1} expectedCircles={art === 'trefoil-aaa' ? 2 : 1} /></div>;
  }
  return <Canvas label={title}>
    {Object.hasOwn(stacks, art) && <PairingStack upper={stacks[art][0]} lower={stacks[art][1]} />}
    {art === 'wiring' && <PairingStack upper lower closed />}
    {art === 'curl-positive' && <><ExternalEdges /><Crossing /><PortDots labels /></>}
    {(art === 'cross-positive' || art === 'cross-negative') && <>
      <Crossing negative={art === 'cross-negative'} focus={focus} directed={!unoriented} />
      {!unoriented && <PortDots labels />}
    </>}
    {art === 'depth' && <>
      <Path d="M70 30 V77" tone="guide" />
      <Path d="M43 30 H136" tone={'alpha' + (focus === 'beta' ? ' faded' : '')} />
      <Path d="M43 77 H136" tone={'beta' + (focus === 'alpha' ? ' faded' : '')} />
      <text x="16" y="34">1</text><text x="16" y="81">0</text>
      <text x="146" y="34">α</text><text x="146" y="81">β</text>
    </>}
    {art === 'degenerate' && <>
      <Path d="M24 72 H156" tone="beta" /><Path d="M47 27 L90 72 L133 27" />
      <circle cx="90" cy="72" r="8" className="teaching-hazard" />
      <text x="100" y="94">v</text>
    </>}
    {(art === 'through' || art === 'turn') && <><PortPairing turn={art === 'turn'} /><PortDots labels={!unoriented} /></>}
    {(art === 'loop' || art === 'two-loops') && (art === 'loop' ? [90] : [57, 123]).map(x =>
      <circle key={x} cx={x} cy="54" r={art === 'loop' ? 31 : 25} className="teaching-stroke alpha" />)}
    {art === 'swap' && <>
      <Path d="M41 68 C41 13 139 13 139 68 M139 67 C139 105 41 105 41 67" />
      <text x="30" y="63">1</text><text x="145" y="63">2</text>
      <text x="85" y="19">→</text><text x="85" y="100">←</text>
    </>}
    {(art === 'planar' || art === 'alternating') && <>
      <circle cx="90" cy="54" r="38" className="teaching-boundary" />
      <Path d={art === 'planar' ? 'M63 27 V81 M117 27 V81' : 'M63 27 L117 81 M117 27 L63 81'}
        tone={art === 'alternating' ? 'loop' : 'alpha'} />
      {[[63, 27, 50, 24], [63, 81, 50, 94], [117, 81, 130, 94], [117, 27, 130, 24]].map(([x, y, tx, ty], i) =>
        <g key={i}><circle cx={x} cy={y} r="3.5" className="teaching-dot" /><text x={tx} y={ty}>{i}</text></g>)}
    </>}
    {(art === 'seam-path' || art === 'compressed') && <>
      <Path d={art === 'seam-path' ? 'M29 57 L65 38 L110 71 L151 57' : 'M29 57 H151'} />
      {[29, 151].map(x => <circle key={x} cx={x} cy="57" r="5" className="teaching-dot" />)}
      {art === 'seam-path' && <><circle cx="65" cy="38" r="4" className="teaching-midpoint" /><circle cx="110" cy="71" r="4" className="teaching-midpoint" /></>}
    </>}
    {(art === 'closed-through' || art === 'closed-turn') && <>
      <ExternalEdges /><PortPairing turn={art === 'closed-turn'} /><PortDots />
    </>}
    {(art === 'three-turn' || art === 'closed-three-turn') && <>
      <g transform="translate(-17 0) scale(.87 1)">
        {art === 'closed-three-turn' && <ExternalEdges />}
        <PortPairing turn /><PortDots />
      </g>
      <Path d="M131 22 V86" />
      {art === 'closed-three-turn' && <Path d="M131 22 C174 22 174 86 131 86" tone="beta" />}
      <circle cx="131" cy="22" r="3.6" className="teaching-dot" /><circle cx="131" cy="86" r="3.6" className="teaching-dot" />
    </>}
    {(art === 'three-stack' || art === 'three-stack-alt') && <>
      <Path d="M23 38 H157 M23 70 H157" tone="guide" />
      <PortPairing turn top={8} bottom={38} /><PortPairing turn top={38} bottom={70} /><PortPairing turn top={70} bottom={100} />
      <rect x="43" y={art === 'three-stack' ? 19 : 51} width="94" height="38" rx="7" className="teaching-bracket" />
    </>}
    {art === 'state-tree' && <>
      <Path d="M90 15 L49 46 L24 77 M49 46 L67 77 M90 15 L131 46 L113 77 M131 46 L156 77" />
      {[['A', 48, 38], ['B', 130, 38], ['AA', 24, 98], ['AB', 67, 98], ['BA', 113, 98], ['BB', 156, 98]].map(([name, x, y]) =>
        <text key={name} x={x} y={y} textAnchor="middle">{name}</text>)}
    </>}
    {art === 'state-tree-three' && <>
      {[0, 1, 2].flatMap(level => Array.from({ length: 2 ** level }, (_, parent) => {
        const nodes = 2 ** level;
        const x = 10 + (parent + .5) * 160 / nodes;
        const y = 9 + level * 24;
        return <g key={`${level}-${parent}`}>
          {[0, 1].map(choice => {
            const endX = 10 + (parent * 2 + choice + .5) * 160 / (nodes * 2);
            return <g key={choice}>
              <Path d={`M${x} ${y} L${endX} ${y + 24}`} tone={choice ? 'beta' : 'alpha'} />
              {level < 2 && <text x={(x + endX) / 2 + (choice ? 4 : -4)} y={y + 12}
                textAnchor="middle" style={{ fontSize: 9 }}>{choice ? 'B' : 'A'}</text>}
            </g>;
          })}
        </g>;
      }))}
      {['AAA', 'AAB', 'ABA', 'ABB', 'BAA', 'BAB', 'BBA', 'BBB'].map((state, index) =>
        <text key={state} x={20 + 20 * index} y="99" textAnchor="middle" style={{ fontSize: 8 }}>{state}</text>)}
    </>}
    {art === 'word-cut' && <>
      <Path d="M14 54 H166" tone="guide" />
      {['P', 'g', '−g', 'Q'].map((label, index) => <g key={label} transform={'translate(' + (15 + 39 * index) + ' 37)'}>
        <rect width="33" height="34" rx="5" className={index === 1 || index === 2 ? 'teaching-word inserted' : 'teaching-word'} />
        <text x="16.5" y="22" textAnchor="middle">{label}</text>
      </g>)}
    </>}
    {art === 'minor' && <>
      <Path d="M56 22 H49 V86 H56 M124 22 H131 V86 H124" />
      <text x="66" y="43">m₁₁</text><text x="100" y="43">m₁₂</text>
      <text x="66" y="74">m₂₁</text><text x="100" y="74">m₂₂</text>
      <Path d="M54 40 H127 M75 18 V89" tone="loop guide" />
      <rect x="93" y="54" width="31" height="28" rx="4" className="teaching-bracket" />
    </>}
    {art === 'minor-three' && <>
      <Path d="M40 14 H33 V94 H40 M143 14 H150 V94 H143" />
      {[0, 1, 2].flatMap(row => [0, 1, 2].map(column => <text key={`${row}-${column}`}
        x={50 + column * 34} y={34 + row * 25} style={{ fontSize: 11 }}>
        {`m${['₁', '₂', '₃'][row]}${['₁', '₂', '₃'][column]}`}
      </text>))}
      <Path d="M39 30 H143 M61 12 V96" tone="loop guide" />
      <rect x="79" y="42" width="64" height="48" rx="4" className="teaching-bracket" />
      <text x="111" y="105" textAnchor="middle" style={{ fontSize: 9 }}>留下 2 × 2</text>
    </>}
    {art === 'seifert-bands' && <>
      <ellipse cx="36" cy="53" rx="22" ry="40" fill="var(--violet-wash)" className="teaching-boundary" />
      <ellipse cx="144" cy="53" rx="22" ry="40" fill="var(--violet-wash)" className="teaching-boundary" />
      {[27, 53, 79].map((y, i) => <g key={y}>
        <path d={`M51 ${y - 6} C76 ${y - 6} 104 ${y + 6} 129 ${y + 6} L129 ${y - 6} C104 ${y - 6} 76 ${y + 6} 51 ${y + 6} Z`}
          fill="var(--panel)" stroke="var(--diagram-ink)" strokeWidth="1.2" />
        <text x="87" y={y - 8} style={{ fontSize: 9 }}>b{i + 1}</text>
      </g>)}
      <path d="M43 27 C75 27 104 27 137 27 Q148 40 137 53 C104 53 75 53 43 53 Q32 40 43 27"
        fill="none" stroke="var(--good)" strokeWidth="2" />
      <path d="M43 57 C75 57 104 57 137 57 Q148 68 137 80 C104 80 75 80 43 80 Q32 68 43 57"
        fill="none" stroke="var(--bad)" strokeWidth="2" strokeDasharray="4 2" />
      <text x="15" y="43" style={{ fontSize: 11 }}>α₁</text><text x="148" y="72" style={{ fontSize: 11 }}>α₂</text>
      <path d="M69 24 L77 27 L69 30 M104 83 L96 80 L104 77" fill="none" stroke="var(--ink)" strokeWidth="1.4" />
      <path d="M110 52 L116 40 M112 43 L116 40 L118 45" fill="none" stroke="var(--ink)" strokeWidth="1.2" strokeDasharray="2 2" />
      <text x="119" y="41" style={{ fontSize: 9 }}>n⁺</text>
      <text x="21" y="104" style={{ fontSize: 10 }}>Sᵢⱼ = lk(αᵢ, αⱼ⁺)</text>
    </>}
    {art === 'r3-meet' && <>
      <Path d="M35 23 L145 85 M35 85 L145 23 M35 54 H145" />
      <circle cx="90" cy="54" r="8" className="teaching-hazard" />
    </>}
  </Canvas>;
}

export function KnowledgeFigure({ node, figure }: { node: string; figure: Figure }) {
  const [focus, setFocus] = useState<ArcFocus>();
  const [state, setState] = useState<number>();
  return <figure className="teaching-figure" aria-label="数学图解">
    <div className="teaching-panels">
      {figure.panels.map(([title, art, detail], index) => <div className={'teaching-panel' + (index === state ? ' is-active' : '')} key={title}>
        {node === 'r2-bracket' ? <button type="button" aria-pressed={index === state}
          onClick={() => setState(index === state ? undefined : index)}>{title}</button> : <strong>{title}</strong>}
        <PanelGraphic art={art} title={title} detail={detail} focus={focus} unoriented={node === 'kauffman-two'} />
        {art !== 'math' && <p><ReadingText>{detail}</ReadingText></p>}
      </div>)}
    </div>
    <figcaption><ReadingText>{figure.caption}</ReadingText></figcaption>
    {node === 'projection' && <div className="node-links" role="group" aria-label="跟踪两幅图中的同一条边">
      <button type="button" aria-pressed={focus === 'alpha'} onClick={() => setFocus(focus === 'alpha' ? undefined : 'alpha')}>跟踪上穿边 α</button>
      <button type="button" aria-pressed={focus === 'beta'} onClick={() => setFocus(focus === 'beta' ? undefined : 'beta')}>跟踪下穿边 β</button>
    </div>}
    {state !== undefined && node === 'r2-bracket' && <p role="status">{figure.panels[state][0]}。<ReadingText>{figure.panels[state][2]}</ReadingText></p>}
  </figure>;
}
