import { Router } from "express";

import {
  createEgressController,
  createIngressController,
  listMovementsController,
} from "../controllers/index.js";
import { requireAuth, requireRole, validate } from "../middlewares/index.js";
import { createStockInSchema, createStockOutSchema } from "../schemas/index.js";

const movementsRouter = Router();

movementsRouter.use(requireAuth);

movementsRouter.get("/", listMovementsController);

movementsRouter.post(
  "/in",
  validate({ body: createStockInSchema }),
  createIngressController,
);

movementsRouter.post(
  "/out",
  requireRole("coordinator"),
  validate({ body: createStockOutSchema }),
  createEgressController,
);

export { movementsRouter };
