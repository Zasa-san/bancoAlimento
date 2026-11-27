import type { TableColumnsType } from "antd";
import {
  Alert,
  App,
  Button,
  Flex,
  Popconfirm,
  Space,
  Table,
  Tag,
  Typography,
} from "antd";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

import { useAuth } from "../../providers";
import {
  deleteUser,
  getErrorMessage,
  listUsers,
  updateUser,
} from "../../services";
import type { UserDto, UserRole } from "../../types";

const ROLE_LABELS: Record<UserRole, string> = {
  coordinator: "Coordinador",
  volunteer: "Voluntario",
};

const UsersList = () => {
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const { message } = App.useApp();
  const [users, setUsers] = useState<UserDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    listUsers()
      .then((data) => {
        if (active) {
          setUsers(data);
        }
      })
      .catch((err) => {
        if (active) {
          setError(getErrorMessage(err, "No se pudieron cargar los usuarios."));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleToggleActive = async (record: UserDto) => {
    try {
      const updated = await updateUser(record.id, {
        active: !record.active,
      });

      setUsers((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
      message.success(
        updated.active ? "Usuario activado" : "Usuario desactivado",
      );
    } catch (err) {
      message.error(getErrorMessage(err, "No se pudo actualizar el usuario."));
    }
  };

  const handleDelete = async (record: UserDto) => {
    try {
      await deleteUser(record.id);
      setUsers((current) => current.filter((item) => item.id !== record.id));
      message.success("Usuario eliminado");
    } catch (err) {
      message.error(getErrorMessage(err, "No se pudo eliminar el usuario."));
    }
  };

  const columns: TableColumnsType<UserDto> = [
    {
      title: "Nombre",
      dataIndex: "name",
      render: (name: string, record) =>
        record.id === currentUser?.id ? `${name} (vos)` : name,
    },
    {
      title: "Email",
      dataIndex: "email",
    },
    {
      title: "Teléfono",
      dataIndex: "phone",
      render: (phone: string | null) => phone ?? "-",
    },
    {
      title: "Rol",
      dataIndex: "role",
      render: (role: UserRole) => (
        <Tag color={role === "coordinator" ? "blue" : "default"}>
          {ROLE_LABELS[role]}
        </Tag>
      ),
    },
    {
      title: "Estado",
      dataIndex: "active",
      render: (active: boolean) => (
        <Tag color={active ? "green" : "red"}>
          {active ? "Activo" : "Inactivo"}
        </Tag>
      ),
    },
    {
      title: "Acciones",
      key: "actions",
      render: (_, record) => {
        const isSelf = record.id === currentUser?.id;

        return (
          <Space wrap>
            <Button
              type="link"
              onClick={() => navigate(`/users/${record.id}/edit`)}
            >
              Editar
            </Button>

            {!isSelf && (
              <>
                <Popconfirm
                  title={
                    record.active ? "¿Desactivar usuario?" : "¿Activar usuario?"
                  }
                  description={
                    record.active
                      ? "El usuario no podrá iniciar sesión."
                      : "El usuario podrá iniciar sesión nuevamente."
                  }
                  okText="Sí"
                  cancelText="No"
                  onConfirm={() => handleToggleActive(record)}
                >
                  <Button type="link">
                    {record.active ? "Desactivar" : "Activar"}
                  </Button>
                </Popconfirm>

                <Popconfirm
                  title="¿Eliminar usuario?"
                  description="Esta acción es permanente."
                  okText="Eliminar"
                  cancelText="Cancelar"
                  okButtonProps={{ danger: true }}
                  onConfirm={() => handleDelete(record)}
                >
                  <Button type="link" danger>
                    Eliminar
                  </Button>
                </Popconfirm>
              </>
            )}
          </Space>
        );
      },
    },
  ];

  return (
    <Flex vertical gap="large" style={{ padding: 24 }}>
      <Flex justify="space-between" align="center" wrap gap="small">
        <Typography.Title level={3} style={{ margin: 0 }}>
          Usuarios
        </Typography.Title>
        <Button type="primary" onClick={() => navigate("/users/new")}>
          Nuevo usuario
        </Button>
      </Flex>

      {error && <Alert type="error" title={error} showIcon />}

      <Table<UserDto>
        rowKey="id"
        columns={columns}
        dataSource={users}
        loading={loading}
        pagination={false}
        locale={{ emptyText: "No hay usuarios" }}
        scroll={{ x: true }}
      />
    </Flex>
  );
};

export { UsersList };
