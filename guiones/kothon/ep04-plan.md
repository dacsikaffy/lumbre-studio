# FILE 004 · Eichmann (Buenos Aires, 1960) · production plan

Written 7 Dec 2026, after the user approved the comic-board style ("let's build this for 004"). First file made fully in the
comic board (`KTH-ComicShowcase` is the bar). Thumbnail prompts already written: `ep04-prompts-b1.md`.

## 1. The angle: you are the painter who catches him

**"You" are Peter Zvi Malkin**, the Mossad agent who physically grabbed Eichmann at the bus stop on 11 May 1960. He was
also a painter, and during the mission he sketched and painted in the margins of a South American travel guide (his tourist
cover let him carry pastels, pencils and paints). Those drawings later became the exhibition "The Artist Who Captured
Eichmann". Malkin is a public figure in published accounts (memoir *Eichmann in My Hands*, 1990; died 2005).

Why this POV:
- It fits the comic board exactly: the **pencil → ink** reveal becomes Malkin's own sketchbook coming to life. The pages are
  "his" pages. No other Eichmann video can do this.
- It is a "you" story with hands, a body and a clock: the grab is personal, not a briefing.
- The rule holds: one story, one ordeal, told from the inside.

Alternative (if the user prefers): "you" are Sylvia Hermann, the girl whose boyfriend bragged about his father. Stronger
match to the working title, but she was a private teenager, the operation happens off-screen for her, and she gets less
than half the runtime. Recommendation: Malkin as "you"; Sylvia and her father carry the twist (below), so the title still pays off.

