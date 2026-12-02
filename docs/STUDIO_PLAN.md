# Studio plan: Toon Glass + 3D (Dec 2026)

Goal: videos that look like they came from an animation studio. The order and the reasons are in the 2026-12-02 conversation. In short: **acting and shot design first, sets as their fuel, sound as the cheapest big win**.
We build all the phases before the next video.

| Phase | What | Status |
|---|---|---|
| C | Sound design for 3D videos | ✅ done (2026-12-02) |
| A | Acting: walking through the world, action library, interactions, props in hand, 3/4 view | ✅ done (2026-12-02) |
| B | Shot language: object close-ups (phone screen, hands), shot presets, fast draft render | ✅ done (2026-12-02) |
| D | World: 8 sets with variants, background people, weather and light kits | ✅ done (2026-12-02) |
| E | Polish: real shadows, bloom, grading, seated pose, occlusion, textures | in progress |
| F | Speed: cloud render cost, GPU render on the PC | in progress |

## Phase C, sound (done)

`src/world3d/sound3d.tsx`, mounted automatically by `Video3D`. Nothing is written by hand; everything comes from the shots:
- **Ambience per set,** continuous while the set doesn't change, with fades when it does:
  - living room: a ticking clock + night wind
  - memory: a low drone + distant laughter
  - park: birds + breeze
- **Foley per action,** detected by sampling each shot's cast:
  - footsteps synced to the walk cycle (wood or gravel, by set)
  - fabric on pose changes; sofa creak on sitting or standing; a soft thump on kneeling
  - phone vibration when the phone comes out; breath on sad and crying expressions
  - shine and light-rise when the light within or the emotion fill rises
- Character sounds get quieter with distance from the camera. Sounds of the same kind within 0.5 s merge, so they don't stack.
- **Transitions:** whip → whoosh; flash → shine + low hit; dissolve → soft reverse swell.
- **Room:** a wet layer of the narration (early reflections, `public/<id>.room.mp3`). Its level depends on the set: strong indoors, very little outdoors, dreamy in memories.
- **2D scene sounds are switched off in 3D videos** (`collectEvents(..., {world3d: true})`). The 2D scenes aren't shown, so their sounds would have played over the wrong picture.
- **Levels:** `public/audio/sfx/mix3d/` holds levelled copies: beds at −24 LUFS, effects at −20, short sounds peak-normalised to −4 dBFS. Two library files (`sv-roce-tela`, `sv-respiracion`) peak at −42 and −35 dBFS, which is almost silent, so they're not used.
- **Result on «Lo que Dios vio»:** pauses are 1.5–4 dB fuller with room tone and effects, the voice is unchanged, QA is all green. See `deliveries/2026-12-02-lo-que-dios-vio/sonido-antes-despues.mp4`.
- **New sounds made with ffmpeg** in `public/audio/sfx/gen3d/` (no ElevenLabs needed): phone buzz, sofa creak, single footsteps.

**Room layer for a new video:** generate it after tightening the narration:
```
ffmpeg -i public/<id>.mp3 -filter_complex "[0]asplit=4[a][b][c][d];[a]adelay=23|23,volume=0.42[a1];[b]adelay=41|41,volume=0.3[b1];[c]adelay=67|67,volume=0.22[c1];[d]adelay=103|103,volume=0.15[d1];[a1][b1][c1][d1]amix=inputs=4:normalize=0,lowpass=f=3200,highpass=f=180" -ac 2 public/<id>.room.mp3
```
Then pass it as `roomTrack` in `src/world3d/videos3d.tsx`.

**Fast audio iteration:** `RENDER_CONCURRENCY=4 npx remotion render <Id> out/mix.wav --codec=wav --scale=0.1` takes about 2.5 min, versus 9 at full scale. Mux the result under the existing picture with ffmpeg, then `node scripts/master.mjs`.

## Phase A, acting (done)

Demo: `World3D-Acting-Test` (14 s): Mateo walks in, sits down with a mug, stands up, crosses the room, puts a hand on Sofía's shoulder, and they hug. Sofía walks toward the camera, wipes a tear and covers her face.

- **Walking** (`src/world3d/acting.ts`, `walkPath`): a path on the floor at a set speed, with eased start and stop. The walk-cycle phase comes from the distance covered, so feet don't slide.
  - The stage picks the side (flip) and the view automatically: profile if the character crosses the frame, front if they walk toward or away from the camera.
  - In front view, the feet lift in turn instead of gliding.
