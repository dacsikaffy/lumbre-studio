// Procesa las voces de un corto (ElevenLabs → <dir>/fx/*.wav, 48 kHz estéreo) y muestra sus duraciones.
//   node scripts/film-voices.mjs public/film/voz/culpa --thought inicio --whisper mira,cansado,eres --god versiculo,final
// thought = voz interior (sala pequeña) · whisper = la Voz (eco frío, filtro oscuro, alternando izq/der) · god = reverb cálida amplia
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const [dir, ...rest] = process.argv.slice(2);
if (!dir) throw new Error('uso: node scripts/film-voices.mjs <dir> --thought a --whisper b,c --god d,e');
const roles = {};
for (let i = 0; i < rest.length; i += 2) roles[rest[i].replace(/^--/, '')] = (rest[i + 1] ?? '').split(',').filter(Boolean);
const out = path.join(dir, 'fx');
fs.mkdirSync(out, {recursive: true});

const find = (name) => {
  for (const ext of ['.mp3', '.wav', '.m4a']) {
    const f = path.join(dir, name + ext);
    if (fs.existsSync(f)) return f;
  }
  throw new Error(`falta ${name} en ${dir}`);
};
const W = 'apad=pad_dur=1.5,highpass=f=140,lowpass=f=6000,aecho=0.8:0.7:70|160|300:0.35|0.22|0.12,loudnorm=I=-17:TP=-2';
const PANS = ['pan=stereo|c0=1.0*c0|c1=0.55*c0', 'pan=stereo|c0=0.55*c0|c1=1.0*c0', 'pan=stereo|c0=0.9*c0|c1=0.9*c0'];
const chain = {
  thought: () => 'apad=pad_dur=0.8,aecho=0.8:0.6:35|80:0.18|0.1,lowpass=f=9000,loudnorm=I=-17:TP=-2,pan=stereo|c0=c0|c1=c0',
  whisper: (i) => `${W},${PANS[i % PANS.length]}`,
  god: () => 'apad=pad_dur=3,bass=g=3:f=180,aecho=0.8:0.88:110|230|380|560:0.32|0.24|0.16|0.1,loudnorm=I=-16:TP=-2,pan=stereo|c0=c0|c1=c0',
};
const dur = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim());
const lens = {};
for (const [role, names] of Object.entries(roles)) {
  if (!chain[role]) throw new Error(`rol desconocido: ${role}`);
  names.forEach((name, i) => {
    const src = find(name);
    const dst = path.join(out, `${name}.wav`);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-af', chain[role](i), '-ac', '2', '-ar', '48000', '-c:a', 'pcm_s16le', dst]);
    lens[name] = Math.round(dur(src) * 10) / 10;
    console.log(`✓ ${role.padEnd(8)} ${name}  ${lens[name]} s`);
  });
}
console.log('\nduraciones originales:', JSON.stringify(lens));
