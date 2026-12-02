/**
 * HauteSaint recurring cast (pass 2): The Observer, The Insider, The Patron, The Gatekeeper,
 * The Seated Power Figure. Each archetype = build + default pose + draw + floor-shadow silhouette,
 * so a scene can re-pose any of them per frame.
 */
import React from 'react';
import {HS} from '../style';
import {add, lerpV, mul, norm, poly, sub, v, xf, type V} from './geom';

const tr = (pts: V[], d = v(-6, 6)) => pts.map((p) => add(p, d));
import {easeInOut} from './motion';
import {BUILDS, solve, type Build, type Pose, type Rig} from './rig';
import {
  CollarBack,
  Cut,
  Drop,
  Hand,
  Head,
  LegPart,
  Sleeve,
  Torso,
  armGeom,
  foreAngle,
  headOutline,
  headXf,
  legGeom,
  pelvisGeom,
  shoeGeom,
  standingShadow,
  torsoGeom,
  wristOf,
  type HeadCfg,
  type ShadowGroup,
  type TorsoOpts,
  type TorsoStyle,
} from './parts';

/** Animated prop state a scene can key alongside the pose (all optional, 0 = rest). */
export interface PropState {
  /** Hat lifted off the crown (px) and tipped forward (deg). */
  hatLift?: number;
  hatTip?: number;
  /** 0 → 1: profile turns to look back over the shoulder. */
  turn?: number;
  /** Cup tilted toward the lips (deg). */
  cupTilt?: number;
  /** 0 → 1: the right-hand leaf of the paper turns over. */
  page?: number;
  /** 1 = The Patron without his cup and saucer (hands empty, at his sides). */
  emptyHands?: number;
  /** 0 → 1: The Seated Power Figure lowers his paper to his lap (to look at someone). */
  paperDrop?: number;
}

export interface Archetype {
  name: string;
  build: Build;
  pose: Pose;
  draw: (R: Rig, id: string, st?: PropState) => React.ReactNode;
  shadow: (R: Rig) => ShadowGroup[];
}

const HAT_SIL: Record<'fedora' | 'cap' | 'none', Array<[number, number]>> = {
  fedora: [[-64, -21], [-47, -30], [-42, -66], [-18, -76], [22, -75], [38, -66], [42, -33], [74, -28], [58, -21]],
  cap: [[-55, -12], [-54, -40], [-34, -58], [16, -62], [44, -48], [72, -30], [60, -23]],
  none: [[0, 0], [1, 0], [0, 1]],
};
const headSil = (R: Rig, cfg: HeadCfg, hat: keyof typeof HAT_SIL) => [headXf(R, headOutline(cfg)), headXf(R, HAT_SIL[hat])];

/** Legs (back one first, darker), pelvis block, then the torso garment. */
const Lower: React.FC<{R: Rig; id: string; w: readonly [number, number, number]; lit: string; shade: string; bare?: boolean; shoe: 'oxford' | 'stiletto'; shoeLit: string; pelvis?: string}> = ({R, id, w, lit, shade, bare, shoe, shoeLit, pelvis}) => {
  const order = R.front === 'R' ? (['L', 'R'] as const) : (['R', 'L'] as const);
  return (
    <>
      {order.map((k, i) => (
        <LegPart key={k} id={`${id}-leg${k}`} L={k === 'L' ? R.legL : R.legR} w={w} lit={lit} shade={shade} back={i === 0} bare={bare} shoe={shoe} shoeLit={shoeLit} F={R.B.foot} />
      ))}
      {pelvis ? <path d={poly(pelvisGeom(R))} fill={pelvis} /> : null}
    </>
  );
};

/* ───────────── 1. The Observer ───────────── */

const OBS_B: Build = {...BUILDS.man, head: 0.98, sh: [90, 72], waist: [56, 44]};
const OBS_HEAD: HeadCfg = {nose: 2, chin: 0, jawX: 3, jawY: 3, crown: 2};
const OBS_COAT: TorsoOpts = {kind: 'coat', hemH: 236, flare: [22, 14], vDepth: 138};
const OBS_STYLE: TorsoStyle = {lit: HS.blackLit, shade: HS.obsidian, under: 'shirtV', lapel: 'notch', lapelLit: HS.espresso, buttons: HS.obsidian, flaps: true, pocketSlit: 'far'};

