import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { holoCamPose, PLATFORM } from './scene';
import { sfx } from './sfx';

/* =====================================================================
   A small original 3D character drawn on one transparent overlay canvas.
   He sits at the hero desk, jumps onto the about platform (turning into a
   hologram), then follows the page: Projects → Experience → Contact.
   ===================================================================== */

type Pose = Record<
  | 'hipY' | 'spine' | 'headX' | 'headY'
  | 'aShX' | 'aShY' | 'aShZ' | 'aEl'      // arm A = character's left (+x)
  | 'bShX' | 'bShY' | 'bShZ' | 'bEl'      // arm B = character's right (-x)
  | 'aHip' | 'bHip' | 'aKnee' | 'bKnee',
  number
>;

const base: Pose = {
  hipY: 0.96, spine: 0, headX: 0, headY: 0,
  aShX: 0, aShY: 0, aShZ: 0.08, aEl: -0.15,
  bShX: 0, bShY: 0, bShZ: -0.08, bEl: -0.15,
  aHip: 0, bHip: 0, aKnee: 0, bKnee: 0,
};
const P = (o: Partial<Pose>): Pose => ({ ...base, ...o });

const POSES = {
  stand: P({}),
  // seated on a chair, hands on the keyboard (origin = seat surface)
  sit: P({ hipY: 0.12, spine: 0.08, aHip: -1.5, bHip: -1.5, aKnee: 1.5, bKnee: 1.5,
    aShX: -0.85, bShX: -0.85, aEl: -0.75, bEl: -0.75, aShZ: 0.05, bShZ: -0.05, headX: 0.12 }),
  // sitting on a ledge, legs dangling, one hand waving
  ledge: P({ hipY: 0.12, aHip: -1.45, bHip: -1.45, aKnee: 1.25, bKnee: 1.45,
    aShX: -0.15, aShZ: 0.2, aEl: -0.3, bShX: -0.1, bShZ: -2.5, bEl: -0.5 }),
  jump: P({ hipY: 0.96, aHip: -0.7, bHip: -0.2, aKnee: 1.1, bKnee: 0.5,
    aShZ: 2.3, bShZ: -2.3, aEl: -0.3, bEl: -0.3, spine: -0.1 }),
  point: P({ bShZ: -1.4, bShX: -0.25, bEl: -0.1, aShZ: 0.12, aEl: -0.4, headY: -0.35 }),
  crossed: P({ aShX: -0.25, aShY: -1.2, aShZ: 0.18, aEl: -1.55,
    bShX: -0.42, bShY: 1.2, bShZ: -0.18, bEl: -1.5, headX: -0.05, headY: -0.2 }),
};
type PoseName = keyof typeof POSES;

const lerp = THREE.MathUtils.lerp;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => { const x = clamp01(v); return x * x * (3 - 2 * x); };
function mix(a: Pose, b: Pose, t: number): Pose {
  const o = {} as Pose;
  for (const k in a) o[k as keyof Pose] = lerp(a[k as keyof Pose], b[k as keyof Pose], t);
  return o;
}

/** Left/right swap, used for right-to-left (Arabic) layouts. */
function mirrorPose(p: Pose): Pose {
  return {
    ...p, headY: -p.headY,
    aShX: p.bShX, aShY: -p.bShY, aShZ: -p.bShZ, aEl: p.bEl,
    bShX: p.aShX, bShY: -p.aShY, bShZ: -p.aShZ, bEl: p.aEl,
    aHip: p.bHip, bHip: p.aHip, aKnee: p.bKnee, bKnee: p.aKnee,
  };
}

/* ---------------- rig ---------------- */
interface Rig {
  root: THREE.Group; hips: THREE.Group; torso: THREE.Group; head: THREE.Group;
  aSh: THREE.Group; bSh: THREE.Group; aEl: THREE.Group; bEl: THREE.Group;
  aHip: THREE.Group; bHip: THREE.Group; aKnee: THREE.Group; bKnee: THREE.Group;
}

const COLORS = { skin: '#e8b48c', hair: '#2a211c', shirt: '#12a85e', pants: '#22304a', shoe: '#f4f1ea', sole: '#3a3a3a', eye: '#1c1b19' };

