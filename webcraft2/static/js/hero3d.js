/* ============================================================
   hero3d.js — Three.js Hero Canvas Animation
   Particle field + floating wireframe geometries
   ============================================================ */

(function initHero3D() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  // ── Renderer ──────────────────────────────────────────────
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  // ── Scene & Camera ─────────────────────────────────────────
  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 0, 8);

  // ── Particle Field ─────────────────────────────────────────
  const PARTICLE_COUNT = 2500;
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const colors    = new Float32Array(PARTICLE_COUNT * 3);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const i3 = i * 3;
    positions[i3]     = (Math.random() - 0.5) * 50;
    positions[i3 + 1] = (Math.random() - 0.5) * 50;
    positions[i3 + 2] = (Math.random() - 0.5) * 30 - 5;

    const pick = Math.random();
    if (pick < 0.3) {
      // teal
      colors[i3] = 0.0; colors[i3+1] = 0.96; colors[i3+2] = 0.77;
    } else if (pick < 0.55) {
      // purple
      colors[i3] = 0.49; colors[i3+1] = 0.23; colors[i3+2] = 0.93;
    } else {
      // white dim
      const b = 0.4 + Math.random() * 0.4;
      colors[i3] = b; colors[i3+1] = b; colors[i3+2] = b;
    }
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeo.setAttribute('color',    new THREE.BufferAttribute(colors, 3));

  const particleMat = new THREE.PointsMaterial({
    size: 0.045,
    vertexColors: true,
    transparent: true,
    opacity: 0.75,
    sizeAttenuation: true,
  });
  scene.add(new THREE.Points(particleGeo, particleMat));

  // ── Wireframe Floating Shapes ──────────────────────────────
  const shapeDefs = [
    { geo: new THREE.IcosahedronGeometry(1.3, 1), pos: [ 3.8,  1.2, -2.5], color: 0x00f5c4, opacity: 0.3 },
    { geo: new THREE.OctahedronGeometry(1.0, 0),  pos: [-3.8, -1.0, -1.5], color: 0x7c3aed, opacity: 0.25 },
    { geo: new THREE.TetrahedronGeometry(0.9, 0), pos: [ 1.8, -2.8,  0.0], color: 0xf59e0b, opacity: 0.3 },
    { geo: new THREE.IcosahedronGeometry(0.7, 0), pos: [-2.0,  2.2, -3.0], color: 0x00f5c4, opacity: 0.2 },
    { geo: new THREE.OctahedronGeometry(0.5, 0),  pos: [ 4.5, -0.5, -1.0], color: 0xf59e0b, opacity: 0.2 },
  ];

  const meshes = shapeDefs.map(def => {
    const mat  = new THREE.MeshBasicMaterial({
      color: def.color, wireframe: true,
      transparent: true, opacity: def.opacity,
    });
    const mesh = new THREE.Mesh(def.geo, mat);
    mesh.position.set(...def.pos);
    mesh.userData.rotX        = (Math.random() - 0.5) * 0.006;
    mesh.userData.rotY        = (Math.random() - 0.5) * 0.005;
    mesh.userData.floatOffset = Math.random() * Math.PI * 2;
    mesh.userData.baseY       = def.pos[1];
    scene.add(mesh);
    return mesh;
  });

  // ── Grid Floor ─────────────────────────────────────────────
  const grid = new THREE.GridHelper(60, 35, 0x00f5c4, 0x00f5c4);
  grid.material.opacity    = 0.035;
  grid.material.transparent = true;
  grid.position.y = -5;
  scene.add(grid);

  // ── Mouse Parallax ─────────────────────────────────────────
  let targetX = 0, targetY = 0;
  document.addEventListener('mousemove', e => {
    targetX = (e.clientX / window.innerWidth  - 0.5) * 2;
    targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // ── Animation Loop ─────────────────────────────────────────
  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += 0.012;

    meshes.forEach(m => {
      m.rotation.x += m.userData.rotX;
      m.rotation.y += m.userData.rotY;
      m.position.y  = m.userData.baseY + Math.sin(t + m.userData.floatOffset) * 0.25;
    });

    // Smooth camera parallax
    camera.position.x += (targetX * 1.8 - camera.position.x) * 0.04;
    camera.position.y += (-targetY * 1.2 - camera.position.y) * 0.04;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  }
  animate();

  // ── Resize ─────────────────────────────────────────────────
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

})();
