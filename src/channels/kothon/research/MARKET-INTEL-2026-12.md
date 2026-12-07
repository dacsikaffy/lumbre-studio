# Kothon Files: market intel (5 Dec 2026)

Data, not guesses. Sources:
- **YouTube Data API** (`scripts/yt-intel.mjs --niche kothon`): the 50 most-viewed videos of the last 12 months for 54 spy/military searches, giving 1,015 long-form videos and 718 channels, each scored against its channel's own median.
- **Peer set**: the full last-50 uploads of 32 faceless, narrated, English spy/military/history channels that are small or new (1,006 videos). This is the cleanest test of what works for a channel like ours: same channel, same style, same audience, so the winner-vs-flop difference is the topic and the packaging.
- **Search demand** (`scripts/demand.mjs --niche kothon`): YouTube autocomplete in US, UK, Canada, Australia. See section 6.

Raw outputs (local only): `study/intel/kothon-2026-12-05/` (report.md, videos.csv, channels.csv, peers.json, sheet-*.jpg, peer-sheet-*.jpg).
Re-run: `node scripts/yt-intel.mjs --niche kothon && python3 scripts/yt-intel-report.py study/intel/kothon-<date>`.

"Outlier" = views ÷ the channel's median long-form views. "Hit" = a video at 3x its channel's median or more.

---

## 1. The headline: the topic decides, the packaging only has to be competent

Inside each peer channel, the winners and the flops look the same: same thumbnail style, same brightness (median lightness 47 vs 47), same title formula. The difference is **what the video is about**.
- **Archive in Minutes** (new in Sept 2026, 29k subs). Every title is "The ENTIRE History of X in N Minutes":
  - Winners: SS 955k, Gestapo 497k, **Mossad 369k**, **MI6 334k**, Beria 279k.
  - Flops (same format): Khmer Rouge 0.9k, Yakuza 1.5k.
- **The War Economy** (1.3k subs, median 204 views):
  - Winners: **"The Mossad Explained" 166k (811x)**, "How Israel Built One of the World's Most Effective Militaries" 57k.
  - Flops: MI5 45, Cuban Missile Crisis 54, SAS 55.
- **Frames of the Past** (1.1k subs, median 275): **"Entire History of Mossad" 242k (881x)**; Iran–Iraq War 83k; most other uploads under 100 views.
- **Mossad Ops** (25k): **female spy + MiG-21 908k (23x)**; Eichmann "found him at a bus stop" 326k. Its flops are long, process-heavy titles about poisonings and motorcycle hits.

So the order of decisions is **topic → story angle → title → thumbnail**. A great thumbnail cannot rescue a topic nobody wants; a proven topic works even in a plain format.

## 2. Topics: what wins (ranked by evidence)

| Lane | Evidence | Verdict |
|---|---|---|
| **Mossad / Israel** | The only agency that broke out repeatedly for brand-new tiny channels (Frames 881x, War Economy 811x, Archive 7.6x, Mossad Black Files 1,061x, Mossad Ops 23x, Hidden Ops 22x). "mossad operation" searches: median 940k views for the top results. | **Core lane.** FILE 001 is already in it. |
| **Hostage rescue / raids** | The best topic in the clean sample: 4.0x the niche median, 88% hit rate (Entebbe, Mossad hostage rescue 510k at 154x, "103 hostages in 53 minutes" 148k). | **Strong.** |
| **Hunting Nazis** | Hidden Victory "The One Clue That Exposed a NAZI Hiding in Plain Sight" 362k (446x); Mossad Ops Eichmann 326k (8x); Dustmind Mengele 638k (21x, Spanish); "10 Women the SS Underestimated" 650k. | **Strong**, and it pairs with Mossad. |
| **Women spies** | A woman in the title: 42% hit rate vs 23% without (peer set). Female Mossad spy + MiG 908k; North Korean female spy 1.5M (shnoop). | **Strong angle**, usable on any agency. |
| **Vanished / betrayed agents** | shnoop: "How 35 CIA Spies Mysteriously Disappeared in Russia" 1.8M, "20 … in China" 1.0M, "48 … in Cuba" 533k, "300 FBI Agents Hunted Russia's Most Dangerous Spy" 558k. | **Strong**, if the title uses the mystery framing (the names themselves — Ames, Hanssen, Philby — have weak search, under 40k). |
| **Special forces (Delta, SAS, SEALs)** | High search pull (navy seals and special forces queries: 5–8M median) and Militopia's "Why Delta Force Operators Don't Salute…" 1.4M (239x). | Big, but off-brand for a 1960s spy noir channel. Use only for intel-led ops (Entebbe). |
| **Six-Day War 1967** | Battle Calendar "The Six Day War Explained (Day by Day)" 1.1M (220x) on a one-month-old channel; Pure Cold War "1967: Six Days in June" 510k + 516k. | **Strong**, and it fits the Israel lane and our era. |
| Cold War / KGB / MI6 | About average (KGB 1.03x, MI6 1.11x, Cold War 1.32x). Rank-ladder POVs work: "Your Life as Every Rank in MI6" 344k, "…in the KGB's Most Feared Directorate" 108k. | **Medium.** Good for variety, not to lead the sprint. |
| CIA generic, GRU / modern Russia, defectors by name, recruitment/training | Below average (0.5–0.8x). "Recruitment / training" 0.62x. | **Weak** unless reframed as a mystery. |
| Obscure or over-covered | MI5, Cuban Missile Crisis, Cambridge Five, Kim Philby, Stasi (searches 8k–240k, flops for peers). | **Avoid** for now. |

