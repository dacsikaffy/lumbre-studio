# Un Día Más channel rules

**Un Día Más** is a **Spanish** channel of **vertical videos of 60–90 s** (1080×1920, 60 fps). The subject: how to make viral short-form videos with Claude (AI-assisted scripting, editing and production), with some hustle/creator culture ("un día más" of building). It has **its own 3D look and its own characters**, entirely different from the Lumbre channel that shares this repo. The chat with the user is in English.

## What applies here

- The root `CLAUDE.md` sections marked **(shared, all channels)** apply:
  - narration tightening
  - the story arc (`docs/STORY_ARC.md`): peaks with `^` / `^^` and `check-script`
  - −14 LUFS / −1 dBTP master
  - cloud sessions
  - secrets
  - branches and deliveries
  - turn on TikTok's "AI-generated content" label on every upload
- The root file's **Lumbre rules do NOT apply** unless the user adopts them for this channel. That covers faith content and the "Confío" CTA, the Bible cast, Toon Glass, the cinema overlay, ManyChat/Shopify monetization and the Lumbre TikTok word list. Ask instead of assuming.
- Shared engine and what a new channel replaces: `docs/ENGINE.md`.

## Content rules specific to this channel

- **Claude and Anthropic are named, not imitated.** The narration and captions can say "Claude", and screen inserts can show a generic chat UI.
  - Never use Anthropic's logo or trademarks as channel branding.
  - Never copy Claude's exact interface.
  - Never imply the channel is official or endorsed by Anthropic.
- **Teach things that work.** Every tip shown must be something the user has actually done or verified. No invented view counts, earnings or "this got 10M views" claims.
  - Real numbers only from the user's own metrics.
  - Results and income are never promised.
- **Hustle without harm.** The hustle tone is about discipline and showing up ("un día más"). Don't glamorize sleep deprivation, burnout or get-rich-quick schemes.
- **Screen recordings and prompts** shown on screen must not reveal keys, emails, account details or private data.

## Where things go

| What | Where |
|---|---|
| Compositions (ids `UDM-…`) | `src/channels/undiamas/UnDiaMasCompositions.tsx` (wired into `src/Root.tsx`) |
| Channel overlay (captions, title, CTA style) | `src/channels/undiamas/` (its own component; do not edit `RelationshipRulesVideo.tsx` for this channel) |
| Characters | `src/channels/undiamas/characters/` (can reuse `Face`/`RigFace`, `rigCore`, `poses`) |
| 3D sets | `src/channels/undiamas/sets/`, registered in `src/world3d/sets.tsx` with ids prefixed `udm-` |
| Video data | `src/channels/undiamas/videos/` |
| Scripts | `guiones/undiamas/` |
| Assets | `public/undiamas/` |
| Deliveries | `deliveries/<date>-undiamas-<slug>/` |

## Don't break the other channels

- Changes to shared engine files (`src/world3d/`, `src/characters/Face.tsx`, `rigCore.ts`, `poses.ts`, `scripts/`, `remotion.config.ts`) must keep Lumbre's videos rendering as before.
- After such a change, render one still of an affected Lumbre composition and compare it with before.

## Channel decisions (fill in as they are made)

- Visual style: _to be decided (look test pending)_
- Recurring characters: _to be decided_
- Sets: _to be decided_
- Voice / narration: _to be decided_
- Hook, captions, CTA and loop conventions: _to be decided_
