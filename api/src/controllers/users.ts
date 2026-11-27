import type { Request, RequestHandler } from "express";

import { ERROR_CODES, UnauthorizedError } from "../errors/index.js";
import type {
  ChangePasswordInput,
  CreateUserInput,
  UpdateOwnProfileInput,
  UpdateUserInput,
} from "../schemas/index.js";
import {
  changeOwnPassword,
  createUser,
  deleteUser,
  getUserById,
  listUsers,
  updateOwnProfile,
  updateUser,
} from "../services/index.js";
import { toUserDto } from "../types/index.js";
import type { UserDto } from "../types/index.js";

const getActor = (req: Request): UserDto => {
  if (!req.user) {
    throw new UnauthorizedError(
      "Authentication required",
      ERROR_CODES.AUTH_REQUIRED,
    );
  }

  return req.user;
};

const getParam = (req: Request, name: string): string => {
  const value = req.params[name];

  return typeof value === "string" ? value : "";
};

const listUsersController: RequestHandler = async (_req, res) => {
  const users = await listUsers();

  res.status(200).json({ users: users.map((user) => toUserDto(user)) });
};

const getUserController: RequestHandler = async (req, res) => {
  const user = await getUserById(getParam(req, "id"));

  res.status(200).json({ user: toUserDto(user) });
};

const createUserController: RequestHandler = async (req, res) => {
  const input = req.body as CreateUserInput;
  const user = await createUser(input);

  res.status(201).json({ user: toUserDto(user) });
};

const updateUserController: RequestHandler = async (req, res) => {
  const actor = getActor(req);
  const input = req.body as UpdateUserInput;
  const user = await updateUser(getParam(req, "id"), input, actor.id);

  res.status(200).json({ user: toUserDto(user) });
};

const deleteUserController: RequestHandler = async (req, res) => {
  await deleteUser(getParam(req, "id"));

  res.status(204).end();
};

const updateOwnProfileController: RequestHandler = async (req, res) => {
  const actor = getActor(req);
  const input = req.body as UpdateOwnProfileInput;
  const user = await updateOwnProfile(actor.id, input);

  res.status(200).json({ user: toUserDto(user) });
};

const changeOwnPasswordController: RequestHandler = async (req, res) => {
  const actor = getActor(req);
  const { currentPassword, newPassword } = req.body as ChangePasswordInput;

  await changeOwnPassword(actor.id, currentPassword, newPassword);

  res.status(204).end();
};

export {
  changeOwnPasswordController,
  createUserController,
  deleteUserController,
  getUserController,
  listUsersController,
  updateOwnProfileController,
  updateUserController,
};
