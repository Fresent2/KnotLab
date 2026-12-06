import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import { spatialBasis, orientedSpatialPoints, SPATIAL_LIMITS, type SpatialKnot, type SpatialViewSettings } from '../../../../packages/geometry-engine/spatial';
import type { ProjectedCrossing } from '../../../../packages/geometry-engine/projection';
import type { VertexMotionResult, WitnessEdge } from '../../../../packages/geometry-engine/spatial-witness-types';

export type SpatialTool = 'draw' | 'edit' | 'insert' | 'orbit';
export type WorkPlane = 'xy' | 'xz' | 'yz';
export interface SpatialSelection { component: number; point: number }
type Position = { x: number; y: number; z: number };
interface Props {
  model: SpatialKnot; active: boolean; activeComponent: number; mode: SpatialTool; plane: WorkPlane; offset: number;
  snap: number; selection?: SpatialSelection; crossing?: ProjectedCrossing;
  motionWitness?: VertexMotionResult; evidenceEdges?: WitnessEdge[];
  controlsVisible: boolean; gridVisible: boolean; radius: number;
  onAdd: (point: Position) => void; onSelect: (selection: SpatialSelection) => void;
  onInsert: (component: number, edge: number, point: Position) => void;
  onMove: (selection: SpatialSelection, point: Position, final: boolean) => void;
  onView: (view: SpatialViewSettings) => void; onNotice: (message: string) => void;
}
interface Handle {
  scene: THREE.Scene; camera: THREE.OrthographicCamera; renderer: THREE.WebGLRenderer;
  orbit: OrbitControls; transform: TransformControls; anchor: THREE.Object3D;
  curves: THREE.Group; points: THREE.Group; highlights: THREE.Group; plane: THREE.Group; witnesses: THREE.Group;
  axes: THREE.AxesHelper; render: () => void; resize: () => void;
  lastView: string; applyingView: boolean;
}
const vec = (p: Position) => new THREE.Vector3(p.x, p.y, p.z);
const rounded = (p: THREE.Vector3): Position => ({ x: +p.x.toFixed(6), y: +p.y.toFixed(6), z: +p.z.toFixed(6) });
function clearGroup(group: THREE.Group) {
  const geometries = new Set<THREE.BufferGeometry>(), materials = new Set<THREE.Material>();
  group.traverse(object => {
    if (object instanceof THREE.Mesh || object instanceof THREE.Line) {
      geometries.add(object.geometry);
      (Array.isArray(object.material) ? object.material : [object.material]).forEach(material => materials.add(material));
    }
  });
  geometries.forEach(geometry => geometry.dispose()); materials.forEach(material => material.dispose()); group.clear();
}
function cylinder(a: THREE.Vector3, b: THREE.Vector3, radius: number, material: THREE.Material, geometry: THREE.CylinderGeometry) {
  const direction = b.clone().sub(a), length = direction.length();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(a).add(b).multiplyScalar(.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  mesh.scale.set(radius, length, radius); return mesh;
}

/** Rendering is a union of straight cylinders around the actual polygon. No spline is computed. */
export function SpatialCanvas(props: Props) {
  const container = useRef<HTMLDivElement>(null), handle = useRef<Handle | null>(null);
  const latest = useRef(props); latest.current = props;
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const host = container.current!;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false }); }
    catch { setFailed(true); return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.domElement.setAttribute('aria-label', '三维空间绘图画布');
    renderer.domElement.setAttribute('data-testid', 'spatial-canvas');
    renderer.domElement.tabIndex = 0; host.appendChild(renderer.domElement);
    const scene = new THREE.Scene(); scene.background = new THREE.Color('#eef2f7');
    const camera = new THREE.OrthographicCamera(-5, 5, 4, -4, .05, 3000);
    camera.up.set(0, 0, 1); camera.position.set(4, -7, 9);
    const orbit = new OrbitControls(camera, renderer.domElement);
    orbit.enableDamping = false; orbit.minZoom = .05; orbit.maxZoom = 100;
    orbit.mouseButtons.RIGHT = THREE.MOUSE.ROTATE; orbit.mouseButtons.MIDDLE = THREE.MOUSE.PAN;
    const anchor = new THREE.Object3D(); scene.add(anchor);
    const transform = new TransformControls(camera, renderer.domElement);
    transform.setMode('translate'); transform.setSpace('world'); transform.setSize(.85);
    scene.add(transform.getHelper());
    const curves = new THREE.Group(), points = new THREE.Group(), highlights = new THREE.Group(), plane = new THREE.Group(), witnesses = new THREE.Group();
    const axes = new THREE.AxesHelper(2.8);
    scene.add(curves, points, highlights, plane, witnesses, axes, new THREE.HemisphereLight('#ffffff', '#475569', 2.6));
    const light = new THREE.DirectionalLight('#ffffff', 2.5); light.position.set(3, -5, 8); scene.add(light);
    const render = () => {
      if (!latest.current.active) return;
      host.dataset.camera = camera.position.toArray().map(x => x.toFixed(5)).join(',');
      host.dataset.gizmo = transform.object ? 'attached' : 'none';
      host.dataset.gizmoAxis = transform.axis ?? '';
      renderer.render(scene, camera);
    };
    const resize = () => {
      const width = host.clientWidth, height = host.clientHeight;
      if (!width || !height) return;
      const aspect = width / height;
      camera.left = -4.2 * aspect; camera.right = 4.2 * aspect; camera.top = 4.2; camera.bottom = -4.2;
      camera.updateProjectionMatrix(); renderer.setSize(width, height, false); render();
    };
    const h: Handle = { scene, camera, renderer, orbit, transform, anchor, curves, points, highlights, plane, witnesses, axes,
      render, resize, lastView: '', applyingView: false };
    handle.current = h;
    let pendingView = 0;
    const publishView = () => {
      if (h.applyingView) return;
      // Keep freely panned camera settings inside the same bounds as JSON
      // imports. Translate both camera and target so the viewing ray is kept.
      const boundedTarget = orbit.target.clone().clampScalar(-SPATIAL_LIMITS.coordinate, SPATIAL_LIMITS.coordinate);
      if (!boundedTarget.equals(orbit.target)) {
        camera.position.add(boundedTarget.clone().sub(orbit.target));
        orbit.target.copy(boundedTarget); render();
      }
      const n = camera.position.clone().sub(orbit.target).normalize();
      const view: SpatialViewSettings = { azimuth: +THREE.MathUtils.radToDeg(Math.atan2(n.x, -n.y)).toFixed(6),
        elevation: +THREE.MathUtils.radToDeg(Math.asin(Math.max(-1, Math.min(1, n.z)))).toFixed(6),
        zoom: camera.zoom, target: orbit.target.toArray() as [number, number, number] };
      h.lastView = JSON.stringify(view); latest.current.onView(view);
    };
    const changed = () => {
      render(); if (h.applyingView || pendingView) return;
      pendingView = requestAnimationFrame(() => { pendingView = 0; publishView(); });
    };
    orbit.addEventListener('change', changed);
    transform.addEventListener('change', render);
    transform.addEventListener('dragging-changed', event => { orbit.enabled = !event.value; });
    const movedPoint = (selection: SpatialSelection): Position => {
      const original = latest.current.model.components[selection.component].points[selection.point];
      const axes = transform.axis ?? 'XYZ', point = rounded(anchor.position);
      // Axis handles must preserve every untouched coordinate exactly, including
      // imported values with more than six decimal places.
      return { x: axes.includes('X') ? point.x : original.x,
        y: axes.includes('Y') ? point.y : original.y, z: axes.includes('Z') ? point.z : original.z };
    };
    transform.addEventListener('objectChange', () => {
      const selection = latest.current.selection;
      if (selection) latest.current.onMove(selection, movedPoint(selection), false);
      render();
    });
    transform.addEventListener('mouseUp', () => {
      const selection = latest.current.selection;
      if (selection) latest.current.onMove(selection, movedPoint(selection), true);
    });
    const raycaster = new THREE.Raycaster();
    const ray = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      raycaster.setFromCamera(new THREE.Vector2(2 * (event.clientX - rect.left) / rect.width - 1, 1 - 2 * (event.clientY - rect.top) / rect.height), camera);
    };
    let press: { x: number; y: number; gizmo: boolean } | undefined;
    // TransformControls raycasts its hidden drag plane before it initializes
    // drag coordinates. Synchronize the public helper before its pointerdown.
    const preparePointer = () => { camera.updateMatrixWorld(true); scene.updateMatrixWorld(true); transform.getHelper().updateMatrixWorld(true); };
    const down = (event: PointerEvent) => {
      if (event.button !== 0) return;
      press = { x: event.clientX, y: event.clientY, gizmo: Boolean(transform.axis && transform.object && latest.current.mode === 'edit') };
    };
    const up = (event: PointerEvent) => {
      const start = press; press = undefined;
      if (!start || start.gizmo || event.button !== 0 || Math.hypot(event.clientX - start.x, event.clientY - start.y) > 5) return;
      const p = latest.current; if (!p.active || p.mode === 'orbit') return;
      ray(event);
      if (p.mode === 'edit' || p.mode === 'draw') {
        const picked = raycaster.intersectObjects(points.children).find(hit => {
          const selection = hit.object.userData.selection as SpatialSelection | undefined;
          if (!selection) return false;
          if (p.mode === 'edit') return true;
          // In drawing mode only the active start point on this very work plane
          // can close a component. A point behind the plane must not steal a click.
          const point = p.model.components[selection.component]?.points[selection.point];
          const normalCoordinate = point && (p.plane === 'xy' ? point.z : p.plane === 'xz' ? point.y : point.x);
          return selection.component === p.activeComponent && selection.point === 0 && normalCoordinate !== undefined && Math.abs(normalCoordinate - p.offset) < 1e-6;
        });
        if (picked) { p.onSelect(picked.object.userData.selection as SpatialSelection); return; }
      }
      if (p.mode === 'insert') {
        const hit = raycaster.intersectObjects(curves.children).find(item => item.object.userData.edge !== undefined);
        if (!hit) { p.onNotice('请点击实际空间曲线的一段，在该线段上插入控制点。'); return; }
        const { component, edge } = hit.object.userData as { component: number; edge: number };
        const points = p.model.components[component].points, a = vec(points[edge]), b = vec(points[(edge + 1) % points.length]);
        const direction = b.clone().sub(a), t = Math.max(.02, Math.min(.98, hit.point.clone().sub(a).dot(direction) / direction.lengthSq()));
        p.onInsert(component, edge, rounded(a.addScaledVector(direction, t))); return;
      }
      if (p.mode !== 'draw') return;
      const normal = p.plane === 'xy' ? new THREE.Vector3(0, 0, 1) : p.plane === 'xz' ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
      const intersection = raycaster.ray.intersectPlane(new THREE.Plane(normal, -p.offset), new THREE.Vector3());
      if (!intersection || Math.abs(raycaster.ray.direction.dot(normal)) < 1e-7) {
        p.onNotice('当前视线与工作平面近乎平行。请点「对准工作平面」后绘制。'); return;
      }
      if (p.snap > 0) {
        const axis = p.plane === 'xy' ? 'z' : p.plane === 'xz' ? 'y' : 'x';
        (['x', 'y', 'z'] as const).forEach(key => { if (key !== axis) intersection[key] = Math.round(intersection[key] / p.snap) * p.snap; });
      }
      p.onAdd(rounded(intersection));
    };
    renderer.domElement.addEventListener('pointerdown', preparePointer, true);
    renderer.domElement.addEventListener('pointerdown', down);
    renderer.domElement.addEventListener('pointerup', up);
    const observer = new ResizeObserver(resize); observer.observe(host); resize();
    return () => {
      if (pendingView) cancelAnimationFrame(pendingView);
      observer.disconnect(); orbit.removeEventListener('change', changed); orbit.dispose(); transform.dispose();
      renderer.domElement.removeEventListener('pointerdown', preparePointer, true);
      renderer.domElement.removeEventListener('pointerdown', down); renderer.domElement.removeEventListener('pointerup', up);
      [curves, points, highlights, plane, witnesses].forEach(clearGroup); axes.dispose(); renderer.dispose(); renderer.domElement.remove(); handle.current = null;
    };
  }, []);
  useEffect(() => {
    const h = handle.current; if (!h) return;
    const view = props.model.view;
    if (JSON.stringify(view) !== h.lastView) {
      h.applyingView = true;
      // A minute displacement keeps OrbitControls well-defined at the two poles.
      const basis = spatialBasis({ azimuth: view.azimuth, elevation: Math.max(-89.99999, Math.min(89.99999, view.elevation)) });
      h.orbit.target.set(...view.target); h.camera.position.copy(h.orbit.target).addScaledVector(new THREE.Vector3(...basis.n), 25);
      h.camera.zoom = view.zoom; h.camera.updateProjectionMatrix(); h.orbit.update(); h.lastView = JSON.stringify(view); h.applyingView = false;
    }
    h.resize(); h.render();
  }, [props.model.view, props.active]);
  useEffect(() => {
    const h = handle.current; if (!h) return;
    clearGroup(h.curves); clearGroup(h.points);
    const segmentGeometry = new THREE.CylinderGeometry(1, 1, 1, 10, 1), jointGeometry = new THREE.SphereGeometry(1, 10, 7);
    props.model.components.forEach((component, ci) => {
      if (!component.visible) return;
      const material = new THREE.MeshStandardMaterial({ color: component.color, roughness: .46, metalness: .08 });
      const markerMaterial = new THREE.MeshBasicMaterial({ color: component.color });
      component.points.forEach((point, index) => {
        if (index + 1 < component.points.length || component.closed) {
          const next = component.points[(index + 1) % component.points.length];
          if (vec(point).distanceToSquared(vec(next)) > 1e-16) {
            const mesh = cylinder(vec(point), vec(next), props.radius, material, segmentGeometry);
            mesh.userData = { component: ci, edge: index }; h.curves.add(mesh);
          }
        }
        const joint = new THREE.Mesh(jointGeometry, material); joint.position.copy(vec(point)); joint.scale.setScalar(props.radius); h.curves.add(joint);
        if (props.controlsVisible || props.mode === 'draw') {
          const marker = new THREE.Mesh(jointGeometry, markerMaterial); marker.position.copy(vec(point));
          marker.scale.setScalar(Math.max(props.radius * 1.75, .065 / Math.sqrt(props.model.view.zoom)));
          marker.userData.selection = { component: ci, point: index }; h.points.add(marker);
        }
      });
      if (component.points.length > 1) {
        const ordered = orientedSpatialPoints(component), i = Math.min(Math.floor(ordered.length * .12), ordered.length - 2);
        const a = vec(ordered[i]), b = vec(ordered[i + 1]);
        if (a.distanceToSquared(b) > 1e-10) h.curves.add(new THREE.ArrowHelper(b.clone().sub(a).normalize(), a.clone().lerp(b, .3), .3, component.color, .13, .12));
      }
    });
    h.render();
    return () => { clearGroup(h.curves); clearGroup(h.points); segmentGeometry.dispose(); jointGeometry.dispose(); };
  }, [props.model.components, props.controlsVisible, props.mode, props.radius]);
  useEffect(() => {
    const h = handle.current; if (!h) return;
    clearGroup(h.witnesses);
    const witness = props.motionWitness;
    if (container.current) container.current.dataset.motionWitness = witness?.status ?? '';
    if (container.current) container.current.dataset.evidenceEdgeCount = String(props.evidenceEdges?.length ?? 0);
    const drawEdge = (edge: WitnessEdge, color: string) => {
      const a = new THREE.Vector3(...edge.a), b = new THREE.Vector3(...edge.b);
      if (a.distanceToSquared(b) === 0) return;
      const geometry = new THREE.CylinderGeometry(1, 1, 1, 12);
      h.witnesses.add(cylinder(a, b, props.radius * 2.1, new THREE.MeshBasicMaterial({ color, depthTest: false, transparent: true, opacity: .9 }), geometry));
    };
    if (witness) {
      const color = witness.status === 'certified' ? '#16a571' : witness.status === 'blocked' ? '#e24c4b' : '#d28a13';
      for (const triangle of witness.triangles) {
        const vertices = [triangle.anchor, triangle.from, triangle.to];
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices.flat(), 3));
        geometry.computeVertexNormals();
        h.witnesses.add(new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .23, side: THREE.DoubleSide, depthWrite: false })));
        const outline = new THREE.BufferGeometry().setFromPoints([...vertices, vertices[0]].map(p => new THREE.Vector3(...p)));
        h.witnesses.add(new THREE.Line(outline, new THREE.LineBasicMaterial({ color, transparent: true, opacity: .9 })));
      }
      const point = witness.collision?.point ?? witness.request.to;
      const marker = new THREE.Mesh(new THREE.SphereGeometry(Math.max(props.radius * 2.6, .075), 14, 10), new THREE.MeshBasicMaterial({ color, depthTest: false }));
      marker.position.set(...point); h.witnesses.add(marker);
      if (witness.collision) {
        for (const index of [witness.collision.firstEdge, witness.collision.secondEdge]) {
          const edge = index === undefined ? undefined : witness.edges[index];
          if (edge) {
            const movingPoint = witness.before.components.find(c => c.id === witness.request.componentId)?.points.find(p => p.id === witness.request.pointId);
            const atContact = movingPoint ? [movingPoint.x, movingPoint.y, movingPoint.z].map((x, k) => x + witness.collision!.time * (witness.request.to[k] - x)) as [number, number, number] : undefined;
            drawEdge(atContact ? { ...edge, a: edge.from === witness.request.pointId ? atContact : edge.a,
              b: edge.to === witness.request.pointId ? atContact : edge.b } : edge, '#e83e45');
          }
        }
      }
    }
    props.evidenceEdges?.forEach((edge, i) => drawEdge(edge, i === 0 ? '#f0a51b' : '#16b9d4'));
    h.render();
    return () => clearGroup(h.witnesses);
  }, [props.motionWitness, props.evidenceEdges, props.radius]);
  useEffect(() => {
    const h = handle.current; if (!h) return;
    h.orbit.mouseButtons.LEFT = props.mode === 'orbit' ? THREE.MOUSE.ROTATE : undefined;
    h.orbit.enabled = props.active && !h.transform.dragging;
    h.transform.enabled = props.mode === 'edit'; h.transform.setTranslationSnap(props.snap || null);
    const selection = props.selection, point = selection && props.model.components[selection.component]?.points[selection.point];
    if (point && props.mode === 'edit' && props.model.components[selection!.component].visible) {
      if (!h.transform.dragging) h.anchor.position.set(point.x, point.y, point.z);
      h.transform.attach(h.anchor);
    } else h.transform.detach();
    h.render();
  }, [props.selection, props.mode, props.model.components, props.snap, props.active]);
  useEffect(() => {
    const h = handle.current; if (!h) return;
    clearGroup(h.plane); h.axes.visible = props.gridVisible;
    if (props.gridVisible) {
      const grid = new THREE.GridHelper(12, 24, '#94a3b8', '#d1d9e5');
      if (props.plane === 'xy') { grid.rotation.x = Math.PI / 2; grid.position.z = props.offset; }
      else if (props.plane === 'xz') grid.position.y = props.offset;
      else { grid.rotation.z = Math.PI / 2; grid.position.x = props.offset; }
      h.plane.add(grid);
      const sheet = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ color: '#88a9d5', transparent: true, opacity: .045, side: THREE.DoubleSide, depthWrite: false }));
      if (props.plane === 'xy') sheet.position.z = props.offset;
      else if (props.plane === 'xz') { sheet.rotation.x = Math.PI / 2; sheet.position.y = props.offset; }
      else { sheet.rotation.y = Math.PI / 2; sheet.position.x = props.offset; }
      h.plane.add(sheet);
    }
    h.render(); return () => clearGroup(h.plane);
  }, [props.plane, props.offset, props.gridVisible]);
  useEffect(() => {
    const h = handle.current; if (!h) return; clearGroup(h.highlights);
    const hit = props.crossing;
    if (hit) {
      const geom = new THREE.CylinderGeometry(1, 1, 1, 12);
      for (const [segment, color] of [[hit.over, '#eab308'], [hit.under, '#06b6d4']] as const) {
        const component = props.model.components[segment.component]; if (!component?.visible) continue;
        const points = orientedSpatialPoints(component), a = points[segment.edge], b = points[(segment.edge + 1) % points.length];
        if (!a || !b) continue;
        h.highlights.add(cylinder(vec(a), vec(b), props.radius * 1.6, new THREE.MeshBasicMaterial({ color, depthTest: false }), geom));
        const marker = new THREE.Mesh(new THREE.SphereGeometry(props.radius * 2.6, 12, 9), new THREE.MeshBasicMaterial({ color, depthTest: false }));
        marker.position.copy(vec(a)).lerp(vec(b), segment.t); marker.renderOrder = 5; h.highlights.add(marker);
      }
    }
    h.render(); return () => clearGroup(h.highlights);
  }, [props.crossing, props.model.components, props.radius]);
  return <div className={`spatial-canvas-host tool-${props.mode}`} ref={container}>
    {failed && <div className="spatial-webgl-error" role="status"><strong>当前浏览器无法启动 WebGL</strong><p>仍可用坐标输入编辑真实空间点，查看二维投影与计算。三维鼠标绘图需要启用 WebGL。</p></div>}
  </div>;
}
