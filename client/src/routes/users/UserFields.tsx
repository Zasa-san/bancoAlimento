import { Form, Input, Select, Switch } from "antd";
import type { ReactNode } from "react";

import { USER_ROLE_LABELS, USER_ROLES } from "../../types";

const ROLE_OPTIONS = USER_ROLES.map((role) => ({
  value: role,
  label: USER_ROLE_LABELS[role],
}));

interface UserFieldsProps {
  children?: ReactNode;
  isSelf?: boolean;
  emailReadOnly?: boolean;
}

const UserFields = ({
  children,
  isSelf = false,
  emailReadOnly = false,
}: UserFieldsProps) => (
  <>
    <Form.Item name="name" label="Nombre">
      <Input />
    </Form.Item>
    <Form.Item
      name="email"
      label="Email"
      extra={emailReadOnly ? "El email no se puede modificar." : undefined}
    >
      <Input autoComplete="email" disabled={emailReadOnly} />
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
