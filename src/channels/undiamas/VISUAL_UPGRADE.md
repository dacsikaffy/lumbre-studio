# First Frame: visual upgrade plan (Dec 2026)

The user: "I feel like we look like we're trying to look like a million-subs channel but coming up short."
Goal: a look that reads as a funded animation studio, not a good engine demo. Every step ships first as an opt-in
channel look (`look: 'film'`), so Lumbre keeps rendering exactly as before.

## Why it falls short today (from the engine, not taste)
1. **The characters are 2D drawings pasted over the 3D world.** Leo and Chase are SVG rigs drawn on top of the canvas at
   a projected position. So the world's lights never touch them (shading and rim are faked), they can't really turn
   (we swap in a "back view"), they can't be partly hidden behind things, and close or angled cameras break them
   (the lean-in in «Autopilot» had to go). Shadows come from invisible capsules. This is the biggest gap.
2. **Flat toon lighting.** Sets use `meshToonMaterial` with a 2–3 step gradient: no ambient occlusion (contact
   darkness where objects meet), no bounce light, no tone mapping. That is the "low-poly game" read.
3. **Boxy, sparse sets.** Mostly unbevelled primitives with few props; edges are razor-sharp, and big surfaces carry no
   texture or wear.
4. **Animation is poses plus easing.** Good timing, but no secondary motion (tie, jacket, hair don't follow through),
   little weight shift, no finger acting, and the mouth opens and closes rather than forming sounds.
5. **The lens is simulated on top.** Bloom is an SVG filter over the finished frame; depth of field is mostly avoided.

## Target look
Stylized feature-animation 3D: soft light that wraps, contact shadows, rich but controlled colour, materials you can
almost touch (vinyl, wool suit, wet asphalt), real lens behaviour, and characters that live in the light. Same
designs (Leo, Chase, the sets): only the craft goes up.

## What the user's references show (Dec 2026)
- Reference A (rickshaw-clips style, "How a fake 50 % off tag is built"): simple 2D stick characters in a dense,
  realistic 3D world. Every surface lit and readable (stocked shelves, signs with real words, checker floors), soft
  light with contact shadows, a warm film grade with vignette and grain, many prop inserts.
- Reference B (Zelva style): illustrated 2D; bold colour design, dramatic light (god rays, fog, rim), texture
  everywhere, very expressive faces.
- So 2D characters are not the problem (A proves it). **The world is:** density, readable specifics, light and
  grade. Phase order changed: hero sets first, 3D characters later (and only if still needed).

## Look-dev status (Dec 2026)
- `world3d/film.tsx`: the opt-in film look (`Stage3D film={…}`); per-set presets in `ff/film.ts`. Lumbre verified
  pixel-identical (SSIM 1.000 on the bedroom set, which uses the same light-beam code).
- `sets/StreetHero.tsx` (`udm-street` variant `hero`): the first hero set. Before/after: `UDM-LookDev-Old` vs
  `UDM-LookDev-Film` (frames 120–239).
- `sets/StudioHero.tsx` (`udm-studio` variant `hero`): the hero studio, with scanned CC0 textures (`public/tex/ph/`,
  `usePbr` in `sets/kit.tsx`). Before/after: `UDM-LookDev-Studio-Old` vs `UDM-LookDev-Studio-Hero`.
- Characters in the light: `FilmSpec.cast` (key tint + shade on the far side + coloured rim bands facing each
  practical), an SVG filter per character, film look only. Preset for the studio in `ff/film.ts`.
- Motion library (`mocap/`): 14 Mixamo clips (the user downloads them: FBX Binary, Without Skin, 60 fps, Keyframe
  Reduction none) baked by `scripts/mocap-bake.mjs` into the 2D rig's channels (arms, elbows, lean, head tilt,
  gaze from head turn/nod, shrug, crouch, hip sway). The bake measures the skeleton from the front in the body's own
  frame, holds segments that point at the camera, keeps elbows in their natural range and caps per-frame speed (no
  pops). Runtime: `mocap(name, t)` / `mocapMix([...])` → spread `m.rig` into `leoRig`, `m.gaze` into the face,
  `m.sway` onto `at`. Test: `UDM-Mocap-Test`. FBX sources are not in the repo (re-bake needs them).
- Gotcha: bloom spreads any NaN pixel over the whole frame (blank frame). `film.tsx` cleans NaN vertex colours
  (the light beam's fade can produce them); keep mirror-like surfaces at roughness ≥ 0.14.

## Phases
### 0. Look-dev frames (first, 1 session)
Three hero frames rebuilt side by side with the current look: Chase on stage, Leo in the aisle, Leo under the street
lamp. Nothing else moves until the user approves the direction.

### 1. Light and lens (2–3 sessions, three.js, no new assets)
- Real post-processing (`postprocessing` / `@react-three/postprocessing` 2.x for r3f 8): AgX/filmic tone mapping,
  ambient occlusion (N8AO), bloom from the actual emissive lights, depth of field with bokeh (used on purpose), subtle
  halation, chromatic aberration and grain.
- Image-based lighting: a generated environment per set, so surfaces pick up the room's colour.
- Stylized PBR materials instead of flat toon: roughness, subtle normal and texture detail (wet asphalt reflects the
  neon, the suit has a weave, the LED wall has pixels).
- Bevelled edges on everything (rounded boxes), soft contact shadows, volumetric haze in the light beams.
- Set dressing pass: more props, foreground layers, practical lights in shot.

### 2. Real 3D characters (the big one, 3–5 sessions)
- Build Leo and Chase as true 3D vinyl figures. Designer toys are made of smooth, simple forms, which suits building
  them in code: sculpted head, rounded torso and limbs, clothes as separate shells, all skinned to a skeleton.
- **Keep the face system:** the current expressive 2D face (expressions, blinks, gaze) is drawn live onto the 3D head
  as a texture. That's the stylized-game technique, and it keeps Leo recognisable.
- Lip sync with real mouth shapes from the audio (Rhubarb Lip Sync visemes) instead of open/close.
- Now the camera can go anywhere: over-the-shoulder, low angles, close-ups at any fov, real turns, real hands on props.
- Fallback if the in-house figure doesn't hit the bar: the user commissions or AI-generates a model (image-to-3D) from
  a turnaround sheet we render, and we rig it.

### 3. Animation quality (2–3 sessions, after phase 2)
- Body motion library: motion-capture clips (Mixamo: needs the user's free Adobe account to download) for walking,
  sitting, typing, turning and talking gestures, blended with our procedural layer (look-at, accents, lip sync).
- Secondary motion: springs on the tie, jacket, hair, chain and phone; breathing and weight shifts; finger poses.
- Walks with planted feet.

### 4. Sets rebuilt to the new standard (ongoing)
- Hero sets first (studio, street, stage), then the apartment.
- CC0 assets (Poly Haven models, HDRIs and textures; ambientCG) where they fit. Needs those download hosts allowed in
  the cloud environment (one approval).

## Cost and constraints
- **Render time goes up.** The cloud renders with software GL (no GPU). Expect roughly 2–3× per frame after phase 1;
  measured on the look-dev frames before committing. Shorts stay doable in the cloud (chunked renders). Long-form
  needs AWS Lambda (memory cap still pending) or the user's PC if it has a decent GPU.
- **Lumbre untouched:** opt-in look flag, verified by comparing a Lumbre still before and after each engine change.
- **Each phase ends with a side-by-side** (same shot, old vs new) for the user's approval.

## Order
Look-dev (0) → light and lens (1) → «30 days» long-form ships with phase 1 → 3D Leo (2) → motion library (3) → sets (4).
