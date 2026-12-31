// Home hero: project cards in real 3D that turn toward the cursor.
// Loads only on wide screens with a mouse, WebGL and motion allowed.
// Everyone else keeps the plain linked cards that are already in the HTML.
const hero = document.getElementById('hero');
const canvas = document.getElementById('heroCanvas');
const wide = matchMedia('(min-width: 960px) and (hover: hover) and (pointer: fine)');
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const hasWebGL = () => {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
};
if (wide.matches && !calm.matches && !navigator.connection?.saveData && hasWebGL()) {
  start().catch((err) => console.warn('3D hero unavailable, keeping the flat cards.', err));
}

async function start() {
  const T = await import('../vendor/three.custom.min.js');
  const links = Object.fromEntries([...document.querySelectorAll('#deck a')].map((a) => [a.dataset.card, a]));
  const label = document.getElementById('deckLabel');

  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(32, 1, 0.1, 60);
  camera.position.z = 11;

  scene.add(new T.AmbientLight(0xe6eefa, 2.1));
  const sun = new T.DirectionalLight(0xfff0d6, 1.5);
  sun.position.set(-3, 5, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, far: 24 });
  sun.shadow.radius = 6;
  sun.shadow.bias = -0.0008;
  const deck = new T.Group();
  scene.add(deck, sun, sun.target);

  // Card: rounded slab with real thickness; the front face carries the artwork.
  const W = 2.8, H = 2.1, R = 0.09;
  const shape = new T.Shape();
  shape.moveTo(-W / 2 + R, -H / 2);
  shape.lineTo(W / 2 - R, -H / 2).quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + R);
  shape.lineTo(W / 2, H / 2 - R).quadraticCurveTo(W / 2, H / 2, W / 2 - R, H / 2);
  shape.lineTo(-W / 2 + R, H / 2).quadraticCurveTo(-W / 2, H / 2, -W / 2, H / 2 - R);
  shape.lineTo(-W / 2, -H / 2 + R).quadraticCurveTo(-W / 2, -H / 2, -W / 2 + R, -H / 2);
  const geo = new T.ExtrudeGeometry(shape, { depth: 0.07, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 10 });
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / W + 0.5, pos.getY(i) / H + 0.5);

  const spec = [
    { id: 'paperly', at: [-0.75, -0.75, 1.1], rz: 0.05, side: 0xc5d3e3 },
    { id: 'megathy', at: [0.95, 0.35, 0.35], rz: -0.06, side: 0x2c4468 },
    { id: 'zimdle', at: [-0.7, 1.5, -0.4], rz: 0.09, side: 0xc5d3e3 },
    { id: 'exception', at: [1.35, -1.65, -0.5], rz: 0.07, side: 0x2c4468 },
  ];
  const loader = new T.TextureLoader();
  const cards = await Promise.all(spec.map(async (s, i) => {
    const map = await loader.loadAsync(links[s.id].querySelector('img').currentSrc || links[s.id].querySelector('img').src);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const mesh = new T.Mesh(geo, [
      new T.MeshLambertMaterial({ map }),
      new T.MeshLambertMaterial({ color: s.side }),
    ]);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.position.set(s.at[0], s.at[1] - 5 - i, s.at[2] - 2); // rises into place
    mesh.rotation.set(0.5, -0.6, s.rz);
    deck.add(mesh);
    return { ...s, mesh, lift: 0, phase: i * 1.7, delay: i * 0.12 };
  }));

  const size = () => {
    const w = hero.clientWidth, h = hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // Keep the deck inside the right-hand column at any width.
    const viewH = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
    const viewW = viewH * camera.aspect;
    const col = Math.min(w, 1328) / w;
    deck.position.x = viewW * col * 0.25;
    deck.position.y = -0.1;
    deck.scale.setScalar(Math.min(1, (viewW * col * 0.385) / 5));
  };
  size();
  addEventListener('resize', size);

  const pointer = new T.Vector2(0, 0);
  const ray = new T.Raycaster();
  const ndc = new T.Vector2(9, 9);
  let hovered = null, focused = null, scroll = 0;
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    pointer.copy(ndc);
    // Text and buttons always win over a card behind them.
    if (e.target.closest('a, button')) ndc.set(9, 9);
  });
  hero.addEventListener('pointerleave', () => { pointer.set(0, 0); ndc.set(9, 9); });
  hero.addEventListener('click', (e) => {
    if (!hovered || e.target.closest('a, button') || String(getSelection())) return;
    if (e.metaKey || e.ctrlKey) open(links[hovered.id].href, '_blank', 'noopener');
    else location.href = links[hovered.id].href;
  });
  cards.forEach((c) => {
    links[c.id].addEventListener('focus', () => { focused = c; });
    links[c.id].addEventListener('blur', () => { focused = null; });
  });

  const names = { paperly: 'Paperly', megathy: 'Megathy', zimdle: 'Zimdle', exception: 'Exception Tracker' };
  const v = new T.Vector3();
  let t = 0, last = 0, running = false;
  const damp = T.MathUtils.damp;

  function frame(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    t += dt;
    scroll = damp(scroll, Math.min(scrollY / hero.clientHeight, 1), 8, dt);

    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(deck.children)[0];
    hovered = hit ? cards.find((c) => c.mesh === hit.object) : null;
    const active = hovered || focused;
    hero.classList.toggle('hit', !!hovered);

    deck.rotation.y = damp(deck.rotation.y, -0.24 + pointer.x * 0.34, 4, dt);
    deck.rotation.x = damp(deck.rotation.x, 0.1 - pointer.y * 0.24, 4, dt);
    sun.position.x = damp(sun.position.x, pointer.x * 6, 3, dt);
    sun.position.y = damp(sun.position.y, 4 + pointer.y * 3, 3, dt);
    sun.target.position.copy(deck.position);

    for (const c of cards) {
      if (t < c.delay) continue;
      const on = c === active;
      c.lift = damp(c.lift, on ? 1 : 0, 9, dt);
      const m = c.mesh, float = Math.sin(t * 0.8 + c.phase) * 0.05;
      const spread = 1 + scroll * 0.5;
      m.position.x = damp(m.position.x, c.at[0] * spread, 5, dt);
      m.position.y = damp(m.position.y, c.at[1] * spread + float + scroll * (1.4 + c.at[2]), 5, dt);
      m.position.z = damp(m.position.z, c.at[2] + c.lift * 0.9, 6, dt);
      m.rotation.x = damp(m.rotation.x, on ? -deck.rotation.x : pointer.y * -0.06 * (1 + c.at[2]), 5, dt);
      m.rotation.y = damp(m.rotation.y, on ? -deck.rotation.y : pointer.x * 0.1 * (1 + c.at[2]), 5, dt);
      m.rotation.z = damp(m.rotation.z, on ? 0 : c.rz, 5, dt);
    }
    renderer.render(scene, camera);

    if (active) {
      v.set(-W / 2, H / 2, 0.1).applyMatrix4(active.mesh.matrixWorld).project(camera);
      label.textContent = `Open ${names[active.id]}`;
      label.style.transform = `translate(${((v.x + 1) / 2) * hero.clientWidth}px, ${((1 - v.y) / 2) * hero.clientHeight - 48}px)`;
    }
    label.classList.toggle('show', !!active);
    requestAnimationFrame(frame);
  }
  let seen = true;
  const sync = () => {
    const go = seen && !document.hidden && wide.matches && !calm.matches;
    hero.classList.toggle('is-3d', wide.matches && !calm.matches);
    if (go && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
    if (!go) running = false;
  };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }).observe(hero);
  document.addEventListener('visibilitychange', sync);
  wide.addEventListener('change', sync);
  calm.addEventListener('change', sync);
  canvas.addEventListener('webglcontextlost', () => { running = false; hero.classList.remove('is-3d'); });
  sync();
}
