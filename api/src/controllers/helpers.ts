import type { Request } from "express";

import { ERROR_CODES, UnauthorizedError } from "../errors/index.js";
import type { UserDto } from "../types/index.js";

const getParam = (req: Request, name: string): string => {
  const value = req.params[name];

  return typeof value === "string" ? value : "";
};

const getActor = (req: Request): UserDto => {
  if (!req.user) {
    throw new UnauthorizedError(
      "Authentication required",
      ERROR_CODES.AUTH_REQUIRED,
    );
  }

  return req.user;
};

export { getActor, getParam };