function buildRig(m: (c: keyof typeof COLORS) => THREE.Material): Rig {
  const mesh = (g: THREE.BufferGeometry, c: keyof typeof COLORS) => {
    const x = new THREE.Mesh(g, m(c));
    x.castShadow = true;
    return x;
  };
  const cap = (r: number, l: number, c: keyof typeof COLORS, y: number) => {
    const x = mesh(new THREE.CapsuleGeometry(r, l, 6, 14), c);
    x.position.y = y;
    return x;
  };
  const root = new THREE.Group();
  const hips = new THREE.Group();
  root.add(hips);
  const pelvis = mesh(new RoundedBoxGeometry(0.46, 0.22, 0.3, 3, 0.09), 'pants');
  hips.add(pelvis);

  const torso = new THREE.Group();
  hips.add(torso);
  const chest = mesh(new RoundedBoxGeometry(0.52, 0.56, 0.32, 4, 0.13), 'shirt');
  chest.position.y = 0.32;
  torso.add(chest);

  const head = new THREE.Group();
  head.position.y = 0.62;
  torso.add(head);
  const neck = mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.12, 12), 'skin');
  neck.position.y = 0.02;
  const skull = mesh(new THREE.SphereGeometry(0.34, 32, 24), 'skin');
  skull.position.y = 0.36;
  skull.scale.set(1, 0.96, 0.94);
  const hair = mesh(new THREE.SphereGeometry(0.36, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), 'hair');
  hair.position.set(0, 0.39, -0.02);
  hair.rotation.x = -0.32;
  const fringe = mesh(new RoundedBoxGeometry(0.5, 0.12, 0.2, 3, 0.05), 'hair');
  fringe.position.set(0.02, 0.6, 0.2);
  fringe.rotation.set(0.35, 0, -0.12);
  head.add(neck, skull, hair, fringe);
  for (const s of [1, -1]) {
    const eye = mesh(new THREE.SphereGeometry(0.045, 16, 12), 'eye');
    eye.position.set(0.12 * s, 0.36, 0.305);
    eye.scale.set(1, 1.25, 0.6);
    const brow = mesh(new RoundedBoxGeometry(0.1, 0.025, 0.03, 2, 0.01), 'hair');
    brow.position.set(0.12 * s, 0.47, 0.3);
    const ear = mesh(new THREE.SphereGeometry(0.07, 12, 10), 'skin');
    ear.position.set(0.33 * s, 0.34, 0);
    ear.scale.set(0.6, 1, 0.8);
    head.add(eye, brow, ear);
  }

  const arm = (side: 1 | -1) => {
    const sh = new THREE.Group();
    sh.position.set(0.3 * side, 0.54, 0);
    torso.add(sh);
    const sleeve = mesh(new THREE.SphereGeometry(0.12, 16, 12), 'shirt');
    sleeve.scale.set(1, 1.15, 1);
    sleeve.position.y = -0.06;
    sh.add(sleeve, cap(0.07, 0.2, 'skin', -0.2));
    const el = new THREE.Group();
    el.position.y = -0.34;
    sh.add(el);
    el.add(cap(0.065, 0.18, 'skin', -0.13));
    const hand = mesh(new THREE.SphereGeometry(0.085, 14, 10), 'skin');
    hand.position.y = -0.3;
    el.add(hand);
    return [sh, el] as const;
  };
  const leg = (side: 1 | -1) => {
    const hp = new THREE.Group();
    hp.position.set(0.13 * side, -0.04, 0);
    hips.add(hp);
    hp.add(cap(0.1, 0.24, 'pants', -0.2));
    const kn = new THREE.Group();
    kn.position.y = -0.42;
    hp.add(kn);
    kn.add(cap(0.09, 0.22, 'pants', -0.17));
    const shoe = mesh(new RoundedBoxGeometry(0.19, 0.13, 0.3, 3, 0.06), 'shoe');
    shoe.position.set(0, -0.43, 0.05);
    const sole = mesh(new RoundedBoxGeometry(0.2, 0.04, 0.31, 2, 0.02), 'sole');
    sole.position.set(0, -0.495, 0.05);
    kn.add(shoe, sole);
    return [hp, kn] as const;
  };
  const [aSh, aEl] = arm(1);
  const [bSh, bEl] = arm(-1);
  const [aHip, aKnee] = leg(1);
  const [bHip, bKnee] = leg(-1);
  return { root, hips, torso, head, aSh, bSh, aEl, bEl, aHip, bHip, aKnee, bKnee };
}

