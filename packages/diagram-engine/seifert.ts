import { assertPlanarDiagram, countCircles, smoothing, traceSmoothingCircles } from './diagram';
import { crossingSign, type Diagram } from '../knot-model/diagram';
import { DisjointSet } from '../math-core/disjoint-set';

export interface SeifertCircle { index: number; arcIndices: number[]; isolatedCircle?: number }
export interface SeifertBand { crossing: number; circles: readonly [number, number]; sign: 1 | -1 }
export interface SeifertCycleStep { band: number; sign: 1 | -1 }
export interface SeifertCycle { chord: number; steps: SeifertCycleStep[] }
export interface SeifertSurfaceComponent { circles: number[]; bands: number[]; boundaryComponents: number; euler: number; genus: number }
export interface SeifertData {
  choices: ('A' | 'B')[]; circles: SeifertCircle[]; bands: SeifertBand[];
  surfaces: SeifertSurfaceComponent[]; boundaryComponents: number; euler: number; genus: number;
  treeBands: number[]; cycleBasis: SeifertCycle[];
}

/** Actual oriented smoothing: each local pair connects one incoming port to one outgoing port. */
export function seifertOfDiagram(diagram: Diagram): SeifertData {
  assertPlanarDiagram(diagram);
  if (!diagram.crossings.length && !diagram.isolatedCircles) throw new Error('Seifert 实验需要非空定向链环。');
  const choices = diagram.crossings.map(crossing => {
    const possible = (['A','B'] as const).filter(choice => smoothing(crossing,choice).every(([p,q]) => crossing.incoming[p] !== crossing.incoming[q]));
    if (possible.length !== 1) throw new Error('该交叉没有唯一的有向平滑。');
    return possible[0];
  });
  const traced = traceSmoothingCircles(diagram,choices);
  const circles: SeifertCircle[] = traced.circles.map((steps,index) => {
    if (steps.some(step => step.from !== diagram.arcs[step.arc].from)) throw new Error('Seifert 圈方向追踪不一致。');
    return {index,arcIndices:steps.map(step=>step.arc)};
  });
  for (let i=0;i<traced.isolatedCircles;i++) circles.push({index:circles.length,arcIndices:[],isolatedCircle:i});
  const circleOfPort = new Array<number>(4*diagram.crossings.length).fill(-1);
  circles.forEach(circle=>circle.arcIndices.forEach(arc=>{
    const {from,to}=diagram.arcs[arc];circleOfPort[from]=circle.index;circleOfPort[to]=circle.index;
  }));
  if (circleOfPort.some(c=>c<0)) throw new Error('Seifert 圈没有覆盖全部端口。');
  const bands: SeifertBand[] = diagram.crossings.map((crossing,index)=>{
    const pairs=smoothing(crossing,choices[index]);
    if(pairs.some(([p,q])=>circleOfPort[4*index+p]!==circleOfPort[4*index+q])) throw new Error('局部有向平滑与圈归属不相符。');
    return {crossing:index,circles:[circleOfPort[4*index+pairs[0][0]],circleOfPort[4*index+pairs[1][0]]],sign:crossingSign(crossing)};
  });
  const forest=new DisjointSet(circles.length),treeBands:number[]=[],chords:number[]=[];
  for(const band of bands){const [a,b]=band.circles;if(forest.root(a)!==forest.root(b)){forest.join(a,b);treeBands.push(band.crossing);}else chords.push(band.crossing);}
  const roots=[...new Set(circles.map(c=>forest.root(c.index)))];
  const surfaces:SeifertSurfaceComponent[]=roots.map(root=>({circles:circles.filter(c=>forest.root(c.index)===root).map(c=>c.index),
    bands:bands.filter(b=>forest.root(b.circles[0])===root).map(b=>b.crossing),boundaryComponents:0,euler:0,genus:0}));
  const surfaceOfCircle=(c:number)=>roots.indexOf(forest.root(c));
  // The original directed strand permutation counts the actual boundary components, not circles of a smoothing.
  const outgoingArc = new Map(diagram.arcs.map((arc,index)=>[arc.from,index]));
  const seen=new Set<number>();
  for(let start=0;start<diagram.arcs.length;start++){
    if(seen.has(start))continue;
    const owner=surfaceOfCircle(circleOfPort[diagram.arcs[start].from]);
    let arc=start,guard=0;
    do{
      if(seen.has(arc)||guard++>diagram.arcs.length)throw new Error('原链环的方向追踪没有闭合。');
      seen.add(arc);const {from,to}=diagram.arcs[arc];
      if(surfaceOfCircle(circleOfPort[from])!==owner)throw new Error('一个边界分支落在不同圈带连通块中。');
      const nextPort=4*Math.floor(to/4)+(to%4+2)%4;
      const next=outgoingArc.get(nextPort);if(next===undefined)throw new Error('缺少对径出端的有向弧。');arc=next;
    }while(arc!==start);
    surfaces[owner].boundaryComponents++;
  }
  circles.filter(c=>c.isolatedCircle!==undefined).forEach(c=>surfaces[surfaceOfCircle(c.index)].boundaryComponents++);
  for(const surface of surfaces){
    surface.euler=surface.circles.length-surface.bands.length;
    const twiceGenus=2-surface.boundaryComponents-surface.euler;
    if(!surface.boundaryComponents||twiceGenus<0||twiceGenus%2)throw new Error('圈带数据不满足定向有边界曲面的 Euler 关系。');
    surface.genus=twiceGenus/2;
  }
  const adjacency=circles.map(()=>[] as {to:number;band:number;sign:1|-1}[]);
  for(const index of treeBands){const [a,b]=bands[index].circles;adjacency[a].push({to:b,band:index,sign:1});adjacency[b].push({to:a,band:index,sign:-1});}
  const treePath=(start:number,finish:number):SeifertCycleStep[]=>{
    const queue=[{circle:start,path:[] as SeifertCycleStep[]}],visited=new Set<number>();
    for(let i=0;i<queue.length;i++){
      const {circle,path}=queue[i];if(circle===finish)return path;visited.add(circle);
      for(const edge of adjacency[circle])if(!visited.has(edge.to))queue.push({circle:edge.to,path:[...path,{band:edge.band,sign:edge.sign}]});
    }
    throw new Error('生成森林未连通弦的两个端点。');
  };
  const cycleBasis=chords.map(chord=>{
    const [a,b]=bands[chord].circles;
    const steps:SeifertCycleStep[]=[{band:chord,sign:1},...treePath(b,a)];
    const boundary=circles.map(()=>0);
    for(const step of steps){const [u,v]=bands[step.band].circles;boundary[u]-=step.sign;boundary[v]+=step.sign;}
    if(boundary.some(value=>value!==0))throw new Error('圈带图基本循环的整数边界不为零。');
    return{chord,steps};
  });
  const boundaryComponents=surfaces.reduce((sum,s)=>sum+s.boundaryComponents,0),euler=circles.length-bands.length,genus=surfaces.reduce((sum,s)=>sum+s.genus,0);
  if(boundaryComponents!==countCircles(diagram)||cycleBasis.length!==bands.length-circles.length+surfaces.length)throw new Error('Seifert 分支或循环秩的独立核对失败。');
  return{choices,circles,bands,surfaces,boundaryComponents,euler,genus,treeBands,cycleBasis};
}
