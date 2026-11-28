# Empaque: por qué esta audiencia hace clic (y cómo ganarle el clic a la competencia)

Datos: `study/packaging/2026-11-24/packaging.md` — 498 vídeos del nicho (YouTube API, últimos 180 días, MX), 191 analizables
(≥ 7 días). Rendimiento = vistas/día **descontando el tamaño del canal y comparando Shorts con Shorts y largos con largos**.
Muestra parcial: 5 de 20 búsquedas (oración por mis hijos, para dormir, corta, poderosa, salmo 91); `node scripts/packaging.mjs collect`
sigue mañana donde se quedó (la cuota de búsquedas se reinicia cada día) y `analyze` rehace la tabla.

## 1. Quién es y qué ya sabe (nivel de consciencia)
La audiencia **ya sabe el problema y ya sabe la solución**: le preocupan sus hijos, no duerme, teme por su casa, y ya cree que
orar es la respuesta. No hay que convencerla de orar. **Elige ENTRE oraciones.** Por eso gana el vídeo que:
1. le dice **exactamente qué hacer** (un ritual concreto, fácil, ya),
2. para **su** persona o **su** momento (mis hijos, mi casa, antes de dormir),
3. con un **resultado que se siente** (protección, bendición, paz en el hogar),
4. y que se siente **personal o especial** (para ti hoy, lo que hacen miles, lo que nunca debes saltarte).

## 2. Lo que mide el estudio (dentro de cada formato)
| rasgo del título | ALTO vs BAJO | lectura |
|---|---|---|
| **Instrucción ritual** ("Reza esta oración por tus hijos", "Antes de dormir, dile esto a Dios", "Pon esta… en tu casa") | 13 % vs 1 % | **la señal más fuerte**: el título es una instrucción, no una etiqueta |
| "Pon … en tu casa" | 4 % vs 1 % | ritual de hogar |
| Para la familia / el hogar | 19 % vs 14 % | a favor |
| Promesa de bendición / protección | 21–23 % vs 15–18 % | a favor |
| Momento concreto (antes de dormir, al despertar, hoy) | 13 % vs 9 % | a favor |
| Empezar con la palabra "Oración…" | 23 % vs 37 % | **en contra**: la etiqueta genérica ("ORACIÓN DE LA MAÑANA…") es mercancía |
| MAYÚSCULAS | 38 % vs 55 % de letras | **en contra**: gritar no gana |
| "poderosa", "milagro", "salmo X" | ≈ neutro | saturado: todos lo dicen |
| Nombrar la emoción (ansiedad, miedo) en el título | 0 % vs 7 % | **en contra** en títulos: lo implícito (el momento, la persona) funciona mejor |
Ojo: n pequeño (8 vídeos con instrucción ritual). Es una pista fuerte, no una prueba; se confirma con más datos y con nuestras pruebas.

## 3. Formatos probados (con ejemplos reales del grupo ALTO)
| formato | promesa en una línea | ejemplo real |
|---|---|---|
| **A. Ritual + persona** | "haz esto por los tuyos" | *Reza esta oración por tus hijos 🙏* — 4.0M (canal 34K) |
| **B. Ritual + momento** | "este es el momento exacto" | *Antes de dormir, dile esto a Dios 🙏* — 825K (canal 3K) |
| **C. Nunca sin…** (regla + número corto) | "lo que no te puedes saltar" | *Nunca te vayas a dormir sin decirle estas 4 cosas a Dios* — 7.6M · *Nunca olvides orar por estas tres cosas en la vida de tus hijos* — 1.3M |
| **D. Poner en casa** (ambiente, largo) | "deja que esto llene tu hogar" | *Pon esta música y deja que el Espíritu Santo llene tu hogar de paz* — 2.3M (canal 4K) |
| **E. Primera persona / súplica** | "esta es TU oración" | *Señor, hoy te presento la vida de mis hijos 🙏* · *Espíritu Santo, ven a mí 🕊️* — 2.5M |
| **F. Prueba social / curiosidad** | "lo que otros ya hacen" | *El Salmo 121 que miles oran para sentirse protegidos* — 1.3M · *La oración que hace Karol G todos los días…* — 4.5M |
| **G. Providencial** (en el gancho hablado, sobre todo) | "esto llegó a ti por algo" | nuestro "Espíritu Santo, guíame hoy" (62 % se quedó) |
Lo que pierde: *ORACIÓN DE LA MAÑANA DEL DÍA JUEVES 01 DE OCTUBRE*, *🙏 PADRE, PROTEGE A MIS HIJOS … / Oración Poderosa* (largos genéricos en mayúsculas), listas de himnos.

