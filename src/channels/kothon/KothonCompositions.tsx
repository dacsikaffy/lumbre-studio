/**
 * Kothon Files (long-form, 16:9, 30 fps): compositions live under the "Kothon" folder in Remotion Studio, ids prefixed `KTH-`.
 * Rules: src/channels/kothon/CLAUDE.md.
 */
import React from 'react';
import {Composition, Folder, Sequence} from 'remotion';
import {DepthShot, FilmLayer, ImageShot} from './look';
import {Dossier, FileTitle, Newspaper} from './graphics';
import {Ep01} from './ep01/Ep01';
import {TOTAL_FRAMES as EP01_FRAMES} from './ep01/timeline';
import {Ep02} from './ep02/Ep02';
import {TOTAL_FRAMES as EP02_FRAMES} from './ep02/timeline';
import {Ep03} from './ep03/Ep03';
import {TOTAL_FRAMES as EP03_FRAMES} from './ep03/timeline';
import {Ep04WallPreview, WALL_PREVIEW_SEC} from './ep04/WallPreview';
import {EP04_FRAMES, Ep04} from './ep04/Ep04';
import {SH01_SEC, Short01} from './shorts/Short01';
import {THUMBS, THUMBS_GRID, THUMBS_LINEUP, THUMBS_V2, THUMBS_V3, Thumb, ThumbGrid, ThumbLineup, ThumbV2, ThumbV3} from './thumbs';
import {BRAND} from './brand';
import {COMIC_TEST_FRAMES, ComicTest} from './comic/ComicTest';
import {COMIC_SHOWCASE_FRAMES, ComicShowcase} from './comic/ComicShowcase';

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

/** 2.5D test (Dec 2026): the same shot flat (as in FILE 001), then as depth layers. */
const DEPTH_B506 = [
  {src: 'kothon/ep01/layers/b5-06/L0.jpg', p: 0},
  {src: 'kothon/ep01/layers/b5-06/L1.png', p: 0.3},
  {src: 'kothon/ep01/layers/b5-06/L2.png', p: 1},
];
const Tag: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', left: 40, top: 34, padding: '6px 16px 2px', background: 'rgba(4,5,10,0.7)', color: '#f3e7c9', fontFamily: 'Anton', fontSize: 40, letterSpacing: 2}}>{text}</div>
);
const DepthTest: React.FC = () => (
  <FilmLayer>
    <Sequence durationInFrames={150}>
      <ImageShot src="kothon/ep01/b5-06.jpg" from={1.05} to={1.11} focus={[0.5, 0.4]} />
      <Tag text="NOW · FLAT PUSH-IN" />
    </Sequence>
    <Sequence from={150} durationInFrames={150}>
      <DepthShot layers={DEPTH_B506} from={1.05} to={1.11} focus={[0.5, 0.4]} amp={40} dolly={0.07} />
      <Tag text="NEW · DEPTH LAYERS" />
    </Sequence>
  </FilmLayer>
);

const Film: React.FC<{children: React.ReactNode}> = ({children}) => <FilmLayer>{children}</FilmLayer>;

export const KothonCompositions: React.FC = () => (
  <Folder name="Kothon">
    <Composition id="KTH-LookDemo" component={LookDemo} durationInFrames={150} fps={KTH_FPS} width={1920} height={1080} />
    <Composition id="KTH-ComicTest" component={ComicTest} durationInFrames={COMIC_TEST_FRAMES} fps={KTH_FPS} width={1920} height={1080} />
    <Composition id="KTH-Ep04-WallPreview" component={Ep04WallPreview} durationInFrames={Math.ceil(WALL_PREVIEW_SEC * KTH_FPS)} fps={KTH_FPS} width={1920} height={1080} />
    <Composition id="KTH-ComicShowcase" component={ComicShowcase} durationInFrames={COMIC_SHOWCASE_FRAMES} fps={KTH_FPS} width={1920} height={1080} />
    <Composition id="KTH-Dossier" component={() => <Film><Dossier /></Film>} durationInFrames={110} fps={KTH_FPS} width={1920} height={1080} />
    <Composition id="KTH-Newspaper" component={() => <Film><Newspaper /></Film>} durationInFrames={90} fps={KTH_FPS} width={1920} height={1080} />
    <Composition id="KTH-FileTitle" component={() => <Film><FileTitle /></Film>} durationInFrames={75} fps={KTH_FPS} width={1920} height={1080} />
    <Composition id="KTH-DepthTest" component={DepthTest} durationInFrames={300} fps={KTH_FPS} width={1920} height={1080} />
    <Composition id="KTH-Ep01" component={Ep01} durationInFrames={EP01_FRAMES} fps={KTH_FPS} width={1920} height={1080} defaultProps={{narration: true}} />
    <Composition id="KTH-Ep02" component={Ep02} durationInFrames={EP02_FRAMES} fps={KTH_FPS} width={1920} height={1080} defaultProps={{narration: true}} />
    <Composition id="KTH-Ep03" component={Ep03} durationInFrames={EP03_FRAMES} fps={KTH_FPS} width={1920} height={1080} defaultProps={{narration: true}} />
    <Composition id="KTH-Ep04" component={Ep04} durationInFrames={EP04_FRAMES} fps={KTH_FPS} width={1920} height={1080} defaultProps={{narration: true}} />
    {/* Shorts: the vertical comic scroll (shorts/) */}
    <Composition id="KTH-Short01" component={Short01} durationInFrames={Math.ceil(SH01_SEC * KTH_FPS)} fps={KTH_FPS} width={1080} height={1920} defaultProps={{narration: false}} />
    {Object.entries(THUMBS).map(([id, p]) => (
      <Composition key={id} id={id} component={Thumb} defaultProps={p} durationInFrames={1} fps={KTH_FPS} width={1280} height={720} />
    ))}
    {Object.entries(THUMBS_V2).map(([id, p]) => (
      <Composition key={id} id={id} component={ThumbV2} defaultProps={p} durationInFrames={1} fps={KTH_FPS} width={1280} height={720} />
    ))}
    {Object.entries(THUMBS_V3).map(([id, p]) => (
      <Composition key={id} id={id} component={ThumbV3} defaultProps={p} durationInFrames={1} fps={KTH_FPS} width={1280} height={720} />
    ))}
    {Object.entries(THUMBS_GRID).map(([id, p]) => (
      <Composition key={id} id={id} component={ThumbGrid} defaultProps={p} durationInFrames={1} fps={KTH_FPS} width={1280} height={720} />
    ))}
    {Object.entries(THUMBS_LINEUP).map(([id, p]) => (
      <Composition key={id} id={id} component={ThumbLineup} defaultProps={p} durationInFrames={1} fps={KTH_FPS} width={1280} height={720} />
    ))}
    {BRAND.map((b) => (
      <Composition key={b.id} id={b.id} component={b.component} defaultProps={b.props ?? {}} durationInFrames={1} fps={KTH_FPS} width={b.w} height={b.h} />
    ))}
  </Folder>
);
