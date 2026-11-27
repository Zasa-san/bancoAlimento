import { AppError } from "./AppError.js";
import { ERROR_CODES, type ErrorCode } from "./codes.js";

class NotFoundError extends AppError {
  constructor(message = "Not found", code: ErrorCode = ERROR_CODES.NOT_FOUND) {
    super(message, 404, code);
  }
}

export { NotFoundError };
