# Story Shorts: what the VI7 reference does (Dec 2026)

The user sent a 105 s 2D animated TikTok (the "VI7" reference) as the model for a story-format First Frame Short. This is an analysis of its structure and pacing, to borrow the **craft**. Its story, lines, look and characters stay its own. Current draft built on it: `guiones/undiamas/day-47.en.txt` (inspirational; an earlier retention-themed draft, «Second four», was dropped: the user doesn't want the "viewers left at second X" motif in every video).

## The reference

| | |
|---|---|
| Format | 105.5 s, flat 2D, second person ("you"), present tense, one voice |
| Premise | A creator with 11 flop videos wakes up to a video taking off and lives one workday while the count climbs |
| Persistent title | Top banner the whole time: "YOU'RE ONLY ONE VIDEO AWAY FROM A DIFFERENT LIFE" (2 lines, keyword in red) |
| Stamp | Top-left, every scene: time + place ("06:42 BUS"), plus a running views count in red once the video blows up |
| Captions | 2–3 words, heavy italic caps, keyword in blue, mid-low |
| Cuts | 43 shots, mean 2.45 s, median 1.9 s |
| Lines | 2–9 words each; nearly every line has its own picture |

### Beat map

| Time | % | Beat | Device |
|---|---|---|---|
| 0.0 | 0 | "Imagine this. You've posted 11 videos. 94 views, 60, 103." | The banner is the hook. The voice sets the baseline with exact, tiny numbers. The first shot runs 9.5 s but never sits still (a hand scrolls the profile grid). |
| 6 | 6 | "Video 12 is just like the others. You post it, you expect nothing." | Lowered expectations |
| 13 | 12 | "6am. Your alarm." | Time jump, and the stamp changes |
| 18 | 17 | **"The app has a red number on it. 99+."** | First peak: an object, not a statement |
| 21–30 | 20–28 | "Must be a glitch… You put the phone down… Your thumb hovers… What if it's real?" | Delay. It stretches the moment before the reveal into 4 tiny actions |
| 31 | 29 | **"61,000 views. Your heart stops."** | The reveal, then an extreme eye close-up |
| 37 | 35 | "And you still have to go to work." | Grounding plus a ticking clock: life gets in the way of the dream |
| 44 | 42 | **"130,000."** (bus, scared to refresh) | Ladder step 1 |
| 47–50 | 45–47 | "Phones go in the locker. You last 15 minutes." | Obstacle |
| 52 | 49 | **"400,000."** (bathroom) | Ladder step 2 |
| 55 | 52 | **"900,000."** (bathroom *again*, the manager staring) | Ladder step 3 plus a joke (the repeated bathroom trip) |
| 59–66 | 56–63 | "Lunch break. Nothing. Still 900,000. Was that it?" | **False plateau**: the valley before the biggest jump |
| 67 | 64 | **"Wait. 1.6 million."** | The biggest jump so far |
| 69–75 | 65–71 | Texts the best friend, then **deletes it**: "Who would even believe you?" | The emotional valley: vulnerability, shown with an action |
| 76–79 | 72–75 | "Still smelling like fries. **3.1 million.**" | A sensory detail, then the last ladder step |
| 81–88 | 77–83 | "What if it doesn't stop?… **You were always just one video away.**" | The thesis line, which repeats the banner |
| 91 | 86 | **A message from a blue check: "We need to talk about your video."** | Twist / new hook |
| 96 | 91 | "You still set your alarm for six." | A grounded ending: humility |
| 100 | 95 | "Part two, tomorrow." → FOLLOW FOR PART 2 | Series bait (no loop) |

### Pacing

- **Cut rate:** one cut every 9.5 s at 0–10 s (one long moving shot); every 2.9 s at 10–30 s; every 1.9 s at 30–60 s; every 2.0 s at 60–90 s; every 5.3 s at 90–106 s (it slows down for the ending).
- **The view ladder roughly doubles each step:** 61k → 130k → 400k → 900k → (plateau) → 1.6M → 3.1M. It hits a new number every 3–12 s and saves the biggest jump for right after the false plateau.
- **Every obstacle is mundane:** alarm, bus, locker, bathroom ×2, manager, lunch. A mundane obstacle costs no explanation, and the audience has lived every one of them.

## Why it holds

1. **Every frame carries the premise.** The banner works as a title that never leaves, so a viewer who lands at second 40 still knows the stakes. The stamp tells them when and where they are.
2. **The scoreboard.** One number gets bigger and you want to see the next one. Under all the story beats, this is the retention engine.
3. **Specific little numbers first.** "94, 60, 103" is believable, and believable lows make the highs land.
4. **Delay the reveal with actions, not words.** Before "61,000" come four physical beats (put the phone down, pick it up, thumb hovers, tap).
5. **A false plateau before the biggest jump.** "Was that it?" is the valley that makes "1.6 million" a peak (`docs/STORY_ARC.md`'s valley→peak cycle, done right).
6. **Feelings through actions.** He types the text and deletes it. The script never says "you feel lonely".
7. **Sensory, grounded details.** The fries smell, the locker, the manager. They keep a fantasy feeling real.
8. **One line can carry several pictures:** "You need the bathroom again. 900,000." is a joke, an escalation and an image at once.

## What NOT to copy (and why)

- **"One video away from a different life" is a promise to the viewer.** First Frame never promises results or income ("Hustle without harm"). For us the story is Leo's (first person, fiction allowed), and the payoff is a **craft lesson**, not a dream.
- **The weak first second.** "Imagine this" over a static-feeling room only works because of the banner. Our first-second rules are stricter (face close-up, camera moving, an event before 0.5 s), and we keep them.
- **"Part two tomorrow" instead of a loop.** A series cliffhanger trades the replay loop for follows. Our Shorts loop. A two-part story could be tested later as its own experiment.
- **The banner sits in the top 190 px,** which is under the TikTok tabs and YouTube's top bar. Ours goes below y 200 (`ff/safe.ts`).
- **Its story beats** (the 6am alarm, bus, locker, burger job, deleted text to a friend, blue-check message). They belong to that video. The **mechanisms** are what we borrow.

## The First Frame story template (from this)

| Part | Time | Rule |
|---|---|---|
| Hook | 0–4 s | The strangest specific moment, with a number (≤ 14 words). Frame 0 = face close-up + event (channel rule). |
| Baseline | 4–10 s | Tiny, exact numbers; the room; who Leo was. Establish the place **after** the hook. |
| The work | 10–25 s | The daily habit, shown (same table, same mug; one Claude question a night), with a visible ladder of small progress while the numbers stay flat. |
| The low point | 25–35 s | The moment he almost stops, shown in an action (typing the password), and the thing that turns him (the wall of notes). |
| Ladder | 35–55 s | Stamps + a counter that roughly doubles; one false start/plateau before the biggest jump; one human beat shown in an action. |
| Twist | 60–85 % | Answers the hook **in its own words**. |
| Lesson + loop | last 6 s | One line of lesson, then the connector back into the hook. The last shot matches the frame-0 framing. |

**Persistent devices to build** (in place of the FRAME counter for story Shorts):
- a **stamp** under the top bar: `23:48 · MY ROOM`, plus a views counter that rolls to each new number with a red/lime delta;
- an optional **thesis line** that stays on screen, placed in the safe zone (y ≥ 200). Make it the hook's question, not a promise.
