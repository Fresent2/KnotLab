import { describe, expect, it } from 'vitest';
import { analyzeSpatialKnot, projectSpatialKnot, validateSpatialKnot, emptySpatialKnot, parseSpatialKnot,
  spatialBasis, spatialInputKey, projectSpatialPoint, findNearbySpatialProjection, orientedSpatialPoints,
  spatialSegmentDistance, spatialFile, SPATIAL_LIMITS, type SpatialKnot } from '../../packages/geometry-engine/spatial';
import { makeSpatialExample, SPATIAL_EXAMPLES } from '../../packages/geometry-engine/spatial-examples';
import { analyzeDrawing, drawingInputKey, parseDrawing } from '../../packages/geometry-engine/drawing';
import { bracketAndJones } from '../../packages/polynomial-engine/bracket';
import { calculateDrawing } from '../../packages/polynomial-engine/drawing-calculation';
import { foxAlexanderOfDiagram } from '../../packages/polynomial-engine/fox-alexander';
import { writhe, countCircles, pdCode } from '../../packages/diagram-engine/diagram';
import type { Vec3 } from '../../packages/geometry-engine/embedding';
import { crossingSign } from '../../packages/knot-model/diagram';
import { Laurent } from '../../packages/math-core/laurent';
import references from '../../data/knots/references.json';

const clone = (knot: SpatialKnot): SpatialKnot => structuredClone(knot);
function polygon(points: Vec3[], closed = true): SpatialKnot {
  const knot = emptySpatialKnot(); knot.components[0].closed = closed;
  knot.components[0].points = points.map(([x, y, z], i) => ({ id: `p${i}`, x, y, z }));
  return knot;
}
const transform = (knot: SpatialKnot, map: (point: Vec3) => Vec3): SpatialKnot => ({ ...clone(knot), components: knot.components.map(c => ({ ...c,
  points: c.points.map(p => { const [x, y, z] = map([p.x, p.y, p.z]); return { id: p.id, x, y, z }; }) })) });
function compareInvariants(knot: SpatialKnot, expectedJones: readonly (readonly (number|string)[])[], expectedAlexander?: readonly (readonly (number|string)[])[]) {
  const a = analyzeSpatialKnot(knot);
  expect(a.geometry.valid, a.geometry.issues.join(' ')).toBe(true);
  expect(a.projection, a.projectionIssues.join(' ')).toBeDefined();
  const diagram = a.projection!.diagram;
  expect(bracketAndJones(diagram).jones).toEqual(expectedJones);
  if (expectedAlexander) expect(foxAlexanderOfDiagram(diagram).normalized).toEqual(expectedAlexander);
  return a;
}

