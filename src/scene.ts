import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const lowPower = window.matchMedia('(max-width: 820px)').matches;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function makeRenderer(canvas: HTMLCanvasElement, shadows: boolean) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(window.devicePixelRatio, lowPower ? 1.5 : 2));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  if (shadows) {
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
  }
  return r;
}

const mat = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.65, metalness: 0, ...extra });

function rbox(w: number, h: number, d: number, color: string, radius = 0.04) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, radius), mat(color));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/* ---------- animated code screen ---------- */
function codeScreen(seed: number) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d')!;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const palette = ['#7ee2a8', '#f6c46b', '#8ab4ff', '#f08fb0', '#cfd6e4'];
  let rnd = seed;
  const rand = () => ((rnd = (rnd * 9301 + 49297) % 233280) / 233280);
  const lines = Array.from({ length: 40 }, () => ({
    indent: Math.floor(rand() * 4),
    parts: Array.from({ length: 1 + Math.floor(rand() * 4) }, () => ({
      w: 20 + rand() * 90,
      c: palette[Math.floor(rand() * palette.length)],
    })),
  }));
  let offset = 0;
  const draw = () => {
    ctx.fillStyle = '#1b2230';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#242d3d';
    ctx.fillRect(0, 0, 60, c.height);
    for (let i = 0; i < 14; i++) {
      const line = lines[(i + offset) % lines.length];
      let x = 80 + line.indent * 26;
      const y = 22 + i * 21;
      ctx.fillStyle = '#4b566b';
      ctx.fillRect(22, y, 18, 8);
      for (const p of line.parts) {
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.roundRect(x, y, p.w, 8, 4);
        ctx.fill();
        x += p.w + 10;
      }
    }
    tex.needsUpdate = true;
  };
  draw();
  return {
    tex,
    tick() {
      offset++;
      draw();
    },
  };
}

