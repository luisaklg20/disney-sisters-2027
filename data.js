/* Disney Sisters Adventure 2027 — datos del viaje: un día por parque, con dos opciones de fechas.
   Coordenadas: api.themeparks.wiki (consultado 21 dic 2026). Esperas, duraciones e intensidad: estimaciones.
   Claves: k tipo · p parque · l zona · t prioridad (1 imprescindible, 2 recomendada, 3 opcional)
   w espera típica (min) · d duración (min) · i intensidad 1-5 · f avisos (o oscuridad, c caídas, b movimientos bruscos,
   a agua, s sonidos fuertes, g giros, v alturas) · h altura mínima (pulgadas) · ll Lightning Lane (m Multi Pass, s Single Pass)
   cl fechas de cierre [desde, hasta] · st v = por verificar · alt alternativas */
var TRIP = { tz: 'America/Los_Angeles' }; // date, p y hours se completan en app.js según la opción y el día elegidos
/* wm: multiplicador ESTIMADO de las filas normales según la afluencia prevista. Horas en minutos desde medianoche. */
var TRIPS = {
  dic: { name: '28 y 29 dic', long: 'lunes 28 y martes 29 de diciembre de 2026', wm: 1.5,
    crowd: 'Semana de más gente del año. Las filas del plan ya van aumentadas un 50 % (estimación).',
    days: [{ date: '2026-12-28', p: 'dca', label: 'lunes 28 de diciembre', hours: [480, 1380] }, { date: '2026-12-29', p: 'dl', label: 'martes 29 de diciembre', hours: [480, 1440] }] },
  ene: { name: '3 y 4 ene', long: 'domingo 3 y lunes 4 de enero de 2027', wm: 1,
    crowd: 'Afluencia prevista de media a alta: menos gente que en la semana de Año Nuevo. El 4 de enero cierran Snow White y Pinocchio.',
    days: [{ date: '2027-01-03', p: 'dca', label: 'domingo 3 de enero', hours: [480, 1320] }, { date: '2027-01-04', p: 'dl', label: 'lunes 4 de enero', hours: [480, 1380] }] }
};

var LANDS = {
  main: ['Main Street, U.S.A.', 'dl'], adv: ['Adventureland', 'dl'], nos: ['New Orleans Square', 'dl'],
  bayou: ['Bayou Country', 'dl'], front: ['Frontierland', 'dl'], fant: ['Fantasyland', 'dl'],
  toon: ["Mickey's Toontown", 'dl'], tomo: ['Tomorrowland', 'dl'], swge: ["Star Wars: Galaxy's Edge", 'dl'],
  bvs: ['Buena Vista Street', 'dca'], holly: ['Hollywood Land', 'dca'], aven: ['Avengers Campus', 'dca'],
  cars: ['Cars Land', 'dca'], sfs: ['San Fransokyo Square', 'dca'], pier: ['Pixar Pier', 'dca'],
  pgp: ['Paradise Gardens Park', 'dca'], griz: ['Grizzly Peak', 'dca'],
  harbor: ['Harbor Blvd', 'out']
};

