import { Product } from "../models/index.js";
import type { ProductUnit } from "../models/index.js";
import type { Migration } from "./types.js";

const SEED_PRODUCTS: { name: string; unit: ProductUnit }[] = [
  { name: "Arroz", unit: "kg" },
  { name: "Lata de tomate", unit: "unit" },
  { name: "Aceite", unit: "l" },
  { name: "Fideos", unit: "package" },
];

const up = async (): Promise<void> => {
  for (const product of SEED_PRODUCTS) {
    await Product.updateOne(
      { name: product.name },
      {
        $setOnInsert: {
          name: product.name,
          unit: product.unit,
          active: true,
        },
      },
      { upsert: true },
    );
  }
};

const productsSeed: Migration = { name: "0001-products", up };

export { productsSeed };
