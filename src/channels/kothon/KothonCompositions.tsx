/**
 * Kothon Files (long-form, 16:9, 30 fps): compositions live under the "Kothon" folder in Remotion Studio, ids prefixed `KTH-`.
 * Rules: src/channels/kothon/CLAUDE.md.
 */
import React from 'react';
import {Composition, Folder, Sequence} from 'remotion';
import {FilmLayer, ImageShot} from './look';
import {Dossier, FileTitle, Newspaper} from './graphics';
import {Ep01} from './ep01/Ep01';
import {TOTAL_FRAMES as EP01_FRAMES} from './ep01/timeline';
import {THUMBS, THUMBS_V2, Thumb, ThumbV2} from './thumbs';

export const KTH_FPS = 30;

/** Look demo (Dec 2026): a Flow image cut straight into a code-built dossier, to judge that the two match. */
const LookDemo: React.FC = () => (
  <FilmLayer>
    <Sequence durationInFrames={45}>
      <ImageShot src="kothon/ep01/b1-04.jpg" from={1.02} to={1.1} focus={[0.45, 0.55]} flicker={0.02} />
    </Sequence>
    <Sequence from={45} durationInFrames={105}>
      <Dossier stampAt={76} />
    </Sequence>
  </FilmLayer>
);

const Film: React.FC<{children: React.ReactNode}> = ({children}) => <FilmLayer>{children}</FilmLayer>;

export const KothonCompositions: React.FC = () => (
  <Folder name="Kothon">
    <Composition id="KTH-LookDemo" component={LookDemo} durationInFrames={150} fps={KTH_FPS} width={1920} height={1080} />
    <Composition id="KTH-Dossier" component={() => <Film><Dossier /></Film>} durationInFrames={110} fps={KTH_FPS} width={1920} height={1080} />
    <Composition id="KTH-Newspaper" component={() => <Film><Newspaper /></Film>} durationInFrames={90} fps={KTH_FPS} width={1920} height={1080} />
    <Composition id="KTH-FileTitle" component={() => <Film><FileTitle /></Film>} durationInFrames={75} fps={KTH_FPS} width={1920} height={1080} />
    <Composition id="KTH-Ep01" component={Ep01} durationInFrames={EP01_FRAMES} fps={KTH_FPS} width={1920} height={1080} defaultProps={{narration: true}} />
    {Object.entries(THUMBS).map(([id, p]) => (
      <Composition key={id} id={id} component={Thumb} defaultProps={p} durationInFrames={1} fps={KTH_FPS} width={1280} height={720} />
    ))}
    {Object.entries(THUMBS_V2).map(([id, p]) => (
      <Composition key={id} id={id} component={ThumbV2} defaultProps={p} durationInFrames={1} fps={KTH_FPS} width={1280} height={720} />
    ))}
  </Folder>
);
