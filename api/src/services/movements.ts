import escapeRegExp from "lodash.escaperegexp";
import mongoose from "mongoose";
import type { QueryFilter, Types } from "mongoose";

import { ConflictError, ERROR_CODES, NotFoundError } from "../errors/index.js";
import { Product, StockLot, StockMovement } from "../models/index.js";
import type {
  ProductDocument,
  ProductUnit,
  StockMovementAttributes,
  StockMovementReason,
  StockMovementType,
} from "../models/index.js";
import type {
  CreateStockInInput,
  CreateStockOutInput,
  StockMovementsQuery,
} from "../schemas/index.js";
import type { StockMovementDto, StockMovementListDto } from "../types/index.js";

interface MovementData {
  type: StockMovementType;
  product: Types.ObjectId;
  quantity: number;
  expiryDate: Date;
  expiryMonth: string;
  reason: StockMovementReason;
  notes: string | null;
  createdByEmail: string;
}

interface LeanMovement {
  _id: Types.ObjectId;
  type: StockMovementType;
  quantity: number;
  expiryDate: Date;
  expiryMonth: string;
  reason: StockMovementReason;
  notes: string | null;
  createdAt: Date;
  product: { _id: Types.ObjectId; name: string; unit: ProductUnit };
  createdByEmail: string;
}

const toStockMovementDto = (movement: LeanMovement): StockMovementDto => ({
  id: movement._id.toString(),
  type: movement.type,
  quantity: movement.quantity,
  expiryDate: movement.expiryDate.toISOString().slice(0, 10),
  expiryMonth: movement.expiryMonth,
  reason: movement.reason,
  notes: movement.notes ?? null,
  product: {
    id: movement.product._id.toString(),
    name: movement.product.name,
    unit: movement.product.unit,
  },
  createdBy: movement.createdByEmail,
  createdAt: movement.createdAt,
});

const findMovementDtos = async (
  filter: QueryFilter<StockMovementAttributes>,
  options: { skip?: number; limit?: number; sortDir?: 1 | -1 } = {},
): Promise<StockMovementDto[]> => {
  const direction = options.sortDir ?? -1;
  const movements = await StockMovement.find(filter)
    .sort({ createdAt: direction, _id: direction })
    .skip(options.skip ?? 0)
    .limit(options.limit ?? 0)
    .populate("product", "name unit")
    .lean<LeanMovement[]>();

  return movements.map(toStockMovementDto);
};

const getMovementDto = async (id: string): Promise<StockMovementDto> => {
  const [movement] = await findMovementDtos({ _id: id });

  return movement;
};

const toMovementData = (
  input: CreateStockInInput | CreateStockOutInput,
  product: ProductDocument,
  type: StockMovementType,
  reason: StockMovementReason,
  actorEmail: string,
): MovementData => ({
  type,
  product: product._id,
  quantity: input.quantity,
  expiryDate: new Date(`${input.expiryDate}T00:00:00.000Z`),
  expiryMonth: input.expiryDate.slice(0, 7),
  reason,
  notes: input.notes ?? null,
  createdByEmail: actorEmail,
});

const createIngress = async (
  input: CreateStockInInput,
  actorEmail: string,
): Promise<StockMovementDto> => {
  const expiryMonth = input.expiryDate.slice(0, 7);
  let movementId = "";

  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const product = await Product.findById(input.product).session(session);

      if (!product) {
        throw new NotFoundError(
          "Product not found",
          ERROR_CODES.PRODUCT_NOT_FOUND,
        );
      }

      if (!product.active) {
        throw new ConflictError(
          "Cannot add stock to an inactive product",
          ERROR_CODES.PRODUCT_INACTIVE,
        );
      }

      await StockLot.findOneAndUpdate(
        { product: product._id, expiryMonth },
        {
          $inc: { quantity: input.quantity },
          $set: { productName: product.name },
        },
        { upsert: true, session },
      );

      const [movement] = await StockMovement.create(
        [toMovementData(input, product, "in", "donation", actorEmail)],
        { session },
      );

      movementId = movement.id;
    });
  } finally {
    await session.endSession();
  }

  return getMovementDto(movementId);
};

const createEgress = async (
  input: CreateStockOutInput,
  actorEmail: string,
): Promise<StockMovementDto> => {
  const expiryMonth = input.expiryDate.slice(0, 7);
  let movementId = "";

  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const product = await Product.findById(input.product).session(session);

      if (!product) {
        throw new NotFoundError(
          "Product not found",
          ERROR_CODES.PRODUCT_NOT_FOUND,
        );
      }

      const lot = await StockLot.findOneAndUpdate(
        {
          product: product._id,
          expiryMonth,
          quantity: { $gte: input.quantity },
        },
        { $inc: { quantity: -input.quantity } },
        { returnDocument: "after", session },
      );

      if (!lot) {
        const existing = await StockLot.findOne({
          product: product._id,
          expiryMonth,
        }).session(session);

        if (!existing || existing.quantity <= 0) {
          throw new NotFoundError(
            "No stock for this product and expiry month",
            ERROR_CODES.STOCK_NOT_FOUND,
          );
        }

        throw new ConflictError(
          "Quantity exceeds available stock",
          ERROR_CODES.STOCK_INSUFFICIENT,
        );
      }

      if (lot.quantity === 0) {
        await StockLot.deleteOne({ _id: lot._id }, { session });
      }

      const [movement] = await StockMovement.create(
        [toMovementData(input, product, "out", input.reason, actorEmail)],
        { session },
      );

      movementId = movement.id;
    });
  } finally {
    await session.endSession();
  }

  return getMovementDto(movementId);
};

const listMovements = async (
  query: StockMovementsQuery,
): Promise<StockMovementListDto> => {
  const filter: QueryFilter<StockMovementAttributes> = {};

  if (query.productId) {
    filter.product = query.productId;
  }

  if (query.search) {
    const products = await Product.find({
      name: { $regex: escapeRegExp(query.search), $options: "i" },
    })
      .select("_id")
      .lean();

    filter.product = { $in: products.map((product) => product._id) };
  }

  if (query.type) {
    filter.type = query.type;
  }

  const total = await StockMovement.countDocuments(filter);
  const direction = query.sortDir === "asc" ? 1 : -1;
  const movements = await findMovementDtos(filter, {
    skip: (query.page - 1) * query.pageSize,
    limit: query.pageSize,
    sortDir: direction,
  });

  return { movements, total, page: query.page, pageSize: query.pageSize };
};

export { createEgress, createIngress, listMovements };
