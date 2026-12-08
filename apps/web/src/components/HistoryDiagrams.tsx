import type { ReactNode } from 'react';

export type DiagramKind = 'normal' | 'maps' | 'tumble' | 'lace' | 'cut';

function Note({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <text x={x} y={y} textAnchor="middle" fill="currentColor" stroke="none" fontSize="13">
      {children}
    </text>
  );
}

function NormalDisk({ stage }: { stage: number }) {
  if (stage === 2)
    return (
      <>
        {[28, 199].map((x) => (
          <g key={x} transform={'translate(' + x + ' 0)'}>
            <path d="M0 111 L53 22 L112 111 Z" opacity=".55" />
            <path d="M29 63 Q50 83 83 67" strokeWidth="4" />
            <circle cx="29" cy="63" r="3" fill="currentColor" />
            <circle cx="83" cy="67" r="3" fill="currentColor" />
          </g>
        ))}
        <Note x={170} y={85}>
          ＝
        </Note>
        <Note x={170} y={150}>
          同一面从两边看，弧端要对上
        </Note>
      </>
    );
  return (
    <>
      <path d="M160 14 L51 109 L266 109 Z M51 109 L158 143 L266 109" opacity=".65" />
      <path d="M160 14 L158 143" strokeDasharray="4 4" opacity=".65" />
      <path
        d={stage === 0 ? 'M127 43 L192 43 L159 53 Z' : 'M213 62 L159 79 L105 126 L159 109 Z'}
        fill="var(--plate-shade)"
        strokeWidth="2.8"
      />
      <Note x={274} y={145}>
        {stage === 0 ? '三角片' : '四边片'}
      </Note>
    </>
  );
}

function Rooms({ stage }: { stage: number }) {
  return (
    <>
      {[51, 209].map((x, i) => (
        <g key={x}>
          <rect x={x} y="36" width="80" height="75" rx="4" />
          <Note x={x + 40} y={24}>
            {i === 0 ? '偶层' : '奇层'}
          </Note>
          <circle
            cx={x + 40}
            cy="73"
            r="10"
            fill={stage === 2 ? 'none' : 'currentColor'}
            strokeDasharray={stage === 2 ? '2 4' : undefined}
          />
        </g>
      ))}
      {stage === 1 && (
        <>
          <path d="M139 74 H197" strokeDasharray="3 4" />
          <path d="M163 64 l14 20 M177 64 l-14 20" />
        </>
      )}
      {stage === 2 && <path d="M139 74 H198 m-8 -6 8 6 -8 6" />}
      <Note x={170} y={147}>
        {['两份初始资料', '零映射 · 留下一份和一份', '同构 · 两边都不剩'][stage]}
      </Note>
    </>
  );
}

function FreeEnd({ stage }: { stage: number }) {
  const path = [
    'M39 111 Q72 119 82 77',
    'M39 111 Q96 138 113 83 Q130 46 163 68',
    'M39 111 Q96 138 113 83 Q138 32 176 73 Q201 108 226 84 Q247 62 285 73',
  ][stage];
  const end = [
    [82, 77],
    [163, 68],
    [285, 73],
  ][stage];
  return (
    <>
      <path d="M108 23 Q135 84 114 137 M218 23 Q193 90 223 137" strokeWidth="3" />
      <path d={path} stroke="var(--plate-paper)" strokeWidth="9" />
      <path d={path} strokeWidth="3" />
      {stage === 2 && (
        <>
          <path d="M218 23 Q193 90 223 137" stroke="var(--plate-paper)" strokeWidth="9" />
          <path d="M218 23 Q193 90 223 137" strokeWidth="3" />
        </>
      )}
      <circle cx={end[0]} cy={end[1]} r="5" fill="currentColor" />
      <Note x={170} y={158}>
        {['末端靠近', '从第一股上方越过', '从第二股下方穿过'][stage]}
      </Note>
    </>
  );
}

function Lace({ stage }: { stage: number }) {
  const open = stage === 1 ? 12 : 2;
  const end = stage === 2 ? 293 : 239;
  return (
    <>
      <path d="M154 19 V127" strokeDasharray="3 5" opacity=".5" />
      <path
        d={'M120 32 H186 L169 ' + (80 - open) + ' H140 Z M120 129 H186 L169 ' + (84 + open) + ' H140 Z'}
        fill="var(--plate-shade)"
      />
      <path d={'M39 84 Q82 78 115 82 H' + end} strokeWidth="4" />
      <circle cx={end - 49} cy="82" r="7" fill="var(--plate-paper)" strokeWidth="3" />
      <path d={'M154 110 H' + (end - 49)} strokeDasharray="3 4" />
      <Note x={170} y={154}>
        {['夹口固定，记号随带移动', '夹口暂时放松', '外侧绳段增长'][stage]}
      </Note>
    </>
  );
}

function SeparatingSphere() {
  return (
    <>
      <ellipse cx="143" cy="80" rx="69" ry="51" strokeDasharray="5 5" />
      <path d="M207 61 C180 53 161 43 124 55 C88 68 96 106 129 106 C155 107 186 96 207 99 C246 107 281 124 292 92 C305 55 254 45 207 61 Z" />
      <circle cx="207" cy="61" r="3.5" fill="currentColor" />
      <circle cx="207" cy="99" r="3.5" fill="currentColor" />
      <Note x={169} y={154}>
        虚线表示分隔球面 · 两处与绳相交
      </Note>
    </>
  );
}

export function HistoricalDiagram({ kind, stage }: { kind: DiagramKind; stage: number }) {
  switch (kind) {
    case 'normal':
      return <NormalDisk stage={stage} />;
    case 'maps':
      return <Rooms stage={stage} />;
    case 'tumble':
      return <FreeEnd stage={stage} />;
    case 'lace':
      return <Lace stage={stage} />;
    case 'cut':
      return <SeparatingSphere />;
  }
}
