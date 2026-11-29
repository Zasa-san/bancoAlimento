import type { StockStatus } from "../types/index.js";

interface ExpiryContext {
  current: string;
  next: string;
}

const monthString = (date: Date): string =>
  `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;

const getExpiryContext = (now = new Date()): ExpiryContext => ({
  current: monthString(now),
  next: monthString(
    new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)),
  ),
});

const getStockStatus = (
  expiryMonth: string,
  context: ExpiryContext,
): StockStatus => {
  if (expiryMonth <= context.current) {
    return "expired";
  }

  if (expiryMonth === context.next) {
    return "soon";
  }

  return "valid";
};

export type { ExpiryContext };
export { getExpiryContext, getStockStatus, monthString };
