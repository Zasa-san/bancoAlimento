import type { ProductInput, UpdateProductPayload } from "../schemas";
import type { ProductDto } from "../types";
import { http } from "./http";

const listProducts = async (): Promise<ProductDto[]> => {
  const { data } = await http.get<{ products: ProductDto[] }>("/products");

  return data.products;
};

const getProduct = async (id: string): Promise<ProductDto> => {
  const { data } = await http.get<{ product: ProductDto }>(`/products/${id}`);

  return data.product;
};

const createProduct = async (input: ProductInput): Promise<ProductDto> => {
  const { data } = await http.post<{ product: ProductDto }>("/products", input);

  return data.product;
};

const updateProduct = async (
  id: string,
  input: UpdateProductPayload,
): Promise<ProductDto> => {
  const { data } = await http.patch<{ product: ProductDto }>(
    `/products/${id}`,
    input,
  );

  return data.product;
};

const deleteProduct = async (id: string): Promise<void> => {
  await http.delete(`/products/${id}`);
};

export {
  createProduct,
  deleteProduct,
  getProduct,
  listProducts,
  updateProduct,
};
