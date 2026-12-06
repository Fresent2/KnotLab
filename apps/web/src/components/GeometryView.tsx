import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Box, Maximize, RotateCcw } from 'lucide-react';
import type { Geometry } from '../../../../packages/geometry-engine/embedding';
import { interpolatePoint, type ProjectedCrossing } from '../../../../packages/geometry-engine/projection';
import type { ViewSettings } from '../view-settings';
const componentColors = ['#9f85fa', '#62d1c2', '#f3ad72', '#77a8f7', '#e887aa', '#b7d385'];

class Polygon extends THREE.Curve<THREE.Vector3> {
  constructor(private readonly vertices: THREE.Vector3[]) { super(); }
  override getPoint(t: number, target = new THREE.Vector3()): THREE.Vector3 {
    const index = Math.floor(t * this.vertices.length);
    return target.lerpVectors(this.vertices[index % this.vertices.length], this.vertices[(index + 1) % this.vertices.length], t * this.vertices.length - index);
  }
}

function disposeGroup(group: THREE.Group): void {
  group.traverse(node => {
    if (node instanceof THREE.Mesh || node instanceof THREE.Line) {
      node.geometry.dispose();
      if (Array.isArray(node.material)) node.material.forEach(material => material.dispose());
      else node.material.dispose();
    }
  });
  group.clear();
}

interface SceneHandle {
  models: THREE.Group;
  markers: THREE.Group;
  grid: THREE.GridHelper;
  axes: THREE.AxesHelper;
  render: () => void;
  reset: () => void;
  top: () => void;
  setCameraEnabled: (enabled: boolean) => void;
}

export function GeometryView({ geometry, selected, settings, preview = false }: {
  geometry: Geometry; selected?: ProjectedCrossing; settings: ViewSettings; preview?: boolean;
}) {
  const mount = useRef<HTMLDivElement>(null);
  const handle = useRef<SceneHandle | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const container = mount.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch {
      setFailed(true);
      return;
    }
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#131526');
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.up.set(0, 0, 1);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.minDistance = 3;
    controls.maxDistance = 25;
    const reset = () => { camera.position.set(2.5, -5.25, 8.45); controls.target.set(0, 0, 0); controls.update(); };
    const top = () => { camera.position.set(0, -0.001, 9.5); controls.target.set(0, 0, 0); controls.update(); };
    const render = () => {
      container.dataset.camera = camera.position.toArray().map(value => value.toFixed(3)).join(',');
      renderer.render(scene, camera);
    };
    reset();
    const grid = new THREE.GridHelper(12, 24, new THREE.Color('#3d4163'), new THREE.Color('#2a2d47'));
    grid.rotation.x = Math.PI / 2;
    grid.position.z = -0.74;
    const axes = new THREE.AxesHelper(0.78);
    axes.position.set(-2.6, -2.6, -0.73);
    axes.setColors(new THREE.Color('#e88391'), new THREE.Color('#78c6ae'), new THREE.Color('#8da9fd'));
    const models = new THREE.Group();
    const markers = new THREE.Group();
    const key = new THREE.DirectionalLight('#e9deff', 3.2);
    const fill = new THREE.DirectionalLight('#977cf4', 1.65);
    key.position.set(0.5, -3, 6);
    fill.position.set(-4, 2, 2);
    scene.add(grid, axes, models, markers, new THREE.HemisphereLight('#dfdcff', '#37325b', 1.6), key, fill);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);
    const resize = () => {
      const { clientWidth, clientHeight } = container;
      if (!clientWidth || !clientHeight) return;
      camera.aspect = clientWidth / clientHeight;
      camera.fov = Math.max(40, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(20)) / camera.aspect)));
      camera.updateProjectionMatrix();
      renderer.setSize(clientWidth, clientHeight, false);
      render();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();
    controls.addEventListener('change', render);
    handle.current = { models, markers, grid, axes, render, reset, top, setCameraEnabled: enabled => { controls.enabled = enabled; } };
    return () => {
      observer.disconnect();
      controls.removeEventListener('change', render);
      controls.dispose();
      disposeGroup(models);
      disposeGroup(markers);
      grid.dispose();
      axes.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      handle.current = null;
    };
  }, []);

  useEffect(() => {
    const view = handle.current;
    if (!view) return;
    const { models } = view;
    const useTube = settings.mode === 'tube' && (!preview || geometry.components.reduce((size, points) => size + points.length, 0) <= 600);
    geometry.components.forEach((points, index) => {
      const color = index === 0 ? settings.color : componentColors[index % componentColors.length];
      const vertices = points.map(point => new THREE.Vector3(...point));
      if (useTube) {
        const mesh = new THREE.TubeGeometry(new Polygon(vertices), preview ? vertices.length : vertices.length * 2,
          preview ? Math.min(settings.radius, .075) : settings.radius, preview ? 6 : 12, true);
        models.add(new THREE.Mesh(mesh, new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.12 })));
      } else {
        models.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(vertices), new THREE.LineBasicMaterial({ color })));
      }
      if (settings.directions && !preview) {
        const index = Math.floor(vertices.length * 0.13);
        const direction = new THREE.Vector3().subVectors(vertices[index + 1], vertices[index]).normalize();
        const origin = vertices[index].clone().add(new THREE.Vector3(0, 0, settings.radius + 0.02));
        models.add(new THREE.ArrowHelper(direction, origin, 0.34, '#d9f3f5', 0.14, 0.12));
      }
    });
    view.render();
    return () => disposeGroup(models);
  }, [geometry, preview, settings.mode, settings.radius, settings.color, settings.directions]);

  useEffect(() => {
    handle.current?.setCameraEnabled(!preview);
  }, [preview]);

  useEffect(() => {
    const view = handle.current;
    if (!view) return;
    view.grid.visible = settings.grid;
    view.axes.visible = settings.grid;
    view.render();
  }, [settings.grid]);

  useEffect(() => {
    const view = handle.current;
    if (!view) return;
    if (!selected) { view.render(); return; }
    for (const [segment, color] of [[selected.over, '#f8e7a7'], [selected.under, '#72d9cf']] as const) {
      const point = interpolatePoint(geometry.components[segment.component], segment);
      const marker = new THREE.Mesh(new THREE.SphereGeometry(settings.radius + 0.045, 16, 12),
        new THREE.MeshBasicMaterial({ color }));
      marker.position.set(...point);
      view.markers.add(marker);
    }
    view.render();
    return () => disposeGroup(view.markers);
  }, [geometry, selected, settings.radius]);

  return <div className="space-view">
    <div className="webgl-surface" ref={mount} data-testid="knot-canvas" aria-label="可旋转的纽结三维模型" />
    {failed && <p className="webgl-error" role="status">当前浏览器无法启动 WebGL。平面图与代数实验仍可使用。</p>}
    <div className="viewport-tools">
      <button className="icon-button" type="button" aria-label="复位相机" title="复位相机" disabled={failed || preview} onClick={() => handle.current?.reset()}><RotateCcw size={16} /></button>
      <button className="icon-button" type="button" aria-label="相机俯视" title="相机俯视" disabled={failed || preview} onClick={() => handle.current?.top()}><Maximize size={15} /></button>
    </div>
    <div className="space-caption"><Box size={14} /> {preview ? 'RII 空间形变预览 · 相机固定' : '拖动旋转 · 滚轮缩放 · 右键平移'}</div>
  </div>;
}
