/* ============================================================
   NEEV COLLECTION — 3D scenes (Three.js)
   1. Hero: flowing silk dupattas + golden dust
   2. Rail: kurtis on hangers you can drag, filter and pick
   3. Weave: three fabric ribbons braiding together
   4. Mini: a single drifting dupatta on inner pages
   ============================================================ */
import * as THREE from "three";

const D = window.NEEV;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const DPR = Math.min(devicePixelRatio || 1, 1.75);

function fabricTexture(print, base, ink, opts = {}, w = 512, h = 512) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  window.neevPaintFabric(c, print, base, ink, opts);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function makeRenderer(canvas, alpha = true) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: "high-performance" });
  r.setPixelRatio(DPR);
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  return r;
}

/* run a loop only while the canvas is on screen */
function loop(canvas, renderer, camera, tick) {
  let visible = true, raf = 0;
  const clock = new THREE.Clock();
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const frame = () => {
    raf = 0;
    if (!visible) return;
    tick(clock.getElapsedTime(), clock.getDelta());
    renderer.render(tick.scene, camera);
    if (!reduce) raf = requestAnimationFrame(frame);
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) raf = requestAnimationFrame(frame);
  }).observe(canvas);
  new ResizeObserver(resize).observe(canvas);
  resize();
  raf = requestAnimationFrame(frame);
}

