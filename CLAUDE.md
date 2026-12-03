# Project rules (YT-animations)

Remotion engine for vertical (1080×1920, 60 fps) Shorts. Keep the chat with the user in English.

## Channels in this repo

Three channels share one engine (map of what is shared and what is per channel: `docs/ENGINE.md`):
- **Spanish channel** (Bible / Christian relationships, Spanish content): every rule in this file applies.
- **HauteSaint** (English, ~60 s Shorts, its own visuals, characters and sets): follow `src/channels/hautesaint/CLAUDE.md`. From this file only the sections marked **(shared, all channels)** apply to it.
- **First Frame** (code name Un Día Más, `undiamas`; English since Dec 2026, 60–90 s, teaching how to make viral videos with Claude + creator hustle; its own 3D look and characters): follow `src/channels/undiamas/CLAUDE.md`. Same rule: only the **(shared, all channels)** sections of this file apply.

Before starting, be sure which channel the task is for; if it is unclear, ask. A change to shared engine code must keep the other channel rendering as before.

## Narration: always tighten before syncing (mandatory) (shared, all channels)

Every narration from ElevenLabs goes through `scripts/tighten-audio.mjs` **before** anything is timed to it: Whisper word timings, captions, `durationInFrames`, scene beats, the script data file.
Long pauses (0.8–1.5 s) leave the screen still, and that is where viewers swipe.

- The ElevenLabs original is kept untouched in `narration/raw/<id>.mp3`. The tightened file goes to `public/<id>.mp3`, and only that file is analyzed and used in the video.
- Rules:
  - **Start:** no leading silence (the voice starts at frame 0–2).
  - **Inside:** every pause longer than **0.35 s** is cut to exactly 0.35 s (−38 dB threshold). Cuts land in measured silences with 10 ms fades, so no words are clipped and there are no clicks.
  - **End:** 0.12 s after the last word plus a 30 ms fade, so the loop back to frame 0 is immediate.
  - **Speed:** `npm run new-video` uses 1.05 by default (Nov 2026, for retention pacing); pass `--speed 1` if the read already sounds fast. Standalone `npm run tighten` stays at 1.0 unless `--speed` is given. `--paragraph 0.5` gives pauses that were ≥ 1 s (paragraph breaks, "...") a little more air.
- `npm run new-video` does this automatically (raw → tighten → analyze). Use `--no-tighten` only if the user explicitly asks.
- Standalone: `npm run tighten -- narration/raw/<id>.mp3 public/<id>.mp3`. It prints the original vs. new duration, seconds removed and the exact frame count at 60 fps.
- If a narration is replaced or re-tightened, re-run `npm run narration -- public/<id>.mp3 <id>`. Scenes re-sync by themselves because they are timed from words.

## New video workflow (Spanish channel)

`npm run new-video -- <Id> <narration> <script.txt> [listicle|story|contrast|verse]` → edit sections in `src/data/videos/<id>.ts` → `npm run make -- <Id>`. Full guide: `docs/NEW_VIDEO.md`.

## Other standing rules (Spanish channel)

