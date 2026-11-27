import { AppError } from "./AppError.js";
import { ERROR_CODES, type ErrorCode } from "./codes.js";

class ForbiddenError extends AppError {
  constructor(message = "Forbidden", code: ErrorCode = ERROR_CODES.FORBIDDEN) {
    super(message, 403, code);
  }
}

export { ForbiddenError };
