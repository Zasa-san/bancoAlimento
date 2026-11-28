import { z } from "zod";

import { PRODUCT_UNITS } from "../types";

const nameSchema = z
  .string()
  .trim()
  .min(2, { error: "El nombre debe tener al menos 2 caracteres" })
  .max(100, { error: "El nombre no puede superar los 100 caracteres" });

const unitSchema = z.enum(PRODUCT_UNITS, {
  error: "Seleccioná una unidad válida",
});

const productFormSchema = z.object({
  name: nameSchema,
  unit: unitSchema,
  active: z.boolean(),
});

type ProductFormValues = z.infer<typeof productFormSchema>;
type ProductInput = ProductFormValues;
type UpdateProductPayload = Partial<ProductInput>;

export type { ProductFormValues, ProductInput, UpdateProductPayload };

export { productFormSchema };
