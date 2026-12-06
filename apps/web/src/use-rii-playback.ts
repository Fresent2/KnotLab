import { useEffect, useRef, useState } from 'react';

/** A timeline value shared by playback, the range input and the projected grip. */
export function useRiiPlayback() {
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const position = useRef(0);
  const animation = useRef<number | undefined>(undefined);

  useEffect(() => () => {
    if (animation.current !== undefined) cancelAnimationFrame(animation.current);
  }, []);

  function pause() {
    if (animation.current !== undefined) cancelAnimationFrame(animation.current);
    animation.current = undefined;
    setPlaying(false);
  }

  function update(value: number) {
    position.current = Math.max(0, Math.min(1, value));
    setProgress(position.current);
  }

  function seek(value: number) {
    pause();
    update(value);
  }

  function playTo(end: 0 | 1, onEnd?: () => void) {
    pause();
    const start = position.current;
    if (start === end || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      update(end);
      onEnd?.();
      return;
    }
    const duration = Math.max(180, 1150 * Math.abs(end - start));
    const started = performance.now();
    setPlaying(true);
    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - started) / duration);
      update(start + (end - start) * elapsed);
      if (elapsed < 1) animation.current = requestAnimationFrame(tick);
      else {
        animation.current = undefined;
        setPlaying(false);
        onEnd?.();
      }
    };
    animation.current = requestAnimationFrame(tick);
  }

  return { progress, playing, pause, seek, playTo };
}