function applyPose(r: Rig, p: Pose) {
  r.hips.position.y = p.hipY;
  r.torso.rotation.x = p.spine;
  r.head.rotation.set(p.headX, p.headY, 0);
  r.aSh.rotation.set(p.aShX, p.aShY, p.aShZ);
  r.bSh.rotation.set(p.bShX, p.bShY, p.bShZ);
  r.aEl.rotation.x = p.aEl;
  r.bEl.rotation.x = p.bEl;
  r.aHip.rotation.x = p.aHip;
  r.bHip.rotation.x = p.bHip;
  r.aKnee.rotation.x = p.aKnee;
  r.bKnee.rotation.x = p.bKnee;
}

/* ---------------- stage helpers ---------------- */
interface CamPose { pos: THREE.Vector3; quat: THREE.Quaternion; fov: number }
interface State { pos: THREE.Vector3; yaw: number; pose: PoseName; holo: number; shadow: number }

const AVATAR_H = 2.15; // world height of the standing character

export interface AvatarDeps {
  canvas: HTMLCanvasElement;
  hero: { camera: THREE.PerspectiveCamera; seat: THREE.Object3D; occluders: THREE.Object3D[] };
  heroCard: HTMLElement;
  about: HTMLElement;
  aboutSticky: HTMLElement;
  stages: { el: HTMLElement; pose: PoseName; settle: number }[]; // DOM-anchored stops after about
}

