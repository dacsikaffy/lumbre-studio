/**
 * CONTENIDO del PDF "La persona que Dios eligió para ti" (Lumbre).
 * Edita aquí cualquier texto y reconstruye con:  npm run pdf
 *
 * Lenguaje neutro a propósito: la mitad de la audiencia son hombres. Nada de él/ella para la pareja
 * ("esa persona", "tu futura pareja", "quien Dios tiene para ti") ni adjetivos con género para el lector.
 *
 * Citas bíblicas: Reina-Valera 1960 (ver `copyright`). Revisa cada cita antes de publicar.
 */

export const meta = {
  title: 'La persona que Dios eligió para ti',
  subtitle: '7 señales y 30 días de oración por tu futura pareja',
  brand: 'Lumbre',
  copyright:
    'Texto bíblico tomado de la Reina-Valera 1960 © Sociedades Bíblicas en América Latina, 1960. Renovado © Sociedades Bíblicas Unidas, 1988. Utilizado con permiso.',
  rights: '© 2026 Lumbre. Para uso personal. Por favor, no compartas ni revendas este archivo; si te bendijo, recomienda a otros que lo consigan.',
};

export const welcome = {
  title: 'Antes de empezar',
  paragraphs: [
    'Si tienes esta guía en tus manos, probablemente llevas tiempo preguntándote si Dios de verdad tiene a alguien para ti. Tal vez esperaste más de lo que imaginabas. Tal vez te rompieron el corazón y aprendiste a no ilusionarte. O tal vez simplemente quieres hacer las cosas bien esta vez.',
    'Queremos decirte algo con toda claridad: tu deseo de amar y recibir amor no es debilidad ni falta de fe. Dios mismo puso ese anhelo en el corazón humano. Lo que sí cambia todo es a quién le entregas ese deseo: a la ansiedad, o a Él.',
    'Esta guía tiene dos partes. En la primera vas a conocer 7 señales que distinguen a la persona que Dios prepara para ti de alguien que solo llega a llenar un vacío. Léelas despacio; no son una lista para juzgar a otros, sino un espejo para ver con claridad, y también para mirarte a ti.',
    'En la segunda parte te acompañamos durante 30 días de oración: por esa persona que todavía no conoces (o que quizá ya conoces), por ti mientras esperas, y por la relación que Dios quiere construir. Cada día tiene un versículo, una oración y un pequeño paso para hacer ese día.',
    'No necesitas hacerlo perfecto. Si un día no puedes, retoma al siguiente. Lo que importa no es la disciplina, es el corazón que vuelve.',
  ],
  howTo: [
    'Busca un momento tranquilo cada día: 5 a 10 minutos bastan.',
    'Lee el versículo en voz alta. Luego haz la oración con tus propias palabras si lo prefieres.',
    'Haz el "paso de hoy". Es pequeño a propósito.',
    'Al final de cada semana hay una página para escribir. Anota lo que Dios te muestra: dentro de unos meses, esas notas te van a sostener.',
  ],
  signature: 'Con cariño, el equipo de Lumbre',
};

export const signsIntro = {
  title: 'Parte 1',
  heading: '7 señales de la persona que Dios eligió para ti',
  text: 'Nadie es perfecto, y la persona que Dios tiene para ti tampoco lo será. Estas señales no hablan de perfección, sino de dirección: de un corazón que va hacia Dios y que, por eso, sabe amar bien. Si ves estas señales, presta atención. Si ves lo contrario una y otra vez, también.',
};

