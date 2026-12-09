# Kothon Files (code name `kothon`)

YouTube channel, English: long-form episodes, plus vertical comic-scroll Shorts (from Dec 2026, the user's decision). Handle @KothonFiles, display name "Kothon Files". Military and intelligence
storytelling, pure entertainment, dramatized from public sources. Started Dec 2026.

Only the **(shared, all channels)** sections of the root `CLAUDE.md` apply here. Nothing from Lumbre, HauteSaint or
First Frame: their formats, characters, CTAs and retention rules for Shorts don't carry over.

Reference breakdown (two Mossad videos, the channels and thumbnails the user sent): `REFERENCES.md`.

## Where things go
- Code: `src/channels/kothon/`. Assets: `public/kothon/` (style references in `public/kothon/refs/`).
- Scripts: `guiones/kothon/`. Deliveries: `deliveries/<date>-kothon-<slug>/`.

## Format
- 16:9, 1920×1080. 12–16 min per video (over 8 min, for mid-rolls).
- **Second-person POV, one story per video.** "You" are one recruit or operative living one ordeal inside a real agency and real, public history. It's not "the entire history of X" (saturated, and the references' format).
- Every video:
  - a cold open in a scene with a stake (≤ 30 s);
  - stages of 60–120 s you can fail, each ending on an open loop;
  - a twist at 60–75 % that changes what came before;
  - an ending that calls back the cold open.
- Narration: present tense, second person, ~160–170 wpm. Pauses only before reveals. Tighten per the shared rule.
  - The user records it in ElevenLabs as one part per script section. Keep the raw parts in `narration/raw/kothon/`, join them with 0.6 s gaps, then run `npm run tighten -- narration/raw/kothon/<ep>.mp3 public/kothon/<ep>.mp3 --paragraph 0.5`.
  - Word timings: `npm run narration -- public/kothon/<ep>.mp3 kothon-<ep> en`. The trailing `en` is required, because the default is Spanish and Whisper then translates the opening.
  - Tightening cuts dramatic pauses too. Put a beat of silence back before the 4–5 big reveals in the edit.
- A new picture or graphic every ≤ 3 s, with movement inside every shot (push-ins, parallax, light flicker). There are no still slides.
- Sound: a music bed that changes per stage, hits on stamps and reveals, room tone per place, silence before the twist. Master to −14 LUFS.

## Look (decided Dec 2026, the user: "James Bond-esque noir")

