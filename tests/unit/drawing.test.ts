import { describe, expect, it } from 'vitest';
import { analyzeDrawing, confirmDrawing, drawingFile, emptyDrawing, mirrorDrawing, parseDrawing, reconcileDrawing, reverseDrawing } from '../../packages/geometry-engine/drawing';
import { DRAWING_EXAMPLES, makeDrawingExample, trefoilDrawingShadow } from '../../packages/geometry-engine/drawing-examples';
import { bracketAndJones } from '../../packages/polynomial-engine/bracket';
import { diagramFromBraid } from '../../packages/diagram-engine/diagram';
import { Laurent } from '../../packages/math-core/laurent';

const diagram = (drawing: ReturnType<typeof emptyDrawing>) => { const a = analyzeDrawing(drawing); expect(a.issues).toEqual([]); expect(a.pending).toEqual([]); expect(a.projection).toBeDefined(); return a.projection!.diagram; };
const polygon = (points: number[][], closed = true) => ({ ...emptyDrawing(), components: [{ id: 'c0', closed, points: points.map(([x,y], i) => ({id:`p${i}`,x,y})) }] });

describe('free PL drawing extraction', () => {
  it('does not invent over/under data from a plane shadow', () => {
    const a = analyzeDrawing(trefoilDrawingShadow());
    expect(a.issues).toEqual([]); expect(a.crossings).toHaveLength(3); expect(a.pending).toHaveLength(3); expect(a.projection).toBeUndefined();
  });
  it.each(DRAWING_EXAMPLES)('reconstructs $id from actual plane edges and agrees with independent braid input', example => {
    const drawing = makeDrawingExample(example.id);
    const d = diagram(drawing);
    expect(bracketAndJones(d).jones).toEqual(bracketAndJones(diagramFromBraid({strands:example.braid.strands,word:[...example.braid.word]})).jones);
    expect(parseDrawing(JSON.parse(JSON.stringify(drawingFile(drawing))))).toEqual(drawing);
  });
  it('reads a hand-built triangle as an unknot without crossings', () => {
    const d = diagram(polygon([[-2,-1],[2,-1],[0,2]]));
    expect(d.isolatedCircles).toBe(1); expect(bracketAndJones(d).jones).toEqual([[0,'1']]);
  });
  it('reverses direction without changing the unframed knot invariants', () => {
    const drawing = makeDrawingExample('trefoil');
    expect(bracketAndJones(diagram(reverseDrawing(drawing))).jones).toEqual(bracketAndJones(diagram(drawing)).jones);
  });
  it('mirrors by exchanging confirmed strands, not by reversing screen y twice', () => {
    const drawing = makeDrawingExample('trefoil');
    expect(bracketAndJones(diagram(mirrorDrawing(drawing))).jones).toEqual(Laurent.fromJSON(bracketAndJones(diagram(drawing)).jones).invertVariable().toJSON());
  });
  it('rejects open curves, overlaps, vertex crossings and triple points', () => {
    const invalid = [polygon([[-2,-1],[2,-1],[0,2]],false), polygon([[0,0],[2,0],[1,0],[0,2]]),
      polygon([[-2,0],[2,0],[0,0],[0,2]]), polygon([[-2,0],[2,0],[0,-2],[0,2],[-2,-2],[2,2]])];
    for (const d of invalid) { const a=analyzeDrawing(d); expect(a.issues.length).toBeGreaterThan(0); expect(a.projection).toBeUndefined(); }
  });
  it('retains choices only while the directed crossing encounters stay fixed', () => {
    const d=makeDrawingExample('trefoil');
    const translated={...d,components:d.components.map(c=>({...c,points:c.points.map(p=>({...p,x:p.x+.01}))}))};
    expect(reconcileDrawing(d,translated).choices).toEqual(d.choices);
    expect(reconcileDrawing(d,polygon([[-2,-1],[2,-1],[0,2]])).choices).toEqual({});
  });
  it('checks imported combinatorics and bounded schema instead of trusting saved results', () => {
    const file=drawingFile(makeDrawingExample('trefoil'));
    expect(()=>parseDrawing({...file,version:999})).toThrow();
    expect(()=>parseDrawing({...file,diagram:{crossings:[],arcs:[],isolatedCircles:1}})).toThrow(/不一致/);
    const copy=JSON.parse(JSON.stringify(file)); copy.components[0].points[0].x=null;
    expect(()=>parseDrawing(copy)).toThrow();
    const untrusted={...file,jones:[[0,'999']],certificate:{accepted:true}};
    expect(parseDrawing(untrusted)).not.toHaveProperty('jones');
  });
  it('confirmation is an explicit action and does not repair invalid geometry', () => {
    expect(analyzeDrawing(confirmDrawing(trefoilDrawingShadow())).pending).toEqual([]);
    expect(()=>confirmDrawing(emptyDrawing())).toThrow();
  });
});
