# Short · «Las dos hogueras» (Pedro) — from «Así murieron los 12 apóstoles»

A standalone story Short (not a clip of the long-form): one character, one twist, one archaeological payoff.
Script: `guiones/short-pedro-dos-fuegos.txt` (check-script --tiktok-long --story: all green except the loop
heuristic, kept on purpose: "…Porque hasta Pedro…" → "Negó a Jesús tres veces…" reads as one sentence, nothing repeats).

- Format: 1080×1920, 60 fps, ≈ 63–66 s (keep it over 60 s for TikTok), one master for every platform.
- Hook (frame 0): "Negó a Jesús tres veces… y Jesús le preparó el desayuno." Kinetic title, ≤ 8 words on screen.
- Twist (85 %): "Esta vez, no negó a Jesús." Payoff: the wall «ΠΕΤΡ ΕΝΙ» — "Pedro está aquí".
- Rules kept: no death shown or described (only the Quo Vadis line); Jesus only from behind or in light;
  comment = declaration "Yo no lo niego"; no link pills; TikTok "AI-generated" label on upload.

## The visual idea: two fires
The whole Short is built on one rhyme: the fire where Pedro denied Jesus and the fire where Jesus restored him
(John uses the same rare word, ἀνθρακιά, for both: Jn 18:18 and 21:9).
1. Frame 0: split screen, night fire above (Pedro's frightened face, tb-pedro-fuego) and dawn fire below (5-02 brasas),
   hook between them, camera already moving, hit on frame 0, punch cut < 1 s.
2. Denials: three red tally marks slam in, one per "No lo conozco" (+ the rooster).
3. Anthrakiá: match cut night fire → dawn fire in the same spot of the screen, the Greek word burns in gold with embers.
4. "¿Me amas?" ×3: the three red tallies turn gold one by one. Same marks, now forgiven.
5. Rome: red fire, the figure in light, Pedro turns (the panel flips direction).
6. Payoff: letters scratched into the red wall, translation stamped; comment bubble types "Yo no lo niego".

## Shot list (all images already in public/longform/apostoles)
| Beat | Line | Image | Motion / FX |
|---|---|---|---|
| 0.0 | Negó a Jesús tres veces… | tb-pedro-fuego + 5-02 (split) | push-in, embers, hit |
| 2 | Esa noche, junto a un fuego | 2-01 patio | parallax, fire flicker |
| 5 | "Tú también estabas con él" | 2-02 muchacha (cut 2-03) | bubble, breakout |
| 8 | "No lo conozco" ×3 · gallo | 2-03 / 2-04 gallo | 3 red tallies, rooster SFX, whip |
| 12 | llora como nunca · esa no fue la última vez | 2-05 llora | slow push, fire dies |
| 18 | vuelve a pescar · alguien en la orilla | 5-01 orilla | dawn light, mist |
| 23 | fuego de brasas, pescado y pan | 5-02 brasas | match cut from 2-03 fire |
| 27 | anthrakiá · la misma palabra | greek node (gold) | word burn, embers, both fires side by side |
| 33 | "Pedro, ¿me amas?" ×3 | 5-03 meamas | tallies turn gold 1-2-3 |
| 40 | tardó treinta años… | 5-04 incendio | year counter 33 → 64 |
| 43 | Roma arde · huye por la Vía Apia | 5-07 huye | red light, camera drift |
| 46 | alguien en sentido contrario | 5-08 alguien | light bloom |
| 49 | "Señor, ¿adónde vas?" | 5-09 adonde (cut) | breakout, tear glint |
| 53 | Pedro dio la vuelta · no negó a Jesús | 5-10 vuelta | panel flip, music lift, twist hit |
| 57 | bajo el altar · "Pedro está aquí" | 5-13 excava → wall node 5-14 | flashlight, letters scratch in |
| 63 | Escribe «Yo no lo niego». Porque hasta Pedro… | wall + comment bubble | typed comment, cut to frame 0 |

## Production
1. ElevenLabs (same voice as the long-form), the text below as ONE paragraph. Also one SFX: a rooster crowing at dawn
   (none in the library).
2. `narration/raw/short-pedro.mp3` → tighten (default 1.05; use --speed 1 if it lands under 61 s) → Whisper.
3. New composition `src/shorts/pedro-dos-fuegos/` reusing the apóstoles look, nodes (greek, wall) and assets; the
   shared engine and the long-form stay untouched. Captions: center layout, kinetic hook.
4. Mix (fire beds, embers, rooster, sea, Rome, wall scratches) to −14 LUFS / −1 dBTP; npm run qa (first second,
   still % ≤ 25).
5. Upload: YouTube Short with "related video" → the long-form; TikTok + FB with the AI label; pinned comment
   "¿Tú lo niegas? Escribe: Yo no lo niego 👇".

## ElevenLabs text
Negó a Jesús tres veces… y Jesús le preparó el desayuno. Esa noche, Pedro se calienta junto a un fuego. Una muchacha lo señala. "Tú también estabas con él". "No lo conozco." Otra vez. Y otra. Y canta el gallo. Pedro sale y llora como nunca. Pero esa no fue la última vez que vio ese fuego… Días después vuelve a pescar. Toda la noche, nada. Al amanecer, alguien lo espera en la orilla. Junto a él, un fuego de brasas, con pescado y pan. Juan usa una palabra griega para ese fuego: anthrakiá. Es la misma del fuego donde Pedro lo negó. Y Jesús le pregunta: "Pedro, ¿me amas?" Una vez. Dos. Tres. Una por cada vez que lo negó. Pero la respuesta de verdad tardó treinta años… Roma arde. Pedro, ya viejo, huye de noche por la Vía Apia. Y alguien camina en sentido contrario. "Señor, ¿adónde vas?" "A Roma, a que me crucifiquen otra vez." Pedro dio la vuelta. Esta vez, no negó a Jesús. Siglos después, bajo el altar de San Pedro, encontraron un muro. Decía: "Pedro está aquí". Escribe «Yo no lo niego». Porque hasta Pedro…
