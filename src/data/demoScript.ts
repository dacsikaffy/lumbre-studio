/**
 * ════════════════════════════════════════════════════════════════════
 *  GUION INYECTABLE
 * ════════════════════════════════════════════════════════════════════
 *  Todo el video sale de este objeto. Para un guion nuevo cambia:
 *   1. captions  → bloques de máx. 2 líneas con timestamps por palabra.
 *                  - Timestamps reales: WordTiming[] ({text, start, end, isKeyword}).
 *                  - Sin timestamps: block('texto con *clave*', inicio, fin).
 *   2. verses    → cita inferior (VersePill) por rango de segundos.
 *   3. steps     → monedas de lista ("5 cosas...") y el inicio de cada punto.
 *   4. scenes    → metáfora activa en cada rango de segundos (+ sus props).
 *   5. durationInSeconds (entero recomendado → loop perfecto a 60fps).
 *
 *  LOOP INVISIBLE: si la última escena es del mismo tipo que la primera
 *  (weatherShield / empty) sus props se morphean hacia las de la escena inicial
 *  durante `loop.bridgeSeconds`; si no, hace crossfade a su frame 0.
 *  Una cita que empieza en 0 y otra igual al final quedan fijas (sin parpadeo).
 * ════════════════════════════════════════════════════════════════════
 */
import type {CaptionBlock, ScriptData} from './types';
import type {WeatherShieldProps} from '../components/VisualMetaphors/WeatherShieldScene';
import {block} from '../utils/captions';

/** Escena de apertura y cierre (idénticas → loop sin costura). */
const STORM: WeatherShieldProps = {
  protector: {role: 'male', x: 610, y: 1500, posture: 'protective', scale: 1},
  protectee: {
    role: 'female',
    x: 430,
    y: 1500,
    posture: 'kneeling',
    scale: 0.9,
    headTilt: -6,
    leftArmAngle: 24,
    rightArmAngle: 40,
    rightElbow: 70,
  },
  shieldCenter: {x: 540, y: 1150},
  shieldRadius: 360,
  rainIntensity: 1,
  rainAngle: 14,
  lightningPeriodSec: 3,
  lightningOffset: 0.35,
};

/** Ejemplo del formato con timestamps REALES por palabra (p. ej. exportados de Whisper). */
const OPENING: CaptionBlock = {
  start: 0,
  words: [
    {text: 'Si', start: 0.1, end: 0.28},
    {text: 'amas', start: 0.3, end: 0.62},
    {text: 'a', start: 0.64, end: 0.7},
    {text: 'tu', start: 0.72, end: 0.86},
    {text: 'esposa,', start: 0.88, end: 1.45, isKeyword: true},
  ],
};

export const demoScript: ScriptData = {
  title: '5 cosas que un esposo nunca debe hacer',
  fps: 60,
  durationInSeconds: 34,
  loop: {enabled: true, bridgeSeconds: 1},

  captions: [
    OPENING,
    block('protégela de toda *tormenta*.', 1.6, 2.85),
    block('Aquí tienes *5* cosas', 3.0, 4.2),
    block('que un esposo *nunca* debe hacer.', 4.3, 5.85),
    block('Uno: no bajes la *vara*;', 6.0, 7.4),
    block('Cristo la subió hasta la *cruz*.', 7.5, 8.9),
    block('Dos: ella es un *vaso* valioso,', 9.0, 10.4),
    block('no la *quiebres* con dureza.', 10.5, 11.9),
    block('*Llénala* de honra', 12.0, 13.3),
    block('cada día de tu *vida*.', 13.5, 14.9),
    block('Tres: si la *desprecias*,', 15.0, 16.4),
    block('tus *oraciones* chocan con el techo.', 16.5, 17.9),
    block('Cuatro: las palabras *duras*', 18.0, 19.4),
    block('la *agrietan* por dentro;', 19.5, 20.9),
    block('las palabras *suaves*', 21.0, 22.3),
    block('le devuelven la *luz*.', 22.5, 23.9),
    block('Cinco: su *dolor*', 24.0, 25.3),
    block('también es *tu* dolor,', 25.5, 26.9),
    block('porque ya no son dos,', 27.0, 28.3),
    block('sino *una* sola carne.', 28.5, 29.9),
    block('Ámala como Cristo', 30.0, 31.3),
    block('amó a su *iglesia*.', 31.4, 32.6, 33.2),
  ],

  verses: [
    {reference: 'Efesios 5:25', start: 0, end: 3},
    {reference: 'Juan 15:13', start: 6, end: 9},
    {reference: '1 Pedro 3:7', start: 9, end: 18},
    {reference: 'Proverbios 15:1', start: 18, end: 24},
    {reference: 'Marcos 10:8', start: 24, end: 30},
    {reference: 'Efesios 5:25', start: 30, end: 34},
  ],

  steps: {
    count: 5,
    introStart: 3.35,
    chapters: [{start: 6}, {start: 9}, {start: 15}, {start: 18}, {start: 24}],
    hudEnd: 30,
  },

  scenes: [
    {type: 'weatherShield', start: 0, end: 3, props: STORM},
    {type: 'empty', start: 3, end: 6},
    {type: 'risingBarToCross', start: 6, end: 9},
    {type: 'fragileVessel', start: 9, end: 12, props: {mode: 'crack', level: 0.55, impactAt: 0.3}},
    {type: 'fragileVessel', start: 12, end: 15, props: {mode: 'fill', level: 0.3, fillTo: 0.88, initialCracks: 1, kintsugi: true}},
    {type: 'blockedPrayerCeiling', start: 15, end: 18},
    {type: 'speechProjectiles', start: 18, end: 21, props: {mode: 'harsh'}},
    {type: 'speechProjectiles', start: 21, end: 24, props: {mode: 'gentle'}},
    {type: 'sharedPainLink', start: 24, end: 30, props: {impactOn: 'a', impactEverySec: 3}},
    {type: 'weatherShield', start: 30, end: 34, props: STORM},
  ],
};
