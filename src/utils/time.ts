export const secToFrame = (seconds: number, fps: number): number => Math.round(seconds * fps);
export const frameToSec = (frame: number, fps: number): number => frame / fps;
