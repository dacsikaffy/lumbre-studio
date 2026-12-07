/**
 * PLANTILLAS DE VIDEO (Fase 4). Un video entero = locución analizada + guion con secciones + una
 * lista de secciones (mundo, metáfora o escena propia, versículo). Todo lo demás sale solo:
 *   · inicio de cada escena = primera palabra de su sección (tiempos reales de Whisper)
 *   · tiempos de las palabras clave LOCALES a la escena (ctx.kw('rompe'))
 *   · monedas del HUD a partir de las secciones con `point`
 *   · rangos del versículo, transiciones por defecto, cámara suave y loop
 *
 *   #hook ¿Por qué Dios a veces te [aleja] | de alguien…
 *   #p1 Primero: Dios [escucha] | conversaciones…
 *
 * Cada `#id` del guion abre la sección con ese id. Ver docs/NEW_VIDEO.md.
 */
import type {CameraKey} from '../engine/camera';
import type {EnvironmentSpec, SceneSpec, ScriptData} from '../data/types';
import type {TransitionName} from '../engine/transitions';
import type {StageProps} from '../metaphors/StageScene';
import {buildNarration, type Narration, type NarrationAnalysis} from '../engine/narration';
import {METAPHORS, type MetaphorName} from '../metaphors/presets';
import {NARRATIVE, type NarrativeScene} from '../metaphors/narrative';

export type TemplateName = 'listicle' | 'story' | 'contrast' | 'verse';

/** Lo que recibe una escena propia: tiempos locales (s desde el inicio de su sección). */
export interface SectionCtx {
  /** Tiempo local de la primera palabra (clave o no) de la sección que contiene `needle`. */
  kw: (needle: string, nth?: number) => number;
  /** Duración de la sección (s). */
  length: number;
  /** Inicio absoluto (s). */
  start: number;
  N: Narration;
}

type MetaphorCue = {name: MetaphorName; at?: string; to?: string; opts?: Record<string, number>};
type NarrativeCue = {name: keyof typeof NARRATIVE; at?: string; to?: string; opts?: Record<string, unknown>};

export interface Section {
  /** Debe coincidir con un `#id` del guion. */
  id: string;
  /** Texto de la moneda del HUD: convierte la sección en un punto de la lista. */
  point?: string;
  env?: EnvironmentSpec;
  /** Escena: metáfora de la biblioteca, plantilla narrativa o función propia. */
  metaphor?: MetaphorCue;
  narrative?: NarrativeCue;
  scene?: (ctx: SectionCtx) => StageProps;
  /** Versículo de la píldora durante la sección (se fusionan secciones seguidas con el mismo). */
  verse?: string;
  transition?: TransitionName | 'none';
  /** Cierre de la lista: aquí desaparece el HUD de monedas (por defecto, la primera sección sin `point` tras el último punto). */
  outro?: boolean;
  /** Lado en la plantilla 'contrast' (cambia el mundo por defecto). */
  side?: 'wrong' | 'right';
  /** Adelanta el corte (s) respecto a la primera palabra. Por defecto 0.15. */
  lead?: number;
  /** El re-gancho va al inicio de ESTA sección (p. ej. "Y la tercera es la que más duele…"); por defecto, el último punto. */
  rehook?: boolean;
  /**
   * Sin escena nueva: la escena anterior sigue corriendo durante esta sección (mismo mundo, sin transición).
   * Es el valor de la llamada a comentar: un "repaso" o un corte a otro mundo avisa de que el video terminó
   * y la gente se va (FB, nov-2026: caída fuerte en 0:22–0:25 justo al entrar el cierre).
   */
  continue?: boolean;
  /**
   * PICO del arco (dic. 2026, docs/STORY_ARC.md): la frase de esta sección que debe golpear (un giro, una
   * revelación, el "esa soy yo"). Palabra donde cae el golpe; `true` = la última [clave] de la sección.
   * La música baja casi a nada justo antes de la frase, una succión inversa termina en la palabra, golpe suave,
   * y la música vuelve un poco más arriba. En 3D: punch de cámara + pulso de luz cálida.
   */
  peak?: string | true;
  /** Este pico es EL GIRO que paga el gancho (el más fuerte después del gancho). */
  twist?: boolean;
}