Note on FILE 001: "recruitment" as a topic is weak, but it is framed through Mossad, the strongest agency. Its retention data will tell us whether the second-person POV adds anything on top.

## 3. Formats

- **Length.**
  - Peer set: 12–16 min has the best hit rate (31%, median 1.10x). 8–12 min is 25%; 16–35 min is 20–21%; 60 min+ is 30%, but those are slow-burn compilations.
  - Clean search sample: 8–12 min 1.36x, 12–20 min 0.88x.
  - **Decision: 12–14 min.** FILE 001 (11:23) was just under.
- **Proven formats for a new channel in this niche, 2026:**
  1. **"The ENTIRE History of [agency/organisation]"** (Archive in Minutes, Frames of the Past, Historically, History with Dave). Easiest to rank, and topic-proven.
  2. **"Your Life as Every Rank in [organisation]"** (POVrank 1M, Life By Rank MI6 344k). This is the POV format that works today, as a ladder, not a single story.
  3. **One person, one story, one twist**: "The German Major Who Saw D-Day First" 4.3M (453x on a 17k-sub channel), "The Man Who Led America to Osama Bin Laden" 963k (1,187x), "The Ayatollah Thought He Was Safe… Then THIS Happened" 8.4M. **This is our format.** Kothon's second-person POV is a single-story format told as "you".
