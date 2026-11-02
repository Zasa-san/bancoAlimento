import { Alert, Button, Card, Flex, Form, Input } from "antd";
import { useState } from "react";
import { useNavigate } from "react-router";
import { z } from "zod";

import { useAuth } from "../../providers";
import { type LoginInput, loginSchema } from "../../schemas";
import { ApiError } from "../../services";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form] = Form.useForm<LoginInput>();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (values: LoginInput) => {
    const parsed = loginSchema.safeParse(values);
    if (!parsed.success) {
      const { fieldErrors } = z.flattenError(parsed.error);
      form.setFields([
        { name: "email", errors: fieldErrors.email },
        { name: "password", errors: fieldErrors.password },
      ]);
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await login(parsed.data);
      await navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 401
          ? "Credenciales inválidas"
          : "No se pudo iniciar sesión. Intentá de nuevo.",
      );
      setSubmitting(false);
    }
  };

  return (
    <Flex
      vertical
      flex={1}
      justify="top"
      align="center"
      gap={1}
      style={{ padding: 24 }}
    >
      <Card
        title="Banco de Alimentos"
        styles={{
          root: { width: 440 },
        }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          disabled={submitting}
        >
          <Form.Item name="email" label="Email">
            <Input autoComplete="email" />
          </Form.Item>
          <Form.Item name="password" label="Contraseña">
            <Input.Password autoComplete="current-password" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={submitting}>
            Ingresar
          </Button>
        </Form>
      </Card>
      {error && <Alert type="error" title={error} showIcon />}
    </Flex>
  );
};

export { Login };