/* ---------- hero desk scene ---------- */
export function initHero(canvas: HTMLCanvasElement) {
  const renderer = makeRenderer(canvas, !lowPower);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

  const hemi = new THREE.HemisphereLight('#fff8ee', '#d9c9b4', 1.6);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffffff', 2.4);
  sun.position.set(4, 8, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = sun.shadow.camera.bottom = -5;
  sun.shadow.camera.right = sun.shadow.camera.top = 5;
  sun.shadow.radius = 6;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const room = new THREE.Group();
  scene.add(room);

  // floor catcher (shadow only)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.12 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  room.add(floor);

  // rug: concentric rounded slabs
  ['#e0a33c', '#efc25f', '#f6dc8f', '#efc25f'].forEach((c, i) => {
    const s = 4.4 - i * 0.75;
    const slab = rbox(s, 0.04, s * 0.72, c, 0.02);
    slab.position.y = 0.02 + i * 0.012;
    slab.receiveShadow = true;
    slab.castShadow = false;
    room.add(slab);
  });

  // desk
  const desk = new THREE.Group();
  const top = rbox(2.6, 0.1, 1.1, '#f3f1ec', 0.04);
  top.position.y = 1.05;
  desk.add(top);
  for (const [x, z] of [[-1.15, -0.42], [1.15, -0.42], [-1.15, 0.42], [1.15, 0.42]]) {
    const leg = rbox(0.08, 1.0, 0.08, '#d6b98a', 0.03);
    leg.position.set(x, 0.5, z);
    desk.add(leg);
  }
  room.add(desk);
  // warm desk lamp glow, only noticeable in dark mode
  const lamp = new THREE.PointLight('#ffd9a0', 0, 6, 1.5);
  lamp.position.set(0.2, 2.3, 0.6);
  desk.add(lamp);

  // monitors
  const screens: ReturnType<typeof codeScreen>[] = [];
  [-0.62, 0.62].forEach((x, i) => {
    const mon = new THREE.Group();
    const frame = rbox(1.08, 0.7, 0.06, '#3a4150', 0.03);
    const sc = codeScreen(7 + i * 31);
    screens.push(sc);
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(1.0, 0.62),
      new THREE.MeshBasicMaterial({ map: sc.tex, toneMapped: false }),
    );
    glass.position.z = 0.032;
    const neck = rbox(0.06, 0.32, 0.06, '#3a4150', 0.02);
    neck.position.set(0, -0.48, -0.04);
    const base = rbox(0.34, 0.03, 0.22, '#3a4150', 0.012);
    base.position.set(0, -0.64, 0);
    mon.add(frame, glass, neck, base);
    mon.position.set(x, 1.74, -0.22);
    mon.rotation.y = -x * 0.32;
    desk.add(mon);
  });

  // keyboard, mug, pencil cup, little cube
  const kb = rbox(0.8, 0.04, 0.26, '#e4e1da', 0.015);
  kb.position.set(0, 1.12, 0.25);
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.2, 24), mat('#12a85e'));
  mug.position.set(0.95, 1.2, 0.25);
  mug.castShadow = true;
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.2, 20), mat('#f0e3c8'));
  cup.position.set(-1.0, 1.2, 0.05);
  cup.castShadow = true;
  ['#e85d5d', '#5d8de8', '#f2c14e'].forEach((c, i) => {
    const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 8), mat(c));
    pen.position.set(-1.0 + (i - 1) * 0.03, 1.32, 0.05);
    pen.rotation.z = (i - 1) * 0.25;
    desk.add(pen);
  });
  const cube = rbox(0.18, 0.18, 0.18, '#12a85e', 0.03);
  cube.position.set(1.0, 1.2, -0.2);
  desk.add(kb, mug, cup, cube);

  // chair
  const chair = new THREE.Group();
  const seatMesh = rbox(0.7, 0.08, 0.65, '#ffffff', 0.04);
  seatMesh.position.y = 0.62;
  const back = rbox(0.7, 0.75, 0.08, '#ffffff', 0.04);
  back.position.set(0, 1.02, 0.33);
  back.rotation.x = -0.1;
  const post = rbox(0.06, 0.55, 0.06, '#9aa3ad', 0.02);
  post.position.y = 0.3;
  const foot = rbox(0.6, 0.04, 0.6, '#9aa3ad', 0.02);
  foot.position.y = 0.03;
  chair.add(seatMesh, back, post, foot);
  chair.position.set(-0.3, 0, 0.95);
  chair.rotation.y = 0.25;
  // where the avatar sits: top of the seat, facing the desk
  const seat = new THREE.Object3D();
  seat.position.set(0, 0.66, 0.02);
  seat.rotation.y = Math.PI;
  chair.add(seat);
  room.add(chair);

  // plant
  const plant = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.26, 0.6, 32), mat('#e9e2d6'));
  pot.position.y = 0.3;
  pot.castShadow = true;
  plant.add(pot);
  for (let i = 0; i < 9; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), mat(i % 2 ? '#7fc63a' : '#5fae2b'));
    leaf.scale.set(0.45, 1.6, 0.2);
    const a = (i / 9) * Math.PI * 2;
    leaf.position.set(Math.cos(a) * 0.16, 0.95, Math.sin(a) * 0.16);
    leaf.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6);
    leaf.castShadow = true;
    plant.add(leaf);
  }
  plant.position.set(2.1, 0, 0.7);
  room.add(plant);

  // wall decor: floating shelf + books, pinboard, frame
  const shelf = rbox(0.9, 0.06, 0.28, '#e6cfa3', 0.02);
  shelf.position.set(-1.3, 2.75, -0.8);
  room.add(shelf);
  ['#f0a43c', '#8fb3d9', '#e9e2d6'].forEach((c, i) => {
    const b = rbox(0.12, 0.42 - i * 0.04, 0.24, c, 0.02);
    b.position.set(-1.6 + i * 0.14, 2.99 - i * 0.02, -0.8);
    room.add(b);
  });
  const sprout = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), mat('#7fc63a'));
  sprout.scale.set(1, 1.5, 1);
  sprout.position.set(-1.05, 2.95, -0.8);
  room.add(sprout);

  const board = rbox(1.5, 1.05, 0.06, '#e6cfa3', 0.04);
  board.position.set(0.55, 3.05, -0.95);
  const cork = rbox(1.36, 0.92, 0.02, '#9b7656', 0.02);
  cork.position.set(0.55, 3.05, -0.91);
  room.add(board, cork);
  [['#cfe0f5', -0.25, 0.1, 0.12], ['#f6f1e6', 0.3, -0.1, -0.1], ['#d7f0dc', 0.05, -0.05, 0.05]].forEach(
    ([c, x, y, r]) => {
      const note = rbox(0.38, 0.42, 0.01, c as string, 0.01);
      note.position.set(0.55 + (x as number), 3.05 + (y as number), -0.89);
      note.rotation.z = r as number;
      const pin = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), mat('#e85d5d'));
      pin.position.set(note.position.x, note.position.y + 0.16, -0.86);
      room.add(note, pin);
    },
  );

  const frame = rbox(0.8, 0.62, 0.08, '#8fb3d9', 0.06);
  frame.position.set(2.35, 2.55, -0.6);
  frame.rotation.y = -0.4;
  const mount = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.24, 3), mat('#e9f0f8'));
  mount.position.set(2.33, 2.5, -0.54);
  mount.rotation.y = -0.4;
  room.add(frame, mount);

  room.position.set(0, 0, 0);
  room.rotation.y = 0.32;

  /* ---- interaction ---- */
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', (e) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  });

  let progress = 0; // 0 → hero top, 1 → hero scrolled away
  let rtl = false; // Arabic: name sits on the right, so frame the room on the left
  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the room framed on portrait screens
    camera.fov = w / h < 1 ? 46 : 32;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock();
  let codeT = 0;
  const loop = () => {
    requestAnimationFrame(loop);
    if (!visible) return;
    const dt = clock.getDelta();
    const t = clock.elapsedTime;
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;

    codeT += dt;
    if (codeT > 0.45 && !reduceMotion) {
      codeT = 0;
      screens.forEach((s) => s.tick());
    }
    cube.rotation.y = t * 0.8;
    cube.position.y = 1.24 + Math.sin(t * 2) * 0.03;
    chair.rotation.y = 0.25 + Math.sin(t * 0.6) * 0.04;

    // camera: gentle parallax + dolly-out on scroll
    const p = progress;
    const portrait = camera.aspect < 1;
    camera.position.set(3.4 + pointer.x * 0.3, 4.6 + p * 2.2 - pointer.y * 0.15, 7.2 + p * 2.5);
    // aim left of the room so it sits in the right part of the frame on wide screens
    camera.lookAt(portrait ? 0.3 : rtl ? 1.5 : -1.7, (portrait ? 2.7 : 1.55) - p * 0.6, 0);
    renderer.render(scene, camera);
  };
  loop();

  return {
    camera,
    seat,
    occluders: [chair, top] as THREE.Object3D[],
    setProgress(p: number) {
      progress = p;
    },
    setRtl(v: boolean) {
      rtl = v;
    },
    setDark(dark: boolean) {
      hemi.intensity = dark ? 0.55 : 1.6;
      hemi.color.set(dark ? '#9fb8d6' : '#fff8ee');
      hemi.groundColor.set(dark ? '#1a2630' : '#d9c9b4');
      sun.intensity = dark ? 1.1 : 2.4;
      sun.color.set(dark ? '#c9d8ff' : '#ffffff');
      lamp.intensity = dark ? 5 : 0;
      (floor.material as THREE.ShadowMaterial).opacity = dark ? 0.35 : 0.12;
    },
  };
}

