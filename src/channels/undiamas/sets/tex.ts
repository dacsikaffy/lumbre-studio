/** Small canvas-texture helpers shared by the First Frame sets. */
import * as THREE from 'three';

export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  return tex;
};

export const rng = (seed: number) => {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

export const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};

/** Falling-rain streaks (transparent), meant to scroll down over time on a plane in front of the set. */
export const rainTex = (seed = 11, n = 90) =>
  canvasTex(
    256,
    512,
    (g) => {
      const r = rng(seed);
      g.clearRect(0, 0, 256, 512);
      for (let i = 0; i < n; i++) {
        const x = r() * 256;
        const y = r() * 512;
        const l = 22 + r() * 40;
        g.strokeStyle = `rgba(200,215,255,${0.18 + r() * 0.3})`;
        g.lineWidth = 1 + r() * 0.8;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - 3, y + l);
        g.stroke();
      }
    },
    [1, 1],
  );
