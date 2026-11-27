import type {
  ChangePasswordInput,
  CreateUserInput,
  UpdateProfileInput,
  UpdateUserPayload,
} from "../schemas";
import type { UserDto } from "../types";
import { http } from "./http";

const listUsers = async (): Promise<UserDto[]> => {
  const { data } = await http.get<{ users: UserDto[] }>("/users");

  return data.users;
};

const getUser = async (id: string): Promise<UserDto> => {
  const { data } = await http.get<{ user: UserDto }>(`/users/${id}`);

  return data.user;
};

const createUser = async (input: CreateUserInput): Promise<UserDto> => {
  const { data } = await http.post<{ user: UserDto }>("/users", input);

  return data.user;
};

const updateUser = async (
  id: string,
  input: UpdateUserPayload,
): Promise<UserDto> => {
  const { data } = await http.patch<{ user: UserDto }>(`/users/${id}`, input);

  return data.user;
};

const deleteUser = async (id: string): Promise<void> => {
  await http.delete(`/users/${id}`);
};

const updateMe = async (input: UpdateProfileInput): Promise<UserDto> => {
  const { data } = await http.patch<{ user: UserDto }>("/users/me", input);

  return data.user;
};

const changePassword = async (input: ChangePasswordInput): Promise<void> => {
  await http.patch("/users/me/password", input);
};

export {
  changePassword,
  createUser,
  deleteUser,
  getUser,
  listUsers,
  updateMe,
  updateUser,
};
