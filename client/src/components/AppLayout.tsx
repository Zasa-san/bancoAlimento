import {
  CloseOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from "@ant-design/icons";
import { Button, Drawer, Flex, Grid, Layout, theme, Typography } from "antd";
import { useState } from "react";
import { Outlet } from "react-router";

import { useAuth } from "../providers";
import { AppMenu } from "./AppMenu";
import { UserCard } from "./UserCard";

interface NavigationProps {
  onNavigate?: () => void;
}

const Navigation = ({ onNavigate }: NavigationProps) => (
  <Flex
    vertical
    justify="space-between"
    style={{ height: "100%", paddingTop: 16 }}
  >
    <AppMenu onNavigate={onNavigate} />
    <UserCard />
  </Flex>
);

const AppLayout = () => {
  const { user } = useAuth();
  const screens = Grid.useBreakpoint();
  const { token } = theme.useToken();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isMobile = !screens.lg;

  const toggleMenu = () => {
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
          <Navigation />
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
              onClick={toggleMenu}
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
          <Navigation onNavigate={() => setDrawerOpen(false)} />
        </Drawer>
      )}
    </Layout>
  );
};

export { AppLayout };
