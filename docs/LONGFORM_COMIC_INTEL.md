# Lumbre long-form: Bible stories in the comic style (market intel, 9 Dec 2026)

The question (the user, 9 Dec 2026): can Lumbre tell Bible stories as long-form videos in the Kothon comic-board style,
and which stories and formats should it make?

**Sources:**
- `node scripts/yt-intel.mjs --niche lumbre --max-searches 70`: 60 Spanish searches from the last 12 months, giving 1,595 long-form videos from 855 channels, each scored against its channel's own median.
- `python3 scripts/yt-intel-lumbre.py study/intel/lumbre-2026-12-09`: the clean sample, 835 Spanish narrated non-fiction videos (no films, songs, sermons, kids' cartoons or Portuguese).

Raw outputs, local only: `study/intel/lumbre-2026-12-09/` (`report.md`, `videos.csv`, `channels.csv`, thumbnail sheets).

**Caveat:** search results are sorted by views, so absolute hit rates are inflated. Compare the groups with each other, not with 0.

## 1. The niche is hot and visually uniform
- Small and brand-new channels break out constantly. 80 channels created since June 2025 already have a median above 20k views per long video. Examples:

  | Video | Views | Channel |
  |---|---|---|
  | Sodoma y Gomorra: Así era la vida antes del juicio | 2.4 M | 14k subs |
  | Así era Nínive | 982k | 6k subs |
  | ¿Qué pasó con María después de la muerte de Jesús? | 720k | 2.5k subs |
  | El trágico final de los 12 apóstoles | 441k | 2k subs |

- Almost every winner looks the same: photoreal AI stills in gold and dark tones, a gold serif title, slideshow motion.
  - Nobody in the top 48 thumbnails uses comic art. **The comic board is a clear visual gap.**
  - It is also our defence against YouTube's "inauthentic / mass-produced" demonetization: 17 of those 80 young channels have stopped uploading.
- Dramatized full "movies" (AI films: "ELIJAH – The Movie" 14 M, "Daniel" 13.5 M, "El libro de Rut" 4.3 M) are the biggest format by raw views. A comic told as a story sits closer to them than to a documentary.

## 2. Topics (median outlier; hit rate = share ≥ 3x)

| Topic | Median outlier | Hit rate | Verdict |
|---|---|---|---|
| Doomed cities (Sodoma, Nínive, Jericó) | 18.0x | 75% | **Lead** |
| María, madre de Jesús | 16.8x | 89% | **Lead** (Lumbre's audience) |
| Prophets (Elías, Daniel, Jonás, Zacarías) | 16.3x | 85% | **Lead** |
| Archaeology / science | 12.5x | 74% | Strong as an angle inside a story |
| Angels; Apocalypse / prophecy | 12.2x | 75–77% | Strong, but doctrinally risky |
| Enoc / nefilim / fallen angels | 10.3x | 72% | Saturated, fringe. **Avoid** (off-brand) |
| Jesús: life, passion, resurrection | 9.0x | 75% | Strong, the biggest pool |
| Women of the Bible | 8.3x | 66% | Good, and Lumbre's audience |
| Génesis; Moisés | 8.3–8.7x | 75–78% | Good |
| Apostles; daily life ("así era") | 6.3–6.7x | 66–69% | Good |
| Kings; Job; patriarchs; villains | 4.8–5.9x | 59–64% | Medium |
| María Magdalena | 4.2x | 59% | Medium (crowded) |
| Love / couples | 3.3x | 56% | Weakest as a title topic; use it inside the story instead |

## 3. Title formats

| Format | Median outlier | Note |
|---|---|---|
| Year or date ("Año 1 d.C.", "1900 a.C.") | 29x | |
| Second person ("Si entiendes…", "tú") | 28x | |
| Hidden / untold ("nadie te contó", "oculta") | 15x | |
| "¿Por qué…?" | 14x | |
| "¿Qué pasó con X después…?" | 11x | **617k median views, the highest raw** |
| "Así era…" | 6.5x | Lower median, but the single biggest hits |
| Character name first ("Rut: …") | 6.7x | Weak |

## 4. Length
Most winners run 25–40 min (median 289k views); 40–60 min has the best median views (518k).

**Decision:** start at 20–25 min. The comic engine renders about 2.3 frames/s in the cloud, so 25 min ≈ 5.5 h in chunks, with about 120 Flow images plus built panels. Go longer once the pipeline is fast.

**Spin-off:** "historias bíblicas para dormir" (top-20 median 2.1 M) can be a 1–2 h re-cut of finished episodes with calm music and no hits.

## 5. The bridge from Lumbre's Shorts
Lumbre's best Shorts are about waiting and God's silence ("¿Por qué Dios tarda tanto?" 628k on FB; "Una puerta cerrada…" 268k on TikTok) and about the chosen person / relationships. The audience is mostly women.

So the long-form slate leads with proven topics told through women and through waiting or suffering:
- Ana (a viewer asked for her by name: "Hagan una película de Ana y Samuel");
- María after the cross;
- Lea and Raquel;
- Job;
- Elías under the broom tree.

## 6. Format decision (proposal)
- **Dramatized story, one story per video**, third person, present tense, in Spanish.
- Cold open in the strangest moment (≤ 30 s), stages that each end on an open loop, a twist at 60–75 %, and an ending that calls back the cold open (the Kothon structure).
- Comic board as in FILE 004:
  - pages, pencil → ink, living panels (fire, sand, oil lamps, water);
  - built panels for scripture quotes, maps, genealogies and timelines.
- New palette so the two channels never look alike: ochre, terracotta, olive, indigo night, lamp gold.
- Facts: Bible text first. Tradition is framed as tradition ("según una tradición antigua…"), the same way Kothon frames disputed claims.
