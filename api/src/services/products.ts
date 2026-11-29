import mongoose, { isValidObjectId, mongo } from "mongoose";

import { ConflictError, ERROR_CODES, NotFoundError } from "../errors/index.js";
import { Product, StockLot, StockMovement } from "../models/index.js";
import type { ProductDocument } from "../models/index.js";
import type {
  CreateProductInput,
  UpdateProductInput,
} from "../schemas/index.js";

const DUPLICATE_KEY_CODE = 11000;

const isDuplicateKeyError = (err: unknown): boolean =>
  err instanceof mongo.MongoServerError && err.code === DUPLICATE_KEY_CODE;

const findProductOrFail = async (id: string): Promise<ProductDocument> => {
  if (!isValidObjectId(id)) {
    throw new NotFoundError("Product not found", ERROR_CODES.PRODUCT_NOT_FOUND);
  }

  const product = await Product.findById(id);

  if (!product) {
    throw new NotFoundError("Product not found", ERROR_CODES.PRODUCT_NOT_FOUND);
  }

  return product;
};

const assertNameAvailable = async (
  name: string,
  excludeId?: string,
): Promise<void> => {
  const existing = await Product.exists({
    name,
    ...(excludeId ? { _id: { $ne: excludeId } } : {}),
  });

  if (existing) {
    throw new ConflictError(
      "Product name already in use",
      ERROR_CODES.PRODUCT_NAME_IN_USE,
    );
  }
};

const listProducts = async (): Promise<ProductDocument[]> =>
  Product.find().sort({ name: 1, _id: 1 });

const getProductById = async (id: string): Promise<ProductDocument> =>
  findProductOrFail(id);

const createProduct = async (
  input: CreateProductInput,
): Promise<ProductDocument> => {
  await assertNameAvailable(input.name);

  try {
    return await Product.create({
      name: input.name,
      unit: input.unit,
      active: input.active ?? true,
    });
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new ConflictError(
        "Product name already in use",
        ERROR_CODES.PRODUCT_NAME_IN_USE,
      );
    }

    throw err;
  }
};

const updateProduct = async (
  id: string,
  input: UpdateProductInput,
): Promise<ProductDocument> => {
  const product = await findProductOrFail(id);
  const nameChanged = input.name !== undefined && input.name !== product.name;

  if (nameChanged && input.name !== undefined) {
    await assertNameAvailable(input.name, product.id);
  }

  if (input.name !== undefined) {
    product.name = input.name;
  }

  if (input.unit !== undefined) {
    product.unit = input.unit;
  }

  if (input.active !== undefined) {
    product.active = input.active;
  }

  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      await product.save({ session });

      if (nameChanged) {
        await StockLot.updateMany(
          { product: product._id },
          { productName: product.name },
          { session },
        );
      }
    });
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new ConflictError(
        "Product name already in use",
        ERROR_CODES.PRODUCT_NAME_IN_USE,
      );
    }

    throw err;
  } finally {
    await session.endSession();
  }

  return product;
};

const deleteProduct = async (id: string): Promise<void> => {
  const product = await findProductOrFail(id);

  const hasMovements = await StockMovement.exists({ product: product._id });

  if (hasMovements) {
    throw new ConflictError(
      "Cannot delete a product with stock movements",
      ERROR_CODES.PRODUCT_IN_USE,
    );
  }

  await product.deleteOne();
};

export {
  createProduct,
  deleteProduct,
  getProductById,
  listProducts,
  updateProduct,
};