var POIS = [
/* ---------- Disneyland Park: atracciones ---------- */
{id:'rise',k:'ride',p:'dl',l:'swge',n:'Star Wars: Rise of the Resistance',es:'Aventura cinematográfica: te captura la Primera Orden y escapas en un vehículo sin rieles. Varias salas y efectos.',lat:33.813859,lng:-117.923079,t:1,w:60,d:18,i:3,f:'ocbs',h:40,ll:'s',alt:['falcon','btmr']},
{id:'mmrr',k:'ride',p:'dl',l:'toon',n:"Mickey & Minnie's Runaway Railway",es:'Entras en una caricatura de Mickey a bordo de un tren sin rieles. Colorida y divertida.',lat:33.815507,lng:-117.91839,t:1,w:45,d:5,i:2,f:'os',ll:'m',alt:['roger','small']},
{id:'small',k:'ride',p:'dl',l:'fant',n:'"it\'s a small world" Holiday',es:'Paseo en bote con versión navideña: villancicos, decoración y miles de luces en la fachada al anochecer. Música constante.',lat:33.8144,lng:-117.917782,t:1,w:30,d:14,i:1,f:'',ll:'m',nav:1,note:'Versión navideña confirmada hasta el 24 de enero de 2027.',alt:['storybook','alice']},
{id:'pirates',k:'ride',p:'dl',l:'nos',n:'Pirates of the Caribbean',es:'Recorrido en barco entre piratas. Dos bajadas cortas en la oscuridad y cañonazos.',lat:33.811387,lng:-117.920819,t:1,w:25,d:15,i:2,f:'ocas',alt:['hmh','jungle']},
{id:'space',k:'ride',p:'dl',l:'tomo',n:'Space Mountain',es:'Montaña rusa bajo techo en oscuridad casi total, con música a volumen alto.',lat:33.811548,lng:-117.917056,t:1,w:50,d:3,i:4,f:'obs',h:40,ll:'m',alt:['startours','buzz']},
{id:'indy',k:'ride',p:'dl',l:'adv',n:'Indiana Jones Adventure',es:'Jeep por un templo maldito. Movimientos muy bruscos, oscuridad y efectos ruidosos.',lat:33.81130552,lng:-117.9203269,t:1,w:45,d:4,i:4,f:'obs',h:46,ll:'m',alt:['jungle','pirates']},
{id:'hmh',k:'ride',p:'dl',l:'nos',n:'Haunted Mansion Holiday',es:'La mansión embrujada decorada por Jack Skellington. Oscura, con sobresaltos sonoros suaves.',lat:33.811656,lng:-117.921873,t:1,w:45,d:9,i:2,f:'os',ll:'m',nav:1,note:'Versión navideña confirmada hasta el 10 de enero de 2027.',alt:['pirates','pooh']},
{id:'btmr',k:'ride',p:'dl',l:'front',n:'Big Thunder Mountain Railroad',es:'Montaña rusa del Viejo Oeste en un tren minero. Curvas rápidas y túneles, sin grandes caídas.',lat:33.8124773145,lng:-117.9203568914,t:1,w:35,d:4,i:3,f:'obs',h:40,ll:'m',alt:['marktwain','pirates']},
{id:'peterpan',k:'ride',p:'dl',l:'fant',n:"Peter Pan's Flight",es:'Vuelo suave en un barco pirata sobre Londres y Nunca Jamás. Fila larga casi todo el día.',lat:33.8131949042,lng:-117.9188762605,t:2,w:40,d:3,i:1,f:'o',alt:['alice','toad']},
{id:'teaparty',k:'ride',p:'dl',l:'fant',n:'Mad Tea Party',es:'Tazas giratorias: ustedes controlan cuánto giran.',lat:33.8135273725,lng:-117.9184149206,t:2,w:10,d:2,i:3,f:'g',alt:['carrousel','dumbo']},
{id:'buzz',k:'ride',p:'dl',l:'tomo',n:'Buzz Lightyear Astro Blasters',es:'Competencia de disparos láser entre ustedes. Tranquila, con luces de neón.',lat:33.812204,lng:-117.917806,t:2,w:20,d:5,i:1,f:'os',ll:'m',alt:['startours','astro']},
{id:'railroad',k:'ride',p:'dl',l:'main',n:'Disneyland Railroad',es:'Vuelta completa al parque en tren de vapor: unos 20 minutos sentadas. Ideal para descansar. Tiene un tramo oscuro con dinosaurios.',lat:33.809998,lng:-117.918989,t:2,w:15,d:20,i:1,f:'os',note:'Estaciones en Main Street, New Orleans Square, Toontown y Tomorrowland. Abierto en sus fechas; cierra desde el 18 de enero.',alt:['monorail','marktwain']},
{id:'matterhorn',k:'ride',p:'dl',l:'fant',n:'Matterhorn Bobsleds',es:'Trineos por una montaña nevada. Recorrido muy brusco y rugidos del Yeti.',lat:33.813453,lng:-117.91782,t:2,w:40,d:3,i:4,f:'obs',h:42,ll:'m',alt:['alice','storybook']},
{id:'falcon',k:'ride',p:'dl',l:'swge',n:'Millennium Falcon: Smugglers Run',es:'Simulador: pilotan el Halcón Milenario en equipo (pilotos, artilleras, ingenieras).',lat:33.814867,lng:-117.921379,t:2,w:40,d:5,i:3,f:'obs',h:38,ll:'m',alt:['rise','startours']},
{id:'startours',k:'ride',p:'dl',l:'tomo',n:'Star Tours – The Adventures Continue',es:'Simulador 3D con viajes distintos cada vez por la galaxia.',lat:33.811997,lng:-117.917978,t:2,w:25,d:5,i:3,f:'obs',h:40,ll:'m',alt:['buzz','space']},
{id:'tiana',k:'ride',p:'dl',l:'bayou',n:"Tiana's Bayou Adventure",es:'Paseo en tronco con música de La princesa y el sapo y una caída final de unos 15 metros. Te mojas: en enero puede hacer frío.',lat:33.812245,lng:-117.922802,t:2,w:35,d:11,i:4,f:'ocas',h:40,ll:'m',alt:['pooh','hmh']},
{id:'jungle',k:'ride',p:'dl',l:'adv',n:'Jungle Cruise',es:'Paseo en bote por la selva con un guía que cuenta chistes (en inglés).',lat:33.81144,lng:-117.920092,t:2,w:30,d:8,i:1,f:'',alt:['tiki','treehouse']},
{id:'tiki',k:'ride',p:'dl',l:'adv',n:"Walt Disney's Enchanted Tiki Room",es:'Show bajo techo con aves que cantan. Sentadas y con aire acondicionado; hay un momento de truenos.',lat:33.811829,lng:-117.919569,t:3,w:10,d:15,i:1,f:'os'},
{id:'roger',k:'ride',p:'dl',l:'toon',n:"Roger Rabbit's Car Toon Spin",es:'Taxi que gira por una caricatura a oscuras.',lat:33.815204,lng:-117.918085,t:3,w:25,d:4,i:2,f:'ogs',ll:'m'},
{id:'gadget',k:'ride',p:'dl',l:'toon',n:"Chip 'n' Dale's GADGETcoaster",es:'Mini montaña rusa de un minuto.',lat:33.815296,lng:-117.919157,t:3,w:20,d:1,i:2,f:'b',h:35},
{id:'alice',k:'ride',p:'dl',l:'fant',n:'Alice in Wonderland',es:'Recorrido en oruga por el País de las Maravillas.',lat:33.8133130163,lng:-117.9182459414,t:3,w:25,d:4,i:1,f:'o'},
{id:'toad',k:'ride',p:'dl',l:'fant',n:"Mr. Toad's Wild Ride",es:'Auto antiguo a toda prisa por Londres. Oscuro y con ruidos repentinos.',lat:33.8133812161,lng:-117.9187763289,t:3,w:25,d:2,i:2,f:'obs'},
{id:'dumbo',k:'ride',p:'dl',l:'fant',n:'Dumbo the Flying Elephant',es:'Elefantes voladores que suben y bajan.',lat:33.8136094534,lng:-117.9188292111,t:3,w:20,d:2,i:1,f:'v'},
{id:'carrousel',k:'ride',p:'dl',l:'fant',n:'King Arthur Carrousel',es:'Carrusel clásico detrás del castillo.',lat:33.813474,lng:-117.918974,t:3,w:5,d:2,i:1,f:''},
{id:'casey',k:'ride',p:'dl',l:'fant',n:'Casey Jr. Circus Train',es:'Trencito de circo sobre las miniaturas de Storybook Land.',lat:33.8137301217,lng:-117.9191704019,t:3,w:15,d:4,i:1,f:''},
{id:'storybook',k:'ride',p:'dl',l:'fant',n:'Storybook Land Canal Boats',es:'Bote tranquilo entre casas en miniatura de los cuentos.',lat:33.8136306683,lng:-117.9182008987,t:3,w:20,d:7,i:1,f:''},
{id:'castlewalk',k:'ride',p:'dl',l:'fant',n:'Sleeping Beauty Castle Walkthrough',es:'Recorrido a pie dentro del castillo con escenas de La Bella Durmiente. Escaleras estrechas y poca luz.',lat:33.812912,lng:-117.919078,t:3,w:5,d:10,i:1,f:'o'},
{id:'pooh',k:'ride',p:'dl',l:'bayou',n:'The Many Adventures of Winnie the Pooh',es:'Paseo suave en colmena por el Bosque de los Cien Acres. Casi nunca tiene fila.',lat:33.812376,lng:-117.922632,t:3,w:10,d:4,i:1,f:'o'},
{id:'astro',k:'ride',p:'dl',l:'tomo',n:'Astro Orbitor',es:'Cohetes que giran en altura a la entrada de Tomorrowland.',lat:33.812108371,lng:-117.9181900145,t:3,w:20,d:2,i:2,f:'gv'},
{id:'nemo',k:'ride',p:'dl',l:'tomo',n:'Finding Nemo Submarine Voyage',es:'Submarino real con escenas de Nemo. Espacio cerrado y estrecho.',lat:33.812618,lng:-117.916947,t:3,w:30,d:13,i:2,f:'os'},
{id:'monorail',k:'ride',p:'dl',l:'tomo',n:'Disneyland Monorail',es:'Monorriel entre Tomorrowland y Downtown Disney. Sentadas y con vista.',lat:33.812618,lng:-117.91679,t:3,w:10,d:13,i:1,f:''},
{id:'autopia',k:'ride',p:'dl',l:'tomo',n:'Autopia',es:'Autos sobre un riel guía. Para conducir sola se pide 54 pulgadas.',lat:33.8124087477,lng:-117.9165033178,t:3,w:25,d:5,i:2,f:'b',h:32,ll:'m',st:'v',note:'Cerrará a inicios de 2027 para pasar a motores eléctricos; aún sin fecha exacta. Verifiquen en la app.'},
{id:'marktwain',k:'ride',p:'dl',l:'front',n:'Mark Twain Riverboat',es:'Barco de vapor por los Rivers of America. Unos 14 minutos de paseo tranquilo.',lat:33.8122772066,lng:-117.9204627872,t:3,w:10,d:14,i:1,f:'',note:'Abierto en sus fechas; cierra del 11 al 14 de enero.'},
{id:'treehouse',k:'ride',p:'dl',l:'adv',n:'Adventureland Treehouse',es:'Casa del árbol para recorrer a pie. Muchas escaleras.',lat:33.811325,lng:-117.920585,t:3,w:0,d:10,i:1,f:'v'},
{id:'waltlife',k:'ride',p:'dl',l:'main',n:'Walt Disney – A Magical Life',es:'Show en teatro con una figura animada de Walt Disney. Sentadas, a oscuras y en calma.',lat:33.810265,lng:-117.918559,t:3,w:10,d:17,i:1,f:'o'},
{id:'bluey',k:'ride',p:'dl',l:'fant',n:"Bluey's Best Day Ever!",es:'Show en vivo en Fantasyland Theatre. Se presenta de jueves a lunes.',lat:33.814615,lng:-117.918825,t:3,w:15,d:20,i:1,f:'s'},
{id:'snowwhite',k:'ride',p:'dl',l:'fant',n:"Snow White's Enchanted Wish",es:'Recorrido de Blancanieves.',lat:33.8131664471,lng:-117.9190614653,t:3,w:0,d:2,i:1,f:'o',cl:['2027-01-04','2027-01-07'],note:'Cierra por mantenimiento del 4 al 7 de enero de 2027.'},
{id:'pinocchio',k:'ride',p:'dl',l:'fant',n:"Pinocchio's Daring Journey",es:'Recorrido de Pinocho.',lat:33.8132880704,lng:-117.9190900509,t:3,w:0,d:3,i:1,f:'o',cl:['2027-01-04','2027-01-07'],note:'Cierra por mantenimiento del 4 al 7 de enero de 2027.'},

/* ---------- Disney California Adventure: atracciones ---------- */
{id:'rsr',k:'ride',p:'dca',l:'cars',n:'Radiator Springs Racers',es:'Recorrido por escenas de Cars que termina en una carrera lado a lado al aire libre. La fila más larga del parque: vayan primero.',lat:33.8051689198,lng:-117.9186152283,t:1,w:75,d:5,i:4,f:'obs',h:40,ll:'s',alt:['luigi','mater']},
{id:'soarin',k:'ride',p:'dca',l:'griz',n:"Soarin' Across America",es:'Simulador de vuelo: te elevas frente a una pantalla gigante con viento y aromas. Suave, pero con sensación de altura.',lat:33.8082495017,lng:-117.9200000105,t:1,w:40,d:10,i:2,f:'v',h:40,ll:'m',note:'Versión actual del simulador; antes era Soarin\' Around the World.',alt:['r_redwood','grizzly']},
{id:'tsmm',k:'ride',p:'dca',l:'pier',n:'Toy Story Midway Mania!',es:'Juego 3D de puntería en carritos que giran. Compiten entre ustedes por el puntaje.',lat:33.804645,lng:-117.921839,t:1,w:40,d:7,i:2,f:'gb',ll:'m',alt:['jessie','insideout']},
{id:'incredi',k:'ride',p:'dca',l:'pier',n:'Incredicoaster',es:'Montaña rusa intensa: lanzamiento rápido, un giro completo de cabeza y túneles con música.',lat:33.8046241652,lng:-117.9207961819,t:1,w:35,d:3,i:5,f:'cbs',h:48,ll:'m',alt:['tsmm','jessie']},
{id:'guardians',k:'ride',p:'dca',l:'aven',n:'Guardians of the Galaxy – Mission: BREAKOUT!',es:'Ascensor con caídas libres repetidas, oscuridad y música a todo volumen.',lat:33.8068702058,lng:-117.9171870344,t:1,w:45,d:9,i:5,f:'ocbs',h:40,ll:'m',alt:['web','monsters']},
{id:'web',k:'ride',p:'dca',l:'aven',n:'WEB SLINGERS: A Spider-Man Adventure',es:'Juego 3D interactivo: lanzan telarañas moviendo los brazos. Sin restricción de altura.',lat:33.806651,lng:-117.918264,t:2,w:40,d:5,i:2,f:'s',ll:'m',alt:['monsters','philhar']},
{id:'mermaid',k:'ride',p:'dca',l:'pgp',n:"The Little Mermaid – Ariel's Undersea Adventure",es:'Recorrido tranquilo y musical en una concha. Casi siempre con poca fila.',lat:33.80626,lng:-117.92108,t:2,w:10,d:6,i:1,f:'o',ll:'m',alt:['zephyr','jelly']},
{id:'palaround',k:'ride',p:'dca',l:'pier',n:'Pixar Pal-A-Round',es:'Rueda panorámica con la cara de Mickey. Elijan la fila de cabinas fijas (Non-Swinging): las otras se deslizan y balancean.',lat:33.8050267246,lng:-117.922378889,t:2,w:20,d:9,i:2,f:'v',note:'Cabinas fijas: intensidad 2. Cabinas que se balancean (Swinging): intensidad 4.',alt:['insideout','jessie']},
{id:'monsters',k:'ride',p:'dca',l:'holly',n:'Monsters, Inc. Mike & Sulley to the Rescue!',es:'Recorrido suave en taxi por Monstruópolis.',lat:33.8081215045,lng:-117.9173246541,t:3,w:15,d:4,i:1,f:'o',ll:'m'},
{id:'grizzly',k:'ride',p:'dca',l:'griz',n:'Grizzly River Run',es:'Balsa redonda por rápidos. Terminas empapada: en invierno conviene solo si llevan ropa de cambio.',lat:33.807491905,lng:-117.9208812632,t:3,w:25,d:7,i:4,f:'cag',h:42,ll:'m',note:'Abierta en sus fechas; cierra desde el 11 de enero.'},
{id:'goofy',k:'ride',p:'dca',l:'pgp',n:"Goofy's Sky School",es:'Montaña rusa pequeña con curvas cerradas y secas.',lat:33.8063159054,lng:-117.922805411,t:3,w:25,d:2,i:3,f:'bv',h:42,ll:'m'},
{id:'swings',k:'ride',p:'dca',l:'pgp',n:'Silly Symphony Swings',es:'Sillas voladoras que giran en altura.',lat:33.8056182721,lng:-117.9228962027,t:3,w:10,d:2,i:3,f:'gv',h:40},
{id:'zephyr',k:'ride',p:'dca',l:'pgp',n:'Golden Zephyr',es:'Cohetes plateados que giran suavemente sobre la bahía.',lat:33.8060334617,lng:-117.9222742945,t:3,w:10,d:2,i:2,f:'gv'},
{id:'jelly',k:'ride',p:'dca',l:'pgp',n:"Jumpin' Jellyfish",es:'Paracaídas que suben y bajan despacio.',lat:33.8061414361,lng:-117.92253033,t:3,w:10,d:2,i:2,f:'v',h:40},
{id:'insideout',k:'ride',p:'dca',l:'pier',n:'Inside Out Emotional Whirlwind',es:'Giro suave en globos de colores.',lat:33.805154,lng:-117.922737,t:3,w:15,d:2,i:1,f:'g'},
{id:'jessie',k:'ride',p:'dca',l:'pier',n:"Jessie's Critter Carousel",es:'Carrusel de animales de Toy Story.',lat:33.804635558,lng:-117.9211482245,t:3,w:5,d:2,i:1,f:''},
{id:'luigi',k:'ride',p:'dca',l:'cars',n:"Luigi's Joy to the Whirl",es:'Autitos que bailan villancicos. Versión navideña.',lat:33.805534,lng:-117.918544,t:3,w:20,d:2,i:2,f:'g',h:32,nav:1},
{id:'mater',k:'ride',p:'dca',l:'cars',n:"Mater's Jingle Jamboree",es:'Tractores que dan latigazos al ritmo de canciones navideñas de Mate.',lat:33.8062447301,lng:-117.9192481607,t:3,w:20,d:2,i:2,f:'gb',h:32,nav:1},
{id:'philhar',k:'ride',p:'dca',l:'holly',n:"Mickey's PhilharMagic",es:'Película 3D con música de clásicos Disney. Sentadas en teatro; hay ráfagas de aire y gotas de agua.',lat:33.80773,lng:-117.918041,t:3,w:10,d:12,i:1,f:'os'},
{id:'turtle',k:'ride',p:'dca',l:'holly',n:'Turtle Talk with Crush',es:'Crush conversa en vivo con el público (en inglés).',lat:33.8075587653,lng:-117.9175029695,t:3,w:15,d:15,i:1,f:''},

/* ---------- Espectáculos ---------- */
{id:'sh_parade',k:'show',p:'dl',l:'main',n:'A Christmas Fantasy Parade',es:'Desfile navideño con personajes, soldados de juguete, renos y Santa al final. Dura unos 40 minutos.',lat:33.810504,lng:-117.918515,times:[915,1050],d:40,conf:'o',note:'Horario del sitio oficial: 3:15 y 5:30 p. m. El recorrido va entre "it\'s a small world" y Main Street.'},
{id:'sh_fireworks',k:'show',p:'dl',l:'main',n:'"Believe… In Holiday Magic" Fireworks',es:'Fuegos artificiales navideños con "nieve" en Main Street, frente a small world y en Rivers of America. 15 minutos. Muy ruidosos.',lat:33.8123896,lng:-117.9189732,times:[1290],d:15,conf:'o',note:'Horario del sitio oficial: 9:30 p. m. Se cancelan si hay viento.'},
{id:'sh_fantasmic',k:'show',p:'dl',l:'nos',n:'Fantasmic!',es:'Show nocturno sobre el agua con Mickey, proyecciones, fuego y un dragón. Unos 27 minutos, de pie.',lat:33.811687,lng:-117.921151,times:[1260,1350],d:27,conf:'o',note:'Horario del sitio oficial: 9:00 y 10:30 p. m. Puede cancelarse por viento o fallas.'},
{id:'sh_woc',k:'show',p:'dca',l:'pgp',n:'World of Color – Season of Light',es:'Versión navideña de World of Color: fuentes, luces y villancicos sobre la bahía. 23 minutos.',lat:33.80564575,lng:-117.9214083,times:[1260,1335],d:23,conf:'o',note:'Sitio oficial: 9:00 y 10:15 p. m. La zona reservada pide fila virtual (se abre a las 12:00 p. m. en la app). Con cupo, Disney avisa unos 45 minutos antes para entrar por el acceso azul o amarillo. Sin cupo, hay zonas libres alrededor de Paradise Bay por orden de llegada.'},
{id:'sh_winter',k:'show',p:'dl',l:'fant',n:'Wintertime Enchantment at Sleeping Beauty\'s Winter Castle',es:'El castillo se enciende con luces de hielo y nieve al anochecer. Momento breve y precioso para fotos.',lat:33.81269609,lng:-117.9189626,times:[1170,1230],d:8,conf:'t',note:'7:30 y 8:30 p. m. según varias guías de la temporada. Basta llegar 5 minutos antes.'},
{id:'sh_smalllights',k:'show',p:'dl',l:'fant',n:'"it\'s a small world" Holiday Lighting',es:'Encendido de las luces navideñas de la fachada y proyecciones cada 15 minutos después de oscurecer.',lat:33.81414244,lng:-117.9179174,times:[1020],d:5,conf:'t',note:'Encendido de la fachada a las 5:00 p. m. Después, proyecciones a las 6:15, 7:00, 8:00, 10:00 y 10:45 p. m., según una guía de la temporada.'},
{id:'sh_viva',k:'show',p:'dca',l:'holly',n:'Disney ¡Viva Navidad! Street Party',es:'Fiesta callejera con música latina, mariachi, samba y los Tres Caballeros.',lat:33.807667,lng:-117.917885,conf:'v',note:'Varias funciones al día; horario en la app.'},
{id:'sh_mickeyholiday',k:'show',p:'dca',l:'pgp',n:"Mickey's Happy Holidays",es:'Mini desfile con Mickey y sus amigos vestidos de fiesta.',lat:33.806115,lng:-117.920878,conf:'t',note:'11:15 a. m., 12:50 y 3:00 p. m. según calendario de terceros.'},
{id:'sh_bvtree',k:'show',p:'dca',l:'bvs',n:'Buena Vista Street Holiday Tree Lighting',es:'Encendido del árbol de Buena Vista Street al atardecer.',lat:33.80781,lng:-117.918845,times:[1010],d:10,conf:'v',note:'4:50 p. m. según tu lista. Confírmalo en la app esa mañana.'},

{id:'sh_mirabel',k:'show',p:'dca',l:'pgp',n:"Mirabel's Gifts of the Season",es:'Show musical en vivo con Mirabel, de Encanto, y canciones de la temporada. Al aire libre.',lat:33.80608,lng:-117.92327,times:[630,700,800,870,940],d:20,conf:'t',ap:1,note:'10:30 y 11:40 a. m.; 1:20, 2:30 y 3:40 p. m., según calendarios de terceros para diciembre. Zona de ¡Viva Navidad! en Paradise Gardens Park; confirmen lugar y hora en la app.'},
{id:'sh_spidey',k:'show',p:'dca',l:'aven',n:'The Amazing Spider-Man!',es:'Show corto de acrobacias: Spider-Man salta por encima del edificio WEB y luego baja a saludar. De pie, al aire libre.',lat:33.80665,lng:-117.91815,times:[620,650,680,710,740],d:8,conf:'t',ap:1,note:'Cada 30 minutos aproximadamente, de 9:50 a. m. a 4:20 p. m., según calendarios de terceros. Confirmen en la app.'},
{id:'sh_wakanda',k:'show',p:'dca',l:'aven',n:'Warriors of Wakanda: The Disciplines of the Dora Milaje',es:'Las guerreras de Wakanda entrenan al público con cantos y movimientos. De pie, al aire libre; hay gritos y tambores.',lat:33.80672,lng:-117.91745,times:[645,705,760,855,915,975],d:15,conf:'t',ap:1,note:'10:45 y 11:45 a. m.; 12:40, 2:15, 3:15 y 4:15 p. m., según calendarios de terceros para diciembre. Confirmen en la app.'},
{id:'vq_woc',k:'show',p:'dca',l:'pgp',n:'Fila virtual de World of Color (en la app de Disneyland)',es:'A las 12:00 p. m. en punto se abre la única fila virtual del día para la zona reservada de World of Color. Se pide desde la app de Disneyland, para las tres a la vez.',lat:33.8058,lng:-117.9209,times:[720],d:5,conf:'o',note:'A las 11:55 a. m. abran Virtual Queue en la app y comprueben que salgan las tres. A las 12:00 p. m. pulsen Join. No estén dentro de una atracción a esa hora. Es aparte de Lightning Lane.'},

/* ---------- Comida: Disneyland ---------- */
{id:'f_alien',k:'food',p:'dl',l:'tomo',n:'Alien Pizza Planet',es:'Pizza por porción, pastas y ensaladas. De lo más económico para cenar.',lat:33.8117081571,lng:-117.9168865347,pr:2,eco:1},
{id:'f_galactic',k:'food',p:'dl',l:'tomo',n:'Galactic Grill',es:'Hamburguesas, pollo y desayunos.',lat:33.812449,lng:-117.917296,pr:2,eco:1},
{id:'f_jolly',k:'food',p:'dl',l:'main',n:'Jolly Holiday Bakery Cafe',es:'Sándwiches, sopas y repostería. Famoso por el Matterhorn Macaroon y los dulces de temporada.',lat:33.8117051187,lng:-117.9193308949,pr:2,eco:1,fam:'Matterhorn Macaroon'},
{id:'f_bengal',k:'food',p:'dl',l:'adv',n:'Bengal Barbecue',es:'Brochetas a la parrilla para comer caminando.',lat:33.811555,lng:-117.920299,pr:1,eco:1,fam:'Brochetas'},
{id:'f_tiki',k:'food',p:'dl',l:'adv',n:'Tiki Juice Bar',es:'El clásico helado suave de piña.',lat:33.8118490285,lng:-117.9195771195,pr:1,fam:'Dole Whip'},
{id:'f_wagon',k:'food',p:'dl',l:'main',n:'Little Red Wagon',es:'Camioncito rojo con corn dogs recién fritos.',lat:33.8114840141,lng:-117.9186756938,pr:2,eco:1,fam:'Corn dog'},
{id:'f_refresh',k:'food',p:'dl',l:'main',n:'Refreshment Corner',es:'Hot dogs y chili con pianista en vivo.',lat:33.8114464994,lng:-117.9190483181,pr:2,eco:1},
{id:'f_rancho',k:'food',p:'dl',l:'front',n:'Rancho del Zocalo Restaurante',es:'Comida mexicana en porciones grandes; patio tranquilo.',lat:33.812463049,lng:-117.9197774827,pr:2,eco:1},
{id:'f_stagedoor',k:'food',p:'dl',l:'front',n:'Stage Door Café',es:'Pollo, pescado frito y funnel cake.',lat:33.811889,lng:-117.9203,pr:2,eco:1,fam:'Funnel cake'},
{id:'f_mint',k:'food',p:'dl',l:'nos',n:'Mint Julep Bar',es:'Beignets con forma de Mickey; en fiestas hay sabores de temporada.',lat:33.811176,lng:-117.921656,pr:1,fam:'Mickey beignets'},
{id:'f_veranda',k:'food',p:'dl',l:'nos',n:'Royal Street Veranda',es:'Sopas servidas en pan de masa madre.',lat:33.8112279116,lng:-117.9209163877,pr:2,eco:1,fam:'Sopa en pan'},
{id:'f_ronto',k:'food',p:'dl',l:'swge',n:'Ronto Roasters',es:'Wrap de salchicha y cerdo asado de Galaxy\'s Edge.',lat:33.814424,lng:-117.921484,pr:2,eco:1,fam:'Ronto Wrap'},
{id:'f_milk',k:'food',p:'dl',l:'swge',n:'Milk Stand',es:'Leche azul y verde de Star Wars, en granizado.',lat:33.814428,lng:-117.92069,pr:1,fam:'Blue Milk'},
{id:'f_redrose',k:'food',p:'dl',l:'fant',n:'Red Rose Taverne',es:'Hamburguesas, pizzas planas y el postre "Grey Stuff".',lat:33.8134853951,lng:-117.9194486939,pr:2,eco:1,fam:'Grey Stuff'},
{id:'f_gibson',k:'food',p:'dl',l:'main',n:'Gibson Girl Ice Cream Parlor',es:'Helados y sundaes en Main Street.',lat:33.8111392429,lng:-117.9190407415,pr:1,fam:'Sundae'},
{id:'f_edelweiss',k:'food',p:'dl',l:'fant',n:'Edelweiss Snacks',es:'Pierna de pavo, elote y bebidas junto al Matterhorn.',lat:33.8137108075,lng:-117.9177229106,pr:2,fam:'Pierna de pavo'},
{id:'f_daisy',k:'food',p:'dl',l:'toon',n:'Café Daisy',es:'Pizza, hot dogs y wraps en Toontown.',lat:33.81547,lng:-117.918682,pr:2,eco:1},
{id:'f_hungry',k:'food',p:'dl',l:'bayou',n:'Hungry Bear Barbecue Jamboree',es:'Barbacoa con terraza tranquila sobre el río.',lat:33.812554,lng:-117.922435,pr:2},
{id:'f_plaza',k:'food',p:'dl',l:'main',n:'Plaza Inn',es:'Famoso pollo frito. Más caro, porciones para compartir.',lat:33.8117514713,lng:-117.918622265,pr:3,fam:'Pollo frito'},
/* ---------- Comida: California Adventure ---------- */
{id:'f_cozy',k:'food',p:'dca',l:'cars',n:'Cozy Cone Motel',es:'Cinco conos con snacks distintos: churros, chili en cono de pan, helado y palomitas.',lat:33.8059658542,lng:-117.9186623791,pr:1,eco:1,fam:'Churros y Chili Cone Queso'},
{id:'f_flos',k:'food',p:'dca',l:'cars',n:"Flo's V8 Cafe",es:'Comida casera estadounidense con vista a la pista de Racers.',lat:33.8055498861,lng:-117.9189880233,pr:2},
{id:'f_auntcass',k:'food',p:'dca',l:'sfs',n:'Aunt Cass Café',es:'Sopas en pan de masa madre y platos japoneses caseros.',lat:33.8058566014,lng:-117.9200660233,pr:2,eco:1,fam:'Sopa en pan'},
{id:'f_lucky',k:'food',p:'dca',l:'sfs',n:'Lucky Fortune Cookery',es:'Platos asiáticos, bao y pollo karaage.',lat:33.8057921835,lng:-117.9198476908,pr:2,eco:1},
{id:'f_cocina',k:'food',p:'dca',l:'sfs',n:'Cocina Cucamonga Mexican Grill',es:'Tacos, burritos y birria.',lat:33.805545,lng:-117.920195,pr:2,eco:1},
{id:'f_pym',k:'food',p:'dca',l:'aven',n:'Pym Test Kitchen',es:'Comida de tamaños exagerados: pretzel gigante y sándwiches para compartir.',lat:33.806726,lng:-117.917696,pr:2,fam:'Pretzel gigante'},
{id:'f_corndog',k:'food',p:'dca',l:'pgp',n:'Corn Dog Castle',es:'Corn dogs grandes recién hechos.',lat:33.8063363272,lng:-117.9224435985,pr:2,eco:1,fam:'Corn dog'},
{id:'f_boardwalk',k:'food',p:'dca',l:'pgp',n:'Boardwalk Pizza & Pasta',es:'Pizza por porción y pastas; mesas al aire libre.',lat:33.8057925204,lng:-117.9232147336,pr:2,eco:1},
{id:'f_pgg',k:'food',p:'dca',l:'pgp',n:'Paradise Garden Grill',es:'Menú de temporada del Festival of Holidays.',lat:33.8061043985,lng:-117.9233857988,pr:2,eco:1},
{id:'f_snowman',k:'food',p:'dca',l:'pier',n:'Adorable Snowman Frosted Treats',es:'Helado suave de limón, sin lácteos.',lat:33.8051566775,lng:-117.9204788804,pr:1,fam:'Helado de limón'},
{id:'f_clarabelle',k:'food',p:'dca',l:'bvs',n:"Clarabelle's Hand-Scooped Ice Cream",es:'Helados y paletas bañadas a mano.',lat:33.807958,lng:-117.9191776264,pr:1,fam:'Paleta bañada'},
{id:'f_award',k:'food',p:'dca',l:'holly',n:'Award Wieners',es:'Hot dogs gourmet y papas.',lat:33.807735,lng:-117.918127,pr:2,eco:1},
{id:'f_smoke',k:'food',p:'dca',l:'griz',n:'Smokejumpers Grill',es:'Hamburguesas y pollo cerca de Soarin\'.',lat:33.8079285397,lng:-117.9196943785,pr:2,eco:1},
{id:'f_fiddler',k:'food',p:'dca',l:'bvs',n:'Fiddler, Fifer & Practical Cafe',es:'Starbucks del parque: café, desayuno y sándwiches.',lat:33.8078250918,lng:-117.91936303,pr:1,eco:1},
/* Fuera de los parques: siempre visible en el mapa. q = dirección para Google Maps */
{id:'f_mcd',k:'food',p:'out',l:'harbor',n:"McDonald's (Harbor Blvd)",es:'1500 S Harbor Blvd, enfrente de la entrada este del resort. A unos 10 minutos a pie de la entrada de los parques. Es el almuerzo del plan los dos días.',lat:33.8109,lng:-117.9147,pr:2,pt:'de $10 a $20',eco:1,ap:1,q:"McDonald's, 1500 S Harbor Blvd, Anaheim, CA 92802",note:'Pueden salir y volver a entrar al mismo parque el mismo día con la misma entrada. Calculen cerca de una hora entre ir, comer, pasar seguridad otra vez y volver.'},
{id:'f_lamplight',k:'food',p:'dca',l:'pier',n:'Lamplight Lounge',es:'Restaurante de Pixar Pier.',lat:33.8053994053,lng:-117.9209410699,pr:3,cl:['2027-01-04','2027-01-29'],note:'Cierra por remodelación desde el 4 de enero de 2027. Suele pedir reserva.'},

/* ---------- Fotos entre hermanas ---------- */
{id:'ph_floral',k:'photo',p:'dl',l:'main',n:'Entrada floral de Mickey',es:'El jardín con la cara de Mickey bajo la estación del tren. Mejor luz por la mañana o al atardecer.',lat:33.809998,lng:-117.918989},
{id:'ph_tree',k:'photo',p:'dl',l:'main',n:'Árbol navideño de Main Street',es:'Árbol de unos 18 metros en Town Square. De noche, con las luces encendidas.',lat:33.8105,lng:-117.918972,nav:1},
{id:'ph_castle',k:'photo',p:'dl',l:'fant',n:'Sleeping Beauty Castle',es:'El castillo con "nieve" en las torres. De día desde el puente; de noche, iluminado con Wintertime Enchantment.',lat:33.81269609,lng:-117.9189626,nav:1},
{id:'ph_small',k:'photo',p:'dl',l:'fant',n:'Fachada de "it\'s a small world" Holiday',es:'Miles de luces de colores después de oscurecer.',lat:33.81414244,lng:-117.9179174,nav:1},
{id:'ph_minnie',k:'photo',p:'dl',l:'toon',n:"Minnie's House",es:'La casa rosada de Minnie por dentro y por fuera.',lat:33.815524801,lng:-117.9189902544},
{id:'ph_falcon',k:'photo',p:'dl',l:'swge',n:'Millennium Falcon',es:'La nave a tamaño real. De noche se ilumina.',lat:33.814867,lng:-117.921379},
{id:'ph_cars',k:'photo',p:'dca',l:'cars',n:'Cars Land',es:'La calle principal de Radiator Springs con decoración navideña hecha de piezas de auto. Los neones se encienden al atardecer.',lat:33.805908,lng:-117.918787,nav:1},
{id:'ph_wheel',k:'photo',p:'dca',l:'pier',n:'Rueda de Mickey en Pixar Pier',es:'La mejor vista de la rueda es desde el otro lado de la bahía, en Paradise Gardens Park.',lat:33.80564575,lng:-117.9214083},
{id:'ph_bridge',k:'photo',p:'dca',l:'sfs',n:'Puente rojo de San Fransokyo',es:'Puente estilo Golden Gate con arcos torii de Big Hero 6.',lat:33.805683,lng:-117.920311,ap:1},
{id:'ph_bvtree',k:'photo',p:'dca',l:'bvs',n:'Árbol de Buena Vista Street',es:'Árbol navideño de estilo años 30 frente a Carthay Circle.',lat:33.80781,lng:-117.918845,nav:1},

/* ---------- Personajes ---------- */
{id:'c_mickey',k:'char',p:'dl',l:'toon',n:"Mickey's House and Meet Mickey Mouse",es:'Visita la casa de Mickey y conócelo al final del recorrido.',lat:33.8154677877,lng:-117.9191226037},
{id:'c_princess',k:'char',p:'dl',l:'fant',n:'Royal Hall (Disney Princesses)',es:'Encuentro con tres princesas en Fantasy Faire.',lat:33.812669,lng:-117.919419},
{id:'c_avengers',k:'char',p:'dca',l:'aven',n:'Avengers Headquarters',es:'Héroes de Marvel en Avengers Campus; Spider-Man hace acrobacias sobre el edificio WEB.',lat:33.806589,lng:-117.917404},
{id:'c_cars',k:'char',p:'dca',l:'cars',n:'Residents of Radiator Springs',es:'Rayo McQueen, Mate y Cruz Ramírez se turnan frente al Cozy Cone.',lat:33.805908,lng:-117.918787},
{id:'c_frozen',k:'char',p:'dca',l:'holly',n:"Anna & Elsa's Royal Welcome",es:'Anna y Elsa bajo techo en Hollywood Land.',lat:33.80755877,lng:-117.917503},
{id:'c_pals',k:'char',p:'dca',l:'bvs',n:'Disney Pals on Buena Vista Street',es:'Mickey, Minnie y amigos con ropa navideña.',lat:33.807331,lng:-117.919167},
{id:'c_santa',k:'char',p:'dca',l:'griz',n:'Santa en Redwood Creek Challenge Trail',es:'Después de Navidad suele estar Santa Goofy.',lat:33.80681,lng:-117.92153,nav:1,note:'Hasta el 6 de enero.'},

/* ---------- Descanso tranquilo ---------- */
{id:'r_opera',k:'rest',p:'dl',l:'main',n:'Opera House (Main Street)',es:'Vestíbulo amplio, fresco y silencioso con asientos y exhibición sobre Walt Disney.',lat:33.81025839377293,lng:-117.91843056689687},
{id:'r_tiki',k:'rest',p:'dl',l:'adv',n:'Jardín del Tiki Room',es:'Patio con bancas a la sombra; pueden entrar con su Dole Whip.',lat:33.811829,lng:-117.919569},
{id:'r_hungry',k:'rest',p:'dl',l:'bayou',n:'Terraza baja de Hungry Bear',es:'Mesas junto al río, lejos del paso de gente.',lat:33.812554,lng:-117.922435},
{id:'r_tom',k:'rest',p:'dl',l:'front',n:"Pirate's Lair on Tom Sawyer Island",es:'Isla con senderos y rincones callados. Cierra al atardecer.',lat:33.8116538616,lng:-117.921538353},
{id:'r_first',k:'rest',p:'dl',l:'main',n:'First Aid (Disneyland)',es:'Primeros auxilios al final de Main Street, junto a Plaza Inn. Tienen un espacio tranquilo si alguien necesita una pausa.',lat:33.8117514713,lng:-117.918622265,ap:1},
{id:'r_anim',k:'rest',p:'dca',l:'holly',n:'Animation Academy / Sorcerer\'s Workshop',es:'Edificio de animación: sala oscura con música suave, asientos y clases de dibujo.',lat:33.8075587653,lng:-117.9175029695},
{id:'r_redwood',k:'rest',p:'dca',l:'griz',n:'Redwood Creek Challenge Trail',es:'Senderos entre árboles con bancas. Abierto hasta el 6 de enero.',lat:33.8069726212,lng:-117.9213787615},
{id:'r_pgp',k:'rest',p:'dca',l:'pgp',n:'Paradise Garden Bandstand',es:'Mesas al aire libre con sombra y música en vivo suave.',lat:33.8060787798,lng:-117.9232652884},
{id:'r_bakery',k:'rest',p:'dca',l:'sfs',n:'The Bakery Tour',es:'Recorrido corto bajo techo por la panadería Boudin, con muestra de pan.',lat:33.8060995504,lng:-117.9196897202},

/* ---------- Baños (ubicación aproximada, junto al punto indicado) ---------- */
{id:'w_main',k:'wc',p:'dl',l:'main',n:'Baños junto a City Hall',es:'A la izquierda al entrar a Main Street.',lat:33.8102153073,lng:-117.9189620912,ap:1},
{id:'w_plaza',k:'wc',p:'dl',l:'main',n:'Baños junto a Plaza Inn y First Aid',es:'Al final de Main Street, lado derecho.',lat:33.8117514713,lng:-117.918622265,ap:1},
{id:'w_adv',k:'wc',p:'dl',l:'adv',n:'Baños a la entrada de Adventureland',es:'Junto al Tiki Room.',lat:33.8118490285,lng:-117.9195771195,ap:1},
{id:'w_nos',k:'wc',p:'dl',l:'nos',n:'Baños de New Orleans Square',es:'Cerca de Royal Street y la estación del tren.',lat:33.811205,lng:-117.921262,ap:1},
{id:'w_bayou',k:'wc',p:'dl',l:'bayou',n:'Baños de Hungry Bear',es:'Al fondo de Bayou Country; suelen estar vacíos.',lat:33.812554,lng:-117.922435,ap:1},
{id:'w_front',k:'wc',p:'dl',l:'front',n:'Baños junto a Rancho del Zocalo',es:'Entre Frontierland y Big Thunder.',lat:33.812463049,lng:-117.9197774827,ap:1},
{id:'w_fant',k:'wc',p:'dl',l:'fant',n:'Baños junto a Alice in Wonderland',es:'Entre Alice y el Matterhorn.',lat:33.8133130163,lng:-117.9182459414,ap:1},
{id:'w_toon',k:'wc',p:'dl',l:'toon',n:'Baños de Toontown',es:'Junto al GADGETcoaster.',lat:33.815296,lng:-117.919157,ap:1},
{id:'w_tomo',k:'wc',p:'dl',l:'tomo',n:'Baños junto a Alien Pizza Planet',es:'Al lado de Space Mountain.',lat:33.8117081571,lng:-117.9168865347,ap:1},
{id:'w_swge',k:'wc',p:'dl',l:'swge',n:"Baños de Galaxy's Edge",es:'En el mercado, cerca de Ronto Roasters.',lat:33.814424,lng:-117.921484,ap:1},
{id:'w_bvs',k:'wc',p:'dca',l:'bvs',n:'Baños de Buena Vista Street',es:'A la entrada, junto a Chamber of Commerce (también First Aid).',lat:33.8078250918,lng:-117.91936303,ap:1},
{id:'w_holly',k:'wc',p:'dca',l:'holly',n:'Baños de Hollywood Land',es:'Junto a Award Wieners.',lat:33.807735,lng:-117.918127,ap:1},
{id:'w_aven',k:'wc',p:'dca',l:'aven',n:'Baños de Avengers Campus',es:'Cerca de Pym Test Kitchen.',lat:33.806726,lng:-117.917696,ap:1},
{id:'w_cars',k:'wc',p:'dca',l:'cars',n:'Baños de Cars Land',es:"Junto a Flo's V8 Cafe.",lat:33.8055498861,lng:-117.9189880233,ap:1},
{id:'w_sfs',k:'wc',p:'dca',l:'sfs',n:'Baños de San Fransokyo Square',es:'Detrás de Cocina Cucamonga.',lat:33.805545,lng:-117.920195,ap:1},
{id:'w_pier',k:'wc',p:'dca',l:'pier',n:'Baños de Pixar Pier',es:'Junto a Toy Story Midway Mania!',lat:33.804645,lng:-117.921839,ap:1},
{id:'w_pgp',k:'wc',p:'dca',l:'pgp',n:'Baños de Paradise Gardens Park',es:'Junto a Corn Dog Castle.',lat:33.8063363272,lng:-117.9224435985,ap:1},
{id:'w_griz',k:'wc',p:'dca',l:'griz',n:'Baños de Grizzly Peak',es:"Junto a Smokejumpers Grill y Soarin'.",lat:33.8079285397,lng:-117.9196943785,ap:1}
];

