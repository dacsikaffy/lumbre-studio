/**
 * Still sources for «One second» (render once with `remotion still`, saved under public/undiamas/):
 *   plate      → plate.jpg       the studio, defocused, no one in it (background for graphic beats)
 *   bad        → bad-frame.jpg   the OLD first frame (dark, wide, tiny figure, still camera)
 *   hero       → hero-frame.jpg  the NEW first frame (face, close, lit)
 */
import React from 'react';
import {BAD_CAM, BAD_GRADE, LeoStage, badCast, faceCam, leoRig, still, FRONT} from './Shots';

export const UdmFrames: React.FC<{which: 'plate' | 'bad' | 'hero'}> = ({which}) => {
  if (which === 'plate')
    return <LeoStage offset={0} path={still({pos: [1.2, 1.5, 1.8], target: [-0.3, 1.35, -2.4], fov: 52, focus: 0.6, aperture: 22})} cast={() => []} />;
  if (which === 'bad') return <LeoStage offset={0} path={still(BAD_CAM)} grade={BAD_GRADE} cast={badCast} />;
  return (
    <LeoStage
      offset={0}
      path={still(faceCam(1, 40))}
      cast={() => [{at: FRONT, height: 1.75, facing: [0.35, 0, 2], rig: leoRig({face: {expr: 'smug', gaze: [0.1, 0]}, lively: 0})}]}
    />
  );
};
