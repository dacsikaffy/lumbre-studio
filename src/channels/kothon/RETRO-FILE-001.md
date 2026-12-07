# FILE 001 "The Recruit": retrospective (Dec 2026)

Made in one night: script, 82 Flow images, narration, mix, edit, depth pass, re-render, brand, 3 thumbnail rounds.
Published as "Mossad Recruits You (And You Can't Tell Anyone)", 11:23.

## Numbers from the cut
| | FILE 001 | Target |
|---|---|---|
| Runtime | 11:23 | 12–16 min |
| Shots | 187, average 3.65 s | ≤ 3 s |
| Shots over 5 s | 37 | 0–5 |
| Unique images | 81 (156 runs; b1-13 and b1-14 ×5, b1-05 and b4-15 ×4) | ~120, no image more than twice |
| Code-drawn "Files" graphics | ~15 % of screen time | 30–40 % |
| Depth shots | 14 of 25 tried, retrofitted | planned in the prompts |
| Thumbnail rounds | 3 (dark portraits → dark situations → bright comic + MOSSAD) | 1 |

## What worked (keep)
- The format: second-person POV, cold open with a stake and a clock ("you have until he finishes it"), stages, a twist that rewrites the opening (Dov), a callback ending. The script followed the plan in REFERENCES.md.
- Sound: per-stage music beds, room tone, silence before reveals, mastered to −14 LUFS. The user liked it.
- Cloud pipeline: cues anchored to narration words, chunked renders (~25 min per half), encode under 400 MiB.
- Depth as rigid cut-out layers (not warping), blinks, typed place/date supers, light leaks.
- Bright packaging (lightness 56–64 vs 22–39) with MOSSAD huge, checked in a dark-feed mock-up.

## What to fix
### Packaging comes first, not last
Title and 3 thumbnail concepts are decided **before** the script, and the thumbnail art is Flow batch 1. Rules learned:
- Bright daylight comic art, the agency name huge in black, one hook line in an oxblood block, a situation (not a portrait).
- Run the dark-feed test (`out/kothon/thumbs/feed-test.jpg` method): lightness ≥ 45.
- Title: second person + agency + stake (the proven POV pattern).

### Images: more of them, planned for motion
- Budget ~120 unique images for 12 min (FILE 001 had 81 and reused them, and the long holds show).
- Write prompts with depth in mind: one figure, clean silhouette, nothing (table, lamp, railing) bridging figure and background. Two-figure wides failed 9 of 11 times.
- For 10–15 hero shots ask Flow for a matching **clean plate** (the same scene with nobody in it), so the depth layers need no inpainting.
- 3–5 Veo clips for hero moments (cold open, twist, ending).
- Raise the code-drawn graphics to 30 %: dossiers, maps with routes, newspaper clippings, ID cards, intercepts. They cost no Flow time.

### Style: decide now, while the channel is one video old
The bright comic thumbnails clearly beat the flat noir in the feed, but the video is flat noir, so a click lands in a different look.
Option A: switch the video style anchor to the comic-line look (daylight scenes bright, night scenes still one hard light).
Option B: keep noir in the video, comic only on thumbnails. Recommendation: A for FILE 002, judged on FILE 001's retention data.
Outlines also help the depth cutter (clear edges).

### Narration
Whisper heard: "Mea Amit" (Meir Amit), "Tiberius" (Tiberias), "Dove" (Dov), "Paul Renault" / "Paul Vainour" (Renaud), "Camel Amin Thabet" (Kamel), and "And I'm sorry." after "You passed." — check those by ear.
From FILE 002: a pronunciation list per script (phonetic spellings or an ElevenLabs pronunciation dictionary), and a name check on the transcript before anything is timed to it.
Ship an SRT with correct spellings (we have word timings).

### Process
- Build depth, blinks and supers into the first edit; FILE 001 rendered twice.
- Shot pacing check: no hold over 5 s unless it's a reveal.
- Fact sheet per episode: every real name, date and place with a public source.
- Watch the mid-video subscribe ask (~4:00) in the retention graph.

## The user's side
- Flow: download at 2K; attach the character sheet named above each prompt; send in batch order with the batch names.
- Thumbnail art first, then the scene batches.
- Narration: either add the ElevenLabs key to this environment as a network secret (so narration and fixes happen here), or generate with the pronunciation list.
- After publishing: screenshots at 24 h, 48 h and 7 days (impressions, CTR, average view duration, the retention graph, traffic sources, the Test & Compare result).
- Upload checklist: AI disclosure on, chapters, SRT, end screen to the next file, a "Kothon Files" playlist, pinned comment.

## Sprint risk
YouTube demotes mass-produced, templated AI channels ("inauthentic content"). At one video every 1–2 days the protection is
real differences between episodes: a different agency, era, country, ordeal and twist each time, original research, and
an episode-specific cold open, not the same script with nouns swapped.
