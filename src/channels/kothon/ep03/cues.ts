/**
 * FILE 003 "The Honeypot" edit: every cut, sound and music change is anchored to a narration word (phrase found in
 * order in src/data/narration/kothon-ep03.json; `^` marks the anchor word when it isn't the first). Re-tightening the
 * voice re-syncs everything. Long image holds are split automatically into reframes (timeline.ts).
 * Built part by part as the Flow batches arrive (opening first: Veo clips in public/kothon/ep03/veo/).
 */
import type {DossierProps} from '../graphics';
import type {CardLine, CardProps} from '../cards';

export type Shot =
  | {kind: 'img'; src: string; f?: [number, number]; z?: [number, number]; d?: [number, number]; fl?: number; hold?: boolean; filter?: string; veo?: Veo}
  | {kind: 'dossier'; props: DossierProps}
  | {kind: 'card'; props: CardProps}
  | {kind: 'title'; props: {file?: string; title?: string; sub?: string; stampAt?: number; stamp?: string}};

/** a Veo animation (public/kothon/ep03/veo/<src>.mp4) played from `from` s; len = usable clip end; rate = fixed speed */
export type Veo = {src: string; from?: number; len?: number; rate?: number};
export type Cue = {at: string; off?: number; shot: Shot};
export type SfxCue = {at: string; off?: number; file: string; vol?: number; dur?: number};
export type BedCue = {at: string; off?: number; file: string | null; vol?: number; from?: number};
export type PauseCue = {at: string; sec: number};

// ---------- helpers ----------
type ImgOpts = Partial<Extract<Shot, {kind: 'img'}>>;
const I = (src: string, f: [number, number] = [0.5, 0.5], o: ImgOpts = {}): Shot => ({kind: 'img', src: `kothon/ep03/${src}.jpg`, f, ...o});
/** tight framing on the focus point */
const T = (src: string, f: [number, number], z: [number, number] = [1.3, 1.4], o: ImgOpts = {}): Shot => I(src, f, {z, ...o});
/** a still with its Veo clip */
const V = (src: string, clip: string, v: Omit<Veo, 'src'> = {}): Shot => I(src, [0.5, 0.5], {veo: {src: clip, ...v}});
const L = (t: string, o: Partial<CardLine> = {}): CardLine => ({t, ...o});
const card = (lines: (string | CardLine)[], o: Partial<CardProps> = {}): Shot => ({
  kind: 'card',
  props: {lines: lines.map((l) => (typeof l === 'string' ? {t: l} : l)), ...o},
});
export const chapter = (n: number, title: string): Shot =>
  card([L(`FILE 003  ·  PART ${n}`, {size: 34, cps: 5}), L(title, {size: title.length > 16 ? 92 : 120, font: 'stamp', at: 12})], {align: 'center', h: 440, w: 1500});
const dossier = (props: DossierProps = {}): Shot => ({kind: 'dossier', props: {file: 'FILE 003', ...props}});
const c = (at: string, shot: Shot, off?: number): Cue => ({at, shot, off});

const PRETYPED = -400;
const YOU = 'kothon/ep03/parts/you-portrait.jpg';

