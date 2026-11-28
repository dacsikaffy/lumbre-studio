/** Registro de oraciones largas (16:9). Cada una sale en Studio → Oraciones. */
import type {PrayerDef} from '../../prayer/PrayerVideo';
import {noPuedoMas} from './noPuedoMas';
import {dormirEnPaz} from './dormirEnPaz';

export const PRAYERS: PrayerDef[] = [noPuedoMas, dormirEnPaz];
