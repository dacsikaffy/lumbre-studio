import {loadFont} from '@remotion/google-fonts/Montserrat';

const {fontFamily} = loadFont('normal', {weights: ['600', '800'], subsets: ['latin']});

/** Montserrat (SemiBold 600 / ExtraBold 800). */
export const FONT_FAMILY = fontFamily;