describe('versioned spatial model and camera conventions', () => {
  it('keeps all three coordinates and rejects untrusted IDs, colors, versions, infinities and budgets', () => {
    const knot = makeSpatialExample('trefoil');
    const parsed = parseSpatialKnot({ ...knot, result: 'fake polynomial', certificate: { accepted: true } });
    expect(parsed).toEqual(knot); expect('certificate' in parsed).toBe(false); expect(parsed.components).not.toBe(knot.components);
    expect(() => parseSpatialKnot({ ...knot, version: 2 })).toThrow(/版本/);
    const bad = clone(knot); bad.components[0].points[0].z = Infinity;
    expect(() => parseSpatialKnot(bad)).toThrow(/有限/);
    bad.components[0].points[0].z = NaN; expect(validateSpatialKnot(bad).valid).toBe(false);
    bad.components[0].points[0].z = 0; bad.components[0].points[1].id = bad.components[0].points[0].id;
    expect(() => parseSpatialKnot(bad)).toThrow(/唯一/);
    expect(validateSpatialKnot({ ...knot, components: Array(9).fill(knot.components[0]) }).status).toBe('budget-exceeded');
    expect(() => parseSpatialKnot({ ...knot, components: Array(1) })).toThrow();
    expect(() => parseSpatialKnot({ ...knot, view: { ...knot.view, target: Array(3) } })).toThrow();
    expect(() => parseSpatialKnot({ ...knot, components: [{ ...knot.components[0], points: Array(3) }] })).toThrow();
    const tooMany = clone(knot); tooMany.components[0].points = Array(SPATIAL_LIMITS.points + 1).fill(knot.components[0].points[0]);
    expect(validateSpatialKnot(tooMany).status).toBe('budget-exceeded');
    const camera = clone(knot); camera.view.elevation = 120; expect(() => parseSpatialKnot(camera)).toThrow(/视图/);
    const color = clone(knot); color.components[0].color = 'url(javascript:bad)'; expect(() => parseSpatialKnot(color)).toThrow(/颜色/);
  });
  it('uses an orthonormal right-handed projection frame with n = u cross v', () => {
    for (const [azimuth, elevation] of [[0,90],[0,0],[90,0],[27,43],[-123,13],[180,-66]]) {
      const {u,v,n} = spatialBasis({azimuth,elevation});
      const dot = (a: Vec3,b: Vec3) => a.reduce((sum,x,i)=>sum+x*b[i],0);
      expect(dot(u,u)).toBeCloseTo(1,12); expect(dot(v,v)).toBeCloseTo(1,12); expect(dot(n,n)).toBeCloseTo(1,12);
      expect(dot(u,v)).toBeCloseTo(0,12); expect(dot(u,n)).toBeCloseTo(0,12); expect(dot(v,n)).toBeCloseTo(0,12);
      const cross = [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      cross.forEach((x,i)=>expect(x).toBeCloseTo(n[i],12));
    }
    expect(projectSpatialPoint([2,3,4],spatialBasis({azimuth:0,elevation:90}))[0]).toBeCloseTo(2);
    expect(projectSpatialPoint([2,3,4],spatialBasis({azimuth:0,elevation:0}))).toEqual([2,4,-3]);
    const yz=projectSpatialPoint([2,3,4],spatialBasis({azimuth:90,elevation:0}));
    [3,4,2].forEach((x,i)=>expect(yz[i]).toBeCloseTo(x));
  });
  it('binds xyz, orientation and projection, while camera position and visibility remain display-only', () => {
    const knot=makeSpatialExample('trefoil'),key=spatialInputKey(knot),changed=clone(knot);
    changed.view.azimuth+=12;changed.view.zoom=1.4;changed.components[0].color='#ff0000';changed.components[0].visible=false;
    expect(spatialInputKey(changed)).toBe(key);
    changed.components[0].points[0].z+=0.1;expect(spatialInputKey(changed)).not.toBe(key);
    const projection=clone(knot);projection.projection.azimuth+=0.5;expect(spatialInputKey(projection)).not.toBe(key);
    const direction=clone(knot);direction.components[0].orientation=-1;expect(spatialInputKey(direction)).not.toBe(key);
  });
  it('normalizes a stale unlocked projection to the validated camera without moving xyz or accepting cached evidence', () => {
    const raw=makeSpatialExample('trefoil');raw.projection={azimuth:720,elevation:0,locked:false};raw.view={...raw.view,azimuth:17,elevation:75};
    const coordinates=JSON.stringify(raw.components),parsed=parseSpatialKnot({...raw,result:{jones:'fake'},certificate:{accepted:true}});
    expect(parsed.projection).toEqual({azimuth:17,elevation:75,locked:false});expect(JSON.stringify(parsed.components)).toBe(coordinates);
    expect('certificate' in parsed).toBe(false);expect('result' in parsed).toBe(false);expect(spatialInputKey(raw)).toBe(spatialInputKey(parsed));
    expect(projectSpatialKnot(parsed).projection.diagram).toEqual(projectSpatialKnot({...parsed,projection:{azimuth:17,elevation:75,locked:true}}).projection.diagram);
    const edge=makeSpatialExample('unknot');edge.view.elevation=0;edge.view.azimuth=0;edge.projection.locked=false;
    const nearby=findNearbySpatialProjection(edge);expect(nearby?.locked).toBe(true);expect(projectSpatialKnot(edge,nearby).projection).toBeDefined();
  });
  it('round-trips a saved knot but re-evaluates geometry and projection instead of trusting history', () => {
    const knot=makeSpatialExample('hopf');const restored=parseSpatialKnot(JSON.parse(JSON.stringify(spatialFile(knot))));
    expect(analyzeSpatialKnot(restored).linkingNumbers[0].value).toBe(1);
    restored.projection={azimuth:0,elevation:90,locked:true};
    const rechecked=analyzeSpatialKnot({...restored,certificate:{accepted:true}} as SpatialKnot);
    expect(rechecked.geometry.valid).toBe(true);expect(rechecked.projection).toBeUndefined();expect(rechecked.projectionIssues.length).toBeGreaterThan(0);
  });
});

describe('finite spatial embedding validity', () => {
  it('distinguishes an empty canvas, an open draft and a closed embedded polygon', () => {
    expect(validateSpatialKnot(emptySpatialKnot()).status).toBe('empty');
    const knot=polygon([[-1,-1,0],[1,-1,0.6],[0,1,-0.4]],false);
    expect(validateSpatialKnot(knot).status).toBe('draft');expect(analyzeSpatialKnot(knot).projection).toBeUndefined();
    expect(analyzeSpatialKnot(knot).previewPaths[0]).toHaveLength(3);
    knot.components[0].closed=true;expect(validateSpatialKnot(knot).status).toBe('valid');expect(analyzeSpatialKnot(knot).projection).toBeDefined();
  });
  it('rejects zero length, repeated nonadjacent vertices, and backtracking adjacent edges', () => {
    for(const points of [
      [[0,0,0],[1,0,0],[1,0,0],[0,1,0]],
      [[0,0,0],[2,0,0],[1,0,0],[0,1,0]],
      [[0,0,0],[1,0,0],[1,1,0],[0,0,0],[0,1,0]],
    ]) expect(validateSpatialKnot(polygon(points as unknown as Vec3[])).valid).toBe(false);
  });
  it('rejects a real self-intersection but accepts the same projected crossing at separate depths', () => {
    const flat=polygon([[-1,-1,0],[1,1,0],[-1,1,0],[1,-1,0]]);
    expect(validateSpatialKnot(flat).issues.join()).toMatch(/相交|重叠/);expect(analyzeSpatialKnot(flat).projection).toBeUndefined();
    const lifted=polygon([[-1,-1,1],[1,1,1],[-1,1,-1],[1,-1,-1]]);
    const a=analyzeSpatialKnot(lifted);expect(a.geometry.valid).toBe(true);expect(a.projection?.crossings).toHaveLength(1);
    const crossing=a.projection!.crossings[0];expect(crossing.over.depth-crossing.under.depth).toBeCloseTo(2);
    expect(bracketAndJones(a.projection!.diagram).jones).toEqual([[0,'1']]);
  });
  it('rejects collisions between branches even if one branch is hidden', () => {
    const a=makeSpatialExample('unlink');a.components[1].points=a.components[0].points.map((p,i)=>({...p,id:`other${i}`}));
    a.components[1].visible=false;expect(validateSpatialKnot(a).issues.join()).toMatch(/空间碰撞/);
  });
  it('computes the closest points of skew, parallel, disjoint and degenerate finite segments', () => {
    expect(spatialSegmentDistance([-1,0,0],[1,0,0],[0,-1,2],[0,1,2]).distance).toBeCloseTo(2);
    expect(spatialSegmentDistance([0,0,0],[10,0,0],[2,0,0],[5,0,0]).distance).toBe(0);
    expect(spatialSegmentDistance([0,0,0],[1,0,0],[2,1,0],[3,1,0]).distance).toBeCloseTo(Math.sqrt(2));
    expect(spatialSegmentDistance([0,0,0],[0,0,0],[1,1,0],[1,-1,0]).distance).toBe(1);
    const result=spatialSegmentDistance([0,0,0],[0,0,0],[1,1,1],[1,1,1]);expect(result.distance).toBeCloseTo(Math.sqrt(3));
    const parallel=spatialSegmentDistance([-1,0,0],[1,0,0],[-1,-1e-8,0],[1,1e-8,0]);
    expect(parallel.distance).toBeLessThan(1e-14);expect(parallel.s).toBeCloseTo(.5,12);expect(parallel.t).toBeCloseTo(.5,12);
  });
  it('agrees with a separate endpoint-plus-interior minimization oracle for 256 segment pairs', () => {
    const dot=(a:Vec3,b:Vec3)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a:Vec3,b:Vec3):Vec3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
    const mix=(a:Vec3,b:Vec3,t:number):Vec3=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2])];
    const endpoint=(p:Vec3,a:Vec3,b:Vec3)=>{const v=sub(b,a),v2=dot(v,v),t=v2?Math.max(0,Math.min(1,dot(sub(p,a),v)/v2)):0;return Math.hypot(...sub(p,mix(a,b,t)));};
    let seed=8731;const next=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%13-6;};
    for(let i=0;i<256;i++){
      const a:Vec3=[next(),next(),next()],b:Vec3=[next(),next(),next()],c:Vec3=[next(),next(),next()],d:Vec3=[next(),next(),next()];
      const candidates=[endpoint(a,c,d),endpoint(b,c,d),endpoint(c,a,b),endpoint(d,a,b)];
      const u=sub(b,a),v=sub(d,c),w=sub(a,c),A=dot(u,u),B=dot(u,v),C=dot(v,v),D=dot(u,w),E=dot(v,w),det=A*C-B*B;
      if(det>0){const s=(B*E-C*D)/det,t=(A*E-B*D)/det;if(s>=0&&s<=1&&t>=0&&t<=1)candidates.push(Math.hypot(...sub(mix(a,b,s),mix(c,d,t))));}
      const expected=Math.min(...candidates),actual=spatialSegmentDistance(a,b,c,d);
      expect(actual.distance).toBeCloseTo(expected,10);expect(spatialSegmentDistance(c,d,b,a).distance).toBeCloseTo(expected,10);
    }
  });
  it('reports nonadjacent clearance and treats near intersections conservatively', () => {
    const knot=polygon([[-1,-1,1e-8],[1,1,1e-8],[-1,1,0],[1,-1,0]]);
    expect(validateSpatialKnot(knot).valid).toBe(false);
    const valid=validateSpatialKnot(makeSpatialExample('hopf'));expect(valid.minimumDistance).toBeGreaterThan(0);expect(valid.closest?.firstPoint).toHaveLength(3);
    expect(valid.componentDistances).toHaveLength(1);expect(valid.componentDistances[0].distance).toBeGreaterThan(.05);
  });
});

