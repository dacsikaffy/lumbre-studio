import type {ScriptData, StepsConfig} from '../data/types';
import type {SceneEventContext, TimelineEvent} from './types';
import {SCENE_EVENTS} from './sceneEvents';
import {secToFrame} from '../utils/time';
import {TRANSITION_EVENTS} from './transitions';
import {commentTypedAt} from '../components/CommentPrompt';

/** Tiempos de StepCoins (deben coincidir con el componente). */
export const COIN_TIMING = {rowStagger: 7, rowPopOffset: 3, travelStart: 24};

const stepEvents = (steps: StepsConfig, fps: number): TimelineEvent[] => {
  const intro = secToFrame(steps.introStart, fps);
  const out: TimelineEvent[] = [{type: 'coin.intro', frame: intro, source: 'StepCoins'}];
  for (let i = 0; i < steps.count; i++) {
    out.push({type: 'coin.pop', frame: intro + i * COIN_TIMING.rowStagger + COIN_TIMING.rowPopOffset, source: 'StepCoins'});
  }
  steps.chapters.forEach((ch) => {
    const f = secToFrame(ch.start, fps);
    out.push({type: 'coin.chapter', frame: f, source: 'StepCoins'});
    out.push({type: 'coin.travel', frame: f + COIN_TIMING.travelStart, source: 'StepCoins'});
  });
  return out;
};

/** Todos los eventos del video: escenas + subtítulos + citas + monedas + loop. */
/**
 * `world3d`: el video dibuja su propio mundo 3D (src/world3d/Video3D.tsx), que trae su sonido (ambiente,
 * foley por acción, transiciones). Se quitan los sonidos de las escenas 2D (no se ven) y de sus transiciones.
 */
export const collectEvents = (script: ScriptData, total: number, opts: {world3d?: boolean} = {}): TimelineEvent[] => {
  const fps = script.fps;
  const events: TimelineEvent[] = [];

  if (!opts.world3d) script.scenes.forEach((s, i) => {
    const fn = SCENE_EVENTS[s.type];
    if (!fn) return;
    const start = secToFrame(s.start, fps);
    const end = secToFrame(s.end, fps);
    const isLast = i === script.scenes.length - 1;
    const ctx: SceneEventContext = {
      start,
      end,
      visibleEnd: isLast ? total : end,
      fps,
      total,
      isFirst: i === 0,
      isLast,
      at: (localSec) => start + Math.round(localSec * fps),
    };
    events.push(...fn(s.props ?? {}, ctx));
  });

  // Transiciones con sonido propio (latigazo → whoosh, barrido de luz → shine)
  if (!opts.world3d) script.scenes.forEach((s, i) => {
    const t = i > 0 && s.transition ? TRANSITION_EVENTS[s.transition] : undefined;
    if (t) events.push({type: t, frame: secToFrame(s.start, fps), source: `transition:${s.transition}`});
  });

  script.captions.forEach((b) =>
    b.words.forEach((w) => {
      // Mientras está el título del gancho no hay subtítulos → tampoco su pop.
      if (w.isKeyword && (script.overlay === 'cinema' || !(script.hook && w.start < (script.hook.captionsFrom ?? script.hook.until)))) events.push({type: 'ui.pop', frame: secToFrame(w.start, fps), source: `keyword:${w.text}`});
    }),
  );

  // capa 'cinema' (videos 3D): sin píldora de versículo, sin fila de monedas, sin título → sin sus sonidos;
  // solo un toque suave cuando aparece el número de cada punto
  const cinema = script.overlay === 'cinema';
  if (!cinema)
    script.verses.forEach((v) => {
      if (v.start > 0) events.push({type: 'ui.verse', frame: secToFrame(v.start, fps) + 4, source: `verse:${v.reference}`});
    });

  if (script.steps) events.push(...(cinema ? script.steps.chapters.map((ch) => ({type: 'coin.chapter' as const, frame: secToFrame(ch.start, fps), intensity: 0.6, source: 'CinemaPointPop'})) : stepEvents(script.steps, fps)));

  // Título cinético: pop en la palabra clave del título (sus subtítulos van ocultos).
  if (!cinema) (script.hook?.words ?? []).forEach((w) => {
    if (w.hot) events.push({type: 'ui.pop', frame: secToFrame(w.at, fps), source: `hook:${w.text}`});
  });

  // Burbuja de comentario: pop al entrar y al terminar de escribirse (corazón).
  if (script.comment) {
    events.push({type: 'ui.pop', frame: secToFrame(script.comment.at, fps), source: 'comment'});
    events.push({type: 'ui.typing', frame: secToFrame(script.comment.at + 0.35, fps), source: 'comment:typing'});
    events.push({type: 'coin.chapter', frame: secToFrame(script.comment.at + commentTypedAt(script.comment.text), fps), intensity: 0.7, source: 'comment:heart'});
  }

  // Room tone: una cama por tramo de escenas seguidas con el mismo mundo (salvo tormenta / lluvia propia).
  const AMB: Record<string, TimelineEvent['type']> = {
    night: 'amb.night', dawn: 'amb.dawn', sunset: 'amb.sunset', garden: 'amb.sunset', interior: 'amb.interior',
    desert: 'amb.desert', mountain: 'amb.mountain', galilee: 'amb.galilee', temple: 'amb.temple', divine: 'amb.temple',
    cave: 'amb.cave', camp: 'amb.camp', fire: 'amb.fire', cityGates: 'amb.city',
  };
  if (!script.noAmbience) {
    const rainy = events.filter((e) => e.type === 'ambience.rain');
    let run: {type: TimelineEvent['type']; from: number; to: number} | null = null;
    const flush = () => {
      if (!run) return;
      const covered = rainy.some((r) => r.frame < run!.to && r.frame + (r.durationInFrames ?? 0) > run!.from);
      if (!covered) {
        const from = Math.max(0, run.from - 10);
        const to = Math.min(total, run.to + 10);
        events.push({type: run.type, frame: from, durationInFrames: to - from, fadeIn: from > 0 ? 20 : undefined, fadeOut: to < total ? 20 : undefined, source: 'roomtone'});
      }
      run = null;
    };
    script.scenes.forEach((s, i) => {
      const mood = (s as {environment?: {mood?: string}}).environment?.mood;
      const type = mood ? AMB[mood] : undefined;
      const from = secToFrame(s.start, fps);
      const to = i === script.scenes.length - 1 ? total : secToFrame(s.end, fps);
      if (run && type === run.type) run.to = to;
      else {
        flush();
        if (type) run = {type, from, to};
      }
    });
    flush();
  }

  // Golpes del guion (gancho del frame 0, re-gancho del último punto…).
  (script.beats ?? []).forEach((b) =>
    events.push({type: b.type, frame: secToFrame(b.at, fps), intensity: b.intensity, shake: b.shake, source: 'beat'}),
  );

  // Si el video arranca con un relámpago y hace loop, prepara la succión que desemboca en él.
  if (script.loop.enabled && events.some((e) => e.type === 'lightning' && e.frame === 0)) {
    events.push({type: 'loop.preroll', frame: total, source: 'loop'});
  }

  return events.filter((e) => e.frame >= 0 && e.frame <= total).sort((a, b) => a.frame - b.frame);
};
