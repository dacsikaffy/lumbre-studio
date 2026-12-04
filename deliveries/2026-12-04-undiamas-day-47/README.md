# First Frame · «Day 47» (EN)

- `udm-day47.master.mp4`: 1080×1920, 60 fps, 62.60 s (3756 frames); −14.2 LUFS / −1.1 dBTP.
- `thumbnail.jpg`: cover (TikTok cover / YouTube Shorts thumbnail).
- `qa-contact-sheet.jpg`: one frame every 3 s.
- `captions.md`: titles and captions for YouTube, TikTok and Instagram.

QA: loudness ✓, true peak ✓, captions ✓, first second ✓ (sharp 94 %, moving, brightness 34 %), safe zones ✓
(no text under any platform's UI). Visual rhythm: 30 % still (target ≤ 25 %). The longest holds are the graphic
beats where the story reads on a screen (the views ladder 42–46 s, the typed question 17–21 s, the profile grid
7–10 s); kept on purpose for this quieter story format. Loop seam: the camera glides from the studio back into the
day-46 close-up, which completes the sentence ("…because" → "I almost deleted my channel…").

Story (first person, fiction): day 46, password typed, cursor on DELETE → 45 videos, best one 200 views → every
morning the same table and mug, one question to Claude a night, one sticky note a day; the views never move → he
sees the wall of 45 notes, closes the box, posts one more → 380 → 6,048 → 41,327 and one comment, "I needed this
today." → match cut: today, the studio, same mug: "I didn't need a better video that night. I needed day 47." →
"Nobody can promise you're next. Quitting is the only sure no." → loop.

Render note: rendered in the cloud in 4 chunks plus an audio-only pass, joined, then re-encoded once (x264 CRF 19, SSIM 0.989 vs. the joined file) to fit under 100 MB. Ambient
occlusion was off for this render (REMOTION_LITE_NOAO=1, ~3× faster on the set shots); motion blur, bloom, grain,
chroma and the film lighting are on. This is the first Short with the film look.

Upload: turn on TikTok's "AI-generated content" label. No comment CTA (channel rule).
Source: `UDM-Day47` (`src/channels/undiamas/videos/Day47.tsx`), cover `UDM-Thumb-Day47`.
