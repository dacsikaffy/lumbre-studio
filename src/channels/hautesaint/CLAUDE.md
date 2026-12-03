# HauteSaint channel rules

HauteSaint is an **English** channel of **vertical Shorts of 60 s or more** (1080×1920, 60 fps) about **luxury business, wealth architecture and power psychology**: old money, power, behind the velvet rope. It is **not religious**; nothing about the Bible or faith. Brand brief: `docs/hautesaint/BRAND.md`. It has **its own visuals, characters and sets**, entirely different from the Spanish channel that shares this repo. The chat with the user is in English.

## What applies here

- The root `CLAUDE.md` sections marked **(shared, all channels)** apply:
  - narration tightening
  - −14 LUFS / −1 dBTP master
  - cloud sessions
  - secrets
  - branches and deliveries
  - platform labels: turn on TikTok's "AI-generated content" label on uploads with an AI voice or generated visuals
- The root file's **Spanish-channel rules do NOT apply** to HauteSaint unless the user adopts them for this channel. That covers Spanish content, loop connector, kinetic hook, faith declaration CTA, ManyChat/WhatsApp monetization, Toon Glass cast, centered caption layout, TikTok word list and the 2D/3D length rules. Ask instead of assuming.
- Shared engine and what must be replaced for a new channel: `docs/ENGINE.md`.

## Where things go

| What | Where |
|---|---|
| Compositions (ids `HS-…`) | `src/channels/hautesaint/HauteSaintCompositions.tsx` (already wired into `src/Root.tsx`) |
| Channel overlay (captions, title, CTA style) | `src/channels/hautesaint/` (its own component; do not edit `RelationshipRulesVideo.tsx` for this channel) |
| Characters | `src/channels/hautesaint/characters/` (can reuse `Face`/`RigFace`, `rigCore`, `poses`) |
| 3D sets | `src/channels/hautesaint/sets/`, registered in `src/world3d/sets.tsx` with ids prefixed `hs-` |
| Video data, scripts | `src/channels/hautesaint/videos/`, `guiones/hautesaint/` |
| Assets | `public/hautesaint/` |
| Deliveries | `deliveries/<date>-hautesaint-<slug>/` |

## Don't break the other channel

- Changes to shared engine files (`src/world3d/`, `src/characters/Face.tsx`, `rigCore.ts`, `poses.ts`, `scripts/`, `remotion.config.ts`) must keep the Spanish channel's videos rendering as before.
- After such a change, render one still of an affected Spanish-channel composition (e.g. `World3D-Set-Preview`) and compare it with before.

## Channel decisions (fill in as they are made)

- Visual style (locked Dec 2026): **Mid-Century Editorial Noir**. Read `docs/hautesaint/STYLE_GUIDE.md` before any visual work. In short:
  - cut-paper chiaroscuro on warm archival cream paper, with no outlines and no gradients;
  - the strict palette in `style.ts`, with brass only on tiny status details;
  - about 9-head figures in 3/4 stances, faces carved only by shadow planes;
  - one hard floor-shadow polygon per figure.
- Recurring characters: The Observer, The Insider, The Patron, The Gatekeeper, The Seated Power Figure (`characters/cast.tsx`). Silhouettes approved by the user (pass 2, Dec 2026). Faces: brow, nose and jaw shadows only, no cheekbone or sideburn planes.
- Sets: sunlit hotel lobbies, corridors, private lounges, Parisian boutiques, and leather-and-brass corners with venetian-blind light, broken by obsidian/espresso dark rooms. Built (Dec 2026), all from the flat-piece kit in `sets/kit.tsx`:
  - `sets/Corridor.tsx`: sunlit gallery corridor.
  - `sets/Lounge.tsx`: dark private lounge.
  - `sets/Boutique.tsx`: Parisian boutique with niches, mirror, a cabochon floor, and a counter layer that staff stand behind.
  - `sets/Quai.tsx`: a Paris quai at dusk with a stepped sky, skyline, river, lamps and a parked car. Figures there are backlit.
  - Previews: `HS-Scene-Corridor`, `-Lounge`, `-Boutique`, `-Quai` (`docs/hautesaint/hs-scenes-pass1.jpg`, `-pass3.jpg`).
- Motion (Dec 2026):
  - `characters/motion.ts`: pose blending along the shortest turn, keyframes, the planted-foot profile walk, `walkPath`/`walkPose` (walk and stop), `sitStand` (planted feet both ways), and idle breath.
  - `characters/gestures.ts`: sip, hat tip, page turn, glance back, nod.
  - Props: `ArmchairBack`/`ArmchairFront`, so any figure can sit. Scene camera with parallax layers: `camera.tsx`. Print finish on every frame: `finish.tsx`. Every scene uses one shadow direction (`scenes/Actor.tsx` `SHADOW`).
