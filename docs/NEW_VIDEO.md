# Cómo hacer un video nuevo

Tres comandos y un archivo de datos (más una revisión del guion ANTES de pagar la locución).

```
npm run check-script -- guiones/why-wait.txt   → duración, gancho, re-gancho y cierre (cambiar texto es gratis)
npm run new-video -- WhyWait public/narration3.mp3 guiones/why-wait.txt listicle
npm run dev                      → Studio → carpeta Videos → WhyWait (ajustar escenas)
npm run make -- WhyWait          → render + master + QA + miniatura
```

## 1. `new-video` (borrador automático)

Entrada: la locución (mp3/wav) y el guion en texto plano, con **una línea en blanco entre párrafos**.

Hace:
- Guarda el original en `narration/raw/<id>.mp3` y lo **tensa** (silencios muertos → pausas de 0.35 s, voz desde el frame 0, final seco; ver `CLAUDE.md`) a `public/<id>.mp3`. Opciones: `--speed 1.05`, `--paragraph 0.5`, `--no-tighten`.
- Analiza ESA versión con Whisper → `src/data/narration/<id>.json`.
- Divide el guion en **secciones** (párrafos, partidos en frases de ≥ 7 palabras). Cada sección = una escena.
- Detecta los **puntos de la lista**: párrafos que empiezan por *Primero, Segundo, Tercero… / Uno, Dos… / 1.* (también "Y tercero").
  Cada uno da una moneda del HUD; el HUD se queda hasta el loop (solo un `outro: true` explícito lo quita). El cierre (`cta`) sale con `continue: true`: sigue la escena del último punto, sin repaso ni transición.
- Elige una **[palabra clave]** por sección (primero palabras "de peso": rompe, traición, promesa, rescate, corazón…; si no, la más larga).
- Inserta cortes de subtítulo `|` tras comas y finales de frase (nunca tras cláusulas de 1–2 palabras).
- Escribe `src/data/videos/<id>.ts` y lo registra en `src/data/videos/index.ts`.

El borrador ya se ve y se escucha: escenas con personajes y poses, mundos rotando, transiciones, monedas,
subtítulos con tiempos reales, cámara suave, loop y ducking de la música.

## 2. Terminar el archivo del video

```ts
export const whyWait = defineVideo({
  id: 'WhyWait',
  template: 'listicle',          // listicle | story | contrast | verse
  narration: 'narration3.mp3',
  text: `
#hook ¿Por qué Dios te hace [esperar]? |
#p1 Primero: la espera te [prepara] | ...
`,
  sections: [
    {id: 'hook', env: {mood: 'sunset'}, scene: ({kw}) => ({actors: [...]})},
    {id: 'p1', point: 'La espera prepara', verse: 'Isaías 40:31', env: {mood: 'dawn'},
      metaphor: {name: 'seedGrows', at: 'prepara'}},
    {id: 'p2', point: '…', narrative: {name: 'journey', at: 'camino'}},
    {id: 'cta', transition: 'iris'},
  ],
});
```

Por sección (todo opcional salvo `id`):

| Campo | Qué hace |
|---|---|
| `env` | Mundo: `{mood, particles, props, light}` (15 moods). Sin él rota los de la plantilla. |
| `metaphor` | Una de las 29 metáforas; `at` = palabra que dispara el momento clave (`to` = segunda palabra si la tiene). |
| `narrative` | journey, confrontation, miracle, revelation (historias; trae su propio mundo). |
| `scene` | Escena propia: `({kw, length}) => ({actors, items, effects})`. `kw('palabra')` = segundo LOCAL de esa palabra en la sección (`kw('mejor', 2)` = la segunda vez). |
| `point` | Texto de la moneda: la sección es un punto de la lista. |
| `outro` | Aquí desaparece el HUD (solo si lo pones; por defecto sigue hasta el loop). |
| `continue` | Sin escena nueva: la anterior sigue corriendo (para el cierre: un repaso o un corte avisa de que terminó y la gente se va). |
| `verse` | Píldora del versículo; secciones seguidas con el mismo se funden. |
| `transition` | crossfade, whip, zoom, slideUp, iris, lightWipe, dipWhite, o `'none'` (corte dentro del mismo plano). |
| `lead` | Adelanta el corte respecto a la primera palabra (s, por defecto 0.15). |

