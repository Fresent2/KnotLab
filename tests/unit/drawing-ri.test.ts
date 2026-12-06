import { describe, expect, it } from 'vitest';
import { analyzeDrawing, drawingInputKey, emptyDrawing, mirrorDrawing } from '../../packages/geometry-engine/drawing';
import { DRAWING_EXAMPLES, makeDrawingExample } from '../../packages/geometry-engine/drawing-examples';
import { insertRICurl, inspectRIDisk, removeRICurl, suggestedRIRadius, verifyRIWitness, type RISelection } from '../../packages/geometry-engine/drawing-ri';
import { calculateRIWitness } from '../../packages/polynomial-engine/drawing-ri';

const triangle = () => ({ ...emptyDrawing(), components: [{ id: 'c0', closed: true,
  points: [[-2,-1],[2,-1],[0,2]].map(([x,y],i) => ({id:`p${i}`,x,y})) }] });
const selection: RISelection = { component: 0, edge: 0, t: .5 };

describe('actual free-drawing RI geometry and its explicitly witnessed inverse', () => {
  it.each([1,-1] as const)('inserts a sign %s curl in an empty disk and restores precisely the original drawing', sign => {
    const drawing = triangle(), witness = insertRICurl(drawing, selection, .45, sign, 'ri_test');
    expect(witness.insertedPointIds).toHaveLength(4);
    expect(analyzeDrawing(witness.after).crossings).toHaveLength(1);
    expect(removeRICurl(witness.after,witness)).toEqual(drawing);
    expect(calculateRIWitness(witness)).toMatchObject({ sign, bracketCompensates: true, writheCompensates: true, jonesAgrees: true, alexanderAgrees: true });
  });
  it.each(DRAWING_EXAMPLES)('preserves the actual $id geometry outside a disk and all old crossing choices', example => {
    const d = makeDrawingExample(example.id);
    let found: { selection: RISelection; radius: number } | undefined;
    for (let component = 0; component < d.components.length && !found; component++) for (let edge = 0; edge < d.components[component].points.length; edge++) {
      const s = { component, edge, t: .5 }, radius = suggestedRIRadius(d,s);
      if (inspectRIDisk(d,s,radius).valid) { found = {selection:s,radius}; break; }
    }
    expect(found).toBeDefined();
    for (const sign of [1,-1] as const) {
      const w = insertRICurl(d,found!.selection,found!.radius,sign,`ri_${example.id}`);
      expect(w.correspondence).toHaveLength(analyzeDrawing(d).crossings.length);
      expect(calculateRIWitness(w)).toMatchObject({ jonesAgrees:true,bracketCompensates:true,writheCompensates:true });
      expect(removeRICurl(w.after,w)).toEqual(d);
    }
  });
  it('rejects a disk touching a vertex, an unrelated edge, an open curve, and an unresolved crossing', () => {
    expect(inspectRIDisk(triangle(),selection,2).reason).toMatch(/端点|无关/);
    expect(inspectRIDisk(triangle(),{...selection,t:.99},.1).valid).toBe(false);
    const crossing = makeDrawingExample('trefoil'); crossing.choices = {};
    expect(inspectRIDisk(crossing,selection,.01).reason).toMatch(/确认/);
    const open = triangle(); open.components[0].closed=false;
    expect(inspectRIDisk(open,selection,.1).valid).toBe(false);
  });
  it('uses geometry for legality and refuses forged keys, sign, window and old crossing data', () => {
    const w=insertRICurl(triangle(),selection,.45,1,'ri_verify');
    for (const alter of [(x:typeof w)=>{x.afterKey+='x';},(x:typeof w)=>{x.sign=-1;},
      (x:typeof w)=>{x.disk.radius=9;},(x:typeof w)=>{x.selection.t=.4;},
      (x:typeof w)=>{x.after.components[0].points[1].x+=.01;}]) {
      const bad=structuredClone(w); alter(bad); expect(()=>verifyRIWitness(bad)).toThrow();
    }
    expect(()=>removeRICurl(mirrorDrawing(w.after),w)).toThrow(/当前图/);
  });
  it('supports the closing edge and a non-midpoint disk without changing other components', () => {
    const d=triangle(),w=insertRICurl(d,{component:0,edge:2,t:.37},.12,-1,'ri_close');
    expect(removeRICurl(w.after,w)).toEqual(d);
    expect(drawingInputKey(w.before,analyzeDrawing(w.before).projection!.diagram)).toBe(w.beforeKey);
    expect(calculateRIWitness(w).alexanderAgrees).toBe(true);
  });
});
