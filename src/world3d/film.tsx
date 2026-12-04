/**
 * FILM LOOK (Dec 2026, First Frame visual upgrade; opt-in, `Stage3D film={…}`). Without the prop nothing here runs,
 * so every existing video renders exactly as before.
 *
 *   · materials: every MeshToonMaterial in the set is swapped, live, for a MeshStandardMaterial (soft wrap-around
 *     light, roughness, a little specular), synced every frame so animated colours/emissives keep working;
 *     the inked outline hulls are hidden.
 *   · light: a small generated environment (sky / horizon / floor colours + a few practical "hot spots") fills the
 *     shadows with the room's own colour, the way bounce light does.
 *   · lens: post-processing on the GPU canvas: ambient occlusion (contact shadows where things meet), bloom from the
 *     real emissive lights, a filmic tone curve (AgX), a touch of chromatic aberration.
 * The final grade (vignette, grain, lift, warmth) stays in `Grade3D`, over set + characters together.
 */
import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useFrame, useThree} from '@react-three/fiber';
import {Bloom, ChromaticAberration, EffectComposer, N8AO, ToneMapping} from '@react-three/postprocessing';
import {BlendFunction, ToneMappingMode} from 'postprocessing';
import {outlineMat, type V3} from './core';

export interface FilmSpec {
  /** Environment colours (bounce light): above, at eye level, below. */
  env?: {top: string; horizon: string; bottom: string; intensity?: number; spots?: {dir: V3; color: string; size?: number; power?: number}[]};
  /** Exposure before the tone curve (1 = as lit). */
  exposure?: number;
  /** Ambient occlusion: radius in metres and strength. */
  ao?: {radius?: number; intensity?: number; color?: string} | false;
  bloom?: {intensity?: number; threshold?: number; smoothing?: number} | false;
  /** Default surface roughness (vinyl/plaster ~0.8, wet asphalt ~0.35). */
  roughness?: number;
  /** Emissive surfaces glow this much harder than in the toon look (so bloom picks them up). */
  emissiveBoost?: number;
  /** Tone curve: 'neutral' keeps hue and saturation (default), 'aces' is the old contrasty curve, 'agx' is soft and desaturated. */
  tone?: 'neutral' | 'aces' | 'agx';
  /** Lens fringe in px at the frame edge (0 = off). */
  chroma?: number;
  /** Multiplier on every light in the set (PBR shading reads darker than toon steps). */
  lightBoost?: number;
}

/* ───────── materials ───────── */
const cache = new WeakMap<THREE.Material, THREE.MeshStandardMaterial>();
const toStandard = (m: THREE.MeshToonMaterial, rough: number, boost: number) => {
  let s = cache.get(m);
  if (!s) {
    s = new THREE.MeshStandardMaterial({metalness: 0, roughness: (m.userData.roughness as number | undefined) ?? rough});
    cache.set(m, s);
  }
  s.color.copy(m.color);
  s.map = m.map;
  s.emissive.copy(m.emissive);
  s.emissiveIntensity = m.emissiveIntensity * (m.emissive.getHex() ? boost : 1);
  s.emissiveMap = m.emissiveMap;
  s.transparent = m.transparent;
  s.opacity = m.opacity;
  s.side = m.side;
  s.depthWrite = m.depthWrite;
  s.alphaTest = m.alphaTest;
  s.visible = m.visible;
  return s;
};

/**
 * Vertex colours with NaN (e.g. `LightShaft`'s fade, where a hair below 0 to a fractional power gives NaN) are
 * invisible in the plain renderer, but bloom spreads one NaN pixel over the whole frame. Fixed here, once per
 * geometry, only in the film look (the shared code stays as it was, so existing videos render identically).
 */
const cleaned = new WeakSet<THREE.BufferGeometry>();
const cleanColors = (g: THREE.BufferGeometry) => {
  if (cleaned.has(g)) return;
  cleaned.add(g);
  const c = g.getAttribute('color') as THREE.BufferAttribute | undefined;
  if (!c) return;
  const a = c.array as Float32Array;
  let dirty = false;
  for (let i = 0; i < a.length; i++)
    if (!Number.isFinite(a[i])) {
      a[i] = 0;
      dirty = true;
    }
  if (dirty) c.needsUpdate = true;
};

