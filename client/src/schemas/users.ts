import { z } from "zod";

import { USER_ROLES } from "../types";

const nameSchema = z
  .string()
  .trim()
  .min(2, { error: "El nombre debe tener al menos 2 caracteres" })
  .max(100, { error: "El nombre no puede superar los 100 caracteres" });

const emailSchema = z
  .email({ error: "Ingresá un email válido" })
  .transform((email) => email.toLowerCase());

const phoneSchema = z
  .string()
  .trim()
  .max(30, { error: "El teléfono no puede superar los 30 caracteres" })
  .optional()
  .transform((phone) => (phone ? phone : null));

const passwordSchema = z
  .string()
  .min(8, { error: "La contraseña debe tener al menos 8 caracteres" })
  .max(72, { error: "La contraseña no puede superar los 72 caracteres" });

const confirmPasswordSchema = z
  .string()
  .min(1, { error: "Confirmá la contraseña" })
  .max(72, { error: "La contraseña no puede superar los 72 caracteres" });

const roleSchema = z.enum(USER_ROLES, {
  error: "Seleccioná un rol válido",
});

const createUserSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: confirmPasswordSchema,
    role: roleSchema,
    phone: phoneSchema,
    active: z.boolean(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    error: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

const updateUserFormSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    phone: phoneSchema,
    role: roleSchema,
    active: z.boolean(),
    currentPassword: z.string().optional(),
    password: z.string().optional(),
    confirmPassword: z.string().optional(),
  })
  .refine(
    (data) =>
      !data.password ||
      (data.password.length >= 8 && data.password.length <= 72),
    {
      error: "La contraseña debe tener entre 8 y 72 caracteres",
      path: ["password"],
    },
  )
  .refine((data) => !data.password || data.password === data.confirmPassword, {
    error: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

const updateProfileSchema = z.object({
  name: nameSchema,
  phone: phoneSchema,
});

const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, { error: "Ingresá tu contraseña actual" }),
    newPassword: passwordSchema,
    confirmPassword: confirmPasswordSchema,
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    error: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

type CreateUserFormValues = z.infer<typeof createUserSchema>;
type CreateUserInput = Omit<CreateUserFormValues, "confirmPassword">;
type UpdateUserFormValues = z.infer<typeof updateUserFormSchema>;
type UpdateUserPayload = Partial<
  Omit<UpdateUserFormValues, "confirmPassword" | "email">
>;
type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
type ChangePasswordInput = Omit<ChangePasswordFormValues, "confirmPassword">;

export type {
  ChangePasswordFormValues,
  ChangePasswordInput,
  CreateUserFormValues,
  CreateUserInput,
  UpdateProfileInput,
  UpdateUserFormValues,
  UpdateUserPayload,
};

export {
  changePasswordSchema,
  createUserSchema,
  updateProfileSchema,
  updateUserFormSchema,
};
