import { getAssetUrl } from "../../src/shared/utils/s3-assets.js";

export interface DishSeedData {
  slug: string;
  name: string;
  category: string;
  origin: string;
  shortDescription: string;
  fullDescription: string;
  coverImageUrl: string;
  isFeatured: boolean;
  ingredients: { name: string; isOptional?: boolean }[];
  restaurantNames: string[];
}

export interface RestaurantSeedData {
  name: string;
  address: string;
  district: string;
  latitude: number;
  longitude: number;
  priceRange: string;
  rating: number;
}

export const restaurantsData: RestaurantSeedData[] = [
  {
    name: "Isolina Taberna Peruana",
    address: "Av. San Martín 101",
    district: "Barranco",
    latitude: -12.1495,
    longitude: -77.0215,
    priceRange: "$$ - $$$",
    rating: 4.8,
  },
  {
    name: "La Mar Cebichería",
    address: "Av. Mariscal La Mar 770",
    district: "Miraflores",
    latitude: -12.1152,
    longitude: -77.0398,
    priceRange: "$$$",
    rating: 4.7,
  },
  {
    name: "Canta Rana",
    address: "Calle Génova 101",
    district: "Barranco",
    latitude: -12.148,
    longitude: -77.023,
    priceRange: "$$",
    rating: 4.6,
  },
  {
    name: "Panchita",
    address: "Calle Dos de Mayo 298",
    district: "Miraflores",
    latitude: -12.1198,
    longitude: -77.0305,
    priceRange: "$$$",
    rating: 4.7,
  },
  {
    name: "El Rincón Que No Conoces",
    address: "Calle Bernardo Alcedo 363",
    district: "Lince",
    latitude: -12.0835,
    longitude: -77.0322,
    priceRange: "$$",
    rating: 4.6,
  },
  {
    name: "Antigua Taberna Queirolo",
    address: "Av. San Martín 1090",
    district: "Pueblo Libre",
    latitude: -12.0732,
    longitude: -77.0688,
    priceRange: "$$",
    rating: 4.6,
  },
  {
    name: "Restaurante Huaca Pucllana",
    address: "Calle General Borgoño cdra. 8 s/n",
    district: "Miraflores",
    latitude: -12.1111,
    longitude: -77.0336,
    priceRange: "$$$$",
    rating: 4.8,
  },
  {
    name: "Café del Museo Larco",
    address: "Av. Simón Bolívar 1515",
    district: "Pueblo Libre",
    latitude: -12.0725,
    longitude: -77.0706,
    priceRange: "$$$",
    rating: 4.7,
  },
  {
    name: "Bar Cordano",
    address: "Jr. Áncash 202 (frente a Desamparados)",
    district: "Cercado de Lima",
    latitude: -12.0448,
    longitude: -77.0289,
    priceRange: "$$",
    rating: 4.5,
  },
  {
    name: "Astrid y Gastón",
    address: "Av. Paz Soldán 290, San Isidro",
    district: "San Isidro",
    latitude: -12.097,
    longitude: -77.0345,
    priceRange: "$$$$",
    rating: 4.9,
  },
  {
    name: "Central Restaurante",
    address: "Av. Pedro de Osma 301",
    district: "Barranco",
    latitude: -12.152,
    longitude: -77.0235,
    priceRange: "$$$$$",
    rating: 4.9,
  },
  {
    name: "Maido",
    address: "Calle San Martín 399",
    district: "Miraflores",
    latitude: -12.126,
    longitude: -77.0298,
    priceRange: "$$$$",
    rating: 4.9,
  },
  {
    name: "Restaurante del Gran Hotel Bolívar",
    address: "Jr. de la Unión 958, Plaza San Martín",
    district: "Cercado de Lima",
    latitude: -12.051,
    longitude: -77.034,
    priceRange: "$$$",
    rating: 4.6,
  },
  {
    name: "Chifa Chung Yion / Salón China",
    address: "Jr. Ucayali 744, Barrio Chino",
    district: "Cercado de Lima",
    latitude: -12.052,
    longitude: -77.026,
    priceRange: "$$",
    rating: 4.5,
  },
  {
    name: "Huariques de la Alameda Chabuca Granda",
    address: "Alameda Chabuca Granda s/n",
    district: "Cercado de Lima",
    latitude: -12.044,
    longitude: -77.03,
    priceRange: "$",
    rating: 4.7,
  },
  {
    name: "La Rosa Náutica",
    address: "Espigón 4, Circuito de Playas",
    district: "Miraflores",
    latitude: -12.132,
    longitude: -77.036,
    priceRange: "$$$$",
    rating: 4.7,
  },
  {
    name: "Mangos Restaurante",
    address: "Malecón de la Reserva 610, Larcomar",
    district: "Miraflores",
    latitude: -12.131,
    longitude: -77.03,
    priceRange: "$$$",
    rating: 4.6,
  },
];

