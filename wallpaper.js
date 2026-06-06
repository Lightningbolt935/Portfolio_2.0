/**
 * wallpaper.js — Animated 3D Desktop Wallpaper
 * ─────────────────────────────────────────────
 * Three.js scene with:
 *  • Gradient mesh blobs (large, slow-moving)
 *  • Floating particles (star-field feel)
 *  • Mouse-reactive parallax
 *  • Wallpaper colour scheme cycling
 */

import * as THREE from 'three';

export function initWallpaper() {
  const canvas = document.getElementById('wallpaper-canvas');
  if (!canvas) return;

  /* ── Renderer ── */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  /* ── Scene & Camera ── */
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0c0c14');

  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 5;

  /* ── Colour palettes ── */
  const palettes = [
    { bg: '#0c0c14', c1: '#7c5cff', c2: '#00d4ff', c3: '#ff4488' },
    { bg: '#0a1628', c1: '#00d4ff', c2: '#22c55e', c3: '#7c5cff' },
    { bg: '#14080e', c1: '#ff4488', c2: '#ff9d00', c3: '#7c5cff' },
  ];
  let curPalette = 0;

  /* ── Gradient blobs ── */
  const blobGeo = new THREE.SphereGeometry(1, 32, 32);

  const mat1 = new THREE.MeshBasicMaterial({ color: new THREE.Color(palettes[0].c1), transparent: true, opacity: 0.09 });
  const blob1 = new THREE.Mesh(blobGeo, mat1);
  blob1.scale.set(3.5, 3, 1);
  blob1.position.set(-4, 2, -6);
  scene.add(blob1);

  const mat2 = new THREE.MeshBasicMaterial({ color: new THREE.Color(palettes[0].c2), transparent: true, opacity: 0.07 });
  const blob2 = new THREE.Mesh(blobGeo.clone(), mat2);
  blob2.scale.set(4, 3, 1);
  blob2.position.set(4, -1.5, -7);
  scene.add(blob2);

  const mat3 = new THREE.MeshBasicMaterial({ color: new THREE.Color(palettes[0].c3), transparent: true, opacity: 0.05 });
  const blob3 = new THREE.Mesh(blobGeo.clone(), mat3);
  blob3.scale.set(2.5, 2.5, 1);
  blob3.position.set(1, 3.5, -5);
  scene.add(blob3);

  /* ── Particles ── */
  const PCOUNT = 350;
  const pos = new Float32Array(PCOUNT * 3);
  for (let i = 0; i < PCOUNT; i++) {
    pos[i * 3]     = (Math.random() - 0.5) * 18;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 12;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 2;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

  const pMat = new THREE.PointsMaterial({
    size: 0.014, color: new THREE.Color('#e0e0f0'),
    transparent: true, opacity: 0.35, sizeAttenuation: true,
  });
  scene.add(new THREE.Points(pGeo, pMat));

  /* ── Mouse tracking ── */
  let mx = 0, my = 0;
  document.addEventListener('mousemove', (e) => {
    mx = (e.clientX / window.innerWidth) * 2 - 1;
    my = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  /* ── Wallpaper change event ── */
  document.addEventListener('changeWallpaper', (e) => {
    curPalette = e.detail % palettes.length;
    const p = palettes[curPalette];
    scene.background = new THREE.Color(p.bg);
    mat1.color.set(p.c1);
    mat2.color.set(p.c2);
    mat3.color.set(p.c3);
  });

  /* ── Render loop ── */
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    /* Slow blob drift */
    blob1.position.x = -4 + Math.sin(t * 0.12) * 2;
    blob1.position.y =  2 + Math.cos(t * 0.10) * 1.2;

    blob2.position.x =  4 + Math.cos(t * 0.09) * 1.8;
    blob2.position.y = -1.5 + Math.sin(t * 0.07) * 1;

    blob3.position.x =  1 + Math.sin(t * 0.11) * 2.5;
    blob3.position.y =  3.5 + Math.cos(t * 0.08) * 1.3;

    /* Mouse parallax */
    camera.position.x += (mx * 0.25 - camera.position.x) * 0.02;
    camera.position.y += (my * 0.15 - camera.position.y) * 0.02;
    camera.lookAt(0, 0, 0);

    /* Subtle particle drift */
    const pArr = pGeo.attributes.position.array;
    for (let i = 0; i < PCOUNT; i++) {
      pArr[i * 3 + 1] += Math.sin(t * 0.4 + i * 0.4) * 0.00015;
      pArr[i * 3]     += Math.cos(t * 0.25 + i * 0.6) * 0.0001;
    }
    pGeo.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
  }

  animate();

  /* ── Resize ── */
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}