describe('space to the existing Diagram and exact kernels', () => {
  it.each(SPATIAL_EXAMPLES)('validates the editable $name preset and obtains an oriented planar Diagram', ({id}) => {
    const a=analyzeSpatialKnot(makeSpatialExample(id));expect(a.geometry.valid,a.geometry.issues.join()).toBe(true);
    expect(a.projection,a.projectionIssues.join()).toBeDefined();expect(a.drawing).toBeDefined();
    expect(countCircles(a.projection!.diagram)).toBe(makeSpatialExample(id).components.length);
    const d=parseDrawing(a.drawing),p=analyzeDrawing(d).projection!;
    expect(p.diagram).toEqual(a.projection!.diagram);expect(p.paths).toEqual(a.projection!.paths);
    expect(pdCode(p.diagram)).toHaveLength(p.diagram.crossings.length);
  });
  it.each(['unknot','trefoil','mirror-trefoil','figure-eight','cinquefoil','hopf'])('matches independently recorded invariant values for %s', id => {
    const reference=references[(id==='mirror-trefoil'?'trefoil-mirror':id) as keyof typeof references];
    const a=compareInvariants(makeSpatialExample(id),reference.jonesA,id==='hopf'?undefined:reference.alexanderT);
    const result=calculateDrawing(a.drawing,drawingInputKey(a.drawing!,a.projection!.diagram));
    expect(result.bracket.jones).toEqual(reference.jonesA);
    if(id==='hopf'){expect(result.alexander).toBeUndefined();expect(result.alexanderError).toMatch(/单分支/);}
    else expect(result.alexander?.normalized).toEqual(reference.alexanderT);
  });
  it('derives upper strands and crossing signs from actual depth and tangent determinants', () => {
    const a=analyzeSpatialKnot(makeSpatialExample('trefoil'));
    a.projection!.crossings.forEach((hit,i)=>{
      expect(hit.over.depth).toBeGreaterThan(hit.under.depth);
      const determinant=hit.over.direction[0]*hit.under.direction[1]-hit.over.direction[1]*hit.under.direction[0];
      expect(crossingSign(a.projection!.diagram.crossings[i])).toBe(determinant>0?1:-1);
    });
    expect(writhe(a.projection!.diagram)).toBe(3);
  });
  it('uses reflection, not a camera orbit, to change trefoil chirality', () => {
    const knot=makeSpatialExample('trefoil'),mirror=transform(knot,([x,y,z])=>[x,y,-z]);
    const original=projectSpatialKnot(knot),reflected=projectSpatialKnot(mirror);
    expect(writhe(reflected.projection.diagram)).toBe(-3);
    expect(bracketAndJones(reflected.projection.diagram).jones).toEqual(Laurent.fromJSON(bracketAndJones(original.projection.diagram).jones).invertVariable().toJSON());
    const below=clone(knot);below.projection={azimuth:11,elevation:-69,locked:true};
    compareInvariants(below,references.trefoil.jonesA,references.trefoil.alexanderT);
  });
  it('retains Jones and Alexander under translation and positive uniform scaling', () => {
    const knot=makeSpatialExample('trefoil');
    for(const scale of [0.25,2.3,30]) compareInvariants(transform(knot,([x,y,z])=>[scale*x+2.1,scale*y-3.4,scale*z+1.7]),references.trefoil.jonesA,references.trefoil.alexanderT);
  });
  it('retains knot invariants after a proper spatial rotation with a fixed projection', () => {
    const angle=0.61,c=Math.cos(angle),s=Math.sin(angle),n=[1/Math.sqrt(14),2/Math.sqrt(14),3/Math.sqrt(14)];
    const rotated=transform(makeSpatialExample('trefoil'),v=>{
      const dot=v.reduce((a,x,i)=>a+x*n[i],0),cross=[n[1]*v[2]-n[2]*v[1],n[2]*v[0]-n[0]*v[2],n[0]*v[1]-n[1]*v[0]];
      return v.map((x,i)=>x*c+cross[i]*s+n[i]*dot*(1-c)) as unknown as Vec3;
    });
    compareInvariants(rotated,references.trefoil.jonesA,references.trefoil.alexanderT);
  });
  it('reverses orientation without moving geometry and computes signed linking numbers', () => {
    const knot=makeSpatialExample('trefoil'),originalXYZ=knot.components[0].points;
    knot.components[0].orientation=-1;expect(orientedSpatialPoints(knot.components[0])[0]).toEqual(originalXYZ[0]);
    compareInvariants(knot,references.trefoil.jonesA,references.trefoil.alexanderT);
    const hopf=makeSpatialExample('hopf');expect(projectSpatialKnot(hopf).linkingNumbers).toEqual([{first:0,second:1,value:1}]);
    hopf.components[0].orientation=-1;const reversed=projectSpatialKnot(hopf);expect(reversed.linkingNumbers[0].value).toBe(-1);
    expect(bracketAndJones(reversed.projection.diagram).jones).toEqual([[2,'-1'],[10,'-1']]);
    hopf.components[1].orientation=-1;expect(projectSpatialKnot(hopf).linkingNumbers[0].value).toBe(1);
    expect(projectSpatialKnot(makeSpatialExample('unlink')).linkingNumbers[0].value).toBe(0);
  });
  it('keeps more than twelve crossings viewable and exportable without raising the exact calculation limit', () => {
    const knot=polygon(Array.from({length:96},(_,i)=>{const t=2*Math.PI*(i+0.137)/96;return [(2+0.55*Math.cos(13*t))*Math.cos(2*t),(2+0.55*Math.cos(13*t))*Math.sin(2*t),0.55*Math.sin(13*t)] as Vec3;}));
    const a=analyzeSpatialKnot(knot);expect(a.geometry.valid).toBe(true);expect(a.projection,a.projectionIssues.join()).toBeDefined();
    expect(a.projection!.diagram.crossings.length).toBe(13);expect(a.drawing).toBeUndefined();expect(a.calculationIssues.join()).toMatch(/12/);
    expect(pdCode(a.projection!.diagram)).toHaveLength(13);expect(()=>bracketAndJones(a.projection!.diagram)).toThrow();
  });
});