export const OBSERVER: Archetype = {
  name: 'The Observer',
  build: OBS_B,
  pose: {lean: 3, hipTilt: 3, shTilt: -2, legL: {a: -4, b: 3, z: -8, foot: 7}, legR: {a: 6, b: -4, z: 14, fl: 0.84}, front: 'R', armL: {a: -3, b: 7}, armR: {a: -3, b: -20, k: 0.55}, head: -3},
  draw: (R, id, st = {}) => {
    const g = torsoGeom(R, OBS_COAT);
    const clip = `${id}-torso-clip`;
    const P = wristOf(R.armR, false);
    return (
      <g>
        <Lower R={R} id={id} w={R.B.legW} lit={HS.espresso} shade={HS.obsidian} shoe="oxford" shoeLit={HS.espresso} />
        <CollarBack R={R} lit={HS.blackLit} />
        <Head id={id} R={R} cfg={OBS_HEAD} wear={{kind: 'fedora', lit: HS.espressoLit}} anim={st} />
        <Torso id={`${id}-torso`} R={R} o={OBS_COAT} s={OBS_STYLE} g={g} />
        <Sleeve id={`${id}-armL`} A={R.armL} w={R.B.armW} lit={HS.blackLit} shade={HS.obsidian} cuff={HS.shirt} dropOn={clip} />
        <Hand id={`${id}-handL`} at={wristOf(R.armL)} theta={foreAngle(R.armL)} fill={HS.skin} />
        <Sleeve id={`${id}-armR`} A={R.armR} w={R.B.armW} lit={HS.blackLit} shade={HS.obsidian} dropOn={clip} />
        {/* hand into the pocket: the slit crosses the cuff */}
        <path d={poly([add(P, v(-32, 8)), add(P, v(28, -2)), add(P, v(28, -14)), add(P, v(-32, -4))])} fill={HS.obsidian} />
      </g>
    );
  },
  shadow: (R) => standingShadow(R, torsoGeom(R, OBS_COAT).body, headSil(R, OBS_HEAD, 'fedora'), {w: R.B.legW, shoe: 'oxford'}),
};

/* ───────────── 2. The Insider ───────────── */

const INS_B: Build = {...BUILDS.woman};
const INS_HEAD: HeadCfg = {nose: -2.5, chin: -2, jawX: -3, jawY: -3, crown: 0};
const INS_COAT: TorsoOpts = {kind: 'coat', hemH: 205, flare: [26, 16], vDepth: 104, double: true};
const INS_STYLE: TorsoStyle = {lit: HS.camel, shade: HS.espresso, under: 'turtleneck', lapel: 'wide', buttons: HS.espresso, belt: true, epaulette: true, flaps: true, clean: true};

const Handbag: React.FC<{id: string; hook: V; clip: string}> = ({id, hook, clip}) => {
  const top = add(hook, v(0, 46));
  const body = [add(top, v(-46, 0)), add(top, v(44, 0)), add(top, v(52, 78)), add(top, v(-54, 78))];
  const flap = [add(top, v(-47, -1)), add(top, v(45, -1)), add(top, v(38, 34)), add(top, v(-40, 34))];
  // a single strap looped over the wrist: two short straight legs down to the bag, nothing crossing the coat
  const handle = [add(top, v(-24, 1)), add(hook, v(-10, -9)), add(hook, v(10, -9)), add(top, v(24, 1)), add(top, v(16, 1)), add(hook, v(5, -1)), add(hook, v(-5, -1)), add(top, v(-16, 1))];
  return (
    <g>
      <Drop pts={body} clip={clip} />
      <path d={poly(handle)} fill={HS.espresso} />
      <Cut id={`${id}-bag`} pts={body} fill={HS.cognac} planes={[[add(top, v(-60, -4)), add(top, v(-20, -4)), add(top, v(-24, 84)), add(top, v(-60, 84))]]} />
      <Cut id={`${id}-flap`} pts={flap} fill={HS.espresso} planes={[[add(top, v(-60, 22)), add(top, v(60, 22)), add(top, v(60, 40)), add(top, v(-60, 40))]]} shade={HS.obsidian} />
      <path d={poly([add(top, v(-6, 28)), add(top, v(6, 28)), add(top, v(6, 38)), add(top, v(-6, 38))])} fill={HS.brass} />
    </g>
  );
};

