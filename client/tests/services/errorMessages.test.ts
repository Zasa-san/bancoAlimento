import { describe, expect, it } from "vitest";

import { API_ERROR_CODES, ApiError } from "../../src/services";
import { getErrorMessage } from "../../src/services/errorMessages";

describe("getErrorMessage", () => {
  it("translates a known API error code", () => {
    const error = new ApiError(
      401,
      API_ERROR_CODES.INVALID_CREDENTIALS,
      "Invalid credentials",
    );

    expect(getErrorMessage(error, "Fallback")).toBe("Credenciales inválidas");
  });

  it("translates another business error code", () => {
    const error = new ApiError(
      409,
      API_ERROR_CODES.EMAIL_IN_USE,
      "Email already in use",
    );

    expect(getErrorMessage(error, "Fallback")).toBe("El email ya está en uso");
  });

  it("returns the fallback for an unknown API error code", () => {
    const error = new ApiError(400, "UNKNOWN", "Unknown error");

    expect(getErrorMessage(error, "Fallback")).toBe("Fallback");
  });

  it("returns the fallback for a non-ApiError", () => {
    expect(getErrorMessage(new Error("Boom"), "Fallback")).toBe("Fallback");
  });
});
