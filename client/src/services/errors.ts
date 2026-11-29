import type { ApiErrorDetail } from "../types";

const API_ERROR_CODES = {
  VALIDATION: "VALIDATION",
  BAD_REQUEST: "BAD_REQUEST",
  CURRENT_PASSWORD_REQUIRED: "CURRENT_PASSWORD_REQUIRED",
  INVALID_CURRENT_PASSWORD: "INVALID_CURRENT_PASSWORD",
  EMAIL_IN_USE: "EMAIL_IN_USE",
  LAST_COORDINATOR: "LAST_COORDINATOR",
  PRODUCT_NOT_FOUND: "PRODUCT_NOT_FOUND",
  PRODUCT_NAME_IN_USE: "PRODUCT_NAME_IN_USE",
  PRODUCT_IN_USE: "PRODUCT_IN_USE",
  PRODUCT_INACTIVE: "PRODUCT_INACTIVE",
  STOCK_NOT_FOUND: "STOCK_NOT_FOUND",
  STOCK_INSUFFICIENT: "STOCK_INSUFFICIENT",
  CONFLICT: "CONFLICT",
  USER_NOT_FOUND: "USER_NOT_FOUND",
  NOT_FOUND: "NOT_FOUND",
  AUTH_REQUIRED: "AUTH_REQUIRED",
  INVALID_TOKEN: "INVALID_TOKEN",
  INVALID_CREDENTIALS: "INVALID_CREDENTIALS",
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  INTERNAL: "INTERNAL",
} as const;

type ApiErrorCode = (typeof API_ERROR_CODES)[keyof typeof API_ERROR_CODES];

class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: ApiErrorDetail[];

  constructor(
    status: number,
    code: string,
    message: string,
    details: ApiErrorDetail[] = [],
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export type { ApiErrorCode };
export { API_ERROR_CODES, ApiError };