- Quality bar (the user's brief): it must feel expensive, noir and editorial. Movement stays slow and weighted, the camera always drifts or tracks, compositions leave negative space, brass stays tiny, and nothing bounces or looks like clip-art.
- Topic, audience and tone (Dec 2026): `docs/hautesaint/BRAND.md`. Investigative dossier, calm and sharp, no hype; three angles: luxury business, hidden wealth mechanics, status and power psychology.
- Voice / narration: a composed, understated British voice, already chosen. **The user supplies the narration audio for each video** (no ElevenLabs step). Save it as `narration/raw/<id>.mp3`, then tighten it to `public/hautesaint/<id>.mp3` before any timing.
- **Production (Dec 2026): `docs/hautesaint/PRODUCTION.md`.** `npm run hs:prep -- <slug> <narration> --script <file>` → edit `videos/<slug>.tsx` with the user → `npm run hs:make -- <Id> [--deliver]`. Captions show the script's words timed by Whisper (aligned). Whisper needs `huggingface.co` and `us.aws.cdn.hf.co` allowed in the environment.
- Assembling a video (`video.tsx`):
  - `HSVideo` takes a list of `ShotDef` (a `*Shot` component, `dur`, optional `from`, `caption` and `finish` per shot) plus the narration's words and audio.
  - Transitions: `cut` (the default; cut on a word), `blinds`, `pillar`, `fade` and `dip`.
  - Demo: `HS-Dev-Reel`.
- Formats (Dec 2026): **character videos** (main focus: animated noir vignettes) and **dossier videos** (later, separate). See `docs/hautesaint/BRAND.md`.
- Character videos: captions, plus the HAUTESAINT signature close. No loop trick.
- **Episode blueprint (Dec 2026), mandatory from Episode #2: the 6-Beat Editorial Noir structure, `docs/hautesaint/EPISODE_RULES.md`.**
  - **Length and frame 0:** 70–85 s. Frame 0 is opaque, with people in tension or an A-vs-B split, motion active, and a bold 2–5 word headline in the upper third.
  - **Six beats:**
    1. Paradox hook (0:00–0:08).
    2. Myth (0:08–0:18).
    3. Reframe, with a cut from cream to obsidian (0:18–0:27).
    4. Three numbered scenarios I–III (0:27–0:50).
    5. Explicit re-hook (0:50–1:03).
    6. ~0.5 s silence, the quotable closer, then `HS · HAUTESAINT` (1:03–1:16).
  - **Visuals:** alternate character vignettes and pure-code archival micro-diagrams every 3–5 s, with bold 1–3 word labels. Spoken captions stay minimal and out of the bottom 25 %.
  - **Sound:** a cello/string tension bed, paper wipes and clock/latch foley under the voice, and silence before the closer. **Deferred: no music or SFX until the user asks.**
- **Directed episodes (Dec 2026): `episodes/epNN/`.** Each is a self-contained composition (`HS-EpisodeNN-…`) built from modular shot components.
  - **Timing:** every boundary and sub-beat lives in one `timings.ts` (seconds), so a narration sync is a numbers-only edit.
  - **Motion:** written in seconds, so it plays correctly at 30 or 60 fps.
  - **Kit:** `episodes/ep02/kit.tsx` has `useT`, the expo/quart easing, `Fig`, `Type`, `Canvas`, `BlindBands`, `Pill`, the print finish (grain 0.04 + soft vignette) and the `SafeZones` overlay (`SHOW_SAFE_ZONES`, or the `HS-Episode02-SafeZones` composition).
  - **Safe area:** focal characters and text stay inside x 80–920, y 240–1380. No running karaoke captions: only editorial headlines, pills and 1–3 word labels.
  - **Episode #2 "Counter-Signaling":** 13 shots, 80 s, 30 fps.
  - **Archival micro-diagrams** (timer, meter, inversion, split, trend, rule header) are in `scenes/Diagrams.tsx`.
- Captions (`captions.tsx`):
  - Playfair Display with lining numerals, phrases of about 5 words or fewer, each line on a hard-edged label ("ink" obsidian by default, "paper" cream on dark scenes).
  - Words type on with the voice; unspoken words wait at 30%. One `*emphasised*` word from the script gets italic and a brass hairline.
  - Place captions in the shot's negative space, never over a face or hands: default y 330 (above the heads, below the platforms' top bar); dark scenes with busy walls use the floor area (around y 1470).
  - Timings always come from Whisper on the tightened narration.
- Light on figures (`scenes/Actor.tsx`): pass `sun` so blind light stripes a figure walking through it. Figures facing left (`flip`) or standing against a window are `backlit`: a dark front with a rim of light toward the source, never mirrored lit planes.
