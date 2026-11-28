import { Router } from "express";

import {
  createProductController,
  deleteProductController,
  getProductController,
  listProductsController,
  updateProductController,
} from "../controllers/index.js";
import { requireAuth, requireRole, validate } from "../middlewares/index.js";
import { createProductSchema, updateProductSchema } from "../schemas/index.js";

const productsRouter = Router();

productsRouter.use(requireAuth);

productsRouter.get("/", listProductsController);

productsRouter.get("/:id", getProductController);

productsRouter.use(requireRole("coordinator"));

productsRouter.post(
  "/",
  validate({ body: createProductSchema }),
  createProductController,
);

productsRouter.patch(
  "/:id",
  validate({ body: updateProductSchema }),
  updateProductController,
);

productsRouter.delete("/:id", deleteProductController);

export { productsRouter };
