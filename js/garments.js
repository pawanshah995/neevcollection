/* ============================================================
   NEEV COLLECTION — 3D garment modeller
   Builds proper ghost-mannequin garments (real shoulders, armholes,
   set-in sleeves, shaped necklines, finished edges, skirt folds)
   wrapped in the real fabric cut from each Instagram post.
   ============================================================ */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const PX = 220;                 // source pixels (855-px post scale) per model unit
const FLOOR = -3.1;             // feet level, neck = 0
const TAU = Math.PI * 2;
const loader = new THREE.TextureLoader();
const imgCache = new Map();
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

function loadImage(file) {
  if (!imgCache.has(file)) imgCache.set(file, loader.loadAsync(`assets/fabrics/${file}.jpg`));
  return imgCache.get(file);
}
function tiled(base, ru = 1, rv = 1) {
  const t = base.clone();
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
  t.repeat.set(ru, rv);
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}
/* image with a transparent, feathered frame → for decals/borders on overlay meshes */
function framed(img, { feather = .18, topOnly = false } = {}) {
  const im = img.image, pad = 6;
  const c = document.createElement("canvas");
  c.width = im.width + pad * 2; c.height = im.height + pad * 2;
  const x = c.getContext("2d");
  x.drawImage(im, pad, pad);
  x.globalCompositeOperation = "destination-in";
  if (topOnly) {
    const g = x.createLinearGradient(0, pad, 0, pad + im.height * feather);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,1)");
    x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
    x.clearRect(0, 0, c.width, pad); x.clearRect(0, c.height - pad, c.width, pad);
  } else {
    const g = x.createRadialGradient(c.width / 2, c.height / 2, Math.min(c.width, c.height) * (.5 - feather), c.width / 2, c.height / 2, Math.max(c.width, c.height) * .56);
    g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return { tex: t, pad: pad / c.width, padV: pad / c.height };
}
function fabricMats(map) {
  const outer = new THREE.MeshPhysicalMaterial({ map, side: THREE.FrontSide, roughness: .78, sheen: .7, sheenRoughness: .55, sheenColor: new THREE.Color("#ffffff") });
  const inner = new THREE.MeshStandardMaterial({ map, side: THREE.BackSide, roughness: .9, color: new THREE.Color("#8d8d8d") });
  return [outer, inner];
}
function addBoth(group, geo, map) {
  const [o, i] = fabricMats(map);
  const a = new THREE.Mesh(geo, o), b = new THREE.Mesh(geo, i);
  a.castShadow = b.castShadow = true;
  group.add(a, b);
  return a;
}

