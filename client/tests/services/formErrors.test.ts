import type { FormInstance } from "antd";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";

import {
  API_ERROR_CODES,
  ApiError,
  getFormErrorMessage,
  setZodFieldErrors,
} from "../../src/services";

const createForm = () => ({ setFields: vi.fn() }) as unknown as FormInstance;

describe("form errors", () => {
  it("sets Zod field errors", () => {
    const form = createForm();
    const result = z
      .object({ email: z.email({ error: "Ingresá un email válido" }) })
      .safeParse({ email: "invalid" });

    if (result.success) {
      throw new Error("Expected validation to fail");
    }

    setZodFieldErrors(form, result.error);

    expect(form.setFields).toHaveBeenCalledWith([
      { name: "email", errors: ["Ingresá un email válido"] },
    ]);
  });

  it("maps API validation details to form fields", () => {
    const form = createForm();
    const error = new ApiError(
      400,
      API_ERROR_CODES.VALIDATION,
      "Validation failed",
      [
        {
          code: "invalid_format",
          path: ["email"],
          message: "Invalid email address",
        },
      ],
    );

    expect(getFormErrorMessage(form, error, "Fallback")).toBeNull();
    expect(form.setFields).toHaveBeenCalledWith([
      { name: "email", errors: ["Invalid email address"] },
    ]);
  });

  it("translates business errors", () => {
    const form = createForm();
    const error = new ApiError(
      409,
      API_ERROR_CODES.EMAIL_IN_USE,
      "Email already in use",
    );

    expect(getFormErrorMessage(form, error, "Fallback")).toBe(
      "El email ya está en uso",
    );
    expect(form.setFields).not.toHaveBeenCalled();
  });

  it("returns the fallback for unknown errors", () => {
    const form = createForm();

    expect(getFormErrorMessage(form, new Error("Boom"), "Fallback")).toBe(
      "Fallback",
    );
  });
});
