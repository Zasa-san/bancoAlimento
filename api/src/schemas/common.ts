import { isValidObjectId } from "mongoose";
import { z } from "zod";

const objectIdSchema = z
  .string()
  .refine(isValidObjectId, { error: "Invalid id" });

export { objectIdSchema };
