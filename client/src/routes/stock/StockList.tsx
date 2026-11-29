import type { TableProps } from "antd";
import { Alert, Button, Flex, Input, Space, Table, Typography } from "antd";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";

import { StockStatusTag } from "../../components";
import { useAuth } from "../../providers";
import { getErrorMessage, listStock } from "../../services";
import type { StockListDto, StockLotDto } from "../../types";
import { PRODUCT_UNIT_LABELS } from "../../types";
import { formatMonth } from "../../utils/format";

const PAGE_SIZE = 10;

const EMPTY_STOCK: StockListDto = {
  lots: [],
  total: 0,
  page: 1,
  pageSize: PAGE_SIZE,
};

const StockList = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [data, setData] = useState<StockListDto>(EMPTY_STOCK);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE);
  const [sortBy, setSortBy] = useState<"expiryMonth" | "name">("expiryMonth");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  useEffect(() => {
    let ignore = false;

    listStock({
      page,
      pageSize,
      search,
      sortBy,
      sortDir,
    })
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
  }, [page, pageSize, search, sortBy, sortDir]);

  const handleTableChange: TableProps<StockLotDto>["onChange"] = (
    pagination,
    _filters,
    sorter,
  ) => {
    const nextPage = pagination.current ?? 1;
    const nextPageSize = pagination.pageSize ?? PAGE_SIZE;
    let nextSortBy: "expiryMonth" | "name";
    let nextSortDir: "asc" | "desc";

    if (!Array.isArray(sorter) && sorter.order) {
      nextSortBy = sorter.columnKey === "name" ? "name" : "expiryMonth";
      nextSortDir = sorter.order === "ascend" ? "asc" : "desc";
    } else {
      nextSortBy = "expiryMonth";
      nextSortDir = "asc";
    }

    const changed =
      nextPage !== page ||
      nextPageSize !== pageSize ||
      nextSortBy !== sortBy ||
      nextSortDir !== sortDir;

    if (changed) {
      setLoading(true);
      setPage(nextPage);
      setPageSize(nextPageSize);
      setSortBy(nextSortBy);
      setSortDir(nextSortDir);
    }
  };

  const columns = useMemo<TableProps<StockLotDto>["columns"]>(
    () => [
      {
        title: "Producto",
        dataIndex: ["product", "name"],
        key: "name",
        sorter: true,
        sortDirections: ["ascend", "descend"],
        sortOrder:
          sortBy === "name" ? (sortDir === "asc" ? "ascend" : "descend") : null,
      },
      {
        title: "Unidad",
        key: "unit",
        render: (_, record) => PRODUCT_UNIT_LABELS[record.product.unit],
      },
      {
        title: "Vencimiento",
        dataIndex: "expiryMonth",
        key: "expiryMonth",
        sorter: true,
        sortDirections: ["ascend", "descend"],
        sortOrder:
          sortBy === "expiryMonth"
            ? sortDir === "asc"
              ? "ascend"
              : "descend"
            : null,
        render: (month: string) => formatMonth(month),
      },
      {
        title: "Cantidad",
        dataIndex: "quantity",
      },
      {
        title: "Estado",
        dataIndex: "status",
        render: (status: StockLotDto["status"]) => (
          <StockStatusTag status={status} />
        ),
      },
      {
        title: "Acciones",
        key: "actions",
        render: (_, record) => (
          <Space wrap>
            <Button
              type="link"
              onClick={() => navigate(`/stock/${record.product.id}`)}
            >
              Ver
            </Button>
            <Button
              type="link"
              onClick={() =>
                navigate(
                  `/movements?search=${encodeURIComponent(record.product.name)}`,
                )
              }
            >
              Historial
            </Button>
            {user?.role === "coordinator" && (
              <Button
                type="link"
                onClick={() =>
                  navigate(
                    `/stock/out?productId=${record.product.id}&expiryMonth=${record.expiryMonth}`,
                  )
                }
              >
                Egresar
              </Button>
            )}
          </Space>
        ),
      },
    ],
    [sortBy, sortDir, user?.role, navigate],
  );

  return (
    <Flex vertical gap="large" style={{ padding: 24 }}>
      <Flex justify="space-between" align="center" wrap gap="small">
        <Typography.Title level={3} style={{ margin: 0 }}>
          Stock
        </Typography.Title>
        <Space wrap>
          <Button onClick={() => navigate("/stock/in")}>Ingresar stock</Button>
          {user?.role === "coordinator" && (
            <Button type="primary" onClick={() => navigate("/stock/out")}>
              Egresar stock
            </Button>
          )}
        </Space>
      </Flex>

      {error && <Alert type="error" title={error} showIcon />}

      <Input.Search
        placeholder="Buscar por producto"
        allowClear
        onSearch={(value) => {
          setLoading(true);
          setSearch(value);
          setPage(1);
        }}
        onChange={(event) => {
          if (!event.target.value) {
            setLoading(true);
            setSearch("");
            setPage(1);
          }
        }}
        style={{ maxWidth: 320 }}
      />

      <Table<StockLotDto>
        rowKey={(record) => `${record.product.id}-${record.expiryMonth}`}
        columns={columns}
        dataSource={data.lots}
        loading={loading}
        pagination={{
          current: page,
          pageSize,
          total: data.total,
          showSizeChanger: true,
        }}
        onChange={handleTableChange}
        locale={{ emptyText: "No hay stock" }}
        scroll={{ x: true }}
      />
    </Flex>
  );
};

export { StockList };
