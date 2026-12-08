import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import Ajv from 'ajv';
import { CERTIFICATE_LIMIT } from '../../../packages/certificate-engine/r2.ts';
import { smoothingTheorem } from '../../../packages/certificate-engine/smoothing.ts';
import { checkDrawingFoxInput, FOX_CERTIFICATE_LIMIT, foxCertificateTheorem } from '../../../packages/certificate-engine/fox.ts';
import foxCertificateSchema from '../../../data/schemas/fox-certificate.schema.json';
import { checkR3InputIdentity, r3Theorem } from '../../../packages/certificate-engine/r3.ts';
import r3CertificateSchema from '../../../data/schemas/r3-certificate.schema.json';
import smoothingStateSchema from '../../../data/schemas/smoothing-state.schema.json';
import braidSchema from '../../../data/schemas/braid.schema.json';

const r2Theorem = 'KnotLab.Certificate.check_sound';
const validFoxShape = new Ajv({ allErrors: false }).compile(foxCertificateSchema);
const validR3Shape = new Ajv({ allErrors: false }).addSchema(braidSchema).addSchema(smoothingStateSchema).compile(r3CertificateSchema);
const routes = new Map([
  ['/api/verify-certificate', r2Theorem],
  ['/api/verify-smoothing', smoothingTheorem],
  ['/api/verify-fox', foxCertificateTheorem],
  ['/api/verify-r3', r3Theorem],
]);

type Payload = { status: 'accepted'; theorem: string; strands?: number; circles?: number; inputKey?: string } |
  { status: 'rejected' | 'unavailable'; reason: string; stage?: 'transport' | 'lean' };

function answer(response: ServerResponse, status: number, payload: Payload): void {
  if (response.destroyed) return;
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(payload));
}

function runChecker(binary: string, bytes: Buffer, theorem: string, signal: AbortSignal, inputKey?: string): Promise<Payload> {
  return new Promise(resolveResult => {
    const failure = { status: 'unavailable' as const, reason: 'Lean 验证程序未在限时内返回有效结果。' };
    const child = spawn(binary, [], { shell: false, windowsHide: true, stdio: ['pipe', 'pipe', 'ignore'] });
    let output = '';
    const stop = () => { child.kill(); resolveResult(failure); };
    // Full-size smoothing, Fox and RIII checks can run for several seconds.
    const timeout = setTimeout(stop, theorem === r2Theorem ? 5_000 : 15_000);
    signal.addEventListener('abort', stop, { once: true });
    if (signal.aborted) stop();
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (part: string) => {
      output += part;
      if (output.length > (theorem === foxCertificateTheorem ? FOX_CERTIFICATE_LIMIT : 25_000)) child.kill();
    });
    child.stdin.on('error', () => child.kill());
    child.on('error', () => { clearTimeout(timeout); signal.removeEventListener('abort', stop); resolveResult(failure); });
    child.on('close', code => {
      clearTimeout(timeout);
      signal.removeEventListener('abort', stop);
      try {
        if (code !== 0) throw new Error();
        const result = JSON.parse(output);
        if (result.accepted === true && result.theorem === theorem && theorem === r2Theorem) {
          const strands = Number.isInteger(result.strands) && result.strands >= 2 && result.strands <= 6 ? result.strands : undefined;
          resolveResult({ status: 'accepted', theorem, strands });
        } else if (result.accepted === true && result.theorem === theorem && theorem === smoothingTheorem &&
          Number.isSafeInteger(result.circles) && result.circles > 0) {
          resolveResult({ status: 'accepted', theorem, circles: result.circles });
        } else if (result.accepted === true && result.theorem === theorem && theorem === foxCertificateTheorem &&
          typeof inputKey === 'string' && result.inputKey === inputKey) {
          resolveResult({ status: 'accepted', theorem, inputKey });
        } else if (result.accepted === true && result.theorem === theorem && theorem === r3Theorem &&
          result.strands === 3 && typeof inputKey === 'string' && result.inputKey === inputKey) {
          resolveResult({ status: 'accepted', theorem, inputKey, strands: 3 });
        } else if (result.accepted === false && typeof result.reason === 'string') {
          resolveResult({ status: 'rejected', stage: 'lean', reason: result.reason.slice(0, 240) });
        } else resolveResult(failure);
      } catch {
        resolveResult(failure);
      }
    });
    child.stdin.end(bytes);
  });
}

