# HauteSaint style guide: Mid-Century Editorial Noir (locked, Dec 2026)

The user's art direction. Every scene, character and framing choice follows it. Do not change it without the user.

## 1. Core aesthetic

- **Visual DNA:** Saul Bass title sequences and archival mid-century French luxury posters, fused with high-status print journalism (*FT Weekend*, *Sotheby's*, *Monocle*).
- **World and texture:** warm archival cotton paper with subtle tactile grain. This is not a pitch-black finance feed.
  - Spaces are minimal, sunlit and architectural: quiet hotel lobbies, sunlit corridors, private lounges, Parisian boutiques, leather-and-brass corners.
  - Deep matte obsidian and espresso rooms break them up selectively for contrast.
- **Lighting and atmosphere:** high-contrast sunlit noir.
  - Diagonal venetian-blind shadows stretch slowly across cream walls and floors.
  - Crisp shafts of afternoon light; deep pockets of shadow.
  - Every frame is composed, voyeuristic and unhurried, like a frame from an art-house title sequence.

## 2. Strict color world

No soft gradients, no neon, no bright "fake luxury" gold.

| Role | Color | Hex |
|---|---|---|
| Canvas & light | Warm Archival Cream | `#F2EDE4` |
| | Soft Ivory | `#EAE3D5` |
| Ink, shadows, outerwear | Matte Obsidian | `#0E0E0D` |
| | Deep Espresso | `#261E19` |
| Tailoring & mid-tones | Camel Tan | `#B89768` |
| | Warm Cognac Leather | `#8A5532` (working value) |
| Restrained accents | Deep Oxblood | `#6B1D1D` |
| | Muted Brass / Champagne Gold | `#C5A059`: **only** tiny status details (espresso cup, tray, handbag clasp, watch face, one hairline accent) |

Code: `src/channels/hautesaint/style.ts`. The working tones there (lit side of black cloth, lit espresso wool, skin, shirt white) stay inside these families.

## 3. Character look

- **Silhouette and proportion:** tall, poised, elongated editorial proportions, about 8.5–9 heads.
  - Sharp structured coat shoulders, tailored trenches, clean lapels.
  - Slender tapered trousers, crisp heels, understated footwear.
  - Every figure must read from its silhouette alone.
- **Cut-paper chiaroscuro, zero outlines:** bold angular flat shapes. Faces, hands and garment folds are carved from sharp two-tone planes: lit warm skin or fabric against hard obsidian or espresso shadow. No clip-art fills, no realistic anatomy, no timid mid-tone patches.
- **Faces:** ultra-minimal, detached, mysterious.
  - No drawn eyes, brows or mouth lines.
  - Stark shadow planes carve the face: under the hat brim, the brow socket, under the nose, beneath the jaw. No cheekbone wedge and no sideburn (user decision, Dec 2026). Sunglasses or a brim can hide the eyes.
  - Never cartoonish or expressive. Power comes from stillness, posture and what stays unseen.
- **Stance:** torsos and shoulders in a confident three-quarter view, heads turned toward profile.
  - Natural weight shift: hip angled, front foot planted forward, back heel offset.
  - Never two identical parallel legs.
- **Tailoring geometry:** crisp straight edges and sharp corners at every elbow, sleeve, lapel and shoulder pad. Never bent tubes.
  - V-taper from shoulders to waist, then a clean A-line flare at the coat hem.
- **Grounded cast shadows:** every standing or seated figure casts one elongated, razor-sharp, solid obsidian polygon.
  - It is anchored to the exact contact points of the shoes and chair legs.
  - Its angle matches the window light and is uniform across the scene.

## 4. Recurring archetypes

| Archetype | Look | Code |
|---|---|---|
| **The Observer** | Sharp black tailored overcoat, dark fedora, hand in the coat pocket (visible slit), a sharp white dress-shirt V between the lapels with a dark tie, face half-carved by the brim's shadow | `OBSERVER` |
| **The Insider** | Belted camel trench (wide lapels, double-breasted), dark silk headscarf tight around the crown and neck, cat-eye sunglasses, oxblood gloves, structured leather handbag whose strap hangs from the wrist (chest kept to two planes: near lapel in shadow, far lapel lit) | `INSIDER` |
| **The Patron** | Distinguished older man; deep espresso wool coat over a dark turtleneck, flat cap; brass espresso cup by the handle, saucer flat on the other palm, both held forward past the coat front so the brass reads against the paper | `PATRON` |
| **The Gatekeeper** | Razor-sharp tuxedo, bold white shirt V-front, black bow tie, one hand on the waist, flat brass tray balanced on upturned fingertips | `GATEKEEPER` |
| **The Seated Power Figure** | Leaning back in a low-back mid-century cognac leather armchair (3/4 view, tapered wooden legs), oxblood knit with a clean white crewneck band at the neck, legs crossed, both hands on a folded paper | `SEATED` |

Code: `src/channels/hautesaint/characters/cast.tsx`. Lineup still: `HS-CastLineup`.

## 5. Posture, rhythm and feeling

- **Restrained cinema energy:** no cartoon exaggeration and no frantic energy. Movement is heavy, deliberate and unhurried:
  - a slow measured stride across a sunlit floor;
  - lifting an espresso cup with quiet precision;
  - turning a profile into shadow;
  - sitting completely still while blind shadows drift past.
- **The feeling:** cool-headed, observational, slightly aloof and unmistakably high-status. The viewer has been quietly let behind the velvet rope into a world most people never notice.