/* A cloth strip whose vertices ripple like silk in the wind */
function makeCloth(tex, w, h, segX = 70, segY = 24) {
  const geo = new THREE.PlaneGeometry(w, h, segX, segY);
  const mat = new THREE.MeshPhysicalMaterial({
    map: tex, side: THREE.DoubleSide, roughness: .42, metalness: .05,
    sheen: 1, sheenRoughness: .35, sheenColor: new THREE.Color("#ffe3b0"), clearcoat: .15
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData.base = geo.attributes.position.array.slice();
  mesh.userData.w = w;
  return mesh;
}
function rippleCloth(mesh, t, amp = .5, speed = 1, phase = 0) {
  const pos = mesh.geometry.attributes.position;
  const b = mesh.userData.base, w = mesh.userData.w;
  for (let i = 0; i < pos.count; i++) {
    const x = b[i * 3], y = b[i * 3 + 1];
    const u = (x / w) + .5; // 0..1 along length
    const z = Math.sin(x * .9 + t * 1.6 * speed + phase) * amp * (.3 + u)
      + Math.sin(y * 1.8 + x * .4 + t * 2.1 * speed + phase) * .18 * amp
      + Math.cos(x * .35 - t * .8 * speed) * .35 * amp;
    pos.setXYZ(i, x, y + Math.sin(x * .5 + t * speed + phase) * .25 * amp * u, z);
  }
  pos.needsUpdate = true;
  mesh.geometry.computeVertexNormals();
}

/* ------------------------------------------------------------
   1. HERO
   ------------------------------------------------------------ */
function hero(canvas) {
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog("#2a0f0a", 9, 22);
  const camera = new THREE.PerspectiveCamera(42, 1, .1, 60);
  camera.position.set(0, 0, 10);

  scene.add(new THREE.AmbientLight("#ffd9b8", .55));
  const key = new THREE.DirectionalLight("#fff1d6", 2.4); key.position.set(4, 6, 6); scene.add(key);
  const rim = new THREE.PointLight("#ff4f8b", 40, 30); rim.position.set(-6, -2, 3); scene.add(rim);
  const gold = new THREE.PointLight("#ffc24d", 50, 30); gold.position.set(6, 2, 2); scene.add(gold);

  const cloths = [
    { p: "zari", b: "#8c1238", i: "#e9c467", pos: [-1.2, 1.6, -1], rot: [.15, .2, -.28], s: 1, ph: 0 },
    { p: "bandhani", b: "#d23a6e", i: "#ffe3ef", pos: [2.2, -.2, -2.5], rot: [-.1, -.35, .2], s: .9, ph: 2 },
    { p: "paisley", b: "#0f6b4f", i: "#f3d27a", pos: [-2.5, -1.9, -3.5], rot: [.2, .3, .12], s: .85, ph: 4 },
    { p: "leheriya", b: "#e88a1a", i: "#fff4ee", pos: [3.5, 2.6, -5], rot: [0, -.2, -.35], s: .9, ph: 1 }
  ].map(c => {
    const tex = fabricTexture(c.p, c.b, c.i, { hem: .14 }, 1024, 256);
    const m = makeCloth(tex, 11 * c.s, 2.4 * c.s);
    m.position.set(...c.pos); m.rotation.set(...c.rot);
    m.userData.ph = c.ph;
    scene.add(m);
    return m;
  });

  // golden dust
  const N = innerWidth < 700 ? 500 : 1100;
  const g = new THREE.BufferGeometry();
  const arr = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { arr[i * 3] = (Math.random() - .5) * 22; arr[i * 3 + 1] = (Math.random() - .5) * 14; arr[i * 3 + 2] = (Math.random() - .5) * 12 - 2; }
  g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
  const dot = document.createElement("canvas"); dot.width = dot.height = 64;
  const dc = dot.getContext("2d"); const rg = dc.createRadialGradient(32, 32, 0, 32, 32, 32);
  rg.addColorStop(0, "rgba(255,230,160,1)"); rg.addColorStop(.3, "rgba(255,200,90,.6)"); rg.addColorStop(1, "rgba(255,200,90,0)");
  dc.fillStyle = rg; dc.fillRect(0, 0, 64, 64);
  const dust = new THREE.Points(g, new THREE.PointsMaterial({ size: .09, map: new THREE.CanvasTexture(dot), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  // floating gold beads (like jhumka pearls)
  const beadGeo = new THREE.SphereGeometry(.09, 20, 20);
  const beadMat = new THREE.MeshStandardMaterial({ color: "#f2c45a", metalness: .55, roughness: .25, emissive: "#6b4300", emissiveIntensity: .6 });
  const beads = new THREE.InstancedMesh(beadGeo, beadMat, 60);
  const bd = [];
  const tmp = new THREE.Object3D();
  for (let i = 0; i < 60; i++) bd.push({ x: (Math.random() - .5) * 16, y: (Math.random() - .5) * 9, z: (Math.random() - .5) * 6, s: .5 + Math.random() * 1.4, sp: .2 + Math.random() * .5 });
  scene.add(beads);

  const mouse = { x: 0, y: 0 };
  addEventListener("pointermove", e => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; });

  const tick = (t) => {
    cloths.forEach((c, i) => rippleCloth(c, t, .55, .7 + i * .08, c.userData.ph));
    dust.rotation.y = t * .02; dust.position.y = Math.sin(t * .3) * .2;
    bd.forEach((b, i) => {
      tmp.position.set(b.x + Math.sin(t * b.sp + i) * .3, b.y + Math.sin(t * b.sp * 1.3 + i) * .4, b.z);
      tmp.scale.setScalar(b.s); tmp.updateMatrix(); beads.setMatrixAt(i, tmp.matrix);
    });
    beads.instanceMatrix.needsUpdate = true;
    camera.position.x += (mouse.x * 1.6 - camera.position.x) * .04;
    camera.position.y += (-mouse.y * 1.0 - camera.position.y) * .04;
    camera.position.z = 10 + Math.min(scrollY / 400, 3);
    camera.lookAt(0, 0, -2);
  };
  tick.scene = scene;
  loop(canvas, renderer, camera, tick);
}

/* ------------------------------------------------------------
   2. RAIL — kurtis on hangers
   ------------------------------------------------------------ */
function kurtiShape() {
  const s = new THREE.Shape();
  s.moveTo(-.2, 0);
  s.quadraticCurveTo(0, -.34, .2, 0);        // neckline
  s.lineTo(.55, -.04);                       // right shoulder
  s.lineTo(.98, -.34);                       // sleeve top
  s.lineTo(.84, -.86);                       // sleeve end
  s.lineTo(.6, -.72);                        // underarm
  s.quadraticCurveTo(.5, -1.2, .56, -1.5);   // waist
  s.quadraticCurveTo(.72, -2.2, .92, -2.75); // flare
  s.quadraticCurveTo(0, -2.86, -.92, -2.75); // hem
  s.quadraticCurveTo(-.72, -2.2, -.56, -1.5);
  s.quadraticCurveTo(-.5, -1.2, -.6, -.72);
  s.lineTo(-.84, -.86);
  s.lineTo(-.98, -.34);
  s.lineTo(-.55, -.04);
  s.lineTo(-.2, 0);
  return s;
}
function kurtiGeometry() {
  const geo = new THREE.ShapeGeometry(kurtiShape(), 18);
  // denser mesh for bending: subdivide by re-triangulating via a grid mask is overkill;
  // instead bend the vertices of the shape triangulation (enough for a soft curve)
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    uv.setXY(i, (x + 1) / 2, (y + 2.9) / 2.95);
    pos.setZ(i, -x * x * .22 + Math.sin(y * 3) * .02);
  }
  geo.computeVertexNormals();
  return geo;
}
function hangerMesh(mat) {
  const g = new THREE.Group();
  const bar = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(-.72, -.06, 0), new THREE.Vector3(-.3, .12, 0), new THREE.Vector3(0, .24, 0),
    new THREE.Vector3(.3, .12, 0), new THREE.Vector3(.72, -.06, 0)
  ]), 32, .028, 8, false);
  g.add(new THREE.Mesh(bar, mat));
  const hook = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, .24, 0), new THREE.Vector3(0, .42, 0), new THREE.Vector3(.05, .55, 0),
    new THREE.Vector3(0, .63, 0), new THREE.Vector3(-.08, .56, 0)
  ]), 20, .018, 8, false);
  g.add(new THREE.Mesh(hook, mat));
  return g;
}