export interface VideoDef {
  id: string;
  title: string;
  template: TemplateName;
  analysis: NarrationAnalysis;
  /** Archivo en public/ (ej. 'narration3.mp3'). */
  narration: string;
  music?: string;
  cast?: 'robe' | 'modern';
  text: string;
  sections: Section[];
  /** Claves de cámara extra (absolutas); se suman a la cámara automática. */
  camera?: CameraKey[];
  captionStyle?: ScriptData['captionStyle'];
  captionAccent?: string;
  /** Posición de los textos: 'center' (por defecto: subtítulos en el tercio medio-bajo) o 'classic' (arriba, videos 1–3). */
  layout?: ScriptData['layout'];
  loop?: boolean;
  /** Segundo del video para la miniatura (por defecto, la primera sección con `point`). */
  thumbnailAt?: number;
  /** Título de la miniatura (por defecto `title`). */
  thumbnailTitle?: string;
  /**
   * Palabra clímax (la frase que debe golpear). La música baja casi a silencio justo antes de su frase y
   * crece en la palabra. Por defecto: la última [clave] del último punto. `false` = sin dinámica de clímax.
   */
  climax?: string | false;
  /**
   * Gancho del frame 0 (por defecto activo): el título de la miniatura grande desde el frame 0 hasta el final
   * de la primera frase (o `until` s), con golpe + sacudida en el frame 0. `false` = sin gancho (videos 1–3).
   */
  hook?:
    | false
    | {
        title?: string;
        until?: number;
        /** Etiqueta sobre el título ('Parte 2'); sale también en la miniatura. */
        badge?: string;
        /**
         * 'kinetic' (por defecto): título CORTO = la primera cláusula (≤ 8 palabras) y cada palabra aparece
         * cuando la voz la dice; el resto de la frase sigue en subtítulos. 'full': la frase entera de golpe
         * (videos publicados antes del 19-nov-2026). En Shorts, un muro de texto en el frame 0 hace deslizar.
         */
        style?: 'kinetic' | 'full';
        /** Máximo de palabras del título cinético (por defecto 8). */
        maxWords?: number;
      };
  /**
   * Re-gancho en el último punto (si hay ≥ 2): subida + impacto + punch de cámara (por defecto activo).
   * Un texto ('La más importante') añade además el sello. `false` = nada.
   */
  rehook?: false | true | string;
  /** 'cinema' = capa mínima para videos 3D (ver src/components/CinemaCaption.tsx). Por defecto 'classic'. */
  overlay?: 'classic' | 'cinema';
  /**
   * Relevo del gancho (por defecto activo con gancho): el primer corte tras el gancho es un latigazo rápido
   * ('whip', si la sección no elige otra transición) con un punch de cámara. En FB todos los reels perdían
   * 15–20 % en 0:04–0:05, justo cuando el gancho cede al primer punto. `false` = sin relevo.
   */
  handoff?: false;
  /**
   * Reencuadres automáticos (por defecto activos en layout 'center'): salto de encuadre en cada bloque de
   * subtítulos nuevo (≥ 1.4 s entre saltos) para que la imagen nunca quede quieta > 2 s. `false` = solo el empuje lento.
   */
  reframe?: false;
  /** Llamada a comentar: burbuja de comentario que se escribe sola (p. ej. 'Confío') desde la palabra `at`. */
  comment?: {text: string; at: string; until?: string};
}

/* ── Valores por plantilla ── */

const DEFAULTS: Record<TemplateName, {cast: 'robe' | 'modern'; music: string; transitions: TransitionName[]; moods: EnvironmentSpec['mood'][]; captionStyle: ScriptData['captionStyle']}> = {
  listicle: {cast: 'modern', music: 'audio/music/hope.wav', transitions: ['iris', 'zoom', 'whip', 'slideUp', 'lightWipe', 'crossfade'], moods: ['sunset', 'night', 'interior', 'dawn', 'desert', 'cave', 'divine'], captionStyle: 'figma'},
  story: {cast: 'robe', music: 'audio/music/wonder.wav', transitions: ['crossfade', 'dipWhite', 'lightWipe', 'crossfade', 'iris'], moods: ['desert', 'camp', 'mountain', 'galilee', 'temple', 'dawn'], captionStyle: 'glow'},
  contrast: {cast: 'modern', music: 'audio/music/tension.wav', transitions: ['whip', 'slideUp', 'whip', 'zoom'], moods: ['night', 'dawn'], captionStyle: 'highlight'},
  verse: {cast: 'modern', music: 'audio/music/wonder.wav', transitions: ['crossfade', 'lightWipe', 'dipWhite'], moods: ['divine', 'dawn', 'mountain', 'garden'], captionStyle: 'underline'},
};
/**
 * Biblioteca de música para no repetir la misma pista en cada video (solo pistas de ≥ 45 s).
 * Ganancias medidas para igualar a hope.wav (-14.6 LUFS).
 */
