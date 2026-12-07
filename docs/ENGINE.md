# Shared engine map (all channels)

This repo hosts more than one channel on one engine. Improvements to the engine (camera, rendering, sound, mastering, QA) help every channel, so build things **generic in the engine** and **branded in the channel folder**.

| Channel | Language | Where its own code lives | Rules |
|---|---|---|---|
| Spanish Bible / relationships channel (the original) | Spanish | `src/data/videos/`, `src/scenes/RelationshipRulesVideo.tsx`, `src/characters/ToonPerson.tsx` (its cast), `src/world3d/` sets | root `CLAUDE.md` |
| HauteSaint | English | `src/channels/hautesaint/` | `src/channels/hautesaint/CLAUDE.md` |
| Un Día Más (making viral videos with Claude + creator hustle) | Spanish | `src/channels/undiamas/` | `src/channels/undiamas/CLAUDE.md` |
| Race brand (local PC only, not in git) | — | `src/race/` | — |

## Reusable as-is

**3D world** (`src/world3d/`)
- `camera.ts`: `CamPath` moves: `pushIn`, `orbit`, `crane`, `tiltReveal`, `whip`, `flyThrough`, `hold`, `cut`, `rack` (focus/aperture/iris).
- `Stage3D.tsx`: three.js set and 2D characters through one camera.
  - Motion blur, depth of field and iris.
  - Grade: `wash`, `vignette`, `grain`, `contrast`, `saturation`, `lift`.
  - A depth-aware foreground pass, real soft shadows and bloom.
  - Characters are any SVG rig; it currently draws `SilhouetteRig`.
- `World3D` in `Video3D.tsx`: a list of shots (`Shot3D`) with transitions (cut, dissolve, flash, whip), memory grade, loop bridge, close-up inserts, weather, mood, and automatic sound (`Sound3D`).
- `core.tsx`: toon ramps, outlined toon meshes, procedural canvas textures, `Glow`, `LightShaft`, `Dust`.
- `kits.tsx`: weather (rain, drizzle, mist, leaves, petals, fireflies) and mood grade presets.
- `polish.tsx`: shadows and bloom.
- `acting.ts`, `shots.ts`: walk paths, turn-arounds, framing presets (wide, two-shot, over-the-shoulder, close-up, low/high angle).
- `sound3d.tsx`: foley detected from what the cast does (steps synced to the walk, sit, kneel, phone…), set ambience beds, transition sounds.

**Faces and rig plumbing** (`src/characters/`)
- `Face.tsx`: expressions, blinking, gaze, talking mouth, emotion effects (`RigFace`).
- `rigCore.ts`, `poses.ts`: skeleton, sit/kneel blending, pose library.

**Pipeline** (`scripts/`)
- `tighten-audio.mjs`: narration tightening (pauses cut to 0.35 s, no leading silence, speed).
- `analyze-narration.mjs`: Whisper word timings.
- `master.mjs`: −14 LUFS / −1 dBTP.
- `cloud-setup.sh`, `cloud-chrome.sh`: cloud sessions.
- `remotion.config.ts`: concurrency, swangle on Linux, cloud Chrome.

## Coupled to the Spanish channel: a new channel replaces these

1. **Channel layer** (hooks, captions, verse pill, CTA, comment prompt, music ducking): `src/scenes/RelationshipRulesVideo.tsx`. `Video3D` wraps `World3D` in it. A new channel puts `World3D` (or `Stage3D`) under **its own** overlay component.
2. **Characters' look:** `ToonPerson.tsx` holds the Spanish channel's recurring cast (`LOOKS`). A new channel with other visuals makes its own rig component. It can reuse `Face`/`RigFace`, `rigCore` and `poses`.
3. **Sets registry:** `src/world3d/sets.tsx` (`SETS`).
   - Register the new channel's sets there with a prefix (`hs-…`), with the set files in the channel folder.
   - That way `Shot3D.set`, sound, shadows and previews (`World3D-Set-Preview`) work for them unchanged.
4. **`npm run make` / `qa` / `new-video` / `check-script`:**
   - They read `src/data/videos/index.ts` (`VIDEOS`, Spanish `ScriptData`).
   - `check-script` and `new-video` have Spanish rules and templates.
   - A new channel either registers its videos there with a compatible `ScriptData`, or adds a `--channel` path to these scripts. In both cases it keeps the Spanish channel's behaviour unchanged.
5. **Audio library:** `public/audio/` is shared (SFX, beds, `mix3d/` levelled copies). Channel-specific assets go in `public/<channel>/`.

## Conventions

- Composition ids: the Spanish channel uses plain ids; HauteSaint uses `HS-…`; Un Día Más uses `UDM-…`.
- Deliveries: `deliveries/<date>-<channel>-<slug>/` (e.g. `deliveries/2026-12-10-hautesaint-first-video/`), never on `main`.
- When changing a shared engine file, check that the other channel's compositions still render. Render one still of each affected composition.
