import { describe,expect,it } from 'vitest';
import { analyzeDrawing,mirrorDrawing,reverseDrawing } from '../../packages/geometry-engine/drawing';
import { makeDrawingExample } from '../../packages/geometry-engine/drawing-examples';
import { insertRICurl,suggestedRIRadius } from '../../packages/geometry-engine/drawing-ri';
import { seifertOfDiagram } from '../../packages/diagram-engine/seifert';
import { diagramFromBraid,smoothing } from '../../packages/diagram-engine/diagram';
import { traceBraid } from '../../packages/knot-model/braid';
import { seifertBandRails } from '../../packages/geometry-engine/seifert-band';

describe('actual oriented Seifert smoothing, bands and graph cycle basis',()=>{
  it('draws both signs of the half-twisted band with oppositely oriented boundary rails',()=>{
    for(const sign of [-1,1] as const)for(const angle of [0,.4,Math.PI/2,2.7,Math.PI]){
      const rails=seifertBandRails([.3,-.7],[.3+2*Math.cos(angle),-.7+2*Math.sin(angle)],.08,sign);
      const o=rails.over,u=rails.under,ox=o[1][0]-o[0][0],oy=o[1][1]-o[0][1],ux=u[1][0]-u[0][0],uy=u[1][1]-u[0][1];
      expect(ox*uy-oy*ux).toBeCloseTo(sign*4*2*.08,12);
      expect(Math.sign(ox*uy-oy*ux)).toBe(sign);
    }
  });
  it.each([
    ['unknot',1,0,1,1,0],['trefoil',2,3,1,1,1],['mirror-trefoil',2,3,1,1,1],
    ['figure-eight',3,4,1,1,1],['cinquefoil',2,5,1,1,2],['hopf',2,2,2,1,0],['unlink',2,0,2,2,0],
  ])('computes %s circles/bands/boundary/surface/genus from its real diagram',(id,s,c,mu,k,g)=>{
    const d=analyzeDrawing(makeDrawingExample(id as string)).projection!.diagram,result=seifertOfDiagram(d);
    expect(result.circles).toHaveLength(s as number);expect(result.bands).toHaveLength(c as number);
    expect(result.boundaryComponents).toBe(mu);expect(result.surfaces).toHaveLength(k as number);expect(result.genus).toBe(g);
    result.choices.forEach((choice,i)=>expect(smoothing(d.crossings[i],choice).every(([p,q])=>d.crossings[i].incoming[p]!==d.crossings[i].incoming[q])).toBe(true));
    expect(result.cycleBasis).toHaveLength((c as number)-(s as number)+(k as number));
  });
  it('agrees with the independent closed-braid fact that oriented smoothing returns the original strands',()=>{
    for(let strands=1;strands<=6;strands++)for(let trial=0;trial<12;trial++){
      const word=strands===1?[]:Array.from({length:trial},(_,i)=>(i%2?-1:1)*(1+(i*3+trial)%(strands-1)));
      const braid={strands,word},data=seifertOfDiagram(diagramFromBraid(braid));
      expect(data.circles).toHaveLength(strands);expect(data.boundaryComponents).toBe(traceBraid(braid).length);
    }
  });
  it('does not mislabel canonical surface genus as the knot minimal genus',()=>{
    const d=diagramFromBraid({strands:2,word:[1,-1,1]});
    expect(seifertOfDiagram(d).genus).toBe(1); // RII removal leaves the one-crossing unknot, with disk genus 0.
    expect(seifertOfDiagram(diagramFromBraid({strands:2,word:[1]})).genus).toBe(0);
  });
  it('RI adds one circle and one band and preserves canonical surface genus',()=>{
    const d=makeDrawingExample('trefoil'),selection={component:0,edge:0,t:.5};
    const w=insertRICurl(d,selection,suggestedRIRadius(d,selection),-1,'seifert_ri');
    const before=seifertOfDiagram(analyzeDrawing(d).projection!.diagram),after=seifertOfDiagram(analyzeDrawing(w.after).projection!.diagram);
    expect(after.circles.length).toBe(before.circles.length+1);expect(after.genus).toBe(before.genus);expect(after.euler).toBe(before.euler);
  });
  it('tracks mirror and orientation correctly without replacing the input by a preset',()=>{
    const d=makeDrawingExample('trefoil');
    const original=seifertOfDiagram(analyzeDrawing(d).projection!.diagram);
    const mirrored=seifertOfDiagram(analyzeDrawing(mirrorDrawing(d)).projection!.diagram);
    const reversed=seifertOfDiagram(analyzeDrawing(reverseDrawing(d)).projection!.diagram);
    expect(mirrored.circles).toEqual(original.circles);expect(mirrored.bands.map(b=>b.sign)).toEqual(original.bands.map(b=>-b.sign));
    expect(reversed.genus).toBe(original.genus);expect(reversed.cycleBasis).toHaveLength(original.cycleBasis.length);
  });
  it('handles a split diagram with both crossing and crossing-free surface components',()=>{
    const d=diagramFromBraid({strands:3,word:[1,1,1]});const data=seifertOfDiagram(d);
    expect(data.surfaces).toHaveLength(2);expect(data.boundaryComponents).toBe(2);expect(data.surfaces.map(s=>s.genus).sort()).toEqual([0,1]);
  });
  it('rejects empty or malformed oriented diagrams',()=>{
    expect(()=>seifertOfDiagram({crossings:[],arcs:[],isolatedCircles:0})).toThrow();
    expect(()=>seifertOfDiagram({crossings:[{over:0,incoming:[true,true,true,false]}],arcs:[],isolatedCircles:0})).toThrow();
  });
});
