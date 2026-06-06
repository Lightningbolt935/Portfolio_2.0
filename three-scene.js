/**
 * three-scene.js
 * ─────────────────────────────────────────────
 * Full-page Three.js background with:
 *  • Hero icosahedron wireframe (mouse-reactive)
 *  • Floating particle field
 *  • Scroll-linked camera motion
 */

import * as THREE from 'three';

export function initThreeScene() {
  /* ── References ── */
  const canvas = document.getElementById('three-canvas');
  if (!canvas) return;

  /* ── Renderer ── */
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  /* ── Scene ── */
  const scene = new THREE.Scene();

  /* ── Camera ── */
  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  camera.position.set(0, 0, 5);

  /* ── Mouse tracking ── */
  const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

  document.addEventListener('mousemove', (e) => {
    mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  /* ── Scroll tracking ── */
  let scrollProgress = 0;

  window.addEventListener('scroll', () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress = docHeight > 0 ? window.scrollY / docHeight : 0;
  });

  /* ─────────────────────────────────────────────
     HERO GEOMETRY — Icosahedron wireframe
     ───────────────────────────────────────────── */
  const icoGeo = new THREE.IcosahedronGeometry(1.8, 1);
  const edges = new THREE.EdgesGeometry(icoGeo);
  const lineMat = new THREE.LineBasicMaterial({
    color: new THREE.Color('#7c5cff'),
    transparent: true,
    opacity: 0.35,
  });
  const wireframe = new THREE.LineSegments(edges, lineMat);
  wireframe.position.set(2.2, 0, 0);
  scene.add(wireframe);

  /* Inner solid (very faint glow) */
  const innerMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#7c5cff'),
    transparent: true,
    opacity: 0.04,
    side: THREE.DoubleSide,
  });
  const innerMesh = new THREE.Mesh(icoGeo, innerMat);
  innerMesh.position.copy(wireframe.position);
  scene.add(innerMesh);

  /* ─────────────────────────────────────────────
     SECONDARY GEOMETRY — Torus Knot (about area)
     ───────────────────────────────────────────── */
  const torusGeo = new THREE.TorusKnotGeometry(0.8, 0.25, 100, 16);
  const torusEdges = new THREE.EdgesGeometry(torusGeo);
  const torusLineMat = new THREE.LineBasicMaterial({
    color: new THREE.Color('#00d4ff'),
    transparent: true,
    opacity: 0.2,
  });
  const torusWire = new THREE.LineSegments(torusEdges, torusLineMat);
  torusWire.position.set(-3, -8, -2);
  scene.add(torusWire);

  /* ─────────────────────────────────────────────
     TERTIARY GEOMETRY — Octahedron (projects)
     ───────────────────────────────────────────── */
  const octaGeo = new THREE.OctahedronGeometry(1.2, 0);
  const octaEdges = new THREE.EdgesGeometry(octaGeo);
  const octaLineMat = new THREE.LineBasicMaterial({
    color: new THREE.Color('#7c5cff'),
    transparent: true,
    opacity: 0.18,
  });
  const octaWire = new THREE.LineSegments(octaEdges, octaLineMat);
  octaWire.position.set(3, -20, -1);
  scene.add(octaWire);

  /* ─────────────────────────────────────────────
     PARTICLES
     ───────────────────────────────────────────── */
  const PARTICLE_COUNT = 600;
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const sizes = new Float32Array(PARTICLE_COUNT);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * 20;     // x
    positions[i * 3 + 1] = (Math.random() - 0.5) * 40;     // y (tall range for scroll)
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2; // z
    sizes[i] = Math.random() * 2 + 0.5;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  const particleMat = new THREE.PointsMaterial({
    size: 0.015,
    color: new THREE.Color('#f0f0f5'),
    transparent: true,
    opacity: 0.4,
    sizeAttenuation: true,
  });

  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  /* ─────────────────────────────────────────────
     ANIMATION LOOP
     ───────────────────────────────────────────── */
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();

    /* Smooth mouse lerp */
    mouse.x += (mouse.targetX - mouse.x) * 0.04;
    mouse.y += (mouse.targetY - mouse.y) * 0.04;

    /* Hero icosahedron — slow spin + mouse reactivity */
    wireframe.rotation.x = elapsed * 0.08 + mouse.y * 0.3;
    wireframe.rotation.y = elapsed * 0.12 + mouse.x * 0.3;
    wireframe.rotation.z = elapsed * 0.03;
    innerMesh.rotation.copy(wireframe.rotation);

    /* Fade hero geometry based on scroll */
    const heroFade = Math.max(0, 1 - scrollProgress * 5);
    lineMat.opacity = 0.35 * heroFade;
    innerMat.opacity = 0.04 * heroFade;

    /* Torus knot — constant slow rotation */
    torusWire.rotation.x = elapsed * 0.1;
    torusWire.rotation.y = elapsed * 0.15;

    /* Octahedron — slow rotation */
    octaWire.rotation.x = elapsed * 0.07;
    octaWire.rotation.y = elapsed * 0.09;
    octaWire.rotation.z = elapsed * 0.05;

    /* Scroll-linked camera Y */
    camera.position.y = -scrollProgress * 30;

    /* Subtle mouse parallax on camera */
    camera.position.x = mouse.x * 0.3;

    camera.lookAt(
      camera.position.x * 0.2,
      camera.position.y,
      0
    );

    /* Particle drift */
    const posAttr = particleGeo.attributes.position;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      posAttr.array[i * 3 + 1] += Math.sin(elapsed + i) * 0.0003;
    }
    posAttr.needsUpdate = true;

    renderer.render(scene, camera);
  }

  animate();

  /* ── Resize handler ── */
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}