/* Tiendas de recuerdos (sin coordenadas verificadas: no se marcan en el mapa) */
var SHOPS = [
  ['Emporium','Disneyland · Main Street, U.S.A.','La tienda más grande del parque: ropa, orejas, peluches y artículos navideños.'],
  ['Disney Showcase y Plaza Point','Disneyland · Main Street, U.S.A.','Adornos y decoración de Navidad todo el año.'],
  ["Dok-Ondar's y Droid Depot",'Disneyland · Galaxy\'s Edge','Recuerdos de Star Wars y droides para armar (de pago).'],
  ['Elias & Co.','California Adventure · Buena Vista Street','La tienda principal de DCA.'],
  ["Ramone's House of Body Art",'California Adventure · Cars Land','Camisetas y recuerdos de Cars.'],
  ['Knick\'s Knacks','California Adventure · Pixar Pier','Artículos de películas de Pixar.'],
  ['WEB Suppliers','California Adventure · Avengers Campus','Recuerdos de Spider-Man y Marvel.'],
  ['World of Disney','Downtown Disney','La más grande del resort. Abre hasta tarde: compren al salir para no cargar bolsas.']
];

/* Itinerarios: 1 = día en California Adventure, 2 = día en Disneyland Park.
   Cada parada: id del punto y ajustes (w espera prevista, d duración, fx hora fija en minutos, x se aparta primero, nt nota) */
