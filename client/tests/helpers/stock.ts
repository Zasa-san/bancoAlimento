import type {
  ProductStockDto,
  StockListDto,
  StockLotDto,
  StockMovementDto,
  StockMovementListDto,
} from "../../src/types";
import { buildProduct } from "./products";

const buildStockLot = (overrides: Partial<StockLotDto> = {}): StockLotDto => ({
  product: { id: "1", name: "Arroz", unit: "kg", active: true },
  expiryMonth: "2026-12",
  quantity: 10,
  status: "soon",
  ...overrides,
});

const buildStockList = (
  overrides: Partial<StockListDto> = {},
): StockListDto => ({
  lots: [buildStockLot()],
  total: 1,
  page: 1,
  pageSize: 10,
  ...overrides,
});

const buildProductStock = (
  overrides: Partial<ProductStockDto> = {},
): ProductStockDto => ({
  product: buildProduct({ id: "1", name: "Arroz", unit: "kg" }),
  lots: [{ expiryMonth: "2026-12", quantity: 10, status: "soon" }],
  summary: {
    total: 10,
    available: 10,
    expired: 0,
    soon: 10,
    nextExpiryMonth: "2026-12",
  },
  ...overrides,
});

const buildMovement = (
  overrides: Partial<StockMovementDto> = {},
): StockMovementDto => ({
  id: "m1",
  type: "in",
  quantity: 10,
  expiryDate: "2026-12-01",
  expiryMonth: "2026-12",
  reason: "donation",
  notes: null,
  product: { id: "1", name: "Arroz", unit: "kg" },
  createdBy: "admin@banco.org",
  createdAt: "2026-11-01T10:00:00.000Z",
  ...overrides,
});

const buildMovementList = (
  overrides: Partial<StockMovementListDto> = {},
): StockMovementListDto => ({
  movements: [buildMovement()],
  total: 1,
  page: 1,
  pageSize: 10,
  ...overrides,
});

export {
  buildMovement,
  buildMovementList,
  buildProductStock,
  buildStockList,
  buildStockLot,
};
