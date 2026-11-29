import type { RequestHandler } from "express";
import type { ZodType } from "zod";

interface ValidateSchemas {
  body?: ZodType;
  params?: ZodType;
}

const validate =
  (schemas: ValidateSchemas): RequestHandler =>
  (req, _res, next) => {
    try {
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }

      if (schemas.params) {
        Object.assign(req.params, schemas.params.parse(req.params));
      }

      next();
    } catch (err) {
      next(err);
    }
  };

export { validate };
