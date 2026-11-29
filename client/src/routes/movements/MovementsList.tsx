import type { TableProps } from "antd";
import {
  Alert,
  Flex,
  Input,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from "antd";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";

import { getErrorMessage, listMovements } from "../../services";
import type {
  StockMovementDto,
  StockMovementListDto,
  StockMovementType,
} from "../../types";
import {
  PRODUCT_UNIT_LABELS,
  STOCK_MOVEMENT_REASON_LABELS,
  STOCK_MOVEMENT_TYPE_LABELS,
} from "../../types";
import { formatDateTime, formatMonth } from "../../utils/format";

const PAGE_SIZE = 10;

const EMPTY_MOVEMENTS: StockMovementListDto = {
  movements: [],
  total: 0,
  page: 1,
  pageSize: PAGE_SIZE,
};

const TYPE_COLORS: Record<StockMovementType, string> = {
  in: "blue",
  out: "orange",
};

const MovementsList = () => {
  const [searchParams] = useSearchParams();
  const [data, setData] = useState<StockMovementListDto>(EMPTY_MOVEMENTS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [type, setType] = useState<"all" | StockMovementType>("all");
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE);

  useEffect(() => {
    let ignore = false;

    listMovements({
      page,
      pageSize,
      search,
      type: type === "all" ? undefined : type,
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
          setError(getErrorMessage(err, "No se pudo cargar el historial."));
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
  }, [page, pageSize, search, sortDir, type]);

  const columns = useMemo<TableProps<StockMovementDto>["columns"]>(
    () => [
      {
        title: "Fecha",
        dataIndex: "createdAt",
        key: "createdAt",
        sorter: true,
        sortDirections: ["ascend", "descend"],
        sortOrder: sortDir === "asc" ? "ascend" : "descend",
        render: (value: string) => formatDateTime(value),
      },
      {
        title: "Tipo",
        dataIndex: "type",
        render: (value: StockMovementType) => (
          <Tag color={TYPE_COLORS[value]}>
            {STOCK_MOVEMENT_TYPE_LABELS[value]}
          </Tag>
        ),
      },
      {
        title: "Producto",
        key: "product",
        render: (_, record) => (
          <Space size="small">
            <span>{record.product.name}</span>
            <Typography.Text type="secondary">
              {PRODUCT_UNIT_LABELS[record.product.unit]}
            </Typography.Text>
          </Space>
        ),
      },
      {
        title: "Vencimiento",
        dataIndex: "expiryMonth",
        render: (value: string) => formatMonth(value),
      },
      {
        title: "Cantidad",
        dataIndex: "quantity",
      },
      {
        title: "Motivo",
        dataIndex: "reason",
        render: (value: string) => STOCK_MOVEMENT_REASON_LABELS[value] ?? value,
      },
      {
        title: "Autor",
        dataIndex: "createdBy",
      },
      {
        title: "Notas",
        dataIndex: "notes",
        render: (value: string | null) => value ?? "-",
      },
    ],
    [sortDir],
  );

  const handleTableChange: TableProps<StockMovementDto>["onChange"] = (
    pagination,
    _filters,
    sorter,
  ) => {
    const nextPage = pagination.current ?? 1;
    const nextPageSize = pagination.pageSize ?? PAGE_SIZE;
    let nextSortDir: "asc" | "desc";

    if (!Array.isArray(sorter) && sorter.order) {
      nextSortDir = sorter.order === "ascend" ? "asc" : "desc";
    } else {
      nextSortDir = "desc";
    }

    const changed =
      nextPage !== page || nextPageSize !== pageSize || nextSortDir !== sortDir;

    if (changed) {
      setLoading(true);
      setPage(nextPage);
      setPageSize(nextPageSize);
      setSortDir(nextSortDir);
    }
  };

  return (
    <Flex vertical gap="large" style={{ padding: 24 }}>
      <Typography.Title level={3} style={{ margin: 0 }}>
        Movimientos de stock
      </Typography.Title>

      {error && <Alert type="error" title={error} showIcon />}

      <Flex gap="middle" wrap>
        <Input.Search
          placeholder="Buscar por producto"
          allowClear
          defaultValue={searchParams.get("search") ?? ""}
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
          style={{ width: 260 }}
        />
        <Select
          value={type}
          onChange={(value) => {
            setLoading(true);
            setType(value);
            setPage(1);
          }}
          style={{ width: 180 }}
          options={[
            { value: "all", label: "Todos" },
            { value: "in", label: "Ingresos" },
            { value: "out", label: "Egresos" },
          ]}
        />
      </Flex>

      <Table<StockMovementDto>
        rowKey="id"
        columns={columns}
        dataSource={data.movements}
        loading={loading}
        pagination={{
          current: page,
          pageSize,
          total: data.total,
          showSizeChanger: true,
        }}
        onChange={handleTableChange}
        locale={{ emptyText: "No hay movimientos" }}
        scroll={{ x: true }}
      />
    </Flex>
  );
};

export { MovementsList };
