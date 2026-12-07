# First Frame channel rules (code name: Un Día Más / `undiamas`, `UDM-`)

The public name is **First Frame** (the user's choice, Dec 2026). Folder, ids and the `UDM-` prefix keep the old code name.

**Un Día Más** is an **English-language** channel of **vertical videos of 60–90 s** (switched from Spanish in Dec 2026, the user's decision; first scripts in Spanish are kept for reference) (1080×1920, 60 fps). The subject: how to make viral short-form videos with Claude (AI-assisted scripting, editing and production), with some hustle/creator culture ("un día más" of building). It has **its own 3D look and its own characters**, entirely different from the Lumbre channel that shares this repo. The chat with the user is in English.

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
- **Leo's stories and numbers can be fiction (Dec 2026, the user's decision; replaces the old "real numbers only" rule).** Leo is a character: his results, stats and experiences are written for the story and don't have to be the user's own metrics or things the user has done. The results log below is still good material, not a limit.
  - Results and income are never promised to the viewer.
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

- Visual style (Dec 2026, the user's choice: "Night grind studio"; look test `UDM-LookTest`, awaiting approval):
  - dark graphite creator room at 2 a.m., monitor glow, rainy city window;
  - one electric accent, lime `#C6FF3D` (palette in `UDM` in `characters/VinylPerson.tsx`);
  - matte "vinyl" characters: no outline, no fine lines, soft two-tone shading, a thin lime rim.
  - Adult proportions, not a kids' mascot (the user, Dec 2026: "more hustle mentality, get after it crowd"): `headScale` 0.86, a wide chest, thick limbs and ears. The face has focused almond eyes under a heavy lid, thick low brows, a nose shadow and a smirk by default.
- Recurring characters (the user's choice: one recurring host; "more money", Dec 2026): the host is an operator at 2 a.m. (`HOST_LOOK`). He wears a navy suit jacket open over a white shirt, a loosened burgundy tie, white cuffs, a gold watch and a gold pocket square, with slicked-back hair, a quiff and stubble. Wolf of Wall Street is a reference for the attitude only: never copy the film's characters, scenes or look. His name is **Leo** (the user's choice, Dec 2026). Actors use `rig: {role: 'male', rigStyle: 'udm-vinyl', ...}`; poses, sitting, IK and faces (`face: {expr, talk}`) work as in the shared engine.
- Sets: `udm-studio` (`sets/Studio.tsx`), variants `night` / `dawn`. It is a penthouse-style room: a floor-to-ceiling skyline window behind the desk (the money shot: monitors against the city, rain on the glass), a dark wood floor, a charcoal rug with a gold border, a walnut desk, books and a gold plaque, and a whiteboard with a rising chart (no numbers or claims). Anchors live in `STUDIO`: `front` (talk to camera), `chair`, `window`, `monitors`, `neon`. The monitors show a generic chat and an editing timeline: never a copy of the real Claude UI or any logo.
- Voice / narration: _to be decided_
- Tone (the user, Dec 2026: "more wolf energy… like he's telling his inner circle a secret to sell"):
  - Leo talks naturally, like an insider letting his people in on how the game really works ("Mira…", "Acércate.", "Hermano…", "Escúchame bien").
  - Frame each lesson as selling: every video is a sale, and the first second is the pitch.
  - Commanding and direct, but no insults, no profanity and no money promises.
- Hook and loop (`guiones/undiamas/tu-video-no-es-malo.txt`):
  - a call-out hook ≤ 14 words;
  - numbered errors, each ending on a bridge;
  - a twist that answers the hook in its own words;
  - the fix with Claude;
  - a short last line ending on "porque…", which loops into the hook.

- **No comment CTA for now** (the user, Dec 2026: "Escribe UN DÍA MÁS" felt corny for this niche). `check-script`'s "Comentarios" warning is a Lumbre rule; ignore it here.
- Language and voice (Dec 2026): videos are in **English**. Leo's tone is calm, specific and first person: he admits his own mistakes, uses specific numbers and dry humor, and is never mean, slangy or hype ("cool, not corny"). Reference script: `guiones/undiamas/one-second.en.txt`.
  - `check-script` only understands Spanish, so mark peaks by hand and check the arc rules from `docs/STORY_ARC.md` yourself.
- Platform (Dec 2026): the user will rebrand an existing TikTok account (about 20k followers, Spanish personal account, dormant since 2023, old videos private). Judge it after 4–5 videos by the share of For You vs. Following views; if it stalls, start a fresh English account.
- Profile picture: `UDM-Avatar` → `public/undiamas/avatar.png` (Leo head and shoulders, lime ring, made for TikTok's circle crop).
- Captions/overlay (Dec 2026, first used in `UDM-OneSecond`): the kit in `src/channels/undiamas/ff/`.
  - `kit.tsx`: tokens (graphite surfaces, lime = what works, coral = what lost viewers, gold only on Leo), Inter Tight + JetBrains Mono, the `FRAME 0001` counter top-left (brand device), chapter chips, callouts, phones and the defocused studio `Plate`.
  - `Captions.tsx`: 1–3 words at a time, Inter Tight 900 88 px, keywords in lime; hidden where the graphic already says the words.
  - `Beats.tsx`: one idea per graphic (retention cliff, feed wall, text comparison, heartbeat, twist timeline, generic chat prompt, script cut).
  - `Shots.tsx`: Leo shots in `udm-studio`, with his mouth driven by the narration envelope. `Frames.tsx` (`UDM-Frames`) renders the plate, bad-frame and hero-frame stills.
- **Leo motion v2 (Dec 2026, from «The dirty trick» on; the user: «One second» Leo was "jumpy and stiff").** Every new video drives Leo with `makePerformance(envelopeDb, accents)` (`ff/motion.ts`) passed to `LeoStage` as `perf`:
  - `talk` is a smooth speech-presence curve (never the raw envelope: it flipped per syllable and the nod/arm jumped with it);
  - `face.mouth` is real lip sync from the voice (VinylPerson uses it instead of the synthesised syllables);
  - `nod` follows stressed syllables; `gesture` is phrase energy plus authored **accents** (words Leo hits: anticipation → hit → settle);
  - poses change through `poseAt` keys (anticipation + overshoot), never by swapping the pose between frames; scale the gesture to 0 when the arms are busy (crossed, at the temple, typing);
  - no blink on frame 0 or on the last frames (loop).
  Measured on «The dirty trick»: arm jumps > 3°/frame went from 201 to 14 (only the deliberate hits), max head jump 2.9° → 0.7° per frame.
- Video pattern: the video practises what it teaches. Frame 0 is Leo's face, close, with the camera already moving and an event before 0.5 s. Every lesson is SHOWN, not just said. Use at most 3 full-frame impacts. The last shot lands on the frame-0 framing for a seamless loop.
- **Long-form (Dec 2026, the user's decision):** 16:9 YouTube videos of 3–4 min alongside the Shorts, first one «YouTube Automation Doesn't Work (What Actually Does)» (`guiones/undiamas/automation-doesnt-work.en.txt`).
  - Leo is a character: his stories and numbers may be written with creative licence (no need to be literal).
  - Long-form ends on a subscribe ask ("if you want to learn what actually works, subscribe"); Shorts keep no CTA.
  - Shape: 15–20 s cold open with a promise, chapters of 30–45 s (each a mini-arc with a bridge), twist at ~75 %, short close. Lower-third captions and big type on key lines only (not 1–3 word captions throughout).
  - Render (the user, Dec 2026): quality first. A 4–5 h cloud render is fine; don't cut 3D shots or effects to save render time, especially on the first long-form.
  - 16:9 kit: `long/kit16.tsx` (live defocused 3D `Backdrop` behind every graphic, `Chapter16` chip top-left, `Captions16` lower line), `long/framing16.ts` (`leoCam`: Leo on a third, the window or neon on the other), `long/Beats16.tsx`. Keep graphics clear of the chapter chip (top-left, y < 150) and the loop tracker (top-right, x > 1440, y < 270). Put a `Scrim` behind type that sits over the set (the neon and the whiteboard fight it). Close-ups at fov ≥ 27 (tighter crops Leo's big head).
- **Sound repetition budget (the user, Dec 2026: "a very distinctive [sound] used over and over gets annoying").** Every new video writes its SFX as a cue sheet on `long/sound.ts`:
  - glue (whooshes, pops, ticks, paper, soft thuds) only as pools (`'@whoosh'`), rotated with pitch/level jitter;
  - accents ≤ 3 uses, ≥ 20 s apart; signatures (impacts, sub-drops, scissors, knock, coin, heartbeat…) once per video; deliberate devices (e.g. the loop tracker's open/paid sounds) go in `ALLOW`.
  - `node scripts/sfx-audit.mjs <cues.ts>` must pass. Check the mix with a sound-only composition (`UDM-Automation-Sound`, renders in ~1.5 min): SFX momentary peaks no louder than the voice's p90 (≈ −17 LUFS before mastering); beds 10–14 dB under the voice.
- **World pass (Dec 2026, the user: "sets, acting, props and the cast"; look test `UDM-WorldTest`, approved Dec 2026: "the set is perfect, I like the cast").**
  - Sets (all in `sets/`, registered in `world3d/sets.tsx`; any Leo shot picks one with `LeoStage set=…`):
    - `udm-street` (`Street.tsx`): wet block after midnight, rain, sodium lamps, four generic storefronts (laundromat, 24-hour shop with a lime OPEN neon, shutter, noodle bar). Anchors in `STREET`.
    - `udm-apartment` (`Apartment.tsx`, `night` / `day`): Leo's first room for flashbacks: mattress on the floor, folding table, old laptop, sticky-note plan wall, unpacked boxes, blinds. Tidy and small (discipline, not misery). Anchors in `APARTMENT`.
    - `udm-guru-stage` (`GuruStage.tsx`): seminar stage, LED wall with a rising arrow and AUTOPILOT, spotlights through haze, coral stage lip, seats in the dark. Satire of a type, never a real event. Anchors in `GURU_STAGE`.
  - Cast (`characters/cast.tsx`, same vinyl style): **Young Leo** (`udm-young`: charcoal hoodie, headphones round the neck, no stubble, a little tired) for flashbacks; **Chase, the guru** (`udm-guru`, name chosen by the user: cream linen suit, black tee, gold chain, shades on bleached hair, veneer grin, coral rim) as the foil. An original character, never a real person.
  - Props (`props/Props.tsx`, via `Actor3D.held` + `heldProp(kind, t, {lift})`): phone, coffee (with `sipCurve`), marker, notebook, mic, shipping box.
  - Acting (`ff/acting.ts` + poses in `characters/poses.ts`): `eyeDarts` (holds on the lens with micro re-fixations; authored glances `think` / `recall` / `aside`); gestures `handUp`, `frameBox`, `chop`, `handsLow`, `cuffFix`, `present`, `bigVision`, `temple`, `steeple` (plus the older `leanIn`, `point`, `shrug`, `beckon`, `armsCrossed`, `think`).
- **Visual upgrade plan (Dec 2026, the user: "trying to look like a million-subs channel but coming up short"):** `VISUAL_UPGRADE.md`. Look-dev frames first, then light and lens, then real 3D characters; all opt-in so Lumbre is untouched.
- **Cadence and slate (Dec 2026):** 1 Short a day, 1 long-form a week (2 once two in a row hit CTR ≥ 5 % and average view ≥ 45 %). Series, weekly template and the ordered list of videos: `SLATE.md`.
- Results log (the user's real metrics from screenshots; used to read what works):
  - «One second» (YouTube Shorts, new account, Dec 2026). First ~86 min: 403 views, 260 engaged views, 71.8 % "stayed to watch" (28.2 % swiped), +1 subscriber. Views were flat for about an hour, then took off. Retention curve still pending at the time. A little later: 445 views and 2.7 h watch time, about 22 s average per view (~28 % of 78 s; an estimate from rounded figures). The hook held; the middle leaks. At ~107 min: 522 views, 329 engaged, 73.6 % stayed to watch, 3.2 h watch time (~22 s per view), +2 subscribers.
  - «One second», ~8 h after publishing (YouTube's own figures): 1,190 views, 717 engaged, 70.1 % stayed to watch (29.9 % swiped), **average view duration 0:37** (~47 % of 78 s; the earlier ~22 s was an estimate from rounded watch time), +5 subscribers. Views grew in steps (test batches) to ~1.15K by ~4 h, then flat.
  - «The dirty trick» (YouTube Shorts, Dec 2026, same account). First few hours: 170 views, 106 engaged views, 74.1 % "stayed to watch" (25.9 % swiped), 0 subscribers, 0 hype. Views were flat at first, then took off (same pattern as «One second»). Retention curve pending (YouTube: up to 2 days).
  - «The dirty trick», ~5 h after publishing: 365 views, 235 engaged, 72.1 % stayed to watch (27.9 % swiped), **average view duration 0:28** (~38 % of 72.9 s), +1 subscriber. Views came in two steps (~1 h and ~3 h), then flat from ~4 h. About a third of «One second»'s reach at the same age with a slightly better swipe rate: the opening holds, the middle leaks more (0:28 vs 0:37). Reading: average view duration, not the first second, is what limits reach now; «Autopilot» (62 s, story-driven, a twist at 72 %) is the test of that.
- **Safe zones (Dec 2026, after «Autopilot» on a phone: low captions under the title row, lower-right labels under the buttons, the FRAME counter under the back arrow).** Masks in `src/data/safe-zones.json`, kit helpers in `ff/safe.ts`.
  - Keep text below y 200 and above y 1500. Between y 700 and 1700, keep it left of x 920 (the like/comment/share column).
  - `Captions` clamps itself into that zone by default. A beat that needs the lower screen moves its graphic up; it does not push the captions down.
  - The three published Shorts pass `safe={false}` so their re-renders match what went out.
  - Every new Short is registered wrapped in `withSafeProbe` (`src/qa/SafeProbe.tsx`), and `npm run safe-zone -- <CompId>` must pass before delivery. It renders a frame every 0.5 s, measures every DOM text box, and reports COVERED / CUT OFF / CLASH (caption over graphic text) with times. It writes `out/safe/<id>/sheet.jpg`. Autopilot measured 23 problems on 43 % of frames. Text inside the 3D canvas isn't measured.
- **Story Shorts (Dec 2026, the user: "try something like this, a story"):** structure from the VI7 reference in `STORY_SHORTS.md`.
  - Use Leo's first-person stories with a time/place/views stamp, a view ladder with a false plateau, and a twist that answers the hook.
  - Keep the loop, not "part 2". Never use the reference's "different life" promise.
  - First one delivered: «Day 47» (`guiones/undiamas/day-47.en.txt`, `deliveries/2026-12-04-undiamas-day-47/`), an inspirational story about showing up one more day. First Short with the film look.
- **Film-look renders in the cloud (Dec 2026, measured on «Day 47»):**
  - The expensive pass is ambient occlusion (N8AO), not motion blur. On a set shot, 24 frames took 116 s at full quality, 124 s with motion blur off, and 42 s with AO off. `REMOTION_LITE_NOAO=1` turns AO off and keeps everything else; that's how «Day 47» was rendered (the user approved the trade for speed).
  - Never use a live CSS `blur()` on a full-frame image: bake it into a `.blur.jpg` (`StoryPlate` reads `<src>.blur.jpg`).
  - A task in the cloud stops at 2 h. Render long or heavy Shorts in muted `--frames` chunks plus the `-Sound` comp for audio, run it detached with `setsid nohup`, then join with ffmpeg concat (`-c:v copy`) plus the audio.
  - The joined master can exceed GitHub's 100 MB limit: re-encode with x264 CRF 19 (`-c:a copy`), then QA again.
- **Vary the themes (Dec 2026, the user):** the "viewers left at second X" retention motif isn't a recurring theme. Use it only when a video is about that, not in every script.
