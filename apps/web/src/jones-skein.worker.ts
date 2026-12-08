import { jonesSkeinAt } from '../../../packages/knowledge-engine/jones-skein';
import type { Braid } from '../../../packages/knot-model/braid';

self.onmessage = ({ data }: MessageEvent<{ braid: Braid; slot: number }>) => {
  try { self.postMessage({ result: jonesSkeinAt(data.braid, data.slot) }); }
  catch (error) { self.postMessage({ error: error instanceof Error ? error.message : '计算失败。' }); }
};