**Decision needed (the user):** POV (Malkin recommended) and the title.
- Working title (the user's favourite): **Mossad Found a Nazi Through His Son's Girlfriend**. The twist (part 8) pays it off.
- Alternative for the Malkin angle: "Mossad Sent a Painter to Catch a Nazi". Test both as titles in YouTube's Test & Compare if available.

## 2. Structure (~2,200 words, ~13.5 min with reveal pauses)

| Part | Starts | Beat | Open loop out |
|---|---|---|---|
| 1 Cold open | 0:00 | San Fernando, 11 May 1960, after dark. You wait by a car on Garibaldi Street, gloves on. The bus comes. He isn't on it. The order: one more bus, then abort. | does he get off? |
| 2 Who you are | 0:30 | A boy from Poland, Palestine at 6, the family left behind. Mossad's locksmith and disguise man. A painter. The travel guide in your pocket. | why this man, why you |
| 3 The letter | 2:00 | 1957: a German prosecutor (Fritz Bauer) gets a tip from Argentina. Mossad looks once, sees a poor house on a dirt road: "a man like that wouldn't live like this." File shelved. | who wrote the letter? (held for the twist) |
| 4 Second look | 3:30 | 1959–60: new information; an interrogator (Zvi Aharoni) in Buenos Aires; the name Ricardo Klement; flowers on 21 March, a wedding anniversary that matches. | it's him, now what? |
| 5 The team | 5:00 | Isser Harel himself; travelling separately; safe houses; rented cars; you sketch to stay calm. | the plan has one moment that can't fail |
| 6 Watching | 6:30 | His routine: the factory, the bus, the walk. Rehearsals. The one Spanish phrase you practise. The gloves. | the night arrives |
| 7 The grab | 7:45 | Back to the cold open. The late bus. His hand goes to his pocket (a flashlight). The fall, the car, "one word and you're dead". | you have him. Do you have the right man? |
| 8 **Twist** | **~65%** | The man who found Eichmann was **blind**: Lothar Hermann, a German Jewish émigré, whose daughter Sylvia dated a boy named Klaus Eichmann who bragged about his father. Mossad didn't believe the blind man for two years. You've stared at this face for weeks; the man who found it never saw it. | — |
| 9 Nine days | 9:45 | The safe house. Guard shifts. You talk to him (only what Malkin's memoir reports, framed as such). He signs a statement. You draw him. | the plane |
| 10 The flight | 11:00 | An El Al airliner in Buenos Aires for Argentina's 150th anniversary; Eichmann sedated, dressed as tired crew; takeoff; Ben-Gurion's announcement days later. | — |
| 11 Ending | 12:30 | Trial and verdict (told, not shown); your role secret for decades; the travel guide full of drawings. Callback: the bus stop, the gloves. CTA, FILE 005 tease. | — |

Pauses (silence put back after tightening) before: the second bus (part 7), "he was blind" (part 8), the takeoff (part 10).

## 3. How the comic board is used in this file

Everything from the showcase, plus what this story adds. ~14 pages, 6–9 panels each (~110 panels).

- **Issue covers** only twice: the cold-open title card (after part 1, "FILE 004 · THE BUS STOP") and the twist page. Every other
  stage opens with a page turn and a **chapter heading lettered into the first panel** (cheaper, keeps the rhythm).
- **Malkin's sketchbook:** pencil → ink on every page (the sketches are "his"). Plus 4–6 **guidebook panels** drawn in code: a
  printed travel-guide page (fake Spanish/English guide text drawn by the engine) with a pencil sketch on top made from one of
  our stills. We draw our own sketches in his spirit; we don't reproduce his real artworks (copyright), and the description says so.
- **Break-outs (5):** Klement stepping off the bus; the gloved hands at the grab; the young officer in the old photo (thumbnail
  th2) beside the face on the bus; Lothar Hermann at the twist; the airliner's nose at takeoff.
- **Spot colour (duotone):** the twist page (only the oxblood left), and the nine days in the safe house (navy, one warm bulb).
- **Dossier cards** at each character's first appearance: RICARDO KLEMENT, ISSER HAREL, FRITZ BAUER, LOTHAR HERMANN, SYLVIA,
  KLAUS. Redaction reveal on "KLEMENT" → "EICHMANN".
- **Code-drawn panels (30 %):** Hermann's letter, the 1957 file stamped SHELVED, Buenos Aires map with the bus route and
  Garibaldi Street, the bus timetable, the flight route, a newspaper front page (fictional masthead) for the announcement,
  the trial as a typed transcript card.
- **Living panels:** bus headlights sweeping the street, the one streetlamp, cigarette smoke in the car, the flashlight beam,
  airport lights and propellers.
- **Veo (3 hero clips, inside a panel):** the bus arriving out of the dark (cold open), the grab, the takeoff.
- **Sound:** night insects and distant traffic on Garibaldi Street, the bus engine and brakes, the car door, the airport.
  Silence before the twist.

## 4. Engine work (my side, before the edit)

1. **Episode file anchored to words:** `ep04/pages.ts`, where panels, camera keys, boxes, bubbles and effects use narration
   phrases (`'^Klement steps off'`) like `cues.ts`, resolved with the same word finder; reveal pauses are put back in.
2. **Page templates:** 8–10 grid layouts (2-1-3, splash + insets, tall left, three tiers…), so pages are panel lists, not hand coordinates.
3. **Automatic timing:** ink 0.25 s before the camera arrives; whoosh, typewriter, pop and page-flip sounds generated from
   the page data (no hand-placed SFX list).
4. **Per-image aspect ratio** (portrait Flow images for tall panels; today the engine assumes 16:9).
5. **New pieces:** chapter heading, the generic issue cover (from the showcase's), guidebook panel, letter/timetable/route panels
   (reuse `cards.tsx` and `MapRoute`), headlights / smoke / flashlight effects, Veo clips inside panels.
6. **Chunked render + mix:** `--frames` chunks of ~3 min (the showcase renders ~5 s per minute), concat, mux, −14 LUFS / −1 dBTP.

## 5. Images (the user, in Flow)

- **Budget ~100 Flow images** (+ ~25 code-drawn panels): the board reuses crops of a still as insets and cards.
- **Batch 1:** thumbnails (written). **Batch 2:** cast sheets: You, Klement (from th1), Klaus, Sylvia, Lothar Hermann, Isser Harel, Zvi Aharoni.
- **Batches 3–9:** scenes in story order, 12–15 each. Every prompt says its panel shape (wide / tall / close-up) and, for
  the 5 break-out shots, "head and shoulders clear of the frame edge, nothing touching the head".
- Full-bleed, **no border** (the engine draws panels), 2K download, period check (1960 Buenos Aires: rounded buses, 1950s
  cars, no modern signage), **no swastikas, SS runes or insignia anywhere**: check every take.
- Eichmann is drawn stylized, not as a photo likeness. Violence and the Holocaust are told, not shown.

## 6. Order of work

1. **The user decides:** POV and title (section 1).
2. **Me:** fact sheet from sources (every name, date and place, with links) → script → narration parts (oneline files) +
   pronunciation list (Eichmann, Klement, Garibaldi, San Fernando, Aharoni, Harel, Hermann, Coronel Suárez, Olivos).
   Meanwhile, engine work (section 4).
3. **The user:** batch 1 (thumbnails) and batch 2 (cast), then the narration in ElevenLabs.
4. **Me:** scene prompts (batches 3–9) written against the final script, page by page.
5. **The user:** scene batches back in order.
6. **Me:** tighten + word timings (`en`), build the pages, send a **60 s preview of the first two pages** to approve, then
   the full render, mix, master, QA, SRT, description (sources, music credits, AI disclosure), chapters.

## 7. Facts to pin down in the fact sheet (to verify; nothing goes in the script unsourced)

- Malkin: born 1927 in Poland, emigrated as a child; family members killed in the Holocaust (his sister and her children,
  per his memoir); the gloves; what he said to Eichmann and what Eichmann answered (memoir only, framed as such).
- Lothar Hermann: blindness (sources differ on the cause), Coronel Suárez, Sylvia and Klaus; the letter to Fritz Bauer;
  Mossad's 1958 visit and why it was dismissed. Also the independent tip (Gerhard Klammer, via Bishop Kunst): mention, don't erase.
- Bus number, the late bus, the time, the Garibaldi Street house, the factory; Aharoni and the anniversary flowers.
- The safe house days, the signed statement, the El Al Britannia, the refuelling stop, the departure date, the announcement date.
- Trial 1961, execution 1962 (told in one line).
- How long Malkin's role stayed secret (sources say 25 or 31 years: frame it as "for decades").

Starting sources:
- Wikipedia, "Adolf Eichmann's capture"; "Peter Malkin"; "Lothar Hermann".
- St. Louis Kaplan Feldman Holocaust Museum, "The Artist Who Captured Eichmann" (stlholocaustmuseum.org/malkin).
- History.com (Erin Blakemore), on the capture.
- JTA archive (Lothar Hermann obituary; the Der Spiegel report on Bauer).
- Books: Malkin & Stein, *Eichmann in My Hands* (1990); Neal Bascomb, *Hunting Eichmann* (2009); Isser Harel, *The House on Garibaldi Street*.
