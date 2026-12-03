/**
 * Renderizadores de los videos 3D, por id del registro (src/data/videos/index.ts marca `world3d: true`).
 * Aparte del registro para que los scripts de Node (QA, versiones por plataforma) no carguen three.js.
 */
import React from 'react';
import type {ScriptData} from '../data/types';
import {Video3D, type Shot3D} from './Video3D';
import {LO_QUE_DIOS_VIO_SHOTS, loQueDiosVio} from '../data/videos/loQueDiosVio';
import {CUALQUIERA_ES_DULCE_SHOTS, cualquieraEsDulce} from '../data/videos/cualquieraEsDulce';
import {EL_ULTIMO_AUTOBUS_SHOTS, elUltimoAutobus} from '../data/videos/elUltimoAutobus';
import {DIOS_NO_TE_DEJA_VOLVER_SHOTS, diosNoTeDejaVolver} from '../data/videos/diosNoTeDejaVolver';

export type VideoRendererProps = {script: ScriptData; layers?: 'all' | 'video' | 'audio'; overlays?: boolean};

const make = (shots: Shot3D[], total: number, roomTrack?: string): React.FC<VideoRendererProps> => (p) => <Video3D {...p} shots={shots} total={total} roomTrack={roomTrack} />;

export const VIDEO_3D: Record<string, React.FC<VideoRendererProps>> = {
  [loQueDiosVio.id]: make(LO_QUE_DIOS_VIO_SHOTS, loQueDiosVio.durationInFrames / loQueDiosVio.fps, 'lo-que-dios-vio.room.mp3'),
  [cualquieraEsDulce.id]: make(CUALQUIERA_ES_DULCE_SHOTS, cualquieraEsDulce.durationInFrames / cualquieraEsDulce.fps, 'cualquiera-es-dulce.room.mp3'),
  [elUltimoAutobus.id]: make(EL_ULTIMO_AUTOBUS_SHOTS, elUltimoAutobus.durationInFrames / elUltimoAutobus.fps, 'el-ultimo-autobus.room.mp3'),
  [diosNoTeDejaVolver.id]: make(DIOS_NO_TE_DEJA_VOLVER_SHOTS, diosNoTeDejaVolver.durationInFrames / diosNoTeDejaVolver.fps, 'dios-no-te-deja-volver.room.mp3'),
};