export const signs = [
  {
    title: 'Su fe es real, no decorativa',
    lead: 'No te habla de Dios para impresionarte; vive con Dios cuando nadie le ve.',
    body: [
      'Muchas personas saben decir las palabras correctas: "Dios primero", "oremos", "bendiciones". Pero la fe verdadera no se nota en el vocabulario, se nota en las decisiones. En cómo maneja su dinero, su tiempo, su enojo y sus tentaciones.',
      'La persona que Dios prepara para ti no necesita que tú le sostengas la fe. Ya tiene una relación propia con Dios, con altibajos como todos, pero real. Y eso significa que, cuando lleguen los días difíciles, no van a depender solo el uno del otro: van a tener a Alguien más grande a quien acudir juntos.',
    ],
    looks: ['Busca a Dios aunque nadie le esté mirando.', 'Sus decisiones importantes pasan por la oración.', 'Le cuesta lo mismo que a todos, pero no esconde su lucha: la lleva a Dios.'],
    alert: 'Si su fe solo aparece cuando le conviene (para conquistarte o para quedar bien), es una fe de vitrina.',
    verse: {text: 'Mas buscad primeramente el reino de Dios y su justicia, y todas estas cosas os serán añadidas.', ref: 'Mateo 6:33'},
    mirror: '¿Y tu fe? No esperes encontrar en otra persona lo que todavía no has construido con Dios.',
    question: '¿Qué decisión concreta de esta semana muestra dónde está mi fe?',
  },
  {
    title: 'Te da paz, no ansiedad',
    lead: 'Contigo no juega a desaparecer. Su presencia trae calma, no un nudo en el estómago.',
    body: [
      'Hemos confundido la intensidad con el amor. Esa montaña rusa de "hoy me escribe, mañana no", de leer mensajes cien veces, de no saber dónde estás parado o parada… eso no es pasión: es inseguridad.',
      'Cuando una relación viene de Dios, tu alma descansa. No significa que no haya emociones ni problemas, sino que no vives en alerta. Sabes qué esperar, porque esa persona es la misma hoy que ayer. Su constancia es una forma de cuidarte.',
    ],
    looks: ['Responde, aunque sea para decir que ahora no puede hablar.', 'Habla claro de sus intenciones; no te deja adivinando.', 'Después de estar juntos sientes paz, no agotamiento ni confusión.'],
    alert: 'Si la mayor parte del tiempo sientes ansiedad, celos o miedo a perder a esa persona, Dios te está mostrando algo.',
    verse: {text: 'Y la paz de Dios, que sobrepasa todo entendimiento, guardará vuestros corazones y vuestros pensamientos en Cristo Jesús.', ref: 'Filipenses 4:7'},
    mirror: 'La paz también se cuida desde tu lado: no conviertas en prueba de amor lo que es solo ansiedad tuya.',
    question: '¿He confundido alguna vez intensidad con amor? ¿Qué me enseñó?',
  },
  {
    title: 'Su amor se ve en hechos',
    lead: 'Las palabras bonitas son fáciles. La constancia, no.',
    body: [
      'Cualquiera es dulce cuando todo está en calma. El amor real se mide en los días comunes y en los días malos: cuando enfermas, cuando no tienes nada que ofrecer, cuando la conversación no es divertida.',
      'Fíjate menos en lo que promete y más en lo que hace. ¿Cumple lo pequeño? ¿Llega cuando dijo que llegaría? ¿Se acuerda de lo que te importa? El que es fiel en lo poco, lo será en lo mucho.',
    ],
    looks: ['Cumple lo que dice, también en lo pequeño.', 'Se presenta en los momentos difíciles, no solo en los divertidos.', 'Su cariño no depende de su estado de ánimo.'],
    alert: 'Promesas grandes con hechos pequeños. Mucho "te amo" y poco "aquí estoy".',
    verse: {text: 'Hijitos míos, no amemos de palabra ni de lengua, sino de hecho y en verdad.', ref: '1 Juan 3:18'},
    mirror: '¿Tus hechos acompañan tus palabras? La persona que esperas también merece a alguien constante.',
    question: '¿En qué área de mi vida digo más de lo que hago?',
  },
  {
    title: 'Honra tus límites',
    lead: 'No te presiona para ir más rápido de lo que tu corazón, o Dios, te piden.',
    body: [
      'Quien te ama de verdad no negocia con tus convicciones. Si para ti es importante esperar, ir despacio o mantener ciertos límites, la persona correcta los respeta, aunque le cueste. Y no te hace sentir culpable por tenerlos.',
      'El amor de Dios nunca empuja ni manipula. Por eso, cuando alguien te presiona, te chantajea emocionalmente o te hace sentir que "si no cedes, se va", no está mostrando amor: está mostrando lo que quiere obtener.',
    ],
    looks: ['Escucha tu "no" sin castigarte con frialdad.', 'Protege tu pureza en lugar de ponerla a prueba.', 'Te ayuda a ser fiel a lo que crees, no a abandonarlo.'],
    alert: '"Si me amaras, lo harías." Quien dice esto está midiendo tu amor con su deseo.',
    verse: {text: 'El amor es sufrido, es benigno; el amor no tiene envidia, el amor no es jactancioso, no se envanece; no hace nada indebido, no busca lo suyo.', ref: '1 Corintios 13:4-5'},
    mirror: '¿Tienes claros tus límites antes de conocer a alguien? Es mucho más fácil sostenerlos si los decidiste con Dios primero.',
    question: '¿Qué límites quiero sostener en mi próxima relación, y por qué?',
  },
  {
    title: 'Trata bien a quien no puede darle nada',
    lead: 'Mira cómo trata a su familia, al mesero, a quien no le conviene.',
    body: [
      'Todos sabemos ser amables con quien nos gusta. El verdadero carácter de una persona se ve en cómo trata a quien no le sirve para nada: a sus padres cuando ya no le dan dinero, a la persona que le atiende en un restaurante, a quien piensa distinto.',
      'Pon atención, porque así es como te va a tratar a ti cuando pase la emoción del principio. La forma en que honra a otros hoy es una ventana a cómo te va a honrar dentro de diez años.',
    ],
    looks: ['Habla con respeto de su familia, incluso cuando no se llevan bien.', 'Es amable con desconocidos, aunque nadie le esté mirando.', 'No humilla a nadie para quedar bien.'],
    alert: 'Encanto contigo, desprecio con los demás. Tarde o temprano, ese desprecio te alcanza.',
    verse: {text: 'Así que, todas las cosas que queráis que los hombres hagan con vosotros, así también haced vosotros con ellos.', ref: 'Mateo 7:12'},
    mirror: '¿Cómo tratas tú a quien no puede darte nada? Ahí también se está formando el amor que vas a dar.',
    question: '¿A quién de mi entorno puedo honrar esta semana sin esperar nada a cambio?',
  },
  {
    title: 'Te acerca a Dios, no te aleja',
    lead: 'A su lado creces: en fe, en carácter y en paz.',
    body: [
      'Una buena pregunta para cualquier relación es: "¿Desde que esta persona está en mi vida, estoy más cerca o más lejos de Dios?" No hace falta una respuesta perfecta, pero sí una dirección clara.',
      'La persona que Dios eligió para ti no compite con Dios por tu corazón. Al contrario: te anima a orar, a congregarte, a sanar, a ser mejor. Te afila como el hierro afila al hierro. Y tú haces lo mismo por esa persona.',
    ],
    looks: ['Te anima a cuidar tu relación con Dios.', 'Celebra tu crecimiento en lugar de sentirse amenazado por él.', 'Oran juntos, o al menos desean hacerlo.'],
    alert: 'Si para estar con esa persona tienes que alejarte de Dios, de tu iglesia o de quienes te aman, no es de Dios.',
    verse: {text: 'Hierro con hierro se aguza; y así el hombre aguza el rostro de su amigo.', ref: 'Proverbios 27:17'},
    mirror: '¿Eres alguien que acerca a otros a Dios? Prepárate para ser esa influencia en la vida de tu futura pareja.',
    question: '¿Las relaciones que tengo hoy me acercan o me alejan de Dios?',
  },
  {
    title: 'Sabe pedir perdón, y perdonar',
    lead: 'No busca ganar la discusión; busca cuidar la relación.',
    body: [
      'Todas las parejas tienen conflictos. La diferencia está en cómo los atraviesan. El orgullo dice "yo tengo la razón"; el amor dice "me importas más que tener la razón".',
      'La persona que Dios tiene para ti sabe decir "me equivoqué" sin excusas, y sabe soltar una ofensa sin usarla después como arma. Esa humildad es una de las señales más claras de un corazón que ha sido tocado por la gracia de Dios.',
    ],
    looks: ['Reconoce sus errores sin culpar siempre a otros.', 'No te castiga con silencio durante días.', 'Perdona de verdad: no saca el pasado en cada discusión.'],
    alert: 'Nunca es su culpa. Si nunca se equivoca, siempre te va a tocar cargar con todo.',
    verse: {text: 'Antes sed benignos unos con otros, misericordiosos, perdonándoos unos a otros, como Dios también os perdonó a vosotros en Cristo.', ref: 'Efesios 4:32'},
    mirror: '¿Te cuesta pedir perdón? Pídele a Dios que sane tu orgullo antes de que llegue esa persona.',
    question: '¿Hay alguien a quien necesito perdonar, o pedirle perdón, para estar en paz?',
  },
];

