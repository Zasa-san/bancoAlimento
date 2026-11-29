import type { HydratedDocument, Types } from "mongoose";
import { Schema, model } from "mongoose";

interface StockLotAttributes {
  product: Types.ObjectId;
  productName: string;
  expiryMonth: string;
  quantity: number;
  createdAt: Date;
  updatedAt: Date;
}

type StockLotDocument = HydratedDocument<StockLotAttributes>;

const stockLotSchema = new Schema<StockLotAttributes>(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    productName: { type: String, required: true, trim: true },
    expiryMonth: { type: String, required: true },
    quantity: { type: Number, required: true, min: 0 },
  },
  { timestamps: true },
);

stockLotSchema.index({ product: 1, expiryMonth: 1 }, { unique: true });
stockLotSchema.index({ productName: 1 });
stockLotSchema.index({ expiryMonth: 1 });

const StockLot = model<StockLotAttributes>("StockLot", stockLotSchema);

export type { StockLotAttributes, StockLotDocument };
export { StockLot };
