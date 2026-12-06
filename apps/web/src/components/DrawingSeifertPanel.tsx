import { useMemo, useState } from 'react';
import type { Projection } from '../../../../packages/geometry-engine/projection';
import { seifertOfDiagram } from '../../../../packages/diagram-engine/seifert';
import { fittedProjection } from './DrawingLedgers';
import { SmoothingStateView } from './DiagramView';
import { MathText } from './MathText';

const COLORS=['var(--diagram-ink)','#07877c','#ae5b19','#3267b4','#c14773','#647b25'];
export function DrawingSeifertPanel({projection,onCrossing}:{projection:Projection;onCrossing:(index:number)=>void}){
  const [selected,setSelected]=useState<number|null>(null),[showBands,setShowBands]=useState(true),[cycle,setCycle]=useState<number>();
  const fitted=useMemo(()=>fittedProjection(projection),[projection]);
  const calculation=useMemo(()=>{try{return{data:seifertOfDiagram(projection.diagram)};}catch(error){return{error:error instanceof Error?error.message:'Seifert 数据提取失败。'};}},[projection]);
  if(!calculation.data)return <p role="alert" className="error-text">{calculation.error}</p>;
  const data=calculation.data,activeCycle=cycle===undefined?undefined:data.cycleBasis[cycle];
  const activeBands=new Set(activeCycle?.steps.map(step=>step.band)??[]);
  const choose=(index:number)=>{setSelected(index);onCrossing(index);};
  const n=data.circles.length,positions=data.circles.map((_,i)=>({x:n===1?180:180+125*Math.cos(2*Math.PI*i/n-Math.PI/2),y:n===1?140:140+100*Math.sin(2*Math.PI*i/n-Math.PI/2)}));
  return <article className="drawing-ledger seifert-ledger" aria-label="Seifert 圈带实验">
    <h3>1. 当前图的有向平滑</h3>
    <p>每个交叉只选取“一入接一出”的相邻端口配对，沿原弧方向追踪全部闭环。圈号与下面的圈带图相同。</p>
    <label className="seifert-band-toggle"><input type="checkbox" checked={showBands} onChange={e=>setShowBands(e.target.checked)}/> 显示原交叉对应的半扭带</label>
    <div className="drawing-ledger-plot"><SmoothingStateView projection={fitted} choices={data.choices} selected={selected} expectedCircles={n} onSelect={choose} oriented bands={showBands?data.bands:undefined}/></div>
    <p className="muted">曲线是实际平滑图；半扭带以原交叉处的局部投影示意。尚未构造可旋转的三维曲面嵌入。</p>
    <dl className="drawing-facts"><div><dt>Seifert 圈</dt><dd data-testid="seifert-circles">{n}</dd></div><div><dt>半扭带</dt><dd data-testid="seifert-bands">{data.bands.length}</dd></div><div><dt>边界分支</dt><dd>{data.boundaryComponents}</dd></div></dl>
    <h3>2. 圈与带的真实对应</h3>
    <svg className="seifert-graph" viewBox="0 0 360 280" role="img" aria-label="当前 Seifert 圈带关系图">
      {data.bands.map(band=>{
        // Use one undirected display axis for parallel edges. The ordered endpoints
        // in band.circles still determine the table and the integer cycle basis.
        const left=Math.min(...band.circles),right=Math.max(...band.circles),a=positions[left],b=positions[right];
        const siblings=data.bands.filter(v=>(v.circles[0]===left&&v.circles[1]===right)||(v.circles[0]===right&&v.circles[1]===left));
        const index=siblings.findIndex(v=>v.crossing===band.crossing),offset=(index-(siblings.length-1)/2)*56;
        const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,cx=(a.x+b.x)/2-dy/len*offset,cy=(a.y+b.y)/2+dx/len*offset;
        const path=left===right?`M${a.x-10},${a.y}C${a.x-70},${a.y-70} ${a.x+70},${a.y-70} ${a.x+10},${a.y}`:`M${a.x},${a.y}Q${cx},${cy} ${b.x},${b.y}`;
        return <g key={band.crossing} role="button" tabIndex={0} aria-label={`选择 Seifert 带 C${band.crossing+1}`} aria-pressed={selected===band.crossing} onClick={()=>choose(band.crossing)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(band.crossing);}}}>
          <path d={path} fill="none" stroke="transparent" strokeWidth="13"/><path d={path} fill="none" stroke={activeBands.has(band.crossing)||selected===band.crossing?'var(--violet)':'var(--muted)'} strokeWidth={activeBands.has(band.crossing)?3:1.5} strokeDasharray={data.treeBands.includes(band.crossing)?undefined:'5 4'}/>
          <text x={left===right?a.x:(a.x+b.x+2*cx)/4} y={left===right?a.y-45:(a.y+b.y+2*cy)/4-4} textAnchor="middle">C{band.crossing+1}{band.sign===1?'+':'−'}</text>
        </g>;
      })}
      {positions.map((p,i)=><g key={i}><circle cx={p.x} cy={p.y} r="14" fill="var(--panel)" stroke={COLORS[i%COLORS.length]} strokeWidth="2"/><text x={p.x} y={p.y+4} textAnchor="middle">{i+1}</text></g>)}
    </svg>
    <p>实线是一棵生成森林，虚线是余下的带。它们记录连接关系，图上的位置不代表曲面的空间高度。</p>
    <div className="drawing-table-scroll"><table aria-label="Seifert 圈带关联"><thead><tr><th>交叉 / 带</th><th>带的计算方向</th><th>交叉符号</th><th>有向平滑</th></tr></thead><tbody>{data.bands.map(b=><tr key={b.crossing} className={selected===b.crossing?'selected':''}><td><button onClick={()=>choose(b.crossing)}>C{b.crossing+1}</button></td><td><MathText>{`b_{${b.crossing+1}}:\\ ${b.circles[0]+1}\\longrightarrow ${b.circles[1]+1}`}</MathText></td><td>{b.sign===1?'+1':'−1'}</td><td>{data.choices[b.crossing]}</td></tr>)}</tbody></table></div>
    <h3>3. Euler 特征与当前曲面的亏格</h3>
    <MathText block>{`\\chi(F)=s-c=${n}-${data.bands.length}=${data.euler}`}</MathText>
    <MathText block>{`\\sum_i g(F_i)=\\frac{2k-\\mu-\\chi(F)}2=\\frac{2\\cdot${data.surfaces.length}-${data.boundaryComponents}-(${data.euler})}2=${data.genus}`}</MathText>
    <p data-testid="seifert-genus">本图构造的曲面总亏格：{data.genus}。这是当前 Seifert 算法曲面的亏格，不是对纽结最小亏格的判定。</p>
    <div className="drawing-table-scroll"><table aria-label="Seifert 曲面连通分支"><thead><tr><th>曲面分支</th><th>圈数</th><th>带数</th><th>边界数</th><th>χ</th><th>亏格</th></tr></thead><tbody>{data.surfaces.map((s,i)=><tr key={i}><td>{i+1}</td><td>{s.circles.length}</td><td>{s.bands.length}</td><td>{s.boundaryComponents}</td><td>{s.euler}</td><td>{s.genus}</td></tr>)}</tbody></table></div>
    <h3>4. 圈带图的整数循环基</h3>
    <p>每条非树带沿上表的计算方向走一次，再沿树中唯一路径返回。循环系数的正负表示顺着或逆着该方向，与交叉的正负号独立；内核逐项核对整数边界为零。</p>
    <MathText block>{`\\operatorname{rank}H_1(F;\\mathbb Z)=c-s+k=${data.cycleBasis.length}`}</MathText>
    {data.cycleBasis.length?<div className="seifert-cycles">{data.cycleBasis.map((basis,i)=><button key={basis.chord} aria-pressed={cycle===i} onClick={()=>setCycle(cycle===i?undefined:i)}><MathText>{`z_{${i+1}}=${basis.steps.map((step,j)=>`${step.sign<0?'-':j?'+':''}b_{${step.band+1}}`).join('')}`}</MathText></button>)}</div>:<p>圈带图是森林，循环基为空；每个曲面分支是圆盘。</p>}
    <p>该基来自圈带图的生成森林，尚未给出基环的空间正推离和两两链接数，因此此处不输出通用 Seifert 矩阵。</p>
    <a href="#course/alex-unit">继续学习 Seifert 圈、曲面与矩阵的条件</a>
    <a href="#sources">文献：Collins，§2.1，定理 2.3、引理 2.6 与推论 2.7</a>
    <p className="drawing-scope">当前输出是经过端口追踪与整数关系核对的圈、带、生成森林和循环；没有实时 Lean 几何证书。图修改后全部数据从当前 Diagram 重新生成。</p>
  </article>;
}
