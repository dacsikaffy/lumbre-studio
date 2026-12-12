/**
 * «Así murieron los 12 apóstoles» · the anchor words (narration seconds) and the beats added to the narration.
 *
 * Every cue in the episode is tied to a word here, so a re-tightened narration re-syncs by itself. Anchors are listed in
 * narration order (the finder searches forward). `V(nt)` maps narration time to video time: the narration stops for each
 * beat in PAUSES (a chapter cover, a reveal that needs air), the picture keeps moving. No React: the mix script bundles it.
 */
import {finder, WORDS, NARR_END} from './words';

const LIST: [string, string][] = [
  // 0 · apertura
  ['noche', 'es de ^noche'], ['patio', 'en el ^patio'], ['fuego0', 'hay un ^fuego encendido'], ['pescador', 'un ^pescador se acerca'],
  ['muchacha', 'una ^muchacha lo mira'], ['tuTambien', '^tu tambien estabas'], ['mujer', '^mujer no lo conozco'], ['tresVeces', 'lo dice ^tres veces'], ['momento', 'en ese ^momento'],
  ['gallo', 'canta un ^gallo'], ['esaNoche', '^esa noche los hombres'], ['hombresSig', 'los ^hombres que siguieron'], ['dejaronSolo', 'lo dejaron ^solo'],
  ['todosHuyeron', '^todos huyeron'], ['treinta', '^30 anos despues'], ['casiTodos', 'casi todos habian ^muerto'], ['esaFrase', 'volver a decir esa ^frase'],
  ['soloUno', '^solo uno llego'], ['viejo', 'llego a ^viejo'], ['intentaron', '^intentaron matarlo'], ['noPudieron', 'y no ^pudieron'],
  ['historia', 'esta es la ^historia'], ['murieron0', 'como ^murieron los doce'], ['doce0', 'los ^doce apostoles'], ['casiToda', 'y casi ^toda'],
  ['noLaCuenta', 'la biblia no la ^cuenta'],
  // 1 · la noche que huyeron
  ['paraEntender', '^para entender'], ['quienes', 'saber ^quienes eran'], ['soldados', 'no eran ^soldados'], ['sacerdotes', 'no eran ^sacerdotes'],
  ['cuatro', '^cuatro eran pescadores'], ['cobraba', 'uno ^cobraba impuestos'], ['odiado', 'el trabajo mas ^odiado'], ['simon0', 'le decian ^simon'],
  ['rebelde', 'el ^rebelde'], ['comunes', 'hombres ^comunes'], ['soldadosLlegaron', 'cuando los ^soldados llegaron'], ['getsemani', 'huerto de ^getsemani'],
  ['antorchas', 'con ^antorchas'], ['hicieron', '^hicieron lo que haria'], ['marcos', 'el evangelio de ^marcos'], ['entonces', '^entonces todos los discipulos'],
  ['huyeron2', 'dejandolo ^huyeron'], ['diasSig', 'los ^dias siguientes'], ['escondidos', '^escondidos'], ['miedo', 'por ^miedo'],
  ['cincuenta', '^cincuenta dias despues'], ['centro', 'en el ^centro de jerusalen'], ['miles', 'delante de ^miles'], ['arrestaron', 'los ^arrestaron'],
  ['azotaron', 'los ^azotaron'], ['prohibieron', 'les ^prohibieron'], ['respondieron', 'ellos ^respondieron'], ['noPodemos', '^no podemos dejar'],
  ['queHabian', '^que habian visto'], ['vivo0', 'habian visto ^vivo'], ['cadaUno', 'y ^cada uno iba'], ['sostenia', 'si lo ^sostenia'],
  ['final0', 'hasta el ^final'],
  // 2 · el primero
  ['elPrimero', '^el primero de los doce'], ['noMurioPorEl', 'no murio por ^el'], ['judas', '^judas iscariote'], ['treintaMonedas', 'por ^treinta monedas'],
  ['condenado', 'cuando vio que habian ^condenado'], ['arrepintio', 'se ^arrepintio'], ['volvioTemplo', '^volvio al templo'], ['tiro', '^tiro las monedas'],
  ['seFue', 'y se ^fue'], ['mateoCuenta', '^mateo lo cuenta'], ['domingo', 'llego a ver en ^domingo'], ['conEsas', '^con esas monedas'],
  ['terreno', 'compraron un ^terreno'], ['campo', 'el ^campo de sangre'], ['semanas', '^semanas despues'], ['suertes', 'echaron ^suertes'],
  ['matias', 'cayo sobre ^matias'], ['deMatias', '^de matias la biblia'], ['nada', 'no vuelve a decir ^nada'], ['tradNo', 'y la ^tradicion no se pone'],
  ['jerusalen2', 'murio en ^jerusalen'], ['marNegro', 'costas del ^mar negro'], ['acostumbrate', '^acostumbrate'], ['seCalla', 'la biblia se ^calla y la tradicion'],
  ['tradNo2', 'y la ^tradicion no se pone de acuerdo'],
  // 3 · santiago
  ['aSantiago', '^a santiago y a su hermano'], ['apodo', 'les puso un ^apodo'], ['trueno', 'los hijos del ^trueno'], ['derecha', 'sentarse a su ^derecha'],
  ['puedenBeber', '^pueden beber la copa'], ['podemos', 'dijeron ^podemos'], ['laBeberan', 'la ^beberan'], ['santiagoPrimero', '^santiago fue el primero'],
  ['anio44', 'ano ^44'], ['herodes', 'el rey ^herode'], ['perseguir', 'empieza a ^perseguir'], ['laBiblia3', 'y la ^biblia que de casi'],
  ['deElSi', 'de el ^si lo dice'], ['unaSola', 'en una ^sola linea'], ['mato', 'herodes ^mato a espada'], ['unaLinea', '^una linea eso es todo'],
  ['maestro', 'un ^maestro cristiano'], ['alejandria', 'de ^alejandria'], ['acuso', 'el hombre que lo ^acuso'], ['testimonio', 'dar ^testimonio'],
  ['conmovido', 'tan ^conmovido'], ['creia', 'el tambien ^creia'], ['juntos', 'los llevaron ^juntos'], ['perdon', 'le pidio ^perdon'],
  ['loMiro', 'santiago lo ^miro'], ['paz', 'la ^paz sea contigo'], ['beso', 'y lo ^beso'], ['murieronJuntos', '^murieron juntos'],
  ['segunTrad3', 'y ^segun una tradicion'], ['espana', 'en ^espana'], ['caminoSantiago', 'del ^camino de santiago'], ['noHabiaTerminado', 'pero herodes no habia ^terminado'],
  ['otroApostol', 'arrestar a otro ^apostol'], ['aPedro', 'a ^pedro esa vez'], ['pedroSalvo', 'pedro se ^salvo'], ['noSeria', '^no seria la ultima'],
  // 4 · hasta lo último de la tierra
  ['despuesDeEso', '^despues de eso se dispersaron'], ['dispersaron', 'se ^dispersaron'], ['vayan', '^vayan hasta lo ultimo'], ['tierra', 'lo ultimo de la ^tierra'],
  ['alPie', 'al ^pie de la letra'], ['andres4', '^andres al norte'], ['grecia4', 'a ^grecia tomas'], ['tomas4', 'grecia ^tomas'],
  ['india4', 'hasta la ^india'], ['bartolome4', '^bartolome a las montanas'], ['armenia4', 'de ^armenia felipe'], ['felipe4', 'armenia ^felipe'],
  ['turquia4', 'hoy es ^turquia simon'], ['simon4', 'turquia ^simon'], ['persia4', 'a ^persia hombres'], ['galilea4', 'salido de ^galilea'],
  ['miles4', 'caminando ^miles'], ['idioma', 'su ^idioma'], ['seCalla4', 'y aqui la biblia se ^calla'], ['tradicion4', 'llega por la ^tradicion'],
  ['escritores', '^escritores de los primeros'], ['iglesias', '^iglesias que nunca'], ['tumbas', 'y ^tumbas'], ['antiguas', 'son muy ^antiguas'],
  ['leyenda4', 'otras son ^leyenda'], ['cualEsCual', 'decir ^cual es cual'],
  // 5 · andrés
  ['andresFue', '^andres fue de los primeros'], ['buscar', 'fue ir a ^buscar'], ['hemos', '^hemos encontrado al'], ['mesias', 'al ^mesias'],
  ['suHermano', '^su hermano era pedro'], ['todaLaVida', '^toda la vida andres'], ['famoso', 'el mas ^famoso'], ['traia', 'el que ^traia a otros'],
  ['tradDice5', 'la ^tradicion dice que predico en grecia'], ['patras', 'en ^patras'], ['gobernador', 'el ^gobernador romano'], ['cruz5', 'morir en una ^cruz'],
  ['ataron', 'lo ^ataron'], ['dosDias', '^dos dias'], ['siglos5', '^siglos despues el arte'], ['equis', 'forma de ^equis'],
  ['cruzSanAndres', 'la ^cruz de san andres'], ['llevoAPedro', 'el que ^llevo a pedro'], ['maestro5', 'murio como su ^maestro'],
  // 6 · tomás
  ['aTomas', '^a tomas lo recordamos'], ['siNoLoVeo', '^si no lo veo'], ['incredulo', 'el ^incredulo'], ['otraCosa', 'recuerda ^otra cosa'],
  ['judea', 'volver a ^judea'], ['apedrearlo', '^apedrearlo'], ['vamos', '^vamos tambien nosotros'], ['morirConEl', 'para ^morir con el'],
  ['esaNoche6', '^esa noche en el huerto'], ['ochoDias', 'y ^ocho dias despues'], ['cayo', '^cayo de rodillas'], ['senorMio', '^senor mio y dios'],
  ['masDudo', 'el que mas ^dudo'], ['masLejos', 'llego mas ^lejos'], ['cruzoMar', '^cruzo el mar'], ['costaSur', 'la ^costa del sur'],
  ['chennai', 'se llama ^chennai'], ['lanza', 'con una ^lanza'], ['leyenda6', '^legenda puede ser'], ['algoQue', 'hay ^algo que no lo es'],
  ['surIndia', 'en el ^sur de la india'], ['millones6', 'hoy ^millones de cristianos'], ['santoTomas', 'de ^santo tomas'], ['fe6', 'su ^fe empezo'],
  ['dosMil', 'casi ^dos mil anos'], ['basilica6', 'hay una ^vacilica'], ['tumba6', 'esta su ^tumba'],
  // 7 · felipe
  ['felipeEs', '^felipe es el apostol'], ['ultimaCena', 'en la ultima ^cena'], ['muestranos', '^senor muestranos al padre'], ['basta7', 'nos ^basta'],
  ['hierapolis', 'predico en ^yerapolis'], ['turquia7', 'hoy es ^turquia y ahi'], ['crucificaron7', 'lo ^crucificaron'], ['dosMil7', 'casi ^dos mil anos eso fue'],
  ['historia7', 'solo una ^historia'], ['anio2011', 'hasta el ano ^2011'], ['arqueologos', 'unos ^arqueologos italianos'], ['excavando', '^excavando'],
  ['ruinas', 'las ^ruinas de una iglesia'], ['tumbaF', 'habian encontrado la ^tumba'], ['felipeT', 'la tumba de ^felipe'], ['nadie7', '^nadie puede probar'],
  ['peregrinos', 'los ^peregrinos'], ['anios1500', 'hace ^1500'],
  // 8 · los que casi nadie recuerda
  ['deOtros', '^de otros sabemos'], ['bartolome', '^bartolome el que dijo'], ['nazaret', 'de ^nazaret puede'], ['armenia8', 'murio en ^armenia'],
  ['iglesiaArmenia', 'la ^iglesia de armenia'], ['fundadores', 'sus ^fundadores'], ['mateo8', '^mateo el cobrador'], ['mesa8', 'su ^mesa de dinero'],
  ['escribio8', 'y ^escribio un evangelio'], ['etiopia', 'en ^etiopia'], ['enPaz', 'murio en ^paz'], ['ni8', '^ni los escritores'],
  ['acuerdo8', 'se ponian de ^acuerdo'], ['alfeo', '^santiago el hijo de alfeo'], ['confundieron', 'lo ^confundieron'], ['simon8', '^y simon el celote'],
  ['tadeo8', 'y ^judas tadeo no'], ['noNo', '^no no judas'], ['otroJudas', 'el ^otro judas'], ['millones8', '^millones lo conocen'],
  ['causas', 'las ^causas dificiles'], ['persia8', 'juntos en ^persia'], ['murieronJ8', 'y que ^murieron juntos'], ['casiNinguno', '^de casi ninguno'],
  ['versiones', 'todas las ^versiones'], ['repite', 'se ^repite lo mismo'], ['mataron', 'los ^mataron por no'], ['aTodos', '^a todos menos'],
  ['menos', 'a todos ^menos a uno'],
  // 9 · juan
  ['juan', '^juan el hermano de santiago'], ['otroHijo', 'el otro ^hijo del trueno'], ['esaNoche9', '^esa noche en el huerto huyo'], ['volvio9', 'siguiente ^volvio'],
  ['unico9', 'fue el ^unico'], ['pieCruz', 'al ^pie de la cruz'], ['desdeLaCruz', 'y ^desde la cruz'], ['ahiTienes', '^ahi tienes a tu madre'],
  ['desdeEsaHora', 'y ^desde esa hora'], ['enSuCasa', 'la recibio en su ^casa'], ['alFinal9', '^al final de su evangelio'], ['extrano', 'algo ^extrano'],
  ['rumor', 'corrio un ^rumor'], ['noIbaMorir', 'no iba a ^morir'], ['corrige', 'lo ^corrige'], ['nuncaDijo', 'jesus ^nunca dijo eso'],
  ['loQuePaso', 'pero ^lo que paso despues'], ['tertuliano', '^tertuliano'], ['anios1800', 'hace ^1800'], ['roma9', 'que en ^roma metieron'],
  ['aceite', 'en ^aceite hirviendo'], ['rasguno', 'sin un ^rasguno'], ['paso9', '^paso de verdad'], ['noSabemos', 'no lo ^sabemos'],
  ['noRegistro', 'no un ^registro'], ['siEsta', 'despues ^si esta en la biblia'], ['patmos', 'desterraron a ^patmos'], ['isla', 'una ^isla de piedra'],
  ['elMismo', '^el mismo lo escribe'], ['yoJuan', '^yo juan estaba'], ['palabraDios', 'la palabra de ^dios'], ['ultimoLibro', 'el ^ultimo libro'],
  ['efeso', 'volvio a ^epheso'], ['vivioMas', 'y ^vivio mas que todos'], ['suHermano9', 'mas que su ^hermano'], ['quePedro', 'mas que ^pedro'],
  ['cena9', 'en aquella ^cena'], ['murioViejo', '^murio de viejo'], ['anio100', 'del ano ^100'], ['copa9', '^recuerdas la copa'],
  ['dosHermanos', 'a los ^dos hermanos'], ['bebioPrimero', 'santiago la ^bebio primero'], ['trago', 'un solo ^trago'], ['juanBebio', '^juan la bebio'],
  ['setenta', 'durante ^70'], ['amigos', 'todos sus ^amigos'], ['cuentan', '^cuentan que al final'], ['brazos', 'en ^brazos'],
  ['frase9', 'solo decia una ^frase'], ['hijitos', '^hijitos amense'], ['preguntaron', 'le ^preguntaron por que'], ['porque9', '^porque es el mandamiento'],
  ['basta9', 'esto ^basta'],
  // 10 · pedro
  ['yPedro', '^y pedro el pescador'], ['noLoConozco10', 'dijo ^no lo conozco'], ['fuego10', 'junto a un ^fuego el evangelio'], ['detalle', 'un ^detalle que casi nadie'],
  ['resurreccion10', 'despues de la ^resurreccion jesus se aparece'], ['orilla', 'en la ^orilla'], ['desayuno', 'el ^desayuno'], ['brasas1', 'un fuego de ^brazas en todo'],
  ['enTodo', '^en todo el nuevo'], ['dosVeces', 'solo ^dos veces'], ['nocheNego', '^la noche en que pedro'], ['esaManana', 'y ^esa manana'],
  ['tresVeces10', 'le pregunta ^tres veces'], ['meAmas', '^pedro me amas'], ['tresNeg', '^tres negaciones'], ['tresPreg', '^tres preguntas'],
  ['cuandoSeas', '^cuando seas viejo'], ['extenderas', '^extenderas tus manos'], ['otroTe', 'y ^otro te llevara'], ['treinta10', '^30 anos despues pedro'],
  ['roma10', 'pedro esta en ^roma'], ['anio64', 'ano ^64'], ['incendio', 'un ^incendio arrasa'], ['neron', 'el emperador ^neron'],
  ['culpa', '^culpa a los cristianos'], ['tacito', 'lo cuenta ^tasito'], ['cruel', 'es tan ^cruel'], ['repetir', 'no lo vamos a ^repetir'],
  ['tradAntigua', 'una ^tradicion muy antigua'], ['rogaron', 'le ^rogaron'], ['salvara', 'que se ^salvara'], ['huyoOtra', 'pedro ^huyo otra vez'],
  ['saliendo', 'iba ^saliendo'], ['alguien', 'vio a ^alguien'], ['contraria', 'direccion ^contraria'], ['eraJesus', '^era jesus'],
  ['adonde', '^senor a donde vas'], ['voy', '^voy a roma'], ['crucifiquen', 'que me ^crucificen'], ['parado', 'se quedo ^parado'],
  ['dioVuelta', '^y dio la vuelta'], ['loArrestaron', '^lo arrestaron lo condenaron'], ['condenaron', 'lo ^condenaron a la cruz'], ['origenes', 'escribio ^origenes'],
  ['unaSolaCosa', 'una sola ^cosa'], ['cabezaAbajo', '^cabeza abajo'], ['porQue10', 'dice ^por que'], ['digno', 'no se sentia ^digno'],
  ['ultimaVez', '^la ultima vez que alguien'], ['dijoQueNo', 'dijo que ^no esta vez'], ['estaVez', '^esta vez no lo nego'], ['nego', 'no lo ^nego'],
  ['anios40', '^en los anos cuarenta'], ['altar', 'el ^altar de la'], ['tumbaSencilla', 'una tumba muy ^sencilla'], ['muroRojo', 'un ^muro rojo'],
  ['griego', 'unas letras en ^griego'], ['leen', 'algunos expertos ^leen asi'], ['estaAqui', '^pedro esta aqui'],
  // 11 · cierre
  ['once', '^once hombres'], ['huyeron11', 'una noche ^huyeron'], ['unoPorUno', '^uno por uno'], ['grecia11', 'en ^grecia en la india'],
  ['roma11', 'en ^roma ya no'], ['noHuyeronMas', 'ya no huyeron ^mas'], ['mentira1', 'morir por una ^mentira si'], ['verdad', 'que es ^verdad'],
  ['nadieMuere', 'pero ^nadie muere'], ['invento', 'el mismo ^invento'], ['ellosDijeron', '^ellos dijeron que'], ['vivo11', 'habian visto ^vivo y nunca'],
  ['retractaron', 'nunca se ^retractaron'], ['siTu', '^si tu tampoco'], ['comentarios', 'en los ^comentarios'], ['yoNo', '^yo no lo niego'],
];

