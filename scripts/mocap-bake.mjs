/**
 * Bakes Mixamo FBX clips (FBX Binary, Without Skin) into First Frame rig channels, 60 fps:
 *   node scripts/mocap-bake.mjs <file.fbx>… [--out src/channels/undiamas/mocap/clips]
 * The skeleton is measured from the front, in the body's own frame (hip yaw removed, so turns keep clean angles),
 * mirrored (mocap right hand → the rig's right = screen right, the gesture hand), and converted to the
 * 2D rig's controls (src/characters/rigCore.ts conventions: arm 0 = down, + = outward; elbow follows the arm;
 * lean/tilt + = clockwise on screen). Output: one small JSON per clip.
 */
import fs from 'fs';
import path from 'path';
import * as THREE from 'three';
import {FBXLoader} from 'three/examples/jsm/loaders/FBXLoader.js';

globalThis.window = globalThis;
globalThis.self = globalThis;
const args = process.argv.slice(2);
const oi = args.indexOf('--out');
const OUT = oi >= 0 ? args.splice(oi, 2)[1] : 'src/channels/undiamas/mocap/clips';
const FPS = 60;
const DEG = 180 / Math.PI;
const wrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
// rig convention (rigCore.angleOf): side right = +x; y down
const angleOf = (side, x, y) => Math.atan2((side === 'right' ? 1 : -1) * x, y) * DEG;
const r1 = (v) => Math.round(v * 10) / 10;
const r3 = (v) => Math.round(v * 1000) / 1000;