export const INSIDER: Archetype = {
  name: 'The Insider',
  build: INS_B,
  pose: {lean: 1, hipTilt: -5, shTilt: 3, legL: {a: 2, b: -1, z: -6}, legR: {a: 6, b: -5, z: 12, fl: 0.86}, front: 'R', armL: {a: -7, b: 92, k: 0.74}, armR: {a: 4, b: 5}, head: -4},
  draw: (R, id, st = {}) => {
    const g = torsoGeom(R, INS_COAT);
    const clip = `${id}-torso-clip`;
    // strap rests on the wrist, just behind the glove
    const hook = lerpV(R.armL.mid, R.armL.end, 0.86);
    return (
      <g>
        <Lower R={R} id={id} w={R.B.legW} lit={HS.skin} shade={HS.obsidian} bare shoe="stiletto" shoeLit={HS.espresso} />
        <CollarBack R={R} lit={HS.camel} />
        <Head id={id} R={R} cfg={INS_HEAD} wear={{kind: 'scarf', lit: HS.espresso}} shades lips={HS.oxblood} anim={st} />
        <Torso id={`${id}-torso`} R={R} o={INS_COAT} s={INS_STYLE} g={g} />
        <Sleeve id={`${id}-armR`} A={R.armR} w={R.B.armW} lit={HS.camel} shade={HS.espresso} dropOn={clip} />
        <Hand id={`${id}-handR`} at={wristOf(R.armR, false)} theta={foreAngle(R.armR)} s={0.84} fill={HS.oxblood} />
        <Sleeve id={`${id}-armL`} A={R.armL} w={R.B.armW} lit={HS.camel} shade={HS.espresso} dropOn={clip} />
        <Handbag id={id} hook={hook} clip={clip} />
        <Hand id={`${id}-handL`} at={wristOf(R.armL, false)} theta={foreAngle(R.armL)} s={0.84} fill={HS.oxblood} />
      </g>
    );
  },
  shadow: (R) => standingShadow(R, torsoGeom(R, INS_COAT).body, [headXf(R, headOutline({...INS_HEAD, back: 8, crown: 6}))], {w: R.B.legW, bare: true, shoe: 'stiletto'}),
};

/* ───────────── 3. The Patron ───────────── */

const PAT_B: Build = {...BUILDS.man, head: 1.04, torso: 264, thigh: 236, sh: [92, 74], waist: [64, 52]};
const PAT_HEAD: HeadCfg = {nose: 4, chin: 2, jawX: 0, jawY: 6, crown: -2, back: 2};
const PAT_COAT: TorsoOpts = {kind: 'coat', hemH: 214, flare: [16, 12], vDepth: 120};
const PAT_STYLE: TorsoStyle = {lit: HS.espressoLit, shade: HS.obsidian, under: 'turtleneck', lapel: 'notch', buttons: HS.obsidian, flaps: true};

