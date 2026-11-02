import { Layout } from "antd";
import { Outlet } from "react-router";

const AppLayout = () => (
  <Layout style={{ minHeight: "100dvh", width: "100%" }}>
    <Outlet />
  </Layout>
);

export { AppLayout };
