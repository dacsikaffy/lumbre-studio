/**
 * REGISTRO DE VIDEOS. Cada entrada se convierte en dos composiciones en Studio:
 *   <id>           → el video (carpeta "Videos")
 *   Thumb-<id>     → su miniatura (carpeta "Miniaturas"; npm run thumb -- <id>)
 * `npm run new-video` añade entradas aquí solo (marcadores @new-video).
 */
import type {ScriptData} from '../types';
import {scriptData, DURATION_IN_FRAMES as V1_FRAMES} from '../scriptData';
import {godClosesDoorScript, DURATION_IN_FRAMES as GCD_FRAMES} from './godClosesDoor';
import {chosenMan} from './chosenMan';
import {whyGodWaits} from './whyGodWaits';
import {threePhrases} from './threePhrases';
import {chosenMan2} from './chosenMan2';
import {chosenMan3} from './chosenMan3';
import {preparedWoman} from './preparedWoman';
import {godSilence} from './godSilence';
import {personaTresCosas} from './personaTresCosas';
import {puertaCerradaPorQue} from './puertaCerradaPorQue';
import {mientrasEsperasCorto} from './mientrasEsperasCorto';
import {mientrasEsperasLargo} from './mientrasEsperasLargo';
import {loQueDiosVio} from './loQueDiosVio';
import {cualquieraEsDulce} from './cualquieraEsDulce';
import {elUltimoAutobus} from './elUltimoAutobus';
import {diosNoTeDejaVolver} from './diosNoTeDejaVolver';
// @new-video:import

export interface VideoEntry {
  id: string;
  script: ScriptData;
  durationInFrames: number;
  thumbnailAt: number;
  /** Las [palabras] van en la caja azul. */
  thumbnailTitle: string;
  /** Video 3D: su renderizador está en src/world3d/videos3d.tsx (el registro no importa three.js, lo leen scripts de Node). */
  world3d?: boolean;
}

export const VIDEOS: VideoEntry[] = [
  {id: 'RelationshipRulesVideo', script: scriptData, durationInFrames: V1_FRAMES, thumbnailAt: 30, thumbnailTitle: '4 pruebas de que te [aman] de verdad'},
  {id: 'GodClosesDoor', script: godClosesDoorScript, durationInFrames: GCD_FRAMES, thumbnailAt: 57.6, thumbnailTitle: '¿Por qué Dios te [aleja] de alguien?'},
  {id: chosenMan.id, script: chosenMan.script, durationInFrames: chosenMan.durationInFrames, thumbnailAt: chosenMan.thumbnailAt, thumbnailTitle: chosenMan.thumbnailTitle},
  {id: whyGodWaits.id, script: whyGodWaits.script, durationInFrames: whyGodWaits.durationInFrames, thumbnailAt: whyGodWaits.thumbnailAt, thumbnailTitle: whyGodWaits.thumbnailTitle},
  {id: threePhrases.id, script: threePhrases.script, durationInFrames: threePhrases.durationInFrames, thumbnailAt: threePhrases.thumbnailAt, thumbnailTitle: threePhrases.thumbnailTitle},
  {id: chosenMan2.id, script: chosenMan2.script, durationInFrames: chosenMan2.durationInFrames, thumbnailAt: chosenMan2.thumbnailAt, thumbnailTitle: chosenMan2.thumbnailTitle},
  {id: chosenMan3.id, script: chosenMan3.script, durationInFrames: chosenMan3.durationInFrames, thumbnailAt: chosenMan3.thumbnailAt, thumbnailTitle: chosenMan3.thumbnailTitle},
  {id: preparedWoman.id, script: preparedWoman.script, durationInFrames: preparedWoman.durationInFrames, thumbnailAt: preparedWoman.thumbnailAt, thumbnailTitle: preparedWoman.thumbnailTitle},
  {id: godSilence.id, script: godSilence.script, durationInFrames: godSilence.durationInFrames, thumbnailAt: godSilence.thumbnailAt, thumbnailTitle: godSilence.thumbnailTitle},
  {id: personaTresCosas.id, script: personaTresCosas.script, durationInFrames: personaTresCosas.durationInFrames, thumbnailAt: personaTresCosas.thumbnailAt, thumbnailTitle: personaTresCosas.thumbnailTitle},
  {id: puertaCerradaPorQue.id, script: puertaCerradaPorQue.script, durationInFrames: puertaCerradaPorQue.durationInFrames, thumbnailAt: puertaCerradaPorQue.thumbnailAt, thumbnailTitle: puertaCerradaPorQue.thumbnailTitle},
  {id: mientrasEsperasCorto.id, script: mientrasEsperasCorto.script, durationInFrames: mientrasEsperasCorto.durationInFrames, thumbnailAt: mientrasEsperasCorto.thumbnailAt, thumbnailTitle: mientrasEsperasCorto.thumbnailTitle},
  {id: mientrasEsperasLargo.id, script: mientrasEsperasLargo.script, durationInFrames: mientrasEsperasLargo.durationInFrames, thumbnailAt: mientrasEsperasLargo.thumbnailAt, thumbnailTitle: mientrasEsperasLargo.thumbnailTitle},
  {id: cualquieraEsDulce.id, script: cualquieraEsDulce.script, durationInFrames: cualquieraEsDulce.durationInFrames, thumbnailAt: cualquieraEsDulce.thumbnailAt, thumbnailTitle: cualquieraEsDulce.thumbnailTitle, world3d: true},
  {id: elUltimoAutobus.id, script: elUltimoAutobus.script, durationInFrames: elUltimoAutobus.durationInFrames, thumbnailAt: elUltimoAutobus.thumbnailAt, thumbnailTitle: elUltimoAutobus.thumbnailTitle, world3d: true},
  {id: diosNoTeDejaVolver.id, script: diosNoTeDejaVolver.script, durationInFrames: diosNoTeDejaVolver.durationInFrames, thumbnailAt: diosNoTeDejaVolver.thumbnailAt, thumbnailTitle: diosNoTeDejaVolver.thumbnailTitle, world3d: true},
  // @new-video:entry
  {id: loQueDiosVio.id, script: loQueDiosVio.script, durationInFrames: loQueDiosVio.durationInFrames, thumbnailAt: loQueDiosVio.thumbnailAt, thumbnailTitle: loQueDiosVio.thumbnailTitle, world3d: true},
];
