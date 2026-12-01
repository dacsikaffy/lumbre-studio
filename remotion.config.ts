import fs from 'node:fs';
import path from 'node:path';
import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setCodec('h264');
// GPU (ANGLE) para los filtros SVG (blur, glow, grano): ~2.2× más rápido en este equipo que el
// renderizador por software, con imagen idéntica (SSIM 0.99). Si algún día falla: --gl=swangle.
// En Linux (sesiones en la nube, sin GPU) se usa el renderizador por software.
Config.setChromiumOpenGlRenderer(process.platform === 'win32' ? 'angle' : 'swangle');
// Nube: una sola pestaña de Chrome para no quedarse sin memoria en el contenedor.
// RENDER_CONCURRENCY=4 la sube en contenedores con más memoria (los videos 3D renderizan bien con 4).
if (process.platform !== 'win32') Config.setConcurrency(Number(process.env.RENDER_CONCURRENCY ?? 1));
// Nube (Linux sin Chrome propio): Chromium preinstalado + proxy de la sesión (Google Fonts), ver scripts/cloud-chrome.sh.
if (process.platform === 'linux' && fs.existsSync('/opt/pw-browsers') && fs.existsSync('scripts/cloud-chrome.sh')) {
  Config.setBrowserExecutable(path.resolve('scripts/cloud-chrome.sh'));
}
