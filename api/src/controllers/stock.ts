import type { RequestHandler } from "express";

import { stockListQuerySchema } from "../schemas/index.js";
import { getStockByProduct, listStock } from "../services/index.js";
import { getParam } from "./helpers.js";

const listStockController: RequestHandler = async (req, res) => {
  const query = stockListQuerySchema.parse(req.query);
  const result = await listStock(query);

  res.status(200).json(result);
};

const getStockController: RequestHandler = async (req, res) => {
  const result = await getStockByProduct(getParam(req, "productId"));

  res.status(200).json(result);
};

export { getStockController, listStockController };