function install(root: string, use: (handler: (request: IncomingMessage, response: ServerResponse, next: () => void) => void) => void): void {
  const executable = process.platform === 'win32' ? 'knotcheck.exe' : 'knotcheck';
  const binary = resolve(root, '../../formalization/.lake/build/bin', executable);
  let running = 0;
  use((request, response, next) => {
    const theorem = routes.get(request.url?.split('?')[0] ?? '');
    if (!theorem) return next();
    const host = request.headers.host ?? '';
    const origin = request.headers.origin;
    const loopback = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host);
    if (!loopback || (origin && origin !== `http://${host}`)) {
      return answer(response, 403, { status: 'rejected', reason: '验证仅接受本机同源请求。' });
    }
    if (request.method !== 'POST' || request.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
      return answer(response, 415, { status: 'rejected', reason: '验证接口需要 POST JSON。' });
    }
    if (!existsSync(binary)) return answer(response, 503, { status: 'unavailable', reason: '本机尚未构建 Lean 验证器。' });
    if (running >= 2) return answer(response, 503, { status: 'unavailable', reason: '本机验证器繁忙。' });
    const controller = new AbortController();
    response.on('close', () => controller.abort());
    const limit = theorem === foxCertificateTheorem ? FOX_CERTIFICATE_LIMIT : CERTIFICATE_LIMIT;
    let size = 0;
    const chunks: Buffer[] = [];
    const readTimeout = setTimeout(() => request.destroy(), 5000);
    request.on('close', () => clearTimeout(readTimeout));
    request.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size <= limit) chunks.push(chunk);
      else if (!response.writableEnded) answer(response, 413, { status: 'rejected', stage: 'transport', reason: `证书超过 ${limit / 1024} KiB。` });
    });
    request.on('end', async () => {
      clearTimeout(readTimeout);
      if (response.writableEnded) return;
      const bytes = Buffer.concat(chunks);
      let inputKey: string | undefined;
      if (theorem === foxCertificateTheorem) {
        let value: unknown;
        try { value = JSON.parse(bytes.toString('utf8')); }
        catch { return answer(response, 200, { status: 'rejected', stage: 'transport', reason: 'Fox 证书不是有效 JSON。' }); }
        if (!validFoxShape(value)) return answer(response, 200, { status: 'rejected', stage: 'transport', reason: 'Fox 证书字段、格式或有界数据类型无效。' });
        const checked = checkDrawingFoxInput(value);
        if (!checked.accepted) return answer(response, 200, { status: 'rejected', stage: 'transport', reason: checked.reason });
        inputKey = checked.inputKey;
      }
      if (theorem === r3Theorem) {
        let value: unknown;
        try { value = JSON.parse(bytes.toString('utf8')); }
        catch { return answer(response, 200, { status: 'rejected', stage: 'transport', reason: 'RIII 证书不是有效 JSON。' }); }
        if (!validR3Shape(value)) return answer(response, 200, { status: 'rejected', stage: 'transport', reason: 'RIII 证书字段、格式或有界数据类型无效。' });
        const checked = checkR3InputIdentity(value);
        if (!checked.accepted) return answer(response, 200, { status: 'rejected', stage: 'transport', reason: checked.reason });
        inputKey = checked.inputKey;
      }
      if (running >= 2) return answer(response, 503, { status: 'unavailable', reason: '本机验证器繁忙。' });
      running++;
      try {
        const result = await runChecker(binary, bytes, theorem, controller.signal, inputKey);
        answer(response, result.status === 'unavailable' ? 503 : 200, result);
      } finally {
        running--;
      }
    });
  });
}

export function leanBridge(): Plugin {
  return {
    name: 'knotlab-local-lean',
    configureServer(server) { install(server.config.root, handler => server.middlewares.use(handler)); },
    configurePreviewServer(server) { install(server.config.root, handler => server.middlewares.use(handler)); },
  };
}
