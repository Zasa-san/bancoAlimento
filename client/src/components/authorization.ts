import type { UserDto, UserRole } from "../types";

const isAuthorized = (
  user: UserDto | null,
  roles?: readonly UserRole[],
): boolean => {
  if (!user) {
    return false;
  }

  return !roles || roles.includes(user.role);
};

export { isAuthorized };
