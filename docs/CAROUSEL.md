# Photo carousels (TikTok photo mode / Instagram / Facebook album)

Format adapted from the "compel.marketing" carousels (1.4M likes, **426K saves ≈ 30 %**): two characters, one short line per slide, a Socratic dialogue, the same pattern three times, a re-hook before the last point. Only ~4 base images are reused; the expression is carried by the eyes.

**Lumbre version: "Jesús enseña".** A modern person asks; **Jesus only speaks Scripture word for word (RVR1960), always with the reference**. Never invent lines for Jesus. Jesus's face stays calm (no comic eyes); the comic and emotional eyes belong to the person.

## Workflow

1. Create the base images in **Google Flow** (prompts below), 3:4 vertical, with the top third empty.
2. Save them as `public/carousel/<id>/<base>.png` (`mesa`, `mesaBaja`, `jesus`, `persona`). From the phone: upload them in the chat and Claude puts them there.
3. Claude measures where the eyes go (`bases.<base>.eyes` in `src/data/carousels/<id>.ts`). If the image already has eyes painted on, leave `eyes` out.
4. `npm run carousel -- <id>` → `out/carousel/<id>/01.png…` + `hoja.jpg` (contact sheet). `--only 3,5` re-renders single slides, `--jpg` exports JPG.
5. Upload: TikTok → photo mode, a calm sound from TikTok's own library, "AI-generated content" label on. Instagram: max 20 slides. Facebook: album or carousel.

Slides: `src/data/carousels/<id>.ts` (`text` with `*gold*`, `who: 'jesus'` + `ref`, `eyes`, `card`, `cta`). Card icons: `seed`, `door`, `hourglass`, `pray` (new ones in `src/carousel/CarouselSlide.tsx`).

## Look: "Ink and gold"

Not the glass cast. Flat black silhouettes, warm off-white paper background, **one accent: gold** (the glow behind Jesus, the key words, the verse reference). Same readability as the reference (black text on light), but with the channel's color.

## Prompts for Google Flow

Make **`mesa` first**, then use it as a reference image ("ingredient") for the other three, so the characters stay the same.

**Shared style (append to every prompt):**
> Minimalist flat vector illustration, solid black silhouettes with thin mid-grey edge highlights, warm off-white paper background, single accent color warm gold, clean editorial style, no text, no letters, no logos, no watermark. Vertical 3:4. The top third of the image is completely empty background.

**1 · `mesa`** (hook and close)
> Side view of two figures seated across a small plain grey table. Left: Jesus as a black silhouette, shoulder-length hair, short beard, long robe with a mantle over one shoulder, one hand open toward the other person, a soft warm golden glow behind his head (no halo ring). Right: a modern young adult in a hoodie and jeans on a simple chair, smooth faceless black head with no facial features, hands together on the table, head slightly lowered. The figures fill the bottom 55 % of the frame.

**2 · `mesaBaja`** (slides with a card on top)
> The same scene, same characters and table, but smaller: the figures occupy only the bottom 40 % of the frame; the top 60 % is empty background.

**3 · `jesus`** (his Scripture lines)
> Medium close-up of the same Jesus silhouette, three-quarter profile facing right, calm and gentle posture, one arm extended to the right with an open palm as if teaching. Soft warm golden glow behind his head and shoulders. Face stays a dark silhouette: only the hair and beard outline. Fills the bottom 65 % of the frame.

**4 · `persona`** (the questions and reactions)
> Medium close-up of the same young adult in a hoodie, head and shoulders, facing left, completely smooth faceless black head (no eyes, no mouth, no features), hood down behind the head. Fills the bottom 65 % of the frame.

Optional **5 · `personaLuz`** for the ending: the same as `persona`, but with a small warm gold light glowing in the center of the chest (the channel's "light within").

If Flow insists on drawing a face on the person, ask for "a plain black featureless head like a mannequin", or keep the eyes it draws and remove `eyes` from that base.

## Writing rules

- Hook ≤ 14 words, an open loop in the first 3 slides ("…y la última casi nadie la acepta").
- Pattern per point: card with the example → the person's doubt → **Jesus's verse** → the person's conclusion with the key word in gold.
- Re-hook before the last point ("¿Y la última?").
- Last slide: a faith declaration to comment ("escribe: Confío"), not a question with numbers.
- 15–20 slides (Instagram cuts at 20). TikTok safety words still apply (`check-script`).
- Metrics: register it with series `jesus-ensena`; in the notes write `carousel`. Watch saves/views and shares/views.