const MUSIC_POOL: Record<TemplateName, string[]> = {
  listicle: ['audio/music/gen/esperanza-crece.mp3', 'audio/music/gen/maravilla-milagro.mp3', 'audio/music/gen/reflexion-final.mp3', 'audio/music/hope.wav', 'audio/music/wonder.wav'],
  story: ['audio/music/wonder.wav', 'audio/music/gen/maravilla-milagro.mp3', 'audio/music/gen/reflexion-final.mp3'],
  contrast: ['audio/music/tension.wav', 'audio/music/gen/misterio.mp3'],
  verse: ['audio/music/wonder.wav', 'audio/music/gen/reflexion-final.mp3', 'audio/music/gen/esperanza-crece.mp3'],
};
const MUSIC_GAIN: Record<string, number> = {
  'audio/music/gen/esperanza-crece.mp3': 0.9,
  'audio/music/gen/maravilla-milagro.mp3': 0.98,
  'audio/music/gen/reflexion-final.mp3': 1.07,
  'audio/music/gen/misterio.mp3': 0.82,
};
const pickMusic = (template: TemplateName, id: string, fallback: string) => {
  const pool = MUSIC_POOL[template] ?? [fallback];
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return pool[h % pool.length];
};

const CONTRAST_MOOD = {wrong: {mood: 'storm'} as EnvironmentSpec, right: {mood: 'dawn'} as EnvironmentSpec};

/** Parámetro de tiempo principal (y secundario) de cada metáfora → para `metaphor: {at, to}`. */
const METAPHOR_KEYS: Record<MetaphorName, [string, string?]> = {
  chainsBreak: ['breakAt'], maskFalls: ['fallAt'], doorOpens: ['openAt'], seedGrows: ['growAt', 'treeAt'],
  hourglass: ['from', 'to'], scalesWeigh: ['tiltAt'], lampInDarkness: ['lightAt'], tombOpens: ['openAt'],
  heartHeals: ['breakAt', 'healAt'], lockAndKey: ['unlockAt'], crownGiven: ['at'], ringsUnite: ['at'],
  crossLight: ['at'], breadShared: ['at'], houseOnRock: ['fallAt'], roadFork: ['chooseAt'],
  bridgeBuilt: ['from', 'to'], ladderClimb: ['from', 'to'], tugOfWar: ['pullAt'], wallBuilt: ['from', 'to'],
  wallTorn: ['at'], plantWatered: ['waterAt', 'reviveAt'], lightDispelsShadows: ['lightAt'], anchorHolds: ['calmAt'],
  puzzleFit: ['at'], mirrorSelf: ['at'], boatInStorm: ['calmAt'], netsFull: ['fillAt'], jarFills: ['fillAt'],
};
const NARRATIVE_KEYS: Record<keyof typeof NARRATIVE, [string, string?]> = {journey: ['from', 'to'], confrontation: ['at'], miracle: ['at'], revelation: ['at']};

/** Escena de borrador para secciones sin escena todavía: personajes con una pose que cambia. */
const DRAFT_POSES = [['idle', 'reach'], ['think', 'lookUp'], ['grieve', 'pray'], ['offer', 'idle'], ['beckon', 'praise']] as const;
const draftScene = (template: TemplateName, i: number): StageProps => {
  const [p0, p1] = DRAFT_POSES[i % DRAFT_POSES.length];
  const poses = [{at: 0, pose: p0}, {at: 1.6, pose: p1}] as StageProps['actors'] extends (infer A)[] | undefined ? A extends {poses?: infer P} ? P : never : never;
  if (template === 'story' || template === 'verse') return {actors: [{role: 'male', x: 540, y: 1440, scale: 1.05, poses}]};
  return {
    actors: [
      {role: 'male', x: 390, y: 1440, scale: 1, poses},
      {role: 'female', x: 700, y: 1440, scale: 0.97, flipHorizontal: true, pose: 'idle'},
    ],
  };
};

/* ── Guion con secciones ── */

const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');