/* ---------- monotone cubic interpolation over keyframes [y, a, b] (y descending) ---------- */
function interp(keys, idx) {
  const xs = keys.map(k => -k[0]), ys = keys.map(k => k[idx]), n = xs.length;
  const d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  return (yy) => {
    const x = -yy;
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1] + m[n - 1] * (x - xs[n - 1]);
    let i = 0; while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

/* ---------- garment specs ---------- */
const TORSO = [[0, .13, .1], [-.12, .32, .17], [-.3, .365, .225], [-.48, .372, .245], [-.65, .345, .228], [-.85, .325, .214]];
function silhouette(d) {
  let rest, hem, flare = 0, folds = 0;
  switch (d.type) {
    case "anarkali": rest = [[-1.0, .45, .37], [-1.4, .67, .57], [-1.9, .87, .78], [-2.5, 1.02, .94]]; hem = -2.5; flare = .075; folds = 17; break;
    case "dress": rest = [[-1.0, .43, .33], [-1.45, .6, .5], [-2.1, .74, .64]]; hem = -2.1; flare = .06; folds = 11; break;
    case "tiered": rest = [[-1.0, .42, .32], [-1.45, .57, .46], [-2.15, .76, .66]]; hem = -2.15; flare = .05; folds = 13; break;
    case "top":
      if (d.short) { rest = [[-.98, .352, .24]]; hem = -.98; }
      else { rest = [[-1.05, .36, .245], [-1.32, .41, .28]]; hem = -1.32; flare = .012; folds = 7; }
      break;
    default: { const L = d.long ? -1.98 : -1.8; rest = [[-1.05, .352, .238], [-1.3, .39, .262], [-1.55, .42, .28], [L, .465, .305]]; hem = L; flare = .015; folds = 7; }
  }
  const keys = [...TORSO, ...rest];
  const A = interp(keys, 1), B = interp(keys, 2);
  const sleeveless = !d.sleeve || d.sleeve === "none";
  return {
    A, B, hem, flare, folds,
    nw: d.neck === "square" ? .15 : .125,
    df: { v: .32, square: .22 }[d.neck] ?? .14,
    sw: d.strap ? .21 : sleeveless ? .29 : .36,
    ys: d.strap ? -.03 : sleeveless ? -.07 : -.11,
    yA: d.strap ? -.36 : sleeveless ? -.5 : -.44,
    wN: d.strap ? .5 : sleeveless ? .4 : .34,
    wS: d.strap ? .6 : sleeveless ? .58 : .62,
    hanky: d.short ? .2 : 0,
    tier: d.type === "tiered" ? -1.45 : null,
    neck: d.neck || "round"
  };
}

/* superellipse cross-section with bust shaping and skirt folds */
function cs(S, theta, y, foldSeed = 1) {
  const n = y > -.85 ? 2.35 : lerp(2.35, 2.02, smooth(-.85, -1.3, y));
  const s = Math.sin(theta), c = Math.cos(theta);
  const a = S.A(y), b = S.B(y);
  const bust = c > 0 ? 1 + .07 * smooth(-.25, -.45, y) * (1 - smooth(-.6, -.8, y)) : .95;
  let x = a * Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
  let z = b * bust * Math.sign(c) * Math.pow(Math.abs(c), 2 / n);
  if (S.flare && y < -.9) {
    const k = Math.pow(smooth(-.9, S.hem, y), 1.4);
    const f = .62 * Math.sin(S.folds * theta + foldSeed) + .38 * Math.sin((S.folds * 2 + 3) * theta + foldSeed * 2.3);
    let m = 1 + S.flare * k * f;
    if (S.tier && y < S.tier) m += .035 * Math.sin(29 * theta + 1.3) * smooth(S.tier, S.tier - .25, y) + .018 * smooth(S.tier + .02, S.tier - .04, y);
    x *= m; z *= m;
  }
  return new THREE.Vector3(x, y, z);
}

/* top edge of every column: neckline → shoulder seam → armhole */
function topEdge(r, w, front, side) {
  if (w <= r.wN) {
    const t = w / r.wN, X = r.nw * t;
    let y;
    if (front) {
      if (r.neck === "v") y = -r.df * Math.pow(1 - t, 1.15);
      else if (r.neck === "square") y = t < .82 ? -r.df : -r.df * (1 - smooth(.82, 1, t));
      else y = -r.df * Math.sqrt(Math.max(0, 1 - t * t));
    } else y = -.05 * Math.sqrt(Math.max(0, 1 - t * t));
    const zr = front ? r.B(y) * (y < -.05 ? 1.02 : 1) : .09;
    const z = (front ? 1 : -1) * zr * Math.pow(Math.max(0, 1 - Math.pow(t, 2.2)), .55);
    return { p: new THREE.Vector3(side * X, y, z), X, zone: "neck" };
  }
  if (w <= r.wS) {
    const t = (w - r.wN) / (r.wS - r.wN), X = lerp(r.nw, r.sw, t);
    const y = r.ys * Math.pow(t, 1.15);
    return { p: new THREE.Vector3(side * X, y, (front ? 1 : -1) * .004), X, zone: "shoulder" };
  }
  const phi = (w - r.wS) / (1 - r.wS);
  const aA = r.A(r.yA);
  const X = lerp(r.sw, aA, Math.sin(phi * Math.PI / 2));
  const y = r.ys + (r.yA - r.ys) * Math.pow(Math.sin(phi * Math.PI / 2), 1.6);
  const z = (front ? 1 : -1) * (front ? .135 : .15) * Math.pow(Math.sin(phi * Math.PI), .85);
  return { p: new THREE.Vector3(side * X, y, z), X, zone: "arm", phi };
}

function bezier(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return p0.clone().multiplyScalar(u * u * u).add(p1.clone().multiplyScalar(3 * u * u * t)).add(p2.clone().multiplyScalar(3 * u * t * t)).add(p3.clone().multiplyScalar(t * t * t));
}
function perimeter(a, b) { return Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b))); }
/* fabric cut in panels (kalis): prints stay upright and spread toward the hem instead of swirling */
function goreU(S, q, y, perC) {
  const g = q / TAU + .5;
  const G = Math.max(8, S.folds || 8);
  const gi = Math.floor(g * G), local = g * G - gi - .5;
  const wy = perimeter(S.A(y), S.B(y)) / G, w0 = perC / G;
  return gi * w0 + w0 / 2 + local * Math.max(w0, wy * (y < -.85 ? .62 : 1));
}

