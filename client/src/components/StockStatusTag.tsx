import { Tag } from "antd";

import { STOCK_STATUS_LABELS, type StockStatus } from "../types";

const STATUS_COLORS: Record<StockStatus, string> = {
  expired: "red",
  soon: "orange",
  valid: "green",
};

const StockStatusTag = ({ status }: { status: StockStatus }) => (
  <Tag color={STATUS_COLORS[status]}>{STOCK_STATUS_LABELS[status]}</Tag>
);

export { StockStatusTag };