/** Separa `#id` del guion: devuelve el texto limpio y, por sección, su primera palabra. */
export const splitSections = (text: string) => {
  const parts = text.split(/#([A-Za-z0-9_-]+)/);
  const sections: {id: string; firstWord: string; lead: string[]; body: string}[] = [];
  for (let i = 1; i < parts.length; i += 2) {
    const body = parts[i + 1] ?? '';
    const lead = body.replace(/[[\]|]/g, ' ').split(/\s+/).map(fold).filter(Boolean).slice(0, 3);
    sections.push({id: parts[i], firstWord: lead[0] ?? '', lead, body});
  }
  if (parts[0].trim() && sections.length) sections[0].body = parts[0] + sections[0].body;
  return {clean: parts.filter((_, i) => i % 2 === 0).join(' '), sections};
};

const r3 = (n: number) => +n.toFixed(3);

export interface BuiltVideo {
  id: string;
  script: ScriptData;
  durationInFrames: number;
  fps: number;
  N: Narration;
  /** Inicio absoluto de cada sección por id (útil para cámara o extras). */
  at: Record<string, number>;
  thumbnailAt: number;
  thumbnailTitle: string;
}

export const defineVideo = (def: VideoDef): BuiltVideo => {
  const D = DEFAULTS[def.template];
  const {clean, sections: marks} = splitSections(def.text);
  const N = buildNarration(def.analysis, clean);
  const words = N.captions.flatMap((b) => b.words);
  const end = N.durationSec;

  // 1) Inicio de cada sección = su primera palabra, buscando en orden.
  const ids = def.sections.map((s) => s.id);
  for (const m of marks) if (!ids.includes(m.id)) throw new Error(`[${def.id}] El guion tiene #${m.id} pero no hay sección con ese id`);
  // Se buscan las 3 primeras palabras seguidas (una sola "y" coincidiría demasiado pronto).
  // "Uno" y "1." deben coincidir (Whisper escribe los números como cifras).
  const NUM: Record<string, string> = {uno: '1', una: '1', dos: '2', tres: '3', cuatro: '4', cinco: '5', seis: '6', siete: '7', ocho: '8', nueve: '9', diez: '10'};
  const nf = (x: string) => NUM[x] ?? x;
  for (const m of marks) m.lead = m.lead.map(nf);
  const fw = words.map((w) => nf(fold(w.text)));
  const matchAt = (j: number, lead: string[], loose: boolean) => lead.every((t, k) => fw[j + k] !== undefined && (loose ? fw[j + k].includes(t) || t.includes(fw[j + k]) : fw[j + k] === t));
  let cursor = 0;
  const firstAt: Record<string, number> = {};
  for (const m of marks) {
    let j = -1;
    for (const loose of [false, true]) {
      for (let n = m.lead.length; n >= 1 && j < 0; n--) {
        for (let k = cursor; k < fw.length; k++) if (matchAt(k, m.lead.slice(0, n), loose)) { j = k; break; }
      }
      if (j >= 0) break;
    }
    if (j < 0) throw new Error(`[${def.id}] No encuentro el inicio "${m.lead.join(' ')}" de #${m.id} en la locución`);
    firstAt[m.id] = words[j].start;
    cursor = j + 1;
  }
  const secs = def.sections.filter((s) => firstAt[s.id] !== undefined);
  for (const s of def.sections) if (firstAt[s.id] === undefined) throw new Error(`[${def.id}] La sección "${s.id}" no tiene #${s.id} en el guion`);

  const starts = secs.map((s, i) => (i === 0 ? 0 : Math.max(0, firstAt[s.id] - (s.lead ?? 0.15))));
  const at: Record<string, number> = {};
  secs.forEach((s, i) => (at[s.id] = starts[i]));
  for (const s of secs.slice(1)) if (s.continue && (s.scene || s.metaphor || s.narrative || s.env || s.transition)) throw new Error(`[${def.id}] La sección "${s.id}" tiene continue: true; no puede llevar escena, mundo ni transición propios`);
  // Relevo del gancho: el primer corte real (no `continue`) tras la sección 0.
  const handoffIdx = def.hook !== false && def.handoff !== false ? secs.findIndex((s, i) => i > 0 && !s.continue) : -1;

  // 2) Escenas.
  const allScenes: SceneSpec[] = secs.map((s, i) => {
    const start = r3(starts[i]);
    const stop = i + 1 < secs.length ? starts[i + 1] : end;
    const length = stop - start;
    // Buscar palabras solo dentro de la sección.
    const kw = (needle: string, nth = 1) => {
      const f = fold(needle);
      const hits = words.filter((w) => w.start >= firstAt[s.id] - 0.01 && w.start < stop + 0.01 && fold(w.text).includes(f));
      const w = hits[nth - 1];
      if (!w) throw new Error(`[${def.id}] "${needle}" no aparece en la sección #${s.id}`);
      return r3(w.start - start);
    };
    const ctx: SectionCtx = {kw, length, start, N};
    let env = s.env;
    let props: StageProps;
    const timed = (keys: [string, string?], cue: {at?: string; to?: string; opts?: Record<string, unknown>}) => {
      const o: Record<string, unknown> = {...cue.opts};
      if (cue.at) o[keys[0]] = keys[0] === 'from' ? Math.max(0, kw(cue.at) - 0.1) : kw(cue.at);
      if (cue.to && keys[1]) o[keys[1]] = kw(cue.to);
      else if (keys[1] === 'to' && cue.at && !cue.to) o.to = Math.min(length - 0.3, (o[keys[0]] as number) + 1.8);
      return o;
    };
    if (s.scene) props = s.scene(ctx);
    else if (s.metaphor) props = (METAPHORS[s.metaphor.name] as (o: Record<string, unknown>) => StageProps)(timed(METAPHOR_KEYS[s.metaphor.name], s.metaphor));
    else if (s.narrative) {
      const n = (NARRATIVE[s.narrative.name] as (o: Record<string, unknown>) => NarrativeScene)(timed(NARRATIVE_KEYS[s.narrative.name], s.narrative));
      props = n.props;
      env = env ?? n.environment;
    } else props = draftScene(def.template, i);
    env = env ?? (def.template === 'contrast' && s.side ? CONTRAST_MOOD[s.side] : {mood: D.moods[i % D.moods.length]});
    const transition = i === 0 || s.transition === 'none' ? undefined : s.transition ?? (i === handoffIdx ? 'whip' : D.transitions[(i - 1) % D.transitions.length]);
    // Actuación: el actor principal reacciona a cada [palabra clave] de su sección (asiente, se inclina, su luz late).
    if (!props.react) props = {...props, react: {times: words.filter((w) => w.isKeyword && w.start >= start - 0.01 && w.start < stop).map((w) => r3(w.start - start))}};
    return {type: 'stage', start: r3(start), end: r3(stop), environment: env, props, ...(transition ? {transition} : {})} as SceneSpec;
  });
  // `continue`: la escena anterior se alarga hasta cubrir la sección.
  const scenes: SceneSpec[] = [];
  const cut = secs.map((s, i) => i === 0 || !s.continue);
  allScenes.forEach((sc, i) => {
    if (cut[i]) scenes.push(sc);
    else scenes[scenes.length - 1] = {...scenes[scenes.length - 1], end: sc.end};
  });

  // 3) HUD de monedas desde las secciones con `point`.
  const points = secs.map((s, i) => ({s, i})).filter(({s}) => s.point);
  const outroIdx = secs.findIndex((s) => s.outro);
  const afterLast = outroIdx >= 0 ? outroIdx : points.length ? secs.findIndex((_, i) => i > points[points.length - 1].i && !secs[i].point) : -1;
  const steps: ScriptData['steps'] = points.length
    ? {
        count: points.length,
        introStart: firstAt[points[0].s.id],
        chapters: points.map(({s}) => ({start: firstAt[s.id], label: s.point})),
        // El HUD solo se va con un `outro: true` explícito: que desaparezca al entrar el cierre avisa de que
        // "ya terminó" y la gente se va (caída de 0:22–0:25 en FB). Sin `outro`, la última moneda sigue hasta el loop.
        hudEnd: outroIdx > 0 ? starts[outroIdx] : undefined,
      }
    : undefined;
  // Bucle abierto visual: si el gancho dice el número ("estas 3 cosas"), la fila de monedas sale en esa palabra
  // y queda en pantalla durante el relevo (promesa de lo que viene). Los videos pueden sobrescribir introStart.
  if (steps && points.length) {
    const to = firstAt[points[0].s.id];
    const j = fw.findIndex((x, k) => words[k].start < to && x === String(points.length));
    if (j >= 0) steps.introStart = words[j].start;
  }

  // 4) Versículos: se fusionan secciones seguidas con la misma referencia.
  const verses: ScriptData['verses'] = [];
  secs.forEach((s, i) => {
    if (!s.verse) return;
    const stop = i + 1 < secs.length ? starts[i + 1] : end;
    const last = verses[verses.length - 1];
    if (last && last.reference === s.verse && Math.abs(last.end - starts[i]) < 1e-3) last.end = r3(stop);
    else verses.push({reference: s.verse, start: r3(starts[i]), end: r3(stop)});
  });

  // 5) Cámara automática: empuje lento dentro de cada escena y vuelta al corte.
  const camera: CameraKey[] = [];
  const shots = scenes.map((sc) => [sc.start, sc.end] as const);
  // Reencuadres (por defecto): en cada bloque de subtítulos nuevo (≥ 1.4 s del anterior) la cámara salta a
  // otro encuadre en ~0.2 s (amplio ↔ cerrado), como los cortes de zoom de un editor. Medido con `npm run qa`:
  // los videos de nov-2026 pasaban 30–80 % del tiempo en tramos de > 2 s sin cambio visible.
  const reframe = def.reframe !== false && (def.layout ?? 'center') === 'center';
  const FRAMES = [
    {zoom: 1.1, y: 50},
    {zoom: 1.0, y: 0},
    {zoom: 1.14, y: 70, x: -24},
    {zoom: 1.04, y: 20, x: 18},
  ];
  const blockStarts = N.captions.map((b) => b.start ?? b.words[0].start);
  // Sin reencuadres donde ya hay un movimiento dirigido: claves propias del video (`camera`) y el re-gancho.
  const blocked: [number, number][] = [];
  const own = [...(def.camera ?? [])].sort((p, q) => p.at - q.at);
  own.forEach((k, j) => blocked.push([k.at - 0.6, (own[j + 1] && own[j + 1].at - k.at <= 8 ? own[j + 1].at : k.at) + 0.6]));
  if (def.rehook !== false && points.length >= 2) {
    const L = firstAt[(secs.find((x) => x.rehook) ?? points[points.length - 1].s).id];
    blocked.push([L - 1.2, L + 1.5]);
  }
  const isBlocked = (t: number) => blocked.some(([p, q]) => t >= p && t <= q);
  shots.forEach(([a, b], i) => {
    const push = def.template === 'story' ? 1.05 : 1.035;
    const base = {at: r3(a + (i ? 0.25 : 0)), zoom: 1, x: 0, y: 0, ease: 'soft' as const};
    camera.push(base);
    let prev = {zoom: 1, x: 0, y: 0};
    let lastBeat = a;
    let k = 0;
    if (reframe) {
      for (const t of blockStarts) {
        if (t < a + 0.9 || t > b - 0.7 || t - lastBeat < 1.4 || isBlocked(t)) continue;
        const f = FRAMES[k++ % FRAMES.length];
        const next = {zoom: f.zoom, x: f.x ?? 0, y: f.y};
        // deriva lenta hasta justo antes del salto, y salto rápido al nuevo encuadre
        camera.push({at: r3(t - 0.12), zoom: r3(prev.zoom * 1.012), x: prev.x, y: prev.y, ease: 'soft'}, {at: r3(t + 0.1), ...next, ease: 'snap'});
        prev = next;
        lastBeat = t;
      }
    }
    camera.push({at: r3(Math.max(lastBeat + 0.5, b - 0.3)), zoom: r3(k ? prev.zoom * 1.02 : push), x: prev.x, y: prev.y, ease: 'soft'});
  });
  // el loop vuelve al encuadre del frame 0: zoom 1 y SIN paneo (los reencuadres dejan x/y desplazados)
  camera.push({at: r3(end), zoom: 1, x: 0, y: 0, ease: 'soft'});
  // Relevo del gancho: entra apretado (punch) y se abre en medio segundo, encima del latigazo.
  // (la clave de antes del corte mantiene el empuje lento del gancho; si no, la cámara se acercaría a 1.1 durante todo el gancho)
  const hookPush = def.template === 'story' ? 1.05 : 1.035;
  const handoffKeys: CameraKey[] =
    handoffIdx > 0
      ? [
          {at: r3(Math.max(0.5, starts[handoffIdx] - 0.05)), zoom: hookPush, ease: 'soft'},
          {at: r3(starts[handoffIdx] + 0.08), zoom: 1.1, x: 0, y: 40, ease: 'snap'},
          {at: r3(starts[handoffIdx] + 0.65), zoom: 1, x: 0, y: 0, ease: 'soft'},
        ]
      : [];
  const extra = [...handoffKeys.filter((k) => !(def.camera ?? []).some((e) => Math.abs(e.at - k.at) < 0.6)), ...(def.camera ?? [])];
  const merged = [...camera.filter((k) => !extra.some((e) => Math.abs(e.at - k.at) < 0.6)), ...extra].sort((a, b) => a.at - b.at);

  // 6) Gancho del frame 0 y re-gancho del último punto (retención).
  const beats: NonNullable<ScriptData['beats']> = [];
  let hook: ScriptData['hook'];
  if (def.hook !== false) {
    // El título se va con la primera frase (o al pasar ~3 s), justo cuando empieza un bloque de subtítulos.
    const caps = N.captions;
    let until = def.hook?.until ?? 0;
    if (!until) {
      for (let i = 0; i < caps.length; i++) {
        const last = caps[i].words[caps[i].words.length - 1];
        until = caps[i + 1] ? caps[i + 1].start ?? caps[i + 1].words[0].start : last.end + 0.3;
        if (/[.?!…]["»”)]*$/.test(last.text) || last.end >= 3.2) break;
      }
    }
    hook = {title: def.hook?.title ?? def.thumbnailTitle ?? def.title, until: r3(until), ...(def.hook?.badge ? {badge: def.hook.badge} : {})};
    if ((def.hook?.style ?? 'kinetic') === 'kinetic') {
      // Primeros bloques de subtítulos mientras quepan en maxWords (como mínimo el primero).
      const max = def.hook?.maxWords ?? 8;
      const tw: {text: string; at: number; hot: boolean}[] = [];
      let k = 0;
      while (k < caps.length && (k === 0 || tw.length + caps[k].words.length <= max)) {
        for (const w of caps[k].words) tw.push({text: w.text, at: r3(w.start), hot: !!w.isKeyword});
        const lastText = caps[k].words[caps[k].words.length - 1].text;
        k++;
        if (/[.?!…]["»”)]*$/.test(lastText)) break; // la frase terminó
      }
      tw[0].at = 0;
      const lw = tw[tw.length - 1];
      const ended = /[.?!…]["»”)]*$/.test(lw.text);
      if (!/[?!]["»”)]*$/.test(lw.text)) lw.text = lw.text.replace(/[,.:;…]+$/, '') + (ended ? '' : '…');
      const captionsFrom = k < caps.length ? caps[k].start ?? caps[k].words[0].start : until;
      hook = {...hook, title: tw.map((w) => (w.hot ? `[${w.text}]` : w.text)).join(' '), words: tw, captionsFrom: r3(Math.min(captionsFrom, until))};
    }
    beats.push({at: 0, type: 'impact.hard', intensity: 0.8, shake: 0.7});
  }
  let rehook: ScriptData['rehook'];
  let rehookAt: number | undefined;
  let rehookNext: number | undefined;
  if (def.rehook !== false && points.length >= 2) {
    const marked = secs.find((x) => x.rehook);
    const rs = marked ?? points[points.length - 1].s;
    const L = firstAt[rs.id];
    rehookAt = L;
    const ri = secs.indexOf(rs);
    rehookNext = ri + 1 < secs.length ? starts[ri + 1] : undefined;
    beats.push({at: r3(Math.max(0, L - 1.0)), type: 'rise', intensity: 0.9}, {at: r3(L), type: 'impact.hard', intensity: 0.75, shake: 0.6}, {at: r3(L), type: 'drop.sub', intensity: 0.9});
    if (typeof def.rehook === 'string') rehook = {text: def.rehook, at: r3(L), until: r3(Math.min(end, L + 1.8))};
  }

  // 7) Música: pista por video (rotación de la biblioteca si no se elige) y dinámica según la estructura.
  const music = def.music ?? pickMusic(def.template, def.id, D.music);
  const dynamics: {at: number; db: number}[] = [];
  if (rehookAt !== undefined) {
    // sube hacia el impacto del re-gancho, se hunde bajo la frase de tensión, vuelve con el último punto
    dynamics.push({at: rehookAt - 1.4, db: 0}, {at: rehookAt - 0.05, db: 3}, {at: rehookAt + 0.4, db: -6});
    if (rehookNext !== undefined && rehookNext > rehookAt + 0.6) dynamics.push({at: rehookNext - 0.1, db: -6}, {at: rehookNext + 0.5, db: 0});
  }
  // un giro marcado (`twist`) ES el clímax: sin él, el clímax automático (última clave del último punto)
  if (def.climax !== false && !(def.climax === undefined && secs.some((x) => x.twist && x.peak))) {
    let cw: (typeof words)[number] | undefined;
    if (typeof def.climax === 'string') {
      const f = fold(def.climax);
      cw = words.find((w) => w.start > (rehookAt ?? 0) && fold(w.text).includes(f)) ?? words.find((w) => fold(w.text).includes(f));
      if (!cw) throw new Error(`[${def.id}] climax "${def.climax}" no aparece en la locución`);
    } else if (points.length) {
      // última [clave] entre el último punto y el cierre
      const from = firstAt[points[points.length - 1].s.id];
      const to = afterLast > 0 ? starts[afterLast] : end;
      const keys = words.filter((w) => w.isKeyword && w.start >= from && w.start < to);
      cw = keys[keys.length - 1];
    }
    if (cw) {
      const block = N.captions.find((b) => b.words.includes(cw!));
      const B = block ? block.start ?? block.words[0].start : cw.start;
      const C = cw.start;
      // casi silencio justo antes de la frase clímax; crece en la palabra y se asienta
      dynamics.push({at: B - 0.9, db: 0}, {at: B - 0.25, db: -15}, {at: Math.max(B - 0.2, C - 0.05), db: -15}, {at: C + 0.6, db: 3}, {at: C + 2.6, db: 0});
      beats.push({at: r3(C), type: 'climax.suck', intensity: 0.9});
    }
  }
  // Picos del arco: hueco de silencio antes de la frase → succión → golpe suave → música un poco arriba.
  const peaks: NonNullable<ScriptData['peaks']> = [];
  const busy = [rehookAt, ...beats.filter((b) => b.type === 'climax.suck').map((b) => b.at)].filter((x): x is number => x !== undefined);
  secs.forEach((s, i) => {
    if (!s.peak) return;
    const from = firstAt[s.id] - 0.01;
    const to = i + 1 < secs.length ? firstAt[secs[i + 1].id] : end;
    const inSec = words.filter((w) => w.start >= from && w.start < to);
    const pw =
      s.peak === true
        ? [...inSec].reverse().find((w) => w.isKeyword) ?? inSec[0]
        : inSec.find((w) => fold(w.text).includes(fold(s.peak as string)));
    if (!pw) throw new Error(`[${def.id}] peak "${s.peak}" no aparece en la sección "${s.id}"`);
    const C = pw.start;
    const strength = s.twist ? 1.4 : 1;
    peaks.push({at: r3(C), strength});
    // la dinámica del re-gancho / clímax ya hace lo suyo cerca: no apilar
    if (busy.some((b) => Math.abs(b - C) < 1.2)) return;
    const block = N.captions.find((b) => b.words.includes(pw));
    const B = Math.min(C, block ? block.start ?? block.words[0].start : C);
    const deep = s.twist ? -14 : -10;
    dynamics.push({at: B - 0.6, db: 0}, {at: B - 0.22, db: deep}, {at: Math.max(B - 0.18, C - 0.05), db: deep}, {at: C + 0.35, db: s.twist ? 3 : 2}, {at: C + 1.8, db: 0});
    beats.push({at: r3(C), type: 'climax.suck', intensity: s.twist ? 0.8 : 0.45}, {at: r3(C), type: 'impact.hard', intensity: s.twist ? 0.5 : 0.28, shake: s.twist ? 0.45 : 0.25});
  });

  dynamics.sort((a, b) => a.at - b.at);
  const dyn = dynamics.filter((k, i) => i === 0 || k.at > dynamics[i - 1].at + 0.02).map((k) => ({at: r3(Math.max(0, k.at)), db: k.db}));

  let comment: ScriptData['comment'];
  if (def.comment) {
    const f = fold(def.comment.at);
    const w = words.find((x) => fold(x.text).includes(f));
    if (!w) throw new Error(`[${def.id}] comment.at "${def.comment.at}" no aparece en la locución`);
    const u = def.comment.until ? words.find((x) => x.start > w.start && fold(x.text).includes(fold(def.comment!.until!))) : undefined;
    if (def.comment.until && !u) throw new Error(`[${def.id}] comment.until "${def.comment.until}" no aparece tras "${def.comment.at}"`);
    comment = {text: def.comment.text, at: r3(w.start), ...(u ? {until: r3(u.start)} : {})};
  }

  const script: ScriptData = {
    title: def.title,
    fps: 60,
    durationInSeconds: end,
    cast: def.cast ?? D.cast,
    audio: {narration: def.narration, music, ...(MUSIC_GAIN[music] ? {musicGain: MUSIC_GAIN[music]} : {}), ...(dyn.length ? {dynamics: dyn} : {}), envelopeDb: def.analysis.envelopeDb},
    loop: {enabled: def.loop ?? true, bridgeSeconds: 0.75},
    captions: N.captions,
    ...(def.overlay ? {overlay: def.overlay} : {}),
    captionStyle: def.captionStyle ?? D.captionStyle,
    layout: def.layout ?? 'center',
    ...(hook ? {hook} : {}),
    ...(rehook ? {rehook} : {}),
    ...(comment ? {comment} : {}),
    ...(beats.length ? {beats} : {}),
    ...(peaks.length ? {peaks: peaks.sort((a, b) => a.at - b.at)} : {}),
    ...(def.captionAccent ? {captionAccent: def.captionAccent} : {}),
    verses,
    ...(steps ? {steps} : {}),
    camera: merged,
    scenes,
  };

  const firstPoint = points.length ? firstAt[points[0].s.id] + 1.2 : Math.min(end * 0.3, 8);
  return {
    id: def.id,
    script,
    durationInFrames: N.durationInFrames,
    fps: 60,
    N,
    at,
    thumbnailAt: def.thumbnailAt ?? firstPoint,
    thumbnailTitle: def.thumbnailTitle ?? def.title,
  };
};