function rail(canvas) {
  const renderer = makeRenderer(canvas);
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 80);
  camera.position.set(0, -.6, 8.2);

  scene.add(new THREE.HemisphereLight("#ffffff", "#f1e6d8", 1.4));
  const key = new THREE.DirectionalLight("#fff6ea", 2.2); key.position.set(3, 5, 6); scene.add(key);
  const fill = new THREE.DirectionalLight("#ffd6e4", .8); fill.position.set(-5, 1, 3); scene.add(fill);

  const items = D.dresses;
  const tl = new THREE.TextureLoader();
  const GAP = 2.15;
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, items.length * GAP + 6, 24),
    new THREE.MeshStandardMaterial({ color: "#c9a14a", metalness: 1, roughness: .25 }));
  rod.rotation.z = Math.PI / 2; rod.position.y = 1.62;
  scene.add(rod);
  // brackets
  [-1, 1].forEach(sd => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.2, 12), rod.material);
    b.position.set(sd * (items.length * GAP + 6) / 2, 2.2, 0); scene.add(b);
  });

  const hangerMat = new THREE.MeshStandardMaterial({ color: "#7a4a2a", roughness: .5, metalness: .1 });
  const goldHook = new THREE.MeshStandardMaterial({ color: "#d4ac55", metalness: 1, roughness: .3 });
  const geo = kurtiGeometry();
  const group = new THREE.Group(); scene.add(group);

  const garments = items.map((it, i) => {
    const tex = tl.load(`assets/fabrics/${it.body.file}.jpg`);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.MirroredRepeatWrapping;
    tex.repeat.set(2 * 220 / it.body.pw, 2.95 * 220 / it.body.ph);
    tex.anisotropy = 8;
    const mat = new THREE.MeshPhysicalMaterial({ map: tex, side: THREE.DoubleSide, roughness: .55, sheen: .8, sheenColor: new THREE.Color("#ffffff"), sheenRoughness: .5 });
    const pivot = new THREE.Group();
    const h = hangerMesh(hangerMat);
    h.children[1].material = goldHook;
    const k = new THREE.Mesh(geo, mat);
    k.position.y = .02;
    pivot.add(h, k);
    // pivot at the hook top so it swings from the rod
    const holder = new THREE.Group();
    pivot.position.y = -.62;
    holder.add(pivot);
    holder.position.set(0, 1.62, 0);
    holder.userData = { item: it, i, x: 0, tx: 0, s: 1, ts: 1, swing: 0, vel: 0, mesh: k };
    k.userData.holder = holder;
    group.add(holder);
    return holder;
  });

  let filter = "All";
  const layout = () => {
    const vis = garments.filter(g => filter === "All" || g.userData.item.cat === filter);
    const start = -(vis.length - 1) * GAP / 2;
    garments.forEach(g => { g.userData.ts = 0; });
    vis.forEach((g, j) => { g.userData.tx = start + j * GAP; g.userData.ts = 1; g.userData.vel += (Math.random() - .5) * .08; });
    target = 0;
    maxPan = Math.max(0, (vis.length - 1) * GAP / 2 - 1.5);
  };
  garments.forEach(g => { g.userData.x = g.userData.tx; });

  // drag to pan
  let pan = 0, target = 0, maxPan = 0, dragging = false, lastX = 0, moved = 0;
  canvas.addEventListener("pointerdown", e => { dragging = true; lastX = e.clientX; moved = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", e => {
    if (dragging) {
      const dx = (e.clientX - lastX) / canvas.clientWidth * 10;
      target = THREE.MathUtils.clamp(target + dx, -maxPan, maxPan);
      moved += Math.abs(e.clientX - lastX); lastX = e.clientX;
      garments.forEach(g => g.userData.vel += dx * .05);
    }
    hoverAt(e);
  });
  canvas.addEventListener("pointerup", e => { dragging = false; if (moved < 6) pick(e); });
  canvas.addEventListener("wheel", e => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); target = THREE.MathUtils.clamp(target - e.deltaX * .01, -maxPan, maxPan); }
  }, { passive: false });

  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  const hit = (e) => {
    const r = canvas.getBoundingClientRect();
    v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v2, camera);
    const h = ray.intersectObjects(garments.map(g => g.userData.mesh), false)[0];
    return h && h.object.userData.holder;
  };
  let hovered = null;
  function hoverAt(e) {
    const h = hit(e);
    if (h !== hovered) { if (h) h.userData.vel += .06; hovered = h; canvas.style.cursor = h ? "pointer" : "grab"; }
  }
  const card = document.getElementById("railCard");
  function pick(e) {
    const h = hit(e);
    if (!h) { card?.classList.remove("show"); return; }
    const it = h.userData.item;
    h.userData.vel += .2;
    if (!card) return;
    card.querySelector(".sw").style.background = `url(assets/fabrics/${it.body.file}.jpg) center/cover`;
    card.querySelector("h4").textContent = it.name;
    card.querySelector("small").textContent = it.cat;
    card.querySelector("[data-rail-add]").onclick = () => window.neevAddToBag({ name: it.name, cat: it.cat, img: (window.neevStills || {})[it.id], color: it.bg });
    card.querySelector("[data-rail-wa]").href = window.neevWA(`Hi Neev Collection! I liked the ${it.name} (${it.cat}) on your website. Is it available in my size?`);
    card.classList.add("show");
  }
  card?.querySelector(".x")?.addEventListener("click", () => card.classList.remove("show"));

  document.querySelectorAll("#railChips .chip").forEach(ch => ch.addEventListener("click", () => {
    document.querySelectorAll("#railChips .chip").forEach(c => c.classList.toggle("active", c === ch));
    filter = ch.dataset.c; layout(); card?.classList.remove("show");
  }));
  layout();
  garments.forEach(g => { g.userData.x = g.userData.tx; });

  const tick = (t) => {
    pan += (target - pan) * .08;
    group.position.x = pan;
    garments.forEach((g, i) => {
      const u = g.userData;
      u.x += (u.tx - u.x) * .08;
      u.s += (u.ts - u.s) * .1;
      g.position.x = u.x;
      g.scale.setScalar(Math.max(.001, u.s));
      g.position.y = 1.62 + (1 - u.s) * 1.2;
      // damped spring swing
      u.vel += -u.swing * .045; u.vel *= .93; u.swing += u.vel;
      g.rotation.z = u.swing * .6 + Math.sin(t * .9 + i) * .015;
      g.rotation.y = Math.sin(t * .6 + i * 1.7) * .12 + u.swing * .8;
    });
    camera.position.x = Math.sin(t * .2) * .15;
    camera.lookAt(0, -.4, 0);
  };
  tick.scene = scene;
  loop(canvas, renderer, camera, tick);
}