export const PATRON: Archetype = {
  name: 'The Patron',
  build: PAT_B,
  pose: {
    lean: 4,
    hipTilt: -2,
    shTilt: 2,
    legL: {a: -2, b: 2, z: 12, fl: 0.84},
    legR: {a: 6, b: -3, z: -8, foot: 6},
    front: 'L',
    // saucer palm held just past the coat front (forearm foreshortened toward us); the cup hand reaches across, so both sit on the paper
    armL: {a: 30, b: 70, k: 0.84},
    armR: {a: 4, b: 132, k: 0.4},
    head: 7,
  },
  draw: (R, id, st = {}) => {
    const g = torsoGeom(R, PAT_COAT);
    const clip = `${id}-torso-clip`;
    const W = wristOf(R.armR, false);
    const C = wristOf(R.armL, false);
    // saucer hand: flat palm under the saucer (forearm points forward, fingers continue forward)
    const palm = [add(W, v(-4, -6)), add(W, v(36, -8)), add(W, v(46, -3)), add(W, v(38, 6)), add(W, v(-2, 8))];
    const sc = add(W, v(16, -12));
    const saucer = [add(sc, v(-40, 0)), add(sc, v(-28, -5)), add(sc, v(28, -5)), add(sc, v(40, 0)), add(sc, v(26, 5)), add(sc, v(-26, 5))];
    // cup held by the handle, sitting just above the saucer
    const cc = add(C, v(-28, -4));
    const cup = [add(cc, v(-16, -22)), add(cc, v(16, -22)), add(cc, v(11, 2)), add(cc, v(-11, 2))];
    const handle = [add(cc, v(15, -17)), add(cc, v(27, -15)), add(cc, v(27, -4)), add(cc, v(13, -3)), add(cc, v(13, -8)), add(cc, v(21, -8)), add(cc, v(21, -12)), add(cc, v(14, -12))];
    const pinch = [add(C, v(-8, -10)), add(C, v(8, -14)), add(C, v(14, -4)), add(C, v(8, 8)), add(C, v(-6, 8))];
    return (
      <g>
        <Lower R={R} id={id} w={R.B.legW} lit={HS.espresso} shade={HS.obsidian} shoe="oxford" shoeLit={HS.espresso} />
        <CollarBack R={R} lit={HS.espressoLit} />
        <Head id={id} R={R} cfg={PAT_HEAD} wear={{kind: 'cap', lit: HS.espressoLit}} greyHair turtle anim={st} />
        <Torso id={`${id}-torso`} R={R} o={PAT_COAT} s={PAT_STYLE} g={g} />
        <Sleeve id={`${id}-armR`} A={R.armR} w={R.B.armW} lit={HS.espressoLit} shade={HS.obsidian} dropOn={clip} />
        <Sleeve id={`${id}-armL`} A={R.armL} w={R.B.armW} lit={HS.espressoLit} shade={HS.obsidian} dropOn={clip} />
        {st.emptyHands ? (
          <>
            <Hand id={`${id}-handR`} at={wristOf(R.armR, false)} theta={foreAngle(R.armR)} fill={HS.skin} />
            <Hand id={`${id}-handL`} at={wristOf(R.armL, false)} theta={foreAngle(R.armL)} fill={HS.skin} />
          </>
        ) : (
          <>
        <Cut id={`${id}-palm`} pts={palm} fill={HS.skin} planes={[[add(W, v(-10, 2)), add(W, v(50, 0)), add(W, v(50, 12)), add(W, v(-10, 12))]]} />
        <Drop pts={saucer} clip={clip} />
        <Cut id={`${id}-saucer`} pts={saucer} fill={HS.brass} planes={[[add(sc, v(-44, 1)), add(sc, v(44, 1)), add(sc, v(44, 8)), add(sc, v(-44, 8))]]} />
        <g transform={st.cupTilt ? `rotate(${-st.cupTilt} ${cc.x} ${cc.y})` : undefined}>
          <Cut id={`${id}-cup`} pts={cup} fill={HS.brass} planes={[[add(cc, v(-20, -26)), add(cc, v(-4, -26)), add(cc, v(-6, 6)), add(cc, v(-20, 6))]]} />
          <path d={poly(handle)} fill={HS.brass} />
        </g>
        <Cut id={`${id}-pinch`} pts={pinch} fill={HS.skin} planes={[[add(C, v(-12, 0)), add(C, v(16, -2)), add(C, v(16, 12)), add(C, v(-12, 12))]]} />
          </>
        )}
      </g>
    );
  },
  shadow: (R) => standingShadow(R, torsoGeom(R, PAT_COAT).body, headSil(R, PAT_HEAD, 'cap'), {w: R.B.legW, shoe: 'oxford'}),
};

