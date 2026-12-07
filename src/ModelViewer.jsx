import React, { useEffect, useRef, useState } from 'react';
import { Box, Upload, RotateCcw, ZoomIn, ZoomOut, Play, Pause } from 'lucide-react';

let webGLUnavailable = false;
const views = [
  { label: 'Isometric', yaw: Math.PI / 4, pitch: Math.PI / 3 },
  { label: 'Front', yaw: 0, pitch: Math.PI / 2 },
  { label: 'Side', yaw: Math.PI / 2, pitch: Math.PI / 2 },
  { label: 'Top', yaw: 0, pitch: .001 }
];

export default function ModelViewer({ modelUrl = '', modelFormat = '', modelPreviewUrl = '', title = '' }) {
  const container = useRef(null);
  const picker = useRef(null);
  const api = useRef(null);
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('empty');
  const [error, setError] = useState('');
  const [wireframe, setWireframe] = useState(false);
  const [rotating, setRotating] = useState(false);
  const [simplified, setSimplified] = useState(false);
  const source = file || (modelUrl ? { url: modelUrl, name: modelUrl, format: modelFormat } : null);
  const sourceUrl = source?.url || '';
  const sourceFormat = (source?.format || source?.name?.split('.').pop() || '').toLowerCase().split('?')[0];
  const previewUrl = file ? '' : modelPreviewUrl;

  useEffect(() => {
    if (!sourceUrl) { setStatus('empty'); return; }
    let cancelled = false, renderer, controls, scene, model, observer;
    let animation = 0, viewAnimation = 0;
    setStatus('loading'); setError(''); setWireframe(false); setRotating(false);
    const disposeModel = object => object?.traverse(o => {
      o.geometry?.dispose();
      (Array.isArray(o.material) ? o.material : [o.material]).filter(Boolean).forEach(m => {
        for (const value of Object.values(m)) if (value?.isTexture) value.dispose();
        m.dispose();
      });
    });
    const setup = async () => {
      try {
        const THREE = await import('three');
        const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
        if (cancelled) return;
        let svgMode = false;
        try { if (webGLUnavailable) throw new Error('Use SVG renderer'); renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
        catch {
          webGLUnavailable = true;
          const { SVGRenderer } = await import('three/addons/renderers/SVGRenderer.js');
          if (cancelled) return;
          renderer = new SVGRenderer(); renderer.setQuality('high'); svgMode = true;
        }
        setSimplified(svgMode);
        renderer.setPixelRatio?.(Math.min(window.devicePixelRatio, 2));
        renderer.setClearColor(new THREE.Color(0xe9eef6), 1);
        renderer.domElement.style.touchAction = 'none';
        renderer.domElement.setAttribute('aria-label', `${title || '3D model'}: drag to rotate, scroll or pinch to zoom`);
        renderer.domElement.setAttribute('role', 'img');
        container.current.appendChild(renderer.domElement);
        scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(40, 1, .01, 1000);
        // SVG shades flat faces and only supports ambient, directional, and point lights.
        scene.add(svgMode ? new THREE.AmbientLight(0xa3aec1) : new THREE.HemisphereLight(0xffffff, 0x53647d, 2.5));
        const light = new THREE.DirectionalLight(0xffffff, svgMode ? .78 : 3);
        light.position.set(3, 5, 4); scene.add(light);
        const rim = new THREE.DirectionalLight(0xabc7ff, svgMode ? .32 : 2);
        rim.position.set(-4, 2, -3); scene.add(rim);
        controls = new OrbitControls(camera, renderer.domElement);
        controls.enablePan = false; controls.minDistance = 1; controls.maxDistance = 12;
        const render = () => renderer.render(scene, camera);
        controls.addEventListener('change', render);
        const cancelView = () => cancelAnimationFrame(viewAnimation);
        controls.addEventListener('start', cancelView);
        const resize = () => {
          if (!container.current || cancelled) return;
          const width = container.current.clientWidth, height = container.current.clientHeight;
          renderer.setSize(width, height); camera.aspect = width / height;
          camera.updateProjectionMatrix(); render();
        };
        observer = new ResizeObserver(resize); observer.observe(container.current); resize();
        if (sourceFormat === 'glb') {
          const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
          model = (await new GLTFLoader().loadAsync(svgMode && previewUrl ? previewUrl : sourceUrl)).scene;
        } else if (sourceFormat === 'stl') {
          const { STLLoader } = await import('three/addons/loaders/STLLoader.js');
          const geometry = await new STLLoader().loadAsync(sourceUrl);
          geometry.computeVertexNormals();
          model = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: 0xaabbd2, metalness: .55, roughness: .3, side: THREE.DoubleSide }));
        } else if (sourceFormat === 'obj') {
          const { OBJLoader } = await import('three/addons/loaders/OBJLoader.js');
          model = await new OBJLoader().loadAsync(sourceUrl);
          model.traverse(o => {if (o.isMesh) {
            (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m?.dispose());
            o.material = new THREE.MeshStandardMaterial({ color: 0xaabbd2, metalness: .55, roughness: .3, side: THREE.DoubleSide });
          }});
        } else throw new Error('Choose a self-contained GLB, STL, or OBJ file.');
        if (cancelled) { disposeModel(model); return; }
        if (svgMode) {
          let triangles = 0;
          model.traverse(o => {if (o.isMesh) {
            triangles += (o.geometry.index?.count || o.geometry.attributes.position?.count || 0) / 3;
            const convert = material => {const replacement = new THREE.MeshLambertMaterial({color: material.color || 0xaabbd2, side: THREE.DoubleSide}); material.dispose(); return replacement;};
            o.material = Array.isArray(o.material) ? o.material.map(convert) : convert(o.material);
          }});
          if (triangles > 8000) throw new Error('SIMPLIFIED_MODEL_LIMIT');
        }
        const bounds = new THREE.Box3().setFromObject(model);
        const size = bounds.getSize(new THREE.Vector3());
        const longest = Math.max(size.x, size.y, size.z);
        if (!Number.isFinite(longest) || longest <= 0) throw new Error('This file has no visible model geometry.');
        const center = bounds.getCenter(new THREE.Vector3());
        const scale = 2 / longest;
        model.scale.multiplyScalar(scale); model.position.sub(center.multiplyScalar(scale));
        scene.add(model);
        const reset = () => {
          cancelView();
          // Account for both tall and wide viewer layouts when framing the model.
          const distance = 1.45 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.min(camera.aspect, 1);
          camera.position.set(distance * .7, distance * .45, distance * .8);
          controls.target.set(0, 0, 0); controls.update(); render();
        };
        const goToView = ({ yaw, pitch }) => {
          cancelView();
          controls.autoRotate = false;
          cancelAnimationFrame(animation);
          const start = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
          const shortestTurn = Math.atan2(Math.sin(yaw - start.theta), Math.cos(yaw - start.theta));
          const apply = progress => {
            camera.position.setFromSphericalCoords(start.radius, start.phi + (pitch - start.phi) * progress, start.theta + shortestTurn * progress).add(controls.target);
            controls.update();
            render();
          };
          if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            apply(1);
            return;
          }
          const started = performance.now();
          const step = now => {
            const progress = Math.min(1, (now - started) / 480);
            apply(progress * progress * (3 - 2 * progress));
            if (progress < 1) viewAnimation = requestAnimationFrame(step);
          };
          viewAnimation = requestAnimationFrame(step);
        };
        reset();
        api.current = {
          reset,
          goToView,
          zoom: factor => { cancelView(); const direction = camera.position.clone().sub(controls.target); const distance = THREE.MathUtils.clamp(direction.length() * factor, controls.minDistance, controls.maxDistance); camera.position.copy(controls.target).add(direction.setLength(distance)); controls.update(); render(); },
          wireframe: value => {model.traverse(o => {if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => {m.wireframe = value;});}); render();},
          rotate: value => {controls.autoRotate = value; cancelAnimationFrame(animation); let last = performance.now(); const tick = now => {if (cancelled) return; controls.update(Math.min((now-last)/1000,.05)); last=now; render(); animation=requestAnimationFrame(tick);}; if (value) {cancelView(); animation=requestAnimationFrame(tick);} else render();}
        };
        setStatus('ready'); render();
      } catch (e) {
        if (!cancelled) {setStatus('error'); setError(e.message === 'SIMPLIFIED_MODEL_LIMIT' ? 'This browser uses simplified 3D rendering. Try a lower-detail model, or open the viewer in a browser with WebGL support.' : e.message?.includes('WebGL') ? '3D viewing is unavailable in this browser. You can still explore the project images and write-up.' : 'Could not open this model. Use a self-contained GLB, STL, or OBJ file; compressed GLB assets may need an uncompressed export.');}
      }
    };
    setup();
    return () => {
      cancelled = true; api.current = null; observer?.disconnect(); controls?.dispose();
      cancelAnimationFrame(animation); cancelAnimationFrame(viewAnimation);
      disposeModel(model); renderer?.dispose?.(); renderer?.domElement.remove();
    };
  }, [sourceUrl, sourceFormat, previewUrl, title]);

  useEffect(() => { api.current?.wireframe(wireframe); }, [wireframe]);
  useEffect(() => { api.current?.rotate(rotating); }, [rotating]);
  useEffect(() => () => { if (file?.url) URL.revokeObjectURL(file.url); }, [file]);

  const choose = e => {
    const selected = e.target.files?.[0]; if (!selected) return;
    if (!/\.(glb|stl|obj)$/i.test(selected.name)) {setError('Choose a .glb, .stl, or .obj file.'); return;}
    if (selected.size > 50 * 1024 * 1024) {setError('For this template preview, choose a model smaller than 50 MB.'); return;}
    setFile({url: URL.createObjectURL(selected), name: selected.name}); setError('');
  };
  const ready = status === 'ready';
  return <div className="model-viewer">
    <div className="model-stage" ref={container}>
      {(status === 'empty' || status === 'error') && <div className="model-empty"><Box size={37} strokeWidth={1}/><h3>{status === 'error' ? 'Model unavailable' : '3D model'}</h3><p>{error || 'Add your model to rotate it, zoom in, and inspect the geometry.'}</p>{!modelUrl && <button className="button outline model-load" onClick={() => picker.current.click()}><Upload size={16}/> Choose model</button>}<span className="mono">GLB / STL / OBJ</span></div>}
      {status === 'loading' && <div className="model-loading" role="status">Opening model…</div>}
      <input ref={picker} type="file" accept=".glb,.stl,.obj" aria-label="Choose 3D model file" hidden onChange={choose}/>
    </div>
    <div className="model-toolbar"><div className="model-tools"><button disabled={!ready} onClick={() => api.current?.zoom(.8)} aria-label="Zoom in"><ZoomIn size={17}/></button><button disabled={!ready} onClick={() => api.current?.zoom(1.25)} aria-label="Zoom out"><ZoomOut size={17}/></button><button disabled={!ready} onClick={() => {setRotating(false);api.current?.reset();}} aria-label="Reset model view"><RotateCcw size={16}/></button><button disabled={!ready} aria-pressed={rotating} onClick={() => setRotating(!rotating)} aria-label={rotating?'Stop rotation':'Auto rotate model'}>{rotating?<Pause size={16}/>:<Play size={16}/>}</button></div><button className="model-wire" disabled={!ready} aria-pressed={wireframe} onClick={() => setWireframe(!wireframe)}>Wireframe</button>{ready && !modelUrl && <button className="model-replace" onClick={() => picker.current.click()}>Replace model</button>}</div>
    {ready && <div className="model-views" role="group" aria-label="Model views">
      {views.map(view => <button key={view.label} type="button" onClick={() => {
        setRotating(false);
        api.current?.goToView(view);
      }}>{view.label}</button>)}
    </div>}
    {ready && <p className="model-help">Drag to rotate; scroll or pinch to zoom.{simplified && ' Simplified rendering.'}{file && ' This local preview is not uploaded or published.'}</p>}
    {error && status !== 'error' && <p className="model-error" role="alert">{error}</p>}
  </div>;
}
