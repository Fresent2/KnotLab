import { isRecord, parseBraid, type Braid } from '../knot-model/braid.ts';
import type { SmoothingClaim } from './smoothing.ts';

export const r3Theorem = 'KnotLab.R3Check.check_sound';
export const R3_CERTIFICATE_LIMIT = 16_384;

/** Exact tables from SixPortLayers.leftWord/rightWord/heightRank; 2 is highest. */
export const R3_HEIGHT_TYPES = [
  { name: '正型', heights: [2, 1, 0], left: [1, 2, 1], right: [2, 1, 2] },
  { name: '镜像型', heights: [0, 1, 2], left: [-1, -2, -1], right: [-2, -1, -2] },
  { name: '混合 ++−', heights: [2, 0, 1], left: [1, 2, -1], right: [-2, 1, 2] },
  { name: '混合 −++', heights: [1, 2, 0], left: [-1, 2, 1], right: [2, 1, -2] },
  { name: '混合 +−−', heights: [1, 0, 2], left: [1, -2, -1], right: [-2, -1, 2] },
  { name: '混合 −−+', heights: [0, 2, 1], left: [-1, -2, 1], right: [2, -1, -2] },
] as const;

export interface R3Move {
  offset: number;
  heightType: number;
  reverse: boolean;
  heights: readonly number[];
  strandIds: readonly number[];
  orientation: 'forward';
}
export interface R3Window { before: Braid; after: Braid; move: R3Move }
export interface R3Certificate extends R3Window {
  kind: 'braid.r3';
  version: 1;
  /** A new user intent is distinct even when its geometry is unchanged. */
  intent: string;
  inputKey: string;
  beforeState: SmoothingClaim;
  afterState: SmoothingClaim;
}

function equalWord(a: readonly number[], b: readonly number[]): boolean {
  return a.length === b.length && a.every((g, index) => g === b[index]);
}

export function strandIdsAt(braid: Braid, offset: number): number[] {
  const ids = [0, 1, 2];
  for (const g of braid.word.slice(0, offset)) {
    const index = Math.abs(g) - 1;
    [ids[index], ids[index + 1]] = [ids[index + 1], ids[index]];
  }
  return ids;
}

/** Syntactic window construction only; no polynomial equality is consulted. */
export function makeR3Window(input: Braid, offset: number, heightType: number, reverse = false): R3Window {
  const before = parseBraid(input);
  if (before.strands !== 3) throw new Error('当前 RIII 协议只支持恰好三股的有向闭辫。');
  if (!Number.isSafeInteger(offset) || offset < 0 || offset + 3 > before.word.length) throw new Error('RIII 需要三个连续交叉的完整窗口。');
  const type = R3_HEIGHT_TYPES[heightType];
  if (!type) throw new Error('RIII 高度型必须是已列出的六种严格次序。');
  const source = reverse ? type.right : type.left;
  const target = reverse ? type.left : type.right;
  if (!equalWord(before.word.slice(offset, offset + 3), source)) throw new Error('当前窗口不满足指定的严格高度型。');
  return { before, after: { strands: 3, word: [...before.word.slice(0, offset), ...target, ...before.word.slice(offset + 3)] },
    move: { offset, heightType, reverse, heights: [...type.heights], strandIds: strandIdsAt(before, offset), orientation: 'forward' } };
}

export function r3Windows(braid: Braid): R3Window[] {
  if (braid.strands !== 3) return [];
  const windows: R3Window[] = [];
  for (let offset = 0; offset + 3 <= braid.word.length; offset++) {
    R3_HEIGHT_TYPES.forEach((type, heightType) => {
      for (const reverse of [false, true]) {
        if (equalWord(braid.word.slice(offset, offset + 3), reverse ? type.right : type.left)) {
          windows.push(makeR3Window(braid, offset, heightType, reverse));
        }
      }
    });
  }
  return windows;
}

/** Full canonical request data, not a short hash or invariant value. */
export function r3InputKey(c: Omit<R3Certificate, 'inputKey'> | R3Certificate): string {
  return JSON.stringify({ kind: c.kind, version: c.version, intent: c.intent,
    before: c.before, after: c.after, move: c.move, beforeState: c.beforeState, afterState: c.afterState });
}

export function makeR3Certificate(window: R3Window, beforeState: SmoothingClaim, afterState: SmoothingClaim, intent: string): R3Certificate {
  const base = { kind: 'braid.r3' as const, version: 1 as const, intent, ...window, beforeState, afterState };
  const certificate = { ...base, inputKey: r3InputKey(base) };
  if (new TextEncoder().encode(JSON.stringify(certificate)).length > R3_CERTIFICATE_LIMIT) throw new Error('RIII 证书超过 16 KiB；请减少交叉或附带系数。');
  return certificate;
}

/** Transport binding only. Mathematical window/state rejection belongs to Lean. */
export function checkR3InputIdentity(value: unknown): { accepted: true; inputKey: string } | { accepted: false; reason: string } {
  if (!isRecord(value) || typeof value.inputKey !== 'string' || typeof value.intent !== 'string') {
    return { accepted: false, reason: 'RIII 证书缺少当前输入或用户意图身份。' };
  }
  if (value.inputKey !== r3InputKey(value as unknown as R3Certificate)) {
    return { accepted: false, reason: 'RIII 证书身份不等于完整提交内容；请重新生成。' };
  }
  return { accepted: true, inputKey: value.inputKey };
}
