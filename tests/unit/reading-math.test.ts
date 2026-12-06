import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import katex from 'katex';
import { readingTokens } from '../../packages/knowledge-engine/reading-math';
import { ReadingText } from '../../apps/web/src/components/ReadingText';
import nodes from '../../data/knowledge/nodes.json';
import teaching from '../../data/knowledge/teaching.json';
import curriculum from '../../data/knowledge/curriculum.json';
import registry from '../../data/knowledge/theorems.json';
import studies from '../../data/knowledge/course-study.json';
import relations from '../../data/knowledge/relations.json';
import baseline from '../../evidence/iteration-05/curriculum/baseline.json';
import previousRegistry from '../../evidence/iteration-07/curriculum/baseline-theorems.json';

const proseKeys = new Set(['statement','intuition','body','text','hypotheses','strategy','obligations','example','summary','conclusion','input','objectives','pitfall','question','hint','answer','scope','goal','description','caption','proofScope','remainingGap','assessment']);
function authoredMath(): {path: string; tex: string; block: boolean}[] {
  const output: {path: string;tex: string;block: boolean}[]=[];
  function walk(value:unknown,path:string,key='') {
    if(typeof value==='string') {
      if(key==='formula') output.push({path,tex:value,block:true});
      if(proseKeys.has(key)) for(const token of readingTokens(value)) if(token.kind==='math')output.push({path,tex:token.value,block:token.block});
      return;
    }
    if(Array.isArray(value)) {
      if(value.length===3&&typeof value[2]==='string') {
        if(value[1]==='math')output.push({path,tex:value[2],block:false});
        else for(const token of readingTokens(value[2]))if(token.kind==='math')output.push({path,tex:token.value,block:token.block});
      }
      value.forEach((item,index)=>walk(item,path+'.'+index,key));return;
    }
    if(value&&typeof value==='object')for(const [k,v] of Object.entries(value))walk(v,path+'.'+k,k);
  }
  walk({nodes,teaching,curriculum,registry,studies,relations},'published');return output;
}

describe('explicit LaTeX in mathematical reading',()=>{
  it('recognizes inline, display and parenthesized TeX while preserving code',()=>{
    const tokens=readingTokens('先读 $x^{-1}$，再读 \\(t^2\\)。\n$$\nJ=\\begin{pmatrix}1&t\\\\0&1\\end{pmatrix}\n$$ `x_y=$literal$` \\[\\Delta(1)=1\\]');
    expect(tokens.filter(t=>t.kind==='math').map(t=>[t.value,t.block])).toEqual([
      ['x^{-1}',false],['t^2',false],['\nJ=\\begin{pmatrix}1&t\\\\0&1\\end{pmatrix}\n',true],['\\Delta(1)=1',true]
    ]);
    expect(tokens.find(t=>t.kind==='code')?.value).toBe('x_y=$literal$');
  });
  it('does not guess formulas, consume unmatched delimiters or interpret escaped dollars',()=>{
    for(const text of ['x^2 is plain until authored','$unfinished','价格 \\$5','KnotLab.FoxCheck.check_sound']) {
      expect(readingTokens(text)).toEqual([{kind:'text',value:text}]);
    }
  });
  it('keeps prose and code escaped and does not execute untrusted markup',()=>{
    const html=renderToStaticMarkup(createElement(ReadingText,{children:'<img src=x onerror=alert(1)> `a_b` 与 $t^{-1}$'}));
    expect(html).toContain('&lt;img');expect(html).not.toContain('<img');
    expect(html).toContain('<code>a_b</code>');expect(html).toContain('data-math-source="t^{-1}"');
    expect(html).toContain('katex-mathml');expect(html).not.toContain('katex-error');
  });
  it('parses every authored mathematical fragment across all nodes, lessons and theorem pages strictly',()=>{
    const fragments=authoredMath();expect(fragments.length).toBeGreaterThan(5000);
    const errors=fragments.flatMap(({path,tex,block})=>{
      try{katex.renderToString(tex,{displayMode:block,throwOnError:true,strict:'error',trust:false});return [];}
      catch(error){return [{path,tex,error:String(error)}];}
    });
    expect(errors).toEqual([]);
  });
  it('preserves historical IDs and the exact meaning of sensitive exponents and matrices',()=>{
    const lessons=(curriculum as {lessons:{id:string;body:string;sections:{id:string;body:string}[]}[]}[]).flatMap(c=>c.lessons);
    expect(nodes.map(n=>n.id)).toEqual(baseline.nodeIds);
    expect(lessons.map(l=>l.id)).toEqual(baseline.lessonIds);
    const byId=new Map(lessons.map(l=>[l.id,l]));
    expect(byId.get('alex-unit')!.body).toContain(String.raw`$t^{-(m+M)/2}$`);
    expect(byId.get('jones-variable')!.body).toContain(String.raw`$A=t^{-1/4}$`);
    expect(byId.get('jones-variable')!.body).toContain(String.raw`$-t^{1/2}-t^{5/2}$`);
    expect(byId.get('local-moves')!.sections!.find(s=>s.id==='iteration03-sign-algebra')!.body).toContain(String.raw`u_{x}v_{y}-u_{y}v_{x}`);
    expect(nodes.find(n=>n.id==='fox-wirtinger-row')!.statement).toContain(String.raw`o^{-\varepsilon }v^{-1}`);
  });
  it('keeps each new proof boundary and separates new formal proofs from written completions',()=>{
    const byId=new Map(registry.records.map(t=>[t.id,t]));
    expect(byId.get('fox-certificate-soundness')!.status).toBe('A');
    expect(byId.get('fox-certificate-soundness')!.leanNames).toContain('KnotLab.FoxCheck.check_port_owner');
    expect(byId.get('trefoil-presentation-equivalence')!.status).toBe('A');
    expect(byId.get('trefoil-group')!.status).toBe('B');
    expect(byId.get('seifert-circle-band-euler')!.status).toBe('C');
    const previousById = new Map(previousRegistry.records.map(t => [t.id, t]));
    const writtenCompletions = registry.records.filter(t => t.status === 'A'
      && previousById.get(t.id)?.leanCoverage === 'complete'
      && !previousById.get(t.id)?.naturalComplete).map(t => t.id);
    expect(registry.increment.naturalCompletionsWithExistingLean).toEqual(writtenCompletions);
    expect(writtenCompletions).toHaveLength(0);
    for(const id of baseline.theoremIds)expect(byId.has(id)).toBe(true);
  });
});
