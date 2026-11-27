import { Form, Input, Select, Switch } from "antd";
import type { ReactNode } from "react";

import { USER_ROLES, type UserRole } from "../../types";

const ROLE_LABELS: Record<UserRole, string> = {
  coordinator: "Coordinador",
  volunteer: "Voluntario",
};

const ROLE_OPTIONS = USER_ROLES.map((role) => ({
  value: role,
  label: ROLE_LABELS[role],
}));

interface UserFieldsProps {
  children?: ReactNode;
  isSelf?: boolean;
}

const UserFields = ({ children, isSelf = false }: UserFieldsProps) => (
  <>
    <Form.Item name="name" label="Nombre">
      <Input />
    </Form.Item>
    <Form.Item name="email" label="Email">
      <Input autoComplete="email" />
    </Form.Item>
    {children}
    <Form.Item name="phone" label="Teléfono">
      <Input />
    </Form.Item>
    <Form.Item name="role" label="Rol">
      <Select options={ROLE_OPTIONS} disabled={isSelf} />
    </Form.Item>
    <Form.Item name="active" label="Activo" valuePropName="checked">
      <Switch disabled={isSelf} />
    </Form.Item>
  </>
);

export { UserFields };
