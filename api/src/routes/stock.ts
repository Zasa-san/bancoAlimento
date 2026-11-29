import { Router } from "express";

import {
  getStockController,
  listStockController,
} from "../controllers/index.js";
import { requireAuth } from "../middlewares/index.js";

const stockRouter = Router();

stockRouter.use(requireAuth);

stockRouter.get("/", listStockController);

stockRouter.get("/:productId", getStockController);

export { stockRouter };