export const signsClose = {
  title: 'Una palabra sobre las señales',
  text: [
    'Quizá al leer estas señales pensaste en alguien del pasado, y te dolió. O quizá pensaste en ti, y viste áreas donde necesitas crecer. Las dos cosas están bien.',
    'Dios no te mostró esto para que vivas con miedo a equivocarte, sino para que no vuelvas a conformarte con menos de lo que Él preparó. Y mientras esa persona llega, Él está trabajando en ti con el mismo cuidado.',
  ],
};

export const prayerIntro = {
  title: 'Parte 2',
  heading: '30 días de oración por tu futura pareja',
  text: 'Durante las próximas semanas vas a orar por cuatro cosas: el corazón de esa persona, su carácter, tu propio corazón mientras esperas, y la relación que Dios quiere construir. No sabemos su nombre todavía, pero Dios sí. Cada oración es una semilla.',
};

export const weeks = [
  {
    title: 'Semana 1',
    theme: 'Por su corazón y su fe',
    days: [
      {
        title: 'Los planes de Dios',
        verse: {text: 'Porque yo sé los pensamientos que tengo acerca de vosotros, dice Jehová, pensamientos de paz, y no de mal, para daros el fin que esperáis.', ref: 'Jeremías 29:11'},
        prayer: 'Señor, hoy empiezo este camino reconociendo que Tú conoces el final de mi historia. Oro por la persona que has pensado para mí. Donde sea que esté ahora mismo, rodéala de tu paz. Que sus planes y los míos se rindan a los tuyos, porque los tuyos son de bien. Amén.',
        step: 'Escribe en una frase lo que más deseas para tu futura relación. Entrégaselo a Dios en voz alta.',
      },
      {
        title: 'Un corazón que te busca',
        verse: {text: 'Deléitate asimismo en Jehová, y él te concederá las peticiones de tu corazón.', ref: 'Salmo 37:4'},
        prayer: 'Padre, antes que cualquier otra cosa, te pido que esa persona te ame a Ti. Que su primer amor seas Tú, y que encuentre en tu presencia su lugar seguro. Y enséñame a mí a deleitarme en Ti primero, para que mis deseos se parezcan cada vez más a los tuyos. Amén.',
        step: 'Dedica 5 minutos solo a agradecer, sin pedir nada.',
      },
      {
        title: 'Confianza en lo que no ve',
        verse: {text: 'Fíate de Jehová de todo tu corazón, y no te apoyes en tu propia prudencia.', ref: 'Proverbios 3:5'},
        prayer: 'Señor, oro por la fe de mi futura pareja. Cuando no entienda lo que estás haciendo, que confíe. Cuando sus planes se caigan, que no se aparte de Ti. Y dame a mí esa misma confianza: no quiero apoyarme en mis cálculos, sino en tu fidelidad. Amén.',
        step: 'Piensa en algo que no entiendes de tu historia. Di: "Dios, aquí confío en Ti".',
      },
      {
        title: 'Un corazón limpio',
        verse: {text: 'Crea en mí, oh Dios, un corazón limpio, y renueva un espíritu recto dentro de mí.', ref: 'Salmo 51:10'},
        prayer: 'Dios, limpia el corazón de esa persona de todo lo que le aleja de Ti: heridas, rencores, hábitos que le atan. Renueva su mente y sus deseos. Y haz lo mismo conmigo. Quiero llegar a esa relación con un corazón libre, no cargando con el pasado. Amén.',
        step: 'Identifica un hábito que no quieres llevar a tu futura relación. Da hoy un paso para soltarlo.',
      },
      {
        title: 'Un corazón protegido',
        verse: {text: 'Sobre toda cosa guardada, guarda tu corazón; porque de él mana la vida.', ref: 'Proverbios 4:23'},
        prayer: 'Señor, protege el corazón de mi futura pareja. Guárdale de relaciones que le hieran y de personas que solo quieran aprovecharse. Y ayúdame a cuidar el mío: que no lo entregue a la ligera, ni por soledad ni por miedo. Que lo guarde para quien Tú has preparado. Amén.',
        step: 'Revisa una conversación o relación que hoy te quita paz. Pregúntale a Dios qué hacer con ella.',
      },
      {
        title: 'Fuerzas para esperar',
        verse: {text: 'Pero los que esperan a Jehová tendrán nuevas fuerzas; levantarán alas como las águilas; correrán, y no se cansarán; caminarán, y no se fatigarán.', ref: 'Isaías 40:31'},
        prayer: 'Padre, a veces la espera pesa. Te pido nuevas fuerzas para mí y para esa persona. Que ninguno de los dos se canse de hacer lo correcto, ni se rinda a algo menor por impaciencia. Renuévanos mientras caminamos, cada uno por su lado, hacia el encuentro que Tú preparas. Amén.',
        step: 'Haz algo hoy que te dé vida: camina, descansa, llama a alguien que te anime.',
      },
      {
        title: 'Todo a su tiempo',
        verse: {text: 'Todo lo hizo hermoso en su tiempo.', ref: 'Eclesiastés 3:11'},
        prayer: 'Señor, gracias por esta primera semana. Entrego en tus manos el tiempo: el cuándo, el cómo y el dónde. No quiero adelantarme ni quedarme atrás. Confío en que lo que Tú haces es hermoso, y que llegará en el momento justo. Amén.',
        step: 'Escribe en la página de la semana lo que Dios te mostró estos 7 días.',
      },
    ],
  },
  {
    title: 'Semana 2',
    theme: 'Por su carácter',
    days: [
      {
        title: 'Humildad',
        verse: {text: 'Oh hombre, él te ha declarado lo que es bueno, y qué pide Jehová de ti: solamente hacer justicia, y amar misericordia, y humillarte ante tu Dios.', ref: 'Miqueas 6:8'},
        prayer: 'Dios, forma en mi futura pareja un corazón humilde: que sepa reconocer cuando se equivoca, que ame la justicia y tenga compasión. Y quita de mí el orgullo que hace difícil amar. Que ninguno de los dos necesite tener siempre la razón. Amén.',
        step: 'Pide perdón hoy a alguien, aunque sea por algo pequeño.',
      },
      {
        title: 'El fruto del Espíritu',
        verse: {text: 'Mas el fruto del Espíritu es amor, gozo, paz, paciencia, benignidad, bondad, fe, mansedumbre, templanza.', ref: 'Gálatas 5:22-23'},
        prayer: 'Señor, que el carácter de esa persona se parezca al tuyo. Que haya en su vida amor, paciencia y dominio propio. No te pido a alguien perfecto, te pido a alguien en quien Tú estés trabajando. Y obra también en mí: quiero dar el mismo fruto que deseo recibir. Amén.',
        step: 'Elige uno de estos frutos y practícalo de forma intencional hoy.',
      },
      {
        title: 'Saber escuchar',
        verse: {text: 'Por esto, mis amados hermanos, todo hombre sea pronto para oír, tardo para hablar, tardo para airarse.', ref: 'Santiago 1:19'},
        prayer: 'Padre, te pido que mi futura pareja sepa escuchar, que no responda con enojo y que sus palabras construyan. Que en nuestras conversaciones haya respeto aun cuando no estemos de acuerdo. Enséñame a mí también a escuchar antes de hablar. Amén.',
        step: 'En tu próxima conversación, escucha sin interrumpir ni preparar tu respuesta.',
      },
      {
        title: 'Verdad',
        verse: {text: 'Los labios mentirosos son abominación a Jehová; pero los que hacen verdad son su contentamiento.', ref: 'Proverbios 12:22'},
        prayer: 'Señor, oro por la honestidad de esa persona. Que no tenga dobles vidas ni secretos que destruyan. Que su sí sea sí, y su no sea no. Y ayúdame a mí a ser una persona de verdad: transparente, sin máscaras, sin medias verdades. Amén.',
        step: 'Si hay algo que estás escondiendo, habla hoy con Dios de eso con total sinceridad.',
      },
      {
        title: 'Fidelidad en lo pequeño',
        verse: {text: 'El que es fiel en lo muy poco, también en lo más es fiel.', ref: 'Lucas 16:10'},
        prayer: 'Dios, que mi futura pareja sea fiel en lo pequeño: en su palabra, en su trabajo, en sus compromisos. Que su fidelidad no dependa de cómo se sienta. Y hazme fiel a mí también, para que nuestra relación tenga una base firme. Amén.',
        step: 'Cumple hoy una promesa pequeña que tenías pendiente.',
      },
      {
        title: 'Responsabilidad',
        verse: {text: 'Y todo lo que hagáis, hacedlo de corazón, como para el Señor y no para los hombres.', ref: 'Colosenses 3:23'},
        prayer: 'Señor, bendice el trabajo y los proyectos de esa persona. Que sea responsable, que haga las cosas con excelencia y con un corazón para Ti. Prepárala para construir un hogar. Y prepárame a mí, para que llegue con una vida en orden. Amén.',
        step: 'Ordena un área de tu vida (finanzas, horarios, espacio) como preparación.',
      },
      {
        title: 'Amar sin egoísmo',
        verse: {text: 'Nada hagáis por contienda o por vanagloria; antes bien con humildad, estimando cada uno a los demás como superiores a él mismo.', ref: 'Filipenses 2:3'},
        prayer: 'Padre, gracias por esta semana. Te pido que el amor de mi futura pareja no sea egoísta, que piense en otros y sepa servir. Que lo nuestro no sea una competencia, sino un equipo. Forma en los dos ese corazón que sirve. Amén.',
        step: 'Escribe en la página de la semana qué rasgo de carácter Dios está trabajando en ti.',
      },
    ],
  },
  {
    title: 'Semana 3',
    theme: 'Por ti, mientras esperas',
    days: [
      {
        title: 'Sanar las heridas',
        verse: {text: 'Él sana a los quebrantados de corazón, y venda sus heridas.', ref: 'Salmo 147:3'},
        prayer: 'Señor, hoy no oro por esa persona, oro por mí. Tú conoces cada herida que traigo: rechazos, traiciones, promesas rotas. No quiero llevarlas a mi próxima relación. Sana lo que todavía duele y venda lo que sigue abierto. Amén.',
        step: 'Nombra delante de Dios una herida del pasado. Pídele que la sane.',
      },
      {
        title: 'Una nueva historia',
        verse: {text: 'De modo que si alguno está en Cristo, nueva criatura es; las cosas viejas pasaron; he aquí todas son hechas nuevas.', ref: '2 Corintios 5:17'},
        prayer: 'Padre, gracias porque mi pasado no define mi futuro. Lo que fui y lo que viví no cancela lo que Tú quieres hacer. Hazme nueva criatura en mi forma de amar, de confiar y de elegir. Amén.',
        step: 'Escribe una frase de tu pasado que ya no quieres creer, y táchala.',
      },
      {
        title: 'Soltar lo que ya pasó',
        verse: {text: 'He aquí que yo hago cosa nueva; pronto saldrá a luz; ¿no la conoceréis?', ref: 'Isaías 43:19'},
        prayer: 'Señor, ayúdame a soltar a quien no era para mí. A veces sigo mirando atrás, esperando que vuelva lo que Tú cerraste. Hoy decido creer que estás haciendo algo nuevo. Abre mis ojos para reconocerlo cuando llegue. Amén.',
        step: 'Si guardas algo que te ata a una relación pasada (fotos, chats), pídele a Dios valor para soltarlo.',
      },
      {
        title: 'Quietud',
        verse: {text: 'Estad quietos, y conoced que yo soy Dios.', ref: 'Salmo 46:10'},
        prayer: 'Dios, calma la ansiedad que a veces me hace buscar donde no debo. Cuando sienta que se me pasa el tiempo, recuérdame que Tú tienes el control. Enséñame a estar en quietud y a encontrar mi seguridad en Ti, no en un mensaje ni en una persona. Amén.',
        step: 'Pasa 10 minutos sin el teléfono, en silencio delante de Dios.',
      },
      {
        title: 'Esperar con esperanza',
        verse: {text: 'Bueno es Jehová a los que en él esperan, al alma que le busca.', ref: 'Lamentaciones 3:25'},
        prayer: 'Señor, no quiero que la espera me amargue. Quiero esperar con esperanza, no con resignación. Mientras tanto, úsame: que mi soltería sea un tiempo fértil, de servirte, crecer y disfrutar la vida que me das hoy. Amén.',
        step: 'Haz hoy algo por alguien más: sirve, ayuda, acompaña.',
      },
      {
        title: 'Entregar la ansiedad',
        verse: {text: 'Por nada estéis afanosos, sino sean conocidas vuestras peticiones delante de Dios en toda oración y ruego, con acción de gracias.', ref: 'Filipenses 4:6'},
        prayer: 'Padre, te entrego todo lo que me preocupa sobre mi futuro: el miedo a quedarme sin pareja, a equivocarme, a que sea tarde. Lo pongo delante de Ti con gratitud, porque sé que me escuchas. Cambia mi afán por tu paz. Amén.',
        step: 'Haz una lista de tus preocupaciones sobre el amor. Al lado de cada una escribe: "Se lo entrego a Dios".',
      },
      {
        title: 'Saber quién eres',
        verse: {text: 'Te alabaré; porque formidables, maravillosas son tus obras; estoy maravillado, y mi alma lo sabe muy bien.', ref: 'Salmo 139:14'},
        prayer: 'Señor, gracias porque mi valor no depende de tener pareja. Ya soy una obra tuya, amada y completa en Ti. Que nunca me conforme con alguien que no me valore, porque Tú ya me diste un valor que nadie puede quitar. Amén.',
        step: 'Escribe en la página de la semana tres cosas que Dios dice de ti.',
      },
    ],
  },
  {
    title: 'Semana 4',
    theme: 'Por la relación que vendrá',
    days: [
      {
        title: 'Mejor juntos',
        verse: {text: 'Mejores son dos que uno; porque tienen mejor paga de su trabajo.', ref: 'Eclesiastés 4:9'},
        prayer: 'Dios, oro por la relación que vas a formar. Que seamos un equipo que se levanta mutuamente, que suma y no resta. Que juntos podamos hacer más por tu reino que cada uno por su lado. Amén.',
        step: 'Piensa: ¿qué quiero construir en pareja que no podría construir sola o solo? Escríbelo.',
      },
      {
        title: 'Dios en el centro',
        verse: {text: 'Y si alguno prevaleciere contra uno, dos le resistirán; y cordón de tres dobleces no se rompe pronto.', ref: 'Eclesiastés 4:12'},
        prayer: 'Señor, quiero que seas el tercer hilo de nuestra relación. Que no seamos dos personas tratando de sostenerse, sino dos personas sostenidas por Ti. Cuando vengan los ataques, que estemos firmes porque Tú estás en el centro. Amén.',
        step: 'Decide hoy una costumbre espiritual que quieres tener en pareja (orar juntos, congregarse…).',
      },
      {
        title: 'Caminar en acuerdo',
        verse: {text: '¿Andarán dos juntos, si no estuvieren de acuerdo?', ref: 'Amós 3:3'},
        prayer: 'Padre, que la persona que tienes para mí comparta mi fe y mi dirección. Que estemos de acuerdo en lo importante: en Ti, en nuestros valores, en el tipo de hogar que queremos. Dame claridad para no unirme a alguien que va hacia otro lugar. Amén.',
        step: 'Escribe tus 3 valores no negociables para una relación.',
      },
      {
        title: 'Paciencia en el amor',
        verse: {text: 'Con toda humildad y mansedumbre, soportándoos con paciencia los unos a los otros en amor.', ref: 'Efesios 4:2'},
        prayer: 'Señor, prepara nuestros corazones para tenernos paciencia. Vamos a llegar con defectos, historias y costumbres distintas. Danos la humildad para aceptarnos y la paciencia para crecer juntos sin rendirnos en lo primero que cueste. Amén.',
        step: 'Practica hoy la paciencia con alguien que normalmente te desespera.',
      },
      {
        title: 'Vestirse de amor',
        verse: {text: 'Y sobre todas estas cosas vestíos de amor, que es el vínculo perfecto.', ref: 'Colosenses 3:14'},
        prayer: 'Dios, que nuestro amor no sea solo un sentimiento, sino una decisión de cada día. Cuando la emoción baje, que sigamos eligiéndonos. Enséñanos a amar como Tú amas: con fidelidad, con ternura y para siempre. Amén.',
        step: 'Escribe una carta corta a tu futura pareja. Guárdala para dársela algún día.',
      },
      {
        title: 'Honrarse mutuamente',
        verse: {text: 'Amaos los unos a los otros con amor fraternal; en cuanto a honra, prefiriéndoos los unos a los otros.', ref: 'Romanos 12:10'},
        prayer: 'Padre, que en nuestra relación haya honra: en cómo nos hablamos, en cómo hablamos el uno del otro, en público y en privado. Que nunca nos humillemos, sino que cada uno busque hacer brillar al otro. Amén.',
        step: 'Habla bien de alguien hoy cuando no esté presente.',
      },
      {
        title: 'Una casa que te sirve',
        verse: {text: 'Pero yo y mi casa serviremos a Jehová.', ref: 'Josué 24:15'},
        prayer: 'Señor, desde ahora te consagro el hogar que vamos a formar. Que sea un lugar de paz, de fe y de amor; que nuestros hijos, si nos los das, te conozcan por lo que ven en nosotros. Que nuestra casa te sirva. Amén.',
        step: 'Escribe en la página de la semana cómo imaginas el hogar que Dios te va a dar.',
      },
      {
        title: 'Encomendar el camino',
        verse: {text: 'Encomienda a Jehová tus obras, y tus pensamientos serán afirmados.', ref: 'Proverbios 16:3'},
        prayer: 'Dios, encomiendo en tus manos cada paso: el primer encuentro, las conversaciones, las decisiones. Afirma lo que viene de Ti y cierra con claridad lo que no. No quiero forzar puertas; quiero caminar por las que Tú abras. Amén.',
        step: 'Pídele a Dios una señal de paz para tus próximas decisiones sentimentales.',
      },
      {
        title: 'Todo obra para bien',
        verse: {text: 'Y sabemos que a los que aman a Dios, todas las cosas les ayudan a bien, esto es, a los que conforme a su propósito son llamados.', ref: 'Romanos 8:28'},
        prayer: 'Señor, gracias por estos 30 días. Gracias porque nada de mi historia se desperdicia: ni las lágrimas, ni la espera, ni las puertas cerradas. Todo lo estás usando para bien. Pongo en tus manos a la persona que elegiste para mí, y me pongo yo también. Hágase tu voluntad. Amén.',
        step: 'Vuelve a leer lo que escribiste el día 1. Agradece lo que Dios ya cambió en ti.',
      },
    ],
  },
];

