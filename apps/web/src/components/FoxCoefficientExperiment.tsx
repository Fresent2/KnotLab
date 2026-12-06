import { useEffect, useMemo, useRef, useState } from 'react';
import { type DrawingFoxCertificate } from '../../../../packages/certificate-engine/fox';
import { LeanHelp } from './LeanHelp';

type Verdict={claim:DrawingFoxCertificate;coefficient:string;status:'pending'|'rejected'|'unexpected-acceptance'|'unavailable'|'cancelled';stage?:string;reason?:string;checkedAt?:string};
/** A deliberately false claim is sent unchanged to the existing real Lean HTTP bridge. */
export function FoxCoefficientExperiment({claim,originalAccepted}:{claim:DrawingFoxCertificate;originalAccepted:boolean}){
  const first=useMemo(()=>{
    for(let row=0;row<claim.matrix.length;row++)for(let col=0;col<claim.matrix[row].length;col++){
      const term=claim.matrix[row][col][0];
      if(term)return {row,col,exponent:term[0],coefficient:term[1]};
    }
    return undefined;
  },[claim]);
  const [coefficient,setCoefficient]=useState('');
  const [verdict,setVerdict]=useState<Verdict>();
  const request=useRef<AbortController|undefined>(undefined);
  const liveInput=useRef({claim,coefficient});liveInput.current={claim,coefficient};
  const current=verdict?.claim===claim&&verdict.coefficient===coefficient?verdict:undefined;
  useEffect(()=>()=>{request.current?.abort();request.current=undefined;},[claim,coefficient]);
  function changeCoefficient(value:string){
    // Editing is a new intent even when the reader later returns to the same
    // text. An aborted pending observation must never revive on A → B → A.
    request.current?.abort();request.current=undefined;
    setVerdict(undefined);setCoefficient(value);
  }
  const valid=/^-?[1-9][0-9]*$/.test(coefficient)&&coefficient.length<=200&&coefficient!==first?.coefficient;
  function makeAltered(){
    const copy:DrawingFoxCertificate=JSON.parse(JSON.stringify(claim));
    copy.matrix[first!.row][first!.col]=copy.matrix[first!.row][first!.col].map((term,index)=>index===0?[term[0],coefficient] as const:term);
    return copy;
  }
  async function verify(){
    if(!first||!valid||!originalAccepted)return;
    request.current?.abort();
    const controller=new AbortController();request.current=controller;
    const pending:Verdict={claim,coefficient,status:'pending'};setVerdict(pending);
    const live=()=>!controller.signal.aborted&&request.current===controller&&liveInput.current.claim===claim&&liveInput.current.coefficient===coefficient;
    let result:Verdict;
    try{
      const response=await fetch(import.meta.env.BASE_URL+'api/verify-fox',{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(makeAltered()),
        signal:AbortSignal.any([controller.signal,AbortSignal.timeout(20_000)])
      });
      const data:unknown=await response.json();
      if(!live())return;
      if(typeof data!=='object'||data===null||!('status' in data))throw Error('Invalid reply');
      const reply=data as Record<string,unknown>;
      if(reply.status==='rejected'&&typeof reply.reason==='string'){
        result={claim,coefficient,status:'rejected',stage:typeof reply.stage==='string'?reply.stage:undefined,reason:reply.reason,checkedAt:new Date().toISOString()};
      }else if(reply.status==='accepted'){
        result={claim,coefficient,status:'unexpected-acceptance',reason:'检查器意外接受了改动后的矩阵；这一结果不支持证书可靠性示范。请保留下载的输入与回执供检查。',checkedAt:new Date().toISOString()};
      }else if(reply.status==='unavailable'&&typeof reply.reason==='string'){
        result={claim,coefficient,status:'unavailable',reason:reply.reason};
      }else throw Error('Invalid reply');
    }catch{
      if(!live())return;
      result={claim,coefficient,status:'unavailable',reason:'没有收到本机检查器的有效回执；普通静态教学站不能执行 Lean。'};
    }
    if(!live())return;
    setVerdict(previous=>previous===pending?result:previous);request.current=undefined;
  }
  if(!first)return null;
  const download=(value:unknown,name:string)=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)+'\n'],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  return <section className="fox-coefficient-experiment" aria-label="改动一个矩阵系数的真实拒绝实验">
    <h4>再改动一个矩阵系数</h4>
    <p>先取得上方正确证书的真实接受回执，再编辑下列系数。只改提交副本中的矩阵，关系字、Fox前缀、余子式和原模型保持原值；错误副本会原样送给同一个本机检查器。</p>
    <p>选中 M<sub>{first.row+1},{first.col+1}</sub> 的 t<sup>{first.exponent}</sup> 项，原系数为 <strong>{first.coefficient}</strong>。</p>
    <div className="fox-coefficient-controls">
      <label>改为非零整数 <input aria-label="反例矩阵系数" inputMode="numeric" value={coefficient} onChange={e=>changeCoefficient(e.target.value)} maxLength={200}/></label>
      <button type="button" onClick={()=>changeCoefficient((BigInt(first.coefficient)+(first.coefficient==='-1'?2n:1n)).toString())}>填入一个错误系数</button>
      <button type="button" onClick={verify} disabled={!valid||!originalAccepted||current?.status==='pending'}>提交改动后的证书</button>
      {current?.status==='pending'&&<button type="button" onClick={()=>{request.current?.abort();request.current=undefined;setVerdict({claim,coefficient,status:'cancelled'});}}>取消反例核验</button>}
    </div>
    {!originalAccepted&&<p className="muted">正确证书尚未取得本次接受回执。静态版可以查看证明与账本，不能预先标记这次核验成功。</p>}
    {coefficient&&!valid&&<p role="alert">请输入不同于原值的非零整数；最多200位（含符号）。</p>}
    <p role="status" data-testid="fox-tamper-status">
      {current?.status==='rejected'?(current.stage==='lean'?'本机 Lean 已实际拒绝改动后的矩阵':'提交被传输检查拒绝，尚未证明 Lean 拒绝'):
       current?.status==='pending'?'正在提交错误副本给本机 Lean':
       current?.status==='unexpected-acceptance'?'检查器意外接受：需要调查':
       current?.status==='unavailable'?'本机反例核验不可用':
       current?.status==='cancelled'?'已取消反例核验':'错误副本尚未提交'}
    </p>
    {current?.reason&&<p>{current.reason}</p>}
    {current?.checkedAt&&<p>实际回执时间：<time dateTime={current.checkedAt}>{new Date(current.checkedAt).toLocaleString('zh-CN',{hour12:false,timeZoneName:'short'})}</time>；阶段：{current.stage??current.status}。</p>}
    {current?.status==='unavailable'&&<LeanHelp/>}
    {valid&&<button type="button" onClick={()=>download(makeAltered(),'KnotLab-Fox-altered-certificate.json')}>下载改动后的证书</button>}
    {current&&current.status!=='pending'&&<button type="button" onClick={()=>download({version:1,purpose:'one-coefficient-rejection-demonstration',inputKey:claim.inputKey,change:{...first,to:coefficient},status:current.status,stage:current.stage,reason:current.reason,checkedAt:current.checkedAt},'KnotLab-Fox-rejection-observation.json')}>下载本次反例核验记录</button>}
  </section>;
}
