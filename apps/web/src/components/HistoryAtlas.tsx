import { bracketAndJones } from '../../../../packages/polynomial-engine/bracket';
import { diagramFromBraid } from '../../../../packages/diagram-engine/diagram';
import { jonesValueAtInteger } from '../../../../packages/knowledge-engine/jones-skein';
import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import { HistoricalDiagram, type DiagramKind } from './HistoryDiagrams';
import { ArrowRight } from 'lucide-react';
import plates from '../../../../data/knowledge/history-plates.json';
import { historyHref, storyChapters, storyEras } from '../../../../packages/knowledge-engine/knot-history';

type Graphic =
  | { kind: 'sketch'; name: string }
  | { kind: 'bars'; names: string[]; values: number[]; limit?: number }
  | { kind: 'walk'; values: number[] }
  | { kind: 'braid'; strands: number; word: number[] }
  | { kind: 'digits'; numbers: number[] }
  | { kind: DiagramKind; stage: number }
  | { kind: 'fibres' | 'mesh' | 'seam' | 'knight'; stage: number };
type Step = { title: string; caption: string; graphic: Graphic };
type Plate = { title: string; steps: Step[]; closing: { sketch: string; caption: string } };
export const historyPlates = plates as Record<string, Plate>;
const sketchUrl = (name: string) => import.meta.env.BASE_URL + 'figures/reading/' + name + '.svg';
const archiveRoot = import.meta.env.BASE_URL + 'figures/history-archive/';

