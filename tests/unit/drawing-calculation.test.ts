import { describe, expect, it } from 'vitest';
import { calculateDrawing } from '../../packages/polynomial-engine/drawing-calculation';
import { analyzeDrawing, drawingInputKey, emptyDrawing, mirrorDrawing } from '../../packages/geometry-engine/drawing';
import { makeDrawingExample, trefoilDrawingShadow } from '../../packages/geometry-engine/drawing-examples';
const key=(d:ReturnType<typeof makeDrawingExample>)=>drawingInputKey(d,analyzeDrawing(d).projection!.diagram);
describe('drawing Worker mathematical boundary',()=>{
  it('canonicalizes a real blank-canvas edit independently of JSON property insertion order',()=>{
    const d=emptyDrawing();
    d.components[0].points=[{x:-1,y:-1,id:'p1'},{x:1,y:-1,id:'p2'},{x:0,y:1,id:'p3'}];
    d.components[0].closed=true;
    const result=calculateDrawing(d,key(d));
    expect(result.bracket.jones).toEqual([[0,'1']]);
    expect(result.alexander?.normalized).toEqual([[0,'1']]);
  });
  it('runs both exact kernels from the same confirmed object and rejects an old key',()=>{
    const d=makeDrawingExample('trefoil'),k=key(d),result=calculateDrawing(d,k);
    expect(result.bracket.jones).toEqual([[-16,'-1'],[-12,'1'],[-4,'1']]);
    expect(result.alexander?.normalized).toEqual([[-1,'1'],[0,'-1'],[1,'1']]);
    expect(()=>calculateDrawing(mirrorDrawing(d),k)).toThrow(/版本/);
  });
  it('never computes from an unconfirmed plane shadow',()=>{
    expect(()=>calculateDrawing(trefoilDrawingShadow(),'fake')).toThrow(/确认/);
  });
  it('restricts independent braid comparison to an untouched known example',()=>{
    const d=makeDrawingExample('trefoil');
    expect(calculateDrawing(d,key(d),'trefoil').comparison?.alexanderAgrees).toBe(true);
    const changed=mirrorDrawing(d);
    expect(calculateDrawing(changed,key(changed),'trefoil').comparison).toBeUndefined();
  });
  it('retains Jones for links without applying the knot Alexander theorem',()=>{
    const d=makeDrawingExample('hopf'),result=calculateDrawing(d,key(d),'hopf');
    expect(result.bracket.jones).toEqual([[-10,'-1'],[-2,'-1']]);
    expect(result.alexander).toBeUndefined();expect(result.alexanderError).toMatch(/单分支/);
  });
});
