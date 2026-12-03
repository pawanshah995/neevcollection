/* ============================================================
   NEEV COLLECTION — loading screen
   A silver needle embroiders the "N" monogram in gold thread
   onto a floating panel of maroon silk. The stitching follows
   real page-load progress (window.neevLoadP, set in main.js).
   ============================================================ */
import * as THREE from "three";

const loader = document.querySelector(".loader");
const canvas = loader && loader.querySelector(".ld-canvas");

if (canvas && !loader.classList.contains("done")) {
  try { init(); } catch (e) { /* no WebGL: the text loader still works */ }
}

function init() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
  camera.position.set(0, 0, 9.2);

  /* ---------- light ---------- */
  scene.add(new THREE.HemisphereLight(0xffe7c4, 0x2a0612, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(3, 4, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x4fb3e8, 1.4);
  rim.position.set(-4, -1, -3);
  scene.add(rim);
  const glow = new THREE.PointLight(0xf7c531, 2.2, 2.2, 2);
  scene.add(glow);

  /* ---------- everything hangs off one group so it can sway ---------- */
  const rig = new THREE.Group();
  rig.position.y = 0.45;
  scene.add(rig);

  /* ---------- silk panel: flat in the middle, rippling at the edges ---------- */
  const W = 3.4, H = 3.4;
  const clothGeo = new THREE.PlaneGeometry(W, H, 70, 70);
  const base = clothGeo.attributes.position.array.slice();
  const cloth = new THREE.Mesh(clothGeo, new THREE.MeshPhysicalMaterial({
    color: 0x7b1e3f, roughness: 0.42, sheen: 1, sheenRoughness: 0.35,
    sheenColor: new THREE.Color(0xff9ec2), side: THREE.DoubleSide,
  }));
  rig.add(cloth);

  // gold zari border that follows the rippling edge (rebuilt every frame)
  const edgeGeo = new THREE.BufferGeometry();
  const EDGE_N = 4 * 70;
  edgeGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array((EDGE_N + 1) * 3), 3));
  const edge = new THREE.Line(edgeGeo, new THREE.LineBasicMaterial({ color: 0xf7c531, transparent: true, opacity: 0.9 }));
  rig.add(edge);

  const ripple = (x, y, t) => {
    const r = Math.max(Math.abs(x) / (W / 2), Math.abs(y) / (H / 2)); // 0 centre → 1 edge
    const amp = Math.pow(Math.max(0, r - 0.55) / 0.45, 2) * 0.28;
    return amp * Math.sin(x * 2.1 + t * 1.8) * Math.cos(y * 1.7 - t * 1.3);
  };

  /* ---------- the "N" stitch path ---------- */
  const N = [
    [-0.85, -1.05], [-0.85, 1.05], [0.85, -1.05], [0.85, 1.05],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  // add a small flourish loop off the last stroke, like the logo's swoosh
  const flourish = [];
  for (let i = 1; i <= 18; i++) {
    const a = Math.PI * 0.5 + (i / 18) * Math.PI * 1.6;
    flourish.push(new THREE.Vector2(0.55 + Math.cos(a) * 0.3, 1.05 + Math.sin(a) * 0.3 - 0.3));
  }

  // resample polyline evenly
  const poly = [...N];
  const samples = [];
  const STEP = 0.012;
  for (let s = 0; s < poly.length - 1; s++) {
    const a = poly[s], b = poly[s + 1];
    const len = a.distanceTo(b), n = Math.ceil(len / STEP);
    for (let i = 0; i < n; i++) samples.push(a.clone().lerp(b, i / n));
  }
  samples.push(poly[poly.length - 1].clone());
  const flourishCurve = new THREE.CatmullRomCurve3(
    [poly[poly.length - 1], ...flourish].map(v => new THREE.Vector3(v.x, v.y, 0))
  );
  flourishCurve.getSpacedPoints(60).slice(1).forEach(p => samples.push(new THREE.Vector2(p.x, p.y)));

  // running stitch: thread dips through the silk and back up
  const STITCH = 0.16;
  let dist = 0;
  const pts3 = samples.map((p, i) => {
    if (i) dist += p.distanceTo(samples[i - 1]);
    const ph = (dist / STITCH) * Math.PI * 2;
    return new THREE.Vector3(p.x, p.y, 0.012 + Math.max(-0.05, Math.sin(ph) * 0.06));
  });
  const threadCurve = new THREE.CatmullRomCurve3(pts3);
  const SEG = 900, RAD = 6;
  const threadGeo = new THREE.TubeGeometry(threadCurve, SEG, 0.032, RAD, false);
  const thread = new THREE.Mesh(threadGeo, new THREE.MeshStandardMaterial({
    color: 0xf7c531, metalness: 0.85, roughness: 0.28, emissive: 0x6b4500, emissiveIntensity: 0.6,
  }));
  threadGeo.setDrawRange(0, 0);
  rig.add(thread);
  const TOTAL_IDX = threadGeo.index.count;

  /* ---------- needle + trailing thread ---------- */
  const needle = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0xe8edf3, metalness: 1, roughness: 0.18 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.25, 12), steel);
  shaft.position.y = 0.62;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.22, 12), steel);
  tip.rotation.x = Math.PI; tip.position.y = -0.11;
  const eye = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.012, 8, 16), steel);
  eye.position.y = 1.2; eye.scale.y = 2.2;
  needle.add(shaft, tip, eye);
  rig.add(needle);

  const tailGeo = new THREE.BufferGeometry();
  const TAIL = 24;
  tailGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(TAIL * 3), 3));
  const tail = new THREE.Line(tailGeo, new THREE.LineBasicMaterial({ color: 0xf7c531 }));
  rig.add(tail);

  /* ---------- gold sparks thrown off by the needle ---------- */
  const SPARKS = 140;
  const sparkPos = new Float32Array(SPARKS * 3);
  const sparkVel = new Float32Array(SPARKS * 3);
  const sparkLife = new Float32Array(SPARKS);
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
  const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({
    color: 0xffd76a, size: 0.05, transparent: true, opacity: 0.9,
    blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  rig.add(sparks);
  let sparkI = 0;

  /* ---------- sizing ---------- */
  const resize = () => {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the panel fully on screen on tall phones
    camera.position.z = w / h < 0.8 ? 9.2 / (w / h) * 0.72 : 9.2;
    camera.updateProjectionMatrix();
  };
  resize();
  addEventListener("resize", resize);

  let mx = 0, my = 0;
  const onMove = e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; };
  addEventListener("pointermove", onMove);

  /* ---------- loop ---------- */
  const clock = new THREE.Clock();
  const tmp = new THREE.Vector3(), tan = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  let drawn = 0, exitT = -1, raf = 0;
  const pos = clothGeo.attributes.position;
  const edgeArr = edgeGeo.attributes.position.array;
  const tailArr = tailGeo.attributes.position.array;

  const frame = () => {
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;

    // cloth ripple
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3], y = base[i * 3 + 1];
      pos.array[i * 3 + 2] = ripple(x, y, t);
    }
    pos.needsUpdate = true;
    clothGeo.computeVertexNormals();

    // border follows the ripple
    for (let i = 0; i <= EDGE_N; i++) {
      const f = (i % EDGE_N) / (EDGE_N / 4), side = Math.floor(f), u = f - side;
      const hw = W / 2 - 0.12, hh = H / 2 - 0.12;
      const x = [-hw + u * 2 * hw, hw, hw - u * 2 * hw, -hw][side];
      const y = [-hh, -hh + u * 2 * hh, hh, hh - u * 2 * hh][side];
      edgeArr.set([x, y, ripple(x, y, t) + 0.01], i * 3);
    }
    edgeGeo.attributes.position.needsUpdate = true;

    // progress → how much of the thread is stitched
    const target = Math.min(1, window.neevLoadP ?? 0);
    drawn += (target - drawn) * Math.min(1, dt * 9);
    threadGeo.setDrawRange(0, Math.floor((TOTAL_IDX * drawn) / (RAD * 6)) * RAD * 6);

    // needle rides the head of the thread, bobbing in and out of the silk
    const u = Math.min(0.999, Math.max(0.001, drawn));
    threadCurve.getPointAt(u, tmp);
    threadCurve.getTangentAt(u, tan);
    const bob = Math.sin(t * 14) * 0.12;
    needle.position.set(tmp.x, tmp.y, Math.max(0.02, 0.2 + bob));
    needle.quaternion.setFromUnitVectors(up, new THREE.Vector3(tan.x * 0.6, tan.y * 0.6 + 0.3, 1).normalize());
    needle.visible = drawn < 0.995;
    glow.position.set(tmp.x + rig.position.x, tmp.y + rig.position.y, 0.6);

    // slack thread from the needle's eye
    eye.getWorldPosition(tmp); rig.worldToLocal(tmp);
    for (let i = 0; i < TAIL; i++) {
      const k = i / (TAIL - 1);
      tailArr.set([
        tmp.x + Math.sin(k * 3 + t * 2) * 0.12 * k,
        tmp.y - k * 0.55 - Math.sin(k * Math.PI) * 0.15,
        tmp.z + k * 0.3,
      ], i * 3);
    }
    tailGeo.attributes.position.needsUpdate = true;
    tail.visible = needle.visible;

    // sparks
    if (needle.visible && target > 0) {
      for (let k = 0; k < 2; k++) {
        const j = sparkI++ % SPARKS;
        sparkPos.set([needle.position.x, needle.position.y, 0.05], j * 3);
        sparkVel.set([(Math.random() - 0.5) * 1.2, Math.random() * 0.9 + 0.2, Math.random() * 0.8], j * 3);
        sparkLife[j] = 1;
      }
    }
    for (let j = 0; j < SPARKS; j++) {
      if (sparkLife[j] <= 0) { sparkPos[j * 3 + 2] = -99; continue; }
      sparkLife[j] -= dt * 1.4;
      sparkVel[j * 3 + 1] -= dt * 1.6;
      for (let a = 0; a < 3; a++) sparkPos[j * 3 + a] += sparkVel[j * 3 + a] * dt;
    }
    sparkGeo.attributes.position.needsUpdate = true;

    // gentle sway + follow the pointer
    rig.rotation.y += ((Math.sin(t * 0.6) * 0.22 + mx * 0.5) - rig.rotation.y) * 0.06;
    rig.rotation.x += ((-0.12 + Math.cos(t * 0.5) * 0.06 + my * 0.3) - rig.rotation.x) * 0.06;
    rig.position.y = 0.45 + Math.sin(t * 1.1) * 0.06;

    // finish: the finished piece spins once and flies at the camera
    if (loader.classList.contains("done")) {
      if (exitT < 0) exitT = t;
      const e = Math.min(1, (t - exitT) / 1.1), ee = e * e * (3 - 2 * e);
      rig.rotation.y += ee * Math.PI * 2 * 0.06;
      rig.position.z = ee * 4.5;
      if (e >= 1) return stop();
    }

    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };

  const stop = () => {
    cancelAnimationFrame(raf);
    removeEventListener("resize", resize);
    removeEventListener("pointermove", onMove);
    setTimeout(() => {
      scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
      renderer.dispose();
      canvas.remove();
    }, 600);
  };

  raf = requestAnimationFrame(frame);
}
