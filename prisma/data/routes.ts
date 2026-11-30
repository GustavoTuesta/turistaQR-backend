import { getAssetUrl } from "../../src/shared/utils/s3-assets.js";

export interface RouteSeedData {
  slug: string;
  title: string;
  difficulty: "Baja" | "Moderada" | "Alta";
  distanceKm: number;
  durationMinutes: number;
  description: string;
  coverImageUrl: string;
  googleMapsNavUrl: string;
  isFeatured: boolean;
  stops: {
    order: number;
    title: string;
    description: string;
    latitude: number;
    longitude: number;
    stopDurationMinutes: number;
    spotSlug?: string;
  }[];
}

export const routesData: RouteSeedData[] = [
  {
    slug: "circuito-centro-historico",
    title: "Ruta Patrimonial Centro Histórico de Lima",
    difficulty: "Baja",
    distanceKm: 3.5,
    durationMinutes: 180,
    description:
      "Recorrido peatonal por las joyas virreinales y republicanas de la Ciudad de los Reyes: Plaza Mayor, Catedral Basílica, Convento de San Francisco y sus Catacumbas, culminando en las fuentes iluminadas del Circuito Mágico del Agua.",
    coverImageUrl: getAssetUrl("rutas/ruta-centro-historico.jpg"),
    googleMapsNavUrl: "https://maps.google.com/?q=Plaza+Mayor+Lima",
    isFeatured: true,
    stops: [
      {
        order: 1,
        title: "Plaza Mayor y Catedral de Lima",
        description: "Inicio en el corazón fundacional de la capital frente a Palacio de Gobierno y la pileta de bronce.",
        latitude: -12.046,
        longitude: -77.0305,
        stopDurationMinutes: 60,
        spotSlug: "plaza-mayor-centro-historico",
      },
      {
        order: 2,
        title: "Basílica y Convento de San Francisco y Catacumbas",
        description: "Visita a las criptas subterráneas virreinales y claustros con azulejos sevillanos del siglo XVII.",
        latitude: -12.0453,
        longitude: -77.0278,
        stopDurationMinutes: 75,
        spotSlug: "convento-san-francisco-catacumbas",
      },
      {
        order: 3,
        title: "Circuito Mágico del Agua",
        description: "Cierre del circuito en el Parque de la Reserva con el espectáculo nocturno de fuentes cibernéticas.",
        latitude: -12.0694,
        longitude: -77.0336,
        stopDurationMinutes: 45,
        spotSlug: "circuito-magico-del-agua",
      },
    ],
  },
  {
    slug: "circuito-costero-miraflores-barranco",
    title: "Ruta Costera y Bohemia: Miraflores a Barranco",
    difficulty: "Moderada",
    distanceKm: 6.2,
    durationMinutes: 240,
    description:
      "Exploración de la costa limeña y su espíritu artístico: desde la pirámide de barro de la Huaca Pucllana y los acantilados del Parque del Amor hasta el romántico Puente de los Suspiros y las casonas bohemias de Barranco.",
    coverImageUrl: getAssetUrl("rutas/ruta-costera-miraflores.jpg"),
    googleMapsNavUrl: "https://maps.google.com/?q=Malecon+Miraflores",
    isFeatured: true,
    stops: [
      {
        order: 1,
        title: "Complejo Arqueológico Huaca Pucllana",
        description: "Exploración de la pirámide de la Cultura Lima construida con técnica sismorresistente de librero.",
        latitude: -12.1111,
        longitude: -77.0336,
        stopDurationMinutes: 75,
        spotSlug: "huaca-pucllana",
      },
      {
        order: 2,
        title: "Malecón de Miraflores y Parque del Amor",
        description: "Paseo por los acantilados de la bahía con vistas a Larcomar y la escultura 'El Beso'.",
        latitude: -12.1265,
        longitude: -77.036,
        stopDurationMinutes: 60,
        spotSlug: "malecon-miraflores-parque-del-amor",
      },
      {
        order: 3,
        title: "Distrito Bohemio de Barranco y Puente de los Suspiros",
        description: "Caminata por la Bajada de Baños, murales de arte contemporáneo y casonas republicanas.",
        latitude: -12.1486,
        longitude: -77.0225,
        stopDurationMinutes: 90,
        spotSlug: "barranco-puente-de-los-suspiros",
      },
    ],
  },
  {
    slug: "circuito-arqueologico-militar",
    title: "Ruta de Civilizaciones y Fortalezas: Del Santuario al Puerto",
    difficulty: "Moderada",
    distanceKm: 28.0,
    durationMinutes: 360,
    description:
      "Viaje panorámico a través de milenios de historia: la inigualable colección precolombina del Museo Larco en Pueblo Libre, el poderío militar virreinal de la Fortaleza del Real Felipe en el Callao, y el místico Santuario de Pachacámac frente al océano.",
    coverImageUrl: getAssetUrl("rutas/ruta-arqueologica-pachacamac.jpg"),
    googleMapsNavUrl: "https://maps.google.com/?q=Museo+Larco+Lima",
    isFeatured: true,
    stops: [
      {
        order: 1,
        title: "Museo Larco",
        description: "Visita a los depósitos visitables y la afamada galería erótica prehispánica.",
        latitude: -12.0725,
        longitude: -77.0706,
        stopDurationMinutes: 120,
        spotSlug: "museo-larco",
      },
      {
        order: 2,
        title: "Fortaleza del Real Felipe",
        description: "Recorrido por los torreones abaluartados, casamatas históricas y museo militar del puerto del Callao.",
        latitude: -12.0628,
        longitude: -77.1492,
        stopDurationMinutes: 120,
        spotSlug: "fortaleza-del-real-felipe",
      },
      {
        order: 3,
        title: "Santuario Arqueológico de Pachacámac",
        description: "Peregrinaje al antiguo oráculo andino, Templo del Sol incaico y Acllahuasi en Lurín.",
        latitude: -12.2578,
        longitude: -76.9008,
        stopDurationMinutes: 120,
        spotSlug: "santuario-arqueologico-pachacamac",
      },
    ],
  },
];