// ---------- picture ----------
export const CUES: Cue[] = [
  // PART 1 · cold open: her first, the way the title and thumbnail promise
  c("She's beautiful", V('n01', 'n01-her-square', {from: 2.6})),
  c('she laughs at your jokes', V('b2-04', 'n02-laugh', {from: 0, len: 2.5})),
  c('and she never once asks', V('b2-01', 'o01-hands', {from: 0})),
  c("She's also working for", V('n03', 'n03-reveal', {from: 0})),
  c("and she's been sent", {kind: 'img', src: 'kothon/thumbs/ep03-th3b.jpg', f: [0.62, 0.42], z: [1.42, 1.56]}),
  c('and right up to the end', V('b2-02', 'o02-side-by-side', {from: 0})),
  c('The 30th of September', V('b2-03', 'o03-rome-plane', {from: 0, len: 2.4})),
  c('Flight 504 London', card([L('BA 504', {size: 120, font: 'stamp'}), L('LONDON  →  ROME', {size: 64, at: 10}), L('30 SEPTEMBER 1986', {size: 40, at: 30})], {kind: 'ticket', align: 'center', h: 520})),
  c("she's holding your hand", V('b2-01', 'o01-hands', {from: 3.6})),
  c('In London a newspaper', V('b2-05', 'o05-presses', {from: 0})),
  c("and you're the man who", V('b2-06', 'o06-taxi', {from: 0})),
  c("At 9 o'clock", V('b2-07', 'o07-street', {from: 0, rate: 1.3})),
  c("tonight she'll open", V('b2-08', 'o08-staircase', {from: 3})),
  c('a ^door and for', V('b2-09', 'o09-door', {from: 4.8, rate: 1.5})),
  c('very ^long time nobody', V('b2-10', 'o10-two-men', {from: 0.6, rate: 1.75})),

  // PART 2 · the desert
  c('Your name is Mordechai', {kind: 'title', props: {file: 'FILE 003', title: 'THE HONEYPOT', sub: 'LONDON, 1986', stampAt: 40, stamp: 'TOP SECRET'}}, -2.1),
  c('You were born in Marrakesh', dossier({photo: YOU, header: 'PERSONNEL', redactName: false, stamp: 'CLEARED', stampAt: 150, lines: [['NAME', 'VANUNU, MORDECHAI'], ['BORN', 'MARRAKESH, MOROCCO'], ['FAMILY', '11 CHILDREN'], ['TO ISRAEL', '1963'], ['HOME', 'BEERSHEBA']], card: ['POSITION', 'TECHNICIAN']})),
  // TODO B3-01 Marrakesh at 'When you were 10'
  c('and the family moved', T('b3-02', [0.66, 0.5], [1.08, 1.14])),
  c('a poor town at the edge', T('b3-02', [0.74, 0.45], [1.35, 1.42])),
  c('You served in the army', T('b3-03', [0.5, 0.4], [1.1, 1.16])),
  c('You wanted to be a pilot', T('b3-03', [0.5, 0.25], [1.5, 1.6])),
  c('You tried university', T('b3-04', [0.4, 0.38], [1.25, 1.32])),
  c('and in 1977 you get', card([L('1977', {size: 120, font: 'stamp'}), L('TECHNICIAN', {size: 60, at: 16}), L('SHIFT MANAGER', {size: 60, at: 40})], {align: 'center', h: 520})),
  c('Technician and shift manager', V('b2-11', 'o11-desert', {from: 0})),
  c("Officially it's a research", card([L('NUCLEAR RESEARCH CENTER, NEGEV', {size: 44}), L('PURPOSE   RESEARCH', {size: 56, at: 30}), L('REAL PURPOSE', {size: 56, at: 66}), L('XXXXXXXXXXXXXXXX', {redact: true, size: 56, at: 90})], {h: 560, stamp: {text: 'NEVER CONFIRMED', at: 130, x: 880, y: 440, size: 62, rotate: -7}})),
  c('and everyone who works there', T('b3-09', [0.42, 0.38], [1.15, 1.22])),
  c('You sign a contract', T('b3-08', [0.4, 0.5], [1.08, 1.14])),
  c('you promise never to talk', T('b3-08', [0.75, 0.38], [1.4, 1.48])),
  c('You even promise not', card([L('SECRECY UNDERTAKING', {size: 44, cps: 10}), L('NEVER DISCLOSE ANYTHING SEEN', {size: 50, at: 24}), L('NO ARAB COUNTRY', {size: 50, at: 58}), L('NO COMMUNIST COUNTRY', {size: 50, at: 82}), L('FOR 5 YEARS AFTER LEAVING', {size: 50, at: 106})], {h: 700, stamp: {text: 'SIGNED', at: 150, x: 900, y: 560, size: 70, rotate: -8}})),
  c('The building you work in', T('b3-06', [0.46, 0.3], [1.5, 1.58])),
  c('From the outside', T('b3-06', [0.42, 0.34], [1.3, 1.36])),
  c("According to what you'll later", T('b3-07', [0.5, 0.14], [1.9, 1.95], {hold: true})),
  c('the real building goes down', T('b3-07', [0.5, 0.5], [1.25, 1.3])),
  c('floor after floor', T('b3-07', [0.5, 0.82], [1.4, 1.48])),
  c('Then for eight years', I('b2-11', [0.4, 0.6], {z: [1.25, 1.32]})),
  c('show your badge', T('b3-05', [0.5, 0.42], [1.2, 1.28])),
  c('and ride the lift', T('b3-09', [0.4, 0.3], [1.35, 1.42])),
  c('Somewhere in those years', T('b3-12', [0.35, 0.35], [1.1, 1.16])),
  c('You go back to university', T('b3-10', [0.62, 0.4], [1.1, 1.16])),
  c('you start going to protests', T('b3-11', [0.42, 0.45], [1.3, 1.36])),
  c('and you start to believe', T('b3-12', [0.3, 0.27], [1.6, 1.7])),
  c('Your security file notes', dossier({photo: YOU, header: 'SECURITY FILE', redactName: false, delay: PRETYPED, stamp: 'NOTED', stampAt: 40, lines: [['NAME', 'VANUNU, MORDECHAI'], ['POSITION', 'MACHON 2'], ['OPINIONS', 'LEFT-WING'], ['ACTIVITY', 'CAMPUS PROTESTS'], ['ACTION', 'NONE']], card: ['CLEARANCE', 'UNCHANGED'], circleAt: 70})),
  c('nobody takes your badge', T('b3-05', [0.6, 0.4], [1.7, 1.8], {hold: true})),

  // PART 3 · fifty-seven photographs
  c('In early 1985', chapter(3, 'FIFTY-SEVEN PHOTOGRAPHS'), -1.3),
  c('the plant lays off', T('b3-13', [0.45, 0.55], [1.06, 1.12])),
  c('Your union fights it', T('b3-14', [0.5, 0.45], [1.05, 1.1])),
  c('and wins your job back', T('b3-14', [0.86, 0.48], [1.7, 1.78])),
  c('When you go back inside', T('b3-15', [0.4, 0.55], [1.45, 1.52])),
  c('Over the following months', card([L('57', {size: 170, font: 'stamp'}), L('PHOTOGRAPHS', {size: 64, at: 10}), L('MACHON 2  ·  1985', {size: 40, at: 34})], {align: 'center', h: 560})),
  c('in the most secret part', T('b3-16', [0.4, 0.45], [1.08, 1.14])),
  c('Control panels', T('b3-16', [0.78, 0.5], [1.55, 1.62])),
  c('machines', T('b3-17', [0.5, 0.45], [1.08, 1.16])),
  c('rooms nobody outside', T('b3-07', [0.3, 0.62], [1.7, 1.78])),
  c('According to the experts', T('b3-16', [0.66, 0.42], [1.5, 1.42], {hold: true})),
  c('You keep the film', T('b3-18', [0.45, 0.5], [1.1, 1.18])),
  c("you don't show anyone", T('b3-18', [0.4, 0.45], [1.5, 1.6])),
  c('In October your bosses', card([L('OCTOBER 1985', {size: 44, cps: 10}), L('TRANSFER  ·  LESS SENSITIVE POST', {size: 52, at: 20, strike: 62}), L('RESIGNED', {size: 110, font: 'stamp', at: 66})], {align: 'center', h: 560})),
  c('They give you a severance', card([L('LETTER OF REFERENCE', {size: 44, cps: 10}), L('SEVERANCE  PAID', {size: 56, at: 20}), L('REASON FOR LEAVING  LAYOFF', {size: 56, at: 44})], {h: 560, stamp: {text: 'NO CONCERNS', at: 92, x: 880, y: 420, size: 62, rotate: -7}})),
  c('You walk out of the gate', T('b3-19', [0.55, 0.5], [1.05, 1.12])),
  c('and nobody at', T('b3-18', [0.38, 0.45], [1.75, 1.85], {hold: true})),

  // PART 4 · the road
  c('In January 1986', chapter(4, 'THE ROAD'), -1.3),
  c('you leave Israel', T('b3-20', [0.55, 0.45], [1.06, 1.14])),
  c('a plane through Moscow', T('b3-21', [0.45, 0.5], [1.06, 1.12])),
  c('with the film in your bag', T('b3-21', [0.36, 0.62], [1.6, 1.68])),
  c('Bangkok Burma', T('b3-22', [0.5, 0.45], [1.1, 1.18])),
  c('Nepal no plan', T('b3-23', [0.55, 0.45], [1.06, 1.14])),
  c('By spring', T('b3-24', [0.5, 0.45], [1.04, 1.1])),
  c('washing dishes', T('b3-25', [0.55, 0.38], [1.08, 1.16])),
  c('get a taxi', T('b3-26', [0.64, 0.4], [1.1, 1.18])),
  c('In July you become', T('b3-27', [0.55, 0.45], [1.04, 1.1])),
  c('join the Anglican church', T('b3-27', [0.6, 0.4], [1.4, 1.5])),
  c('and in Sydney you meet', T('b3-28', [0.45, 0.45], [1.04, 1.1])),
  c('named Oscar Guerrero', T('b3-28', [0.35, 0.32], [1.5, 1.6])),
  c('You show him the photographs', T('b3-29', [0.42, 0.62], [1.35, 1.42])),
  c('Guerrero tells you', T('b3-29', [0.45, 0.4], [1.06, 1.12])),
  c('a million dollars', T('b3-29', [0.7, 0.3], [1.5, 1.58])),
  c('He tries Newsweek', card([L('SYDNEY  ·  1986', {size: 44, cps: 10}), L('NEWSWEEK', {size: 64, at: 6, strike: 36}), L('THE SUNDAY TIMES  ·  LONDON', {size: 64, at: 80}), L('REPORTER  →  SYDNEY', {size: 84, font: 'stamp', at: 114})], {align: 'center', h: 560})),
  c('His name is Peter', T('b3-30', [0.5, 0.45], [1.04, 1.1])),
  c('and he spends two weeks', T('b3-32', [0.45, 0.5], [1.04, 1.14])),
  c("What you don't know", T('b3-32', [0.84, 0.36], [1.6, 1.7])),
  c('Oscar Guerrero has already', T('b3-31', [0.55, 0.5], [1.04, 1.1])),
  c('with copies of four', T('b3-31', [0.66, 0.35], [1.55, 1.62], {hold: true})),

  // PART 5 · London
  c('In September you fly', chapter(5, 'LONDON'), -1.3),
  c('The Sunday Times keeps', T('b4-01', [0.55, 0.42], [1.04, 1.1])),
  c('a hotel under a false', T('b4-02', [0.42, 0.45], [1.06, 1.12])),
  c('a quiet lodge', T('b4-03', [0.5, 0.48], [1.04, 1.1])),
  c('A former British nuclear', T('b4-04', [0.45, 0.45], [1.04, 1.1])),
  c('about every pipe', T('b4-04', [0.38, 0.4], [1.4, 1.48])),
  c('His conclusion', T('b4-04', [0.55, 0.3], [1.6, 1.7])),
  c('but the paper is careful', T('b4-05', [0.5, 0.45], [1.04, 1.1])),
  c('and before it prints', T('b4-05', [0.22, 0.32], [1.55, 1.65])),
  c('It asks the Israeli Embassy', T('b4-06', [0.5, 0.5], [1.04, 1.1])),
  c('Now the government of Israel', T('b4-06', [0.6, 0.28], [1.6, 1.72])),
  c("You're in Britain", T('b4-01', [0.4, 0.3], [1.8, 1.9])),
  c('According to later accounts the Prime', T('b4-07', [0.5, 0.5], [1.04, 1.1])),
  c('gives one clear order', T('b4-07', [0.45, 0.4], [1.3, 1.38], {hold: true})),
  c('Nothing happens on British', card([L('ONE ORDER', {size: 44, cps: 10}), L('NOTHING HAPPENS ON BRITISH SOIL', {size: 60, at: 8}), L('HE HAS TO LEAVE', {size: 64, at: 111}), L('AND WANT TO', {size: 96, font: 'stamp', at: 159})], {align: 'center', h: 560})),
  c('Somewhere someone is reading', T('b4-08', [0.5, 0.5], [1.04, 1.1])),
  c('your army record', T('b4-08', [0.37, 0.4], [1.6, 1.7])),
  c('According to one later account', T('b4-09', [0.45, 0.45], [1.04, 1.1])),
  c('come to one conclusion', T('b4-09', [0.36, 0.3], [1.6, 1.7])),
  c("you're lonely", T('b4-10', [0.65, 0.4], [1.25, 1.33])),
  c('and you wait Then', T('b4-10', [0.28, 0.38], [1.4, 1.5])),
  c('Then Guerrero cut', T('b4-11', [0.5, 0.45], [1.04, 1.1])),
  c('takes his copies', T('b4-11', [0.25, 0.35], [1.5, 1.6])),
  c('At the end of September', card([L('SUNDAY MIRROR  ·  LONDON', {size: 44, cps: 10}), L('YOUR PHOTOGRAPH', {size: 64, at: 51}), L('THE WHOLE STORY', {size: 64, at: 84})], {align: 'center', h: 560, stamp: {text: 'HOAX', at: 129, x: 880, y: 420, size: 96, rotate: -8}})),
  c('Now your face is in', T('b4-12', [0.55, 0.45], [1.05, 1.12])),
  c('a London newspaper', T('b4-12', [0.72, 0.35], [1.5, 1.6])),
  c('The Sunday Times wants you', T('b4-13', [0.5, 0.45], [1.04, 1.1])),
  c('So you sit in a hotel room', T('b4-02', [0.3, 0.5], [1.5, 1.6])),
  c('with the biggest secret', T('b4-02', [0.45, 0.45], [1.25, 1.1])),
  c("You've never been so alone", T('b4-10', [0.5, 0.5], [1.04, 1.1])),

  // PART 6 · Cindy
  c('You meet her crossing', chapter(6, 'CINDY'), -1.3),
  // TODO Veo hero B4-14 (the crossing)
  c('crossing a street', T('b4-14', [0.5, 0.5], [1.04, 1.1])),
  c('she says something small', T('b4-14', [0.52, 0.32], [1.5, 1.6])),
  c('You answer you end up', T('b4-15', [0.5, 0.45], [1.04, 1.1])),
  c('Her name is Cindy', T('b4-15', [0.3, 0.3], [1.6, 1.7])),
  c("and you're the one who asks", T('b4-15', [0.64, 0.3], [1.5, 1.6])),
  c('Coffee a walk', T('b4-16', [0.5, 0.45], [1.06, 1.12])),
  c('along the river', T('b4-17', [0.5, 0.3], [1.5, 1.58])),
  c('the cinema She', T('b4-18', [0.5, 0.42], [1.06, 1.12])),
  c('She laughs at your jokes', V('b2-04', 'n02-laugh', {from: 2.5})),
  c('She asks about you', T('b4-19', [0.48, 0.42], [1.04, 1.1])),
  c('When you tell her', T('b4-16', [0.68, 0.35], [1.5, 1.6])),
  c("she doesn't ask for more", T('b4-19', [0.44, 0.32], [1.4, 1.5])),
  // TODO Veo hero B4-17 (the river)
  c('For the first time since', T('b4-17', [0.5, 0.48], [1.04, 1.12])),
  c("You're not naive", T('b4-01', [0.62, 0.33], [1.6, 1.7])),
  c('Someone a little too friendly', T('b4-20', [0.5, 0.45], [1.04, 1.1])),
  c('Someone a little too curious', T('b4-21', [0.5, 0.45], [1.04, 1.1])),
  c('Every time you\'ve noticed', T('b4-21', [0.74, 0.3], [1.55, 1.65])),
  c('every time you\'ve walked away', T('b4-20', [0.64, 0.3], [1.5, 1.6])),
  c('not Cindy', T('b4-18', [0.62, 0.32], [1.5, 1.6], {hold: true})),
  c('But she won\'t stay', T('b4-22', [0.5, 0.45], [1.04, 1.1])),
  c('Her sister has an apartment', T('b4-22', [0.42, 0.33], [1.5, 1.6])),
  c('No newspapers', T('b4-22', [0.62, 0.3], [1.5, 1.6])),
  c('You know what the Sunday', T('b4-13', [0.4, 0.4], [1.2, 1.3])),
  // TODO B4-23 (the tickets) at "You don't tell them"
  c("You don't tell them", T('b4-13', [0.66, 0.3], [1.55, 1.65], {hold: true})),

  // PART 7 · the door (the cold open, now from the inside)
  c('Flight 504 lands', chapter(7, 'THE DOOR'), -1.3),
  c('lands in Rome', V('b2-03', 'o03-rome-plane', {from: 0, len: 2.4})),
  c('A car The old', V('b2-06', 'o06-taxi', {from: 2.5})),
  c('A narrow street', V('b2-07', 'o07-street', {from: 0})),
  c('A staircase', V('b2-08', 'o08-staircase', {from: 3})),
  c('She opens the door', V('b2-09', 'o09-door', {from: 3.5, rate: 1.2})),
  // TEMP: holds the rest of the narration until the B4-24..33 and batch 5 stills arrive
  c('Your hit', I('b2-12', [0.5, 0.5])),
];