- **Continuous transitions:** `sit` and `kneel` from 0 to 1 blend the skeleton and the front-view legs, so there are no jumps. `ramp()` animates any value with anticipation and overshoot. `turnAround()` turns the character with a squash.
- **New poses:** `coverFace` and `wipeTear` (the hands reach the face, with arms stretching slightly in cartoon style, and draw over the features), `armsCrossed`, `handsHips`, `handHeart`, `leanIn`, `slump`.
- **Interaction:** `reach: {to, part, hand}` sends a hand (IK) to the other character's shoulder, hand, back or head. A hug is both characters touching the other's back with both hands, plus a lean. Characters need a `name`.
- **Props in hand:** `holding: 'mug' | 'bible' | 'letter' | 'ringBox' | 'flower'`, plus the existing `phone`.

- **3/4 view** (`view: 'threeQuarter'`): the body is turned about 45° toward +x.
  - The face, clothing opening, scarf and hair shift toward the near side.
  - The far shoulder and arm tuck behind the torso, and only the near earring shows.
  - Sheet: `Cast-Sheet` with `{"sheet":"threeQuarter"}`.
- **Automatic view** in `Stage3D`: with `facing` set and the character standing still, the view comes from the angle between where they face and the camera: front (< 28°), 3/4 (< 68°) or profile.

**Known limits:**
- With both hands on the face, "cover face" reads a bit like binoculars.
- In a hug, the character behind is mostly hidden, because both are flat billboards with no real 3D overlap. Phase E (occlusion) improves this.

## Phase B, shot language (done)

Demo: `World3D-Shots-Test` (25 s, no narration, with automatic sound). The story is told only through angles and close-ups: establishing shot → phone (message, reply, typing… stops, "Visto") → close-up → 2:00 a.m. clock → high angle (alone) → Bible (Salmo 34:18 underlines itself) → low angle (she gets up, light within) → two-shot → over Mateo's shoulder → final close-up.

- **Shot presets** (`src/world3d/shots.ts`): each one frames itself from the characters' foot positions and always carries a slow move.
  - `wide`, `twoShot`, `ots(over, on)`, `closeUp`, `lowAngle`, `highAngle`
  - The over-the-shoulder shot is placed perpendicular to the line between the two characters, opening toward the audience, with focus on the far character.
- **Object close-ups** (`src/world3d/Inserts.tsx`, `insert` on a shot): full frame over the same set, blurred.
  - `phoneChat` (incoming and sent messages, "escribiendo…", "Visto ✓✓"), `missedCall` (vibrating), `clock` (2:00), `ring`, `bible` (verse underlined in gold), `letGo` (hands letting go)
  - Their sounds come automatically: message pop, send swoosh, typing, buzz, clock tick, page turn.
- **Back view** (`view: 'back'`): the back of the head with hair, no face, closed clothing. `Stage3D` picks it automatically when a character faces away from the camera (> 125°). Front, 3/4 and profile are also automatic.
- **Draft:** `npm run make -- <Id> --draft` now also skips motion blur, focus blur and grain in 3D videos (`REMOTION_DRAFT=1`), on top of half resolution.

## Phase D, set library (done)

Contact sheet: `deliveries/2026-12-02-studio/sets-contact-sheet.jpg`. Reel: `World3D-Sets-Reel` (one moving shot per set, with ambience).
Latin American touch kept light: terracotta and hydraulic-tile floors, Talavera tiles, iron window grilles, woven striped fabrics, pastel houses, bougainvillea, plain wooden crosses (no saints).

| Set (`set`) | Variants (`variant`) | Use for | Anchors |
|---|---|---|---|
| `living` | `night`, `day` | home, couple on the sofa | sofa `[-0.35, 0, -1.55]` |
| `bedroom` | `night`, `dawn` | praying, lying awake, phone at night | `BEDROOM.bedEdge`, `.bedside` (kneel) |
| `cafe` | `day`, `rain` | dates, the honest talk, waiting | `CAFE.seatL`, `.seatR` (table in fg) |
| `street` | `night`, `rain`, `dusk` | walking home, the front door, goodbyes | `STREET.door`, `.walkZ` |
| `car` | `night` (rain, wipers, passing lights), `day` | arguments, silences, the drive home | `CAR.driver`, `.passenger` (dash, hood, doors in fg) |
| `church` | `weekday` (empty, sun shafts), `sunday` (congregation), `wedding` (arch, petals, lights) | church, prayer at the altar, weddings | `CHURCH.altar`, `.front`, `.kneel`, `.seat(row, side, slot)`, `.aisle(z)` |
| `kitchen` | `morning`, `evening` | breakfast, family dinner, talk at the counter | `KITCHEN.island`, `.islandR`, `.sink`, `.seatL`, `.seatR` |
| `park` | `sunset`, `dawn` (mist), `stars` (moon, fireflies) | walks, proposals, reflection | path near `[0.5, 0, 0.4]` |

