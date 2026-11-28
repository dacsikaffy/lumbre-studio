# Estudio de virales (hits vs flops)

Objetivo: encontrar qué tienen los vídeos que explotan que NO tienen los que se quedan cortos, **dentro del mismo canal**
(así se cancelan suscriptores, voz, antigüedad y costumbres del canal). Resultado: pistas para probar en nuestras publicaciones.

## Lote 1 (oraciones cortas verticales): 30 vídeos
- **3 canales** del nicho (oración/Shorts en español, imagen fija + voz). 4 si es fácil.
- Por canal **5 hits + 5 flops**, todos **Shorts de oración** (mismo formato: nada de clips, podcasts ni otros tipos).
- **Mismo periodo:** publicados en los **últimos 6 meses**. Nada de la última semana (todavía están creciendo).
- **Hit** = de los 5 con más vistas del periodo. **Flop** = de los 5 con menos vistas del mismo periodo (no hace falta que sean malos, solo los más bajos).

## Archivos
Carpeta `study/lote1/` con los vídeos nombrados:
```
video1_1_hit.mp4 … video1_5_hit.mp4, video1_6_flop.mp4 … video1_10_flop.mp4
video2_1_hit.mp4 …
```
(`videocha1_1_hit.mp4` también vale.)

## Datos por vídeo (en `study/lote1/videos.csv`)
`npm run study -- lote1 --init` crea la tabla con una fila por vídeo. Rellena:

| columna | qué | obligatorio |
|---|---|---|
| `title` | título exacto, con emojis | sí |
| `views` | vistas (número) | sí |
| `published` | fecha de publicación AAAA-MM-DD (o "hace 3 meses") | sí |
| `likes` | me gusta | si se ve |
| `comments` | comentarios | si se ve |
| `channel_subs` | suscriptores del canal (igual en todas sus filas) | sí, una vez por canal |
| `notes` | lo que te llame la atención (fijado, serie, etc.) | no |

Más: una **captura de la pestaña Shorts de cada canal** ordenada por "Populares" (y otra por "Más recientes") en `study/lote1/`.

## Correr
```
npm run study -- lote1
```
Mide duración, palabras, palabras/min, cuándo empieza la voz, tipo de gancho, CTA del cierre, brillo/saturación/calidez del
primer fotograma, cortes y % de imagen quieta, volumen y silencio (= hay o no música). Escribe en `study/lote1/out/`:
`compare.md` (hits vs flops por canal + lo que se repite en ≥ 2/3 de los canales), `transcripts.md`, `features.csv` y
`sheet-ch<N>.jpg` (primer fotograma: arriba hits, abajo flops). Claude lee eso + las imágenes y escribe las conclusiones.

## Reglas
- Solo para estudiar estructura. **No** se copian oraciones, imágenes ni títulos.
- 30–40 vídeos dan pistas, no pruebas: cada conclusión se prueba en nuestras publicaciones (`npm run stats`).