// ---------- reveal pauses (seconds of held picture with the voice stopped) ----------
export const PAUSES: PauseCue[] = [
  {at: 'Your name is Mordechai', sec: 2.6},
  {at: 'nobody takes your badge', sec: 0.6},
  {at: 'In early 1985', sec: 1.3},
  {at: 'and nobody at', sec: 0.3},
  {at: 'In January 1986', sec: 1.3},
  {at: "What you don't know", sec: 0.9},
  {at: 'In September you fly', sec: 1.3},
  {at: "you're lonely", sec: 0.7},
  {at: 'You meet her crossing', sec: 1.3},
  {at: 'not Cindy', sec: 0.5},
  {at: 'Flight 504 lands', sec: 1.3},
  {at: 'Your hit', sec: 0.8},
];

// ---------- music & room tone ----------
export const MUSIC: BedCue[] = [
  {at: "She's beautiful", file: 'mystery-sax', vol: 0.42},
  {at: "She's also working for", off: -0.15, file: 'dark-times', vol: 0.44},
  {at: 'The 30th of September', file: 'echoes-of-time-v2', vol: 0.45},
  {at: "At 9 o'clock", file: 'lightless-dawn', vol: 0.44},
  {at: 'Your name is Mordechai', off: -2.1, file: 'spy-glass', vol: 0.34},
  {at: 'You were born in', file: 'dark-walk', vol: 0.4},
  {at: "Officially it's a research", file: 'crypto', vol: 0.38},
  {at: 'Somewhere in those years', file: 'lightless-dawn', from: 40, vol: 0.42},
  {at: 'nobody takes your badge', off: -0.6, file: null},
  {at: 'In early 1985', off: -1.3, file: 'spy-glass', from: 60, vol: 0.34},
  {at: 'When you go back inside', file: 'deadly-roulette', vol: 0.36},
  {at: 'You keep the film', file: 'lightless-dawn', from: 80, vol: 0.42},
  {at: 'and nobody at', off: -0.3, file: null},
  {at: 'In January 1986', off: -1.3, file: 'covert-affair', vol: 0.36},
  {at: 'By spring', file: 'night-on-the-docks-sax', vol: 0.38},
  {at: "What you don't know", off: -0.9, file: null},
  {at: "What you don't know", file: 'dark-times', vol: 0.4},
  {at: 'In September you fly', off: -1.3, file: 'night-on-the-docks-trumpet', vol: 0.36},
  {at: 'Now the government of Israel', file: 'deadly-roulette', from: 30, vol: 0.36},
  {at: 'Somewhere someone is reading', file: 'crypto', from: 30, vol: 0.36},
  {at: "you're lonely", off: -0.7, file: 'sad-trio', vol: 0.4},
  {at: 'Then Guerrero cut', file: 'covert-affair', from: 40, vol: 0.34},
  {at: 'Now your face is in', file: 'dark-walk', from: 30, vol: 0.4},
  {at: 'So you sit in a hotel room', file: 'heartbreaking', vol: 0.38},
  {at: 'You meet her crossing', off: -1.3, file: 'mystery-sax', vol: 0.42},
  {at: "You're not naive", file: 'crypto', from: 60, vol: 0.36},
  {at: 'not Cindy', off: -0.5, file: 'mystery-sax', from: 30, vol: 0.4},
  {at: "You don't tell them", file: null},
  {at: 'Flight 504 lands', off: -1.3, file: 'lightless-dawn', vol: 0.44},
  {at: 'Your hit', off: -0.8, file: null},
];
export const AMB: BedCue[] = [
  {at: "She's beautiful", file: 'crowd-talking-1', vol: 0.05},
  {at: 'she laughs at your jokes', file: 'people-in-lounge-1', vol: 0.06},
  {at: "She's also working for", file: null},
  {at: 'and right up to the end', file: 'people-in-lounge-1', vol: 0.06},
  {at: 'In London a newspaper', file: null},
  {at: "and you're the man who", file: 'street-traffic-1', vol: 0.06},
  {at: "tonight she'll open", file: null},
  {at: 'You were born in', file: null},
  {at: 'and the family moved', file: 'street-alley-ambience-1', vol: 0.05},
  {at: 'You tried university', file: null},
  {at: 'and everyone who works there', file: 'boiling-water-1', vol: 0.04},
  {at: 'You sign a contract', file: null},
  {at: 'You go back to university', file: 'people-in-lounge-1', vol: 0.04},
  {at: 'you start going to protests', file: 'crowd-talking-1', vol: 0.08},
  {at: 'and you start to believe', file: null},
  {at: 'the plant lays off', file: 'street-alley-ambience-1', vol: 0.05},
  {at: 'Your union fights it', file: 'people-in-lounge-1', vol: 0.06},
  {at: 'When you go back inside', file: 'boiling-water-1', vol: 0.04},
  {at: 'You keep the film', file: null},
  {at: 'Bangkok Burma', file: 'crowd-talking-1', vol: 0.07},
  {at: 'Nepal no plan', file: null},
  {at: 'By spring', file: 'crowd-talking-1', vol: 0.04},
  {at: 'washing dishes', file: 'restaurant-1', vol: 0.05},
  {at: 'In July you become', file: null},
  {at: 'and in Sydney you meet', file: 'restaurant-1', vol: 0.05},
  {at: 'His name is Peter', file: null},
  {at: 'The Sunday Times keeps', file: 'rain-03', vol: 0.05},
  {at: 'a quiet lodge', file: null},
  {at: "you're lonely", file: 'rain-07', vol: 0.06},
  {at: 'Then Guerrero cut', file: null},
  {at: 'Now your face is in', file: 'street-traffic-1', vol: 0.05},
  {at: 'The Sunday Times wants you', file: null},
  {at: 'You meet her crossing', file: 'street-traffic-1', vol: 0.05},
  {at: 'Coffee a walk', file: null},
  {at: 'Someone a little too friendly', file: 'people-in-lounge-1', vol: 0.05},
  {at: 'But she won\'t stay', file: 'street-alley-ambience-1', vol: 0.05},
  {at: 'You know what the Sunday', file: null},
  {at: 'A car The old', file: 'street-traffic-1', vol: 0.05},
  {at: 'A staircase', file: null},
];

