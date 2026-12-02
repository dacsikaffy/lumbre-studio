# Style guide (from the 4 reference videos)

References: 4 TikToks from the same creator (Bible stories and Christian relationships, 64–72 s each, 464x848 at 30 fps). The look is consistent across all four; this guide turns it into rules for our engine.

> **Scope:** the references guide **worlds, light, grade, props and shot types**. They do **not** define our characters: the channel keeps its own character style (see §4), so it is never a copy of theirs.

## 1. Every shot has a world

Never a void. Each scene sits in an environment with a sky or wall, a horizon or floor, and ground under the characters' feet.

| Mood | Sky / wall | Ground | Typical light |
|---|---|---|---|
| **Sunset** | gradient orange → coral → magenta → violet, blurred cloud bands at the top | dark brown rounded hills or rock, or water with the sun's reflection streak | big low sun with soft god rays |
| **Night** | deep indigo → violet, big pale moon with halo, sparse stars | dark violet ground, sometimes distant city with tiny lit windows | moon, candles, lit windows |
| **Interior** | warm brown wood-plank or brick wall, arched window showing night sky and moon | wood-plank floor with perspective lines | candles, window light cone on the floor |
| **Storm** | purple-grey clouds, diagonal rain | rock or sea with waves | lightning, a candle held by a figure |
| **Fire** | dark red-black with embers | rows of flames | flames from below, red rim |
| **Divine** | warm white-gold radial burst | — | rays from behind a glowing figure |

## 2. Light is motivated

- Light comes from visible sources: sun, moon, candle, lit window, open door, spotlight from above.
- Sources have **halos** (soft radial glow) and often **light spill**: a trapezoid of light from a door or window onto the floor, a cone from a ceiling opening.
- Characters take a **rim light in the scene's light color** on the side facing the source, plus a soft glow at their feet. A figure in a sunset glows warm orange; the same figure at night glows cool blue-white.
- Divine figures (angels, Abraham, Jesus) are cream-white with a strong warm bloom.

## 3. Grade and atmosphere

- Warm, soft, low contrast. Darkest tones are deep brown, violet or indigo, almost never pure black, except the profile-head silhouette.
- Heavy blurred bands (clouds, smoke) at the top of the frame, haze near the horizon, vignette.
- Particles fit the mood: embers in fire, sparkles in miracles, rain in storms, floating dust in interiors.

## 4. Characters

- **Modern cast = "Toon Glass" (since 2026-12-01; replaces the neon-glass people for all new work).** Built in `src/characters/ToonPerson.tsx` on the same skeleton as before, so poses, postures, hand IK and `getRigAnchors` all still work. Sheets: `docs/cast/`.
  - **Build:** big head (about 27% of the height), simple bean body, tube limbs, mitten hands, a thick dark-plum outline (`#1D1530`) and thin lines between pieces.
  - **Material:** frosted candy glass for skin (cyan for men, pink for women, the channel's colours) with a glossy highlight on the head. Clothes are solid colour blocks. Every piece has ONE hard shadow on the side away from the world light.
  - **Light:** a rim light in the world's light colour, only on the lit side and inside the outline. There is no neon outline any more.
  - **Signature:** the **light within** is the only strong glow, and it shines through the clothes.
  - **Faces always on:** the default expression is `neutral`, and you script `face: {expr: [...]}`. See below.
  - **Outfit = recurring character with a signature item:**

    | `outfit` | Man | Woman |
    |---|---|---|
    | `tshirt-jeans` | Mateo (flat cap, ochre scarf, ink vest) | Ana (red vest, hoops) |
    | `hoodie-jeans` | Dani (green hood, round glasses, curls) | Noa (lilac hoodie, glasses, bun) |
    | `jacket-jeans` | Tomás (leather jacket, beard, buzz cut) | Vale (denim jacket, curls, studs) |
    | `dress` | | Sofía (high bun, gold clip, hoops, coral dress, plum cardigan) |
    | `top-skirt` | | Lucía (ponytail, headband, mustard top, teal skirt) |

  - **Liveliness (automatic, `lively: 0` turns it off):** each character runs on its own timing, so two characters never move in sync.
    - Body: weight shifts from leg to leg (hips move, feet stay planted), breathing.
    - Arms: a relaxed "A" rest pose that drifts slowly.
    - Follow-through: hair, bun, ponytail, scarf and hem trail behind the body.
    - Talking (`face.talk`): head nods and hand gestures.
    - Expression change: the head pops slightly up and back.
  - **Legacy:** `look: 'glass'` brings back the old neon-glass person (for re-renders of published videos only).
- **Robed cast** (Bible stories) is unchanged for now: glass robe, hood, gold sash, light within.
- **Faces (2026-12-01, from the 3D toon references, `docs/REFERENCE_3D_BREAKDOWN.md`):**
  - Dark-ink brows, lidded eyes and a simple mouth. 16 expressions that change every 0.3–0.6 s, with automatic blinks and eye movements.
  - Emotion shows as the light within rising through the head in an emotion colour (purple for frustration, gold for peace), plus steam, sweat, sparkles, tears and hearts.
- From the references we still take how the world's light touches the characters (the rim on the lit side, the contact shadow) and their size in frame: one or two figures filling the action zone.

## 5. Props

Flat-shaded illustration with 2–3 tone gradients and a simple highlight: golden gate with lock, crown, candles, stew bowl with steam, rings, stone tablets, scroll, table with bread and cups, house on labeled pillars, angel wings, tomb with round stone. Saturated accents (red roof, gold) against the soft background.

## 6. Recurring shot templates

1. **Inner thoughts:** giant profile head in black silhouette, thin glowing rim, light inside the head; prop (crown, temple) inside or above.
2. **Two-shot at sunset:** man and woman facing each other with the sun between them.
3. **Interior + window:** figure kneeling or praying by an arched window, candle beside them, light cone on the floor.
4. **Symbolic object close-up:** a single prop large in the center (gate, rings, house, candles).
5. **Crowd on a hill:** family on a hill top, tiny crowd silhouettes below, rays behind.

## 7. UI

- Captions: same as ours (gray future words, white spoken, blue Figma box on keywords), 2 lines max, top of frame.
- Verse badge: dark translucent rounded rectangle, **bold gold text**, no border, no icon.
- Chapter coin: gold coin with number, placed next to the character instead of a fixed corner HUD.

## 8. What we keep that the references don't have

Event-driven sound and camera shake, the dolly zoom, the invisible loop, and the safe-zone discipline.