const f = finder(0);
/** narration seconds of every anchor word */
export const N: Record<string, number> = {};
for (const [k, p] of LIST) {
  if (k in N) throw new Error(`apostoles anchors: duplicate ${k}`);
  N[k] = f(p);
}

/** the silence just before an anchor word: halfway between the previous word's end and this word's start */
const gapBefore = (k: string) => {
  const i = WORDS.findIndex((w) => w.start === N[k]);
  return i > 0 ? (WORDS[i - 1].end + WORDS[i].start) / 2 : N[k] - 0.05;
};

/** beats added to the narration: [anchor the beat sits before, seconds]. Chapter covers take theirs from here. */
export const BEATS: [string, number][] = [
  ['todosHuyeron', 0.9], // «Todos huyeron.»
  ['paraEntender', 2.6], // the title cover
  ['elPrimero', 1.3], // cover II
  ['aSantiago', 1.3], // cover III
  ['santiagoPrimero', 0.8], // «Santiago fue el primero.»
  ['despuesDeEso', 0.6],
  ['andresFue', 1.3], // cover V
  ['aTomas', 1.3], // cover VI
  ['felipeEs', 1.3], // cover VII
  ['deOtros', 1.3], // cover VIII
  ['menos', 0.8], // «A todos… menos a uno.»
  ['juan', 1.5], // cover IX
  ['yPedro', 1.5], // cover X
  ['historia', 0.7], // after «y no pudieron»
  ['eraJesus', 0.9], // «Era Jesús.»
  ['dioVuelta', 1.0], // «Y dio la vuelta.»
  ['loArrestaron', 0.6], // after «Y dio la vuelta.»
  ['estaVez', 1.1], // «Esta vez, no lo negó.»
  ['anios40', 1.4], // Pedro's card and stamp land
  ['estaAqui', 0.7], // the letters
  ['once', 1.6], // the close
  ['siTu', 0.4],
];
export const PAUSES = BEATS.map(([k, d]) => ({nt: gapBefore(k), d, k})).sort((a, b) => a.nt - b.nt);
export const BEAT = Object.fromEntries(BEATS) as Record<string, number>;

/** video seconds of a narration time */
export const V = (nt: number) => nt + PAUSES.reduce((a, p) => (p.nt <= nt ? a + p.d : a), 0);
/** video seconds of an anchor word, plus an offset in video seconds */
export const A = (k: string, off = 0) => {
  if (!(k in N)) throw new Error(`apostoles: no anchor ${k}`);
  return +(V(N[k]) + off).toFixed(3);
};
/** video time where the beat before an anchor starts (the silence opens) */
export const B = (k: string, off = 0) => {
  const p = PAUSES.find((x) => x.k === k);
  if (!p) throw new Error(`apostoles: no beat before ${k}`);
  return +(V(p.nt) - p.d + off).toFixed(3);
};
/** narration time of a video time (frozen during a beat) */
export const NT = (vt: number) => {
  let shift = 0;
  for (const p of PAUSES) {
    const at = p.nt + shift;
    if (vt < at) break;
    if (vt < at + p.d) return p.nt;
    shift += p.d;
  }
  return vt - shift;
};

/** the end card after the last word */
export const END_CARD = 5.5;
export const APO_SEC = +(V(NARR_END) + END_CARD).toFixed(3);
export {NARR_END};