// ---------- sound effects ----------
const S = (at: string, file: string, vol = 0.5, off = 0, dur?: number): SfxCue => ({at, file, vol, off, dur});
const STAMP = 'audio/sfx/gen/sello-1.mp3';
const HIT = 'audio/sfx/gen/impacto-cine-2.mp3';
export const SFX: SfxCue[] = [
  S("She's beautiful", 'audio/sfx/gen/impacto-cine-1.mp3', 0.4),
  S("She's also working for", HIT, 0.5),
  S("She's also working for", 'audio/sfx/gen/sub-drop.mp3', 0.35),
  S('The 30th of September', 'airplane-fly-by-01a', 0.35, 0, 3),
  S('Flight 504 London', 'typewriter-1', 0.16, 0, 1.4),
  S('In London a newspaper', 'audio/sfx/gen/sv-subboom.mp3', 0.35),
  S("and you're the man who", 'street-traffic-1', 0.15, 0, 2),
  S("tonight she'll open", 'footsteps-1', 0.22, 0, 1.2),
  S('a ^door and for', 'door-2-open', 0.45),
  S('very ^long time nobody', 'switch-1', 0.4, 0.15),
  S('very ^long time nobody', 'audio/sfx/gen/sv-golpe-seco.mp3', 0.4, 1.2),
  S('Your name is Mordechai', 'typewriter-1', 0.15, -1.8, 1.0),
  S('Your name is Mordechai', STAMP, 0.6, -2.1 + 40 / 30),
  S('You were born in Marrakesh', 'typewriter-1', 0.16, 0, 3.5),
  S('You were born in Marrakesh', STAMP, 0.55, 150 / 30),
  S('and in 1977 you get', 'typewriter-1', 0.16, 0, 1.6),
  S('Technician and shift manager', 'bus-pass-by-01', 0.15, 0, 4),
  S("Officially it's a research", 'typewriter-1', 0.16, 0, 3),
  S("Officially it's a research", STAMP, 0.6, 130 / 30),
  S('You sign a contract', 'paper-rustle-2', 0.25, 0, 1.2),
  S('You even promise not', 'typewriter-1', 0.16, 0, 3.6),
  S('You even promise not', STAMP, 0.6, 150 / 30),
  S("According to what you'll later", 'audio/sfx/gen/sv-subboom.mp3', 0.4),
  S('show your badge', 'check-point-1', 0.3, 0, 2),
  S('and ride the lift', 'slide-1', 0.3),
  S('Somewhere in those years', 'audio/sfx/gen/sv-piano-nota.mp3', 0.35),
  S('Your security file notes', 'typewriter-1', 0.16, 0, 1),
  S('Your security file notes', STAMP, 0.6, 40 / 30),
  S('nobody takes your badge', 'audio/sfx/gen/sv-golpe-seco.mp3', 0.4),
  S('In early 1985', 'typewriter-1', 0.15, -1.3, 1.0),
  S('the plant lays off', 'paper-rustle-2', 0.3, 0.2, 1.2),
  S('Your union fights it', 'audio/sfx/gen/sv-golpe-seco.mp3', 0.4, 0.3),
  S('When you go back inside', 'door-1-close', 0.25),
  S('Over the following months', 'typewriter-1', 0.16, 0, 1.4),
  S('Over the following months', STAMP, 0.55, 0.2),
  S('in the most secret part', 'camera-shutter-click-01', 0.4, 0.3),
  S('Control panels', 'camera-shutter-click-01', 0.4),
  S('machines', 'camera-shutter-click-01', 0.4),
  S('rooms nobody outside', 'camera-shutter-click-01', 0.4),
  S('According to the experts', 'audio/sfx/gen/sv-subboom.mp3', 0.35),
  S('You keep the film', 'clock-ticking-2', 0.22, 0, 3),
  S('In October your bosses', 'typewriter-1', 0.16, 0, 1.6),
  S('In October your bosses', 'audio/sfx/foley/marker.wav', 0.3, 62 / 30),
  S('In October your bosses', STAMP, 0.6, 66 / 30),
  S('They give you a severance', 'typewriter-1', 0.16, 0, 2.2),
  S('They give you a severance', STAMP, 0.55, 92 / 30),
  S('You walk out of the gate', 'footsteps-1', 0.22, 0, 2.5),
  S('and nobody at', 'audio/sfx/gen/sv-piano-nota.mp3', 0.35),
  S('In January 1986', 'typewriter-1', 0.15, -1.3, 1.0),
  S('a plane through Moscow', 'airplane-fly-over-01', 0.3, 0, 4),
  S('Bangkok Burma', 'street-traffic-1', 0.2, 0, 1.5),
  S('get a taxi', 'street-traffic-1', 0.16, 0, 1.3),
  S('join the Anglican church', 'pouring-liquid-1', 0.12, 0, 1.4),
  S('and in Sydney you meet', 'coffee-cup-1', 0.2),
  S('You show him the photographs', 'paper-rustle-2', 0.3),
  S('He tries Newsweek', 'typewriter-1', 0.15, 0, 1.2),
  S('He tries Newsweek', STAMP, 0.55, 114 / 30),
  S('and he spends two weeks', 'clock-ticking-2', 0.15, 0, 2.6),
  S("What you don't know", 'audio/sfx/gen/sub-drop.mp3', 0.35, -0.9),
  S('Oscar Guerrero has already', 'footsteps-1', 0.2, 0.8, 2),
  S('consulate', 'door-1-close', 0.3),
  S('with copies of four', 'audio/sfx/gen/sv-piano-nota.mp3', 0.35),
  S('In September you fly', 'typewriter-1', 0.15, -1.3, 1.0),
  S('In September you fly', 'airplane-landing-01', 0.22, 0.2, 3),
  S('a hotel under a false', 'tv-static-02', 0.05, 0, 1.4),
  S('A former British nuclear', 'paper-rustle-2', 0.25),
  S('but the paper is careful', 'typewriter-1', 0.13, 0, 2.5),
  S('It asks the Israeli Embassy', 'rotary-phone-1', 0.2, 0, 1.5),
  S('Now the government of Israel', HIT, 0.45),
  S('Nothing happens on British', 'phone-hang-up-1', 0.3, -0.3),
  S('Nothing happens on British', 'typewriter-1', 0.13, 0.2, 2),
  S('Nothing happens on British', STAMP, 0.6, 159 / 30),
  S('Somewhere someone is reading', 'page-flip-01a', 0.3),
  S('your army record', 'page-flip-01a', 0.25),
  S("you're lonely", 'audio/sfx/gen/sv-piano-nota.mp3', 0.35, -0.5),
  S('takes his copies', 'paper-rustle-2', 0.2),
  S('At the end of September', 'typewriter-1', 0.13, 0, 1.4),
  S('At the end of September', STAMP, 0.6, 129 / 30),
  S('Now your face is in', HIT, 0.45),
  S('You meet her crossing', 'typewriter-1', 0.15, -1.3, 1.0),
  S('crossing a street', 'footsteps-1', 0.18, 0, 2),
  S('Coffee a walk', 'coffee-cup-1', 0.2),
  S('Someone a little too friendly', 'glass-clink-1', 0.2),
  S('Someone a little too curious', 'page-flip-01a', 0.2),
  S('not Cindy', 'audio/sfx/gen/sv-piano-nota.mp3', 0.3, -0.4),
  S('Flight 504 lands', 'typewriter-1', 0.15, -1.3, 1.0),
  S('lands in Rome', 'airplane-landing-01', 0.3, 0, 2.5),
  S('A car The old', 'street-traffic-1', 0.15, 0, 2),
  S('A staircase', 'footsteps-1', 0.25, 0, 1.2),
  S('She opens the door', 'door-2-open', 0.35),
  S('Your hit', HIT, 0.6),
  S('Your hit', 'audio/sfx/gen/sub-drop.mp3', 0.4),
];

// ---------- place / date supers ----------
export type SuperCue = {at: string; off?: number; text: string};
export const SUPERS: SuperCue[] = [
  {at: "At 9 o'clock", text: 'ROME  ·  21:00'},
  {at: 'and the family moved', off: 0.3, text: 'BEERSHEBA  ·  ISRAEL  ·  1963'},
  {at: 'Technician and shift manager', off: 0.3, text: 'NEGEV DESERT  ·  NEAR DIMONA'},
  {at: 'you leave Israel', off: 0.3, text: 'HAIFA  ·  JANUARY 1986'},
  {at: 'a plane through Moscow', off: 0.5, text: 'MOSCOW  ·  TRANSIT'},
  {at: 'By spring', off: 0.3, text: 'SYDNEY  ·  1986'},
  {at: 'a quiet lodge', off: 0.3, text: 'THE ENGLISH COUNTRYSIDE'},
  {at: 'According to later accounts the Prime', off: 0.3, text: 'JERUSALEM'},
  {at: 'lands in Rome', off: 0.3, text: 'ROME  ·  18:38'},
]; 