/* ------------------------------------------------------------
   3. WEAVE — three ribbons braiding
   ------------------------------------------------------------ */
function weave(canvas) {
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, .1, 50);
  camera.position.set(0, 0, 9);
  scene.add(new THREE.AmbientLight("#ffffff", .9));
  const key = new THREE.DirectionalLight("#fff3e0", 2.2); key.position.set(2, 4, 6); scene.add(key);
  const pink = new THREE.PointLight("#ff6aa0", 20, 20); pink.position.set(-4, -2, 4); scene.add(pink);

  const SEG = 220, LEN = 16, W = .75;
  const mk = (tex) => {
    const geo = new THREE.PlaneGeometry(LEN, W, SEG, 2);
    const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: tex, side: THREE.DoubleSide, roughness: .35, sheen: 1, sheenColor: new THREE.Color("#fff0d0"), clearcoat: .3 }));
    m.userData.base = geo.attributes.position.array.slice();
    scene.add(m);
    return m;
  };
  const r0 = D.rail[0];
  const ribbons = [
    mk(fabricTexture(r0.print, r0.base, r0.ink, { hem: .18 }, 1024, 128)),
    mk(fabricTexture("zari", "#7b1e3f", "#f2c96a", { hem: .18 }, 1024, 128)),
    mk(fabricTexture("bandhani", "#f08c00", "#fff2d9", { hem: .18 }, 1024, 128))
  ];
  ribbons.forEach(r => { r.material.map.wrapS = THREE.RepeatWrapping; r.material.map.repeat.set(3, 1); });

  addEventListener("neev:weave", e => {
    const c = e.detail;
    const old = ribbons[0].material.map;
    ribbons[0].material.map = fabricTexture(c.print, c.base, c.ink, { hem: .18 }, 1024, 128);
    ribbons[0].material.map.wrapS = THREE.RepeatWrapping; ribbons[0].material.map.repeat.set(3, 1);
    ribbons[0].material.needsUpdate = true;
    old.dispose();
    spin = 1.5;
  });

  let spin = 0, mx = 0;
  canvas.addEventListener("pointermove", e => { const r = canvas.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; });

  const tick = (t) => {
    spin *= .96;
    ribbons.forEach((m, k) => {
      const pos = m.geometry.attributes.position, b = m.userData.base;
      const ph = k * (Math.PI * 2 / 3);
      for (let i = 0; i < pos.count; i++) {
        const x = b[i * 3], y = b[i * 3 + 1];
        const a = x * .75 + t * (1.1 + spin) + ph;
        const R = .62 + Math.sin(x * .3 + t) * .08;
        const cy = Math.sin(a) * R, cz = Math.cos(a) * R;
        // twist the ribbon width around its own axis
        const tw = a + Math.PI / 2;
        pos.setXYZ(i, x, cy + Math.cos(tw) * y + Math.sin(x * .25 + t * .5) * .5, cz + Math.sin(tw) * y);
      }
      pos.needsUpdate = true;
      m.geometry.computeVertexNormals();
    });
    scene.rotation.z = -.12 + mx * .2;
    scene.rotation.y = mx * .5;
  };
  tick.scene = scene;
  loop(canvas, renderer, camera, tick);
}

