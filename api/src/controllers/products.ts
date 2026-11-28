import type { Request, RequestHandler } from "express";

import type {
  CreateProductInput,
  UpdateProductInput,
} from "../schemas/index.js";
import {
  createProduct,
  deleteProduct,
  getProductById,
  listProducts,
  updateProduct,
} from "../services/index.js";
import { toProductDto } from "../types/index.js";

const getParam = (req: Request, name: string): string => {
  const value = req.params[name];

  return typeof value === "string" ? value : "";
};

const listProductsController: RequestHandler = async (_req, res) => {
  const products = await listProducts();

  res
    .status(200)
    .json({ products: products.map((product) => toProductDto(product)) });
};

const getProductController: RequestHandler = async (req, res) => {
  const product = await getProductById(getParam(req, "id"));

  res.status(200).json({ product: toProductDto(product) });
};

const createProductController: RequestHandler = async (req, res) => {
  const input = req.body as CreateProductInput;
  const product = await createProduct(input);

  res.status(201).json({ product: toProductDto(product) });
};

const updateProductController: RequestHandler = async (req, res) => {
  const input = req.body as UpdateProductInput;
  const product = await updateProduct(getParam(req, "id"), input);

  res.status(200).json({ product: toProductDto(product) });
};

const deleteProductController: RequestHandler = async (req, res) => {
  await deleteProduct(getParam(req, "id"));

  res.status(204).end();
};

export {
  createProductController,
  deleteProductController,
  getProductController,
  listProductsController,
  updateProductController,
};