## 4. La fórmula de empaque
**[Instrucción] + [persona o momento] + [resultado que se siente]**, ≤ 9 palabras, minúsculas normales, 🙏 al final.
- Reza esta oración por tus hijos antes de que salgan de casa 🙏
- Antes de dormir, pon a tu familia en las manos de Dios 🙏
- Nunca dejes que tus hijos salgan sin esta bendición 🙏
- Pon esta oración en tu casa y deja que Dios la llene de paz 🕊️
- Dile esto a Dios por tu esposo esta noche 🙏
El tema de búsqueda (familia, hijos, dormir) va en el título; la etiqueta ("Oración de la noche") puede ir al final o en la descripción.

## 5. Miniatura (se procesa antes que el título) — MEDIDO
Datos: `study/packaging/2026-11-24/thumbs/` — 191 miniaturas públicas, etiquetadas a ojo (`codes.json`), 14 en portugués excluidas.
ALTO 42 / BAJO 81, dentro de cada formato. `node scripts/thumbs.mjs analyze` rehace la tabla.

| elemento | Shorts ALTO vs BAJO | Largos ALTO vs BAJO | lectura |
|---|---|---|---|
| **Cara humana en primer plano** (persona real o realista, se le ve la cara) | **44 % vs 9 %** | 50 % vs 41 % | la señal más fuerte en Shorts |
| **Frase-ritual escrita** ("Ora antes de comenzar tu día", "Pon estos cantos en casa", "No duermas sin orar") | 19 % vs 6 % | 15 % vs 4 % | gana en ambos |
| Emoción visible (llanto, alegría, asombro, gritar) | 6 % vs 3 % | 27 % vs 16 % | a favor en largos |
| Plantilla "Jesús al amanecer + título dorado" | 13 % vs 25 % | — | **mercancía**: el formato que todos copian rinde peor |
| Solo objetos (Biblia, café, velas) | 19 % vs 31 % | 12 % vs 8 % | flojo en Shorts |
| **MAYÚSCULAS** | 44 % vs 72 % | 46 % vs 69 % | **en contra** en ambos |
| **Números** ("3 Ave Marías", "20 minutos", "5 himnos") | 6 % vs 3 % | **8 % vs 35 %** | en contra en largos |
| **Silueta pequeña con brazos al cielo** | 0 % vs 9 % | **4 % vs 20 %** | en contra |
| **Fecha** ("24 NOV", "Jueves 01 Octubre") | — | **0 % vs 10 %** | en contra: caduca |
| Iconografía católica (Virgen, santos, altar) | — | 15 % vs 24 % | en contra en este mercado mixto |
Brillo, saturación y contraste casi iguales (ALTO un poco más claro): **lo que cambia es QUÉ hay, no el color.**
Muestra pequeña (16 Shorts ALTO): pistas fuertes para probar, no leyes.

### Receta de miniatura
1. **Una cara** en primer plano con emoción suave y verdadera: una madre orando por su hijo, una abuela con las manos juntas, alguien con lágrimas de alivio. (En Lumi, la cara de Lumi cumple: es una cara con emoción.)
2. **La frase-ritual** escrita grande, en minúsculas normales o tipo título (no TODO MAYÚSCULAS): *"Ora esto por tus hijos"*, *"No duermas sin decirle esto"*.
3. **Sin fecha, sin silueta lejana, sin "3 / 5 / 20"**, sin la plantilla de Jesús al amanecer que usa todo el nicho.
4. La luz dice el momento (luna = noche, dorado = mañana), pero la cara manda.
5. Diferénciate de la plantilla: si todos usan Jesús dorado, nuestra miniatura con una persona real orando ya destaca en el feed.

## 6. Cómo lo usamos
- Cada vídeo nuevo: 10 títulos con la fórmula → elegir 1 + 2 alternativas para "Probar y comparar" (largos).
- Shorts: el título del feed es la imagen + el título grande en pantalla → misma fórmula en el rótulo.
- Medir en `npm run stats` qué formato (A–G) gana en NUESTRO canal y ajustar.