function Surface({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg className="plate-vector" viewBox="0 0 340 168" role="img" aria-label={label}>
      <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
    </svg>
  );
}
function Legend({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <text x={x} y={y} textAnchor="middle" fill="currentColor" stroke="none" fontSize="13">
      {children}
    </text>
  );
}
function Braid({ strands, word }: Extract<Graphic, { kind: 'braid' }>) {
  const order = Array.from({ length: strands }, (_, i) => String.fromCharCode(65 + i));
  const x = (i: number) => 170 + (i - (strands - 1) / 2) * Math.min(55, 220 / strands);
  const steps = word.length ? word : [0];
  const paths = steps.map((letter, row) => {
    const y = 27 + (row * 105) / steps.length,
      bottom = 27 + ((row + 1) * 105) / steps.length;
    const start = Math.abs(letter) - 1;
    const path = (a: number, b: number) => 'M' + x(a) + ' ' + y + 'L' + x(b) + ' ' + bottom;
    const over = letter > 0 ? start : start + 1;
    if (letter) [order[start], order[start + 1]] = [order[start + 1], order[start]];
    return (
      <g key={row}>
        {order.map((_, i) => (
          <path key={i} d={path(i, letter && i === start ? i + 1 : letter && i === start + 1 ? i - 1 : i)} />
        ))}
        {Boolean(letter) && (
          <>
            <path
              d={path(over, over === start ? start + 1 : start)}
              stroke="var(--plate-paper)"
              strokeWidth="7"
            />
            <path d={path(over, over === start ? start + 1 : start)} />
          </>
        )}
      </g>
    );
  });
  return (
    <>
      {paths}
      {order.map((name, i) => (
        <g key={i}>
          <Legend x={x(i)} y={19}>
            {String.fromCharCode(65 + i)}
          </Legend>
          <Legend x={x(i)} y={153}>
            {name}
          </Legend>
        </g>
      ))}
    </>
  );
}
function Bars({ names, values, limit, labels }: Extract<Graphic, { kind: 'bars' }> & { labels?: string[] }) {
  const max = limit ?? Math.max(1, ...values.map(Math.abs));
  const signed = values.some((v) => v < 0);
  const zero = signed ? 79 : 124;
  const unit = (signed ? 47 : 80) / max;
  return (
    <>
      <path d={'M19 ' + zero + 'H321'} opacity=".45" />
      {values.map((v, i) => {
        const spacing = 290 / values.length,
          x = 25 + spacing * (i + 0.5),
          end = zero - v * unit;
        return (
          <g key={i}>
            {v === 0 ? (
              <circle cx={x} cy={zero} r="3" />
            ) : (
              <rect
                x={x - Math.min(13, spacing / 4)}
                y={Math.min(end, zero)}
                width={Math.min(26, spacing / 2)}
                height={Math.abs(v) * unit}
                fill={v < 0 ? 'var(--plate-paper)' : 'currentColor'}
              />
            )}
            <Legend x={x} y={v < 0 ? end + 15 : end - 7}>
              {labels?.[i] ?? v}
            </Legend>
            <Legend x={x} y={157}>
              {names[i]}
            </Legend>
          </g>
        );
      })}
    </>
  );
}
function Walk({ values }: Extract<Graphic, { kind: 'walk' }>) {
  const low = Math.min(0, ...values),
    high = Math.max(1, ...values),
    x = (i: number) => 40 + (i * 265) / Math.max(1, values.length - 1);
  const y = (v: number) => 133 - ((v - low) * 105) / (high - low);
  return (
    <>
      {Array.from({ length: high - low + 1 }, (_, i) => low + i).map((v) => (
        <g key={v}>
          <path d={'M31 ' + y(v) + ' H314'} strokeDasharray="2 5" opacity=".3" />
          <Legend x={17} y={y(v) + 4}>
            {v}
          </Legend>
        </g>
      ))}
      <polyline points={values.map((v, i) => x(i) + ',' + y(v)).join(' ')} strokeWidth="3" />
      {values.map((v, i) => (
        <circle key={i} cx={x(i)} cy={y(v)} r="4" fill="var(--plate-paper)" />
      ))}
    </>
  );
}
function Hands({ kind, stage }: { kind: 'fibres' | 'mesh' | 'seam' | 'knight'; stage: number }) {
  if (kind === 'fibres') {
    const bundles = stage === 0 ? 1 : 3;
    return (
      <>
        {Array.from({ length: bundles }, (_, b) => (
          <g key={b}>
            {[-1, 0, 1].map((j) => {
              const points = Array.from({ length: 177 }, (_, i) => {
                const t = i / 176,
                  large =
                    stage === 2
                      ? 17 * Math.sin(-t * 12 + (b * 2 * Math.PI) / 3)
                      : (b - (bundles - 1) / 2) * 30;
                return 24 + 292 * t + ',' + (82 + large + 4 * Math.sin(48 * t + j * 2.1) + j * 1.7);
              });
              return <polyline key={j} points={points.join(' ')} strokeWidth={j === 0 ? 2.1 : 1.2} />;
            })}
          </g>
        ))}
        <Legend x={170} y={150}>
          {['一束细丝', '三股分开', '反向合股'][stage]}
        </Legend>
      </>
    );
  }
  if (kind === 'mesh') {
    const n = stage + 1,
      size = 47,
      left = (340 - size * n) / 2;
    return (
      <>
        {Array.from({ length: n + 1 }, (_, i) => (
          <path key={i} d={'M' + (left + i * size) + ' 45v55'} />
        ))}
        <path d={'M' + left + ' 45h' + size * n + ' M' + left + ' 100h' + size * n} />
        {Array.from({ length: n }, (_, i) => (
          <Legend key={i} x={left + (i + 0.5) * size} y={80}>
            {i + 1}
          </Legend>
        ))}
        <Legend x={170} y={143}>
          {n} 个相邻网眼 · {3 * n + 1} 段边
        </Legend>
      </>
    );
  }
  if (kind === 'seam')
    return (
      <>
        <rect x="29" y="37" width="280" height="42" rx="6" />
        <rect x="29" y="86" width="280" height="42" rx="6" />
        {[84, 168, 252].map((x, i) => (
          <g key={x}>
            <circle cx={x} cy="64" r="4" />
            <circle cx={x} cy="100" r="4" />
            {i < stage + 1 && <path d={'M' + x + ' 64q-19 17 0 36q19-17 0-36'} strokeWidth="3" />}
          </g>
        ))}
      </>
    );
  const pts = [
      [0, 0],
      [2, 1],
      [3, 3],
    ],
    cell = 26,
    left = 93,
    top = 18,
    middle = (v: number) => cell * (v + 0.5);
  return (
    <>
      {Array.from({ length: 20 }, (_, i) => (
        <rect
          key={i}
          x={left + (i % 5) * cell}
          y={top + Math.floor(i / 5) * cell}
          width={cell}
          height={cell}
          strokeWidth=".65"
          fill={((i % 5) + Math.floor(i / 5)) % 2 ? 'var(--plate-shade)' : 'none'}
        />
      ))}
      <polyline
        points={pts
          .slice(0, stage + 1)
          .map(([x, y]) => left + middle(x) + ',' + (top + middle(3 - y)))
          .join(' ')}
        strokeWidth="3"
      />
      {pts.slice(0, stage + 1).map(([x, y], i) => (
        <circle key={i} cx={left + middle(x)} cy={top + middle(3 - y)} r="4" fill="currentColor" />
      ))}
      <Legend x={161} y={149}>
        落过脚的格子 · {stage + 1}
      </Legend>
    </>
  );
}
function Digits({ numbers }: Extract<Graphic, { kind: 'digits' }>) {
  return (
    <>
      <path d="M72 20H310" strokeWidth="3" />
      {['百', '十', '个'].map((v, i) => (
        <Legend key={v} x={45} y={48 + i * 30}>
          {v}
        </Legend>
      ))}
      {numbers.map((n, i) => {
        const x = 108 + i * 73;
        return (
          <g key={i}>
            <path d={'M' + x + ' 20v101'} />
            {String(n)
              .padStart(3, '0')
              .split('')
              .map((v, row) =>
                Array.from({ length: Number(v) }, (_, j) => (
                  <circle key={row + '-' + j} cx={x} cy={37 + row * 30 + j * 6} r="2.6" fill="currentColor" />
                )),
              )}
            <Legend x={x} y={148}>
              {n}
            </Legend>
          </g>
        );
      })}
    </>
  );
}
function Artwork({ graphic, label }: { graphic: Graphic; label: string }) {
  if (graphic.kind === 'sketch')
    return (
      <img className="plate-sketch" src={sketchUrl(graphic.name)} alt={label} width="260" height="132" />
    );
  let diagram: ReactNode;
  switch (graphic.kind) {
    case 'braid':
      diagram = <Braid {...graphic} />;
      break;
    case 'bars':
      diagram = <Bars {...graphic} />;
      break;
    case 'walk':
      diagram = <Walk {...graphic} />;
      break;
    case 'digits':
      diagram = <Digits {...graphic} />;
      break;
    case 'fibres':
    case 'mesh':
    case 'seam':
    case 'knight':
      diagram = <Hands {...graphic} />;
      break;
    default:
      diagram = <HistoricalDiagram {...graphic} />;
  }
  return <Surface label={label}>{diagram}</Surface>;
}

