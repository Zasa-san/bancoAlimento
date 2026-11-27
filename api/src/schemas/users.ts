import { z } from "zod";

import { USER_ROLES } from "../models/index.js";

const nameSchema = z.string().trim().min(2).max(100);
const emailSchema = z.email().transform((email) => email.toLowerCase());
const phoneSchema = z.string().trim().min(1).max(30).nullable();
const passwordSchema = z.string().min(8).max(72);
const roleSchema = z.enum(USER_ROLES);

const createUserSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    role: roleSchema,
    phone: phoneSchema.optional(),
    active: z.boolean().optional(),
  })
  .strict();

const updateUserSchema = z
  .object({
    name: nameSchema.optional(),
    email: emailSchema.optional(),
    phone: phoneSchema.optional(),
    role: roleSchema.optional(),
    active: z.boolean().optional(),
    password: passwordSchema.optional(),
    currentPassword: z.string().min(1).optional(),
  })
  .strict()
  .refine(
    (input) =>
      ["name", "email", "phone", "role", "active", "password"].some(
        (field) => field in input,
      ),
    { message: "At least one field is required" },
  );

const updateOwnProfileSchema = z
  .object({
    name: nameSchema.optional(),
    phone: phoneSchema.optional(),
  })
  .strict()
  .refine((input) => ["name", "phone"].some((field) => field in input), {
    message: "At least one field is required",
  });

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1),
    newPassword: passwordSchema,
  })
  .strict();

type CreateUserInput = z.infer<typeof createUserSchema>;
type UpdateUserInput = z.infer<typeof updateUserSchema>;
type UpdateOwnProfileInput = z.infer<typeof updateOwnProfileSchema>;
type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export type {
  ChangePasswordInput,
  CreateUserInput,
  UpdateOwnProfileInput,
  UpdateUserInput,
};

export {
  changePasswordSchema,
  createUserSchema,
  updateOwnProfileSchema,
  updateUserSchema,
};