export const dishesData: DishSeedData[] = [
  {
    slug: "ceviche-clasico-limeno",
    name: "Ceviche Clásico Limeño",
    category: "Marino",
    origin: "Costa peruana (Patrimonio Cultural Inmaterial UNESCO)",
    shortDescription:
      "Cubos de pescado blanco fresco marinados en zumo de limón recién exprimido con ají limo, cebolla roja pluma y culantro.",
    fullDescription:
      "El plato insignia de la gastronomía peruana. Heredero de la tradición culinaria moche que maceraba pescado con jugo de tumbo, fusionado con ingredientes aportados por los españoles como el limón piurano y la cebolla roja. Se sirve frío acompañado de camote glaseado, choclo tierno y canchita tostada.",
    coverImageUrl: getAssetUrl("gastronomia/ceviche-limeno.jpg"),
    isFeatured: true,
    ingredients: [
      { name: "Pescado blanco fresco (lenguado, corvina o cojinova)" },
      { name: "Limón peruano fresco recién exprimido" },
      { name: "Ají limo finamente picado" },
      { name: "Cebolla roja en corte pluma" },
      { name: "Culantro fresco picado" },
      { name: "Camote glaseado" },
      { name: "Choclo desgranado tierno" },
      { name: "Canchita serrana tostada" },
    ],
    restaurantNames: ["La Mar Cebichería", "Canta Rana", "Isolina Taberna Peruana"],
  },
  {
    slug: "causa-rellena-limena",
    name: "Causa Rellena Limeña",
    category: "Criollo",
    origin: "Lima republicana",
    shortDescription:
      "Suave puré de papa amarilla prensada con pasta de ají amarillo y limón, relleno de pollo deshilachado con palta fresca y mayonesa.",
    fullDescription:
      "Su nombre proviene de la voz quechua 'kausay' (sustento de vida). Durante las campañas de independencia y la Guerra del Pacífico, las patriotas limeñas vendían este plato 'por la causa'. Su textura aterciopelada combina la cremosidad de la papa amarilla peruana con el toque cítrico y el picor suave del ají amarillo.",
    coverImageUrl: getAssetUrl("gastronomia/causa-limena.jpg"),
    isFeatured: true,
    ingredients: [
      { name: "Papa amarilla peruana prensada" },
      { name: "Pasta de ají amarillo" },
      { name: "Zumo de limón fresco" },
      { name: "Pechuga de pollo deshilachada" },
      { name: "Palta fuerte en láminas" },
      { name: "Mayonesa artesanal" },
      { name: "Huevo duro y aceituna botija" },
    ],
    restaurantNames: ["Isolina Taberna Peruana", "Café del Museo Larco", "Antigua Taberna Queirolo"],
  },
  {
    slug: "lomo-saltado",
    name: "Lomo Saltado",
    category: "Fusión Chifa",
    origin: "Fusión peruano-cantonesa (fines del siglo XIX)",
    shortDescription:
      "Trozos de lomo de res salteados a fuego vivo en wok con cebolla, tomate, ají amarillo y salsa de soya, servido con papas fritas y arroz.",
    fullDescription:
      "Nació en las fondas del Barrio Chino de Lima de la calle Capón a fines del siglo XIX. Combina magistralmente la técnica oriental del salteado a alta temperatura en wok humeante con la carne de res, cebolla morada, ají amarillo autóctono, vinagre y salsa de soya, logrando un jugo concentrado e inolvidable.",
    coverImageUrl: getAssetUrl("gastronomia/lomo-saltado.jpg"),
    isFeatured: true,
    ingredients: [
      { name: "Lomo fino de res en tiras" },
      { name: "Cebolla roja en gajos gruesos" },
      { name: "Tomate fresco en gajos" },
      { name: "Ají amarillo en juliana" },
      { name: "Sillao (salsa de soya) y vinagre tinto" },
      { name: "Papas nativas fritas crocantes" },
      { name: "Arroz blanco graneado" },
    ],
    restaurantNames: ["Restaurante Huaca Pucllana", "Panchita", "Isolina Taberna Peruana"],
  },
  {
    slug: "aji-de-gallina",
    name: "Ají de Gallina",
    category: "Criollo",
    origin: "Lima virreinal",
    shortDescription:
      "Guiso de pechuga deshilachada en crema untuosa de ají amarillo, pan remojado en leche evaporada, queso fresco y nueces pecana.",
    fullDescription:
      "Evolución virreinal del manjar blanco medieval europeo transformado por manos cocineras afrodescendientes que incorporaron el ají amarillo peruano en lugar de azúcar. Es un guiso sedoso y reconfortante acompañado de papas cocidas, arroz graneado, aceituna negra y huevo duro.",
    coverImageUrl: getAssetUrl("gastronomia/aji-de-gallina.jpg"),
    isFeatured: true,
    ingredients: [
      { name: "Pechuga de gallina cocida y deshilachada" },
      { name: "Pasta de ají amarillo" },
      { name: "Pan francés remojado en leche evaporada" },
      { name: "Queso fresco de vaca" },
      { name: "Pecanas tostadas molidas" },
      { name: "Caldo concentrado de ave" },
      { name: "Papas sancochadas y arroz blanco" },
    ],
    restaurantNames: ["El Rincón Que No Conoces", "Antigua Taberna Queirolo", "Panchita"],
  },
  {
    slug: "anticuchos-de-corazon",
    name: "Anticuchos de Corazón",
    category: "Parrillero Criollo",
    origin: "Herencia afroperuana colonial",
    shortDescription:
      "Brochetas de corazón de res maceradas en ají panca, ajo, comino, vinagre y chicha de jora, asadas a las brasas de carbón.",
    fullDescription:
      "Plato emblemático de la tradición afroperuana. Los esclavos en la colonia recibían vísceras y crearon este adobo magistral con ají panca, comino, ajo y vinagre. Servidos humeantes ensartados en caña con papas doradas al carbón, choclo desgranado y ají de rocoto con huacatay.",
    coverImageUrl: getAssetUrl("gastronomia/anticuchos.jpg"),
    isFeatured: true,
    ingredients: [
      { name: "Corazón de res limpio y fileteado" },
      { name: "Pasta de ají panca artesanal" },
      { name: "Ajo molido, comino y orégano" },
      { name: "Vinagre tinto y chicha de jora" },
      { name: "Papas doradas a la brasa" },
      { name: "Choclo tierno en rodajas" },
      { name: "Salsa de ají rocoto con huacatay" },
    ],
    restaurantNames: ["Panchita", "Canta Rana", "El Rincón Que No Conoces"],
  },
  {
    slug: "picarones-limenos",
    name: "Picarones Limeños",
    category: "Postre Tradicional",
    origin: "Herencia afroperuana virreinal",
    shortDescription:
      "Aros dorados crujientes de masa de camote y zapallo macre fritos al instante y bañados en aromática miel de chancaca con hojas de higo.",
    fullDescription:
      "Reinterpretación mestiza de los buñuelos españoles elaborada con masa fermentada de zapallo macre y camote aromatizada con anís. Fritos a mano en abundante aceite hirviendo y servidos de inmediato cubiertos de miel tibia de chancaca aromatizada con cáscara de naranja y hojas de higo.",
    coverImageUrl: getAssetUrl("gastronomia/picarones.jpg"),
    isFeatured: true,
    ingredients: [
      { name: "Puré de zapallo macre" },
      { name: "Puré de camote amarillo" },
      { name: "Harina de trigo y levadura activa" },
      { name: "Semillas de anís" },
      { name: "Miel espesa de chancaca" },
      { name: "Hojas de higo y clavo de olor" },
      { name: "Cáscara de naranja" },
    ],
    restaurantNames: ["Panchita", "Isolina Taberna Peruana", "Bar Cordano"],
  },
];