/* ───────────── 4. The Gatekeeper ───────────── */

const GK_B: Build = {...BUILDS.man, upper: 156, head: 0.97, sh: [86, 68], waist: [50, 40], legW: [26, 20, 14]};
const GK_HEAD: HeadCfg = {nose: 1, chin: 3, jawX: 5, jawY: 0, crown: 1};
const GK_JACKET: TorsoOpts = {kind: 'jacket'};
const GK_STYLE: TorsoStyle = {lit: HS.blackLit, shade: HS.obsidian, under: 'shirtBow', lapel: 'peak', lapelLit: HS.espresso};

export const GATEKEEPER: Archetype = {
  name: 'The Gatekeeper',
  build: GK_B,
  pose: {lean: 0, hipTilt: 5, shTilt: -3, legL: {a: -2, b: 1, z: -6}, legR: {a: 8, b: -8, z: 12, fl: 0.84}, front: 'R', armL: {toT: [-GK_B.waist[0] + 4, 100], bend: -1, k: 0.96}, armR: {a: 38, b: 126, k: 0.9}, head: -2},
  draw: (R, id, st = {}) => {
    const g = torsoGeom(R, GK_JACKET);
    const clip = `${id}-torso-clip`;
    const W = wristOf(R.armR);
    const ty = W.y - 30;
    const cx = W.x + 22;
    const hand = [add(W, v(-10, 8)), add(W, v(-13, -6)), add(W, v(8, -12)), add(W, v(36, -16)), add(W, v(42, -10)), add(W, v(18, 6))];
    const fingers = [
      [add(W, v(14, -12)), add(W, v(16, -28)), add(W, v(22, -28)), add(W, v(24, -13))],
      [add(W, v(26, -14)), add(W, v(30, -29)), add(W, v(36, -29)), add(W, v(36, -15))],
    ];
    const tray = [v(cx - 98, ty), v(cx + 98, ty), v(cx + 92, ty + 7), v(cx - 92, ty + 7)];
    return (
      <g>
        <Lower R={R} id={id} w={R.B.legW} lit={HS.blackLit} shade={HS.obsidian} shoe="oxford" shoeLit={HS.espresso} pelvis={HS.blackLit} />
        <Head id={id} R={R} cfg={GK_HEAD} wear={{kind: 'slick'}} anim={st} />
        <Torso id={`${id}-torso`} R={R} o={GK_JACKET} s={GK_STYLE} g={g} />
        <Sleeve id={`${id}-armL`} A={R.armL} w={R.B.armW} lit={HS.blackLit} shade={HS.obsidian} cuff={HS.shirt} dropOn={clip} />
        <Hand id={`${id}-handL`} at={wristOf(R.armL)} theta={foreAngle(R.armL)} kind="fist" fill={HS.skin} />
        <Sleeve id={`${id}-armR`} A={R.armR} w={R.B.armW} lit={HS.blackLit} shade={HS.obsidian} cuff={HS.shirt} dropOn={clip} />
        <Cut id={`${id}-trayhand`} pts={hand} fill={HS.skin} planes={[[add(W, v(-20, 0)), add(W, v(50, -6)), add(W, v(50, 12)), add(W, v(-20, 12))]]} />
        {fingers.map((f, i) => (
          <path key={i} d={poly(f)} fill={HS.skin} />
        ))}
        <path d={poly(tray)} fill={HS.brass} />
        <path d={poly([v(cx - 95, ty + 4), v(cx + 95, ty + 4), v(cx + 92, ty + 7), v(cx - 92, ty + 7)])} fill={HS.obsidian} />
      </g>
    );
  },
  shadow: (R) => standingShadow(R, [...torsoGeom(R, GK_JACKET).body], headSil(R, GK_HEAD, 'none'), {w: R.B.legW, shoe: 'oxford'}).concat([{g: R.floor, polys: [pelvisGeom(R)]}]),
};