/* ---------- body shell ---------- */
function bodyShell(d, S, quality = 1) {
  const N = Math.round(192 * quality / 4) * 4, RB = Math.max(8, Math.round(16 * quality)), RR = Math.round(110 * quality);
  const cols = [];
  const aC = S.A(-.48), n = 2.35;
  for (let i = 0; i <= N; i++) {
    const q = (i / N) * TAU - Math.PI;              // -π (back) … 0 (front) … π (back)
    const sn = Math.sin(q);
    const side = Math.abs(sn) < 1e-9 ? 0 : Math.sign(sn);
    const front = Math.cos(q) >= 0;
    const w = Math.min(1, front ? Math.abs(q) / (Math.PI / 2) : (Math.PI - Math.abs(q)) / (Math.PI / 2));
    const te = topEdge(S, w, front, side || 1);
    if (!side) te.p.x = 0;
    let th;
    if (te.zone !== "arm") th = Math.asin(Math.min(1, Math.pow(Math.min(1, te.X / aC), n / 2)));
    else { const th0 = Math.asin(Math.min(1, Math.pow(S.sw / aC, n / 2))); th = lerp(th0, Math.PI / 2, te.phi); }
    if (!front) th = Math.PI - th;
    th *= side || 1;
    if (!side) th = front ? 0 : Math.PI;
    const hemY = S.hem - S.hanky * Math.pow(Math.max(0, Math.cos(th)), 2) - (S.flare ? .02 * Math.sin(S.folds * th + 2) : 0);
    cols.push({ i, q, th, w, front, side, te, hemY });
  }
  const pos = [], uv = [], ROWS = RB + RR;
  const perC = perimeter(S.A(-.48), S.B(-.48));
  for (const c of cols) {
    const T = c.te.p;
    const yB = Math.min(T.y - .14, -.5);
    const P3 = cs(S, c.th, yB), P2 = cs(S, c.th, yB + .1);
    const P1 = new THREE.Vector3(T.x, T.y, lerp(T.z, P3.z, .72));
    for (let j = 0; j < RB; j++) {
      const p = bezier(T, P1, P2, P3, j / RB);
      pos.push(p.x, p.y, p.z);
      uv.push((c.q / TAU + .5) * perC * PX / d.body.pw, (.2 - p.y) * PX / d.body.ph);
    }
    for (let j = 0; j <= RR; j++) {
      const y = lerp(yB, c.hemY, j / RR);
      const p = cs(S, c.th, y);
      pos.push(p.x, p.y, p.z);
      uv.push(goreU(S, c.q, y, perC) * PX / d.body.pw, (.2 - y) * PX / d.body.ph);
    }
  }
  const per = ROWS + 1, idx = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < ROWS; j++) {
    const a = i * per + j, b = (i + 1) * per + j;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const hem = cols.slice(0, N).map((c, i) => new THREE.Vector3().fromArray(pos, (i * per + ROWS) * 3));
  const neck = cols.slice(0, N).filter(c => c.te.zone === "neck").map(c => c.te.p);
  const arm = (sd) => cols.slice(0, N).filter(c => c.te.zone === "arm" && c.side === sd).sort((a, b) => sd > 0 ? a.q - b.q : b.q - a.q).map(c => c.te.p);
  return { geo, cols, hem, neck, armR: arm(1), armL: arm(-1), per };
}

