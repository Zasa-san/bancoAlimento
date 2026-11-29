import type { ProductUnit } from "./product";

const STOCK_MOVEMENT_TYPES = ["in", "out"] as const;

type StockMovementType = (typeof STOCK_MOVEMENT_TYPES)[number];

const STOCK_MOVEMENT_TYPE_LABELS: Record<StockMovementType, string> = {
  in: "Ingreso",
  out: "Egreso",
};

const STOCK_OUT_REASONS = ["loss", "expired", "adjustment", "other"] as const;

type StockOutReason = (typeof STOCK_OUT_REASONS)[number];

const STOCK_OUT_REASON_LABELS: Record<StockOutReason, string> = {
  loss: "Salida",
  expired: "Vencido",
  adjustment: "Ajuste",
  other: "Otro",
};

const STOCK_MOVEMENT_REASON_LABELS: Record<string, string> = {
  donation: "Donación",
  ...STOCK_OUT_REASON_LABELS,
};

interface StockMovementDto {
  id: string;
  type: StockMovementType;
  quantity: number;
  expiryDate: string;
  expiryMonth: string;
  reason: string;
  notes: string | null;
  product: { id: string; name: string; unit: ProductUnit };
  createdBy: string;
  createdAt: string;
}

interface StockMovementListDto {
  movements: StockMovementDto[];
  total: number;
  page: number;
  pageSize: number;
}

export type {
  StockMovementDto,
  StockMovementListDto,
  StockMovementType,
  StockOutReason,
};
export {
  STOCK_MOVEMENT_REASON_LABELS,
  STOCK_MOVEMENT_TYPE_LABELS,
  STOCK_MOVEMENT_TYPES,
  STOCK_OUT_REASON_LABELS,
  STOCK_OUT_REASONS,
};