**Posición de textos (`layout`)**: por defecto `'center'`: subtítulos centrados en y 1240 (tercio medio-bajo, 66 px,
820 px de ancho, con fondo oscuro suave), fuera de la barra superior de TikTok y por encima de usuario/descripción;
la cita bíblica sube arriba (y 250). `'classic'` = subtítulos arriba (y 220) y cita abajo (videos 1–3).
Revisar en Studio → Revision → `Layout-Center` (con las zonas de interfaz superpuestas).

Por video: `music`, `cast` ('modern' / 'robe'), `layout`, `captionStyle`, `captionAccent`, `camera` (claves extra,
se mezclan con la cámara automática), `loop`, `thumbnailAt` (segundo para la portada), `thumbnailTitle`
(las `[palabras]` van en la caja azul).

**Poses de rodillas:** `pose: 'kneelPray'` se lee mejor con `view: 'profile'` (muslo vertical, rodilla en
el suelo, tibia tumbada detrás, manos juntas delante del pecho). De frente también se arrodilla con las
dos rodillas, pero la silueta es más ambigua. En perfil, las poses con los brazos doblados (pray, think,
hug, grieve…) doblan hacia delante.

### Profundidad y acabado (Fase 2, automático)

| Pieza | Qué hace | Cómo se apaga |
|---|---|---|
| Paralaje | Cada capa del mundo tiene profundidad: con el zoom de cámara y el dolly, el cielo casi no se mueve (Z^0.15), lo lejano poco (Z^0.45), la bruma y las paredes algo más; suelo y personajes enteros. Dentro de cada escena el fondo deriva despacio hacia un lado. | — (`src/environment/depth.tsx`) |
| Bokeh | Orbes de luz desenfocados del color de la luz del mundo, DELANTE de los personajes, cerca de los bordes; se mueven más que nada al hacer zoom. | `env: {bokeh: false}` |
| Bloom | Halo de la fuente de luz (sol, luna, ventana) en el etalonaje. | `env: {grade: false}` |
| Contraste y color | +6% contraste, +10% saturación en la imagen (no en la interfaz). | `MainCanvas.tsx` |
| Props de cristal | Paloma (dorada, luz interior), móvil (pantalla que ilumina) y puerta (marco de luz) en el estilo del canal. | — |

Coste: ~5% más de tiempo de render.

### Sonido y actuación (Fase 1, automático)

| Pieza | Qué hace | Campo |
|---|---|---|
| Música por video | Si no se da `music`, se elige una pista de la biblioteca según la plantilla y el id (no se repite la misma en todos), con su ganancia igualada. | `music` |
| Dinámica de la música | Sube al impacto del re-gancho y se hunde bajo su frase; casi silencio justo antes de la frase clímax + succión inversa que acaba en la palabra; crece después. | `climax: 'palabra'` (por defecto la última [clave] del último punto), `climax: false` |
| Room tone | Una cama ambiente por mundo (noche, amanecer, interior, desierto…), ~23 LU bajo la voz, cruzada entre escenas. | `noAmbience: true` en el script |
| Actuación | El actor principal (índice 0) reacciona a cada [clave]: asiente, se inclina y su luz interior late. Los cambios de pose llevan anticipación y un leve overshoot. | `react: {off: true}` o `react: {actor: 1}` en la escena |
| SFX nuevos | `ui.typing` (burbuja de comentario), `ui.send` (paloma/compartir), `drop.sub` (re-gancho), `climax.suck`. | — |

ElevenLabs Music (`npm run music:gen`) necesita un plan de pago en la API; con el plan gratis responde 402.

### Retención (activo por defecto en videos nuevos)

