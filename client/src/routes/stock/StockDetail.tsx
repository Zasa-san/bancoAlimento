import type { TableProps } from "antd";
import {
  Alert,
  Button,
  Card,
  Flex,
  Space,
  Spin,
  Statistic,
  Table,
  Typography,
} from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";

import { StockStatusTag } from "../../components";
import { useAuth } from "../../providers";
import { getErrorMessage, getStock } from "../../services";
import type { ProductStockDto } from "../../types";
import { PRODUCT_UNIT_LABELS } from "../../types";
import { formatMonth } from "../../utils/format";

type StockEntry = ProductStockDto["lots"][number];

const StockDetail = () => {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [data, setData] = useState<ProductStockDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!productId) {
      return;
    }

    let ignore = false;

    getStock(productId)
      .then((result) => {
        if (!ignore) {
          setData(result);
          setError(null);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(getErrorMessage(err, "No se pudo cargar el stock."));
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [productId]);

  if (loading) {
    return (
      <Flex align="center" justify="center" style={{ padding: 48 }}>
        <Spin size="large" />
      </Flex>
    );
  }

  if (error || !data) {
    return (
      <Flex vertical gap="middle" style={{ padding: 24 }}>
        <Alert
          type="error"
          title={error ?? "No se pudo cargar el stock."}
          showIcon
        />
        <Button onClick={() => navigate("/stock")}>Volver al stock</Button>
      </Flex>
    );
  }

  const { product, lots, summary } = data;

  const columns: TableProps<StockEntry>["columns"] = [
    {
      title: "Vencimiento",
      dataIndex: "expiryMonth",
      render: (month: string) => formatMonth(month),
    },
    {
      title: "Cantidad",
      dataIndex: "quantity",
    },
    {
      title: "Estado",
      dataIndex: "status",
      render: (status: StockEntry["status"]) => (
        <StockStatusTag status={status} />
      ),
    },
    {
      title: "Acciones",
      key: "actions",
      render: (_, record) =>
        user?.role === "coordinator" ? (
          <Button
            type="link"
            onClick={() =>
              navigate(
                `/stock/out?productId=${product.id}&expiryMonth=${record.expiryMonth}`,
              )
            }
          >
            Egresar
          </Button>
        ) : null,
    },
  ];

  return (
    <Flex vertical gap="large" style={{ padding: 24 }}>
      <Flex justify="space-between" align="center" wrap gap="small">
        <Flex vertical gap="small">
          <Typography.Title level={3} style={{ margin: 0 }}>
            {product.name}
          </Typography.Title>
          <Typography.Text type="secondary">
            Unidad: {PRODUCT_UNIT_LABELS[product.unit]}
          </Typography.Text>
        </Flex>
        <Space wrap>
          <Button onClick={() => navigate("/stock")}>Volver al stock</Button>
          <Button
            onClick={() =>
              navigate(`/movements?search=${encodeURIComponent(product.name)}`)
            }
          >
            Ver movimientos
          </Button>
          <Button type="primary" onClick={() => navigate("/stock/in")}>
            Ingresar stock
          </Button>
        </Space>
      </Flex>

      <Flex gap="middle" wrap>
        <Card>
          <Statistic title="Total" value={summary.total} />
        </Card>
        <Card>
          <Statistic title="Disponible" value={summary.available} />
        </Card>
        <Card>
          <Statistic title="Vencido" value={summary.expired} />
        </Card>
        <Card>
          <Statistic title="Próximo a vencer" value={summary.soon} />
        </Card>
        <Card>
          <Statistic
            title="Próximo vencimiento"
            value={
              summary.nextExpiryMonth
                ? formatMonth(summary.nextExpiryMonth)
                : "-"
            }
          />
        </Card>
      </Flex>

      <Table<StockEntry>
        rowKey="expiryMonth"
        columns={columns}
        dataSource={lots}
        pagination={false}
        locale={{ emptyText: "No hay stock para este producto" }}
        scroll={{ x: true }}
      />
    </Flex>
  );
};

export { StockDetail };
