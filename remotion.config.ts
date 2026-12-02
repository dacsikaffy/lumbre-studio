import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setCodec('h264');
// GPU (ANGLE) para los filtros SVG (blur, glow, grano): ~2.2× más rápido en este equipo que el
// renderizador por software, con imagen idéntica (SSIM 0.99). Si algún día falla: --gl=swangle.
// En Linux (sesiones en la nube, sin GPU) se usa el renderizador por software.
Config.setChromiumOpenGlRenderer(process.platform === 'win32' ? 'angle' : 'swangle');
// Nube / Linux: una pestaña de Chrome por núcleo mientras haya ~3.5 GB de memoria por pestaña (fase F: antes era 1
// salvo RENDER_CONCURRENCY=4 a mano, 4× más lento). RENDER_CONCURRENCY la fija a mano.
if (process.platform !== 'win32') {
  const auto = Math.max(1, Math.min(os.cpus().length, Math.floor(os.totalmem() / 3.5e9)));
  Config.setConcurrency(Number(process.env.RENDER_CONCURRENCY ?? auto));
}
// Nube (Linux sin Chrome propio): Chromium preinstalado + proxy de la sesión (Google Fonts), ver scripts/cloud-chrome.sh.
if (process.platform === 'linux' && fs.existsSync('/opt/pw-browsers') && fs.existsSync('scripts/cloud-chrome.sh')) {
  Config.setBrowserExecutable(path.resolve('scripts/cloud-chrome.sh'));
}
