# Oraciones cortas verticales — semana de prueba (14 Shorts)

**Formato** (`src/prayer/PrayerShort.tsx`): una imagen cálida con empuje lento, título fijo arriba (es lo que se ve en el feed),
la oración palabra por palabra en el centro, "Amén." al final. 1:30–2:30, 170–240 palabras, voz de Abel desde el fotograma 0.
**Por qué:** el formato ritual (oración de la mañana / de la noche) tiene millones de vistas en Shorts con la audiencia de Facebook
(mujeres, fe, familia, México). No compite con los cortos: es el motor de volumen y hábito diario.

## Apertura v2 (25-nov-2026): subir "se quedaron a mirar" del 56–60 % al 70 %

Diagnóstico de las 3 primeras (56.5 / 58.2 / 60.6 %): el primer segundo era un póster quieto (zoom 0.1 % por segundo) con DOS frases distintas a la vez: el título decía una cosa y la voz y el subtítulo otra. Además, las primeras palabras filtraban al público ("Si tienes hijos…", "Si esperas un milagro…"): quien no se ve ahí desliza en el segundo 1. La que más retuvo (60.6 %) abría con una frase universal ("No es casualidad que estés viendo esto").

Reglas para cada oración corta nueva:
0. **Título-promesa** (`titleStyle: 'promise'`): `big[0]` = la PROMESA en 2–4 palabras ("ORA POR TU FAMILIA", "DUERME EN PAZ"), enorme y en oro; `big[1]` = el contexto en una línea blanca pequeña ("Antes de salir de casa"). Se lee en un instante; una frase larga como título no se lee en 1 segundo.
1. **La primera frase hablada es EXACTAMENTE el título** (`titleSpoken: true`): sus palabras laten al sonar y no hay subtítulo debajo hasta la 2.ª frase.
2. **La segunda frase es universal**: "No es casualidad que estés escuchando esto." No filtres al público en los primeros 3 s; el "para quién" va después.
3. La cámara se mueve desde el fotograma 0 (alejamiento que revela la escena en 2.5 s), hay un barrido de luz cálida y polvo en la luz, la música entra entera desde el fotograma 0 y suena un brillo suave (`openSfx`). Todo esto es automático en PrayerShort.
4. El cierre es una declaración ("escribe: Confío").


## Reglas
- **Gancho providencial** en la primera frase hablada (≤ 12 palabras), distinto cada día: *"Si esta oración llegó a ti hoy, no es casualidad."*
  - Sí: "no es casualidad", "Dios sabía que hoy lo necesitabas", "esta palabra es para ti".
  - **Nunca:** "compártela o…", "si la ignoras…", "comparte para recibir tu bendición" (cadena / engagement bait de Meta, y manipula).
- Oraciones **escritas nuevas cada día** (nada de plantillas repetidas: regla de contenido no auténtico de YouTube).
- Versículos: citas cortas. Para textos largos de la Biblia usar Reina-Valera **1909** (dominio público).
- Cierre: "Amén." en pantalla + *"Escribe Amén y compártela con alguien que la necesite."* (declaración, no "comenta si…").
- Imagen: misma familia visual en las 14 (pintura cálida, luz suave) + **la vela de Lumbre** siempre en la escena. El tercio superior despejado para el título.
- Publicar: mañana **5:30 am**, noche **8:30 pm** (CST). YouTube Shorts + Facebook Reels + TikTok (etiqueta IA en TikTok).
- Medir a 72 h en `npm run stats` contra los cortos de relación y los cortometrajes: vistas, % que se quedó, % visto, seguidores por 1K.

## Prompt de imagen (Google Flow, 9:16)
> Vertical 9:16 warm cinematic painting, soft realistic light, gentle depth of field, peaceful and reverent. **SCENE: …** A small cream candle with a warm flame is part of the scene. The top 40% of the image is calm open sky or soft blurred background with no objects, for a title. No people, no hands, no text, no letters, no watermark.

