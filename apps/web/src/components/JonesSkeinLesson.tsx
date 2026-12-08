import { useEffect, useState } from 'react';
import type { jonesSkeinAt } from '../../../../packages/knowledge-engine/jones-skein';
import { MathText, Polynomial } from './MathText';

const examples = [
  { title: '正三叶结', strands: 2, word: [1, 1, 1] },
  { title: '八字结', strands: 3, word: [1, -2, 1, -2] },
  { title: '单个卷曲', strands: 2, word: [1] },
];
type Reply = { result?: ReturnType<typeof jonesSkeinAt>; error?: string };

function SkeinValues({ example, slot }: { example: typeof examples[number]; slot: number }) {
  const [reply, setReply] = useState<Reply>({});
  useEffect(() => {
    const worker = new Worker(new URL('../jones-skein.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (event: MessageEvent<Reply>) => setReply(event.data);
    worker.onerror = () => setReply({ error: '无法加载课程计算，请刷新后重试。' });
    worker.postMessage({ braid: { strands: example.strands, word: example.word }, slot });
    return () => worker.terminate();
  }, [example, slot]);
  const { result } = reply;
  if (!result) return <p role="status">{reply.error ?? '正在计算三个闭包…'}</p>;
  return <div className="skein-values" aria-live="polite">
    <div className="skein-table"><table><thead><tr><th>局部接法</th><th>辫词</th><th>分支数</th><th>Jones 多项式</th></tr></thead>
      <tbody>{([['正交叉', result.plus], ['负交叉', result.minus], ['定向平滑', result.smooth]] as const).map(([label, row]) =>
        <tr key={label}><th scope="row">{label}</th><td>{row.braid.word.join(', ') || '空词'}</td><td>{row.components}</td><td><Polynomial terms={row.jones} jones /></td></tr>)}</tbody></table></div>
    <dl className="skein-sides"><dt>等式左边</dt><dd><Polynomial terms={result.left} jones /></dd><dt>等式右边</dt><dd><Polynomial terms={result.right} jones /></dd></dl>
    <p role="status">{result.equal ? '本例两边每一项的系数都相等。' : '本例两边的系数有差异。'}</p>
  </div>;
}

export function JonesSkeinLesson() {
  const [exampleId, setExampleId] = useState(0);
  const [slot, setSlot] = useState(0);
  const example = examples[exampleId];
  return <section className="skein-lesson" aria-label="Jones 三图关系实验">
    <h4 tabIndex={-1}>替换一个交叉，核对三份结果</h4>
    <p>选定闭辫的一层。窗外的辫词相同，窗内依次取正交叉、负交叉和顺着两股方向的平滑。表中用带符号的数字表示辫生成元。</p>
    <MathText block>{'t^{-1}V_{+}-tV_{-}=(t^{1/2}-t^{-1/2})V_{0}'}</MathText>
    <div className="skein-selectors"><label>闭辫示例 <select value={exampleId} onChange={e => { setExampleId(Number(e.target.value)); setSlot(0); }}>{examples.map((item, i) => <option key={item.title} value={i}>{item.title}</option>)}</select></label>
      <label>替换位置 <select value={slot} onChange={e => setSlot(Number(e.target.value))}>{example.word.map((g, i) => <option key={i} value={i}>第 {i + 1} 层（{g}）</option>)}</select></label></div>
    <SkeinValues key={exampleId + '/' + slot} example={example} slot={slot} />
  </section>;
}