/* overlay mesh re-using the shell geometry with projected UVs (decals / borders) */
function overlay(group, shell, tex, uvFn, offset = 1) {
  const g = shell.geo.clone();
  const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const [a, b] = uvFn(v, i); uv[i * 2] = a; uv[i * 2 + 1] = b; }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ map: tex, transparent: true, depthWrite: false, roughness: .7, sheen: .5, sheenColor: new THREE.Color("#fff"), polygonOffset: true, polygonOffsetFactor: -offset, polygonOffsetUnits: -offset * 4 }));
  m.renderOrder = 2;
  group.add(m);
}

function piping(group, pts, map, r = .009, closed = true) {
  if (pts.length < 3) return;
  const curve = new THREE.CatmullRomCurve3(pts, closed, "centripetal");
  const geo = new THREE.TubeGeometry(curve, Math.max(40, pts.length * 2), r, 8, closed);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map, roughness: .85, color: new THREE.Color("#d9d9d9") }));
  m.castShadow = true;
  group.add(m);
}

/* ---------- set-in sleeve from the armhole ring ---------- */
function sleeve(group, d, S, ring, side, map) {
  const spec = { short: [.34, .15], "3/4": [.8, .1], bell: [.84, .19], full: [1.0, .085] }[d.sleeve];
  if (!spec || ring.length < 4) return;
  const [len, rc] = spec;
  const K = ring.length, R = 40;
  const O = ring.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / K);
  const al = .2;
  const dir = new THREE.Vector3(side * Math.sin(al), -Math.cos(al), .05).normalize();
  const e1 = new THREE.Vector3(side * Math.cos(al), Math.sin(al), 0), e2 = new THREE.Vector3(0, 0, 1);
  const Cc = O.clone().add(dir.clone().multiplyScalar(len)).add(new THREE.Vector3(side * .06, 0, 0));
  const pos = [], uv = [], cuff = [];
  const ringPer = ring.reduce((s, p, i) => s + p.distanceTo(ring[(i + 1) % K]), 0);
  for (let k = 0; k <= K; k++) {
    const P = ring[k % K];
    const psi = Math.atan2(P.z - O.z, P.y - O.y);
    const Cp = Cc.clone().add(e1.clone().multiplyScalar(Math.cos(psi) * rc)).add(e2.clone().multiplyScalar(Math.sin(psi) * rc * 1.05));
    const P1 = P.clone().add(new THREE.Vector3(side * .11, -.01, 0));
    const P2 = Cp.clone().sub(dir.clone().multiplyScalar(len * .42));
    for (let j = 0; j <= R; j++) {
      const t = j / R;
      const p = bezier(P, P1, P2, Cp, t);
      const radial = p.clone().sub(O.clone().lerp(Cc, t)).normalize();
      p.add(radial.multiplyScalar(.012 * Math.sin(Math.PI * t) + (d.sleeve === "bell" ? 0 : .004 * Math.sin(t * 38 + k * .3) * smooth(.6, 1, t))));
      pos.push(p.x, p.y, p.z);
      uv.push(k / K * ringPer * PX / d.body.pw, t * len * PX / d.body.ph);
      if (j === R && k < K) cuff.push(p.clone());
    }
  }
  const idx = [];
  for (let k = 0; k < K; k++) for (let j = 0; j < R; j++) {
    const a = k * (R + 1) + j, b = (k + 1) * (R + 1) + j;
    if (side > 0) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  const mat = new THREE.MeshPhysicalMaterial({ map, side: THREE.DoubleSide, roughness: .78, sheen: .7, sheenRoughness: .55, sheenColor: new THREE.Color("#fff") });
  const m = new THREE.Mesh(geo, mat); m.castShadow = true;
  group.add(m);
  piping(group, cuff, map, .008);
}