/* ───────────── 5. The Seated Power Figure ───────────── */

const SP_B: Build = {...BUILDS.man, head: 1.0, sh: [88, 70], waist: [58, 48]};
const SP_HEAD: HeadCfg = {nose: 2, chin: 1, jawX: 2, jawY: 2};
const SP_SWEATER: TorsoOpts = {kind: 'sweater'};
const SP_STYLE: TorsoStyle = {lit: HS.oxblood, shade: HS.obsidian, under: 'crew'};
const SEAT = 262;

/** Low-back mid-century lounge chair, three-quarter view (figure-local, floor y = 0). */
const chairParts = (dx = 48) => {
  const m = (pts: V[]) => pts.map((p) => add(p, v(dx, 0)));
  const legs = {
    farBack: {pts: m([v(-118, -204), v(-104, -204), v(-118, -16), v(-126, -16)]), g: -16},
    nearBack: {pts: m([v(-150, -208), v(-134, -208), v(-160, 8), v(-168, 8)]), g: 8},
    farFront: {pts: m([v(70, -212), v(84, -212), v(94, -14), v(86, -14)]), g: -14},
    nearFront: {pts: m([v(110, -212), v(126, -212), v(146, 10), v(138, 10)]), g: 10},
  };
  const back = m([v(-166, -240), v(-214, -486), v(-170, -500), v(-92, -252)]);
  const backShade = m([v(-166, -240), v(-214, -486), v(-196, -492), v(-140, -244)]);
  const seat = m([v(-172, -250), v(-60, -262), v(150, -256), v(164, -240), v(160, -214), v(-170, -208)]);
  const seatShade = m([v(-180, -230), v(176, -234), v(176, -200), v(-180, -200)]);
  const arm = m([v(-196, -352), v(-10, -338), v(6, -324), v(0, -244), v(-186, -240)]);
  const armShade = [m([v(-200, -262), v(80, -262), v(80, -230), v(-200, -230)]), m([v(-10, -340), v(30, -340), v(30, -230), v(-4, -230)])];
  return {legs, back, backShade, seat, seatShade, arm, armShade};
};

/** How far the paper travels when lowered (torso units). The arms' targets move by the same amount. */
export const PAPER_DROP = 150;

