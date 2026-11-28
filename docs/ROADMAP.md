# Production-value roadmap

Plan for raising the quality of the vertical motion-graphics videos (Remotion, 1080x1920, 60 fps) and for building a reusable asset bank.

## 1. Where we are

The first full video (`RelationshipRulesVideo`) is a **solid prototype, about 5/10** next to top channels in this style. It works, it's synced, and it loops, but it still reads as a "code demo".

| Area | What's weak now |
|---|---|
| **Environments** | No world: a dark void with a grid. The reference video has a sky, a horizon, ground, a table and a candle, and that's most of its warmth. |
| **Characters** | Capsule-limb mannequins. Postures switch in discrete jumps, there's no cloth lag and no look-at. Hands can't hold or reach anything precisely. |
| **Lighting** | Glow only. No light sources, no light falling on surfaces, no atmosphere, no color grade per mood. |
| **Camera and transitions** | Crossfade, dolly, shake. No push-ins on beats, no match cuts, no transitions with personality. |
| **Animation craft** | Springs are good, but there's little anticipation or follow-through, and each scene's beats are hand-coded. |
| **Audio** | SFX were picked by filename, blind. No loudness matching, ducking from a pause list instead of the real voice envelope, word timing estimated from syllables. |
| **Pipeline** | Every scene is custom code; cue lists and shakes are wired by hand; rendering was fragile. |

## 2. How much room there is (code only)

This style (glowing vector silhouettes, literal metaphors, kinetic captions) is very code-friendly, so the ceiling is high.

- **Realistic target: about 8/10.** That's the level of a polished faceless channel in this niche.
- **What code can't reach:** hand-illustrated detail and textures, truly organic character acting, a better voice than the narration file, music beyond the library.
- **Claude's blind spots:** it can't hear the audio, so mix decisions come from measurements (loudness, peaks) plus a human listen. It sees motion only as stills and frame sequences, so a human stays the final judge of feel.

## 3. Improvements, ranked by impact per effort

### Tier A: biggest jump, do first

1. **Environment system.** Mood presets (storm, dawn, warm interior, night, desert, divine light) built from layered sky gradients, horizon and terrain silhouettes, ground plane, fog bands and 3-layer parallax.
2. **Lighting and grade pass.**
   - Named light sources (candle, sun, lightning, heart glow) that tint nearby characters with rim light.
   - Light shafts and a bloom layer.
   - Deterministic film grain (`feTurbulence`) and a per-mood color grade.
   - Subtle chromatic aberration on impacts.
3. **Event-driven timeline.** Scenes emit events (`impact`, `pop`, `heal`, `whoosh`, `coin`) at script beats. Sound and camera subscribe to those events automatically, so components bring their own sound and shake and there are no hand-built cue lists. This is the foundation for the asset bank.
4. **Audio done properly.**
   - **SFX catalog:** analyze all ~240 files in `public/audio/` (duration, peak, loudness, attack), tag them, and give each a gain trim, so `sfx('impact.dry')` always sits right in the mix.
   - **Real sidechain ducking** from the narration's measured volume envelope.
   - **Loudness normalization** to about -14 LUFS for TikTok/Reels/Shorts. Needs a full ffmpeg build (download, needs approval).
   - **Exact word timing** with Whisper word timestamps instead of syllable estimates. Needs a model download (needs approval).

### Tier B: characters and motion

5. **Rig 2.0.**
   - Smooth bezier body instead of capsules.
   - Pose library of about 40 poses (pray, hug, carry, push, reach, sit, fall, cover face, point…) where any two poses blend smoothly.
   - Hand targeting (reach a vase, hold a lamp, take a hand).
   - Head look-at, 3/4 turns, walk/run cycle.
   - Robe and hood lag driven by velocity (secondary motion).
6. **Motion presets.** Anticipation, overshoot, settle and stagger as reusable recipes, so beats are one-liners, e.g. `at('destruye', hit(receiver))`.
7. **Camera moves and transitions.** Push-in on keywords, pans, focus pulls (blur by depth layer), whip pans, match cuts, and a transition library (light wipe, zoom-through, ink bleed, shape morph, shatter).

### Tier C: polish

8. **Caption styles.** Presets beyond the Figma box (underline sweep, highlighter, word bounce, emoji/icon pop), measured line balancing, emphasis color for the active word.
9. **Effects library.** Particle systems (rain, embers, snow, sparks, petals, fireflies), shockwave, shatter into polygon fragments, smoke, dissolve, ink spread.
10. **QA tooling.** Loop-seam checker (compares frame 0 with the last frame), contact-sheet generator, safe-zone overlay, caption overflow check, audio clipping check, draft (half-resolution) render preset, resumable chunked render as the default.

## 4. The asset bank (the "base kit")

**Structure, in layers, each built only from the layers before it:**