/* ---------- trousers / palazzo ---------- */
function trousers(group, d, tx) {
  const p = d.pants; if (!p) return;
  const wide = p.style === "palazzo";
  const top = d.short ? -.86 : -1.15;
  const src = p.same ? d.body : p, base = p.color ? null : (p.same ? tx.body : tx.pants);
  const N = 56, R = 70;
  const mk = (geo, rep) => base
    ? new THREE.MeshPhysicalMaterial({ map: tiled(base, rep, 1), side: THREE.DoubleSide, roughness: .85, sheen: .25, sheenColor: new THREE.Color("#fff") })
    : new THREE.MeshPhysicalMaterial({ color: p.color, side: THREE.DoubleSide, roughness: .85, sheen: .6, sheenColor: new THREE.Color("#fff") });
  [-1, 1].forEach(side => {
    const pos = [], uv = [], ankle = [];
    for (let i = 0; i <= N; i++) {
      const th = i / N * TAU;
      for (let j = 0; j <= R; j++) {
        const t = j / R, y = lerp(top, FLOOR + .05, t);
        let r = wide ? lerp(.205, .37, Math.pow(t, .9)) : lerp(.19, .128, Math.pow(t, .8));
        if (wide) r *= 1 + .16 * Math.pow(t, 1.3) * (.6 * Math.sin(8 * th + side) + .4 * Math.sin(13 * th + 2));
        else r *= 1 + .05 * smooth(.8, 1, t) * Math.sin(t * 60 + th * 3);
        const cx = side * lerp(.155, wide ? .2 : .17, t);
        const x = cx + Math.sin(th) * r, z = Math.cos(th) * r * .95;
        pos.push(x, y, z);
        uv.push(i / N * TAU * r * PX / (src.pw || 120), (top - y) * PX / (src.ph || 160));
        if (j === R && i < N) ankle.push(new THREE.Vector3(x, y, z));
      }
    }
    const idx = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) { const a = i * (R + 1) + j, b = (i + 1) * (R + 1) + j; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mk(geo, 1)); m.castShadow = true;
    group.add(m);
  });
  const seat = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(.3, top - .4), new THREE.Vector2(.34, top - .12), new THREE.Vector2(.345, top + .04)], 64), mk(null, 2));
  seat.scale.z = .72; group.add(seat);
}

/* ---------- dupatta gathered on the left shoulder ---------- */
function dupatta(group, d, S, tx) {
  const src = d.dupatta.same ? d.body : d.dupatta, base = d.dupatta.same ? tx.body : tx.dupatta;
  const Lf = S.hem < -2 ? 2.45 : 2.2, Lb = 1.9, M = 200, W = 14;
  const Q = new THREE.Vector3(-.25, -.07, 0);
  const bodyZ = (x, y) => {
    const a = S.A(y), b = S.B(y), r = Math.min(.98, Math.abs(x) / (a * (1 + S.flare)));
    return b * (1 + S.flare * .6) * Math.sqrt(1 - r * r);
  };
  const pos = [], uv = [], ends = [[], []];
  for (let i = 0; i <= M; i++) {
    const sg = lerp(-Lf, Lb, i / M);          // <0 front, >0 back
    const s = Math.abs(sg), dirZ = sg < 0 ? 1 : -1;
    const y = Q.y - s + .035 * Math.exp(-sg * sg * 60);
    const gather = lerp(.11, sg < 0 ? .5 : .46, smooth(0, .9, s));
    const xc = Q.x - .07 * smooth(0, 1.2, s) + (sg < 0 ? -.02 : .02) * Math.sin(s * 2);
    for (let j = 0; j <= W; j++) {
      const p = j / W * 2 - 1;
      const x = xc + p * gather / 2;
      const clear = Math.max(sg < 0 ? .3 : .28, bodyZ(x, y) + .035);
      let z = dirZ * clear * smooth(0, .3, s);
      z += dirZ * .03 * Math.sin(p * 8.5 + s * 1.7) * smooth(0, .5, s);
      pos.push(x, y, z);
      uv.push((p + 1) / 2 * .55 * PX / src.pw, (sg + Lf) * PX / src.ph);
      if (i === 0) ends[0].push(new THREE.Vector3(x, y, z));
      if (i === M) ends[1].push(new THREE.Vector3(x, y, z));
    }
  }
  const idx = [];
  for (let i = 0; i < M; i++) for (let j = 0; j < W; j++) { const a = i * (W + 1) + j, b = (i + 1) * (W + 1) + j; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  const map = tiled(base, 1, 1);
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map, side: THREE.DoubleSide, roughness: .72, sheen: .8, sheenRoughness: .5, sheenColor: new THREE.Color("#fff") }));
  m.castShadow = true;
  group.add(m);
  ends.forEach(e => piping(group, e, map, .007, false));
}

