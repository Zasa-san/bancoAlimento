import { AppError } from "./AppError.js";
import { ERROR_CODES, type ErrorCode } from "./codes.js";

class ConflictError extends AppError {
  constructor(message = "Conflict", code: ErrorCode = ERROR_CODES.CONFLICT) {
    super(message, 409, code);
  }
}

export { ConflictError };
