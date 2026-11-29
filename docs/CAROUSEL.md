# Photo carousels (TikTok photo mode / Instagram / Facebook album)

Format adapted from the "compel.marketing" carousels (1.4M likes, **426K saves ≈ 30 %**): two characters, one short line per slide, a Socratic dialogue, the same pattern three times, a re-hook before the last point. Only ~4 base images are reused; the expression is carried by the eyes.

**Lumbre version: "Jesús enseña".** A modern young man asks; Jesus answers. Creative license in Jesus's lines (decided 2026-11-29), with two limits: it must sound like the Jesus of the Gospels, and no specific promises (spouse, healing, money). The young man has no glow until the end (`personaLuz`), when he understands.

## Workflow

1. Create the base images in **Google Flow** (prompts below), 3:4 vertical, with the top third empty.
2. Save them as `public/carousel/<id>/<base>.png` (`mesa`, `mesaBaja`, `jesus`, `persona`, `personaLuz`). From the phone: upload them in the chat and Claude puts them there.
3. Claude measures where the eyes go (`bases.<base>.eyes` in `src/data/carousels/<id>.ts`). If the image already has eyes painted on, leave `eyes` out.
4. `npm run carousel -- <id>` → `out/carousel/<id>/01.png…` + `hoja.jpg` (contact sheet). `--only 3,5` re-renders single slides, `--jpg` exports JPG.
5. Upload: TikTok → photo mode, a calm sound from TikTok's own library, "AI-generated content" label on. Instagram: max 20 slides. Facebook: album or carousel.

Slides: `src/data/carousels/<id>.ts` (`text` with `*gold*`, `who: 'jesus'` + `ref`, `eyes`, `card`, `cta`). Card icons: `seed`, `door`, `hourglass`, `pray` (new ones in `src/carousel/CarouselSlide.tsx`).

## Look (locked 2026-11-29): ink and gold, 9:16

Matte black silhouettes with thin grey contour lines, warm off-white paper, the only color is a blurred gold glow behind Jesus. 9:16 (`format: '9:16'`), text below TikTok's top bar.
`persona.png` is `personaLuz.png` with the glow removed (script in the 2026-11-29 commit); if Flow makes a version without glow, use that.

## Prompts for Google Flow

Use one of the existing images as a reference ("ingredient") so the characters stay the same. Download at the highest resolution (the first `mesa` was only 756 px wide).

**Shared style (append to every prompt):**
> Minimalist flat vector illustration. Solid matte black silhouettes with thin light-grey interior contour lines for hair, beard, folds and seams. Plain warm off-white paper background with a very subtle texture. The only color is a soft, blurred, warm gold glow. No text, no letters, no logos, no watermark. Vertical 9:16. The top 45 % of the image is completely empty background.

**Characters:** *Jesus: long wavy shoulder-length hair, full beard, simple robe with a draped mantle, a soft round warm-gold glow behind his head.* *The young man: short hair, plain hoodie and dark jeans, sneakers, no glow.*

Base set (done): `mesa` (both at the table, large), `mesaBaja` (same, small, room for a card), `jesus` (close-up, profile right, open hand), `personaLuz` (young man close-up, profile left, glow).

Variety set (next):
- **`personaTriste`**: Medium close-up of the young man in profile facing left, head bowed, looking down, shoulders slumped, hands clasped near his chin. No glow.
- **`personaArriba`**: Medium close-up of the young man in profile facing left, lifting his head and looking slightly upward, hopeful. A faint warm gold light touches the edge of his face, as if coming from the left.
- **`hombro`**: Medium shot. Jesus stands beside the seated young man and rests one hand on his shoulder; the young man's head is lowered; the gold glow behind Jesus spreads softly over both. (Climax and cover.)
- **`jesusCerca`**: Close-up of Jesus in profile facing right, leaning slightly forward with both hands open, gentle and attentive. Gold glow behind his head.

## Writing rules

- Hook ≤ 14 words, an open loop in the first 3 slides ("…y la última casi nadie la acepta").
- Pattern per point: card with the example (Jesus's line) → the young man's doubt → Jesus's answer with the key word in gold.
- Re-hook before the last point ("¿Y la última?").
- Last slide: a faith declaration to comment ("escribe: Confío"), not a question with numbers.
- 15–20 slides (Instagram cuts at 20). TikTok safety words still apply (`check-script`).
- Metrics: register it with series `jesus-ensena`; in the notes write `carousel`. Watch saves/views and shares/views.
