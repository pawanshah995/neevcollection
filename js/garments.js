/* ============================================================
   NEEV COLLECTION — 3D garment models
   Real fabric from each Instagram dress, wrapped onto 3D
   kurtis / anarkalis / dresses / co-ords / suits with dupattas,
   shown on an invisible-mannequin dress form. No people.
   ============================================================ */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const PX = 220;              // source pixels per model unit
const ELLIPSE = .74;         // flatten the round lathe into a body-like oval
const loader = new THREE.TextureLoader();
const imgCache = new Map();

function loadImage(file) {
  if (!imgCache.has(file)) imgCache.set(file, loader.loadAsync(`assets/fabrics/${file}.jpg`));
  return imgCache.get(file);
}
function fabricTex(base, ru, rv, mirror = true) {
  const t = base.clone();
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = mirror ? THREE.MirroredRepeatWrapping : THREE.RepeatWrapping;
  t.repeat.set(ru, rv);
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}
function cloth(map, extra = {}) {
  return new THREE.MeshPhysicalMaterial({
    map, side: THREE.DoubleSide, roughness: .82, metalness: 0,
    sheen: .6, sheenRoughness: .6, sheenColor: new THREE.Color("#ffffff"), ...extra
  });
}
function plain(color) {
  return new THREE.MeshPhysicalMaterial({ color, side: THREE.DoubleSide, roughness: .85, sheen: .5, sheenRoughness: .6, sheenColor: new THREE.Color("#ffffff") });
}

/* feathered decal texture (embroidery yokes, motifs) */
function decalTex(img, feather = .22) {
  const im = img.image;
  const c = document.createElement("canvas");
  c.width = im.width; c.height = im.height;
  const x = c.getContext("2d");
  x.drawImage(im, 0, 0);
  x.globalCompositeOperation = "destination-in";
  const g = x.createRadialGradient(c.width / 2, c.height / 2, Math.min(c.width, c.height) * (.5 - feather), c.width / 2, c.height / 2, Math.max(c.width, c.height) * .55);
  g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ---------- silhouettes (radius, y) from neck down ---------- */
function profile(d) {
  const top = [[.15, 0], [.25, -.04], [.34, -.16], [.37, -.4], [.35, -.62], [.32, -.82]];
  switch (d.type) {
    case "anarkali": return [...top, [.42, -1.0], [.62, -1.4], [.86, -1.95], [1.02, -2.55]];
    case "dress":    return [...top, [.44, -1.0], [.62, -1.45], [.76, -2.15]];
    case "tiered":   return [...top, [.42, -.98], [.55, -1.3], [.6, -1.5], [.68, -1.56], [.74, -1.85], [.8, -2.15]];
    case "top":      return d.short ? [...top.slice(0, 5), [.35, -.78], [.38, -1.0]] : [...top, [.37, -1.05], [.42, -1.32]];
    default:         return [...top, [.36, -1.05], [.4, -1.35], [.46, d.long ? -1.95 : -1.75]]; // kurti
  }
}
function smooth(pts, n = 70) {
  const curve = new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y)));
  return curve.getPoints(n).reverse(); // hem first → neck
}
function arcLen(v2s) { let L = 0; for (let i = 1; i < v2s.length; i++) L += v2s[i].distanceTo(v2s[i - 1]); return L; }

function bodyMesh(d, tx) {
  const pts = smooth(profile(d));
  const geo = new THREE.LatheGeometry(pts, 96);
  const pos = geo.attributes.position;
  const hemY = pts[0].y;
  // gathers / godets in flared skirts
  if (["anarkali", "dress", "tiered"].includes(d.type)) {
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      if (y > -.85) continue;
      const depth = Math.min(1, (-.85 - y) / (-.85 - hemY));
      const phi = Math.atan2(x, z);
      const k = 1 + .055 * depth * Math.sin(phi * (d.type === "anarkali" ? 18 : 12));
      pos.setX(i, x * k); pos.setZ(i, z * k);
    }
  }
  // V neck dip for dresses/anarkalis (pull the front neck down)
  geo.computeVertexNormals();
  const circ = 2 * Math.PI * .37 * ((1 + ELLIPSE) / 2);
  const L = arcLen(pts);
  const mat = cloth(fabricTex(tx.body, circ * PX / d.body.pw, L * PX / d.body.ph));
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  return { mesh: m, pts, hemY };
}

function hemBorder(d, tx, pts) {
  const h = d.border.h;
  const hemY = pts[0].y;
  const band = pts.filter(p => p.y <= hemY + h).map(p => new THREE.Vector2(p.x * 1.006, p.y));
  if (band.length < 2) return null;
  const geo = new THREE.LatheGeometry(band, 96);
  const r = band[0].x;
  const circ = 2 * Math.PI * r * ((1 + ELLIPSE) / 2);
  const t = fabricTex(tx.border, circ * PX / d.border.pw, 1, true);
  t.wrapT = THREE.ClampToEdgeWrapping;
  // flip V so the border's outer edge sits at the hem
  t.repeat.y = -1; t.offset.y = 1;
  const m = new THREE.Mesh(geo, cloth(t));
  m.castShadow = true;
  return m;
}