- Loop ending in scripts: the last line ends ONLY on an open connector ("…y envíaselo a esa amiga, porque…"), and the hook completes the sentence when the video restarts. Never repeat the hook's opening words at the end, or the sentence plays twice at the loop. `check-script` warns about it. Fix it in the script text; don't re-cut finished videos unless the user asks.
- Frame-0 hook = KINETIC short title (default `hook.style: 'kinetic'`): the first clause (≤ 8 words), word by word with the voice, and captions continue below. On YouTube Shorts a full-sentence title wall on frame 0 got 28% "stayed to watch" vs 43–51% for openings with less text. Never put "Parte 2" or other series labels on a video. Multi-word `[keys like this]` are allowed (each word gets the box).
- Comment prompt = a short declaration of faith ("…escribe Confío", "Dios primero", "No me conformo"), not "escribe 1, 2 o 3". On Facebook "Confío" got about 2.5x the comment rate. Set `comment.text` to the same declaration.
- Retention defaults for new videos: the frame-0 hook title (`hook`), the last-point re-hook (`rehook`), and `npm run check-script` on the script before the narration is generated. Length: Toon Glass / 3D videos aim for 60–80 s (Dec 2026, the user's decision; on TikTok only the 1-minute+ videos took off), so check them with `check-script -- <file> --tiktok-long`. Older 2D shorts stay at 25–35 s. Always: a curiosity hook of 14 words or fewer, a re-hook line before the last point, and a one-word-answer question at the end.
- First second (Dec 2026: «Lo que Dios vio» lost ~70 % of TikTok viewers in second 1; its frame 0 was a dark, defocused wide shot with a tiny character and a camera starting from rest). The first shot of every 3D video:
  - uses `coldOpen(...)` from `src/world3d/shots.ts`: a sharp face close-up, camera already moving at frame 0, and a `punch` cut before 1 s;
  - sets `hit: true` for a sound hit on frame 0;
  - has a visible event on the face in the first 0.5 s (expression change, tear, phone buzz);
  - has no depth of field and no dark wide establishing shot (establish the place later).

  Open the script in the action, not with the context. `npm run qa` checks "Primer segundo": sharpness, movement, brightness and contrast of the opening against the rest of the video. It must pass.
- Text overlay for 3D videos = `overlay: 'cinema'` in `defineVideo` (Dec 2026, the user's decision: the classic layer crowded the faces). It shows captions of 1–3 words at a time, synced to the voice, white with a dark outline, on one line below the faces, with the keyword in gold. There is no title wall, no coin row, no verse pill and no re-hook stamp. A small point number pops for 1 s when each point starts, and the comment bubble stays at the end. The kinetic-title and caption-layout rules above apply to the 2D videos. Preview any 3D video with it in Studio → Cinema-Preview.
- Story scripts for 3D videos (Dec 2026, from the two reference Shorts). They tell a proven topic as a third-person story instead of a "3 reasons" list:
  - Line 1 is the strangest moment, in action, with a twist (≤ 12 words): "Le dijo que lo había perdido todo… y no era verdad".
  - The context comes after the hook, and the story starts by ~4 s.
  - Use concrete details (days, objects, places), short spoken lines from the characters, and escalation through time.
  - End with a twist that pays off line 1, then at most one line of lesson, then the short CTA with the loop connector.

  Check with `check-script -- <file> --tiktok-long --story`. List scripts keep the list rules; the first point must arrive by ≤ 5.5 s even with an open loop («Cualquiera es dulce» leaked viewers at 6.9 s).
- 0:04 handoff and short close (FB, Nov 2026: −15–20 % at 0:04–0:05 and a cliff when the CTA starts): first point ≤ 5 s in, with an open loop on the hook ("…y la última casi nadie la nota"); `defineVideo` whips + punches the first cut automatically. Closing line ≤ 11 words, a declaration, no recap scene; the `cta` section uses `continue: true` and the HUD stays until the loop. `check-script` warns on both.
- Story arc (Dec 2026, `docs/STORY_ARC.md`): the biggest peak first (≤ 3.5 s), then a valley→peak cycle every ≤ 9 s, each point bridging to the next ("…pero la dos duele más."), a twist (`^^`) that answers the hook in its own words at 60–85 %, and the end ≤ 8 s after the last peak. Mark peaks in the script with `^` / `^^`; `check-script` draws the arc and `new-video` turns the marks into `peak` / `twist` sections (music dip, reverse swell, hit; in 3D a push-in and light pulse). Paste the `--tts` output into ElevenLabs, not the marked file.
- Visual rhythm (Nov 2026): the image should never sit still for more than 2 s. `defineVideo` reframes the camera on each new caption block (`reframe: false` turns it off); `npm run qa` reports the % of time in still stretches (target ≤ 25 %; Nov 2026 videos measured 28–83 %).
- Monetization (Nov 2026): keyword CTA "comenta FE" → ManyChat DM with the Shopify link. Phrase the CTA as an offer, never as "comment if you agree" (Meta engagement-bait demotion). Full guide and DM copy: `docs/MONETIZATION.md`.
- No WhatsApp / "link in bio" / "link in first comment" pop-up or pill inside videos (Dec 2026, the user's decision). The WhatsApp community lives only in the DM and the bio. `npm run make` outputs one file for every platform.
- TikTok For You safety (Nov 2026: GodClosesDoor and ChosenMan lost For You eligibility at their peak, "Community Guidelines"): no self-harm-adjacent imagery or words (cutting, blood, broken glass that cuts, "lloras toda la noche"), no vivid abuse/control language ("juega con tu mente", "te hace rogar"); say the same thing in positive terms. Turn on TikTok's "AI-generated content" label on every upload (AI voice + generated visuals). `check-script` flags risky words.
- Captions use `layout: 'center'` (the default in `defineVideo`): block centred at y 1240, verse pill at the top. Do not put captions back at the top; TikTok's top bar covers them. Videos 1–3 stay `'classic'` because they are already published.
- Characters: the modern cast is **Toon Glass** (Dec 2026, `src/characters/ToonPerson.tsx`, `docs/STYLE_GUIDE.md` §4). It has big heads, a dark outline, frosted-glass skin, colour-block clothes, one hard shadow from the world light, and the light within as the only glow. Faces are always on: script `face: {expr: [...]}`. Each `outfit` is a recurring character (Mateo, Sofía, Dani, Lucía, Tomás, Vale, Noa, Ana). The robed Bible cast is unchanged. `look: 'glass'` is only for re-rendering published videos.
- Final audio is mastered to −14 LUFS / −1 dBTP (`npm run make` does it), and QA must pass.
- 8 GB RAM PC: if Chrome runs out of memory, use `npm run make -- <Id> --lowmem`.
- Sound effects: new variants via `npm run sfx:gen` (key in `.env`, never in code or chat), then `npm run sfx:catalog`.

## AWS Lambda rendering (shared, all channels)
See `docs/AWS-LAMBDA.md`. Shared AWS account; keys in `.env`; private random site name; waiting on AWS to lift the 512 MB memory cap.

## Cloud sessions (claude.ai/code, from the phone) (shared, all channels)
The repo is `dacsikaffy/lumbre-studio` (private). Cloud sessions run on Linux with no `.env`, no `tools/`, no `out/`.

- **Setup, once per session:** `bash scripts/cloud-setup.sh` (idempotent: `npm ci`, ffmpeg via apt, whisper.cpp v1.8.2 built in `tools/whisper`, the small model, `npx remotion browser ensure`). Whisper is found at `tools/whisper/build/bin/whisper-cli` on Linux and `tools/whisper/bin/Release/whisper-cli.exe` on Windows (override with `WHISPER_CLI`).
- **Browser in the cloud:** Remotion can't download its Chrome here, and Google Fonts time out unless Chrome goes through the proxy. Pass `--browser-executable=scripts/cloud-chrome.sh` to `remotion render`/`still` (it uses the pre-installed Chromium plus the session proxy).
- **Concurrency is automatic** (Dec 2026): `remotion.config.ts` opens one Chrome tab per CPU core while there is ~3.5 GB of memory per tab (4 in a standard cloud container) and uses the software GL renderer `swangle` on Linux. `npm run make -- <Id>` works as on the PC; if Chrome is killed, use `RENDER_CONCURRENCY=1` or `--lowmem`. `--draft` skips motion blur, focus blur, grain, bloom and shadows for fast review renders.
- **Deliver MP4s on a branch under `deliveries/`** (e.g. `deliveries/2026-11-28-oracion-noche`): commit the finished `<id>.master.mp4` there with `git add -f` (renders are gitignored), never on `main`. Keep each file under 100 MB.
- **Never commit secrets:** `.env`, keys, tokens. ElevenLabs/YouTube keys are not in the cloud unless the user adds them as environment variables; if a step needs one (new narration, `sfx:gen`, `demand`), say so instead of working around it.
- **Never push to `main` unless the user asks.** Work on a branch.
- **Long-form videos (16:9 WomenVideo, MagdalenaVideo, Oracion-*) wait for AWS Lambda** (`docs/AWS-LAMBDA.md`): they take hours and too much memory for a cloud container. Prepare scripts, data and thumbnails in the cloud; render long-form on the PC or on Lambda once the memory cap is lifted.
- Not in the repo (local PC only): `src/race/`, `docs/race/`, `scripts/race-stills.mjs` (another brand; `Root.tsx` loads them only if present), `study/`, `narration/raw/`, `products/*/out/`.