- **Second person ("You", POV) in the title is neutral** (22% hit vs 24%). It is our content brand, not a click advantage, so the title must carry the stake on its own.
- **Cadence.** Every breakout new channel uploaded fast. Archive in Minutes posted daily from 26 Oct to 2 Nov and has 36 videos in 90 days; Frames of the Past 50 in 90 days; War Economy 30. Breakouts arrived early (War Economy's first week). **The 5-in-5 sprint is the pattern that worked.**

## 4. Titles

Measured in the peer set (32 channels, 1,006 videos; hit rate with the pattern vs without):

| Pattern | Hit rate with | without |
|---|---|---|
| Woman / female in the title | **42%** | 23% |
| Starts with "Why …" | **39%** | 23% |
| "What if …" | **35%** | 23% |
| The agency is named | 26% | 23% |
| "The X Who …" | 25% | 24% |
| "You / Your / POV" | 22% | 24% |
| Starts with "How …" | 21% | 24% |
| **A year in the title** | **16%** | 24% |

- Title length: 45–60 characters is best (28%). Under 45 or over 75: 21%. FILE 001's title (47 characters) is in range.
- **Rules:**
  - Agency first, then the stake.
  - 45–60 characters.
  - No year in the title (put the year on the thumbnail tab, where it reads as "file" branding).
  - Use "she" or "her" when the story has a woman at its centre.
  - Prefer a mystery or "Why" framing over "How".

## 5. Thumbnails

- **Correction to our FILE 001 rule:** brightness is **not** a lever in this niche. In the clean sample, bright (55+) and dark (under 35) thumbnails perform the same (1.49x each), and inside peer channels winners and flops have identical lightness (47).
  - Keep our bright comic look because it is our brand and it reads well, but stop treating "lightness ≥ 45" as a pass/fail test.
- **What the winners share** (contact sheets in the study folder):
  - One subject, readable at phone size: a face, or one person plus one object.
  - 2–4 words of text, huge: "MOSSAD 1949–2010", "THE SS 1925–1945", "DIFFERENT RULES", "ONLY ONE MISTAKE", "HER SECRET WAS EXPOSED".
  - Often a **red arrow or circle on the one detail** that is the story: the man at the bus stop, the coffee cup, the spy in the crowd.
  - Illustrated/comic art is the dominant look of the 2026 breakout channels (Archive in Minutes, Frames of the Past, War Economy, Life By Rank, POVrank, Agent Flappy). Our comic switch matches the market.
  - **The agency name plus the years** is a proven combination: Archive in Minutes and Frames of the Past both use it on their Mossad winners.
- **Kothon thumbnail rule (from FILE 002):**
  - Comic art: one figure, one telling object.
  - Agency name huge in black, with a 2–4-word hook in the oxblood block.
  - The FILE tab carries the number and the year.
  - Optionally one red arrow or circle on the story's detail.
  - Design two variants for YouTube's Test & Compare.

## 6. Search demand (YouTube autocomplete, US/UK/CA/AU)

4,536 autocomplete lookups (42 seeds × "", a–z × 4 countries), 12,183 distinct searches. Points = sum of 1/position.
(The topic buckets in demand.md are noisy: "oss" matches "mossad", "sas" matches "assassination", "gru" matches the Minions. Read the query list, not the buckets.)

- **People search generically, not by operation name.**
  - The top searches are "famous spies" (85), "world war 2 spies" (72), "most dangerous spy" (65), "kgb defector interview" (55), "how the kgb worked" (53), **"how mossad works" (52)**, "mossad agent" (27), "israeli spy" (26), **"how mossad recruits" (17)**, "how does the cia recruit" (13).
  - Operation names barely register: Eichmann 0.7, Entebbe 1.3, the Berlin tunnel 0, Ames/Hanssen 0, Mengele 0, the Six-Day War 0 from these seeds.
  - So our stories are **browse/suggested topics**: titles must sell the stake (section 4), not the name.
- **Search does back two of our files.**
  - FILE 001's topic is a top-25 query ("how mossad recruits").
  - FILE 002 has its own autocomplete entries: "how mossad stole iraqi mig-21", "how mossad hunted and captured the soviet union's mig-21", "mossad mig 21".
  - The **female-spy** angle has search too: "most dangerous female spy" / "…woman spy" (5 each), "female spies in world war 2" (4.4, which backs FILE 006 Virginia Hall), "israeli female spy" (4.0), "mossad women agent" (6.8).
- **KGB has the strongest "how it worked" demand** ("how the kgb worked", "how did the kgb work", "what is the kgb", "nkvd"). That supports FILE 009 (The KGB Recruits You).
- **Eli Cohen** is the one Mossad person with real search (25 points across 9 queries: "israeli spy eli cohen", "mossad agent eli cohen"). He goes into the backlog for the slot after the sprint.
- "POV you are a spy" / "what if you joined the Mossad" have no search demand. Confirmed: the POV is our storytelling, not a search hook.

**Use:** put the search phrases in the description's first two lines, the chapters and the tags ("how Mossad recruits", "Mossad women agent", "how Mossad stole the Iraqi MiG-21", "female spy"), while the title stays a stake.

## 7. Sprint slate (decided from sections 2–5)

Order updated 5 Dec 2026 (the user's decision): Operation Diamond moves to day 1, told through the female agent, because a woman in the title had the best hit rate (42%).

The order puts the strongest evidence first, so the first five days build a base in the lanes that broke out for new channels.
Each episode changes agency, era, place, ordeal or twist, to stay clear of "templated content". Years go on the thumbnail tab, not in the title.

| Day | FILE | Story (you are…) | Lane evidence | Working title (45–60 characters) |
|---|---|---|---|---|
| 1 | 002 | The Mossad agent, a woman, who must get an Iraqi pilot to fly his MiG-21 to Israel, 1966 (Operation Diamond) | 908k peer winner; woman in title 42% hit; own autocomplete entries | Mossad Needs Her to Steal a Soviet Jet |
| 2 | 003 | On the team that must catch Adolf Eichmann in Buenos Aires, 1960, and fly him out alive | Nazi hunting + Mossad | Mossad Sends You to Catch a Nazi. He Can't Know. |
| 3 | 004 | An intelligence officer with days to plan a rescue 4,000 km away: Entebbe, 1976 | Hostage/rescue, best topic | You Have 90 Minutes to Rescue 100 Hostages |
| 4 | 005 | A Soviet officer secretly working for the CIA in Moscow, 1985, as the other agents start vanishing | shnoop 1.8M / 1.0M / 533k | You're a CIA Spy in Moscow. Your Friends Are Vanishing. |
| 5 | 006 | Virginia Hall, the American woman the Gestapo called the most dangerous Allied spy in France, 1942 | Woman in title 42% hit; SS/Nazi | The Gestapo Is Hunting You. She Has a Wooden Leg. |
| 7 | 007 | An Israeli intelligence analyst counting down the hours before 5 June 1967 | Six-Day War 1.1M / 516k | You Have 3 Hours to Destroy an Air Force |
| 9 | 008 | A CIA engineer digging under East Berlin in 1955, not knowing the KGB already knows | SecretsMapped Berlin tunnel 62x; mole twist | The CIA Digs You a Tunnel. The KGB Already Knows. |
| 11 | 009 | The KGB's mirror of FILE 001: the KGB recruits you | Rank-ladder KGB 108k; MI6 344k | The KGB Recruits You (And Your Family Is Watched) |
| 13 | 010 | Decided on day 9 from the retention and CTR of 002–006: the second Nazi-hunt story (why Mossad never caught Mengele), Eli Cohen (the one Mossad name with search demand, section 6) or whichever lane won | data from our own channel | — |

FILE 009 runs only if FILE 001's average view duration is at least 35%. Otherwise its slot goes to the lane that wins in 002–006.

Content guardrails hold for every file:
- Entertainment and history only, no tradecraft how-to.
- No real agency emblems; no current politicians on thumbnails. Some peer winners use them; we don't.
- Violence is told, not shown.
- Synthetic-content disclosure is on.

## 8. Production implications for the sprint

- **12–14 min per file**, ~90 unique Flow images, plus 30–40% code-drawn "Files" graphics: dossiers, maps with routes, clippings, ID cards, timelines. 9 files × 120 images is not feasible in 13 days; 9 × 90 is tight but realistic with batch-1 thumbnails.
- Thumbnail art is Flow batch 1 of every file (two variants for Test & Compare).
- Track per file: CTR at 24 h, average view duration, the retention dip points, and traffic sources (Browse vs Suggested vs Search). The slate gets re-ranked on day 9 from our own numbers. Those beat any outside data.

## 7. Honeypot file check (5 Dec 2026)
The user's pick (6 Dec 2026: FILE 003, Eichmann moves to FILE 004): the 1986 Vanunu honeypot ("Cindy" lures him from London to Rome), told with "you" as the target.
- **Autocomplete (8 seeds, US/UK/CA/AU):** "mordechai vanunu" scored 90 points, the highest single search measured in this niche so far (section 6's top was "famous spies" at 85). Also "honeypot spies" 71.5, "vanunu" 41.7, "honey trap espionage" 40, "israel honey trap" 40.5, "mordechai vanunu documentary" 28.8, "cindy mossad agent" 5.
- **Competition (web search; the API search quota was spent that day):** several existing videos tell it from the outside ("How Mossad Used a Honey Trap to Capture a Nuclear Whistleblower", "How The Girl From Mossad Caught Israel's 'Nuclear Traitor'"). Their titles take a side ("whistleblower" or "traitor"); ours stays neutral and is the only one told from the target's seat.
- **Watch-outs:** "Mossad honeypot" also pulls conspiracy content (Epstein); we stay strictly on the documented case. "Cindy" is drawn as a stylized character, not a likeness, and the video never says where she lives today.