## Las 14
| # | Cuándo | Título en pantalla (kicker / grande) | Gancho (primera frase) | Tema · versículo | SCENE (Flow) |
|---|---|---|---|---|---|
| 1 | Día 1 mañana | ORACIÓN DE LA MAÑANA / **Gracias, Dios** · *por un nuevo día* | "Si esta oración llegó a ti esta mañana, no es casualidad." | gratitud, entregar el día · Salmo 118:24 | sunrise over soft hills seen through an open wooden window, an open Bible and a cup of coffee on the sill |
| 2 | Día 1 noche | ORACIÓN DE LA NOCHE / **Entrégale** · *tus preocupaciones* | "Dios sabía que esta noche ibas a necesitar escuchar esto." | soltar la ansiedad antes de dormir · 1 Pedro 5:7 | bedside table at night, open Bible, a window with a crescent moon and stars, soft blue and amber light |
| 3 | Día 2 mañana | ORACIÓN DE LA MAÑANA / **Protégeme** · *hoy, Señor* | "No llegaste aquí por accidente: esta oración es para ti." | protección · Salmo 91:1-2 | early morning mist over a quiet road through green fields, golden sun rays |
| 4 | Día 2 noche | PARA DORMIR EN PAZ / **Duerme** · *en paz* | "Si no puedes dormir y encontraste esto, Dios te está hablando." | paz · Salmo 4:8 | a cozy bed by a rainy window at night, warm lamp glow |
| 5 | Día 3 mañana | DIOS PRIMERO / **Mi día** · *en tus manos* | "Antes de empezar tu día, Dios quiere decirte algo." | rendir planes · Proverbios 16:3 | a desk by a sunny window with a notebook and open Bible, morning steam from a mug |
| 6 | Día 3 noche | ORACIÓN DE LA NOCHE / **Perdóname,** · *Señor* | "Esta oración te encontró por una razón." | examen del día, perdón · 1 Juan 1:9 | a small chapel corner at night with candles and a wooden cross, soft glow |
| 7 | Día 4 mañana | ORACIÓN POR MI FAMILIA / **Bendice** · *mi hogar* | "Dios puso esta oración en tu camino por los tuyos." | familia · Josué 24:15 | a warm family kitchen at sunrise, bread on the table, light through lace curtains |
| 8 | Día 4 noche | POR MIS HIJOS / **Cuídalos** · *mientras duermen* | "Si tienes a alguien a quien amas, esta noche ora conmigo." | hijos / seres queridos · Salmo 127:3 | a child's quiet bedroom at night with a night light and stars on the ceiling (no child visible) |
| 9 | Día 5 mañana | ORACIÓN DE PROVISIÓN / **Abre** · *puertas hoy* | "Hoy no viste esto por casualidad: Dios va delante de ti." | trabajo, provisión · Filipenses 4:19 | a wooden door slightly open with golden morning light pouring through |
| 10 | Día 5 noche | CUANDO NO PUEDO DORMIR / **Calma** · *mi mente* | "Si son más de las once y sigues despierto, esto es para ti." | insomnio, pensamientos · Isaías 26:3 | a calm lake at night reflecting the moon, a candle on a wooden dock |
| 11 | Día 6 mañana | CONTRA LA ANSIEDAD / **No temas,** · *Dios está aquí* | "Dios sabía que hoy despertarías con este peso." | ansiedad · Isaías 41:10 | a sunflower field at sunrise, soft mist, warm light |
| 12 | Día 6 noche | ORACIÓN DE SANIDAD / **Sana** · *mi corazón* | "Si tu corazón está cansado esta noche, no llegaste aquí por error." | heridas, sanidad · Salmo 147:3 | a window at dusk with rain drops, a candle and a small potted plant |
| 13 | Día 7 mañana | DOMINGO / **Este es el día** · *que hizo el Señor* | "Este mensaje te encontró en el día correcto." | gozo, alabanza · Salmo 118:24 | a small white church on a hill at sunrise, wildflowers |
| 14 | Día 7 noche | GRACIAS POR ESTA SEMANA / **Gracias,** · *Señor* | "Antes de cerrar esta semana, Dios quiere que escuches esto." | gratitud y descanso · Mateo 11:28 | a porch at sunset with a rocking chair, a blanket and an open Bible |

## Producción de cada una (~10 min tuyos)
1. Guion (lo escribe Claude) → `src/data/prayerShorts/<id>.ts`.
2. Voz en ElevenLabs (Abel, velocidad ~0.95) → `narration/raw/<id>.mp3`.
3. `npm run tighten -- narration/raw/<id>.mp3 public/<id>.mp3 --gap 0.55 --paragraph 0.9` → `npm run narration -- public/<id>.mp3 <id>`.
4. Imagen de Flow → `public/prayer/<id>.png`.
5. Render: `npx remotion render <Id> out/prayer/<id>.mp4` → máster −14 LUFS.

## Prueba A/B de empaque (2026-11-24)
| | A (#2 "Espíritu Santo, guíame hoy") | B (#3 "Antes de dormir, ora esto por tus hijos") |
|---|---|---|
| Título en pantalla | condensado, TODO MAYÚSCULAS | frase-ritual en minúsculas normales (titleStyle 'ritual') |
| Imagen | figura pequeña de rodillas en una colina | **cara en primer plano**: madre orando junto a la cama de su hijo, noche cálida |
| Gancho hablado | "No es casualidad que estés viendo esto…" | "Si tienes hijos, no te duermas esta noche sin orar esto por ellos." |
| Franja | 12:00 pm | **8:30 pm** |
Métrica principal: **% "se quedaron para mirar"** (lo decide el primer fotograma). Secundarias: vistas a 24 h y 72 h, % visto, me gusta, suscriptores.
Límite: cambian también el tema (familia vs Espíritu Santo) y la franja (mediodía vs noche). Es una primera lectura del empaque B; repetir B a las 12:00 y A de noche antes de concluir.

## Franjas fijas de YouTube Shorts (CST, desde 2026-11-25)
| franja | qué | por qué |
|---|---|---|
| **6:00 am** | oración de la mañana (el día, la familia, el trabajo) | la primera prueba cae 6–9 am, cuando "hoy" y "antes de salir de casa" son urgentes |
| **12:00 pm** | oración para cualquier hora (milagro, Espíritu Santo, protección) o Lumi en días alternos | hora de comida; franja de #2 |
| **7:30 pm** | oración de la noche (dormir, hijos, paz) | la primera prueba cae 7:30–10 pm, antes de dormir |
Máx. 3 Shorts/día. Franjas FIJAS para poder comparar. #3 (hijos, noche) se publicó a las 7:30 pm.

### 2026-11-25
- 6:00 am — #4 "Antes de salir de casa, ora esto por tu familia" (familia/hogar, oportunidad n.º 1)
- 12:00 pm — #5 "Si esperas un milagro, ora esto hoy" (empaque B en la franja de #2: completa la prueba A/B)
