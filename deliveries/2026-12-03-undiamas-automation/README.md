# First Frame · «YouTube Automation Doesn't Work (Here's What Does)» (EN, long-form)

- `udm-automation.mp4`: 1920×1080, 60 fps, 4:00.13 (14408 frames); −14.1 LUFS / −1.2 dBTP. A 2-pass 3 Mbps copy (98 MB) to fit git's 100 MB limit. The full-quality master (crf 16, 176 MB) was sent in the chat; upload that one to YouTube if you have it.
- `thumbnail-A.jpg`, `thumbnail-B.jpg`: engine-made thumbnails (backups; see `publish.md` for the recommended one).
- `captions.srt`: word-timed English captions (109 cues).
- `publish.md`: titles, thumbnail notes, description with chapters, pinned comment, upload settings, Shorts cut list.
- `qa-contact-sheet.jpg`: one frame every 3 s.

QA (master): loudness ✓, true peak ✓, audio = image ✓.
- Frame 0 brightness 14 % (QA wants 28 %): the night-studio look, kept on purpose («One second»: 16 %, «The dirty trick»: 20 %). The face is lit and sharp; brighter washed out the skin.
- Visual rhythm 42 % still (target ≤ 25 %): the long stretches are reading beats (story chain 2:19, with/without 3:27, text comparison 1:37, selling 0:40). They have a slow push + drift, which QA's motion measure doesn't count.
- Loop seam: not applicable (long-form ends on the subscribe card).

Render note: the cloud's 2 h task limit stopped the full render at frame 14250. Frames 0–14099 were recovered from the encoder's stream and checked against fresh renders (PSNR 46.9 dB). The tail, the cold open and four beats were re-rendered and spliced; every join was checked frame by frame (SSIM ≥ 0.98).

Sound: 174 word-timed cues, 83 files; signature sounds used once, accents ≤ 3× and ≥ 20 s apart (`node scripts/sfx-audit.mjs src/channels/undiamas/long/automationCues.ts`).

Source: `UDM-Automation` (`src/channels/undiamas/videos/AutomationLong.tsx`), sound `UDM-Automation-Sound`, thumbnails `UDM-Thumb-Automation-A/B`.
