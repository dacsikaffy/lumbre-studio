# HauteSaint channel rules

HauteSaint is an **English** channel of **vertical Shorts of about 60 s** (1080×1920, 60 fps). It has **its own visuals, characters and sets**, entirely different from the Spanish channel that shares this repo. The chat with the user is in English.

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

- Visual style: _to be defined_
- Recurring characters: _to be defined_
- Sets: _to be defined_
- Voice / narration: _to be defined_
- Hook, captions, CTA and loop conventions: _to be defined_