| Pieza | Qué hace | Campo |
|---|---|---|
| Gancho del frame 0 | Título CORTO cinético: la primera cláusula (≤ 8 palabras) aparece palabra a palabra con la voz (la primera ya en el frame 0) y debajo siguen los subtítulos; golpe + sacudida en el frame 0. La miniatura usa el `thumbnailTitle` completo. | `hook: false` lo quita; `hook: {style: 'full'}` = frase entera de golpe (solo videos viejos); `maxWords` |
| Re-gancho | En el último punto (si hay ≥ 2): subida 1 s antes, impacto + punch de cámara, y un sello ámbar 1.8 s. | `rehook: 'La que más importa'` (texto), `true` (sin sello), `false` |
| Revisión del guion | `check-script`: 25–35 s para TikTok (≈ 2.9 palabras/s tensado), gancho ≤ 14 palabras con curiosidad, frase de re-gancho antes del último punto, pregunta al final. `new-video` lo ejecuta solo con la duración real. | — |

Vista previa: Studio → Revision → `Retention-Preview` (video 3 con todo activado).

### Plantillas

| Plantilla | Elenco | Música | Transiciones | Subtítulos | Para |
|---|---|---|---|---|---|
| `listicle` | moderno | hope | iris, zoom, whip, slideUp, lightWipe | figma | "3 señales…", "5 cosas…" |
| `story` | túnica | wonder | crossfade, dipWhite, lightWipe | glow | historias bíblicas |
| `contrast` | moderno | tension | whip, slideUp | highlight | "lo que el mundo dice vs. lo que Dios dice" (`side: 'wrong' \| 'right'`: tormenta vs. amanecer) |
| `verse` | moderno | wonder | crossfade, lightWipe, dipWhite | underline | explicar un versículo |

Ejemplo completo: `src/data/videos/godClosesDoorTemplate.ts` (el video 2 rehecho con la plantilla; mismos cortes que el original).

## 3. `make`

- `npm run make -- WhyWait --draft` → media resolución, rápido, sin master (para revisar).
- `npm run make -- WhyWait` → `out/why-wait.master.mp4` (-14 LUFS), QA en consola + hoja de contactos en `out/qa/`, miniatura en `out/thumbs/WhyWait.png`.
- `npm run make -- WhyWait --lowmem` → render por tramos si Chrome se queda sin memoria.
- `npm run thumb -- WhyWait` → solo la miniatura.

El render usa la GPU (`--gl=angle`, en `remotion.config.ts`): ~2.2× más rápido que por software en este
equipo, misma imagen. Un video de ~65 s tarda ≈ 50 min (antes ≈ 1 h 50).

## Retención: relevo del gancho y cierre (nov-2026)

En FB todos los reels perdían 15–20 % en **0:04–0:05** (el gancho cede al primer punto) y caían fuerte al **entrar el cierre** (0:22–0:25).
- **Relevo** (automático, `handoff: false` lo quita): el primer corte tras el gancho es un latigazo (`whip`, salvo que la sección elija otra) con punch de cámara 1.1 → 1. Si el gancho dice el número ("estas 3 cosas"), la fila de monedas sale en esa palabra (bucle abierto visual).
- **Guion**: del gancho al "Uno:" en ≤ 5 s, con un bucle abierto colgado del gancho ("…y la última casi nadie la nota"). `check-script` lo revisa.
- **Cierre**: ≤ 11 palabras, una declaración ("Si lo recibes, escribe Confío, y envíaselo a esa amiga, porque…"), sin repaso de los puntos, sobre la escena del último punto (`continue: true`).

## Ritmo visual (nov-2026)

- **Reencuadres** (automáticos en layout 'center'; `reframe: false` los quita): en cada bloque de subtítulos nuevo (≥ 1.4 s del anterior) la cámara salta en ~0.2 s a otro encuadre (amplio ↔ cerrado). No se aplican donde el video tiene `camera` propia ni alrededor del re-gancho.
- **`npm run qa`** mide el % del tiempo en tramos de > 2 s en los que la imagen (sin subtítulos) no cambia (`scripts/lib/motion.mjs`). Objetivo ≤ 25 %. Antes: 28–83 %. Ajustes: `MOTION_BEAT` (umbral, 8) y `MOTION_MAX_GAP` (2 s).
- **Velocidad**: `new-video` tensa a 1.05 por defecto; `--speed 1` si la lectura ya es rápida.