- **Foreground is now depth-aware** (`Stage3D`): every character writes a depth-only stand-in into the foreground canvas, so a foreground object only covers characters it is really in front of (pews, café table, car dash, kitchen island).
- **Background people kit** (`rig.extra: <seed>`): generic, muted outfits, hair and accessories, never the recurring cast. Café and church extras use it. The Sunday congregation sits in the pews; some raise their hands.
- **Weather kit** (`Shot3D.weather`): `rain`, `drizzle`, `mist`, `leaves`, `petals`, `fireflies`, with `box` and `amount`. It falls in front of and behind the characters, and adds its own ambience bed (rain, wind).
- **Light moods** (`Shot3D.mood`): `golden`, `blue`, `overcast`, `tense`, `hope`, `intimate`, blended over the set's grade.
- **Adding a set:** one `src/world3d/<Set>.tsx` (anchors + look per variant + `<XSet variant layer?>`) and one entry in `sets.tsx`. Preview with `World3D-Set-Preview` (`--props` with `set`, `variant`, `cam`, `actors`, `weather`, `mood`, `noFg`).

**Known limits:**
- Seated characters seen from the front read mostly as "shorter"; the knees don't come toward the camera yet (Phase E).
- The vertical frame is narrow: two-shots need the characters within about ±0.4 m of the camera axis at 1.5 m.

## Phase E, polish (in progress)

Before/after: `deliveries/2026-12-02-studio/phase-e-before-after.jpg`.

- **Real soft shadows** (`src/world3d/polish.tsx`, on by default in every set via `SetLook.shadows`): a shadow-only directional light follows the set's key light (minimum 38° elevation); all opaque set objects cast; each character casts through an invisible capsule of their size; a floor "shadow catcher" paints them in translucent plum ink. The toon lighting of the set is unchanged. Off in the car (`shadows: false`); the park uses a 10 m catcher.
- **Bloom** on the set layer only (lamps, candles, backlit cross, skies). The glass faces are bright and must not bloom, so characters are excluded. Per-set threshold in `SetLook.bloom` (bright day looks use 0.8–0.86). Skipped in `--draft`.
- **Grade:** `Grade3D` adds `contrast`, `saturation` and a tinted `lift` (raised blacks); the moods (`golden`, `blue`, `overcast`, `tense`, `hope`, `intimate`) use them.
- **Seated from the front:** foreshortened thighs and knees toward the camera, a shadow under the knees, and a dress or skirt hem that rises to the knees.
- **Living room** now has a foreground layer (the coffee table covers whoever sits behind it).
- **Eye shake fix:** the face's gaze and blink seed is the character's identity, never the screen position.
- **Cost:** about +60 % render time in the cloud (shadows +12 s and bloom +17 s per 120 frames, on a 49 s baseline). Phase F addresses speed.

## Phase F, speed (in progress)

Cost per 120 frames (2 s) of a 3D test shot in the cloud (4 cores, software GL), 99 s in total with 14 s of fixed start-up. Savings when each feature is switched off:

| Feature | Cost |
|---|---|
| Bloom (SVG filter: the browser copies the WebGL canvas to the CPU every frame) | 28 s |
| Foreground layer (second canvas: table, pews, dash…) | 17 s |
| Shadows | 14 s |
| Edge anti-aliasing (MSAA in software) | 8 s |

Done:
- Concurrency is automatic on Linux (one Chrome tab per core while there is ~3.5 GB per tab). It used to be 1 unless `RENDER_CONCURRENCY=4` was set by hand, which was 4× slower.
- `--draft` skips bloom and shadows as well as motion blur, focus blur and grain.
- Shadow map 512 px (shadows are soft anyway).
- Bloom filter cut to 3 steps (same look; no measurable speed change, since the cost is the canvas copy, not the steps).
- Switches to measure each feature in isolation: `REMOTION_PERF_NOAA`, `REMOTION_PERF_NOFG`, `REMOTION_PERF_NOBLOOM`, `REMOTION_PERF_NOSHADOW` (environment variables set to `1`). They are not for production.

Tried and rejected:
- Bloom inside three.js (`UnrealBloomPass`) was slower in software GL (135 s vs 98 s) and washed the image out.

The big gain is the PC's GPU. `remotion.config.ts` already uses ANGLE (GPU) on Windows, and 3D is exactly the work a GPU takes off the CPU.

