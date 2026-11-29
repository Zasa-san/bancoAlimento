import { z } from "zod";

import { STOCK_OUT_REASONS, type StockOutReason } from "../types";

const productSchema = z
  .string({ error: "Seleccioná un producto" })
  .min(1, { error: "Seleccioná un producto" });

const quantitySchema = z
  .number({ error: "Ingresá una cantidad" })
  .int({ error: "La cantidad debe ser un número entero" })
  .positive({ error: "La cantidad debe ser mayor a 0" });

const expiryDateSchema = z
  .string({ error: "Seleccioná una fecha de vencimiento" })
  .min(1, { error: "Seleccioná una fecha de vencimiento" });

const notesSchema = z
  .string()
  .trim()
  .max(500, { error: "Las notas no pueden superar los 500 caracteres" })
  .optional();

const stockInSchema = z.object({
  product: productSchema,
  quantity: quantitySchema,
  expiryDate: expiryDateSchema,
  notes: notesSchema,
});

const stockOutSchema = z.object({
  product: productSchema,
  quantity: quantitySchema,
  expiryMonth: z
    .string({ error: "Seleccioná un lote" })
    .min(1, { error: "Seleccioná un lote" }),
  reason: z.enum(STOCK_OUT_REASONS, {
    error: "Seleccioná un motivo válido",
  }),
  notes: notesSchema,
});

type StockInFormValues = z.infer<typeof stockInSchema>;
type StockOutFormValues = z.infer<typeof stockOutSchema>;
type StockInInput = StockInFormValues;

interface StockOutInput {
  product: string;
  quantity: number;
  expiryDate: string;
  reason: StockOutReason;
  notes?: string;
}

export type {
  StockInFormValues,
  StockInInput,
  StockOutFormValues,
  StockOutInput,
};

export { stockInSchema, stockOutSchema };
