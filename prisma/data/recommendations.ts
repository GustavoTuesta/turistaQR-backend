export interface RecommendationSeedData {
  authorName: string;
  placeName: string;
  message: string;
  imageUrls: string[];
  status?: string;
}

export const recommendationsData: RecommendationSeedData[] = [
  {
    authorName: "Mariana P.",
    placeName: "Puente de los Suspiros",
    message: "Imperdible cruzar el puente al atardecer y bajar por la Bajada de Baños hacia el mar. Hay excelentes puestos de anticuchos y picarones tradicionales cerca.",
    imageUrls: ["recommendations/barranco-bridge.jpg"],
    status: "APPROVED",
  },
  {
    authorName: "Carlos G.",
    placeName: "Mercado San Ramón",
    message: "El Mercado San Ramón en Miraflores ofrece una combinación fabulosa de comida callejera gourmet y coctelería de autor con pisco peruano.",
    imageUrls: ["recommendations/miraflores-market.jpg"],
    status: "APPROVED",
  },
  {
    authorName: "Lucia R.",
    placeName: "Basílica y Convento de San Francisco",
    message: "Las catacumbas subterráneas y la biblioteca virreinal son impresionantes testimonios de la historia colonial de Lima. Se recomienda contratar el tour guiado.",
    imageUrls: ["recommendations/san-francisco-catacombs.jpg"],
    status: "APPROVED",
  },
];
