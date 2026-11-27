import type { FormInstance } from "antd";
import { z, type ZodError } from "zod";

import type { ApiErrorDetail } from "../types";
import { getErrorMessage } from "./errorMessages";
import { API_ERROR_CODES, ApiError } from "./errors";

const setZodFieldErrors = (form: FormInstance, error: ZodError): void => {
  const { fieldErrors } = z.flattenError(error) as {
    fieldErrors: Record<string, string[] | undefined>;
  };

  form.setFields(
    Object.entries(fieldErrors).flatMap(([name, errors]) =>
      errors?.length ? [{ name, errors }] : [],
    ),
  );
};

const setApiFieldErrors = (
  form: FormInstance,
  details: ApiErrorDetail[] = [],
): boolean => {
  const fieldErrors: Record<string, string[]> = {};

  for (const detail of details) {
    const field = detail.path[0];

    if (typeof field !== "string") {
      continue;
    }

    fieldErrors[field] ??= [];
    fieldErrors[field].push(detail.message);
  }

  const entries = Object.entries(fieldErrors);

  if (entries.length > 0) {
    form.setFields(entries.map(([name, errors]) => ({ name, errors })));
  }

  return entries.length > 0;
};

const getFormErrorMessage = (
  form: FormInstance,
  error: unknown,
  fallback: string,
): string | null => {
  if (error instanceof ApiError && error.code === API_ERROR_CODES.VALIDATION) {
    if (setApiFieldErrors(form, error.details)) {
      return null;
    }
  }

  return getErrorMessage(error, fallback);
};

export { getFormErrorMessage, setZodFieldErrors };