```
Design tokens (mood palettes, timing, easing)
 └ Primitives (glow, particles, shapes, noise)
    └ Props · Characters · Environments · Effects · UI overlays
       └ Metaphors (props + characters + effects with built-in beats)
          └ Scene templates (metaphor + environment + camera + sound)
             └ Video templates (listicle N points, story, contrast, verse explainer)
```

**Starter catalog:**

| Category | Count | Examples |
|---|---|---|
| Environments | ~12 | storm, dawn, desert, starry night, warm interior (table and candle), temple arches, garden, sea, mountain, city silhouettes, divine void, battlefield |
| Props | ~40 | cross, crown, heart, candle, lamp, bread, cup, Bible/scroll, key, lock, chain, door, wall, bridge, ladder, scales, seed→plant, tree, rock vs sand house, mirror, shield, sword, arrows, mask, rope, anchor, boat, hourglass, dove, fire, water, ring, phone, puzzle pieces, road fork, compass |
| Characters | rig 2.0 + ~40 poses | roles (man, woman, child, elder, shadow figure, light figure), crowd generator |
| Metaphors | ~30 | road fork, house on rock vs sand, seed growth, chains breaking, mask falling, bridge building, scales balancing, hourglass, lamp in darkness, anchor in storm, mirror, puzzle fit, door opening, ladder climb, weight lifting off, tug-of-war, wall up/down, plant withering vs watered, light dispelling shadows, plus the 6 + 3 that already exist |
| Effects | ~15 | the particle and destruction effects from Tier C |
| UI | ~12 | caption styles, coin variants, chapter cards, verse pill variants, progress bar, ✓/✗ checklist, comment bubble, end-card CTA ("Envíaselo a…") |
| Transitions | ~10 | the transition library from Tier B |
| Audio kit | tagged registry | SFX by meaning, music by mood with loop points |

**How a new video would work:**

1. Drop in the narration.
2. An auto pass produces silences, word timings, caption blocks, keywords and a beat map.
3. Pick a video template.
4. Assign a metaphor and an environment per beat in a script file.
5. Sound and camera follow from the events.
6. Build only the one or two truly new elements that video needs.

## 5. Roadmap

| Phase | What | Size |
|---|---|---|
| **1. Foundations** | event timeline with auto SFX and camera, SFX catalog with loudness analysis, environment system (4 moods), lighting and grade pass, QA tools, chunked render as default | 3–4 sessions |
| **2. Characters and motion** | rig 2.0 with pose blending and hand targeting, motion presets, camera moves, transitions library | 3–4 sessions |
| **3. Bank expansion** | remaining environments, props, ~20 new metaphors, particle effects, caption styles | 4–6 sessions, can run in parallel batches |
| **4. Templates and automation** | video templates, narration → beat-map pipeline, Whisper/LUFS if the downloads are approved, thumbnail export | 2–3 sessions |
| **Per video afterward** | script + scene mapping + custom extras | roughly 1 session instead of building from scratch |

## 6. Decisions

1. ✅ **Downloads approved** (2026-11-18): full ffmpeg build and a Whisper model.
2. ⏳ **Reference videos/channels:** the user will send 2–3. Needed before the environment and lighting look is finalized (Phase 1, after the event timeline and SFX catalog).
3. ✅ **Channel focus:** a Bible channel. Three content lines:
   - **Bible stories** (narrative: characters, places, events).
   - **Bible topics** (faith, prayer, sin, grace, forgiveness, fear, purpose…).
   - **Relationships from a Christian viewpoint** (like the first video).

   Implications for the bank:
   - Robed and hooded biblical characters as the default cast, plus a modern variant for relationship videos.
   - Biblical settings first: desert, sea of Galilee, temple, garden, mountain, city gates, tent/camp, cave/tomb, warm home interior.
   - Biblical props first: staff, scroll, stone tablets, ark, jar of oil, bread and fish, nets and boat, lamp, sling and stone, crown of thorns, cross, empty tomb, dove, sheep, well, water jars.
   - Narrative scene templates (journey, confrontation, miracle, revelation) alongside the listicle template.
4. **Audio review:** the user listens to each mix; Claude measures loudness and peaks.

## Status

- [ ] Phase 1: Foundations
  - [x] Full FFmpeg 9.0.2 (winget) and whisper.cpp + `small` model (`tools/whisper/`)
  - [x] SFX catalog: 238 files measured (EBU R128 loudness, true peak), categorized, per-file gain trim → `src/data/sfxCatalog.json`
  - [x] Event-driven timeline: scenes and overlays declare events → sound (`src/engine/soundMap.ts`) and camera (`src/engine/cameraMap.ts`) follow automatically
  - [x] Narration pipeline: Whisper word timestamps (DTW, lag-corrected against measured silences) + script alignment → captions, beats, real sidechain ducking (`src/engine/narration.ts`)
  - [x] Mastering to -14 LUFS / -1 dBTP (`npm run master`)
  - [x] QA: loop seam, loudness, audio length, caption length, contact sheet (`npm run qa`); safe-zone overlay composition; draft render preset
  - [x] Style guide from the 4 reference videos (`docs/STYLE_GUIDE.md`; references guide worlds/light only, characters stay our own)
  - [x] Environment system: 7 moods (sunset, dawn, night, interior, storm, fire, divine), per-scene `environment` in the script, crossfades without dips
  - [x] Lighting and grade: god rays, sun/moon halos, candles, lit house, spot cone, haze, particles, soft-light wash, tinted vignette, film grain; characters get a rim light from the scene light (glass look kept; optional `look: 'matte'`)