export const SEATED: Archetype = {
  name: 'The Seated Power Figure',
  build: SP_B,
  pose: {
    seat: SEAT,
    lean: -9,
    legR: {a: 88, b: -92, ku: 0.78, z: -10},
    legL: {a: 100, b: -66, ku: 0.84, z: 8, foot: 30},
    front: 'L',
    armL: {toT: [156, SP_B.torso - 152], bend: -1, k: 0.78},
    // far hand rests on the far half's outer edge
    armR: {toT: [104, SP_B.torso - 150], bend: -1, k: 0.86},
    head: 15,
  },
  draw: (R, id, st = {}) => {
    const g = torsoGeom(R, SP_SWEATER);
    const clip = `${id}-torso-clip`;
    const {T} = R;
    const t = R.B.torso;
    const c = chairParts();
    // Broadsheet held open toward his face, the fold (spine) the far edge. The spread is turned toward
    // him: its far half opens wide with the printed inside facing him (and obliquely us), the near half
    // is nearly edge-on and shows its outside back page. Columns converge on the spine.
    const p = st.page && st.page > 0 && st.page < 1 ? st.page : 0;
    const flex = Math.sin(Math.PI * p);
    // lowered paper: the whole spread drops toward the lap and closes a little
    const drop = st.paperDrop ?? 0;
    const TP = (x: number, h: number) => T(x - 10 * drop, h - PAPER_DROP * drop);
    const ST = TP(200 - 24 * drop, t - 86), SB = TP(196 - 24 * drop, t - 214);
    const NT = TP(158, t - 74), NB = TP(154, t - 228);
    const FT = TP(88 + 10 * flex + 30 * drop, t - 52), FB = TP(84 + 8 * flex + 30 * drop, t - 242);
    const quad = (A: V, B: V, C: V, D: V) => (u: number, w: number) => lerpV(lerpV(A, B, u), lerpV(D, C, u), w);
    const Qf = quad(FT, ST, SB, FB); // far half: u 0 = outer edge (by his face) → 1 = spine
    const Qn = quad(NT, ST, SB, NB);
    const barOn = (Q: (u: number, w: number) => V) => (u0: number, u1: number, w0: number, w1: number) => [Q(u0, w0), Q(u1, w0), Q(u1, w1), Q(u0, w1)];
    const barF = barOn(Qf), barN = barOn(Qn);
    const far = [FT, ST, SB, FB];
    const near = [NT, ST, SB, NB];
    // a turning leaf: hinged on the spine, its free edge travels from the far half's edge to the near half's, lifting as it goes
    const e = easeInOut(p);
    const lT = add(lerpV(FT, NT, e), v(0, -30 * flex)), lB = add(lerpV(FB, NB, e), v(0, -12 * flex));
    const leaf = [ST, lT, lB, SB];
    const wood = (k: keyof typeof c.legs, fill: string) => <path d={poly(c.legs[k].pts)} fill={fill} />;
    return (
      <g>
        {wood('farBack', HS.espresso)}
        {wood('farFront', HS.espresso)}
        <Cut id={`${id}-chairback`} pts={c.back} fill={HS.cognac} planes={[c.backShade]} />
        <Cut id={`${id}-seat`} pts={c.seat} fill={HS.cognac} planes={[c.seatShade]} />
        {wood('nearBack', HS.obsidian)}
        {wood('nearFront', HS.obsidian)}
        <Lower R={R} id={id} w={R.B.legW} lit={HS.espresso} shade={HS.obsidian} shoe="oxford" shoeLit={HS.espresso} pelvis={HS.espresso} />
        <Head id={id} R={R} cfg={SP_HEAD} wear={{kind: 'slick'}} anim={st} />
        <Torso id={`${id}-torso`} R={R} o={SP_SWEATER} s={SP_STYLE} g={g} />
        {/* near armrest of the chair, in front of the hip */}
        <Cut id={`${id}-arm`} pts={c.arm} fill={HS.cognac} planes={c.armShade} />
        <Sleeve id={`${id}-armL`} A={R.armL} w={R.B.armW} lit={HS.oxblood} shade={HS.obsidian} dropOn={clip} />
        {/* far arm and hand behind the far half (fingers on its outside); they show only when rising over the top edge */}
        <Sleeve id={`${id}-armR`} A={R.armR} w={R.B.armW} lit={HS.oxblood} shade={HS.obsidian} dropOn={clip} />
        <Hand id={`${id}-handR`} at={wristOf(R.armR, false)} theta={foreAngle(R.armR)} kind="fist" fill={HS.skin} />
        {/* far half: printed inside, toward his face */}
        <path d={poly(tr(far))} fill={HS.obsidian} />
        <path d={poly(far)} fill={HS.cream} />
        <path d={poly(barF(0.08, 0.8, 0.06, 0.15))} fill={HS.obsidian} />
        <path d={poly(barF(0.08, 0.5, 0.19, 0.215))} fill={HS.espresso} />
        {[0, 1].map((col) =>
          [0, 1, 2, 3, 4, 5, 6].map((i) => {
            const u0 = 0.08 + col * 0.44;
            return <path key={`${col}-${i}`} d={poly(barF(u0, u0 + 0.36, 0.28 + i * 0.09, 0.298 + i * 0.09))} fill={HS.espresso} />;
          }),
        )}
        {/* the spine side of the far half falls into the fold's shadow */}
        <path d={poly(barF(0.86, 1, 0, 1))} fill={HS.ivory} />
        {p > 0 ? (
          <g>
            <path d={poly(tr(leaf))} fill={HS.obsidian} />
            <path d={poly(leaf)} fill={e < 0.5 ? HS.cream : HS.ivory} />
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const Ql = quad(lT, ST, SB, lB);
              return <path key={i} d={poly([Ql(0.14, 0.3 + i * 0.1), Ql(0.7, 0.3 + i * 0.1), Ql(0.7, 0.318 + i * 0.1), Ql(0.14, 0.318 + i * 0.1)])} fill={HS.espresso} opacity={0.55} />;
            })}
            <path d={poly([ST, lerpV(ST, lT, 0.16), lerpV(SB, lB, 0.16), SB])} fill={HS.obsidian} opacity={0.85} />
          </g>
        ) : null}
        {/* near half, nearly edge-on: its outside back page, crease at the spine */}
        <path d={poly(tr(near))} fill={HS.obsidian} />
        <path d={poly(near)} fill={HS.ivory} />
        <path d={poly(barN(0.12, 0.8, 0.07, 0.15))} fill={HS.espresso} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={poly(barN(0.12, 0.8, 0.26 + i * 0.1, 0.28 + i * 0.1))} fill={HS.espresso} />
        ))}
        <path d={poly(barN(0.9, 1, 0, 1))} fill={HS.obsidian} />
        <Hand id={`${id}-handL`} at={wristOf(R.armL, false)} theta={foreAngle(R.armL)} kind="fist" fill={HS.skin} />
      </g>
    );
  },
  shadow: (R) => {
    const c = chairParts();
    const body = torsoGeom(R, SP_SWEATER).body;
    return [
      ...Object.values(c.legs).map((l) => ({g: l.g, polys: [l.pts]})),
      {g: 0, polys: [c.seat, c.back, c.arm, body, ...headSil(R, SP_HEAD, 'none')]},
      {g: R.legR.z, polys: [legGeom(R.legR, R.B.legW).outline, shoeGeom(R.legR, 'oxford', R.B.foot).outline]},
      {g: 0, polys: [legGeom(R.legL, R.B.legW).outline, shoeGeom(R.legL, 'oxford', R.B.foot).outline]},
    ];
  },
};