var STRAT = { sin: 'Sin Lightning Lane', con: 'Con Lightning Lane' };
var PLANS = {
  con1: [
    ['rsr',{w:30,nt:'Seguridad a las 7:00 a. m. En cuanto escaneen las tres entradas, reserven Guardians con Lightning Lane para las tres. Al abrir, directo aquí por la fila normal. Si abre tarde, hagan Luigi o Mater y vuelvan.'}],
    ['ph_cars',{d:10}],
    ['guardians',{w:12,ll:1}],
    ['c_avengers',{d:35,nt:'Fotos en Avengers Campus. Aquí mismo: The Amazing Spider-Man! a las 10:20 a. m. y Warriors of Wakanda a las 10:45 a. m. (confirmar en la app).'}],
    ['web',{w:12,ll:1,nt:'Si la fila normal es corta, úsenla y guarden la reserva para Toy Story.'}],
    ['r_bakery',{d:20,nt:'Pausa y baño en San Fransokyo. No entren a ninguna atracción hasta pasar las 12:00 p. m.'}],
    ['vq_woc',{fx:715,d:10,nt:'11:55: abrir Virtual Queue y comprobar que salgan las tres. 12:00 p. m. en punto: Join. Guarden la función y la zona que les toque.'}],
    ['ph_bridge',{d:8}],
    ['f_mcd',{d:35,nt:'Almuerzo fuera del parque. Antes de salir, miren en la app que ninguna reserva de Lightning Lane venza antes de las 1:30 p. m. Lleven las tres entradas: al volver pasan seguridad y las escanean otra vez.'}],
    ['tsmm',{w:12,ll:1}],
    ['ph_wheel',{d:8,nt:'La mejor vista de la rueda, mientras esperan a Mirabel.'}],
    ['sh_mirabel',{fx:870,x:1,nt:'Opcional. Si prefieren seguir con las atracciones, sáltenla: también hay función a las 3:40 p. m.'}],
    ['incredi',{w:12,ll:1}],
    ['mermaid',{w:5,ll:1,x:1}],
    ['soarin',{w:12,ll:1}],
    ['r_anim',{d:30,nt:'Descanso bajo techo y con poca luz. A las 4:00 p. m. hay baile de Guardians en Avengers Campus, si les apetece.'}],
    ['sh_bvtree',{fx:1010,d:10,nt:'Busquen sitio a las 4:30 p. m. Miguel y el Mariachi: 5:15 p. m. o 6:15 p. m.'}],
    ['f_cocina',{d:45,nt:'Cena.'}],
    ['palaround',{w:20,x:1,nt:'Pidan la fila de cabinas fijas (Non-Swinging). De noche se ve la bahía iluminada.'}],
    ['mater',{w:20,x:1}],
    ['luigi',{w:15,x:1}],
    ['c_cars',{d:15,nt:'Cars Land de noche, con los neones encendidos.'}],
    ['sh_woc',{fx:1260,nt:'Vayan a la zona que indique Disney unos 45 minutos antes: 8:15 p. m. para la función de las 9:00 p. m., o 9:30 p. m. para la de las 10:15 p. m. Sin cupo, pregunten al personal en Paradise Bay 30 a 45 minutos antes.'}]
  ],
  con2: [
    ['rise',{w:40,nt:'Seguridad a las 7:00 a. m. En cuanto escaneen las tres entradas, reserven Indiana Jones con Lightning Lane para las tres. Al abrir, directo aquí por la fila normal. Si está cerrada, foto del Halcón y Smugglers Run.'}],
    ['ph_falcon',{d:8}],
    ['falcon',{w:12,ll:1,x:1}],
    ['indy',{w:12,ll:1}],
    ['pirates',{w:25}],
    ['hmh',{w:12,ll:1,nt:'Si quedan pocos turnos, reserven esta antes que Space Mountain.'}],
    ['f_mcd',{d:35,nt:'Almuerzo fuera del parque. Antes de salir, miren en la app que ninguna reserva de Lightning Lane venza antes de las 1:15 p. m. Vuelvan a la entrada a más tardar a las 1:15 p. m. para llegar al desfile.'}],
    ['btmr',{w:10,ll:1}],
    ['jungle',{w:20,x:1}],
    ['ph_castle',{d:10,nt:'Castillo de día.'}],
    ['sh_parade',{fx:915,nt:'A las 2:30 p. m. busquen sitio cerca de "it\'s a small world". Si la pierden, hay otra a las 5:30 p. m.'}],
    ['mmrr',{w:12,ll:1}],
    ['ph_minnie',{d:10}],
    ['sh_smalllights',{fx:1020,nt:'Estén listas a las 4:40 p. m. frente a la fachada.'}],
    ['small',{w:10,ll:1,x:1}],
    ['space',{w:12,ll:1}],
    ['buzz',{w:8,ll:1,x:1}],
    ['f_alien',{d:40,nt:'Cena en Tomorrowland.'}],
    ['sh_winter',{fx:1170,nt:'Luces y nieve en el castillo a las 7:30 p. m. Hay otra función a las 8:30 p. m.'}],
    ['ph_tree',{d:10,nt:'A las 8:15 p. m. busquen un sitio permitido en Main Street con vista al castillo. Foto del árbol mientras esperan.'}],
    ['sh_fireworks',{fx:1290,nt:'Al terminar, sigan juntas la ruta que indique el personal hacia Rivers of America.'}],
    ['sh_fantasmic',{fx:1350,nt:'Sujeto a espacio. Si están cansadas: Fantasmic! a las 9:00 p. m. y los fuegos desde el río.'}]
  ],
  sin1: [
    ['rsr',{w:25,nt:'Estén en la entrada a las 7:30 a. m. Al abrir, vayan directo aquí.'}],
    ['ph_cars',{d:8}],
    ['guardians',{w:30}],
    ['web',{w:40}],
    ['f_auntcass',{d:45,nt:'Almuerzo. Al lado está el puente rojo.'}],
    ['vq_woc',{fx:715,d:10,nt:'11:55: abrir Virtual Queue. 12:00 p. m. en punto: Join.'}],
    ['ph_bridge',{d:8}],
    ['soarin',{w:40}],
    ['incredi',{w:35}],
    ['tsmm',{w:40}],
    ['palaround',{w:20,nt:'Pidan la fila de cabinas fijas (Non-Swinging).'}],
    ['mermaid',{w:10}],
    ['r_anim',{d:40,nt:'Pausa larga, bajo techo y con poca luz.'}],
    ['monsters',{w:15,x:1}],
    ['philhar',{w:10}],
    ['mater',{w:20,x:1}],
    ['f_cocina',{d:45,nt:'Cena.'}],
    ['ph_bvtree',{d:10,nt:'Ya de noche, con el árbol encendido. Después queda tiempo libre: repitan su favorita, compren recuerdos o descansen antes de World of Color.'}],
    ['sh_woc',{fx:1260,nt:'Vayan a la zona que indique Disney unos 45 minutos antes de su función.'}]
  ],
  sin2: [
    ['peterpan',{w:15,nt:'Estén en la entrada a las 7:30 a. m. y vayan directo aquí al abrir.'}],
    ['alice',{w:10,x:1}],
    ['space',{w:35}],
    ['ph_castle',{d:10}],
    ['indy',{w:40}],
    ['pirates',{w:25}],
    ['f_veranda',{d:40,nt:'Almuerzo.'}],
    ['hmh',{w:45}],
    ['r_tiki',{d:20,x:1,nt:'Pausa sentadas, con un Dole Whip.'}],
    ['sh_parade',{fx:915,nt:'Busquen lugar 30 minutos antes.'}],
    ['mmrr',{w:45}],
    ['ph_minnie',{d:10}],
    ['small',{w:30,nt:'Al salir verán la fachada ya iluminada.'}],
    ['f_redrose',{d:40,nt:'Cena.'}],
    ['btmr',{w:30,x:1}],
    ['rise',{w:50}],
    ['sh_fireworks',{fx:1290,nt:'Véanlos desde Rivers of America y quédense ahí para Fantasmic!'}],
    ['sh_fantasmic',{fx:1350,nt:'Segunda función: suele haber menos gente.'}]
  ]
};

