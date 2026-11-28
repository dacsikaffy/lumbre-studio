import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setCodec('h264');
// GPU (ANGLE) para los filtros SVG (blur, glow, grano): ~2.2× más rápido en este equipo que el
// renderizador por software, con imagen idéntica (SSIM 0.99). Si algún día falla: --gl=swangle.
// En Linux (sesiones en la nube, sin GPU) se usa el renderizador por software.
Config.setChromiumOpenGlRenderer(process.platform === 'win32' ? 'angle' : 'swangle');
// Nube: una sola pestaña de Chrome para no quedarse sin memoria en el contenedor.
if (process.platform !== 'win32') Config.setConcurrency(1);
// Nube (Linux): remotion.media está bloqueado, así que se usa el Chrome Headless Shell que trae el
// contenedor (misma versión 158), lanzado por scripts/cloud-chrome.sh para que Google Fonts pase
// por el proxy de la sesión. En Windows/PC no cambia nada.
if (process.platform === 'linux' && require('node:fs').existsSync('/opt/pw-browsers/chromium_headless_shell')) {
  Config.setBrowserExecutable(require('node:path').resolve('scripts/cloud-chrome.sh'));
}
