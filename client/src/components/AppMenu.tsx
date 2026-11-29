import type { MenuProps } from "antd";
import { Menu } from "antd";
import { useLocation, useNavigate } from "react-router";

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
  {
    key: "/products",
    label: "Productos",
    needsAuthorization: ["coordinator"],
  },
  { key: "/stock", label: "Stock" },
  { key: "/movements", label: "Movimientos" },
  { key: "/profile", label: "Mi perfil" },
];

interface AppMenuProps {
  onNavigate?: () => void;
}

const AppMenu = ({ onNavigate }: AppMenuProps) => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const selectedKey =
    MENU_ITEMS.find((item) => location.pathname.startsWith(item.key))?.key ??
    location.pathname;

  const items: MenuProps["items"] = MENU_ITEMS.flatMap(
    ({ needsAuthorization, ...item }) =>
      isAuthorized(user, needsAuthorization) ? [item] : [],
  );

  return (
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
  );
};

export { AppMenu };
