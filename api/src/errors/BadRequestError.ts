import { AppError } from "./AppError.js";

class BadRequestError extends AppError {
  constructor(message = "Bad request") {
    super(message, 400, "BAD_REQUEST");
  }
}

export { BadRequestError };
