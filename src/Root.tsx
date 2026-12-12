import React from 'react';
import {Composition, Folder} from 'remotion';
import {RelationshipRulesVideo} from './scenes/RelationshipRulesVideo';
import {MainVideo} from './scenes/MainVideo';
import {CharacterSheet, WardrobeSheet} from './scenes/CharacterSheet';
import {PropGallery} from './scenes/PropGallery';
import {EnvironmentGallery} from './scenes/EnvironmentGallery';
import {metaphorReelScript, metaphorReel2Script, narrativeReelScript} from './data/metaphorReel';
import {demoScript} from './data/demoScript';
import {DURATION_IN_FRAMES, FPS, scriptData} from './data/scriptData';
import {VIDEOS} from './data/videos';
import {HauteSaintCompositions} from './channels/hautesaint/HauteSaintCompositions';
import {UnDiaMasCompositions} from './channels/undiamas/UnDiaMasCompositions';
import {KothonCompositions} from './channels/kothon/KothonCompositions';
import {HostOptions} from './host/HostOptions';
import {HostFrames, KitDemo} from './host/KitDemo';
import {SetOptions} from './host/SetOptions';
import {godClosesDoorT} from './data/videos/godClosesDoorTemplate';
import {Thumbnail} from './scenes/Thumbnail';
import {PrayerVideo, PRAYER_FPS, buildPrayerTimeline} from './prayer/PrayerVideo';
import {PrayerThumb} from './prayer/PrayerThumb';
import {PrayerThumbBright} from './prayer/PrayerThumbBright';
import {PrayerThumbClassic} from './prayer/PrayerThumbClassic';
import {FrameInk, FrameGlow, FramePaper, ThumbInk, ThumbGlow} from './film/StyleStills';
import {FilmThumb, FilmThumbVertical} from './film/FilmThumb';
import {PaperMax} from './film/PaperMax';
import {HybridTest} from './film/HybridTest';
import {PoseSheet} from './film/PoseSheet';
import {FaceSheet} from './showcase/FaceSheet';
import {ToonTest} from './showcase/ToonTest';
import {CastSheet} from './showcase/CastSheet';
import {MotionTest} from './showcase/MotionTest';
import {World3DTest} from './world3d/World3DTest';
import {CameraReel3D, REEL3D_SECONDS} from './world3d/CameraReel3D';
import {ParkTest} from './world3d/ParkTest';
import {ActingTest} from './world3d/ActingTest';
import {ShotsTest, SHOTS_TEST_SECONDS} from './world3d/ShotsTest';
import {SetPreview} from './world3d/SetPreview';
import {SetsReel, SETS_REEL_SECONDS} from './world3d/SetsReel';
import {VIDEO_3D} from './world3d/videos3d';
import {Showcase, SHOWCASE_FPS, SHOWCASE_SECONDS} from './showcase/Showcase';
import {LumiStillA, LumiStillB} from './lumi/LumiStill';
import {LumiVideo, LUMI_FPS, lumiTimeline} from './lumi/LumiVideo';
import {lumi01Long, lumi01Short} from './data/lumi/lumi01';
import {PrayerShort, SHORT_FPS, shortTimeline} from './prayer/PrayerShort';
import {PRAYER_SHORTS} from './data/prayerShorts';
import {WomenThumbTriptych, WomenThumbGrid, WomenThumbHero} from './longform/WomenThumb';
import {WomenVideo, WV_FPS, womenDurationFrames} from './longform/WomenVideo';
import {ArcaThumbProcesion, ArcaThumbBrillo, ArcaThumbCueva} from './longform/ArcaThumb';
import {MagThumbDespues, MagThumbMito, MagThumbNombre} from './longform/MagdalenaThumb';
import {APO_FRAMES, ApostolesVideo} from './longform/apostoles/ApostolesVideo';
import {ApoThumbWall, ApoThumbFuego, ApoThumbAbajo, ApoThumbWall2, ApoThumbFuego2, ApoThumbAbajo2, ApoThumbMesa, ApoThumbMesaSerif, ApoThumbSoloUno} from './longform/ApostolesThumb';
import {MagdalenaVideo, MV_FPS, magDurationFrames} from './longform/MagdalenaVideo';
import {BrandLogo, BrandBannerYT, BrandCoverFB} from './brand/Brand';
import {Culpa, CULPA_DURATION, CulpaVertical, CULPA_VERTICAL_DURATION} from './film/Culpa';
import {Soledad, SOLEDAD_DURATION, SOLEDAD_FPS, SoledadVertical, SOLEDAD_VERTICAL_DURATION} from './film/Soledad';
import {PRAYERS} from './data/prayers';
import {buildChosenMan} from './data/videos/chosenMan';
// Composiciones del otro canal (src/race/, fuera del repo): se cargan solo si la carpeta existe.
// require.context sobre src/ (siempre existe) devuelve un contexto vacío cuando falta src/race/.
type RaceModule = {RaceCompositions: React.FC};
const raceCtx = (require as unknown as {context: (dir: string, sub: boolean, re: RegExp) => {keys: () => string[]; (k: string): RaceModule}}).context('./', true, /^\.\/race\/RaceCompositions\.tsx$/);
const RaceCompositions: React.FC | null = raceCtx.keys().length ? raceCtx(raceCtx.keys()[0]).RaceCompositions : null;

