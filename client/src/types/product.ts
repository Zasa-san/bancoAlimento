const PRODUCT_UNITS = ["unit", "kg", "g", "l", "ml", "package"] as const;

type ProductUnit = (typeof PRODUCT_UNITS)[number];

const PRODUCT_UNIT_LABELS: Record<ProductUnit, string> = {
  unit: "Unidad",
  kg: "Kilogramo",
  g: "Gramo",
  l: "Litro",
  ml: "Mililitro",
  package: "Paquete",
};

interface ProductDto {
  id: string;
  name: string;
  unit: ProductUnit;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export type { ProductDto, ProductUnit };
export { PRODUCT_UNIT_LABELS, PRODUCT_UNITS };
