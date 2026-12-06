export function LeanHelp() {
  return <details className="lean-help">
    <summary>怎样启用本机 Lean 核验</summary>
    <p>静态站可以阅读已审计声明并精确计算多项式。当前证书须交给本机真实的 <code>knotcheck</code>，收到接受回执后才会显示已验证。</p>
    <p>下载完整项目，安装 Node.js 22.12+ 与 Elan 后，在项目目录运行：</p>
    <pre><code>{'npm ci\nnpm run formal:prepare\nnpm run formal:verify\nnpm run dev'}</code></pre>
    <p>打开本机终端给出的地址，再提交同一输入。项目固定 Lean/Mathlib 4.24.0；首次准备需要联网。</p>
  </details>;
}
