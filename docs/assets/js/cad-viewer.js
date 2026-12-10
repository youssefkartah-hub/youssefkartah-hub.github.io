/* Interactive view of the payload winch CAD model.
   Loaded on demand by site.js when the reader asks for the 3D model.
   The model file has one mesh per part, Y up, in metres (see README). */
import * as THREE from '../vendor/three/three.module.min.js';
import { GLTFLoader } from '../vendor/three/GLTFLoader.js';
import { OrbitControls } from '../vendor/three/OrbitControls.js';
import { RoomEnvironment } from '../vendor/three/RoomEnvironment.js';

// Travel of the puck between fully lowered (as modelled) and seated in the housing.
const TRAVEL = 0.1528;
const MOVING = ['puck', 'magnet', 'head_pin', 'wire_cap'];

export function mount(fig, modelUrl) {
  const stage = fig.querySelector('.cad-stage');
  const ui = fig.querySelector('.cad-ui');
  const range = fig.querySelector('input[type="range"]');
  const out = fig.querySelector('output');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#ffffff');
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(1, 2, 1.5);
  scene.add(key);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.005, 10);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.enableZoom = false; // keep the page scroll wheel for scrolling
  controls.rotateSpeed = 0.8;

  let parts = {}, drop = null, dropTop = 0, dropLen = 1, base = {};
  let frame = 0;
  const draw = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; renderer.render(scene, camera); });
  };

  function size() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    draw();
  }

  // lowered: metres of line let out below the housing, 0 = seated, TRAVEL = fully lowered
  function setReel(lowered) {
    const up = TRAVEL - lowered;
    MOVING.forEach((n) => { if (parts[n]) parts[n].position.y = base[n] + up; });
    if (drop) drop.scale.y = Math.max(0.02, (dropLen - up) / dropLen);
    const mm = Math.round(lowered * 1000);
    range.value = String(mm);
    out.textContent = mm + ' mm';
    range.setAttribute('aria-valuetext', mm + ' millimetres let out');
    draw();
  }

  let anim = 0;
  function animateTo(target) {
    cancelAnimationFrame(anim);
    const from = +range.value / 1000;
    if (reduce) { setReel(target); return; }
    const t0 = performance.now(), dur = 300 + Math.abs(target - from) / TRAVEL * 1500;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      setReel(from + (target - from) * e);
      if (k < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }

  return new Promise((resolve, reject) => {
    new GLTFLoader().load(modelUrl, (gltf) => {
      const root = gltf.scene;
      root.traverse((o) => {
        if (!o.isMesh) return;
        parts[o.name] = o;
        o.material.side = THREE.DoubleSide;
      });
      scene.add(root);
      Object.keys(parts).forEach((n) => { base[n] = parts[n].position.y; });

      // Re-anchor the hanging line at its top so it can shorten as the puck rises.
      drop = parts.wire_drop || null;
      if (drop) {
        drop.geometry.computeBoundingBox();
        const bb = drop.geometry.boundingBox;
        dropTop = bb.max.y;
        dropLen = bb.max.y - bb.min.y;
        drop.geometry.translate(0, -dropTop, 0);
        drop.position.y += dropTop;
      }

      const box = new THREE.Box3().setFromObject(root);
      const c = box.getCenter(new THREE.Vector3());
      const r = box.getSize(new THREE.Vector3()).length() / 2;
      const dir = new THREE.Vector3(1, 0.45, 1.25).normalize();
      camera.position.copy(c).addScaledVector(dir, r / Math.sin(THREE.MathUtils.degToRad(14)) * 1.05);
      controls.target.copy(c);
      controls.update();
      controls.addEventListener('change', draw);

      stage.classList.add('is-live');
      stage.appendChild(renderer.domElement);
      renderer.domElement.setAttribute('role', 'img');
      renderer.domElement.setAttribute('aria-label', fig.getAttribute('data-cad-label') || '3D model');
      ui.hidden = false;

      range.addEventListener('input', () => { cancelAnimationFrame(anim); setReel(+range.value / 1000); });
      fig.querySelectorAll('[data-reel]').forEach((b) => {
        b.addEventListener('click', () => animateTo(b.getAttribute('data-reel') === 'in' ? 0 : TRAVEL));
      });
      if ('ResizeObserver' in window) new ResizeObserver(size).observe(stage);
      else window.addEventListener('resize', size);
      size();
      setReel(TRAVEL);
      resolve();
    }, undefined, reject);
  });
}
