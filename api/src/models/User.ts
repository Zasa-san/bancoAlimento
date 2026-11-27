import type { HydratedDocument } from "mongoose";
import { Schema, model } from "mongoose";

const USER_ROLES = ["coordinator", "volunteer"] as const;

type UserRole = (typeof USER_ROLES)[number];

interface UserAttributes {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  phone?: string | null;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

type UserDocument = HydratedDocument<UserAttributes>;

const userSchema = new Schema<UserAttributes>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: USER_ROLES, required: true },
    phone: { type: String, trim: true, maxlength: 30, default: null },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const User = model<UserAttributes>("User", userSchema);

export type { UserAttributes, UserDocument, UserRole };
export { USER_ROLES, User };
