import type { MenuProps } from "antd";
import { Button, Flex, Layout, Menu, Space, Typography } from "antd";
import { Outlet, useLocation, useNavigate } from "react-router";

import { useAuth } from "../providers";
import type { UserRole } from "../types";
import { isAuthorized } from "./authorization";

interface AppMenuItem {
  key: string;
  label: string;
  needsAuthorization?: readonly UserRole[];
}

const MENU_ITEMS: AppMenuItem[] = [
  { key: "/dashboard", label: "Dashboard" },
  {
    key: "/users",
    label: "Usuarios",
    needsAuthorization: ["coordinator"],
  },
  { key: "/profile", label: "Mi perfil" },
];

const AppLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const selectedKey = location.pathname.startsWith("/users")
    ? "/users"
    : location.pathname;

  const menuItems: MenuProps["items"] = MENU_ITEMS.flatMap(
    ({ needsAuthorization, ...item }) =>
      isAuthorized(user, needsAuthorization) ? [item] : [],
  );

  const handleLogout = async () => {
    await logout();
    await navigate("/", { replace: true });
  };

  return (
    <Layout style={{ minHeight: "100dvh", width: "100%" }}>
      {user && (
        <Layout.Header>
          <Flex align="center" justify="space-between" gap="middle">
            <Typography.Text strong style={{ color: "#fff" }}>
              Banco de Alimentos
            </Typography.Text>

            <Menu
              theme="dark"
              mode="horizontal"
              selectedKeys={[selectedKey]}
              onClick={({ key }) => navigate(key)}
              items={menuItems}
            />

            <Space>
              <Typography.Text style={{ color: "rgba(255, 255, 255, 0.85)" }}>
                {user.name} ·{" "}
                {user.role === "coordinator" ? "Coordinador" : "Voluntario"}
              </Typography.Text>
              <Button onClick={handleLogout}>Cerrar sesión</Button>
            </Space>
          </Flex>
        </Layout.Header>
      )}

      <Layout.Content>
        <Outlet />
      </Layout.Content>
    </Layout>
  );
};

export { AppLayout };