export const closing = {
  title: 'Mientras esperas',
  paragraphs: [
    'Terminaste los 30 días, pero la oración no termina aquí. Puedes volver a empezar cuando quieras: muchas personas repiten esta guía cada temporada y descubren cosas nuevas cada vez.',
    'Recuerda: la espera no es un castigo, es protección. Lo que llega rápido por ansiedad, siempre cobra la paz después. Lo que Dios prepara llega a su tiempo, y llega completo.',
    'Y no tienes que esperar en soledad. En nuestra comunidad compartimos cada semana una palabra para tu corazón, oraciones y nuevos recursos.',
  ],
  community: 'Únete a la comunidad Lumbre en WhatsApp',
  /** Pega aquí el enlace del canal de WhatsApp: el recuadro se vuelve un botón que se puede tocar en el PDF. */
  whatsappUrl: '',
  communityNote: 'Busca el enlace en nuestro perfil o en el primer comentario de nuestros videos.',
  blessing: {text: 'Jehová te bendiga, y te guarde; Jehová haga resplandecer su rostro sobre ti, y tenga de ti misericordia.', ref: 'Números 6:24-25'},
};

/** Preguntas de la página para escribir al final de cada semana. */
export const journalPrompts = [
  ['¿Qué me mostró Dios esta semana?', '¿Qué oración sentí más cerca de mi corazón?', 'Una cosa que quiero recordar:'],
  ['¿Qué rasgo de carácter está trabajando Dios en mí?', '¿Qué cambié esta semana, aunque sea poco?', 'Una cosa que quiero recordar:'],
  ['¿Qué solté esta semana?', '¿Qué dice Dios de mí?', 'Una cosa que quiero recordar:'],
  ['¿Cómo imagino el hogar que Dios me va a dar?', '¿Qué es diferente en mí desde el día 1?', 'Una cosa que quiero recordar:'],
];
