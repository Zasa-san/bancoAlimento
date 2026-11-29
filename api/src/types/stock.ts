import type { ProductUnit } from "../models/index.js";
import type { ProductDto } from "./product.js";

const STOCK_STATUSES = ["expired", "soon", "valid"] as const;

type StockStatus = (typeof STOCK_STATUSES)[number];

interface StockLotProductDto {
  id: string;
  name: string;
  unit: ProductUnit;
  active: boolean;
}

interface StockLotEntryDto {
  expiryMonth: string;
  quantity: number;
  status: StockStatus;
}

interface StockLotDto extends StockLotEntryDto {
  product: StockLotProductDto;
}

interface StockListDto {
  lots: StockLotDto[];
  total: number;
  page: number;
  pageSize: number;
}

interface StockSummaryDto {
  total: number;
  available: number;
  expired: number;
  soon: number;
  nextExpiryMonth: string | null;
}

interface ProductStockDto {
  product: ProductDto;
  lots: StockLotEntryDto[];
  summary: StockSummaryDto;
}

export type {
  ProductStockDto,
  StockListDto,
  StockLotDto,
  StockLotEntryDto,
  StockLotProductDto,
  StockStatus,
  StockSummaryDto,
};
export { STOCK_STATUSES };
