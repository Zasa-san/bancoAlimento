import type { ProductDto } from "../../src/types";

const buildProduct = (overrides: Partial<ProductDto> = {}): ProductDto => ({
  id: "1",
  name: "Arroz",
  unit: "kg",
  active: true,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  ...overrides,
});

export { buildProduct };
