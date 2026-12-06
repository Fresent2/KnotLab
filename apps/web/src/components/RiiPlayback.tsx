import { useRef, type PointerEvent } from 'react';
import { ArrowLeftToLine, ArrowRightToLine, Pause, Play, RotateCcw } from 'lucide-react';
import type { Vec2 } from '../../../../packages/geometry-engine/embedding';

export interface RiiGripProps {
  point: Vec2;
  axis: Vec2;
  travel: number;
  progress: number;
  onSeek: (value: number) => void;
  onRelease?: () => void;
}

/** Keep pointer capture on the grip while the SVG and the spatial curve update. */
export function RiiGrip({ point: [x, y], axis, travel, progress, onSeek, onRelease, pixelsPerUnit }: RiiGripProps & { pixelsPerUnit: number }) {
  const drag = useRef<{ pointerId: number; origin: number; start: number } | undefined>(undefined);
  const grabRadius = Math.max(.15, 22 / pixelsPerUnit);

  function coordinate(event: PointerEvent<SVGGElement>) {
    const matrix = event.currentTarget.ownerSVGElement?.getScreenCTM();
    if (!matrix) return undefined;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    return point.x * axis[0] - point.y * axis[1];
  }

  function move(event: PointerEvent<SVGGElement>) {
    const active = drag.current;
    if (active?.pointerId !== event.pointerId) return undefined;
    const current = coordinate(event);
    if (current === undefined) return undefined;
    const value = active.start + (current - active.origin) / travel;
    onSeek(value);
    return value;
  }

  return <g className="rii-grip" transform={`translate(${x} ${-y})`} data-testid="rii-grip" aria-hidden="true"
    onPointerDown={event => {
      if (event.button !== 0 || drag.current) return;
      const origin = coordinate(event);
      if (origin === undefined) return;
      event.preventDefault();
      drag.current = { pointerId: event.pointerId, origin, start: progress };
      event.currentTarget.setPointerCapture(event.pointerId);
      onSeek(progress);
    }}
    onPointerMove={move}
    onPointerUp={event => {
      const value = move(event);
      drag.current = undefined;
      if (value !== undefined && value >= .995) onRelease?.();
    }}
    onPointerCancel={() => { drag.current = undefined; }}
    onLostPointerCapture={() => { drag.current = undefined; }}>
    <circle r={grabRadius} fill="transparent" />
    <circle r={Math.max(.11, 7 / pixelsPerUnit)} className="rii-grip-ring" />
    <circle r={Math.max(.025, 2.5 / pixelsPerUnit)} className="rii-grip-dot" />
  </g>;
}

export function RiiPlayback({ title, progress, touchProgress, playing, replay, previewCrossings, projectionIssue, onSeek, onPlay,
  onPause, onCommit, onClose }: {
  title: string; progress: number; touchProgress: number; playing: boolean; replay: boolean;
  previewCrossings?: number; projectionIssue?: string;
  onSeek: (value: number) => void; onPlay: (to: 0 | 1) => void; onPause: () => void; onCommit: () => void; onClose: () => void;
}) {
  const percentage = Math.round(progress * 100);
  return <section className="rii-playback" aria-label={replay ? 'RII 历史回放' : 'RII 形变预览'}>
    <div className="rii-heading">
      <h3>{replay ? '回放 · ' + title : title}</h3>
      <button type="button" className="text-button" onClick={onClose}>{replay ? '退出回放' : '取消预览'}</button>
    </div>
    <p className="muted">沿半径拖动圆形手柄，或调节进度。四端与窗外绳段固定。</p>
    <div className="rii-controls">
      <button type="button" className="icon-button" aria-label="回到起点" onClick={() => onSeek(0)}><ArrowLeftToLine size={16} /></button>
      <button type="button" onClick={() => playing ? onPause() : onPlay(1)} disabled={!playing && progress === 1}>
        {playing ? <Pause size={15} /> : <Play size={15} />}{playing ? '暂停' : '正向播放'}
      </button>
      <button type="button" disabled={progress === 0} onClick={() => onPlay(0)}><RotateCcw size={15} /> 逆向播放</button>
      <button type="button" className="icon-button" aria-label="跳到终点" onClick={() => onSeek(1)}><ArrowRightToLine size={16} /></button>
      <button type="button" onClick={() => onSeek(touchProgress)}>看相切帧</button>
      {!replay && <button type="button" className="primary" disabled={playing || progress !== 1} onClick={onCommit}>提交当前变换</button>}
    </div>
    <label className="rii-progress">变换进度 <input type="range" min={0} max={1} step="any" value={progress}
      aria-valuetext={percentage + '%'} onChange={event => onSeek(event.currentTarget.valueAsNumber)}
      onKeyDown={event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
          event.preventDefault();
          onSeek(progress - .01);
        }
        if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
          event.preventDefault();
          onSeek(progress + .01);
        }
      }} /> <output>{percentage}%</output></label>
    <p role="status" className="rii-projection-note">{projectionIssue ?? `预览交叉数 ${previewCrossings ?? '—'}`}</p>
  </section>;
}