const origWarn = console.warn;
console.warn = () => {};
for (const file of args) {
  const buf = fs.readFileSync(file);
  const root = new FBXLoader().parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '');
  const clip = root.animations[0];
  const bone = {};
  root.traverse((o) => {
    if (o.isBone) bone[o.name.replace(/^mixamorig:?/, '')] = o;
  });
  const need = ['Hips', 'Spine2', 'Neck', 'Head', 'HeadTop_End', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightArm', 'RightForeArm', 'RightHand', 'LeftShoulder', 'RightShoulder'];
  for (const n of need) if (!bone[n]) throw new Error(`${file}: no bone ${n}`);
  const mixer = new THREE.AnimationMixer(root);
  mixer.clipAction(clip).play();
  const n = Math.max(2, Math.round(clip.duration * FPS));
  const ch = {lA: [], lE: [], rA: [], rE: [], lean: [], tilt: [], gx: [], gy: [], shrug: [], drop: [], sway: [], yaw: []};
  const P = (b) => b.getWorldPosition(new THREE.Vector3());
  const raw = [];
  for (let f = 0; f < n; f++) {
    mixer.setTime(Math.min(f / FPS, clip.duration - 1e-4));
    root.updateMatrixWorld(true);
    const hips = P(bone.Hips);
    // body yaw from the shoulder line (more stable than the hip bone's own axes)
    const ls = P(bone.LeftArm);
    const rs = P(bone.RightArm);
    const across = new THREE.Vector3().subVectors(ls, rs); // character's left, ≈ +X when facing +Z
    const yaw = Math.atan2(-across.z, across.x); // 0 = facing camera
    const toBody = (v) => v.clone().sub(hips).applyAxisAngle(new THREE.Vector3(0, 1, 0), -yaw);
    // screen-local 2D, mirrored: x' = −X (mocap right → +x), y' = −Y (down)
    const S = (v) => {
      const b = toBody(v);
      return {x: -b.x, y: -b.y, z: b.z};
    };
    const q = {};
    for (const k of need) q[k] = S(P(bone[k]));
    q.hipsWorld = hips;
    q.yaw = yaw;
    raw.push(q);
  }
  // rest references from the first frame (standing still in every idle-type clip)
  const h0 = raw[0].hipsWorld;
  const sh0 = (raw[0].LeftArm.y + raw[0].RightArm.y) / 2 - raw[0].Neck.y;
  const swayMean = raw.reduce((a, q) => a + q.hipsWorld.x, 0) / raw.length;
  // a segment pointing at the camera has no reliable screen direction: ease toward the new angle in proportion
  // to how much of its length shows (≥ 50 % → follow fully, ≤ 15 % → hold)
  const prevAbs = {};
  const follow = (key, raw, seg) => {
    const shown = Math.hypot(seg.x, seg.y) / (Math.hypot(seg.x, seg.y, seg.z) || 1);
    const w = Math.max(0, Math.min(1, (shown - 0.15) / 0.35));
    const p = prevAbs[key];
    const a = p === undefined ? raw : p + w * wrap(raw - p);
    prevAbs[key] = a;
    return a;
  };
  for (const q of raw) {
    // mocap Right* → rig right (screen right after the mirror), Left* → rig left
    for (const [side, A, F, H, kA, kE] of [
      ['right', 'RightArm', 'RightForeArm', 'RightHand', 'rA', 'rE'],
      ['left', 'LeftArm', 'LeftForeArm', 'LeftHand', 'lA', 'lE'],
    ]) {
      const u = {x: q[F].x - q[A].x, y: q[F].y - q[A].y, z: q[F].z - q[A].z};
      const v = {x: q[H].x - q[F].x, y: q[H].y - q[F].y, z: q[H].z - q[F].z};
      const a = follow(kA, angleOf(side, u.x, u.y), u);
      const b = follow(kA + 'f', angleOf(side, v.x, v.y), v);
      ch[kA].push(r1(a));
      ch[kE].push(r1(wrap(b - a)));
    }
    // torso: hips → chest, clockwise lean (top toward +x) is positive
    const sp = {x: q.Spine2.x, y: q.Spine2.y};
    const lean = Math.atan2(sp.x, -sp.y) * DEG;
    ch.lean.push(r1(lean));
    const hd = {x: q.HeadTop_End.x - q.Neck.x, y: q.HeadTop_End.y - q.Neck.y};
    ch.tilt.push(r1(wrap(Math.atan2(hd.x, -hd.y) * DEG - lean)));
    // head turn / nod (depth) → eyes: yaw from the head's z offset vs the neck, pitch from the head-top's z lead
    const hz = q.HeadTop_End.z - q.Neck.z;
    const hlen = Math.hypot(hd.x, hd.y, hz) || 1;
    const pitch = Math.asin(Math.max(-1, Math.min(1, hz / hlen))) * DEG; // + = head tips forward (looks down)
    const fwd = q.Head.x - q.Neck.x;
    ch.gx.push(r3(Math.max(-1, Math.min(1, (fwd / 6) * 0.5))));
    ch.gy.push(r3(Math.max(-1, Math.min(1, pitch / 30))));
    // shrug: shoulders up relative to the neck (cm → rig px later); drop: hips lower than at rest (cm)
    const sh = (q.LeftArm.y + q.RightArm.y) / 2 - q.Neck.y;
    ch.shrug.push(r1(sh0 - sh));
    ch.drop.push(r1(h0.y - q.hipsWorld.y));
    ch.sway.push(r3((swayMean - q.hipsWorld.x) / 100));
    ch.yaw.push(r1(q.yaw * DEG));
  }
  // continuous angles: no ±180° jumps when a forearm folds past straight up (the rig draws any angle)
  for (const k of ['lA', 'lE', 'rA', 'rE', 'tilt', 'yaw']) {
    const a = ch[k];
    for (let i = 1; i < a.length; i++) {
      while (a[i] - a[i - 1] > 180) a[i] -= 360;
      while (a[i] - a[i - 1] < -180) a[i] += 360;
      a[i] = r1(a[i]);
    }
  }
  // de-pop: a light zero-phase blur, then a speed limit (forward + backward, averaged) so no joint swings more
  // than MAX° in one frame (real gestures stay well under it; the pops come from arms pointing at the camera)
  const MAX = {lA: 6, rA: 6, lE: 9, rE: 9, tilt: 3, lean: 2};
  const blur = (a, sigma) => {
    const R = Math.ceil(sigma * 3);
    const w = Array.from({length: 2 * R + 1}, (_, i) => Math.exp(-((i - R) ** 2) / (2 * sigma * sigma)));
    return a.map((_, i) => {
      let acc = 0;
      let ws = 0;
      for (let k = -R; k <= R; k++) {
        const j = Math.max(0, Math.min(a.length - 1, i + k));
        acc += a[j] * w[k + R];
        ws += w[k + R];
      }
      return acc / ws;
    });
  };
  const limit = (a, m) => {
    const f = a.slice();
    for (let i = 1; i < f.length; i++) f[i] = f[i - 1] + Math.max(-m, Math.min(m, f[i] - f[i - 1]));
    const b = a.slice();
    for (let i = b.length - 2; i >= 0; i--) b[i] = b[i + 1] + Math.max(-m, Math.min(m, b[i] - b[i + 1]));
    return f.map((v, i) => (v + b[i]) / 2);
  };
  // an elbow only bends one way: keep it between fully folded inward (−175°) and a little open outward (+60°).
  // (A hand passing in front of the chest otherwise projects as a forearm circling the elbow.)
  for (const k of ['lE', 'rE']) {
    ch[k] = ch[k].map((e0) => {
      const e = wrap(e0);
      return e > 60 ? (e < 120 ? 60 : -175) : Math.max(-175, e);
    });
  }
  for (const [k, m] of Object.entries(MAX)) ch[k] = limit(blur(ch[k], 1.2), m).map(r1);
  const name = path.basename(file, '.fbx').replace(/[^A-Za-z0-9]+/g, '_');
  const out = {name, fps: FPS, frames: n, ch};
  fs.mkdirSync(OUT, {recursive: true});
  fs.writeFileSync(path.join(OUT, `${name}.json`), JSON.stringify(out));
  const rng = (a) => `${Math.min(...a).toFixed(0)}..${Math.max(...a).toFixed(0)}`;
  console.log(name.padEnd(22), n, 'f', 'rA', rng(ch.rA), 'rE', rng(ch.rE), 'lA', rng(ch.lA), 'lean', rng(ch.lean), 'tilt', rng(ch.tilt), 'shrug', rng(ch.shrug), 'drop', rng(ch.drop), 'yaw', rng(ch.yaw));
}
console.warn = origWarn;