export const CAST = [OBSERVER, INSIDER, PATRON, GATEKEEPER, SEATED];

/** Draw one archetype at its default (or given) pose. */
export const Character: React.FC<{a: Archetype; id: string; pose?: Pose; st?: PropState}> = ({a, id, pose, st}) => {
  const R = solve(a.build, pose ?? a.pose);
  return <>{a.draw(R, id, st)}</>;
};
export const characterShadow = (a: Archetype, pose?: Pose) => a.shadow(solve(a.build, pose ?? a.pose));

export {armGeom, mul, norm, sub, xf};

/* ───────────── The armchair as a prop (anyone can sit) ───────────── */

/**
 * The Seated Power Figure's mid-century lounge chair, standalone. Origin = the seated pelvis x on the
 * floor line, so a figure from `sitStand` lands on it. Draw `ArmchairBack` before the sitter and
 * `ArmchairFront` (the near armrest) after.
 */
export const ArmchairBack: React.FC<{id: string}> = ({id}) => {
  const c = chairParts();
  return (
    <g>
      <path d={poly(c.legs.farBack.pts)} fill={HS.espresso} />
      <path d={poly(c.legs.farFront.pts)} fill={HS.espresso} />
      <Cut id={`${id}-chairback`} pts={c.back} fill={HS.cognac} planes={[c.backShade]} />
      <Cut id={`${id}-seat`} pts={c.seat} fill={HS.cognac} planes={[c.seatShade]} />
      <path d={poly(c.legs.nearBack.pts)} fill={HS.obsidian} />
      <path d={poly(c.legs.nearFront.pts)} fill={HS.obsidian} />
    </g>
  );
};
export const ArmchairFront: React.FC<{id: string}> = ({id}) => {
  const c = chairParts();
  return <Cut id={`${id}-arm`} pts={c.arm} fill={HS.cognac} planes={c.armShade} />;
};
export const armchairShadow = () => {
  const c = chairParts();
  return [...Object.values(c.legs).map((l) => ({g: l.g, polys: [l.pts]})), {g: 0, polys: [c.seat, c.back, c.arm]}];
};
