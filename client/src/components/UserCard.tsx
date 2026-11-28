import { Button, Flex, Typography } from "antd";
import { useNavigate } from "react-router";

import { useAuth } from "../providers";
import type { UserRole } from "../types";

const ROLE_LABELS: Record<UserRole, string> = {
  coordinator: "Coordinador",
  volunteer: "Voluntario",
};

const UserCard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    await navigate("/", { replace: true });
  };

  return (
    <Flex vertical gap="small" style={{ padding: 16 }}>
      <Typography.Text strong style={{ color: "#fff" }}>
        {user?.name}
      </Typography.Text>
      <Typography.Text style={{ color: "rgba(255, 255, 255, 0.65)" }}>
        {user ? ROLE_LABELS[user.role] : null}
      </Typography.Text>
      <Button block onClick={handleLogout}>
        Cerrar sesión
      </Button>
    </Flex>
  );
};

export { UserCard };
