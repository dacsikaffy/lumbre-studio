# HauteSaint: visual identity and video plan (draft, Dec 2026)

Status: the look is now **locked** in `STYLE_GUIDE.md` (the user's art direction, which replaces section 1 below).
Character silhouettes are approved and locked (pass 2, `hs-cast-lineup-pass2.jpg`), with three micro-fixes applied (`hs-cast-lineup-pass2-fixes.jpg`, before/after `hs-compare-pass2-fixes.jpg`): Observer white shirt V + tie, Insider uncluttered chest + bag strap on the wrist, Patron cup and saucer held forward against the paper, Seated figure wider clean crewneck peek.

## 1. The look (from the reference image and video)

| Element | Reference | How we build it |
|---|---|---|
| Ground | Cream paper `#F8EBD2`, fine grain, faint blotches | `PaperGrain` (SVG turbulence, multiply) over every frame |
| Palette | Near-black, camel, espresso, burgundy, saddle leather, brass | `src/channels/hautesaint/style.ts` (sampled from the reference) |
| Figures | Mid-century fashion illustration, about 8 heads tall, body in 3/4 view, head in profile, minimal faces (sunglasses, hat shadow, closed eyes) | `characters/Figure.tsx`: flat shapes, one shade band on the side away from the light |
| Light | One hard key light, long ink cast shadows | `CastShadow`: the same figure sheared onto the floor as flat ink |
| Sets | Plain walls, venetian-blind slats of light, dark doorways, mid-century armchair | Flat 2D sets per scene (`StyleFrame.tsx` is the first one) |
| Motion | Slow profile walks, camera tracking sideways, quiet gestures (sip, turn a page) | Pose keyframes on the rig + a 2D camera (pan, push, parallax layers) |

## 2. Where the stills stand

- `hs-compare-pass2.jpg`: reference (top) vs the pass-2 code-drawn cast (bottom).
- `hs-cast-lineup-pass2.jpg`: pass-2 lineup on its own.
- `hs-styleframe-pass2.jpg`: The Observer in a sunlit corridor (vertical).

**Already close:** palette, paper, silhouettes and costume reads (fedora + overcoat, camel trench + headscarf + sunglasses, flat cap + espresso coat + cup, tuxedo + tray, burgundy sweater + armchair + paper), hard shadows, blind light, composition.

**Still behind the reference:** the reference has painterly fabric folds, cleaner hands and more refined faces. The code rig is flatter and more "vector". Closing the gap is iterative work on the drawing (see 4), not a different tool.

## 3. Production options

| | A. Code-drawn (this engine) | B. AI video clips (like the reference) | C. Hybrid (recommended) |
|---|---|---|---|
| Character consistency | Exact, every video | Drifts between clips | Exact for recurring cast |
| Sync to narration | Frame-exact (Whisper word timings) | Manual cutting | Frame-exact |
| Look | Clean flat vector | Richest, painterly | Code for the body of the video, AI clips for 1–2 hero shots |
| Cost per 60 s | Render time only | Generation credits for each 5–10 s clip, plus rerolls | Low |
| Motion | Keyed poses (walk, sit, sip, turn) | Natural | Mixed |

Recommendation: **C**. The recurring cast and most shots come from the code rig, so every video is consistent and synced to the voice. AI-generated clips are used only where they add something, if you want them. You would generate those (Higgsfield is connected here for browsing results, not for generating).

## 4. Build steps

1. **Lock the look** (this round): you review the stills; I refine faces, hands, folds and coat drape until the cast reads as "the HauteSaint people".
2. **Cast bible**: name 4–6 recurring characters with fixed outfits and props, and a turnaround sheet each (`docs/hautesaint/CAST.md`).
3. **Motion library** (pass 1 done: `characters/motion.ts`, `characters/gestures.ts`; still to do: stand ↔ sit): walk cycle (profile), stand ↔ sit, sip, page turn, hat tip, head turn, hand to lapel. All are pose keyframes on `Figure`.
4. **Sets kit** (pass 1 done: corridor and lounge in `sets/`; still to do: boutique, street, staircase, car window): blind-light wall, doorway, café/lounge, street with long shadows, staircase, car window. Each is flat layers with a parallax depth.
5. **2D camera + transitions** (camera done: `camera.tsx`; still to do: match cuts and transitions): tracking pan (as in the reference), slow push, match cuts through doorways and shadows.
6. **Channel overlay** (`HauteSaintVideo.tsx`): English captions, title card and CTA in a HauteSaint serif style. Conventions are to be decided with you.
7. **Pipeline**: script → ElevenLabs narration → `tighten-audio` → Whisper → shots timed to words → master −14 LUFS → `.fb/.tt/.ig.mp4`. The shared scripts get a `--channel hautesaint` path, and the Spanish channel stays unchanged.
8. **First video**: one 60 s+ Short end to end, then a template so the next ones are mostly data.

## 5. Open questions for the user

- ~~Topic~~ Decided: luxury business, wealth mechanics, power psychology; not religious (`BRAND.md`).
- ~~Voice~~ Decided: understated British voice; the user supplies each narration file.
- Do you want AI-generated hero clips (option C), or code-drawn only (A)?
- Should every video loop back to its start, like the Spanish channel's, or not?
