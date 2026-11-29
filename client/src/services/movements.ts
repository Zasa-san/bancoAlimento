import type { StockInInput, StockOutInput } from "../schemas";
import type {
  StockMovementDto,
  StockMovementListDto,
  StockMovementType,
} from "../types";
import { http } from "./http";

interface MovementListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  productId?: string;
  type?: StockMovementType;
  sortDir?: "asc" | "desc";
}

const listMovements = async (
  params: MovementListParams = {},
): Promise<StockMovementListDto> => {
  const { data } = await http.get<StockMovementListDto>("/movements", {
    params,
  });

  return data;
};

const createIngress = async (
  input: StockInInput,
): Promise<StockMovementDto> => {
  const { data } = await http.post<{ movement: StockMovementDto }>(
    "/movements/in",
    input,
  );

  return data.movement;
};

const createEgress = async (
  input: StockOutInput,
): Promise<StockMovementDto> => {
  const { data } = await http.post<{ movement: StockMovementDto }>(
    "/movements/out",
    input,
  );

  return data.movement;
};

export type { MovementListParams };
export { createEgress, createIngress, listMovements };
