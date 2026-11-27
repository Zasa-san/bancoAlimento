import { AppError } from "./AppError.js";
import { ERROR_CODES, type ErrorCode } from "./codes.js";

class UnauthorizedError extends AppError {
  constructor(
    message = "Unauthorized",
    code: ErrorCode = ERROR_CODES.UNAUTHORIZED,
  ) {
    super(message, 401, code);
  }
}

export { UnauthorizedError };
