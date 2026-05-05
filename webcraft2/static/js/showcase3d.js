/* ============================================================
   showcase3d.js — Three.js Showcase Canvas Animation
   Torus knot + orbital rings + floating spheres
   ============================================================ */

(function initShowcase3D() {
  const canvas = document.getElementById('showcase-canvas');
  if (!canvas) return;

  // Wait for canvas to have actual dimensions
  function waitForSize(cb) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      cb(rect.width, rect.height);
    } else {
      setTimeout(() => waitForSize(cb), 50);
    }
  }

  waitForSize(function(w, h) {
    // ── Renderer ────────────────────────────────────────────
    const renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 0);

    // ── Scene & Camera ─────────────────────────────────────
    const scene  = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 100);
    camera.position.set(0, 0, 7);

    // ── Central Torus Knot ─────────────────────────────────
    const torusKnot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(1.6, 0.45, 180, 20),
      new THREE.MeshBasicMaterial({
        color: 0x00f5c4, wireframe: true,
        transparent: true, opacity: 0.45,
      })
    );
    scene.add(torusKnot);

    // ── Orbital Rings ──────────────────────────────────────
    const ringDefs = [
      { radius: 2.4, color: 0x7c3aed, rotX: 0.20, rotY: 0.00, speed: 0.004 },
      { radius: 3.0, color: 0x00f5c4, rotX: 0.35, rotY: 0.20, speed: 0.003 },
      { radius: 3.6, color: 0xf59e0b, rotX: 0.50, rotY: 0.35, speed: 0.002 },
    ];
    const rings = ringDefs.map(d => {
      const mesh = new THREE.Mesh(
        new THREE.TorusGeometry(d.radius, 0.025, 8, 100),
        new THREE.MeshBasicMaterial({ color: d.color, transparent: true, opacity: 0.35 })
      );
      mesh.rotation.x = Math.PI * d.rotX;
      mesh.rotation.y = Math.PI * d.rotY;
      mesh.userData.speed = d.speed;
      scene.add(mesh);
      return mesh;
    });

    // ── Orbiting Dots ──────────────────────────────────────
    const orbitGroup = new THREE.Group();
    scene.add(orbitGroup);
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 8, 8),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x00f5c4 : 0x7c3aed })
      );
      dot.position.set(Math.cos(angle) * 3.0, Math.sin(angle) * 3.0, 0);
      orbitGroup.add(dot);
    }

    // ── Small Floating Icosahedrons ────────────────────────
    const floaters = [];
    const floaterDefs = [
      { pos: [ 3.5,  1.5, -1], color: 0x00f5c4 },
      { pos: [-3.0, -1.5,  0], color: 0x7c3aed },
      { pos: [ 0.5,  3.0, -2], color: 0xf59e0b },
    ];
    floaterDefs.forEach(d => {
      const mesh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.3, 0),
        new THREE.MeshBasicMaterial({ color: d.color, wireframe: true, transparent: true, opacity: 0.5 })
      );
      mesh.position.set(...d.pos);
      mesh.userData.baseY       = d.pos[1];
      mesh.userData.floatOffset = Math.random() * Math.PI * 2;
      scene.add(mesh);
      floaters.push(mesh);
    });

    // ── Animation Loop ─────────────────────────────────────
    let t = 0;
    function animate() {
      requestAnimationFrame(animate);
      t += 0.012;

      torusKnot.rotation.x += 0.005;
      torusKnot.rotation.y += 0.008;

      rings.forEach(r => {
        r.rotation.z += r.userData.speed;
        r.rotation.x += r.userData.speed * 0.4;
      });

      orbitGroup.rotation.z += 0.007;
      orbitGroup.rotation.y += 0.002;

      floaters.forEach(f => {
        f.rotation.x += 0.01;
        f.rotation.y += 0.008;
        f.position.y = f.userData.baseY + Math.sin(t + f.userData.floatOffset) * 0.3;
      });

      renderer.render(scene, camera);
    }
    animate();

    // ── Resize ─────────────────────────────────────────────
    const resizeObserver = new ResizeObserver(() => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        renderer.setSize(rect.width, rect.height);
        camera.aspect = rect.width / rect.height;
        camera.updateProjectionMatrix();
      }
    });
    resizeObserver.observe(canvas);
  });

})();
