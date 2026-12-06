import { useEffect, useState } from 'react';
import { declarationLocations } from '../../../../packages/knowledge-engine/knowledge';

const sources = import.meta.glob<string>('../../../../formalization/KnotLab/*.lean', { query: '?raw', import: 'default' });

export function LeanSource({ name }: { name: string }) {
  const location = Object.hasOwn(declarationLocations, name) ? declarationLocations[name] : undefined;
  const path = location && location.module.replaceAll('.', '/') + '.lean';
  const load = path ? sources['../../../../formalization/' + path] : undefined;
  const [source, setSource] = useState<{ name: string; excerpt?: string; full?: string }>();
  const [copyStatus, setCopyStatus] = useState('');

  useEffect(() => {
    if (!load || !location) return;
    let current = true;
    load().then(value => {
      if (current) setSource({ name, excerpt: value.split(/\r?\n/).slice(location.line - 1, location.end).join('\n'), full: value });
    }).catch(() => {
      if (current) setSource({ name });
    });
    setCopyStatus('');
    return () => { current = false; };
  }, [load, location, name]);

  return <div className="lean-source" data-reader-pending={load && source?.name !== name ? 'true' : undefined}>
    {path && <code className="source-path">{path}:{location.line}</code>}
    {!load ? <p role="status">这个声明的源码位置不可用。</p>
      : source?.name !== name ? <p role="status">正在载入 Lean 源码…</p>
        : source.excerpt ? <><pre><code>{source.excerpt}</code></pre>
          <div className="lean-source-actions"><button onClick={async () => {
            try { await navigator.clipboard.writeText(source.excerpt!); setCopyStatus('声明代码已复制'); }
            catch { setCopyStatus('浏览器未允许复制，可直接选择代码或下载模块。'); }
          }}>复制此声明</button><button onClick={() => {
            const url = URL.createObjectURL(new Blob([source.full!], { type: 'text/plain;charset=utf-8' }));
            const link = document.createElement('a'); link.href = url; link.download = path!.split('/').at(-1)!; link.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
          }}>下载完整 Lean 模块</button><span role="status">{copyStatus || '完整模块保留 imports；在项目固定工具链中编译。'}</span></div></>
          : <p role="status">Lean 源码载入失败。</p>}
  </div>;
}
