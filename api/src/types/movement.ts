import type {
  ProductUnit,
  StockMovementReason,
  StockMovementType,
} from "../models/index.js";

interface StockMovementDto {
  id: string;
  type: StockMovementType;
  quantity: number;
  expiryDate: string;
  expiryMonth: string;
  reason: StockMovementReason;
  notes: string | null;
  product: { id: string; name: string; unit: ProductUnit };
  createdBy: { id: string; name: string };
  createdAt: Date;
}

interface StockMovementListDto {
  movements: StockMovementDto[];
  total: number;
  page: number;
  pageSize: number;
}

export type { StockMovementDto, StockMovementListDto };
