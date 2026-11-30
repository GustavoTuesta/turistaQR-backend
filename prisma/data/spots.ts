import { getAssetUrl } from "../../src/shared/utils/s3-assets.js";

export interface SpotSeedData {
  slug: string;
  name: string;
  category: string;
  district: string;
  summary: string;
  description: string;
  latitude: number;
  longitude: number;
  coverImageUrl: string;
  galleryImages: string[];
  schedule: string;
  admissionFee: string;
  isAccessible: boolean;
  isFeatured: boolean;
  elements: {
    title: string;
    description: string;
    imageUrl?: string;
    order: number;
  }[];
  nearbyRestaurantNames?: string[];
  nearbyHotelSlugs?: string[];
}

export const spotsData: SpotSeedData[] = [
  {
    slug: "plaza-mayor-centro-historico",
    name: "Plaza Mayor y Centro Histórico de Lima",
    category: "Patrimonio Cultural",
    district: "Cercado de Lima",
    summary:
      "Núcleo fundacional de la Ciudad de los Reyes establecido en 1535 y declarado Patrimonio Cultural de la Humanidad por la UNESCO en 1991.",
    description:
      "La Plaza Mayor de Lima constituye el núcleo fundacional de la 'Ciudad de los Reyes', establecida el 18 de enero de 1535 por el conquistador español Francisco Pizarro sobre el antiguo asiento del curaca Taulichusco. Durante casi tres siglos fue el centro neurálgico del Virreinato del Perú. El 28 de julio de 1821, el libertador Don José de San Martín proclamó solemnemente la Independencia del Perú desde este espacio.",
    latitude: -12.046,
    longitude: -77.0305,
    coverImageUrl: getAssetUrl("atractivos/plaza-mayor.jpg"),
    galleryImages: [
      getAssetUrl("atractivos/catedral-de-lima.jpg"),
      getAssetUrl("atractivos/balcones-torre-tagle.jpg"),
    ],
    schedule: "Abierto las 24 horas del día. Cambio de guardia diario a las 11:45 a.m.",
    admissionFee: "Ingreso libre y gratuito a la plaza. Catedral: S/ 30.00.",
    isAccessible: true,
    isFeatured: true,
    elements: [
      {
        order: 1,
        title: "Pileta de Bronce Virreinal",
        description: "Instalada en 1651 bajo el virrey García Sarmiento de Sotomayor, coronada por el Ángel de la Fama tocando un clarín.",
      },
      {
        order: 2,
        title: "Palacio de Gobierno del Perú",
        description: "Sede del Poder Ejecutivo de la República del Perú de estilo neobarroco inaugurado en 1938.",
      },
      {
        order: 3,
        title: "Catedral Basílica de Lima",
        description: "Templo mayor erigido desde 1535 con intervenciones barrocas; custodia los restos fúnebres de Francisco Pizarro.",
      },
      {
        order: 4,
        title: "Balcones Virreinales de Cajón y Celosía",
        description: "Emblemáticos balcones tallados en madera de cedro que caracterizan la arquitectura colonial limeña.",
      },
    ],
    nearbyRestaurantNames: [
      "Bar Cordano",
      "Restaurante del Gran Hotel Bolívar",
      "Chifa Chung Yion / Salón China",
      "Huariques de la Alameda Chabuca Granda",
    ],
    nearbyHotelSlugs: [
      "gran-hotel-bolivar",
      "sheraton-lima-historic-center",
    ],
  },
  {
    slug: "convento-san-francisco-catacumbas",
    name: "Basílica y Convento de San Francisco y Catacumbas",
    category: "Patrimonio Religioso",
    district: "Cercado de Lima",
    summary:
      "Conjunto monumental barroco del siglo XVII famoso por sus impresionantes criptas subterráneas, biblioteca virreinal y claustros con azulejos sevillanos.",
    description:
      "Fundado en 1546 por la Orden Franciscana y consagrado en 1673. Destaca como obra cumbre del barroco churrigueresco y arte mudéjar en Sudamérica con arquitectura sismorresistente en quincha y bóvedas aligeradas. Bajo sus suelos yacen las célebres criptas subterráneas que sirvieron de camposanto público virreinal albergando más de 25,000 restos humanos.",
    latitude: -12.0453,
    longitude: -77.0278,
    coverImageUrl: getAssetUrl("atractivos/convento-san-francisco.jpg"),
    galleryImages: [getAssetUrl("atractivos/catacumbas.jpg")],
    schedule: "Lunes a domingo de 9:00 a.m. a 8:30 p.m.",
    admissionFee: "General: S/ 20.00 | Estudiantes: S/ 10.00 | Escolares: S/ 5.00.",
    isAccessible: true,
    isFeatured: true,
    elements: [
      {
        order: 1,
        title: "Catacumbas y Osarios Subterráneos",
        description: "Red de túneles y bóvedas funerarias históricas donde descansan más de 25,000 restos humanos.",
      },
      {
        order: 2,
        title: "Biblioteca Monumental Virreinal",
        description: "Custodia más de 25,000 volúmenes de libros raros, manuscritos e incunables del siglo XV.",
      },
      {
        order: 3,
        title: "Claustro Mayor con Azulejos Sevillanos",
        description: "Arquerías decoradas con miles de azulejos vidriados traídos de Sevilla en 1620.",
      },
    ],
    nearbyRestaurantNames: [
      "Bar Cordano",
      "Restaurante del Gran Hotel Bolívar",
      "Huariques de la Alameda Chabuca Granda",
    ],
    nearbyHotelSlugs: [
      "gran-hotel-bolivar",
      "sheraton-lima-historic-center",
    ],
  },
  {
    slug: "huaca-pucllana",
    name: "Complejo Arqueológico Huaca Pucllana",
    category: "Sitio Arqueológico",
    district: "Miraflores",
    summary:
      "Gran pirámide ceremonial y centro administrativo de la Cultura Lima (200 - 700 d.C.) construida en adobes verticales con técnica de librero antisísmico.",
    description:
      "La Huaca Pucllana fue el centro ceremonial y político más representativo del valle del Rímac edificado por la Cultura Lima. Construida mediante la técnica del 'librero' con adobes verticales que disipan la energía sísmica. Ocupada posteriormente por el Imperio Wari y el Señorío Ychsma, hoy es un modelo de puesta en valor patrimonial dentro de una metrópoli moderna.",
    latitude: -12.1111,
    longitude: -77.0336,
    coverImageUrl: getAssetUrl("atractivos/huaca-pucllana.jpg"),
    galleryImages: [getAssetUrl("atractivos/huaca-pucllana-nocturna.jpg")],
    schedule: "Miércoles a lunes 9:00 a.m. - 5:00 p.m. / Turno nocturno 6:45 p.m. - 9:00 p.m.",
    admissionFee: "Diurno: S/ 15.00 | Nocturno: S/ 17.00.",
    isAccessible: true,
    isFeatured: true,
    elements: [
      {
        order: 1,
        title: "Gran Pirámide Escalonada",
        description: "Estructura de 7 plataformas superpuestas levantadas con la técnica sismorresistente del librero.",
      },
      {
        order: 2,
        title: "Museo de Sitio Huaca Pucllana",
        description: "Exhibe ajuares funerarios, cerámicas rituales y la tumba de 'La Dama de la Máscara'.",
      },
      {
        order: 3,
        title: "Parque de Flora y Fauna Nativa",
        description: "Área con perros viringos sin pelo del Perú, camélidos andinos y huertos autóctonos.",
      },
    ],
    nearbyRestaurantNames: [
      "Restaurante Huaca Pucllana",
      "Panchita",
      "Maido",
    ],
    nearbyHotelSlugs: [
      "radisson-red-miraflores",
      "tierra-viva-miraflores-centro",
    ],
  },
  {
    slug: "malecon-miraflores-parque-del-amor",
    name: "Malecón de Miraflores y Parque del Amor",
    category: "Naturaleza y Paisaje Urbano",
    district: "Miraflores",
    summary:
      "Paseo costero sobre los acantilados de la Costa Verde con espectaculares vistas al Océano Pacífico, jardines ondulantes y la escultura 'El Beso'.",
    description:
      "El Malecón de Miraflores bordea los acantilados sobre la bahía de Lima a lo largo de más de 5 kilómetros. El Parque del Amor, inaugurado el día de San Valentín de 1993 y diseñado por Víctor Delfín, ostenta bancos de mosaico trencadís con versos de grandes poetas peruanos y la monumental escultura 'El Beso'.",
    latitude: -12.1265,
    longitude: -77.036,
    coverImageUrl: getAssetUrl("atractivos/parque-del-amor.jpg"),
    galleryImages: [
      getAssetUrl("atractivos/faro-la-marina.jpg"),
      getAssetUrl("atractivos/larcomar.jpg"),
    ],
    schedule: "Acceso público abierto las 24 horas del día.",
    admissionFee: "Ingreso libre y gratuito.",
    isAccessible: true,
    isFeatured: true,
    elements: [
      {
        order: 1,
        title: "Escultura Monumental 'El Beso'",
        description: "Obra maestra de Víctor Delfín en bronce y concreto que representa a dos amantes frente al Pacífico.",
      },
      {
        order: 2,
        title: "Faro La Marina",
        description: "Faro activo de 22 metros de altura de franjas blancas y azules, punto preferido para puestas de sol.",
      },
      {
        order: 3,
        title: "Centro Comercial Larcomar",
        description: "Complejo comercial y gastronómico de diseño vanguardista integrado en el acantilado.",
      },
    ],
    nearbyRestaurantNames: [
      "La Mar Cebichería",
      "Mangos Restaurante",
      "La Rosa Náutica",
      "Panchita",
    ],
    nearbyHotelSlugs: [
      "belmond-miraflores-park",
      "jw-marriott-hotel-lima",
      "radisson-red-miraflores",
    ],
  },
  {
    slug: "barranco-puente-de-los-suspiros",
    name: "Distrito Bohemio de Barranco y Puente de los Suspiros",
    category: "Cultura y Bohemia",
    district: "Barranco",
    summary:
      "Emblemático distrito de artistas, galerías de arte, bares de autor y el tradicional Puente de los Suspiros cruzando la Bajada de Baños.",
    description:
      "Inaugurado el 14 de febrero de 1876, el Puente de los Suspiros une los extremos de la quebrada sobre la Bajada de Baños que desciende hacia el mar. Inmortalizado por Chabuca Granda, la tradición señala que quien lo cruza aguantando la respiración cumple su deseo. Rodeado de casonas republicanas, murales urbanos y vida cultural.",
    latitude: -12.1486,
    longitude: -77.0225,
    coverImageUrl: getAssetUrl("atractivos/puente-de-los-suspiros.jpg"),
    galleryImages: [getAssetUrl("atractivos/distrito-barranco.jpg")],
    schedule: "Acceso peatonal abierto las 24 horas del día.",
    admissionFee: "Ingreso libre y gratuito.",
    isAccessible: true,
    isFeatured: true,
    elements: [
      {
        order: 1,
        title: "Puente de Madera Tradicional",
        description: "Estructura de madera de 44 metros de longitud que cruza la quebrada hacia el mar.",
      },
      {
        order: 2,
        title: "La Bajada de Baños",
        description: "Camino empedrado flanqueado por casonas históricas, talleres de arte y cafeterías.",
      },
      {
        order: 3,
        title: "Murales de Arte Urbano",
        description: "Galería al aire libre creada por célebres muralistas peruanos e internacionales.",
      },
    ],
    nearbyRestaurantNames: [
      "Isolina Taberna Peruana",
      "Central Restaurante",
      "Canta Rana",
    ],
    nearbyHotelSlugs: [
      "hotel-b-relais-chateaux",
      "casa-republica-barranco",
      "villa-barranco-ananay",
    ],
  },
  {
    slug: "museo-larco",
    name: "Museo Larco (Arte Precolombino)",
    category: "Museos y Arte Prehispánico",
    district: "Pueblo Libre",
    summary:
      "Extraordinaria colección privada de más de 5,000 años de arte precolombino en una casona virreinal con célebre galería erótica y depósitos abiertos.",
    description:
      "Fundado en 1926 por Rafael Larco Hoyle en una mansión virreinal del siglo XVIII construida sobre una pirámide preincaica. Alberga la colección de arte precolombino más completa del mundo, famosa internacionalmente por su galería de arte erótico ritual mochica y sus depósitos abiertos visitables con más de 30,000 piezas cerámicas catalogadas.",
    latitude: -12.0725,
    longitude: -77.0706,
    coverImageUrl: getAssetUrl("atractivos/museo-larco.jpg"),
    galleryImages: [getAssetUrl("atractivos/arte-moche.jpg")],
    schedule: "Lunes a domingo de 9:00 a.m. a 7:00 p.m.",
    admissionFee: "General: S/ 50.00 | Mayores de 60: S/ 35.00 | Estudiantes: S/ 25.00.",
    isAccessible: true,
    isFeatured: true,
    elements: [
      {
        order: 1,
        title: "Galería de Arte Erótico Precolombino",
        description: "Exposición de cerámicas mochicas con representaciones rituales de fertilidad cósmica y sexualidad.",
      },
      {
        order: 2,
        title: "Depósitos Abiertos Visitables",
        description: "Almacén abierto único con más de 30,000 huacos y cerámicas prehispánicas clasificadas.",
      },
      {
        order: 3,
        title: "Galería de Oro y Plata Prehispánica",
        description: "Pectorales, coronas y ajuares fúnebres de gobernantes mochicas, chimúes e incas.",
      },
    ],
    nearbyRestaurantNames: [
      "Café del Museo Larco",
      "Antigua Taberna Queirolo",
    ],
    nearbyHotelSlugs: [
      "country-club-lima-hotel",
      "sheraton-lima-historic-center",
    ],
  },
  {
    slug: "circuito-magico-del-agua",
    name: "Circuito Mágico del Agua (Parque de la Reserva)",
    category: "Entretenimiento y Recreación",
    district: "Cercado de Lima",
    summary:
      "Complejo de fuentes cibernéticas más grande del mundo en un parque público (Récord Guinness) con espectáculo nocturno multimedia de luz y sonido.",
    description:
      "Ubicado en el histórico Parque de la Reserva de 1929. En 2007 se inauguraron 13 fuentes ornamentales interactivas y cibernéticas controladas digitalmente que obtuvieron el Récord Mundial Guinness. Cada noche se presenta el espectáculo multimedia de la Fuente de la Fantasía proyectando tradiciones peruanas sobre cortinas de agua.",
    latitude: -12.0694,
    longitude: -77.0336,
    coverImageUrl: getAssetUrl("atractivos/circuito-magico.jpg"),
    galleryImages: [getAssetUrl("atractivos/parque-reserva.jpg")],
    schedule: "Lunes a domingo de 3:00 p.m. a 10:00 p.m. Shows multimedia: 7:15, 8:15 y 9:10 p.m.",
    admissionFee: "General: S/ 7.00 | Menores de 5 años: Gratis.",
    isAccessible: true,
    isFeatured: true,
    elements: [
      {
        order: 1,
        title: "Fuente de la Fantasía",
        description: "Fuente de 120 metros de longitud donde se proyectan coreografías multimedia al ritmo de música peruana.",
      },
      {
        order: 2,
        title: "Fuente Túnel de las Sorpresas",
        description: "Túnel continuo de agua de 35 metros que los visitantes cruzan bajo una bóveda cristalina.",
      },
      {
        order: 3,
        title: "Fuente Mágica",
        description: "Expulsa un chorro vertical de agua pura a más de 80 metros de altura.",
      },
    ],
    nearbyRestaurantNames: [
      "El Rincón Que No Conoces",
      "Bar Cordano",
    ],
    nearbyHotelSlugs: [
      "sheraton-lima-historic-center",
      "the-westin-lima-hotel",
    ],
  },
  {
    slug: "santuario-arqueologico-pachacamac",
    name: "Santuario Arqueológico y Museo de Pachacámac",
    category: "Sitio Arqueológico",
    district: "Lurín",
    summary:
      "Principal centro oracular y ceremonial de la costa andina durante 1,200 años, albergando el Templo del Sol inca, Acllahuasi y pirámides con rampa.",
    description:
      "Pachacámac fue el oráculo sagrado más respetado de los Andes prehispánicos, ocupado sucesivamente por las culturas Lima, Wari, Ychsma e Inca. La deidad Pachacámac era venerada como creadora del universo y señora de los sismos. Destaca el imponente Templo del Sol de cara al mar y el Acllahuasi o casa de las escogidas.",
    latitude: -12.2578,
    longitude: -76.9008,
    coverImageUrl: getAssetUrl("atractivos/santuario-pachacamac.jpg"),
    galleryImages: [getAssetUrl("atractivos/santuario-pachacamac-templo.jpg")],
    schedule: "Martes a sábado 9:00 a.m. - 5:00 p.m. / Domingos 9:00 a.m. - 4:00 p.m.",
    admissionFee: "General: S/ 15.00 | Estudiantes: S/ 5.00 | Escolares: S/ 1.00.",
    isAccessible: true,
    isFeatured: false,
    elements: [
      {
        order: 1,
        title: "Templo del Sol (Inca)",
        description: "Pirámide monumental de adobes rojos sobre una colina rocosa con vistas hacia las islas de Pachacámac.",
      },
      {
        order: 2,
        title: "Acllahuasi o Casa de las Mamaconas",
        description: "Conjunto habitacional incaico con ventanas trapezoidales y canales de agua rituales.",
      },
      {
        order: 3,
        title: "Ídolo de Pachacámac",
        description: "Escultura sagrada de madera de lúcumo tallada en dos caras exhibida en el moderno Museo de Sitio.",
      },
    ],
    nearbyRestaurantNames: [
      "El Rincón Que No Conoces",
      "Isolina Taberna Peruana",
    ],
    nearbyHotelSlugs: [
      "belmond-miraflores-park",
      "the-westin-lima-hotel",
    ],
  },
  {
    slug: "fortaleza-del-real-felipe",
    name: "Fortaleza del Real Felipe",
    category: "Patrimonio Histórico Militar",
    district: "Callao",
    summary:
      "Fortaleza abaluartada pentagonal del siglo XVIII construida para defender el virreinato de corsarios y último bastión realista en Sudamérica.",
    description:
      "Erigida a partir de 1747 tras el devastador terremoto y tsunami de 1746 para resguardar el puerto del Callao de los ataques piratas. De traza pentagonal estilo Vauban de más de 70,000 m². Fue el último reducto de la corona española en América del Sur en 1826 y escenario del Combate del 2 de Mayo de 1866.",
    latitude: -12.0628,
    longitude: -77.1492,
    coverImageUrl: getAssetUrl("atractivos/fortaleza-real-felipe.jpg"),
    galleryImages: [getAssetUrl("atractivos/puerto-callao.jpg")],
    schedule: "Martes a domingo de 9:00 a.m. a 4:00 p.m.",
    admissionFee: "General: S/ 12.00 | Estudiantes: S/ 6.00 | Escolares: S/ 3.00.",
    isAccessible: true,
    isFeatured: false,
    elements: [
      {
        order: 1,
        title: "Torreón del Rey",
        description: "Bastión fortificado de tres niveles con laberinto defensivo y baterías de cañones apuntando al puerto.",
      },
      {
        order: 2,
        title: "Torreón de la Reina",
        description: "Albergaba los polvorines subterráneos y casamatas de confinamiento militar.",
      },
      {
        order: 3,
        title: "Museo del Ejército y Parque de Cañones",
        description: "Colección al aire libre de piezas de artillería fundidas en bronce y hierro de los siglos XVII y XVIII.",
      },
    ],
    nearbyRestaurantNames: [
      "La Mar Cebichería",
      "Canta Rana",
    ],
    nearbyHotelSlugs: [
      "sheraton-lima-historic-center",
      "gran-hotel-bolivar",
    ],
  },
];