- [x] Phase 2: Characters and motion
  - [x] Rig 2.0 robed cast: unified glass body, gold sash and hood trim, light within, crystal sheen
  - [x] Modern cast from the user's character references (`outfit: 'tshirt-jeans' | 'dress'`, `hair`, `view: 'front' | 'profile'`), neon cyan/magenta outlines, hands with fingers, clothing detail lines
  - [x] Pose library (20 poses, blendable, `poseAt` timeline) and two-bone hand IK (`leftHandTarget` / `rightHandTarget`, front view)
  - [x] Character sheets in Studio (folder "Revision")
  - [x] Motion presets (`src/engine/motion.ts`): keyframes with per-segment easing, anticipation, overshoot, settle, stagger, follow-through
  - [x] Camera (`src/engine/camera.ts`): keyframed zoom/pan/rotate/focus in `script.camera`, automatic punch-ins on keywords and impacts
  - [x] Transitions library (`src/engine/transitions.ts`): crossfade, whip, zoom, slideUp, iris, lightWipe, dipWhite, each with its own SFX event
  - [x] `script.cast`: one setting switches a video between the robed and modern cast; the current video uses the modern cast
- [x] Phase 3: Bank expansion
  - [x] Props library: 35 animatable props (`src/props/Props.tsx`), gallery composition `PropGallery`
  - [x] 8 biblical environments: desert, galilee, temple, garden, mountain, cityGates, camp, cave (15 moods total), gallery `EnvironmentGallery`; environments can place any library prop
  - [x] Modern wardrobe: hoodie, jacket, top + skirt; hair: bun, ponytail, curly, buzz; `build` slim/regular/broad; sheet `WardrobeSheet`
  - [x] Effects: shockwave, shatter, sparks, light burst, smoke (`src/effects/Effects.tsx`); particles: snow, petals, fireflies
  - [x] Caption styles: figma, highlight, underline, bounce, glow (`script.captionStyle`, `script.captionAccent`)
  - [x] Data-driven metaphor scenes (`type: 'stage'`) + 14 presets (`src/metaphors/presets.ts`), animated catalog `MetaphorReel`
  - [x] 11 more props incl. the Galilee set (boat that rocks with the storm, net that fills with fish), rock, signpost, bridge, rope, brick wall, puzzle, watering can, plant (withered → healthy), shield — 46 props total
  - [x] 15 more metaphors (`src/metaphors/presetsMore.ts`): houseOnRock, roadFork, bridgeBuilt, ladderClimb, tugOfWar, wallBuilt, wallTorn, plantWatered, lightDispelsShadows, anchorHolds, puzzleFit, mirrorSelf, boatInStorm, netsFull, jarFills — 29 total, catalogs `MetaphorReel` and `MetaphorReel2`
  - [x] Narrative templates for Bible stories (`src/metaphors/narrative.ts`): journey, confrontation, miracle, revelation — with suggested environment; catalog `NarrativeReel` (robed cast)
  - [x] Modern cast kneeling: genuflect pose in front view; profile view recommended for kneeling prayer (clean kneel)
- [x] Phase 4: Templates and automation
  - [x] Video templates (`src/templates/defineVideo.ts`): listicle, story, contrast, verse. A video = script with `#section` markers + a list of sections (world, metaphor / narrative / own scene, verse, point); scene cuts, local keyword times, coin HUD, verse ranges, transitions, gentle camera and loop come out automatically. Proof: video 2 rebuilt from ~40 lines (`GodClosesDoor-Template`) with identical cuts
  - [x] Narration → beat map: section starts from real Whisper word times (3-word sequence match), `ctx.kw('word', nth)` local beats
  - [x] `npm run new-video`: narration + plain script → analyzed, split into sections, points detected, keywords picked, caption breaks inserted, file written and registered; draft renders with characters
  - [x] Video registry (`src/data/videos/index.ts`) → Studio folders "Videos" and "Miniaturas"
  - [x] Thumbnail export: frozen frame + title with the Figma keyword box (`npm run thumb`)
  - [x] `npm run make`: render → master → QA → thumbnail; QA reads any video file or the registry (caption check now runs on every video)
  - [x] GPU rendering (`--gl=angle`): 2.2× faster on this PC, same image (SSIM 0.99)
  - [x] Guide: `docs/NEW_VIDEO.md`
