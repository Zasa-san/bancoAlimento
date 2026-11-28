const USER_ROLES = ["coordinator", "volunteer"] as const;

type UserRole = (typeof USER_ROLES)[number];

const USER_ROLE_LABELS: Record<UserRole, string> = {
  coordinator: "Coordinador",
  volunteer: "Voluntario",
};

interface UserDto {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export type { UserDto, UserRole };
export { USER_ROLE_LABELS, USER_ROLES };