/* ------------------------------------------------------------
   4. MINI — one dupatta drifting (inner page heroes)
   ------------------------------------------------------------ */
function mini(canvas) {
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, .1, 50);
  camera.position.set(0, 0, 8);
  scene.add(new THREE.AmbientLight("#ffffff", 1));
  const key = new THREE.DirectionalLight("#fff1d6", 2); key.position.set(3, 4, 5); scene.add(key);
  const pal = { p: canvas.dataset.print || "zari", b: canvas.dataset.base || "#7b1e3f", i: canvas.dataset.ink || "#f2c96a" };
  const c1 = makeCloth(fabricTexture(pal.p, pal.b, pal.i, { hem: .14 }, 1024, 256), 9, 2.2);
  c1.rotation.set(.3, -.4, -.5); scene.add(c1);
  const c2 = makeCloth(fabricTexture("bandhani", "#d6336c", "#ffe3ef", { hem: .14 }, 1024, 256), 8, 1.8);
  c2.rotation.set(-.2, -.3, -.2); c2.position.set(.5, -1.6, -1.5); scene.add(c2);
  const tick = (t) => { rippleCloth(c1, t, .5, .8, 0); rippleCloth(c2, t, .5, .7, 2); };
  tick.scene = scene;
  loop(canvas, renderer, camera, tick);
}

/* boot */
const boot = () => {
  const ok = (() => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } })();
  if (!ok) { document.documentElement.classList.add("no-webgl"); return; }
  const h = document.getElementById("hero-canvas"); if (h) hero(h);
  const r = document.getElementById("rail-canvas"); if (r) rail(r);
  const w = document.getElementById("weave-canvas"); if (w) weave(w);
  document.querySelectorAll("canvas[data-mini]").forEach(mini);
};
boot();
