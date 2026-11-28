import type { ProductUnit } from "../models/index.js";

interface ProductDto {
  id: string;
  name: string;
  unit: ProductUnit;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface ProductLike {
  id: string;
  name: string;
  unit: ProductUnit;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const toProductDto = (product: ProductLike): ProductDto => ({
  id: product.id,
  name: product.name,
  unit: product.unit,
  active: product.active,
  createdAt: product.createdAt,
  updatedAt: product.updatedAt,
});

export type { ProductDto };
export { toProductDto };
