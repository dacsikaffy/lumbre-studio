# Reference breakdown: 3D-world toon shorts (Dec 2026)

Two reference Shorts from the user (576×1024, 30 fps; A = railroad story, 65 s; B = lottery-cashier story, 58 s), analysed at 30 fps:
3,685 frames, contact sheets, face crops, scene-cut detection and frame-to-frame motion measurement.
Frame sheets are in `docs/reference-3d/`.

**Goal:** get as close as we can to their camera, worlds and faces, keeping our glass characters (light within, neon edges) and adding facial expressions.

## 1. What they are made of

- **Real 3D sets** (Blender or game-engine look): low-poly models with painted textures, real perspective, contact shadows, distance haze, background blur, bloom and motion blur.
- **Toon characters placed in those sets:** round white heads with a thick black outline, simple bodies, thin black stick limbs. Hats and props are 3D and shaded.
- **Captions:** 1–2 words at a time, white with a black outline, centred.

## 2. Camera (the biggest gap)

| Measure | A | B | Ours (Nov 2026 QA) |
|---|---|---|---|
| Frames with no motion | **1.5%** | **3.8%** | 28–83% still time |
| Longest still stretch | 0.17 s | 0.33 s | several seconds |
| Hard cuts (scene detection) | 2 | 0 | one per scene |

Camera moves we saw:
- **Push-in that starts slow and ends fast, into an object** (B 0:00–0:02: cashier, then the ticket on the counter; the last ~8 frames are a fast push with motion blur).
- **Tilt-up reveal, then flying forward** (A 0:08–0:11: canyon wall, then sky, then over the desert, heavy motion blur on the ground).
- **Slow orbit and drift around a character**, with a small rotation (±2°). Hand-held movement is always there.
- **Point-of-view shot from inside an object** (B 0:12: looking out of the trash can, with a black vignette framing the face).
- **Pull-backs and crane moves** for wide reveals.

Transitions:
- **Crossfade between matching shapes**, 6–8 frames (B 0:17: the smiling round face becomes the full moon).
- **Fast pans with motion blur** that hide the cut.
- **Continuity:** the same world and camera carry over between story beats, instead of cutting.

## 3. Faces (see `reference-3d/faces.jpg`)

- **The eyebrows do most of the work:** thick black strokes, angled for angry or sad, one raised for doubt or smugness.
- **Eyelids:** half-closed gray lids give the signature deadpan or smug look. Happy eyes are `^ ^` arcs.
- **Mouth:** a line, a "u", an "O", or a grid of teeth (grimace or big grin). There is no real lip sync; the mouth holds a shape and changes on emphasis.
- **Timing:** the expression changes every **0.3–0.6 s**, often on a new phrase, with blinks in between. The head tilts and bobs, but the face itself never squashes.
- **Emotion effects** (A 0:17–0:19, `reference-3d/A-30fps-anger-fill.jpg`): purple fills the face **from the chin up over about 10 frames**, then steam puffs pop out on both sides. There are also sweat drops and a black spotlight vignette for an inner-thought moment.

## 4. How close we can get

| Element | Current 2D engine | With a 3D world (`@remotion/three`) |
|---|---|---|
| Faces and expressions | 85–90% (**done**, see §5) | same |
| Emotion effects (fill rising, steam, sweat, sparkles) | 90% (**done**) | same |
| Camera that never stops | 70% (showcase) | 90% |
| Push into an object, tilt reveal, fly-over | 45% | 85% |
| Worlds with depth, perspective, shadows | 40% | 75–85% (depends on the set pieces) |
| Motion blur and background blur | 50% | 80% |
| Painted texture detail | 50% | 60–70% |

## 5. What is built (Dec 2026)

- `src/characters/Face.tsx`:
  - **16 expressions:** neutral, smile, joy, laugh, smug, doubt, sad, cry, angry, furious, shock, worried, peace, pray, determined, love.
  - Brows overshoot slightly on each change; expressions blend in 0.13 s.
  - Automatic blinks (plus one on each expression change), automatic eye movements, and a talking mouth without audio.
  - `EmotionFx`: steam, sweat, tear, sparkle, hearts, shock lines.
- **Both casts take a `face` prop.** The modern cast gets a front face; the robed cast gets a three-quarter face inside the hood. A frosted face area lightens the glass so the dark features read, as in the references.

  ```ts
  face: {
    expr: [{at: 0, expr: 'doubt'}, {at: 0.6, expr: 'worried'}],   // seconds, same clock as the video
    fill: {color: '#8E4BD8', amount: 0.9},                         // the light within, tinted by emotion, rising from the chin
    fx: [{kind: 'steam', at: 12.2, until: 13.3}],
    talk: 0.8,                                                     // mouth moves
    gaze: 'auto',
  }
  ```

  Without `face`, characters stay faceless, so published videos are unchanged.
- **`headScale`:** 1 = real proportions; **1.35** is what the showcase uses, a slightly more cartoon head so the face reads on a phone.
- **Review compositions:**
  - `Face-Sheet` / `Face-Sheet-Robe`: every expression in one frame.
  - `Showcase-2D`: 30 s, 60 fps, 8 shots demonstrating the techniques above in our engine, with a DEMO label per shot.

## 6. Next: the 3D world (plan)

1. **Pilot:** one set (chapel interior or desert road) in `@remotion/three` with toon shading, background blur and bloom. Our SVG characters are drawn on top, placed and sized from their position in the 3D scene. Measure render time in the cloud (software renderer) and on the 8 GB PC.
2. **Camera rig in 3D:** a real dolly, orbit, crane and fly-over with per-frame motion blur.
3. **Library of sets:** about 6 sets matching our moods (sunset, night, interior, storm, divine, desert), using free low-poly models and painted textures (AI-generated textures are an option).
4. **Risk: render time.** A 30 s Short at 60 fps is 1,800 frames. The 2D showcase already takes about 2 s per frame in the cloud. 3D long renders go to Lambda once the 512 MB cap is lifted.