/* ---------- public: build a full garment ---------- */
export async function buildGarment(d, opts = {}) {
  const q = opts.quality ?? 1;
  const tx = {};
  const jobs = [["body", d.body.file]];
  if (d.pants?.file) jobs.push(["pants", d.pants.file]);
  if (d.dupatta?.file) jobs.push(["dupatta", d.dupatta.file]);
  if (d.border) jobs.push(["border", d.border.file]);
  if (d.yoke) jobs.push(["yoke", d.yoke.file]);
  if (d.motif) jobs.push(["motif", d.motif.file]);
  await Promise.all(jobs.map(async ([k, f]) => { tx[k] = await loadImage(f); }));

  const S = silhouette(d);
  const g = new THREE.Group();
  const shell = bodyShell(d, S, q);
  const map = tiled(tx.body);
  addBoth(g, shell.geo, map);

  piping(g, shell.neck, map, .008);
  piping(g, shell.hem, map, .009);
  if (S.tier) {
    const ring = shell.cols.slice(0, -1).map(c => cs(S, c.th, S.tier + .005));
    piping(g, ring, map, .011);
  }
  if (!d.sleeve || d.sleeve === "none") { piping(g, shell.armR, map, .008); piping(g, shell.armL, map, .008); }
  else { sleeve(g, d, S, shell.armR, 1, map); sleeve(g, d, S, shell.armL, -1, map); }

  [["yoke", d.yoke], ["motif", d.motif]].forEach(([k, sp]) => {
    if (!sp) return;
    const f = framed(tx[k]);
    overlay(g, shell, f.tex, (v) => v.z <= 0 ? [-5, -5] : [(v.x + sp.w / 2) / sp.w * (1 - 2 * f.pad) + f.pad, (v.y - (sp.y - sp.h / 2)) / sp.h * (1 - 2 * f.padV) + f.padV]);
  });
  if (d.border) {
    const f = framed(tx.border, { topOnly: true, feather: .08 });
    f.tex.wrapS = THREE.MirroredRepeatWrapping;
    overlay(g, shell, f.tex, (v, i) => {
      const c = shell.cols[Math.floor(i / shell.per)];
      const per = perimeter(S.A(v.y), S.B(v.y));
      return [(c.q / TAU + .5) * per * PX / d.border.pw, (v.y - c.hemY) / d.border.h * (1 - 2 * f.padV) + f.padV];
    });
  }
  trousers(g, d, tx);
  if (d.dupatta) dupatta(g, d, S, tx);
  g.userData.S = S;
  return g;
}

/* lighter garment (no trousers/dupatta) for hanging on the rail */
export async function buildHanging(d) {
  const g = await buildGarment({ ...d, pants: null, dupatta: null }, { quality: .5 });
  liten(g);
  return g;
}
/* swap physical (sheen) materials for standard ones and drop inside faces: much cheaper on the GPU */
function liten(g) {
  const drop = [];
  g.traverse(o => {
    if (!o.isMesh) return;
    const m = o.material;
    if (m.side === THREE.BackSide) { drop.push(o); return; }
    if (m.isMeshPhysicalMaterial) {
      o.material = new THREE.MeshStandardMaterial({ map: m.map, side: m.side === THREE.FrontSide ? THREE.DoubleSide : m.side, transparent: m.transparent, depthWrite: m.depthWrite, roughness: .8, color: m.color, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits });
      m.dispose();
    }
    o.castShadow = false;
  });
  drop.forEach(o => o.parent.remove(o));
}

