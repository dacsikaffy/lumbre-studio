/**
 * Registry of channel-specific character styles. A channel registers its own rig once
 * (e.g. `registerRigStyle('udm-vinyl', VinylPerson)` in src/channels/undiamas/) and any actor with
 * `rig: {rigStyle: 'udm-vinyl', ...}` is drawn with it. Without `rigStyle` nothing changes.
 */
import type React from 'react';
import type {SilhouetteRigProps} from '../data/types';

const STYLES = new Map<string, React.FC<SilhouetteRigProps>>();

export const registerRigStyle = (name: string, component: React.FC<SilhouetteRigProps>) => {
  STYLES.set(name, component);
};

export const getRigStyle = (name?: string) => (name ? STYLES.get(name) : undefined);
