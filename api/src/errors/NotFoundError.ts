import { AppError } from "./AppError.js";

class NotFoundError extends AppError {
  constructor(message = "Not found") {
    super(message, 404, "NOT_FOUND");
  }
}

export { NotFoundError };
