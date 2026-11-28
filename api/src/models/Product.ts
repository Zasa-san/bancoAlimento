import type { HydratedDocument } from "mongoose";
import { Schema, model } from "mongoose";

const PRODUCT_UNITS = ["unit", "kg", "g", "l", "ml", "package"] as const;

type ProductUnit = (typeof PRODUCT_UNITS)[number];

interface ProductAttributes {
  name: string;
  unit: ProductUnit;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

type ProductDocument = HydratedDocument<ProductAttributes>;

const productSchema = new Schema<ProductAttributes>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    unit: { type: String, enum: PRODUCT_UNITS, required: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const Product = model<ProductAttributes>("Product", productSchema);

export type { ProductAttributes, ProductDocument, ProductUnit };
export { PRODUCT_UNITS, Product };
