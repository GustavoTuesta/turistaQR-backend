import { Router } from "express";
import { destinationRoutes, dashboardRoutes } from "./modules/destinations/routes.js";
import { spotRoutes } from "./modules/spots/routes.js";
import { gastronomyRoutes } from "./modules/gastronomy/routes.js";
import { routeRoutes } from "./modules/routes/routes.js";
import { serviceRoutes } from "./modules/services/routes.js";
import { qrRoutes } from "./modules/qr/routes.js";
import { reviewRoutes } from "./modules/reviews/routes.js";
import { recommendationRoutes } from "./modules/recommendations/routes.js";
import { authRoutes } from "./modules/auth/routes.js";
import { adminRoutes } from "./modules/admin/routes.js";
import { mediaRoutes } from "./modules/media/routes.js";

export const apiRouter = Router();

apiRouter.use("/auth", authRoutes);
apiRouter.use("/admin", adminRoutes);
apiRouter.use("/media", mediaRoutes);
apiRouter.use("/destinations", destinationRoutes);
apiRouter.use("/dashboard", dashboardRoutes);
apiRouter.use("/spots", spotRoutes);
apiRouter.use("/gastronomy", gastronomyRoutes);
apiRouter.use("/routes", routeRoutes);
apiRouter.use("/services", serviceRoutes);
apiRouter.use("/qr", qrRoutes);
apiRouter.use("/reviews", reviewRoutes);
apiRouter.use("/recommendations", recommendationRoutes);
