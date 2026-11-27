import { ERROR_CODES, type ErrorCode } from "./codes.js";

class AppError extends Error {
  constructor(
    message: string,
    readonly statusCode = 500,
    readonly code: ErrorCode = ERROR_CODES.INTERNAL,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export { AppError };
