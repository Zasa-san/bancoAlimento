import type { UserDto } from "../../src/types";

const buildUser = (overrides: Partial<UserDto> = {}): UserDto => ({
  id: "1",
  name: "Coordinator",
  email: "admin@banco.org",
  phone: null,
  role: "coordinator",
  active: true,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  ...overrides,
});

export { buildUser };
