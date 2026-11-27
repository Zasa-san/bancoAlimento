import {
  CloseOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from "@ant-design/icons";
import type { MenuProps } from "antd";
import {
  Button,
  Drawer,
  Flex,
  Grid,
  Layout,
  Menu,
  theme,
  Typography,
} from "antd";
import { useState } from "react";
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

interface NavigationProps {
  items: MenuProps["items"];
  selectedKey: string;
  onNavigate?: () => void;
}

const Navigation = ({ items, selectedKey, onNavigate }: NavigationProps) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    await navigate("/", { replace: true });
  };

  return (
    <Flex
      vertical
      justify="space-between"
      style={{ height: "100%", paddingTop: 16 }}
    >
      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={[selectedKey]}
        onClick={({ key }) => {
          navigate(key);
          onNavigate?.();
        }}
        items={items}
      />

      <Flex vertical gap="small" style={{ padding: 16 }}>
        <Typography.Text strong style={{ color: "#fff" }}>
          {user?.name}
        </Typography.Text>
        <Typography.Text style={{ color: "rgba(255, 255, 255, 0.65)" }}>
          {user?.role === "coordinator" ? "Coordinador" : "Voluntario"}
        </Typography.Text>
        <Button block onClick={handleLogout}>
          Cerrar sesión
        </Button>
      </Flex>
    </Flex>
  );
};

const AppLayout = () => {
  const { user } = useAuth();
  const location = useLocation();
  const screens = Grid.useBreakpoint();
  const { token } = theme.useToken();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isMobile = !screens.lg;
  const selectedKey = location.pathname.startsWith("/users")
    ? "/users"
    : location.pathname;

  const menuItems: MenuProps["items"] = MENU_ITEMS.flatMap(
    ({ needsAuthorization, ...item }) =>
      isAuthorized(user, needsAuthorization) ? [item] : [],
  );

  const toggleNavigation = () => {
    if (isMobile) {
      setDrawerOpen(true);
    } else {
      setCollapsed((current) => !current);
    }
  };

  if (!user) {
    return (
      <Layout style={{ minHeight: "100dvh", width: "100%" }}>
        <Layout.Content>
          <Outlet />
        </Layout.Content>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: "100dvh", width: "100%" }}>
      {!isMobile && (
        <Layout.Sider
          theme="dark"
          width={240}
          collapsedWidth={0}
          collapsible
          collapsed={collapsed}
          trigger={null}
          style={{
            borderRight: collapsed ? "0px" : `1px solid ${token.colorBorder}`,
          }}
        >
          <Navigation items={menuItems} selectedKey={selectedKey} />
        </Layout.Sider>
      )}

      <Layout>
        <Layout.Header
          style={{
            height: 48,
            lineHeight: "48px",
            paddingInline: token.paddingLG,
          }}
        >
          <Flex align="center" gap="middle">
            <Typography.Title level={4} style={{ margin: 0, color: "#fff" }}>
              Banco de Alimentos
            </Typography.Title>
            <Button
              type="text"
              icon={
                isMobile || collapsed ? (
                  <MenuUnfoldOutlined style={{ fontSize: 20 }} />
                ) : (
                  <MenuFoldOutlined style={{ fontSize: 20 }} />
                )
              }
              onClick={toggleNavigation}
              aria-label="Menú"
              style={{ color: "#fff" }}
            />
          </Flex>
        </Layout.Header>

        <Layout.Content>
          <Outlet />
        </Layout.Content>
      </Layout>

      {isMobile && (
        <Drawer
          title="Menú"
          placement="left"
          size={240}
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          closeIcon={<CloseOutlined style={{ color: "#fff" }} />}
          styles={{
            header: {
              background: "#001529",
              color: "#fff",
            },
            body: {
              padding: 0,
              background: "#001529",
            },
            section: {
              borderRight: `1px solid ${token.colorBorder}`,
            },
          }}
        >
          <Navigation
            items={menuItems}
            selectedKey={selectedKey}
            onNavigate={() => setDrawerOpen(false)}
          />
        </Drawer>
      )}
    </Layout>
  );
};

export { AppLayout };
