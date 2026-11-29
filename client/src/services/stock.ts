import type { ProductStockDto, StockListDto } from "../types";
import { http } from "./http";

interface StockListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  productId?: string;
  sortBy?: "expiryMonth" | "name";
  sortDir?: "asc" | "desc";
}

const listStock = async (
  params: StockListParams = {},
): Promise<StockListDto> => {
  const { data } = await http.get<StockListDto>("/stock", { params });

  return data;
};

const getStock = async (productId: string): Promise<ProductStockDto> => {
  const { data } = await http.get<ProductStockDto>(`/stock/${productId}`);

  return data;
};

export type { StockListParams };
export { getStock, listStock };
