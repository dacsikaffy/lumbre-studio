# Motor de demanda: qué quiere ver la gente (antes de hacer el vídeo)

Idea: quitar la adivinanza. Antes de producir, cada tema debe tener **demanda medida** (la gente lo busca) y
**prueba de que puede explotar** (vídeos que superan a su propio canal). Lo que hacemos después solo mejora el empaque.

## Cómo lo hacen los que lanzan canales que llegan a millones desde cero
1. **No eligen temas: los encuentran.** Buscan *outliers*: vídeos que hicieron 10–100× lo normal de su canal
   (sobre todo canales pequeños). Eso prueba demanda del TEMA, no del creador.
2. **Empaque primero.** Escriben 10–20 títulos y la miniatura antes de producir; si el título no da ganas de tocar, no se hace.
3. **Copian el formato, cambian el empaque y la marca.** "Lo mismo que ya funcionó, pero mejor o distinto" (nosotros: Lumi, los cortos de papel, la estética propia).
4. **Volumen al empezar** (diario o más): cada vídeo es un dato; aprenden en semanas, no en meses.
5. **Cada éxito se convierte en serie** (5–10 variantes del mismo gancho / tema) hasta que deja de funcionar.
6. **Calendario:** aprovechan picos previsibles (Semana Santa, 10 de mayo, Navidad, Año Nuevo, regreso a clases).
7. **Herramientas:** el autocompletado de YouTube, la pestaña **Investigación** de YouTube Studio (búsquedas y "vacíos de contenido" de TU audiencia), Google Trends, y de pago vidIQ / TubeBuddy / 1of10 / Viewstats (outliers y estimaciones de volumen).

## Las 5 capas del motor
| capa | fuente | qué responde | estado |
|---|---|---|---|
| 1. Demanda de búsqueda | autocompletado de YouTube (MX, US, CO, HN) | ¿qué buscan y con qué palabras exactas? | ✅ `npm run demand` |
| 2. Prueba de explosión (outliers) | YouTube Data API v3 (clave gratuita) | ¿qué temas/títulos superan 10× a su canal en los últimos 90 días? ¿quién compite? | por construir (necesita clave) |
| 3. Lo que piden en comentarios | API: comentarios de los vídeos top | "oración por mi hijo enfermo", "haz una de…": peticiones literales | por construir (misma clave) |
| 4. Estacionalidad | Google Trends + calendario | ¿cuándo sube cada tema? | por construir (manual primero) |
| 5. Decisión + aprendizaje | demanda × prueba × encaje con nuestros formatos × resultados propios (`npm run stats`) | **la lista semanal de qué hacer** | por construir |

## Capa 1 (hecha): `npm run demand`
`node scripts/demand.mjs [--gl MX,US,CO,HN] [--seeds archivo.txt] [--deep]` → `study/demand/<fecha>/demand.md`
(ranking de búsquedas y de temas), `queries.csv`, `raw.json`. Repetir cada mes: lo que sube o baja es tan útil como el ranking.

## Capa 2–3: qué necesito de ti
Una **clave de YouTube Data API v3** (gratis; 10.000 unidades/día ≈ 80–90 búsquedas + estadísticas al día):
1. console.cloud.google.com → proyecto nuevo → "APIs y servicios" → habilitar **YouTube Data API v3**.
2. "Credenciales" → "Crear credencial" → **Clave de API** → restringirla a YouTube Data API v3.
3. Pégala en `.env` como `YOUTUBE_API_KEY=...` (nunca en el chat ni en el código).

Con eso el motor, para cada búsqueda top: vídeos de los últimos 90 días en MX/US/CO, vistas, fecha, suscriptores del canal →
**puntuación outlier** (vistas ÷ suscriptores y ÷ vistas típicas del canal), **velocidad** (vistas/día), saturación (cuántos
canales grandes), patrones de título de los outliers, y las peticiones más repetidas en sus comentarios.

## Reglas
- La demanda dice QUÉ; nuestro sistema de pruebas dice CÓMO. Un tema con demanda pero sin outliers recientes = saturado o en declive.
- Nunca copiar títulos/oraciones literalmente: copiar la intención, no el texto.
- Revisar el mapa una vez al mes, decidir la lista una vez por semana.
