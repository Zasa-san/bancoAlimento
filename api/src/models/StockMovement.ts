import type { HydratedDocument, Types } from "mongoose";
import { Schema, model } from "mongoose";

const STOCK_MOVEMENT_TYPES = ["in", "out"] as const;

type StockMovementType = (typeof STOCK_MOVEMENT_TYPES)[number];

const STOCK_IN_REASONS = ["donation"] as const;
const STOCK_OUT_REASONS = ["loss", "expired", "adjustment", "other"] as const;
const STOCK_MOVEMENT_REASONS = [
  ...STOCK_IN_REASONS,
  ...STOCK_OUT_REASONS,
] as const;

type StockInReason = (typeof STOCK_IN_REASONS)[number];
type StockOutReason = (typeof STOCK_OUT_REASONS)[number];
type StockMovementReason = (typeof STOCK_MOVEMENT_REASONS)[number];

interface StockMovementAttributes {
  type: StockMovementType;
  product: Types.ObjectId;
  quantity: number;
  expiryDate: Date;
  expiryMonth: string;
  reason: StockMovementReason;
  notes?: string | null;
  createdByEmail: string;
  createdAt: Date;
  updatedAt: Date;
}

type StockMovementDocument = HydratedDocument<StockMovementAttributes>;

const stockMovementSchema = new Schema<StockMovementAttributes>(
  {
    type: { type: String, enum: STOCK_MOVEMENT_TYPES, required: true },
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      validate: {
        validator: (value: number) => value > 0,
        message: "Quantity must be positive",
      },
    },
    expiryDate: { type: Date, required: true },
    expiryMonth: { type: String, required: true },
    reason: { type: String, enum: STOCK_MOVEMENT_REASONS, required: true },
    notes: { type: String, trim: true, maxlength: 500, default: null },
    createdByEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
  },
  { timestamps: true },
);

stockMovementSchema.index({ product: 1, expiryMonth: 1 });

const StockMovement = model<StockMovementAttributes>(
  "StockMovement",
  stockMovementSchema,
);

export type {
  StockInReason,
  StockMovementAttributes,
  StockMovementDocument,
  StockMovementReason,
  StockMovementType,
  StockOutReason,
};
export {
  STOCK_IN_REASONS,
  STOCK_MOVEMENT_REASONS,
  STOCK_MOVEMENT_TYPES,
  STOCK_OUT_REASONS,
  StockMovement,
};
