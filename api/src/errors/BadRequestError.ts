import { AppError } from "./AppError.js";
import { ERROR_CODES, type ErrorCode } from "./codes.js";

class BadRequestError extends AppError {
  constructor(
    message = "Bad request",
    code: ErrorCode = ERROR_CODES.BAD_REQUEST,
  ) {
    super(message, 400, code);
  }
}

export { BadRequestError };
