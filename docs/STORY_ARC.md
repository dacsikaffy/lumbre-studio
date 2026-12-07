# The modern story arc (Dec 2026)

Short-form videos that hold people follow one shape. They start high, the biggest peak comes first, then short valley→peak cycles every 6–10 s, and the video ends right after the last peak.
Every loop we open must pay off: a hook that doesn't deliver loses shares and gets "clickbait" comments.

**Our data:**
- «El último autobús» opened on a low-stakes event, then had a 20 s valley with no peak. TikTok retention fell from 50 % to 25 % between second 1 and second 6.
- «¿Por qué Dios te alejó…?» follows the arc almost by accident (question hook, open loop, a numbered peak every ~8 s, a twist). It has the flattest curve and 2.4 % shares.

## 60 s beat map

| Time | Beat | Level |
|---|---|---|
| 0–3 s | Cold open + hook question | **Peak 1, the biggest** |
| 3–5 s | Open loop ("la cuarta nadie te la dice") | hold high |
| 5–14 s | Point 1: tension → **turn line** → bridge to the next | valley → peak |
| 14–24 s | Point 2: deeper → turn → bridge | valley → peak |
| 24–36 s | Point 3: the "esa soy yo" recognition → turn → bridge | valley → peak |
| ~36–40 s | Rehook: silence, then a sting | dip → spike |
| 40–52 s | **The twist**: answers the hook with its own words | second-biggest peak |
| 52–60 s | One line of hope → CTA, cut mid-sentence | hard drop into the loop |

## Writing rules

- **Close one loop, open the next in the same breath.** Every point ends with a short bridge: "…pero la dos duele más.", "Y todavía falta lo peor:". Never end a point on a full stop and silence.
- **Each point is a mini-arc:** a concrete moment (valley), then the turn line that flips it (peak). The turn line is short (≤ 12 words) and quotable.
- **The twist answers the hook using its own words.** Hook "…volver con esa persona?" → twist "Dios sí quiere que vuelvas… pero a Él."
- **Alternate pain and hope.** The arc is emotional, not just informational: memory and pain in the valleys, light and truth on the peaks.
- **End ≤ 8 s after the last peak.** No recap.

## Marking peaks in the script (`guiones/*.txt`)

Put `^` at the start of each peak sentence and `^^` on the twist:

```
^¿Por qué Dios no te deja volver con esa persona? La quinta razón nadie te la dice.

Uno: Él recuerda lo que tú olvidaste. ^Él también vio las noches en que te sentiste sola a su lado. Pero la dos duele más.
…
^^Dios sí quiere que vuelvas… pero a Él.
```

- `npm run check-script -- <file> --tiktok-long` draws the arc and checks:
  - the first peak lands ≤ 3.5 s;
  - no stretch > 9 s without a peak;
  - every point bridges to the next;
  - the twist answers the hook and lands at 60–85 %;
  - the video ends ≤ 8 s after the last peak.

  With no marks it guesses the peaks and asks you to mark them.
- `npm run check-script -- <file> --tts` prints the clean text (no `^`) to paste into ElevenLabs.
- `npm run new-video` reads the marks and writes `peak: '<word>'` (and `twist: true`) on the matching sections. The hit lands on the strongest word of the marked sentence.

## What a peak does in the video (`Section.peak` / `twist`)

- **Music:** dips to about −10 dB (−14 for the twist) just before the peak line, then comes back a little above normal on the word.
- **Sound:** a reverse swell that ends on the word, plus a soft hit.
- **2D:** a small camera punch.
- **3D:** a quick push-in, plus a light pulse.
  - Normal peaks get a cool, neutral pulse, because they're often lines of pain.
  - The twist gets a warm, golden pulse.
- **A twist replaces the automatic climax dip.** Without one, the old behaviour stays: the last keyword of the last point.
- Videos with no `peak` fields render exactly as before.
