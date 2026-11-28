/**
 * Genera variantes de efectos con la API de sonido de ElevenLabs → public/audio/sfx/gen/
 * La clave se lee de .env (ELEVENLABS_API_KEY=...), nunca del código ni de la consola.
 *
 *   npm run sfx:gen              → genera los que falten (no repite los que ya existen)
 *   npm run sfx:gen -- pop       → solo los de ese grupo
 *   npm run sfx:gen -- --dry     → lista lo que generaría y los segundos totales
 * Después: npm run sfx:catalog (mide la sonoridad de los nuevos).
 */
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';

const OUT = resolve('public/audio/sfx/gen');

/** [grupo, archivo, segundos, prompt] */
const SPECS = [
  // Cortometraje 01 "SOLEDAD." (docs/films/01-SOLEDAD.md)
  ['film', 'film-gota-tinta', 2, 'A single heavy drop of ink falling onto paper, a soft dark wet plip with a short low resonant tail, close and intimate, quiet room, no music'],
  ['film', 'film-frotar-tela', 4, 'Someone rubbing and scrubbing a cotton shirt with their hand, anxious repeated fabric friction, close, quiet room, no music'],
  ['film', 'film-cremallera', 2, 'A jacket zipper pulled slowly all the way up, close and clear, quiet room, no music'],
  ['film', 'film-agua-luz', 6, 'Gentle flowing water mixed with a warm shimmering glow, soft rising chimes like light washing over something, peaceful and cleansing, no music'],
  ['film', 'film-pasos-rapidos', 4, 'Quick nervous footsteps on a city sidewalk at night, one person walking fast, slight echo, no music'],
  ['film', 'film-cerilla-vela', 2, 'A single match strike and a candle wick catching flame, soft crackle, close and intimate, quiet room, no music'],
  ['film', 'film-puerta-cruje', 3, 'A wooden bedroom door slowly creaking open a few inches at night, long low creak, quiet room, no music'],
  ['film', 'film-iglesia-murmullo', 8, 'Soft murmur of people greeting each other inside a small church before a service, indistinct friendly chatter, light reverb, no music, no singing'],
  ['film', 'film-risas-lejanas', 6, 'Distant muffled laughter of a group of friends passing on a city street at night, indistinct, slightly far away, no music'],
  ['film', 'film-cubiertos', 4, 'A single person eating alone: quiet fork and knife on a ceramic plate, slow and sparse, quiet kitchen at night, no music'],
  ['film', 'film-calle-noche', 10, 'Quiet city street ambience at night: distant traffic hum, a soft breeze, faint buzzing street lamp, no music, loopable'],
  ['film', 'film-voz-aliento', 3, 'A dark low breathy exhale with a deep reverb tail, eerie presence in a dark room, subtle and unsettling, no words, no music'],
  ['film', 'film-luz-crece', 5, 'A warm glowing light slowly swelling and filling a room, soft shimmering airy rise with gentle chime sparkle at the end, no music'],
  ['pop', 'el-pop-3', 0.5, 'Soft satisfying UI pop, clean bubble click, very short, modern app interface sound, dry, no reverb'],
  ['pop', 'el-pop-4', 0.5, 'Soft rounded UI pop, slightly higher pitch, clean tiny bubble click, modern interface, dry, no reverb'],
  ['pop', 'el-pop-5', 0.5, 'Soft muted UI pop, slightly lower pitch, gentle wooden click, modern interface, dry, no reverb'],
  ['pop', 'el-pop-6', 0.5, 'Gentle glassy UI tick pop, short and clean, satisfying notification click, dry'],
  ['shine', 'el-shine-1', 1.5, 'Magical shimmer swell, soft glittering light sweep, airy, cinematic, gentle rise'],
  ['shine', 'el-shine-2', 1.5, 'Soft sparkling chime swell, glittering fairy dust sweep upward, warm, airy, cinematic'],
  ['shine', 'el-shine-3', 1.5, 'Gentle airy whoosh of light with crystal sparkles, rising shimmer, cinematic transition'],
  ['reveal', 'el-reveal-1', 3.5, 'Heavenly reveal, soft angelic choir pad with a bell chime, warm, uplifting, cinematic sacred moment'],
  ['reveal', 'el-reveal-2', 3.5, 'Divine light reveal, warm ethereal pad swell with soft church bell, hopeful, cinematic'],
  ['reveal', 'el-reveal-3', 3.5, 'Sacred moment, soft choir aah with shimmering harp gliss, glowing, peaceful, cinematic'],
  ['coin', 'el-coin-ding-1', 0.7, 'Single bright gold coin ding, clean metallic chime, game reward sound, short'],
  ['coin', 'el-coin-ding-2', 0.7, 'Single gold coin pickup chime, bright sparkle ding, video game reward, short'],
  ['coin', 'el-coin-ding-3', 0.7, 'Bright metallic coin clink with a tiny sparkle, satisfying reward ding, short'],
  ['coin', 'el-coins-cascade-1', 2, 'Short cascade of gold coins landing and clinking, bright, satisfying reward'],
  ['impact', 'el-impact-cine-1', 1.5, 'Deep cinematic impact hit, sub boom, dramatic, short tail'],
  ['impact', 'el-impact-cine-2', 1.5, 'Heavy dramatic trailer hit, deep thud with low boom, short reverb tail'],
  ['impact', 'el-impact-cine-3', 1.5, 'Punchy cinematic low impact, dark boom, emotional dramatic moment, short tail'],
  ['break', 'el-shatter-jar-1', 1.2, 'Ceramic clay jar shattering, pieces scattering on the floor, close, dramatic'],
  ['break', 'el-shatter-heart-1', 1.2, 'Glass heart cracking and breaking apart, crystalline shatter, emotional, cinematic'],
  ['extra', 'el-door-open-1', 2, 'Old wooden door slowly creaking open, warm interior'],
  ['extra', 'el-door-slam-1', 1.2, 'Heavy wooden door slamming shut, strong thud, short room echo'],
  ['extra', 'el-chain-fall-1', 1.5, 'Metal chain falling and clinking on the ground'],
  // Fase 1 (sonido y actuación): burbuja de comentario, paloma "enviar", re-gancho y clímax
  ['typing', 'el-typing-1', 1.5, 'Soft smartphone keyboard typing, quick light taps on a glass touchscreen, close, dry, no music'],
  ['typing', 'el-typing-2', 1.5, 'Gentle phone touchscreen typing, soft haptic clicks, a short word being typed, close, dry'],
  ['send', 'el-send-1', 1.0, 'Soft message sent whoosh, airy swoosh with a tiny sparkle at the end, modern app sound'],
  ['send', 'el-send-2', 1.0, 'Light swoosh of a message flying away, gentle airy whoosh, clean, modern app sound'],
  ['drop', 'el-subdrop-1', 2.0, 'Deep cinematic sub drop, low boom that sinks into silence, dramatic tension, no music'],
  ['drop', 'el-subdrop-2', 2.0, 'Dark low sub bass drop with a soft whoosh, cinematic emotional tension, no music'],
  ['suck', 'el-reverse-1', 1.5, 'Reverse swell sucking in before a big moment, rising reverse cymbal and air, cinematic'],
  ['suck', 'el-reverse-2', 1.5, 'Short reverse whoosh building into silence, breath-like inhale of air, cinematic'],
];