/* ---------- studio ---------- */
function studio(renderer, shadows = true) {
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .62;
  const key = new THREE.DirectionalLight("#fff4ea", 2.0);
  key.position.set(2.5, 5, 6);
  key.castShadow = shadows;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 4, bottom: -4, near: .5, far: 20 });
  key.shadow.radius = 8; key.shadow.bias = -.0004;
  const rim = new THREE.DirectionalLight("#ffe1ec", .9); rim.position.set(-4, 3, -4);
  const fill = new THREE.DirectionalLight("#ffffff", .35); fill.position.set(-3, 1, 5);
  scene.add(key, rim, fill);
  let floor;
  if (shadows) {
    floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: .16 }));
    floor.receiveShadow = true;
  } else {
    // soft contact shadow: a blurred radial gradient, no shadow map needed
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const x = c.getContext("2d"), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(40,20,30,.34)"); gr.addColorStop(.55, "rgba(40,20,30,.12)"); gr.addColorStop(1, "rgba(40,20,30,0)");
    x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    floor = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  }
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  scene.userData.floor = floor;
  return scene;
}
function mkRenderer(canvas, { keep = false, dpr } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: keep });
  r.setPixelRatio(dpr || Math.min(devicePixelRatio || 1, 1.5));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = .98;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  return r;
}
function frame(scene, g, cam, aspect) {
  g.position.set(0, 0, 0);
  const box = new THREE.Box3().setFromObject(g);
  const h = box.max.y - box.min.y, cy = (box.max.y + box.min.y) / 2;
  g.position.y = -cy;
  scene.userData.floor.position.y = box.min.y - cy - .005;
  const fov = cam.fov * Math.PI / 180;
  const dist = (h / 2) / Math.tan(fov / 2) * 1.12 / Math.min(1, aspect * 1.25);
  cam.position.set(0, .05 * h, dist);
  cam.lookAt(0, 0, 0);
}

/* high quality still (used to bake the site images) */
export async function renderStill(d, w = 900, h = 1200) {
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const r = mkRenderer(canvas, { keep: true, dpr: 1 });
  r.setSize(w, h, false);
  const scene = studio(r);
  const cam = new THREE.PerspectiveCamera(24, w / h, .1, 60);
  const g = await buildGarment(d, { quality: 1.25 });
  scene.add(g);
  g.rotation.y = -.42;
  frame(scene, g, cam, w / h);
  r.render(scene, cam);
  const url = canvas.toDataURL("image/webp", .93);
  r.dispose();
  return url;
}

/* interactive turntable */
export function createViewer(canvas) {
  const r = mkRenderer(canvas, { dpr: Math.min(devicePixelRatio || 1, 1.25) });
  r.shadowMap.enabled = false;
  const scene = studio(r, false);
  const cam = new THREE.PerspectiveCamera(24, 1, .1, 60);
  let cur = null, rotY = -.4, vel = 0, drag = false, lx = 0, idle = 0, token = 0, visible = true;
  canvas.addEventListener("pointerdown", e => { drag = true; lx = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", e => { if (!drag) return; const dx = e.clientX - lx; lx = e.clientX; vel = dx * .01; rotY += vel; idle = 0; });
  canvas.addEventListener("pointerup", () => drag = false);
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    if (cur) frame(scene, cur, cam, cam.aspect);
  };
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(canvas);
  const tick = () => {
    requestAnimationFrame(tick);
    if (!visible || !cur) return;
    idle++;
    if (!drag) { vel *= .93; rotY += vel + (idle > 120 ? .0035 : 0); }
    cur.rotation.y = rotY;
    r.render(scene, cam);
  };
  tick();
  return {
    async show(d) {
      const my = ++token;
      const g = await buildGarment(d, { quality: .9 });
      if (my !== token) return;
      if (cur) { scene.remove(cur); cur.traverse(o => o.geometry?.dispose()); }
      cur = g; scene.add(g); resize();
      vel = .04;
    }
  };
}

const vc = document.getElementById("studio-canvas");
if (vc) window.neevViewer = createViewer(vc);
window.neevGarments = { buildGarment, buildHanging, renderStill };