function JonesValues({ caption }: { caption: string }) {
  const [value, setValue] = useState(1);
  const [polynomials] = useState(() =>
    [1, -1].map((sign) => bracketAndJones(diagramFromBraid({ strands: 2, word: [sign, sign, sign] })).jones),
  );
  const fractions = polynomials.map((poly) => jonesValueAtInteger(poly, BigInt(value)));
  const labels = fractions.map(({ numerator, denominator }) =>
    denominator === 1n ? String(numerator) : numerator + '/' + denominator,
  );
  const description =
    value === 1
      ? caption
      : '取 t = ' + value + '，三叶结读作 ' + labels[0] + '，镜像读作 ' + labels[1] + '。';
  return (
    <>
      <Surface label={description}>
        <Bars
          kind="bars"
          names={['三叶结', '镜像']}
          labels={labels}
          values={fractions.map(({ numerator, denominator }) => Number(numerator) / Number(denominator))}
        />
      </Surface>
      <div>
        <label className="jones-point-choice">
          取值 t
          <select value={value} onChange={(event) => setValue(Number(event.target.value))}>
            {[-2, -1, 1, 2, 3].map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <p aria-live="polite">{description}</p>
      </div>
    </>
  );
}

export function StoryPlate({ plate, jones = false }: { plate: Plate; jones?: boolean }) {
  const [active, setActive] = useState(0);
  const uid = useId(),
    step = plate.steps[active];
  function changeWithKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = plate.steps.length - 1;
    const next =
      event.key === 'ArrowRight'
        ? (index + 1) % (last + 1)
        : event.key === 'ArrowLeft'
          ? (index + last) % (last + 1)
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : undefined;
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    document.getElementById(uid + '-tab-' + next)?.focus();
  }
  return (
    <figure className="story-plate" aria-labelledby={uid + '-title'}>
      <figcaption id={uid + '-title'}>{plate.title}</figcaption>
      <div className="plate-tabs" role="tablist" aria-label={plate.title}>
        {plate.steps.map((item, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            id={uid + '-tab-' + i}
            aria-selected={i === active}
            aria-controls={uid + '-frame'}
            tabIndex={i === active ? 0 : -1}
            onKeyDown={(e) => changeWithKey(e, i)}
            onClick={() => setActive(i)}
          >
            {item.title}
          </button>
        ))}
      </div>
      <div
        className="plate-frame"
        role="tabpanel"
        id={uid + '-frame'}
        aria-labelledby={uid + '-tab-' + active}
        tabIndex={0}
      >
        {jones && active === 2 ? (
          <JonesValues caption={step.caption} />
        ) : (
          <>
            <Artwork graphic={step.graphic} label={step.caption} />
            <p>{step.caption}</p>
          </>
        )}
      </div>
    </figure>
  );
}
export function StoryClosingFigure({ plate }: { plate: Plate }) {
  return (
    <figure className="story-closing-figure">
      <img src={sketchUrl(plate.closing.sketch)} alt={plate.closing.caption} width="260" height="132" />
      <figcaption>{plate.closing.caption}</figcaption>
    </figure>
  );
}
export function CordPhotograph() {
  const [zoom, setZoom] = useState(false);
  return (
    <figure className="story-archive">
      <div className="archive-controls" role="group" aria-label="石片照片尺度">
        <button aria-pressed={!zoom} onClick={() => setZoom(false)}>
          看石片
        </button>
        <button aria-pressed={zoom} onClick={() => setZoom(true)}>
          看显微图
        </button>
      </div>
      <img
        src={archiveRoot + (zoom ? 'maras-fibres.jpg' : 'maras-stone.jpg')}
        width={zoom ? 1902 : 1346}
        height={zoom ? 968 : 603}
        alt={
          zoom
            ? '显微照片与旋向图对照，显示绳股和细纤维的不同尺度。'
            : '石片正反两面和侧面；中间照片的黑框圈出了浅色绳段。'
        }
      />
      <figcaption>
        {zoom
          ? '研究团队放大的绳段。图 c 标出两层捻向，图 d 标出了纤维束。绘图 C. Kerfant，Hirox 成像 C2RMF / N. Mélard。'
          : '中间照片的小黑框里藏着绳段。石片摄影 M.-H. Moncel。'}{' '}
        Hardy 等，2020。
        <a href={'https://commons.wikimedia.org/wiki/File:Abri_du_Maras_cord_' + (zoom ? 'b' : 'a') + '.jpg'}>
          图像来源
        </a>{' '}
        · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
      </figcaption>
    </figure>
  );
}
export function HistoryTimeline({ current }: { current: number }) {
  const [position, setPosition] = useState(current),
    chapter = storyChapters[position];
  const era = storyEras.find((item) => item.id === chapter.era)?.title;
  return (
    <section className="story-timeline" aria-label="沿年代翻阅历史">
      <label>
        <span>沿年代翻阅</span>
        <input
          type="range"
          aria-label="选择历史节点"
          aria-valuetext={chapter.year + '，' + chapter.title}
          min="0"
          max={storyChapters.length - 1}
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
        />
      </label>
      <div className="timeline-preview">
        <img alt="" width="68" height="35" src={sketchUrl(chapter.figure)} />
        <div>
          <small>
            {era} · {chapter.year}
          </small>
          <a href={historyHref(chapter.id)}>
            {chapter.title}
            <ArrowRight size={14} />
          </a>
        </div>
      </div>
    </section>
  );
}
