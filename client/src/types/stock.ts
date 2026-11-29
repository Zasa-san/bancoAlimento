import type { ProductDto, ProductUnit } from "./product";

const STOCK_STATUSES = ["expired", "soon", "valid"] as const;

type StockStatus = (typeof STOCK_STATUSES)[number];

const STOCK_STATUS_LABELS: Record<StockStatus, string> = {
  expired: "Vencido",
  soon: "Próximo a vencer",
  valid: "Válido",
};

interface StockLotProductDto {
  id: string;
  name: string;
  unit: ProductUnit;
  active: boolean;
}

interface StockLotDto {
  product: StockLotProductDto;
  expiryMonth: string;
  quantity: number;
  status: StockStatus;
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
  lots: Omit<StockLotDto, "product">[];
  summary: StockSummaryDto;
}

export type {
  ProductStockDto,
  StockListDto,
  StockLotDto,
  StockLotProductDto,
  StockStatus,
  StockSummaryDto,
};
export { STOCK_STATUS_LABELS, STOCK_STATUSES };
