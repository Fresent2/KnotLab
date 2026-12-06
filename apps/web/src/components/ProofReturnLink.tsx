import { useCallback, useEffect, useState, type MouseEvent } from 'react';
import { theoremFor, theoremHref } from '../../../../packages/knowledge-engine/theorems';
const key='knotlab-proof-origin-v1';
interface Origin { id:string; destination:string }
let memory:Origin|undefined;
function read():Origin|undefined {
  try {
    const saved=sessionStorage.getItem(key);
    if(saved){const value:unknown=JSON.parse(saved);if(typeof value==='object'&&value!==null&&'id' in value&&'destination' in value&&typeof value.id==='string'&&typeof value.destination==='string'&&theoremFor(value.id))return value as Origin;}
  }catch{/* Navigation also works without storage. */}
  return memory;
}
const isProofReadingHash=(hash:string)=>/^#(?:theorem|knowledge|lean)\//.test(hash);
function forget(){memory=undefined;try{sessionStorage.removeItem(key);}catch{/* optional */}}
function clear(){forget();window.dispatchEvent(new Event('knotlab-proof-origin'));}
/** Keep one original proposition through a chain of linked definitions/lemmas. */
export function rememberProofLink(event:MouseEvent<HTMLElement>,theoremId:string){
  const anchor=(event.target as HTMLElement).closest<HTMLAnchorElement>('a[href]');
  const destination=anchor?.getAttribute('href');
  if(!destination||!isProofReadingHash(destination))return;
  const previous=read();
  const id=previous&&location.hash!==theoremHref(previous.id)?previous.id:theoremId;
  if(destination===theoremHref(id)){clear();return;}
  memory={id,destination};
  try{sessionStorage.setItem(key,JSON.stringify(memory));}catch{/* optional */}
  window.dispatchEvent(new Event('knotlab-proof-origin'));
}
export function ProofReturnLink(){
  const [origin,setOrigin]=useState(read);
  const [hash,setHash]=useState(location.hash);
  const synchronize=useCallback(()=>{
    const currentHash=location.hash;
    // A workbench, source catalogue, course or theorem-index visit ends this
    // chain. A later proposition then becomes a new origin.
    if(!isProofReadingHash(currentHash))forget();
    const next=read();
    // read() may parse a fresh object; avoid a new commit for identical data.
    setOrigin(current=>current?.id===next?.id&&current?.destination===next?.destination?current:next);
    setHash(currentHash);
  },[]);
  useEffect(()=>{
    window.addEventListener('hashchange',synchronize);window.addEventListener('popstate',synchronize);
    window.addEventListener('knotlab-proof-origin',synchronize);
    return()=>{window.removeEventListener('hashchange',synchronize);window.removeEventListener('popstate',synchronize);
      window.removeEventListener('knotlab-proof-origin',synchronize);};
  },[synchronize]);
  useEffect(()=>{
    // App writes history.pushState in its parent effect, without hashchange.
    // This microtask runs after that commit's effects. No global history API
    // is replaced, and an unmounted or superseded commit cannot update state.
    let active=true;
    queueMicrotask(()=>{if(active)synchronize();});
    return()=>{active=false;};
  });
  if(!origin||hash===theoremHref(origin.id)||!isProofReadingHash(hash))return null;
  return <nav className="proof-origin-return" aria-label="证明追溯返回"><a href={theoremHref(origin.id)} onClick={clear}>← 返回原命题：{theoremFor(origin.id)!.name}</a><span>沿定义和引理继续阅读后，仍可回到原证明。</span></nav>;
}
