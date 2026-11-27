import bcrypt from "bcrypt";
import { isValidObjectId, mongo } from "mongoose";
import {
  BadRequestError,
  ConflictError,
  ERROR_CODES,
  NotFoundError,
} from "../errors/index.js";
import { User } from "../models/index.js";
import type { UserDocument, UserRole } from "../models/index.js";
import type {
  CreateUserInput,
  UpdateOwnProfileInput,
  UpdateUserInput,
} from "../schemas/index.js";

const DUPLICATE_KEY_CODE = 11000;

const isDuplicateKeyError = (err: unknown): boolean =>
  err instanceof mongo.MongoServerError && err.code === DUPLICATE_KEY_CODE;

const findUserOrFail = async (id: string): Promise<UserDocument> => {
  if (!isValidObjectId(id)) {
    throw new NotFoundError("User not found", ERROR_CODES.USER_NOT_FOUND);
  }

  const user = await User.findById(id);

  if (!user) {
    throw new NotFoundError("User not found", ERROR_CODES.USER_NOT_FOUND);
  }

  return user;
};

const assertEmailAvailable = async (
  email: string,
  excludeId?: string,
): Promise<void> => {
  const existing = await User.exists({
    email,
    ...(excludeId ? { _id: { $ne: excludeId } } : {}),
  });

  if (existing) {
    throw new ConflictError("Email already in use", ERROR_CODES.EMAIL_IN_USE);
  }
};

const assertNotLastActiveCoordinator = async (
  user: UserDocument,
  nextRole: UserRole,
  nextActive: boolean,
): Promise<void> => {
  const isActiveCoordinator = user.role === "coordinator" && user.active;

  const remainsActiveCoordinator =
    nextRole === "coordinator" && nextActive === true;

  if (!isActiveCoordinator || remainsActiveCoordinator) {
    return;
  }

  const otherActiveCoordinators = await User.countDocuments({
    _id: { $ne: user._id },
    role: "coordinator",
    active: true,
  });

  if (otherActiveCoordinators === 0) {
    throw new ConflictError(
      "Cannot remove the last active coordinator",
      ERROR_CODES.LAST_COORDINATOR,
    );
  }
};

const listUsers = async (): Promise<UserDocument[]> =>
  User.find().sort({ name: 1, _id: 1 });

const getUserById = async (id: string): Promise<UserDocument> =>
  findUserOrFail(id);

const createUser = async (input: CreateUserInput): Promise<UserDocument> => {
  await assertEmailAvailable(input.email);

  const passwordHash = await bcrypt.hash(input.password, 10);

  try {
    return await User.create({
      name: input.name,
      email: input.email,
      passwordHash,
      role: input.role,
      phone: input.phone ?? null,
      active: input.active ?? true,
    });
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new ConflictError("Email already in use", ERROR_CODES.EMAIL_IN_USE);
    }

    throw err;
  }
};

const updateUser = async (
  id: string,
  input: UpdateUserInput,
  actorId: string,
): Promise<UserDocument> => {
  const user = await findUserOrFail(id);
  const isSelf = user.id === actorId;

  if (input.password && isSelf) {
    if (!input.currentPassword) {
      throw new BadRequestError(
        "Current password is required",
        ERROR_CODES.CURRENT_PASSWORD_REQUIRED,
      );
    }

    const validPassword = await bcrypt.compare(
      input.currentPassword,
      user.passwordHash,
    );

    if (!validPassword) {
      throw new BadRequestError(
        "Current password is incorrect",
        ERROR_CODES.INVALID_CURRENT_PASSWORD,
      );
    }
  }

  if (input.email !== undefined && input.email !== user.email) {
    await assertEmailAvailable(input.email, user.id);
  }

  await assertNotLastActiveCoordinator(
    user,
    input.role ?? user.role,
    input.active ?? user.active,
  );

  if (input.name !== undefined) {
    user.name = input.name;
  }

  if (input.email !== undefined) {
    user.email = input.email;
  }

  if (input.phone !== undefined) {
    user.phone = input.phone;
  }

  if (input.role !== undefined) {
    user.role = input.role;
  }

  if (input.active !== undefined) {
    user.active = input.active;
  }

  if (input.password !== undefined) {
    user.passwordHash = await bcrypt.hash(input.password, 10);
  }

  try {
    await user.save();
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new ConflictError("Email already in use", ERROR_CODES.EMAIL_IN_USE);
    }

    throw err;
  }

  return user;
};

const updateOwnProfile = async (
  userId: string,
  input: UpdateOwnProfileInput,
): Promise<UserDocument> => {
  const user = await findUserOrFail(userId);

  if (input.name !== undefined) {
    user.name = input.name;
  }

  if (input.phone !== undefined) {
    user.phone = input.phone;
  }

  await user.save();

  return user;
};

const changeOwnPassword = async (
  userId: string,
  currentPassword: string,
  newPassword: string,
): Promise<void> => {
  const user = await findUserOrFail(userId);

  const validPassword = await bcrypt.compare(
    currentPassword,
    user.passwordHash,
  );

  if (!validPassword) {
    throw new BadRequestError(
      "Current password is incorrect",
      ERROR_CODES.INVALID_CURRENT_PASSWORD,
    );
  }

  user.passwordHash = await bcrypt.hash(newPassword, 10);
  await user.save();
};

const deleteUser = async (id: string): Promise<void> => {
  const user = await findUserOrFail(id);

  await assertNotLastActiveCoordinator(user, "volunteer", false);
  await user.deleteOne();
};

export {
  changeOwnPassword,
  createUser,
  deleteUser,
  getUserById,
  listUsers,
  updateOwnProfile,
  updateUser,
};
