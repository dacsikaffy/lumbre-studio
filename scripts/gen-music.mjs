/**
 * Genera pistas de música con ElevenLabs Music → public/audio/music/el/
 * La clave se lee de .env (ELEVENLABS_API_KEY=...), nunca del código ni de la consola.
 *
 *   npm run music:gen              → genera las que falten (no repite las que ya existen)
 *   npm run music:gen -- noche     → solo las que contengan ese texto en el nombre
 *   npm run music:gen -- --dry     → lista lo que generaría
 * Después: medir la sonoridad y añadir la pista (con su ganancia) a MUSIC_POOL en defineVideo.ts.
 */
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';

const OUT = resolve('public/audio/music/el');

// Todas: instrumentales, por debajo de una voz en español, para Shorts cristianos de ~30 s (60 s para tener margen).
const BASE = 'Instrumental only, no vocals, no lyrics. Background score that sits under a spoken voice-over, no busy melody in the midrange. Seamless, steady, cinematic but intimate.';

/** [archivo, segundos, prompt] */
const SPECS = [
  ['esperanza-piano', 60, `Gentle hopeful piano with soft warm strings and airy pads, 72 bpm, emotional and tender, slowly building warmth, Christian devotional feel. ${BASE}`],
  ['noche-oracion', 60, `Intimate night prayer atmosphere: soft felt piano notes, deep ambient pads, distant shimmer, very minimal and reverent, slow, quiet. ${BASE}`],
  ['revelacion-luz', 60, `Uplifting cinematic underscore: starts soft with pulsing strings, grows into a bright warm swell with wordless choir pads, hope and breakthrough, 80 bpm. ${BASE}`],
  ['alerta-suave', 60, `Subtle tension underscore for a warning: low pulsing synth, soft ticking, dark strings, uneasy but not scary, steady 90 bpm, modern. ${BASE}`],
  ['amanecer-cuerdas', 60, `Morning sunrise strings: light hopeful violins and cello, soft acoustic guitar plucks, gentle percussion, peaceful new beginning, 76 bpm. ${BASE}`],
  // Cortometraje 01 "SOLEDAD." (sin voz encima: es la banda sonora; docs/films/01-SOLEDAD.md)
  ['soledad-1-rutina', 40, 'Instrumental only, no vocals. Sparse lonely felt piano, single notes with long gaps, very quiet room reverb, melancholic and restrained, a faint ticking clock texture underneath, 60 bpm. Film score for a silent animated short about loneliness, intimate, nothing dramatic yet.'],
  ['soledad-2-voz', 50, 'Instrumental only, no vocals. Dark tension film score: a low sustained drone and sub-bass pulses, distant detuned piano notes, slowly rising dissonant strings, unsettling but not horror, builds steadily for 45 seconds and then cuts to near silence at the end. Animated short film, inner voice of loneliness.'],
  ['soledad-3-luz', 50, 'Instrumental only, no lyrics. Hope breaking through: begins with one soft warm piano phrase, then gentle strings enter, then a wordless choir and warm brass swell into a bright emotional climax around 35 seconds, reverent and Christian, cinematic. Animated short film, the moment the light of God fills a dark room.'],
  ['soledad-4-amanecer', 40, 'Instrumental only, no vocals. Peaceful sunrise resolution: warm strings and soft piano, light acoustic guitar plucks, tender and hopeful, gently fading out at the end. Final scene of an animated short film: no longer alone, a new day.'],
  ['culpa-1-peso', 35, 'Instrumental only, no vocals. Heavy low felt piano in a minor key, slow sparse chords with weight, a faint ink-drop pluck now and then, restrained and guilty, 58 bpm. Film score for a silent animated short about guilt, intimate, nothing dramatic yet.'],
  ['culpa-2-acusador', 50, 'Instrumental only, no vocals. Dark accusing tension score: low drone, slow heartbeat-like sub pulses, a cold repeating two-note cello figure, rising dissonant strings, unsettling but not horror, builds for 42 seconds and then cuts to near silence. Animated short film, an accusing inner voice.'],
  ['culpa-3-lavado', 50, 'Instrumental only, no lyrics. Grace and cleansing: begins with one fragile warm piano phrase, then soft strings, then flowing harp and a wordless choir rising into a bright tearful climax around 30 seconds, like water and light washing over, reverent and Christian, cinematic.'],
  ['culpa-4-libre', 40, 'Instrumental only, no vocals. Free and light: warm strings, soft piano and gentle acoustic guitar, a hopeful rising melody, tender and peaceful, gently fading out at the end. Final scene of an animated short film: forgiven, a new beginning.'],
  ['lofi-devocional', 60, `Modern lofi devotional beat: soft warm keys, gentle vinyl texture, relaxed laid-back drums, calm and encouraging, 75 bpm, TikTok friendly. ${BASE}`],
];

const args = process.argv.slice(2);
const dry = args.includes('--dry');
const filters = args.filter((a) => !a.startsWith('--'));
mkdirSync(OUT, {recursive: true});
const todo = SPECS.filter(([n]) => (!filters.length || filters.some((f) => n.includes(f))) && !existsSync(join(OUT, `${n}.mp3`)));
console.log(`${todo.length} pistas por generar`);
if (dry) {
  for (const [n, s] of todo) console.log(`  ${n}.mp3  ${s}s`);
  process.exit(0);
}

const env = existsSync('.env') ? readFileSync('.env', 'utf8') : '';
const key = process.env.ELEVENLABS_API_KEY || env.match(/^ELEVENLABS_API_KEY\s*=\s*"?([^"\r\n]+)"?/m)?.[1]?.trim();
if (!key) {
  console.error('Falta ELEVENLABS_API_KEY en .env.');
  process.exit(1);
}

for (const [name, seconds, prompt] of todo) {
  const res = await fetch('https://api.elevenlabs.io/v1/music', {
    method: 'POST',
    headers: {'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg'},
    body: JSON.stringify({prompt, music_length_ms: seconds * 1000, model_id: 'music_v1'}),
  });
  if (!res.ok) {
    const body = await res.text();
    console.error(`✘ ${name}: HTTP ${res.status} ${body.slice(0, 300)}`);
    if ([400, 401, 402, 403, 422, 429].includes(res.status)) process.exit(1); // formato, clave, créditos o límite
    continue;
  }
  writeFileSync(join(OUT, `${name}.mp3`), Buffer.from(await res.arrayBuffer()));
  console.log(`✔ ${name}.mp3`);
}
