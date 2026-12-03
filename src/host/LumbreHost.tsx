/**
 * LUMBRE host (Dec 2026, «One second» format adapted to Lumbre): one recurring character who talks to camera,
 * a warm "digital pastor". He is Toon Glass like the rest of the modern cast (outline, frosted skin, the light
 * within) and only adds his own wardrobe, so the engine renders him exactly like Mateo or Sofía.
 * Three options for the user to choose from; actors use `rig: {role: 'male', rigStyle: 'lumbre-host-a' | …}`.
 */
import React from 'react';
import {ToonPerson, type Look} from '../characters/ToonPerson';
import {registerRigStyle} from '../characters/rigStyles';
import type {SilhouetteRigProps} from '../data/types';

export const HOST_LOOKS: Record<'a' | 'b' | 'c', Look & {pitch: string}> = {
  // A · ELÍAS, the older brother: camel overshirt open over a cream tee, sleeves rolled, curly hair, full beard, watch
  a: {
    name: 'Elías',
    pitch: 'the older brother: warm, close, has been through it',
    top: '#EFE6D2',
    over: '#B07A45',
    sleeves: 'rolled',
    sleeveColor: '#B07A45',
    bottom: '#3A3F4E',
    shoes: '#2A201C',
    hair: '#2A1C16',
    defaultHair: 'curly',
    accent: '#E0A43A',
    extras: ['beard', 'watch'],
  },
  // B · GABRIEL, the street preacher: black denim jacket, white tee, slicked hair with a quiff, stubble, white sneakers
  b: {
    name: 'Gabriel',
    pitch: 'the street preacher: sharp, direct, talks like your friend',
    top: '#F2EFE8',
    over: '#1E2230',
    sleeves: 'long',
    sleeveColor: '#1E2230',
    bottom: '#2B2F3A',
    shoes: '#EDEAE2',
    hair: '#17110F',
    defaultHair: 'slick',
    accent: '#E8663A',
    extras: ['stubble', 'quiff'], // no watch: its mesh poked through the sleeve
  },
  // C · ANDRÉS, the teacher: wine knit sweater over a white collar, glasses, salt-and-pepper hair and beard
  c: {
    name: 'Andrés',
    pitch: 'the teacher: calm authority, knows the original Hebrew and Greek',
    top: '#6E2E3A',
    sleeves: 'long',
    sleeveColor: '#6E2E3A',
    bottom: '#4A4038',
    shoes: '#2A201C',
    hair: '#6B6560',
    defaultHair: 'slick',
    accent: '#E0A43A',
    extras: ['collar', 'glasses', 'beard', 'watch'],
  },
};

for (const key of ['a', 'b', 'c'] as const) {
  const Host: React.FC<SilhouetteRigProps> = (props) => <ToonPerson outfit={key === 'c' ? 'tshirt-jeans' : 'jacket-jeans'} heartGlow={0.22} {...props} toonStyle={{look: HOST_LOOKS[key]}} />;
  registerRigStyle(`lumbre-host-${key}`, Host);
}

/* ── Adult versions (the «One second» proportions and face, Lumbre's warm rim and the light within) ── */
import {VINYL_STYLE} from '../channels/undiamas/characters/VinylPerson';

const SKIN: Record<'a' | 'b' | 'c', string> = {a: '#B57A55', b: '#C98E6A', c: '#D4A27E'};
for (const key of ['a', 'b', 'c'] as const) {
  const Adult: React.FC<SilhouetteRigProps> = (props) => (
    <ToonPerson
      outfit={key === 'c' ? 'tshirt-jeans' : 'jacket-jeans'}
      headScale={0.86}
      build="broad"
      heartGlow={0.07}
      heartColor="#FFC870"
      {...props}
      toonStyle={{...VINYL_STYLE, look: HOST_LOOKS[key], skin: SKIN[key], rimColor: '#FFB86B', rim: 0.35, innerLight: true, shadeColor: '#2A1E2E'}}
    />
  );
  registerRigStyle(`lumbre-host-${key}-adult`, Adult);
}