const retentionPreview = buildChosenMan({layout: 'center', hook: {}, rehook: 'La que más importa'});
import {PREVIEWS, makePreviewScript} from './data/previewScripts';
import {VIDEO} from './utils/theme';

/** Miniaturas de videos 3D: el renderizador va en el componente (las props se serializan y no llevan funciones). */
const THUMB_3D = new Map(
  VIDEOS.filter((v) => v.world3d).map((v) => [v.id, ((p: React.ComponentProps<typeof Thumbnail>) => <Thumbnail {...p} video={VIDEO_3D[v.id]} />) as React.FC<React.ComponentProps<typeof Thumbnail>>]),
);

export const RemotionRoot: React.FC = () => (
  <>
    {/* Videos del canal: src/data/videos/index.ts (npm run new-video añade más). */}
    {/* Oraciones cortas verticales (Shorts / Reels / TikTok): src/data/prayerShorts/. */}
    <Folder name="Oraciones-cortas">
      {PRAYER_SHORTS.map((p) => (
        <Composition key={p.id} id={p.id} component={PrayerShort} durationInFrames={Math.ceil(shortTimeline(p).duration * SHORT_FPS)} fps={SHORT_FPS} width={1080} height={1920} defaultProps={{def: p}} />
      ))}
    </Folder>
    {/* Vídeo largo de prueba: "Cada Mujer que Dios Usó en la Biblia" — miniaturas (study/longform/REPORT.md) */}
    <Folder name="Largo-Magdalena">
      <Composition id="Magdalena-Video" component={MagdalenaVideo} durationInFrames={magDurationFrames()} fps={MV_FPS} width={1920} height={1080} />
      <Composition id="Apostoles-Thumb-A-Muro" component={ApoThumbWall} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="Apostoles-Thumb-B-Fuego" component={ApoThumbFuego} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="Apostoles-Thumb-C-Abajo" component={ApoThumbAbajo} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="Apostoles-Thumb-A-Muro2" component={ApoThumbWall2} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="Apostoles-Thumb-B-Fuego2" component={ApoThumbFuego2} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="Apostoles-Thumb-C-Abajo2" component={ApoThumbAbajo2} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="Apostoles-Thumb-A3-Mesa" component={ApoThumbMesa} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="Apostoles-Thumb-A3-Mesa-Serif" component={ApoThumbMesaSerif} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="Apostoles-Thumb-D-SoloUno" component={ApoThumbSoloUno} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="LUM-Apostoles" component={ApostolesVideo} durationInFrames={APO_FRAMES} fps={30} width={1920} height={1080} defaultProps={{narration: true}} />
      <Composition id="Magdalena-Thumb-Despues" component={MagThumbDespues} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="Magdalena-Thumb-Mito" component={MagThumbMito} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="Magdalena-Thumb-Nombre" component={MagThumbNombre} durationInFrames={1} fps={30} width={1280} height={720} />
    </Folder>
    <Folder name="Largo-Arca">
      <Composition id="Arca-Thumb-Procesion" component={ArcaThumbProcesion} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="Arca-Thumb-Brillo" component={ArcaThumbBrillo} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="Arca-Thumb-Cueva" component={ArcaThumbCueva} durationInFrames={1} fps={30} width={1280} height={720} />
    </Folder>
    <Folder name="Largo-Mujeres">
      <Composition id="Mujeres-Video" component={WomenVideo} durationInFrames={womenDurationFrames()} fps={WV_FPS} width={1920} height={1080} />
      <Composition id="Mujeres-Thumb-Triptico" component={WomenThumbTriptych} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="Mujeres-Thumb-Identidad" component={WomenThumbTriptych} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{ids: ['agar', 'ana', 'ester'], labels: ['Esclava', 'Estéril', 'Huérfana']}} />
      <Composition id="Mujeres-Thumb-Rejilla" component={WomenThumbGrid} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="Mujeres-Thumb-Heroina" component={WomenThumbHero} durationInFrames={1} fps={30} width={1280} height={720} />
    </Folder>
    <Folder name="Lumi">
      <Composition id="Lumi-Still-A" component={LumiStillA} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="Lumi-Still-B" component={LumiStillB} durationInFrames={1} fps={30} width={1080} height={1920} />
      {[lumi01Long, lumi01Short].map((d) => (
        <Composition key={d.id} id={d.id} component={LumiVideo} durationInFrames={Math.ceil(lumiTimeline(d).total * LUMI_FPS)} fps={LUMI_FPS} width={1080} height={1920} defaultProps={{def: d}} />
      ))}
    </Folder>
    <Folder name="Videos">
      {VIDEOS.map((v) => (
        <Composition key={v.id} id={v.id} component={(v.world3d && VIDEO_3D[v.id]) || RelationshipRulesVideo} durationInFrames={v.durationInFrames} fps={v.script.fps} width={VIDEO.width} height={VIDEO.height} defaultProps={{script: v.script}} />
      ))}
    </Folder>
    {/* Presentador de Lumbre (formato «One second»): opciones para elegir. */}
    <Folder name="Host">
      <Composition id="Lumbre-HostOptions" component={HostOptions} durationInFrames={480} fps={60} width={1080} height={1920} />
      <Composition id="Lumbre-HostFrames" component={HostFrames} durationInFrames={1} fps={60} width={1080} height={1920} defaultProps={{which: 'plate' as const}} />
      <Composition id="Lumbre-SetOptions" component={SetOptions} durationInFrames={810} fps={60} width={1080} height={1920} />
      <Composition id="Lumbre-KitDemo" component={KitDemo} durationInFrames={1800} fps={60} width={1080} height={1920} />
    </Folder>
    {/* Vista previa de los videos 3D con la capa 'cinema' (comparar antes de usarla en un video). */}
    <Folder name="Cinema-Preview">
      {VIDEOS.filter((v) => v.world3d && v.script.overlay !== 'cinema').map((v) => (
        <Composition key={v.id} id={`${v.id}-Cinema`} component={VIDEO_3D[v.id]} durationInFrames={v.durationInFrames} fps={v.script.fps} width={VIDEO.width} height={VIDEO.height} defaultProps={{script: {...v.script, overlay: 'cinema' as const}}} />
      ))}
    </Folder>
    {/* Oraciones largas 16:9 (YouTube / Facebook): src/data/prayers/. */}
    <Folder name="Oraciones">
      {PRAYERS.map((p) => (
        <Composition key={p.id} id={p.id} component={PrayerVideo} durationInFrames={Math.ceil(buildPrayerTimeline(p).duration * PRAYER_FPS)} fps={PRAYER_FPS} width={1920} height={1080} defaultProps={{def: p}} />
      ))}
      <Composition id="Film-Thumb" component={FilmThumb} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{src: 'film/soledad-glow.webp', word: 'SOLEDAD', style: 'glow' as const, place: 'top' as const, focus: '50% 50%'}} />
      <Composition id="Film-Thumb-Vertical" component={FilmThumbVertical} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{src: 'film/soledad-vertical-src.webp', word: 'SOLEDAD', top: 290, focus: '50% 50%'}} />
      <Composition id="Film-Style-Paper" component={FramePaper} durationInFrames={1} fps={30} width={1920} height={1080} />
      <Composition id="Film-Soledad" component={Soledad} durationInFrames={SOLEDAD_DURATION} fps={SOLEDAD_FPS} width={1920} height={1080} />
      <Composition id="Film-Culpa" component={Culpa} durationInFrames={CULPA_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="Film-Culpa-Vertical" component={CulpaVertical} durationInFrames={CULPA_VERTICAL_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Film-Soledad-Vertical" component={SoledadVertical} durationInFrames={SOLEDAD_VERTICAL_DURATION} fps={SOLEDAD_FPS} width={1080} height={1920} />
      <Composition id="Brand-Logo" component={BrandLogo} durationInFrames={1} fps={30} width={800} height={800} defaultProps={{variant: 'night' as const}} />
      <Composition id="Brand-Banner-YT" component={BrandBannerYT} durationInFrames={1} fps={30} width={2560} height={1440} defaultProps={{guides: false}} />
      <Composition id="Brand-Cover-FB" component={BrandCoverFB} durationInFrames={1} fps={30} width={1640} height={856} defaultProps={{guides: false}} />
      <Composition id="Film-Pose-Sheet" component={PoseSheet} durationInFrames={120} fps={30} width={1920} height={1080} />
      <Composition id="Showcase-2D" component={Showcase} durationInFrames={SHOWCASE_FPS * SHOWCASE_SECONDS} fps={SHOWCASE_FPS} width={1080} height={1920} />
      <Composition id="Toon-Test" component={ToonTest} durationInFrames={60} fps={60} width={1080} height={1920} defaultProps={{variant: 'D' as 'A' | 'D'}} />
      <Composition id="Cast-Sheet" component={CastSheet} durationInFrames={60} fps={60} width={1080} height={1920} defaultProps={{sheet: 'cast' as 'cast' | 'poses' | 'threeQuarter', mood: 'sunset' as const}} />
      <Composition id="Toon-Motion-Test" component={MotionTest} durationInFrames={360} fps={60} width={1080} height={1920} />
      <Composition id="World3D-Test" component={World3DTest} durationInFrames={240} fps={60} width={1080} height={1920} />
      <Composition id="World3D-CameraReel" component={CameraReel3D} durationInFrames={Math.round(REEL3D_SECONDS * 60)} fps={60} width={1080} height={1920} />
      <Composition id="World3D-Park-Test" component={ParkTest} durationInFrames={300} fps={60} width={1080} height={1920} />
      <Composition id="World3D-Acting-Test" component={ActingTest} durationInFrames={840} fps={60} width={1080} height={1920} />
      <Composition id="World3D-Shots-Test" component={ShotsTest} durationInFrames={Math.round(SHOTS_TEST_SECONDS * 60)} fps={60} width={1080} height={1920} />
      <Composition id="World3D-Sets-Reel" component={SetsReel} durationInFrames={Math.round(SETS_REEL_SECONDS * 60)} fps={60} width={1080} height={1920} />
      <Composition id="World3D-Set-Preview" component={SetPreview} durationInFrames={300} fps={60} width={1080} height={1920} defaultProps={{set: 'bedroom' as import('./world3d/sets').SetName, variant: 'night' as string | undefined}} />
      <Composition id="Face-Sheet" component={FaceSheet} durationInFrames={60} fps={60} width={1080} height={1920} />
      <Composition id="Face-Sheet-Robe" component={FaceSheet} durationInFrames={60} fps={60} width={1080} height={1920} defaultProps={{robe: true, headScale: 1.2}} />
      <Composition id="Film-Hybrid-Test" component={HybridTest} durationInFrames={210} fps={30} width={1920} height={1080} defaultProps={{plate: 'film/plate-bedroom.webp', tx: 0, ty: 0, s: 1, eyesX: 1560, eyesY: 395, stripX: 1110, stripY: 170}} />
      <Composition id="Film-Hybrid-Flat" component={HybridTest} durationInFrames={210} fps={30} width={1920} height={1080} defaultProps={{plate: 'film/plate-bedroom-flat.webp', tx: 3, ty: 253, s: 0.68, eyesX: 1528, eyesY: 470, stripX: 1040, stripY: 300}} />
      <Composition id="Film-Paper-Max" component={PaperMax} durationInFrames={1} fps={30} width={1920} height={1080} />
      <Composition id="Film-Style-Ink" component={FrameInk} durationInFrames={1} fps={30} width={1920} height={1080} />
      <Composition id="Film-Style-Glow" component={FrameGlow} durationInFrames={1} fps={30} width={1920} height={1080} />
      <Composition id="Film-Thumb-Ink" component={ThumbInk} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="Film-Thumb-Glow" component={ThumbGlow} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="PrayerThumbClassic" component={PrayerThumbClassic} durationInFrames={1} fps={PRAYER_FPS} width={1280} height={720} defaultProps={{day: 'HOY', theme: 'Duerme en paz', time: 'night' as const}} />
      <Composition id="PrayerThumbBright" component={PrayerThumbBright} durationInFrames={1} fps={PRAYER_FPS} width={1280} height={720} defaultProps={{style: 'gold' as const, kicker: 'ORACIÓN DE LA NOCHE', big: 'Dormir\nen paz'}} />
      {PRAYERS.map((p) => (
        <Composition key={`thumb-${p.id}`} id={`Thumb-${p.id}`} component={PrayerThumbBright} durationInFrames={1} fps={PRAYER_FPS} width={1280} height={720} defaultProps={{style: p.thumb?.style ?? 'gold', kicker: p.thumb?.kicker ?? 'ORACIÓN', big: p.thumb?.big ?? p.title}} />
      ))}
      {/* Miniatura oscura anterior (0.7 % de clics en YouTube): solo como referencia. */}
      {PRAYERS.map((p) => (
        <Composition key={`thumbdark-${p.id}`} id={`ThumbDark-${p.id}`} component={PrayerThumb} durationInFrames={1} fps={PRAYER_FPS} width={1280} height={720} defaultProps={{def: p}} />
      ))}
    </Folder>
    <Folder name="Miniaturas">
      {VIDEOS.map((v) => (
        <Composition key={v.id} id={`Thumb-${v.id}`} component={v.world3d ? THUMB_3D.get(v.id)! : Thumbnail} durationInFrames={v.durationInFrames} fps={v.script.fps} width={VIDEO.width} height={VIDEO.height} defaultProps={{script: v.script, at: v.thumbnailAt, title: v.thumbnailTitle}} />
      ))}
    </Folder>
    <Folder name="Revision">
      {/* Video 2 rehecho con la plantilla 'listicle' (prueba de Fase 4). */}
      <Composition id={godClosesDoorT.id} component={RelationshipRulesVideo} durationInFrames={godClosesDoorT.durationInFrames} fps={60} width={VIDEO.width} height={VIDEO.height} defaultProps={{script: godClosesDoorT.script}} />
      {/* Igual que la principal, con las zonas de interfaz de TikTok/Reels/Shorts superpuestas. */}
      <Composition
        id="RelationshipRulesVideo-SafeZones"
        component={RelationshipRulesVideo}
        durationInFrames={DURATION_IN_FRAMES}
        fps={FPS}
        width={VIDEO.width}
        height={VIDEO.height}
        defaultProps={{script: scriptData, layers: 'video' as const, debugSafeZones: true}}
      />
      {/* Video 3 con TODO lo de retención de los videos nuevos: layout 'center', gancho del frame 0, re-gancho. */}
      <Composition id="Retention-Preview" component={RelationshipRulesVideo} durationInFrames={retentionPreview.durationInFrames} fps={60} width={VIDEO.width} height={VIDEO.height} defaultProps={{script: retentionPreview.script}} />
      <Composition id="Layout-Center" component={RelationshipRulesVideo} durationInFrames={retentionPreview.durationInFrames} fps={60} width={VIDEO.width} height={VIDEO.height} defaultProps={{script: retentionPreview.script, layers: 'video' as const, debugSafeZones: true}} />
      {/* Hojas de personaje: diseño y biblioteca de poses (con mundo y sin él). */}
      <Composition id="CharacterSheet-World" component={CharacterSheet} durationInFrames={120} fps={60} width={VIDEO.width} height={VIDEO.height} defaultProps={{environment: {mood: 'sunset' as const}}} />
      <Composition id="CharacterSheet-Night" component={CharacterSheet} durationInFrames={120} fps={60} width={VIDEO.width} height={VIDEO.height} defaultProps={{environment: {mood: 'night' as const}, poses: ['kneelPray', 'grieve', 'despair', 'bless', 'shrug', 'beckon', 'think', 'lookUp', 'bow'] as const}} />
      <Composition id="CharacterSheet-Modern" component={CharacterSheet} durationInFrames={120} fps={60} width={VIDEO.width} height={VIDEO.height} defaultProps={{environment: null, cast: 'modern' as const, poses: ['idle', 'pray', 'praise', 'point', 'offer', 'hug', 'grieve', 'bless', 'think'] as const}} />
      <Composition id="CharacterSheet-ModernWorld" component={CharacterSheet} durationInFrames={120} fps={60} width={VIDEO.width} height={VIDEO.height} defaultProps={{environment: {mood: 'sunset' as const}, cast: 'modern' as const, poses: ['idle', 'reach', 'shrug', 'beckon', 'carry', 'despair'] as const}} />
      <Composition id="CharacterSheet-ModernProfile" component={CharacterSheet} durationInFrames={120} fps={60} width={VIDEO.width} height={VIDEO.height} defaultProps={{environment: null, cast: 'modern' as const, view: 'profile' as const, walk: true, poses: ['idle', 'idle', 'idle', 'idle', 'idle', 'idle'] as const}} />
      <Composition id="WardrobeSheet" component={WardrobeSheet} durationInFrames={120} fps={60} width={VIDEO.width} height={VIDEO.height} defaultProps={{}} />
      <Composition id="WardrobeSheet-Profile" component={WardrobeSheet} durationInFrames={120} fps={60} width={VIDEO.width} height={VIDEO.height} defaultProps={{view: 'profile' as const}} />
      {/* Catálogo animado de metáforas (sin audio de locución). */}
      <Composition id="MetaphorReel" component={RelationshipRulesVideo} durationInFrames={metaphorReelScript.durationInSeconds * 60} fps={60} width={VIDEO.width} height={VIDEO.height} defaultProps={{script: metaphorReelScript, layers: 'video' as const}} />
      <Composition id="MetaphorReel2" component={RelationshipRulesVideo} durationInFrames={metaphorReel2Script.durationInSeconds * 60} fps={60} width={VIDEO.width} height={VIDEO.height} defaultProps={{script: metaphorReel2Script, layers: 'video' as const}} />
      <Composition id="NarrativeReel" component={RelationshipRulesVideo} durationInFrames={narrativeReelScript.durationInSeconds * 60} fps={60} width={VIDEO.width} height={VIDEO.height} defaultProps={{script: narrativeReelScript, layers: 'video' as const}} />
      <Composition id="EnvironmentGallery" component={EnvironmentGallery} durationInFrames={120} fps={60} width={VIDEO.width} height={VIDEO.height} defaultProps={{}} />
      <Composition id="PropGallery" component={PropGallery} durationInFrames={240} fps={60} width={VIDEO.width} height={VIDEO.height} defaultProps={{}} />
      <Composition id="CharacterSheet-Plain" component={CharacterSheet} durationInFrames={120} fps={60} width={VIDEO.width} height={VIDEO.height} defaultProps={{environment: null}} />
    </Folder>
    {/* Otro canal (carreras VS / UDM): solo en el PC local; src/race/ no se versiona. */}
    {RaceCompositions ? <RaceCompositions /> : null}
    {/* Canal HauteSaint (inglés): src/channels/hautesaint/ */}
    <HauteSaintCompositions />
    {/* Canal Un Día Más (español, creación de videos con Claude): src/channels/undiamas/ */}
    <UnDiaMasCompositions />
    {/* Kothon Files (English long-form, 16:9): src/channels/kothon/ */}
    <KothonCompositions />
    <Folder name="Demo">
      <Composition
        id="MainVideo"
        component={MainVideo}
        durationInFrames={Math.round(demoScript.durationInSeconds * demoScript.fps)}
        fps={demoScript.fps}
        width={VIDEO.width}
        height={VIDEO.height}
        defaultProps={{script: demoScript}}
      />
    </Folder>
    <Folder name="Metaforas">
      {PREVIEWS.map((p) => {
        const script = makePreviewScript(p.type, p.props);
        return (
          <Composition
            key={p.id}
            id={p.id}
            component={MainVideo}
            durationInFrames={script.durationInSeconds * script.fps}
            fps={script.fps}
            width={VIDEO.width}
            height={VIDEO.height}
            defaultProps={{script}}
          />
        );
      })}
    </Folder>
  </>
);