function sleeve(side, d, tx) {
  const len = { short: .38, "3/4": .82, bell: .86, full: 1.08 }[d.sleeve] || 0;
  if (!len) return null;
  const rb = d.sleeve === "bell" ? .2 : d.sleeve === "short" ? .135 : .1;
  const geo = new THREE.CylinderGeometry(.115, rb, len, 32, 8, true);
  geo.translate(0, -len / 2, 0);
  const circ = 2 * Math.PI * .12;
  const m = new THREE.Mesh(geo, cloth(fabricTex(tx.body, circ * PX / d.body.pw, len * PX / d.body.ph)));
  m.position.set(side * .3, -.15, 0);
  m.rotation.z = side * .24;
  m.rotation.x = .06;
  m.castShadow = true;
  return m;
}

function pantsGroup(d, tx) {
  const p = d.pants; if (!p) return null;
  const g = new THREE.Group();
  const wide = p.style === "palazzo";
  const top = d.type === "top" && d.short ? -.9 : -1.2;
  const len = 3.08 + top, rt = wide ? .2 : .175, rb = wide ? .36 : .13;
  let mat;
  if (p.color) mat = plain(p.color);
  else {
    const src = p.same ? d.body : p;
    const base = p.same ? tx.body : tx.pants;
    mat = cloth(fabricTex(base, 2 * Math.PI * rt * PX / src.pw, len * PX / src.ph));
  }
  [-1, 1].forEach(s => {
    const geo = new THREE.CylinderGeometry(rt, rb, len, 32, 10, true);
    geo.translate(0, -len / 2, 0);
    const leg = new THREE.Mesh(geo, mat);
    leg.position.set(s * .15, top, 0);
    leg.rotation.z = s * (wide ? .05 : .025);
    leg.castShadow = true;
    g.add(leg);
  });
  const seat = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(.27, top - .38), new THREE.Vector2(.32, top - .12), new THREE.Vector2(.3, top + .06)], 48), mat);
  seat.castShadow = true;
  g.add(seat);
  return g;
}

function dupattaMesh(d, tx) {
  const src = d.dupatta.same ? d.body : d.dupatta;
  const base = d.dupatta.same ? tx.body : tx.dupatta;
  const W = .58, Lf = 2.35, Lb = 1.9, arc = .5, S = Lf + arc + Lb;
  const geo = new THREE.PlaneGeometry(W, S, 12, 160);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i), s = pos.getY(i) + S / 2; // 0 = front hem … S = back hem
    let x = -.33 + px, y, z;
    if (s < Lf) {
      y = -(Lf - s);
      z = .44 + .06 * Math.sin(s * 2.4 + px * 6);
      x += (Lf - s) * .05;
    } else if (s < Lf + arc) {
      const a = (s - Lf) / arc * Math.PI;
      y = Math.sin(a) * .07;
      z = .44 * Math.cos(a);
    } else {
      y = -(s - Lf - arc);
      z = -.44 - .07 * Math.sin(s * 2 + px * 5);
      x -= (s - Lf - arc) * .07;
    }
    z += .035 * Math.sin(px * 14 + s * 3);
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  const t = fabricTex(base, W * PX / src.pw, S * PX / src.ph);
  const m = new THREE.Mesh(geo, cloth(t, { roughness: .7 }));
  m.castShadow = true;
  return m;
}

function decal(spec, img, radius = .372) {
  const tl = spec.w / radius;
  const geo = new THREE.CylinderGeometry(radius, radius, spec.h, 24, 4, true, -tl / 2, tl);
  const mat = new THREE.MeshStandardMaterial({ map: decalTex(img), transparent: true, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false, side: THREE.FrontSide });
  const m = new THREE.Mesh(geo, mat);
  m.position.y = spec.y;
  return m;
}

function standMesh(hasPants) {
  const g = new THREE.Group();
  const form = new THREE.MeshStandardMaterial({ color: "#efe7da", roughness: .9 });
  const gold = new THREE.MeshStandardMaterial({ color: "#c9a14a", metalness: 1, roughness: .25 });
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.1, .12, .26, 32), form);
  neck.position.y = .1;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(.115, .1, .04, 32), gold);
  cap.position.y = .25;
  g.add(neck, cap);
  if (!hasPants) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 1.4, 16), gold);
    pole.position.y = -2.5;
    g.add(pole);
  }
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.5, .56, .06, 64), gold);
  base.position.y = -3.17;
  base.receiveShadow = true;
  g.add(base);
  return g;
}

