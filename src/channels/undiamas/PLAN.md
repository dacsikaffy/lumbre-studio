# First Frame: growth plan (Dec 2026)

Goal (the user): make the channel look, sound and run like a million-subscriber channel. We can't promise the subscribers; we can build the channel that earns them. Every claim on screen stays a real number.

## Where we are (real data)
- «One second»: 1,190 views, 70.1 % stayed to watch, avg view 0:37 of 78 s (~47 %), +5 subs, no CTA.
- «The dirty trick»: early 74.1 % stayed to watch; same flat-then-climb pattern.
- First long-form (4:00) delivered. Its QA: 42 % of the time visually still (target ≤ 25 %), dark frame 0 (on purpose).
- Strengths: the hook works (70–74 % stay), real numbers, a recognisable host, a sound-design system.
- Weak spots: the middle of a Short leaks (47 % average), long-form leans on static graphics, Leo lives in one room, thumbnails don't use the real Leo, every long render hits the 2 h cloud limit.

## What a million-sub channel has that we don't yet
1. **A world, not a room.** Story channels cut to the story happening: the warehouse, the street, the bad meeting. We tell it from a desk.
2. **A cast.** One host, plus a foil to argue with. Conflict makes stories.
3. **A packaging system.** The same host, faces and type on every thumbnail, recognisable in the feed before the title is read.
4. **A format people come back for.** Named series, not one-off topics.
5. **A schedule.** Same days, every week.
6. **A feedback loop.** Every upload's retention curve changes the next script.

## Phase 0: this week (packaging and plumbing)
| What | Who |
|---|---|
| Thumbnail kit: the real 3D Leo in ~8 expressions/poses on the white grid layout the user designed; template for "big number + ≤ 4 words"; generic AI icon instead of logos | Claude |
| Long-form thumbnail redo in that kit ($0.00 only if real; else 70 %) | Claude |
| Channel banner, watermark, end-screen template (16:9 + Shorts) | Claude |
| `render-chunks`: split any render into < 90 min chunks and join them automatically (no more recovery jobs at the 2 h limit) | Claude |
| Link both Shorts to the long-form (Related video); end screen on the long-form | User (Studio) |

## Phase 1: weeks 1–4 (expand the world)
- **3 new sets**, each reusable in many stories:
  - a city street at night (the "walk and talk");
  - a cramped first apartment desk (Leo's beginnings, flashbacks);
  - a slick "guru" stage/office (where bad advice lives).
- **Story re-enactments:** long-form chapters cut to Leo in the scene the story describes. Target ≤ 25 % still time with no graphic held over 6 s.
- **A foil character:** a smooth "automation guru", an original character, never a real person. Leo debunks him. Gives every video a villain without attacking anyone real.
- **Leo acting pass:**
  - a library of 10 signature gestures (lean-in "come here", the count on fingers, the frame-box with hands);
  - eye darts and micro-expressions on every line;
  - props (phone, coffee, marker).
- **Sonic logo:** one 1 s sting (the FRAME counter tick + lime shimmer) on every video; music palette of 3 tracks max, so the channel *sounds* the same.

## Phase 2: weeks 4–12 (formats and cadence)
- **Cadence:** 3 Shorts a week, plus 1 long-form every 2 weeks. Each long-form yields 4–6 Shorts (cut list in each `publish.md`), so most Shorts are cheap.
- **Named series**, so viewers know what they'll get:
  - **"Tested on my channel"**: one experiment per video, real before/after numbers (the moat: nobody else has these numbers).
  - **"Frame Zero"**: a teardown of the first second of a video. Original mock-ups, or creators' own submissions with permission.
  - **"The 0 → 100K log"**: a monthly build-in-public update with the channel's real stats. Viewers root for the climb.
- **Retention loop:** after 48 h, the user screenshots the retention curve. Claude marks the exact second it leaks, writes a 5-line post-mortem into the results log, and the next script fixes it.
- **Targets to beat** (Shorts 60–80 s): stay ≥ 72 %, avg view ≥ 55 %. Long-form: CTR ≥ 5 %, avg view ≥ 45 %.

## Phase 3: month 3+ (scale)
- **Spanish audio track** on every long-form (YouTube multi-language audio): same picture, Spanish narration + captions. The user's old TikTok audience is Spanish. Needs the narration from ElevenLabs (the user).
- **AWS Lambda rendering** once the memory cap is lifted: long-form in minutes, not hours.
- **Community posts and a lead magnet:** e.g. "the first-second checklist". Only once there is real demand in the comments.

## What only the user can do
- Record or generate narration (ElevenLabs keys aren't in the cloud).
- Upload, schedule, and set Related video and end screens.
- Send analytics screenshots, at 2 h, 24 h and 48 h with the retention curve.
- Approve new characters, sets and series names.

## Rules that don't change
- Real numbers only.
- No Anthropic or Claude logos; never imply endorsement.
- No money promises.
- Hustle without burnout.
