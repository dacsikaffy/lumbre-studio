# Motor de video vertical (Remotion)

Video 9:16 · 1080x1920 · 60 fps, hecho al 100% con SVG y animaciones por springs, sin imágenes externas.
Plan de mejora y estado: [docs/ROADMAP.md](docs/ROADMAP.md).

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Remotion Studio (video principal, carpeta "Revision" con zonas seguras, previews de metáforas) |
| `npm run render` | Render completo → `out/video.mp4` |
| `npm run render:draft` | Render rápido a media resolución → `out/draft.mp4` |
| `npm run render:lowmem` | Render por tramos para equipos con poca RAM (reanudable) |
| `npm run master` | Normaliza el audio a -14 LUFS / -1 dBTP → `out/video.master.mp4` |
| `npm run qa` | Revisa costura del loop, sonoridad, picos, duración y subtítulos; genera hoja de contactos en `out/qa/` |
| `npm run narration -- <audio> <nombre>` | Analiza una locución (Whisper + silencios + envolvente) → `src/data/narration/<nombre>.json` |
| `npm run sfx:catalog` | Mide y etiqueta todos los audios de `public/audio/` → `src/data/sfxCatalog.json` (repetir al añadir sonidos) |
| `npm run new-video -- <Id> <locución> <guion.txt> [plantilla]` | Borrador de video nuevo: analiza la locución, divide el guion en secciones y lo registra (`docs/NEW_VIDEO.md`) |
| `npm run make -- <Id> [--draft\|--lowmem]` | Render + master + QA + miniatura de un video del registro |
| `npm run thumb -- <Id>` | Solo la miniatura → `out/thumbs/<Id>.png` |
| `npm run sfx:gen [-- grupo]` | Genera variantes de efectos con ElevenLabs (clave en `.env`, lista en `scripts/gen-sfx.mjs`) → luego `npm run sfx:catalog` |
| `npm run tighten -- <original> <salida> [--speed 1.05] [--paragraph 0.5]` | Quita silencios muertos de la locución (pausas → 0.35 s); `new-video` lo hace solo. Regla en `CLAUDE.md` |
| `npm run check-script -- <guion.txt> [--audio public/<id>.mp3]` | Revisión de retención del guion (duración para TikTok, gancho, re-gancho, pregunta final). Úsalo antes de generar la locución |
| `npm run typecheck` | Verificación de tipos (TypeScript 5) |

Requisitos instalados: FFmpeg completo (`winget install Gyan.FFmpeg`) y whisper.cpp en `tools/whisper/` (binarios y modelo no se versionan).

## Flujo para un video nuevo

```
npm run new-video -- MiVideo public/locucion.mp3 guion.txt listicle
npm run dev            (Studio → Videos → MiVideo: elegir mundos, metáforas y escenas)
npm run make -- MiVideo
```

Guía completa: `docs/NEW_VIDEO.md` (plantillas listicle / story / contrast / verse, campos de cada sección).

## Arquitectura

```
src/
  components/        piezas visuales (personaje, subtítulos, monedas, cita, cámara, polvo, metáforas)
  scenes/            composiciones y escenas compuestas por video
  engine/            línea de tiempo por eventos: eventos de escenas → sonido (soundMap) y cámara (cameraMap),
                     catálogo de SFX, locución (narration.ts)
  data/              guiones, análisis de locución, catálogo de SFX
  utils/             animación, reloj de loop, subtítulos, audio, colores, fuentes
scripts/             render por tramos, análisis de locución, catálogo de SFX, masterización, QA
```

**Sonido por eventos:** cada escena declara qué pasa y cuándo (`src/engine/sceneEvents.ts`): `impact.glass`, `heal`,
`lightning`… `soundMap.ts` decide qué archivo suena, a qué volumen de bus, con el ajuste de ganancia del catálogo;
`cameraMap.ts` decide qué sacude la cámara. Para cambiar la paleta sonora del canal se toca un solo archivo.

**Personajes:** `cast: 'modern'` en el guion usa el elenco moderno (camiseta y vaqueros / vestido); `'robe'` el bíblico.
Cada personaje acepta `pose` (biblioteca en `src/characters/poses.ts`, mezclables con `poseAt`), `leftHandTarget` /
`rightHandTarget` (IK), `view: 'profile'` para caminar, y `outfit` / `hair` para cambiar el vestuario. Hojas de personaje
en Studio, carpeta "Revision".

**Banco de recursos (Fase 3):**
- Props: `src/props/Props.tsx` (35 objetos con estado animable `t`). En un ambiente: `props: [{kind: 'prop', prop: 'tree', x, y, scale}]`.
- Ambientes: 15 moods (`src/environment/moods.ts`), incluidos desert, galilee, temple, garden, mountain, cityGates, camp, cave.
- Metáforas como datos: escena `{type: 'stage', props: METAPHORS.chainsBreak({breakAt: 1.4})}` (29 en `src/metaphors/presets.ts` + `presetsMore.ts`) o una propia con `items`, `actors` y `effects`.
- Historias: `const n = NARRATIVE.miracle({at: 1.2, object: 'jar'}); {type: 'stage', environment: n.environment, props: n.props}` — también journey, confrontation, revelation (`src/metaphors/narrative.ts`).
- De rodillas: de frente se dibuja una genuflexión; para orar de rodillas usa `view: 'profile'` (se lee mejor).
- Efectos: `src/effects/Effects.tsx` (shockwave, shatter, sparks, burst, smoke) — en un 'stage' suenan y mueven la cámara solos.
- Subtítulos: `captionStyle: 'figma' | 'highlight' | 'underline' | 'bounce' | 'glow'` en el guion.
- Catálogos en Studio, carpeta "Revision": PropGallery, EnvironmentGallery, WardrobeSheet, CharacterSheet-*, MetaphorReel, MetaphorReel2, NarrativeReel.

**Cámara y transiciones:** `camera: [{at, zoom, x, y, rotate, focus, ease}]` en el guion; los punch-ins en palabras
clave son automáticos. Cada escena acepta `transition: 'whip' | 'zoom' | 'slideUp' | 'iris' | 'lightWipe' | 'dipWhite'`
(con su sonido). Recetas de movimiento para escenas nuevas en `src/engine/motion.ts`.

**Loop invisible:** todo lo periódico usa el reloj de loop (número entero de ciclos en la duración), y el último tramo
interpola cada capa hacia su estado del frame 0.