const args = process.argv.slice(2);
const dry = args.includes('--dry');
const groups = args.filter((a) => !a.startsWith('--'));
const todo = SPECS.filter(([g, name]) => (!groups.length || groups.includes(g)) && !existsSync(join(OUT, `${name}.mp3`)));
const secs = todo.reduce((s, x) => s + x[2], 0);
console.log(`${todo.length} sonidos por generar (${secs.toFixed(1)} s en total)`);
if (dry) {
  for (const [g, n, d] of todo) console.log(`  ${g.padEnd(7)} ${n}.mp3  ${d}s`);
  process.exit(0);
}

const env = existsSync('.env') ? readFileSync('.env', 'utf8') : '';
const key = process.env.ELEVENLABS_API_KEY || env.match(/^ELEVENLABS_API_KEY\s*=\s*"?([^"\r\n]+)"?/m)?.[1]?.trim();
if (!key) {
  console.error('Falta ELEVENLABS_API_KEY en .env (copia .env.example a .env y pega la clave).');
  process.exit(1);
}

for (const [, name, duration, text] of todo) {
  const res = await fetch('https://api.elevenlabs.io/v1/sound-generation', {
    method: 'POST',
    headers: {'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg'},
    body: JSON.stringify({text, duration_seconds: duration, prompt_influence: 0.6}),
  });
  if (!res.ok) {
    const body = await res.text();
    console.error(`✘ ${name}: HTTP ${res.status} ${body.slice(0, 200)}`);
    // Clave inválida, sin créditos o límite: no tiene sentido seguir con los demás.
    if ([401, 402, 429].includes(res.status) || /authentication_error|invalid_api_key|quota/.test(body)) process.exit(1);
    continue;
  }
  writeFileSync(join(OUT, `${name}.mp3`), Buffer.from(await res.arrayBuffer()));
  console.log(`✔ ${name}.mp3`);
}
console.log('\nSiguiente: npm run sfx:catalog');
