type UserRole = "coordinator" | "volunteer";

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
