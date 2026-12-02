/** Alturas de terreno de los sets 3D (sin three.js: lo usan también los datos de los videos y los scripts de Node). */
/** Parque al atardecer: cima suave en el origen que cae hacia los lados. */
export const parkHeight = (x: number, z: number) => {
  const r2 = x * x + z * z * 0.8;
  return -0.018 * r2 + 0.05 * Math.sin(x * 0.9) * Math.cos(z * 0.7);
};
