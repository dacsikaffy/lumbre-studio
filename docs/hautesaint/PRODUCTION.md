# HauteSaint: producing a character video

From the user's narration to a finished MP4. The Spanish channel's `new-video` / `make` / `qa` are not used here.

## 0. Once per cloud session

```
bash scripts/cloud-setup.sh
```

This installs npm, ffmpeg, whisper.cpp and the Whisper model.

- The model comes from Hugging Face. The environment's allowed domains must include `huggingface.co` and `us.aws.cdn.hf.co` (added Dec 2026).
- Renders use the pre-installed Chromium automatically.

## 1. Prepare: `npm run hs:prep`

```
npm run hs:prep -- <slug> <narration.mp3> --script guiones/hautesaint/<slug>.txt
```

What it does:

1. **Keeps the original** untouched as `narration/raw/hs-<slug>.mp3`.
2. **Tightens** the narration into `public/hautesaint/<slug>.mp3`. This is the shared rule: no leading silence, pauses over 0.35 s cut to 0.35 s, paragraph breaks kept at 0.5 s, speed 1.0.
   - Change these with `--speed` or `--paragraph`.
3. **Times every word with Whisper** (English) and aligns the script to those timings.
   - Captions show the script's own words: brand names, British spelling, your punctuation.
   - Words Whisper misheard or merged take their timing from the words around them.
   - `*word*` in the script marks the phrase's emphasis (italic and a brass hairline).
4. **Scaffolds `src/channels/hautesaint/videos/<slug>.tsx`** with a first shot plan: cuts on sentence ends, shots of about 6 s.
   - It registers the composition `HS-<Id>`.
   - `--force` re-scaffolds the shot plan. Otherwise an edited file is kept.

If Whisper is unavailable, the script's words are spread across the measured speech instead. QA flags these timings as approximate.

## 2. Shape the film

Edit the shot list in `videos/<slug>.tsx` together with the user:

```ts
shots: [
  shot('corridor', {dur: 363}),
  shot('lounge', {dur: 378, from: 140, in: {kind: 'blinds'}}),
  …
]
```

- **Shot library:** `scenes/library.ts` (corridor, lounge, boutique, quai). Each shot carries its own caption placement and print finish.
- **`from`** starts a shot partway into its scene.
- **Transitions:** cut (the default, cut on a word), `blinds`, `pillar`, `fade` and `dip`.
- **New shots:** build them as `*Shot` components in `scenes/` and add them to the library.
- **Length:** the film runs exactly as long as the tightened narration. The last shot holds to the end.
- **Preview:** `npx remotion studio`, or `npm run hs:make -- <Id> --draft` for a quick half-resolution MP4.

## 3. Make: `npm run hs:make`

```
npm run hs:make -- <Id> [--deliver]
```

- **Steps:** render, then master to −14 LUFS / −1 dBTP (shared `scripts/master.mjs`), then QA.
- **Output:** `out/hautesaint/<slug>.mp4`. One file serves every platform.
- **`--deliver`** copies it to `deliveries/<date>-hautesaint-<slug>/`. Commit it there with `git add -f`, never on `main`.

QA (`npm run hs:qa -- <slug>`):

- **Fails** on:
  - wrong format (anything but 1080×1920, 60 fps, H.264 + AAC);
  - a length that doesn't match the narration;
  - loudness or true peak out of range;
  - a voice that doesn't start straight away;
  - missing captions;
  - a file of 100 MB or more.
- **Warns** on approximate timings, and on still stretches over 2 s that add up to more than 25 % of the film.
- **Contact sheet:** writes `out/hautesaint/<slug>.sheet.jpg`.

## Uploading

Turn on TikTok's "AI-generated content" label when the visuals are generated (shared rule).
