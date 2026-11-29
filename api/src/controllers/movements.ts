import type { RequestHandler } from "express";

import {
  type CreateStockInInput,
  type CreateStockOutInput,
  stockMovementsQuerySchema,
} from "../schemas/index.js";
import {
  createEgress,
  createIngress,
  listMovements,
} from "../services/index.js";
import { getActor } from "./helpers.js";

const createIngressController: RequestHandler = async (req, res) => {
  const actor = getActor(req);
  const input = req.body as CreateStockInInput;
  const movement = await createIngress(input, actor.email);

  res.status(201).json({ movement });
};

const createEgressController: RequestHandler = async (req, res) => {
  const actor = getActor(req);
  const input = req.body as CreateStockOutInput;
  const movement = await createEgress(input, actor.email);

  res.status(201).json({ movement });
};

const listMovementsController: RequestHandler = async (req, res) => {
  const query = stockMovementsQuerySchema.parse(req.query);
  const result = await listMovements(query);

  res.status(200).json(result);
};

export {
  createEgressController,
  createIngressController,
  listMovementsController,
};