**From FILE 002 on (5 Dec 2026, the user's decision): the comic style** of the bright FILE 001 thumbnails replaces the flat poster look for scenes and thumbnails. FILE 001 keeps the flat look. Comic anchor (start of every FILE 002+ prompt):

```
Detailed 1960s comic-book illustration with clean confident black ink outlines and flat cel colours, like a modern graphic novel. Palette: cream, warm sand, camel, pale sky blue, oxblood red, deep navy and ink black. Bright high-key daylight. Crisp detail on faces, clothes and props, strong readable expressions. Cinematic 16:9 composition. No text, no letters, no numbers, no logos, no signs, no emblems, no flags.
```
Night scenes: replace "Bright high-key daylight." with "Night: deep navy darkness with one warm light source and hard black shadows."
Thumbnails from FILE 002 on use `ThumbV3`: bright comic art, the agency name huge in black Anton, the hook in an oxblood block, the FILE tab and an optional red arrow. Each file has its own cast (FILE 002: the woman agent and Munir, sheets in `guiones/kothon/ep02-prompts-b1.md`). Market research and the sprint slate: `research/MARKET-INTEL-2026-12.md`.

The FILE 001 look below still applies to FILE 001 re-renders:
- **Mid-century modern flat illustration, 1960s spy-film-poster style.**
  - Bold flat shapes with no outlines and paper grain.
  - Palette: ink black, camel, warm brown, oxblood red, cream, deep navy.
  - Two tones per surface, and long hard shadows from one light.
- Cream for day scenes and documents. Deep navy and black with one warm light for tense scenes.
- The bar: `refs/style-night-street.jpg`, `refs/style-room.jpg`, `refs/style-closeup.jpg`.
- Genre mood only: no 007, no gun-barrel, nothing from the Bond films.
- Era: the Cold War (1950s–80s) by default. It matches the look, it's the richest public material, and it stays away from current-conflict politics.
- **Faces:** minimal in wide shots, readable eyes and brows in close-ups.
- **"You"** is shown mostly from behind, over the shoulder, as hands or in silhouette. Full face only at the 4–6 big emotional moments.
- All text on screen is drawn by the engine; generated images never contain text.
- **The "Files" graphics are drawn in code** and make up 30–40 % of shots:
  - dossiers, ID cards, surveillance photos;
  - redaction bars, stamps, "FILE 00N" tabs;
  - map routes, intercepts.

### Cast (locked)
| Who | Look | Sheets |
|---|---|---|
| You | ~25, short black hair, clean-shaven smooth face, plain oxblood sweater, dark trousers, brown shoes | `refs/you-sheet.jpg`, `refs/you-expressions.jpg` |
| The recruiter | early 60s, swept-back silver hair, lined face, clean-shaven, black turtleneck, charcoal grey wool jacket | `refs/recruiter-sheet.jpg`, `refs/recruiter-expressions.jpg` |
| Dov (army friend, the twist) | ~25, curly brown hair, broad friendly face, olive field jacket over a cream shirt, khaki trousers, brown boots | `refs/dov-sheet.jpg` |
| The man in the raincoat | mid-40s, thin moustache, camel belted trench coat, grey fedora, leather folio | `refs/raincoat-sheet.jpg` |
| Your mother | early 50s, dark hair pinned up with grey streaks, navy dress, cream apron | `ep01/b2-08.jpg` |

## Images: the user generates them in Google Flow (decided Dec 2026)
- I write prompts; the user generates them in Flow on the phone and uploads them; I do everything else.
- **Every prompt is complete and ready to paste** (the user's request): style anchor, then subject, all in one block. Never "add the anchor yourself". Say which reference image to attach in Flow (a character's sheet) above the block.
- Number the prompts by batch (10–15 per batch) and ask for them back in order. Ask for the largest download size Flow offers.
- Flow can also animate stills (Veo). Keep that for 3–5 hero moments per video.
- Images land in `public/kothon/<ep>/` as `b<batch>-<nn>.jpg`, at 2752×1536 (Flow's 2K). When Flow won't upscale, the user sends the 1376×768 file and I run `scripts/kothon-upscale.py` (FSRCNN 2×, about 2 s per image; `--best` for EDSR at about 5 min; setup in the script's header). A plain resize goes visibly soft.
- **Period check on every image** (this niche's viewers notice): no modern weapons (in the 1950s–60s the IDF carried FN FALs and Uzis, not M16s), no container ships before the late 1960s, era-correct cars and phones. Keep weapons out of prompts unless the scene needs one, and then name the model.

Style anchor (start of every prompt):

```
Mid-century modern flat illustration, 1960s spy film poster style. Bold flat shapes, no outlines, subtle paper grain texture, limited palette: ink black, camel, warm brown, oxblood red, cream, deep navy. Flat cel shading with at most two tones per surface. No fine lines, no fabric texture, no realistic rendering. Long hard-edged shadows from one strong light source. Simple stylized faces with clearly readable eyes and eyebrows. Cinematic 16:9 composition. No text, no letters, no logos, no signs.
```

## Code side (Dec 2026)
- `look.tsx` is the shared look, so built graphics and Flow images never read as two sources:
  - palette `C` (sampled from the Flow images) and fonts: Special Elite for typed text, Anton for stamps and headlines, Playfair/Libre Baskerville for newsprint;
  - `FilmLayer` puts the same grain and vignette over every shot;
  - hard flat shadows (`hardShadow`, no blur), `Paper` texture on documents;
  - `ImageShot` (eased push-in, drift, lamp flicker), `Typed`, `Stamp`, `shake`.
- `graphics.tsx` holds the "Files" graphics: `LampTable` (B1-04's table and hard lamp pool), `Dossier`, `Newspaper` (fictional masthead), `FileTitle`.
- Textures are generated once in `public/kothon/tex/` (grain, paper, stamp mask). Keep the paper mottle subtle: the images are flat.
- Compositions `KTH-*` live in `KothonCompositions.tsx` at **30 fps** (long-form, still images: half the render cost of 60). `KTH-LookDemo` renders 5 s in about 50 s in the cloud.
- `cards.tsx`: `IndexCard` (typed lines, strike, redaction, stamp; kinds card / clipping / ticket), `Calendar`, `MapRoute` (1965 coast, Nile, pins, dashed routes; no borders drawn), `PassportText` (typed onto B6-02's blank page via `ImageShot` children, which are laid out in image space).

## Building an episode (FILE 001 is the template, `ep01/`)
- `cues.ts` is the whole edit: picture cues, reveal pauses, music beds, room tone and SFX, each anchored to a narration word (`'far end is ^Dove'`: `^` marks the anchor word). Phrases are found in order, per list: if a phrase also occurs earlier (e.g. "you say yes" inside "If you say yes, within…"), add words until it is unique.
- `timeline.ts` resolves it: pauses go back in, image holds over 3 s become reframes (wide → tight → medium) cut on word starts, `hold: true` keeps a reveal on one framing.
- `Ep01.tsx` (`KTH-Ep01`) draws the picture; the narration pieces are in it for Studio preview only.
- Sound: `node scripts/kothon-mix.mjs ep01` → `out/kothon/ep01.mix.wav`, mastered to −14 LUFS / −1 dBTP. Music beds levelled to −27 LUFS and ducked under the voice by sidechain; levels per file cached in `public/kothon/audio/levels.json`.
- Music is Kevin MacLeod (CC BY 4.0, credit in the description) and SFX from SoundJay; licences and the description block are in `public/kothon/audio/CREDITS.md`. Only use sources whose licence allows monetized YouTube.
- Render muted in chunks (`--frames=a-b --muted --browser-executable=scripts/cloud-chrome.sh`), concat, mux the mix.

## Depth, blinks and finishing (FILE 001 v2, Dec 2026)
The user's note on v1: "visually is where I see it lack most the depth". Per-pixel depth warping looked wobbly and badly cut, so depth uses **rigid cut-out layers** (2–3 flat planes that slide past each other, like a multiplane camera).
- **Cut:** `python3 scripts/kothon-depth.py` (Depth Anything V2 small, ONNX in `tools/depth/`) gives the depth map; `python3 scripts/kothon-layers.py <img> <depth.png> public/kothon/<ep>/layers/<id> <cut> [cut2] [--wand=x,y:k]` cuts along image edges (watershed, depth outline where the image has no edge) and fills the hole behind with LaMa (`tools/depth/lama.onnx`). Cut ≈ 0.4–0.45 for one figure against a room.
- **Review every shot, always at both ends of the sweep:** `scripts/kothon-layer-tools.py sheet …` and `… ends …`. Reject a shot when a person or object sits on the cut (a table that moves while the person at it stays, a lamp on a table, a railing split in two, a head left behind) or when a ghost shows. Fixes: `unfloat` (hanging lamps back into the background), `deghost` (flat or dark backgrounds only). FILE 001: 25 tried, 14 kept. Close-ups and one-figure shots work; wide multi-figure shots mostly fail.
- **Register:** `python3 scripts/kothon-depth-registry.py` writes `ep01/depth.ts`; `public/kothon/<ep>/layers/tune.json` sets `amp` (sweep px, 38 by default; 26–34 for wide shots, 28–30 where small edge specks remain) or `skip`. `CameraShot` (look.tsx) slides the layers over each image run, alternating direction run by run.
- **Blinks:** `python3 scripts/kothon-blink.py <img> <outdir> "cx,cy,w,h" …` makes half and closed lid patches in the face's own colour; `--lidat` picks the skin point when the brow gets sampled. Boxes are in `ep01/blinks.ts`, and `Blink` in `fx.tsx` plays a 4-frame blink every 2.6–4.2 s. Skip faces where the patch doesn't match.
- **FILE 002 feedback (the user, 7 Dec 2026): the cut-outs "came out a bit bad, they looked a bit weird".** From FILE 003 on: depth only on one-figure close-ups and mediums with a clean edge between figure and background; amp ≤ 22 px (half the old sweep); when in doubt, no depth (a plain push-in never looks wrong). Before the full render, send the user a short reel of only the depth shots in motion to approve.
- **Finishing (`fx.tsx`):** typed place/date supers lower-left (`SUPERS` in `cues.ts`, keep them off chapter cards), light leaks on chapter-card cuts, `ImgGlow` flame flicker on match/lighter shots, grain at 0.14.

## Comic board (approved 7 Dec 2026 for FILE 004 on; FILE 004 is a list, plan: `guiones/kothon/ep04-plan.md`)
The user's idea: each stage is a comic page, and the camera glides from panel to panel instead of cutting between full-frame stills. Then: "push it to the limit visually … like a million subs channel".
- Engine: `comic/ComicBoard.tsx`. `Page` = panels laid out in board px on cream paper, lying on a case file (`tab`) on a lamp-lit desk; `CamKey` = at t seconds move to a panel or `'page'`; a page turn starts at the next page's first key (pull the old page back to `'page'` and open the new one on `'page'`).
- Showcase: `comic/ComicShowcase.tsx` → `KTH-ComicShowcase` (3.6 s issue-cover opener + FILE 003's Cindy stretch, narration 316.55–369.7 s, on two pages); audio `python3 scripts/kothon-comic-showcase-mix.py`. First test, plain: `KTH-ComicTest` (`scripts/kothon-comic-test-mix.sh`).
- The visual vocabulary (all per panel or per page in data):
  - **issue cover** per stage (masthead, title slam, cover line, CLASSIFIED stamp, chapter tab) instead of chapter cards;
  - **pencil → ink** (`ink: t`): panels not reached yet are blue-pencil sketches, ink wipes in as the camera arrives;
  - **living panels** (`fx`): rain, falling leaves, steam, lamp/candle glow, projector flicker; coordinates are image fractions. Rain through a window always gets a `mask` from `kothon-comic-prep.py glass` (the user, 7 Dec 2026: rain falling outside the car windows "looks cheap");
  - **break-out** (`breakout`): a figure cut-out spills over the panel border on a beat while the shot pushes in; only the part outside the panel is drawn;
  - **spot colour** (`duo: t`): panels drain to navy duotone with only the oxblood reds left (the reveal moment);
  - **dossier card** (`cards`): a clipped photo card with typed lines for a character's first appearance;
  - narration boxes (typed, optional `redact` bar that slides off a word), speech bubbles, SFX lettering;
  - camera: banks into moves, motion blur + red/cyan misregistration and action lines scaled by speed, handheld drift, the page tilts on the desk when pulled back; halftone dots on every panel.
- Assets per image: `python3 scripts/kothon-comic-prep.py pencil|duo <img>…` and `… cut <img> x0,y0,x1,y1` (ISNet in `tools/seg/isnet.onnx`, setup in the script header; cut only the head/shoulders, the bottom is feathered).
- Flow stills must come full-bleed (no baked-in border); they are cover-cropped into any panel shape around `focus`.
- Text: boxes carry key phrases only, never the whole narration; bubbles only when a character speaks; SFX lettering rarely. Text is in board space and moves with the page.
- Render cost: the showcase renders ~5 s of video per minute in the cloud (filters and fx), about 4× the plain test. A 14-minute episode needs chunked `--frames` renders.

## FILE 004 build (Dec 2026, `ep04/`, `KTH-Ep04`, 823.5 s): the template for comic episodes
- **One master timeline in video seconds.** `anchors.ts`: anchor words in narration order (`LIST`, `^` = the word), `BEATS` (silence put back before reveals, inserted at the middle of the gap before the anchor), `V(nt)` narration → video time, `A(key, off)`.
- **`script.ts` is the whole edit as data.** It alternates board segments (`board()`: pages, panels with `cue`, boxes, bubbles, cards, breakouts, `node` panels) and wall segments (the wanted wall, `Wall.tsx`: camera keys, stamps, colour). It also holds SFX events (auto from page data: flips, typing, stamps, breakouts; plus hand cues), music `BEDS`, `ROOM` tone and `FLASHES`. Board→wall cuts are a whip (0.24 s); wall→board cuts are a white flash out of a photo dive.
- **Camera rules that mattered:**
  - a panel's key lands 0.4 s before its cue;
  - a page turns 0.6 s before its first key and pulls back to 'page' about 0.85 s before;
  - wide strips (w/h > 2.2) auto-zoom to fill the frame (`cueAt` picks the spot);
  - drop revisits that turn a page too soon after its last panel.
- **Built document panels** (`nodes.tsx`): `doc` (file, paper, card, clip, list, note with typed lines, redaction bars, stamps and a photo), `number`, `map`, `parcels`, `letters`, `guide`, `grave`. Keep stamps clear of typed lines: check every card in stills.
- **Wall lamp:** the light trails the camera by 0.28 s, but only 0.07 s on moves shorter than 0.6 s, or the card lands in the dark (fixed in the final litany).
- **Review:** `out/stills.mjs <dir> 0.5 <secs…>` (bundles once, 3 tabs) → PIL contact sheets. Three batches covered the episode.
- **Sound:** `python3 scripts/kothon-ep04-mix.py [--stems]` is a numpy mixer:
  - voice split at the beats; beds and room looped as needed; music ducked by an envelope follower (−6.5 dB);
  - the SFX bus is limited to −7 dBFS (20 low hits stack up), then glue compression and two-pass loudnorm → −14 LUFS / −1.4 dBTP;
  - writes `public/kothon/ep04/ep04-mix.wav` (gitignored, 160 MB).
- **Render:** 2.3 frames/s in a 4-core container (~3 h for the episode). `out/kothon/ep04/render.sh` is a detached (`setsid nohup`) driver: it bundles once and renders 3600-frame chunks (~26 min each), skipping finished ones (`.done` markers).

## Shorts: vertical comic scroll (Dec 2026, `shorts/`, first one `KTH-Short01`)
A standalone 50–60 s story cut from an episode's material (not a trailer): 1080×1920, 30 fps, one tall webtoon strip.
- The strongest claim is line 1, with a twist that pays it off at the end. The script and ElevenLabs block go in `guiones/kothon/sh<nn>-<slug>.md`.
- `shorts/strip.ts` `buildStrip()` stacks panels 1400 wide (page 1500, gutter 56) into one `Page` for `ComicBoard`, which now takes its screen size from the composition.
  - The camera lands on each panel at `cue − 0.4`. `land` sets the framing on arrival, `visits` push in or snap out, and `back: true` goes back up the strip on purpose.
  - A panel 1900 tall needs z ≥ 1.45 to fill the phone screen; about 1250 shows a wider crop.
  - SFX come automatically from the strip (whoosh per panel, typing, stamps, breakouts) plus hand cues.
- `shorts/timeline.ts` uses the same anchors as FILE 004 (`^` word, `BEATS` put back).
  - Until the voice exists, `node scripts/kothon-short-estimate.mjs <script.md> kothon-sh<nn>` writes estimated word timings (165 wpm).
  - Once the voice exists, run tighten, then `npm run narration -- public/kothon/sh<nn>.mp3 kothon-sh<nn> en`, then check the anchors.
- `shorts/Captions.tsx`: 1–3 word captions in Anton, cream with an ink outline, keywords in red, at y 1290; the first chunk is visible on frame 0.
- Sound: `python3 scripts/kothon-short-mix.py sh<nn>` (the FILE 004 chain, reading `MIX` from the data module) writes `public/kothon/shorts/sh<nn>-mix.wav`. Render with `--props='{"narration":true}'`.

## Brand
`brand.tsx`: logos `KTH-Logo-A/B/C` (800×800; YouTube shows a circle; C, the redacted K, is the pick) and banners `KTH-Banner-A/B` (2560×1440, text inside the 1546×423 safe area). Render with `npx remotion still`.

## Lessons
Read `RETRO-FILE-001.md` before starting a new file: packaging first, ~120 images planned for depth, pronunciation list, style decision.

## Thumbnails
- Built by the engine from parts (a character on a plain background, a backdrop, text, a stamp), not generated as a finished image.
- A uniform series template: manila case-file look, "FILE 00N" tab, one big character, 2–4 huge words, one red stamp. Make 3 variants for YouTube's thumbnail test.
- Never use real current politicians or real agency emblems (we make stylized ones).
- **Full-bleed template (`ThumbV2`, from FILE 001 on):** the user generates the art in Flow: one character, big face, on a plain flat background with the left half empty. Files go in `public/kothon/thumbs/<ep>-th<n>.jpg`. The engine adds 2–3 huge Anton words on the empty side (one in an oxblood block, or ink on an oxblood background), the FILE tab top-left and the stamp low on the text side. Keep text and stamp clear of the bottom-right corner, where YouTube's timestamp sits. Compositions are `KTH-Thumb-<ep>-<n>`, rendered with `npx remotion still`.

## Content rules
- Entertainment, dramatized from public sources: books, memoirs, declassified records. The description says so. Disputed claims are framed as claims ("according to a former officer's memoir").
- No usable tradecraft or how-to. No real living operatives by name unless they're public figures in published accounts. No sides in current conflicts.
- Turn on YouTube's altered/synthetic content disclosure (AI voice and images).
- Original research and voice: YouTube demotes mass-produced template channels.

## Rendering
Long-form, but light (2D stills plus motion, no 3D). Render in the cloud in muted `--frames` chunks plus an audio pass, each under the 2 h task limit, then join (see the First Frame notes on chunked renders). **Delivery (the user, 8 Dec 2026): send the full episode master in the chat as one file** (`bash scripts/kothon-assemble.sh <chunks> <mix.wav> <out> <name>`: 2-pass H.264 sized to ~370 MiB, because the chat refused 479 MiB with a 400 MiB limit; a 14-min episode gets ~3.5 Mbps video. AAC 256k, limited to −3.3 dBFS first, because AAC raised the true peak from −1.4 to +0.4 dBTP). Don't squeeze it or split it for the repo's 100 MB limit; the repo copy is optional. Short previews can still go under `deliveries/`.