/* Avisos de hora fija por día (minutos desde medianoche, hora de Anaheim). o = opcional */
var AVISOS = {
  1: [[360,'Desayuno y salida. McDonald\'s de Harbor Blvd hacia las 6:10 a. m. si queda de camino.'],[420,'Llegar a seguridad.'],[450,'¿Ya entraron? Al escanear las tres entradas, reservar Guardians para las tres.'],
      [620,'The Amazing Spider-Man! en Avengers Campus',1],[645,'Warriors of Wakanda en Avengers Campus',1],[690,'Pausa y baño en San Fransokyo. No entrar a ninguna atracción.'],
      [715,'PRIORITARIO: abrir Virtual Queue de World of Color y comprobar que salgan las tres.'],[720,'Pulsar Join Virtual Queue ahora.'],
      [730,'Salir a almorzar a McDonald\'s. De vuelta en la entrada hacia las 1:20 p. m.'],[870,'Mirabel\'s Gifts of the Season en Paradise Gardens Park',1],[960,'Baile de Guardians (según tu lista)',1],[990,'Buscar sitio para el encendido del árbol de Buena Vista Street (4:50 p. m.).'],
      [1035,'Miguel y el Mariachi (también 6:15 p. m.)',1],[1200,'Revisar mañana: horarios, cierres y clima. Cargar los teléfonos.'],[1215,'Ir a la zona de World of Color si su función es la de las 9:00 p. m.'],[1290,'Ir a la zona de World of Color si su función es la de las 10:15 p. m.']],
  2: [[360,'Desayuno y salida. McDonald\'s de Harbor Blvd hacia las 6:10 a. m. si queda de camino.'],[420,'Llegar a seguridad.'],[450,'¿Ya entraron? Al escanear las tres entradas, reservar Indiana Jones para las tres.'],
      [705,'Salir a almorzar a McDonald\'s. De vuelta en la entrada antes de las 1:15 p. m.'],[870,'Buscar sitio cerca de "it\'s a small world" para el desfile de las 3:15 p. m.'],[1000,'Prepararse para el encendido de "it\'s a small world" (5:00 p. m.).'],[1165,'Luces del castillo a las 7:30 p. m. (otra a las 8:30 p. m.).'],
      [1215,'Buscar sitio en Main Street con vista al castillo para los fuegos de las 9:30 p. m.'],[1305,'Ir juntas a Rivers of America para Fantasmic! de las 10:30 p. m.']]
};

var MEET = ['ph_castle','ph_tree','w_plaza','ph_small','ph_falcon','ph_bvtree','ph_cars','ph_wheel','r_first'];

var LINKS = [
  ['Aplicación oficial de Disneyland (Android)','https://play.google.com/store/apps/details?id=com.disney.wdpro.dlr'],
  ['Mapas oficiales de los parques','https://disneyland.disney.go.com/maps/'],
  ['Horarios y espectáculos oficiales por día','https://disneyland.disney.go.com/park-calendars/day/'],
  ['Lightning Lane (sitio oficial)','https://disneyland.disney.go.com/lightning-lane-passes/'],
  ['Servicios para visitantes con discapacidad (DAS)','https://disneyland.disney.go.com/guest-services/guests-with-disabilities/']
];

if (typeof module !== 'undefined') module.exports = { AVISOS: AVISOS, TRIP: TRIP, TRIPS: TRIPS, LANDS: LANDS, POIS: POIS, PLANS: PLANS, MEET: MEET };