/** Swaps toon → standard before every render (priority 0 runs before the composer at 1). */
const FilmMaterials: React.FC<{roughness: number; emissiveBoost: number; lightBoost: number}> = ({roughness, emissiveBoost, lightBoost}) => {
  const scene = useThree((s) => s.scene);
  useFrame(() => {
    scene.traverse((o) => {
      const l = o as THREE.Light;
      if (l.isLight && !(l as THREE.AmbientLight).isAmbientLight) {
        // remember the authored intensity (R3F rewrites it on prop changes) and scale it
        if (l.userData.filmBase === undefined || l.userData.filmSeen !== l.intensity) l.userData.filmBase = l.intensity;
        l.intensity = l.userData.filmBase * lightBoost;
        l.userData.filmSeen = l.intensity;
      }
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      cleanColors(m.geometry);
      if (m.material === outlineMat) {
        m.visible = false;
        return;
      }
      const cur = m.userData.filmToon as THREE.MeshToonMaterial | undefined;
      const mat = m.material as THREE.Material;
      if ((mat as THREE.MeshToonMaterial).isMeshToonMaterial) {
        m.userData.filmToon = mat;
        m.material = toStandard(mat as THREE.MeshToonMaterial, roughness, emissiveBoost);
      } else if (cur && cache.get(cur) === mat) {
        toStandard(cur, roughness, emissiveBoost);
      }
    });
  }, 0);
  return null;
};

/* ───────── environment (bounce light) ───────── */
const FilmEnvironment: React.FC<{spec: NonNullable<FilmSpec['env']>}> = ({spec}) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const tex = useMemo(() => {
    const W = 512;
    const H = 256;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d')!;
    const grad = g.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, spec.top);
    grad.addColorStop(0.47, spec.horizon);
    grad.addColorStop(0.53, spec.horizon);
    grad.addColorStop(1, spec.bottom);
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
    // practical lights as soft hot spots (equirect: u = azimuth, v = elevation)
    for (const s of spec.spots ?? []) {
      const [x, y, z] = s.dir;
      const len = Math.hypot(x, y, z) || 1;
      const u = (Math.atan2(x, -z) / (2 * Math.PI) + 0.5) * W;
      const v = (0.5 - Math.asin(y / len) / Math.PI) * H;
      const r = (s.size ?? 0.08) * W;
      const rg = g.createRadialGradient(u, v, 0, u, v, r);
      rg.addColorStop(0, s.color);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = Math.min(1, s.power ?? 1);
      g.fillStyle = rg;
      g.fillRect(u - r, v - r, 2 * r, 2 * r);
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
    }
    const t = new THREE.CanvasTexture(c);
    t.mapping = THREE.EquirectangularReflectionMapping;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [spec.top, spec.horizon, spec.bottom, JSON.stringify(spec.spots ?? [])]);
  useLayoutEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const rt = pm.fromEquirectangular(tex);
    const prev = scene.environment;
    const prevI = scene.environmentIntensity;
    scene.environment = rt.texture;
    scene.environmentIntensity = spec.intensity ?? 0.6;
    return () => {
      scene.environment = prev;
      scene.environmentIntensity = prevI;
      rt.dispose();
      pm.dispose();
    };
  }, [gl, scene, tex, spec.intensity]);
  return null;
};

/* ───────── the whole thing, inside the canvas ───────── */
export const FilmLook: React.FC<{spec: FilmSpec; draft?: boolean; background?: string}> = ({spec, draft, background}) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    gl.toneMappingExposure = spec.exposure ?? 1;
  }, [gl, spec.exposure]);
  // an opaque background: the post chain works on alpha too, and a transparent clear can blank the frame
  useLayoutEffect(() => {
    const prev = scene.background;
    scene.background = new THREE.Color(background ?? '#000000');
    return () => {
      scene.background = prev;
    };
  }, [scene, background]);
  const ao = spec.ao === false ? null : {radius: 0.55, intensity: 2.6, color: '#0A0810', ...spec.ao};
  const bloom = spec.bloom === false ? null : {intensity: 0.85, threshold: 0.72, smoothing: 0.25, ...spec.bloom};
  const chroma = spec.chroma ?? 0.6;
  const offset = useMemo(() => new THREE.Vector2(chroma / 1080, chroma / 1080), [chroma]);
  return (
    <>
      <FilmMaterials roughness={spec.roughness ?? 0.78} emissiveBoost={spec.emissiveBoost ?? 2.2} lightBoost={spec.lightBoost ?? 1} />
      {spec.env && <FilmEnvironment spec={spec.env} />}
      <EffectComposer multisampling={draft ? 0 : 4} enableNormalPass={false}>
        {ao && !draft ? <N8AO aoRadius={ao.radius} intensity={ao.intensity} distanceFalloff={1} color={ao.color} quality="high" /> : <></>}
        {bloom ? <Bloom mipmapBlur intensity={bloom.intensity} luminanceThreshold={bloom.threshold} luminanceSmoothing={bloom.smoothing} /> : <></>}
        {chroma > 0 && !draft ? <ChromaticAberration offset={offset} radialModulation modulationOffset={0.35} blendFunction={BlendFunction.NORMAL} /> : <></>}
        <ToneMapping mode={spec.tone === 'aces' ? ToneMappingMode.ACES_FILMIC : spec.tone === 'agx' ? ToneMappingMode.AGX : ToneMappingMode.NEUTRAL} />
      </EffectComposer>
    </>
  );
};
