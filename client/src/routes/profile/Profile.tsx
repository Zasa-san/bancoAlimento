import {
  Alert,
  App,
  Button,
  Card,
  Descriptions,
  Flex,
  Form,
  Input,
  Tag,
  Typography,
} from "antd";
import { useEffect, useState } from "react";

import { useAuth } from "../../providers";
import {
  type ChangePasswordFormValues,
  changePasswordSchema,
  type UpdateProfileInput,
  updateProfileSchema,
} from "../../schemas";
import { changePassword, updateMe } from "../../services";
import {
  getFormErrorMessage,
  setZodFieldErrors,
} from "../../services/formErrors";

const Profile = () => {
  const { user, syncUser } = useAuth();
  const { message } = App.useApp();
  const [profileForm] = Form.useForm<UpdateProfileInput>();
  const [passwordForm] = Form.useForm<ChangePasswordFormValues>();
  const [profileSubmitting, setProfileSubmitting] = useState(false);
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      profileForm.setFieldsValue({
        name: user.name,
        phone: user.phone ?? undefined,
      });
    }
  }, [user, profileForm]);

  if (!user) {
    return null;
  }

  const handleProfileSubmit = async (values: UpdateProfileInput) => {
    const parsed = updateProfileSchema.safeParse(values);

    if (!parsed.success) {
      setZodFieldErrors(profileForm, parsed.error);
      return;
    }

    setProfileSubmitting(true);
    setProfileError(null);

    try {
      const updated = await updateMe(parsed.data);
      syncUser(updated);
      message.success("Perfil actualizado");
    } catch (err) {
      setProfileError(
        getFormErrorMessage(
          profileForm,
          err,
          "No se pudo actualizar el perfil.",
        ),
      );
    } finally {
      setProfileSubmitting(false);
    }
  };

  const handlePasswordSubmit = async (values: ChangePasswordFormValues) => {
    const parsed = changePasswordSchema.safeParse(values);

    if (!parsed.success) {
      setZodFieldErrors(passwordForm, parsed.error);
      return;
    }

    setPasswordSubmitting(true);
    setPasswordError(null);

    try {
      await changePassword({
        currentPassword: parsed.data.currentPassword,
        newPassword: parsed.data.newPassword,
      });
      passwordForm.resetFields();
      message.success("Contraseña actualizada");
    } catch (err) {
      setPasswordError(
        getFormErrorMessage(
          passwordForm,
          err,
          "No se pudo cambiar la contraseña.",
        ),
      );
    } finally {
      setPasswordSubmitting(false);
    }
  };

  return (
    <Flex vertical gap="large" style={{ padding: 24 }}>
      <Typography.Title level={3} style={{ margin: 0 }}>
        Mi perfil
      </Typography.Title>

      <Card title="Datos personales">
        <Descriptions
          column={1}
          items={[
            {
              key: "email",
              label: "Email",
              children: user.email,
            },
            {
              key: "role",
              label: "Rol",
              children: (
                <Tag color={user.role === "coordinator" ? "blue" : "default"}>
                  {user.role === "coordinator" ? "Coordinador" : "Voluntario"}
                </Tag>
              ),
            },
            {
              key: "active",
              label: "Estado",
              children: (
                <Tag color={user.active ? "green" : "red"}>
                  {user.active ? "Activo" : "Inactivo"}
                </Tag>
              ),
            },
          ]}
        />
      </Card>

      <Card title="Editar datos">
        {profileError && <Alert type="error" title={profileError} showIcon />}

        <Form
          form={profileForm}
          layout="vertical"
          onFinish={handleProfileSubmit}
          disabled={profileSubmitting}
        >
          <Form.Item name="name" label="Nombre">
            <Input />
          </Form.Item>
          <Form.Item name="phone" label="Teléfono">
            <Input />
          </Form.Item>

          <Button type="primary" htmlType="submit" loading={profileSubmitting}>
            Guardar
          </Button>
        </Form>
      </Card>

      <Card title="Cambiar contraseña">
        {passwordError && <Alert type="error" title={passwordError} showIcon />}

        <Form
          form={passwordForm}
          layout="vertical"
          onFinish={handlePasswordSubmit}
          disabled={passwordSubmitting}
          initialValues={{
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
          }}
        >
          <Form.Item name="currentPassword" label="Contraseña actual">
            <Input.Password autoComplete="current-password" />
          </Form.Item>
          <Form.Item name="newPassword" label="Nueva contraseña">
            <Input.Password autoComplete="new-password" />
          </Form.Item>
          <Form.Item name="confirmPassword" label="Confirmar nueva contraseña">
            <Input.Password autoComplete="new-password" />
          </Form.Item>

          <Button type="primary" htmlType="submit" loading={passwordSubmitting}>
            Cambiar contraseña
          </Button>
        </Form>
      </Card>
    </Flex>
  );
};

export { Profile };