export function initAvatar(d: AvatarDeps) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas: d.canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight('#fff8ee', '#9fb3c8', 1.7));
  const key = new THREE.DirectionalLight('#ffffff', 2.2);
  key.position.set(3, 6, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight('#9ff5d2', 0.8);
  rim.position.set(-4, 3, -3);
  scene.add(rim);

  // Hologram sweep: solid above the plane, glowing wireframe below it.
  const solidClip = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const holoClip = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  const solidMats = new Map<string, THREE.Material>();
  const solid = buildRig((c) => {
    if (!solidMats.has(c))
      solidMats.set(c, new THREE.MeshStandardMaterial({ color: COLORS[c], roughness: 0.6, clippingPlanes: [solidClip] }));
    return solidMats.get(c)!;
  });
  const holoMat = new THREE.MeshBasicMaterial({
    color: '#2fd08f', wireframe: true, transparent: true, opacity: 0.16,
    blending: THREE.AdditiveBlending, depthWrite: false, clippingPlanes: [holoClip],
  });
  const holo = buildRig(() => holoMat);
  const avatar = new THREE.Group();
  avatar.add(solid.root, holo.root);
  scene.add(avatar);

  // soft contact shadow
  const shadowTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(0,0,0,0.45)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 0.9),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  avatar.add(shadow);

  // Depth-only copies of the hero chair & desk so they hide the right bits of him.
  const occluders = d.hero.occluders.map((o) => {
    const c = o.clone(true);
    c.traverse((n) => {
      if ((n as THREE.Mesh).isMesh) (n as THREE.Mesh).material = new THREE.MeshBasicMaterial({ colorWrite: false });
    });
    c.matrixAutoUpdate = false;
    c.renderOrder = -1;
    scene.add(c);
    return { src: o, copy: c };
  });

  /* ---- input & sizing ---- */
  const pointer = { x: 0, y: 0 };
  window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  });
  let vw = 0, vh = 0;
  const resize = () => {
    vw = d.canvas.clientWidth;
    vh = d.canvas.clientHeight;
    renderer.setSize(vw, vh, false);
  };
  resize();
  window.addEventListener('resize', resize);

  /* ---- cameras ---- */
  const tmpM = new THREE.Matrix4();
  const holoCam = (): CamPose => {
    const p = holoCamPose(vw / vh);
    tmpM.lookAt(p.pos, p.target, new THREE.Vector3(0, 1, 0));
    return { pos: p.pos, quat: new THREE.Quaternion().setFromRotationMatrix(tmpM), fov: p.fov };
  };
  const setCam = (c: CamPose) => {
    camera.position.copy(c.pos);
    camera.quaternion.copy(c.quat);
    camera.fov = c.fov;
    camera.aspect = vw / vh;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };

  /** World point (avatar origin) so that a figure of AVATAR_H*scalePx tall appears at (px, py). */
  const ray = new THREE.Vector3();
  const fwd = new THREE.Vector3();
  function screenToWorld(px: number, py: number, hPx: number) {
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const depth = (AVATAR_H * vh) / (2 * tanHalf * hPx);
    ray.set((px / vw) * 2 - 1, -(py / vh) * 2 + 1, 0.5).unproject(camera).sub(camera.position).normalize();
    camera.getWorldDirection(fwd);
    return camera.position.clone().addScaledVector(ray, depth / ray.dot(fwd));
  }
  const pxPerWorldAt = (p: THREE.Vector3) => {
    const depth = p.clone().sub(camera.position).dot(camera.getWorldDirection(fwd));
    return vh / (2 * depth * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  };
  const yawToCamera = (p: THREE.Vector3) => Math.atan2(camera.position.x - p.x, camera.position.z - p.z);

  /* ---- states for each stop (computed in world space with the holo camera) ---- */
  function aboutState(aboutP: number): State {
    const top = d.aboutSticky.getBoundingClientRect().top; // < 0 once the section scrolls away
    const pos = PLATFORM.clone();
    pos.y += -Math.min(0, top) / pxPerWorldAt(PLATFORM);
    // hologram sweep from feet (-0.2) to above the head
    const holo = PLATFORM.y - 0.05 + smooth(aboutP / 0.8) * (AVATAR_H + 0.3);
    return { pos, yaw: 0, pose: 'stand', holo, shadow: 0 };
  }
  function domState(s: AvatarDeps['stages'][number]): State {
    const r = s.el.getBoundingClientRect();
    const pos = screenToWorld(r.left + r.width / 2, r.bottom, r.height);
    const pose = s.pose;
    const turn = pose === 'point' ? -0.35 : pose === 'ledge' ? -0.25 : -0.15;
    const yaw = yawToCamera(pos) + (document.dir === 'rtl' ? -turn : turn);
    return { pos, yaw, pose, holo: -99, shadow: pose === 'ledge' ? 0 : 1 };
  }
  const docY = (el: HTMLElement) => el.getBoundingClientRect().top + window.scrollY;

  /* ---- per-frame choreography ---- */
  const clock = new THREE.Clock();
  const q0 = new THREE.Quaternion();
  const q1 = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  let lastY = -1;
  let idleFrames = 0;

  // whoosh on take-off, thud on landing (either scroll direction)
  let seg = '';
  let phase = '';
  function trackJump(key: string, k: number) {
    const p = k < 0.05 ? 'start' : k > 0.95 ? 'end' : 'air';
    if (key === seg) {
      if (phase !== 'air' && p === 'air') sfx.whoosh();
      if (phase === 'air' && p !== 'air') sfx.thud();
    }
    seg = key;
    phase = p;
  }

  function frame() {
    requestAnimationFrame(frame);
    const t = clock.getElapsedTime();
    const y = window.scrollY;
    // skip work when nothing moves and he is off screen
    if (y === lastY && !avatar.visible && ++idleFrames > 2) return;
    if (y !== lastY) idleFrames = 0;
    lastY = y;

    const hp = clamp01(y / vh); // hero → about transition
    const aboutR = d.about.getBoundingClientRect();
    const aboutP = clamp01(-aboutR.top / (aboutR.height - vh));
    let pose: Pose;
    let extraArc = 0;
    let holoY = -99;
    let shadowAmt = 0;
    let cssT = '';
    const occlude = hp < 0.35;

    if (hp < 1) {
      /* ---------- hero: sitting at the desk → jump onto the platform ---------- */
      const k = smooth((hp - 0.08) / 0.92);
      trackJump('hero', k);
      const hc = d.hero.camera;
      const from: CamPose = { pos: hc.position, quat: hc.quaternion, fov: hc.fov };
      const to = holoCam();
      setCam({
        pos: from.pos.clone().lerp(to.pos, k),
        quat: from.quat.clone().slerp(to.quat, k),
        fov: lerp(from.fov, to.fov, k),
      });
      d.hero.seat.updateWorldMatrix(true, false);
      const seatPos = new THREE.Vector3().setFromMatrixPosition(d.hero.seat.matrixWorld);
      d.hero.seat.getWorldQuaternion(q0);
      avatar.position.copy(seatPos.lerp(PLATFORM, k));
      extraArc = Math.sin(Math.PI * k) * 1.4;
      avatar.quaternion.copy(q0.slerp(q1.identity(), k));
      const standUp = smooth(k / 0.25);
      const land = smooth((k - 0.75) / 0.25);
      pose = mix(mix(POSES.sit, POSES.jump, standUp), POSES.stand, land);
      // typing while seated
      const typing = 1 - standUp;
      pose.aEl += Math.sin(t * 14) * 0.08 * typing;
      pose.bEl += Math.sin(t * 14 + 1.7) * 0.08 * typing;
      pose.headY += pointer.x * 0.25 * typing;
      // follow the hero card's tilt while we're still on it
      const f = 1 - k;
      cssT = `translateY(${hp * -8 * f}vh) rotate(${hp * -2.5 * f}deg) scale(${1 - hp * 0.06 * f})`;
    } else {
      /* ---------- about → projects → experience → contact ---------- */
      setCam(holoCam());
      const aboutEnd = docY(d.about) + d.about.offsetHeight - vh;
      const stops = [
        { y: aboutEnd, state: () => aboutState(aboutP) },
        ...d.stages.map((s) => ({
          y: docY(s.el) + s.el.offsetHeight - vh * s.settle,
          state: () => domState(s),
        })),
      ];
      // find the segment we're in
      let i = 0;
      while (i < stops.length - 1 && y > stops[i + 1].y) i++;
      const a = stops[i];
      const b = stops[Math.min(i + 1, stops.length - 1)];
      const win = Math.min(vh * 0.6, Math.max(1, b.y - a.y));
      const k = b === a ? 0 : smooth((y - (b.y - win)) / win);
      trackJump('stop' + i, k);
      const sa = a.state();
      const sb = k > 0 ? b.state() : sa;
      avatar.position.copy(sa.pos.clone().lerp(sb.pos, k));
      extraArc = Math.sin(Math.PI * k) * 1.6;
      avatar.quaternion.setFromAxisAngle(up, lerp(sa.yaw, sb.yaw, k));
      const hop = Math.sin(Math.PI * k);
      pose = mix(mix(POSES[sa.pose], POSES[sb.pose], k), POSES.jump, hop * 0.85);
      holoY = lerp(sa.holo, sb.holo, smooth(k * 1.5));
      if (document.dir === 'rtl') pose = mirrorPose(pose);
      shadowAmt = lerp(sa.shadow, sb.shadow, k) * (1 - hop);
    }
    avatar.position.y += extraArc;

    /* idle life: breathing, head follows cursor, waving on the ledge */
    pose.spine += Math.sin(t * 1.6) * 0.015;
    if (!reduceMotion) {
      pose.headY += pointer.x * 0.3 * (hp >= 1 ? 1 : 0);
      pose.headX += pointer.y * 0.12 * (hp >= 1 ? 1 : 0);
      const ledgeW = 1 - Math.abs(pose.hipY - POSES.ledge.hipY) * 1.2;
      const wave = Math.sin(t * 6) * 0.35 * clamp01(ledgeW);
      if (pose.bShZ < -2) pose.bShY += wave;
      else if (pose.aShZ > 2) pose.aShY -= wave; // mirrored (RTL)
      pose.aHip += Math.sin(t * 2.2) * 0.12 * clamp01(ledgeW) * (pose.aHip < -1 ? 1 : 0);
      pose.bHip += Math.sin(t * 2.2 + 1) * 0.12 * clamp01(ledgeW) * (pose.bHip < -1 ? 1 : 0);
    }
    applyPose(solid, pose);
    applyPose(holo, pose);

    solidClip.constant = -holoY;
    holoClip.constant = holoY;
    holo.root.visible = holoY > -50;
    shadow.position.y = 0.01 - extraArc;
    (shadow.material as THREE.MeshBasicMaterial).opacity = shadowAmt;
    shadow.visible = shadowAmt > 0.01;

    occluders.forEach(({ src, copy }) => {
      copy.visible = occlude;
      if (occlude) {
        src.updateWorldMatrix(true, true);
        copy.matrix.copy(src.matrixWorld);
        copy.updateMatrixWorld(true);
      }
    });

    d.canvas.style.transform = cssT;
    // cull when far off screen
    avatar.updateMatrixWorld(true);
    const ndc = avatar.getWorldPosition(new THREE.Vector3()).project(camera);
    avatar.visible = ndc.y > -1.8 && ndc.y < 2.6 && ndc.z < 1;
    if (avatar.visible) renderer.render(scene, camera);
    else renderer.clear();
  }
  frame();
}
