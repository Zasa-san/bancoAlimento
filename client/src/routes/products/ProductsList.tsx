import type { TableColumnsType } from "antd";
import {
  Alert,
  App,
  Button,
  Flex,
  Input,
  Popconfirm,
  Space,
  Table,
  Tag,
  Typography,
} from "antd";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";

import {
  deleteProduct,
  getErrorMessage,
  listProducts,
  updateProduct,
} from "../../services";
import {
  PRODUCT_UNIT_LABELS,
  type ProductDto,
  type ProductUnit,
} from "../../types";

const UNIT_FILTERS = (
  Object.entries(PRODUCT_UNIT_LABELS) as [ProductUnit, string][]
).map(([value, label]) => ({ text: label, value }));

const ProductsList = () => {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let ignore = true;

    listProducts()
      .then((data) => {
        if (ignore) {
          setProducts(data);
        }
      })
      .catch((err) => {
        if (ignore) {
          setError(
            getErrorMessage(err, "No se pudieron cargar los productos."),
          );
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
  }, []);

  const visibleProducts = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) {
      return products;
    }

    return products.filter((product) =>
      product.name.toLowerCase().includes(term),
    );
  }, [products, search]);

  const handleToggleActive = async (record: ProductDto) => {
    try {
      const updated = await updateProduct(record.id, {
        active: !record.active,
      });

      setProducts((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
      message.success(
        updated.active ? "Producto activado" : "Producto desactivado",
      );
    } catch (err) {
      message.error(getErrorMessage(err, "No se pudo actualizar el producto."));
    }
  };

  const handleDelete = async (record: ProductDto) => {
    try {
      await deleteProduct(record.id);
      setProducts((current) => current.filter((item) => item.id !== record.id));
      message.success("Producto eliminado");
    } catch (err) {
      message.error(getErrorMessage(err, "No se pudo eliminar el producto."));
    }
  };

  const columns: TableColumnsType<ProductDto> = [
    {
      title: "Nombre",
      dataIndex: "name",
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    {
      title: "Unidad",
      dataIndex: "unit",
      render: (unit: ProductUnit) => PRODUCT_UNIT_LABELS[unit],
      filters: UNIT_FILTERS,
      onFilter: (value, record) => record.unit === value,
    },
    {
      title: "Estado",
      dataIndex: "active",
      render: (active: boolean) => (
        <Tag color={active ? "green" : "red"}>
          {active ? "Activo" : "Inactivo"}
        </Tag>
      ),
      filters: [
        { text: "Activo", value: true },
        { text: "Inactivo", value: false },
      ],
      onFilter: (value, record) => record.active === value,
    },
    {
      title: "Acciones",
      key: "actions",
      render: (_, record) => (
        <Space wrap>
          <Button
            type="link"
            onClick={() => navigate(`/products/${record.id}/edit`)}
          >
            Editar
          </Button>

          <Popconfirm
            title={
              record.active ? "¿Desactivar producto?" : "¿Activar producto?"
            }
            description={
              record.active
                ? "El producto dejará de estar disponible para nuevos movimientos."
                : "El producto volverá a estar disponible."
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
            title="¿Eliminar producto?"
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
        </Space>
      ),
    },
  ];

  return (
    <Flex vertical gap="large" style={{ padding: 24 }}>
      <Flex justify="space-between" align="center" wrap gap="small">
        <Typography.Title level={3} style={{ margin: 0 }}>
          Productos
        </Typography.Title>
        <Button type="primary" onClick={() => navigate("/products/new")}>
          Nuevo producto
        </Button>
      </Flex>

      {error && <Alert type="error" title={error} showIcon />}

      <Input.Search
        placeholder="Buscar por nombre"
        allowClear
        onChange={(event) => setSearch(event.target.value)}
        style={{ maxWidth: 320 }}
      />

      <Table<ProductDto>
        rowKey="id"
        columns={columns}
        dataSource={visibleProducts}
        loading={loading}
        pagination={false}
        locale={{ emptyText: "No hay productos" }}
        scroll={{ x: true }}
      />
    </Flex>
  );
};

export { ProductsList };
