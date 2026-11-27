import { Alert, App, Button, Card, Flex, Form, Input, Typography } from "antd";
import { useState } from "react";
import { useNavigate } from "react-router";

import {
  type CreateUserFormValues,
  type CreateUserInput,
  createUserSchema,
} from "../../schemas";
import { createUser } from "../../services";
import {
  getFormErrorMessage,
  setZodFieldErrors,
} from "../../services/formErrors";
import { UserFields } from "./UserFields";

const UserCreate = () => {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [form] = Form.useForm<CreateUserFormValues>();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (values: CreateUserFormValues) => {
    const parsed = createUserSchema.safeParse(values);

    if (!parsed.success) {
      setZodFieldErrors(form, parsed.error);
      return;
    }

    const input: CreateUserInput = {
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password,
      role: parsed.data.role,
      phone: parsed.data.phone,
      active: parsed.data.active,
    };

    setSubmitting(true);
    setError(null);

    try {
      await createUser(input);
      message.success("Usuario creado");
      await navigate("/users");
    } catch (err) {
      setError(getFormErrorMessage(form, err, "No se pudo crear el usuario."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Flex vertical gap="large" style={{ padding: 24 }}>
      <Flex justify="space-between" align="center">
        <Typography.Title level={3} style={{ margin: 0 }}>
          Nuevo usuario
        </Typography.Title>
        <Button onClick={() => navigate("/users")}>Volver</Button>
      </Flex>

      {error && <Alert type="error" title={error} showIcon />}

      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          disabled={submitting}
          initialValues={{
            name: "",
            email: "",
            phone: "",
            password: "",
            confirmPassword: "",
            role: "volunteer",
            active: true,
          }}
        >
          <UserFields>
            <Form.Item name="password" label="Contraseña">
              <Input.Password autoComplete="new-password" />
            </Form.Item>
            <Form.Item name="confirmPassword" label="Confirmar contraseña">
              <Input.Password autoComplete="new-password" />
            </Form.Item>
          </UserFields>

          <Flex gap="small">
            <Button type="primary" htmlType="submit" loading={submitting}>
              Crear
            </Button>
            <Button onClick={() => navigate("/users")}>Cancelar</Button>
          </Flex>
        </Form>
      </Card>
    </Flex>
  );
};

export { UserCreate };