describe('nonregular projections and multiple views of a fixed knot', () => {
  it('rejects edge-on projections and proposes an explicit nearby valid angle without changing xyz', () => {
    const knot=makeSpatialExample('unknot');knot.projection={azimuth:0,elevation:0,locked:true};
    const before=JSON.stringify(knot.components),a=analyzeSpatialKnot(knot);
    expect(a.geometry.valid).toBe(true);expect(a.projection).toBeUndefined();expect(a.projectionIssues.join()).toMatch(/退化|重叠/);
    const nearby=findNearbySpatialProjection(knot);expect(nearby).toBeDefined();expect(nearby).not.toEqual(knot.projection);
    expect(JSON.stringify(knot.components)).toBe(before);expect(projectSpatialKnot(knot,nearby).projection).toBeDefined();
  });
  it('rejects projected vertex intersections while leaving a valid spatial embedding intact', () => {
    const knot=polygon([[-2,0,1],[2,0,1],[2,2,0],[0,0,-1],[-2,2,0]]);
    const a=analyzeSpatialKnot(knot);expect(a.geometry.valid).toBe(true);expect(a.projection).toBeUndefined();expect(a.projectionIssues.join()).toMatch(/顶点/);
  });
  it('rejects triple crossings and overlap in a projection of mutually disjoint spatial components', () => {
    const components = [
      polygon([[-2,0,3],[2,0,3],[2,3,3],[-2,3,3]]).components[0],
      polygon([[0,-2,0],[0,2,0],[-3,2,0],[-3,-2,0]]).components[0],
      polygon([[-2,-2,-3],[2,2,-3],[4,2,-3],[0,-2,-3]]).components[0],
    ].map((c,ci)=>({...c,id:`c${ci}`,points:c.points.map((p,pi)=>({...p,id:`c${ci}p${pi}`}))}));
    const knot={...emptySpatialKnot(),components};
    const a=analyzeSpatialKnot(knot);expect(a.geometry.valid).toBe(true);expect(a.projection).toBeUndefined();expect(a.projectionIssues.join()).toMatch(/三重/);
    const overlap=makeSpatialExample('unknot');
    overlap.components.push({...overlap.components[0],id:'c1',points:overlap.components[0].points.map((p,i)=>({...p,id:`other${i}`,z:2}))});
    const b=analyzeSpatialKnot(overlap);expect(b.geometry.valid).toBe(true);expect(b.projection).toBeUndefined();expect(b.projectionIssues.join()).toMatch(/重叠|顶点/);
  });
  it('rejects ambiguous depth even when the embedding passes its smaller spatial clearance threshold', () => {
    const knot=polygon([[-1,-1,3.5e-7],[1,1,3.5e-7],[-1,1,-3.5e-7],[1,-1,-3.5e-7]]);
    const a=analyzeSpatialKnot(knot);expect(a.geometry.valid).toBe(true);expect(a.projection).toBeUndefined();expect(a.projectionIssues.join()).toMatch(/深度差/);
  });
  it.each(['unknot','mirror-trefoil','figure-eight','cinquefoil','hopf'])('preserves the reference invariants in more regular views of %s',id=>{
    const knot=makeSpatialExample(id),ref=references[(id==='mirror-trefoil'?'trefoil-mirror':id) as keyof typeof references];
    let count=0;
    for(const [azimuth,elevation] of [[13,73],[29,51],[61,-49]]){
      knot.projection={azimuth,elevation,locked:true};const a=analyzeSpatialKnot(knot);if(!a.projection||!a.drawing)continue;count++;
      expect(bracketAndJones(a.projection.diagram).jones).toEqual(ref.jonesA);
      if(id!=='hopf')expect(foxAlexanderOfDiagram(a.projection.diagram).normalized).toEqual(ref.alexanderT);
      else expect(a.linkingNumbers[0].value).toBe(1);
    }
    expect(count).toBeGreaterThanOrEqual(2);
  });
  it('compares distinct regular projections of the same trefoil against reference invariants', () => {
    const knot=makeSpatialExample('trefoil'),originalPoints=JSON.stringify(knot.components),counts=new Set<number>(),writhes=new Set<number>();
    let regular=0;
    for(const [azimuth,elevation] of [[0,90],[17,75],[31,58],[48,27],[71,11],[99,36],[137,19],[190,-43],[233,61],[310,-28]]) {
      knot.projection={azimuth,elevation,locked:true};const a=analyzeSpatialKnot(knot);
      if(!a.projection) continue;
      regular++;counts.add(a.projection.diagram.crossings.length);writhes.add(writhe(a.projection.diagram));
      expect(bracketAndJones(a.projection.diagram).jones).toEqual(references.trefoil.jonesA);
      expect(foxAlexanderOfDiagram(a.projection.diagram).normalized).toEqual(references.trefoil.alexanderT);
    }
    expect(regular).toBeGreaterThanOrEqual(8);expect(counts.size).toBeGreaterThan(1);expect(writhes.size).toBeGreaterThan(1);
    expect(JSON.stringify(knot.components)).toBe(originalPoints);
  });
});
