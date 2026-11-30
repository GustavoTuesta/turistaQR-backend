import { getAssetUrl } from "../../src/shared/utils/s3-assets.js";

export const limaDestination = {
  slug: "lima",
  name: "Lima",
  country: "Peru",
  tagline: "Capital Gastronómica y Ciudad de los Reyes",
  summary:
    "Lima, la capital del Perú, fusiona historia prehispánica, imponente arquitectura virreinal declarada Patrimonio Cultural de la Humanidad por la UNESCO y vibrante modernidad costera sobre los acantilados del Océano Pacífico.",
  heroImageUrl: getAssetUrl("destinations/lima-hero.jpg"),
};
