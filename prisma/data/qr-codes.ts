export interface QrCodeSeedData {
  code: string;
  targetType: "destination" | "spot" | "route" | "gastronomy" | "service";
  targetSlug: string;
  redirectUri: string;
  plaqueLocation?: string;
}

export const qrCodesData: QrCodeSeedData[] = [
  // Destination
  {
    code: "LIMA-DEST-01",
    targetType: "destination",
    targetSlug: "lima",
    redirectUri: "/destinations/lima",
    plaqueLocation: "Módulo de Información Turística Central - Aeropuerto Internacional Jorge Chávez",
  },

  // Spots (9 spots)
  {
    code: "LIMA-SPOT-01",
    targetType: "spot",
    targetSlug: "plaza-mayor-centro-historico",
    redirectUri: "/spots/plaza-mayor-centro-historico",
    plaqueLocation: "Pedestal de la Pileta de Bronce, Plaza Mayor de Lima",
  },
  {
    code: "LIMA-SPOT-02",
    targetType: "spot",
    targetSlug: "convento-san-francisco-catacumbas",
    redirectUri: "/spots/convento-san-francisco-catacumbas",
    plaqueLocation: "Pórtico de ingreso a la Plazuela San Francisco",
  },
  {
    code: "LIMA-SPOT-03",
    targetType: "spot",
    targetSlug: "huaca-pucllana",
    redirectUri: "/spots/huaca-pucllana",
    plaqueLocation: "Boletería del Complejo Arqueológico Huaca Pucllana, Calle General Borgoño",
  },
  {
    code: "LIMA-SPOT-04",
    targetType: "spot",
    targetSlug: "malecon-miraflores-parque-del-amor",
    redirectUri: "/spots/malecon-miraflores-parque-del-amor",
    plaqueLocation: "Muro de mosaicos trencadís, Parque del Amor, Miraflores",
  },
  {
    code: "LIMA-SPOT-05",
    targetType: "spot",
    targetSlug: "barranco-puente-de-los-suspiros",
    redirectUri: "/spots/barranco-puente-de-los-suspiros",
    plaqueLocation: "Cabecera norte del Puente de los Suspiros, Jr. Ayacucho",
  },
  {
    code: "LIMA-SPOT-06",
    targetType: "spot",
    targetSlug: "museo-larco",
    redirectUri: "/spots/museo-larco",
    plaqueLocation: "Jardín de entrada a la casona virreinal, Av. Simón Bolívar 1515",
  },
  {
    code: "LIMA-SPOT-07",
    targetType: "spot",
    targetSlug: "circuito-magico-del-agua",
    redirectUri: "/spots/circuito-magico-del-agua",
    plaqueLocation: "Puerta 4 de ingreso, Parque de la Reserva",
  },
  {
    code: "LIMA-SPOT-08",
    targetType: "spot",
    targetSlug: "santuario-arqueologico-pachacamac",
    redirectUri: "/spots/santuario-arqueologico-pachacamac",
    plaqueLocation: "Explanada del Museo Nacional de Pachacámac, Lurín",
  },
  {
    code: "LIMA-SPOT-09",
    targetType: "spot",
    targetSlug: "fortaleza-del-real-felipe",
    redirectUri: "/spots/fortaleza-del-real-felipe",
    plaqueLocation: "Puerta del Perdón, Plaza Independencia, Callao",
  },

  // Routes (3 routes)
  {
    code: "LIMA-ROUTE-01",
    targetType: "route",
    targetSlug: "circuito-centro-historico",
    redirectUri: "/routes/circuito-centro-historico",
    plaqueLocation: "Inicio de Ruta: Módulo de Turismo Jr. de la Unión cdra. 3",
  },
  {
    code: "LIMA-ROUTE-02",
    targetType: "route",
    targetSlug: "circuito-costero-miraflores-barranco",
    redirectUri: "/routes/circuito-costero-miraflores-barranco",
    plaqueLocation: "Inicio de Ruta: Parapuerto de Miraflores / Parque del Amor",
  },
  {
    code: "LIMA-ROUTE-03",
    targetType: "route",
    targetSlug: "circuito-arqueologico-militar",
    redirectUri: "/routes/circuito-arqueologico-militar",
    plaqueLocation: "Inicio de Ruta: Hall de bienvenida del Museo Larco",
  },

  // Gastronomy (6 dishes)
  {
    code: "LIMA-DISH-01",
    targetType: "gastronomy",
    targetSlug: "ceviche-clasico-limeno",
    redirectUri: "/gastronomy/ceviche-clasico-limeno",
    plaqueLocation: "Placa gastronómica informativa de cevicherías aliadas",
  },
  {
    code: "LIMA-DISH-02",
    targetType: "gastronomy",
    targetSlug: "causa-rellena-limena",
    redirectUri: "/gastronomy/causa-rellena-limena",
    plaqueLocation: "Placa gastronómica informativa de tabernas tradicionales",
  },
  {
    code: "LIMA-DISH-03",
    targetType: "gastronomy",
    targetSlug: "lomo-saltado",
    redirectUri: "/gastronomy/lomo-saltado",
    plaqueLocation: "Placa gastronómica informativa de restaurantes criollos",
  },
  {
    code: "LIMA-DISH-04",
    targetType: "gastronomy",
    targetSlug: "aji-de-gallina",
    redirectUri: "/gastronomy/aji-de-gallina",
    plaqueLocation: "Placa gastronómica informativa de huariques tradicionales",
  },
  {
    code: "LIMA-DISH-05",
    targetType: "gastronomy",
    targetSlug: "anticuchos-de-corazon",
    redirectUri: "/gastronomy/anticuchos-de-corazon",
    plaqueLocation: "Placa gastronómica informativa de anticucherías",
  },
  {
    code: "LIMA-DISH-06",
    targetType: "gastronomy",
    targetSlug: "picarones-limenos",
    redirectUri: "/gastronomy/picarones-limenos",
    plaqueLocation: "Placa gastronómica informativa de dulcerías limeñas",
  },
];