/** Camera used by the about stage; the avatar overlay shares it so both line up. */
export function holoCamPose(aspect: number) {
  const portrait = aspect < 1;
  return {
    fov: portrait ? 50 : 35,
    pos: new THREE.Vector3(0, portrait ? 1.6 : 1.4, portrait ? 10 : 7),
    target: new THREE.Vector3(0, portrait ? 0.7 : 0.9, 0),
  };
}
/** Top of the hologram platform, where the avatar stands. */
export const PLATFORM = new THREE.Vector3(0, -0.15, 0);

/* ---------- about: holographic emblem ---------- */
export function initHologram(canvas: HTMLCanvasElement) {
  const renderer = makeRenderer(canvas, false);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);

  const glow = '#3be2a0';

  scene.add(new THREE.HemisphereLight('#bfefff', '#0b1d2a', 2));
  const key = new THREE.DirectionalLight('#ffffff', 2);
  key.position.set(3, 4, 5);
  scene.add(key);

  // platform rings
  const ringMat = new THREE.MeshBasicMaterial({ color: glow, transparent: true, opacity: 0.85 });
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15 + i * 0.08, 0.02, 8, 80), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.15 - i * 0.12;
    scene.add(ring);
  }
  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.25, 0.3, 64),
    new THREE.MeshStandardMaterial({ color: '#0f3a4a', emissive: '#0c5a52', emissiveIntensity: 0.6 }),
  );
  disc.position.y = -0.3;
  scene.add(disc);
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(1.2, 1.1, 3, 48, 1, true),
    new THREE.MeshBasicMaterial({
      color: glow, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false,
    }),
  );
  beam.position.y = 1.2;
  scene.add(beam);

  // grid floor
  const grid = new THREE.GridHelper(30, 30, '#1f5b6e', '#174656');
  grid.position.y = -0.45;
  scene.add(grid);

  let progress = 0;
  let visible = false;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const pose = holoCamPose(w / h);
    camera.fov = pose.fov;
    camera.position.copy(pose.pos);
    camera.lookAt(pose.target);
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock();
  const loop = () => {
    requestAnimationFrame(loop);
    if (!visible) return;
    const t = clock.getElapsedTime();
    ringMat.opacity = 0.7 + Math.sin(t * 2) * 0.15 + progress * 0.1;
    renderer.render(scene, camera);
  };
  loop();

  return {
    setProgress(p: number) {
      progress = p;
    },
  };
}
