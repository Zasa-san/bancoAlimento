import {
  Alert,
  App,
  Button,
  Card,
  Flex,
  Form,
  Input,
  Spin,
  Typography,
} from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";

import { useAuth } from "../../providers";
import {
  updateUserFormSchema,
  type UpdateUserFormValues,
  type UpdateUserPayload,
} from "../../schemas";
import { getErrorMessage, getUser, updateUser } from "../../services";
import {
  getFormErrorMessage,
  setZodFieldErrors,
} from "../../services/formErrors";
import { UserFields } from "./UserFields";

const UserEdit = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user: currentUser, syncUser } = useAuth();
  const { message } = App.useApp();
  const [form] = Form.useForm<UpdateUserFormValues>();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      return;
    }

    let ignore = true;

    getUser(id)
      .then((user) => {
        if (!ignore) {
          return;
        }

        form.setFieldsValue({
          name: user.name,
          email: user.email,
          phone: user.phone ?? undefined,
          role: user.role,
          active: user.active,
        });
      })
      .catch((err) => {
        if (ignore) {
          setLoadError(getErrorMessage(err, "No se pudo cargar el usuario."));
        }
      })
      .finally(() => {
        if (ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = false;
    };
  }, [id, form]);

  const handleSubmit = async (values: UpdateUserFormValues) => {
    if (!id) {
      return;
    }

    const isSelf = id === currentUser?.id;
    const parsed = updateUserFormSchema.safeParse(values);

    if (!parsed.success) {
      setZodFieldErrors(form, parsed.error);
      return;
    }

    if (isSelf && parsed.data.password && !parsed.data.currentPassword) {
      form.setFields([
        {
          name: "currentPassword",
          errors: ["Ingresá tu contraseña actual"],
        },
      ]);
      return;
    }

    const payload: UpdateUserPayload = {
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      role: parsed.data.role,
      active: parsed.data.active,
    };

    if (parsed.data.password) {
      payload.password = parsed.data.password;

      if (isSelf) {
        payload.currentPassword = parsed.data.currentPassword;
      }
    }

    setSubmitting(true);
    setError(null);

    try {
      const updated = await updateUser(id, payload);

      if (isSelf) {
        syncUser(updated);
      }

      message.success("Usuario actualizado");
      await navigate("/users");
    } catch (err) {
      setError(
        getFormErrorMessage(form, err, "No se pudo actualizar el usuario."),
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!id) {
    return (
      <Flex vertical gap="middle" style={{ padding: 24 }}>
        <Alert type="error" title="Usuario inválido." showIcon />
        <Button onClick={() => navigate("/users")}>Volver al listado</Button>
      </Flex>
    );
  }

  if (loading) {
    return (
      <Flex align="center" justify="center" style={{ padding: 48 }}>
        <Spin size="large" />
      </Flex>
    );
  }

  if (loadError) {
    return (
      <Flex vertical gap="middle" style={{ padding: 24 }}>
        <Alert type="error" title={loadError} showIcon />
        <Button onClick={() => navigate("/users")}>Volver al listado</Button>
      </Flex>
    );
  }

  return (
    <Flex vertical gap="large" style={{ padding: 24 }}>
      <Flex justify="space-between" align="center">
        <Typography.Title level={3} style={{ margin: 0 }}>
          Editar usuario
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
            currentPassword: "",
            password: "",
            confirmPassword: "",
          }}
        >
          <UserFields isSelf={id === currentUser?.id}>
            {id === currentUser?.id && (
              <Form.Item name="currentPassword" label="Contraseña actual">
                <Input.Password autoComplete="current-password" />
              </Form.Item>
            )}
            <Form.Item
              name="password"
              label="Nueva contraseña"
              extra="Dejar vacío para no cambiarla"
            >
              <Input.Password autoComplete="new-password" />
            </Form.Item>
            <Form.Item
              name="confirmPassword"
              label="Confirmar nueva contraseña"
            >
              <Input.Password autoComplete="new-password" />
            </Form.Item>
          </UserFields>

          <Flex gap="small">
            <Button type="primary" htmlType="submit" loading={submitting}>
              Guardar
            </Button>
            <Button onClick={() => navigate("/users")}>Cancelar</Button>
          </Flex>
        </Form>
      </Card>
    </Flex>
  );
};

export { UserEdit };