/* ---------- public: build a full garment ---------- */
export async function buildGarment(d) {
  const tx = {};
  const jobs = [["body", d.body.file]];
  if (d.pants?.file) jobs.push(["pants", d.pants.file]);
  if (d.dupatta?.file) jobs.push(["dupatta", d.dupatta.file]);
  if (d.border) jobs.push(["border", d.border.file]);
  if (d.yoke) jobs.push(["yoke", d.yoke.file]);
  if (d.motif) jobs.push(["motif", d.motif.file]);
  await Promise.all(jobs.map(async ([k, f]) => { tx[k] = await loadImage(f); }));

  const g = new THREE.Group();
  const outfit = new THREE.Group();
  outfit.scale.z = ELLIPSE;
  const b = bodyMesh(d, tx);
  outfit.add(b.mesh);
  if (d.border) { const hb = hemBorder(d, tx, b.pts); if (hb) outfit.add(hb); }
  [-1, 1].forEach(s => { const sl = sleeve(s, d, tx); if (sl) outfit.add(sl); });
  if (d.yoke) outfit.add(decal(d.yoke, tx.yoke));
  if (d.motif) outfit.add(decal(d.motif, tx.motif, .376));
  const pants = pantsGroup(d, tx);
  if (pants) outfit.add(pants);
  if (d.dupatta) outfit.add(dupattaMesh(d, tx));
  g.add(outfit, standMesh(!!pants));
  g.position.y = 1.45;
  return g;
}

/* ---------- shared studio lighting ---------- */
function studio(renderer) {
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .55;
  const key = new THREE.DirectionalLight("#fff4e6", 2.1);
  key.position.set(3, 6, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -3; key.shadow.camera.right = 3; key.shadow.camera.top = 4; key.shadow.camera.bottom = -4;
  key.shadow.radius = 6; key.shadow.bias = -.0005;
  const rim = new THREE.DirectionalLight("#ffd9e6", 1.1);
  rim.position.set(-4, 3, -4);
  scene.add(key, rim, new THREE.AmbientLight("#ffffff", .25));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: .18 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.75;
  floor.receiveShadow = true;
  scene.add(floor);
  return scene;
}
function mkRenderer(canvas, opts = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!opts.keep });
  r.setPixelRatio(opts.dpr || Math.min(devicePixelRatio || 1, 2));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  return r;
}

/* ---------- high-quality stills for cards & thumbnails ---------- */
export async function renderStills(list, w = 560, h = 760) {
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const r = mkRenderer(canvas, { keep: true, dpr: 1.5 });
  r.setSize(w, h, false);
  const scene = studio(r);
  const cam = new THREE.PerspectiveCamera(26, w / h, .1, 50);
  cam.position.set(0, .15, 8.3);
  cam.lookAt(0, -.15, 0);
  const out = {};
  for (const d of list) {
    const g = await buildGarment(d);
    g.rotation.y = -.42;
    scene.add(g);
    r.render(scene, cam);
    out[d.id] = canvas.toDataURL("image/webp", .92);
    scene.remove(g);
    g.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  }
  r.dispose();
  return out;
}

/* ---------- interactive turntable viewer ---------- */
export function createViewer(canvas) {
  const r = mkRenderer(canvas);
  const scene = studio(r);
  const cam = new THREE.PerspectiveCamera(26, 1, .1, 50);
  cam.position.set(0, .15, 8.3);
  cam.lookAt(0, -.15, 0);
  let cur = null, rotY = -.4, vel = 0, drag = false, lx = 0, idle = 0, token = 0;
  canvas.addEventListener("pointerdown", e => { drag = true; lx = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", e => { if (!drag) return; const dx = e.clientX - lx; lx = e.clientX; vel = dx * .012; rotY += vel; idle = 0; });
  canvas.addEventListener("pointerup", () => drag = false);
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas); resize();
  let visible = true;
  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(canvas);
  let scaleT = 1, scaleV = 1;
  const tick = () => {
    requestAnimationFrame(tick);
    if (!visible) return;
    idle++;
    if (!drag) { vel *= .94; rotY += vel + (idle > 90 ? .004 : 0); }
    scaleV += (scaleT - scaleV) * .12;
    if (cur) { cur.rotation.y = rotY; cur.scale.setScalar(Math.max(.001, scaleV)); }
    r.render(scene, cam);
  };
  tick();
  return {
    async show(d) {
      const my = ++token;
      scaleT = .001;
      const g = await buildGarment(d);
      if (my !== token) return;
      await new Promise(res => setTimeout(res, 160));
      if (cur) { scene.remove(cur); cur.traverse(o => o.geometry?.dispose()); }
      cur = g; scene.add(g); scaleV = .85; scaleT = 1; vel = .05;
    }
  };
}

/* ---------- boot: viewer + stills broadcast ---------- */
const D = window.NEEV;
const vc = document.getElementById("studio-canvas");
if (vc) window.neevViewer = createViewer(vc);
if (document.querySelector("[data-still]") || vc) {
  renderStills(D.dresses).then(st => {
    window.neevStills = st;
    document.querySelectorAll("[data-still]").forEach(img => { if (st[img.dataset.still]) img.src = st[img.dataset.still]; });
    window.dispatchEvent(new CustomEvent("neev:stills", { detail: st }));
  });
}
