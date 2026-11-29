import escapeRegExp from "lodash.escaperegexp";
import { isValidObjectId } from "mongoose";
import type { QueryFilter, Types } from "mongoose";

import { ERROR_CODES, NotFoundError } from "../errors/index.js";
import { Product, StockLot } from "../models/index.js";
import type { ProductUnit, StockLotAttributes } from "../models/index.js";
import type { StockListQuery } from "../schemas/index.js";
import type {
  ProductStockDto,
  StockListDto,
  StockLotDto,
} from "../types/index.js";
import { toProductDto } from "../types/index.js";
import type { ExpiryContext } from "../utils/stockExpiry.js";
import { getExpiryContext, getStockStatus } from "../utils/stockExpiry.js";

interface LeanStockLot {
  _id: Types.ObjectId;
  productName: string;
  expiryMonth: string;
  quantity: number;
  product: { _id: Types.ObjectId; unit: ProductUnit; active: boolean };
}

interface LeanStockLotEntry {
  expiryMonth: string;
  quantity: number;
}

const toStockLotDto = (
  lot: LeanStockLot,
  context: ExpiryContext,
): StockLotDto => ({
  product: {
    id: lot.product._id.toString(),
    name: lot.productName,
    unit: lot.product.unit,
    active: lot.product.active,
  },
  expiryMonth: lot.expiryMonth,
  quantity: lot.quantity,
  status: getStockStatus(lot.expiryMonth, context),
});

const listStock = async (query: StockListQuery): Promise<StockListDto> => {
  const filter: QueryFilter<StockLotAttributes> = {};

  if (query.productId) {
    filter.product = query.productId;
  }

  if (query.search) {
    filter.productName = { $regex: escapeRegExp(query.search), $options: "i" };
  }

  const direction = query.sortDir === "asc" ? 1 : -1;
  const sort: Record<string, 1 | -1> =
    query.sortBy === "name"
      ? { productName: direction, expiryMonth: 1, _id: 1 }
      : { expiryMonth: direction, productName: 1, _id: 1 };

  const [total, lots] = await Promise.all([
    StockLot.countDocuments(filter),
    StockLot.find(filter)
      .sort(sort)
      .skip((query.page - 1) * query.pageSize)
      .limit(query.pageSize)
      .populate("product", "unit active")
      .lean<LeanStockLot[]>(),
  ]);

  const context = getExpiryContext();

  return {
    lots: lots.map((lot) => toStockLotDto(lot, context)),
    total,
    page: query.page,
    pageSize: query.pageSize,
  };
};

const getStockByProduct = async (
  productId: string,
): Promise<ProductStockDto> => {
  if (!isValidObjectId(productId)) {
    throw new NotFoundError("Product not found", ERROR_CODES.PRODUCT_NOT_FOUND);
  }

  const product = await Product.findById(productId);

  if (!product) {
    throw new NotFoundError("Product not found", ERROR_CODES.PRODUCT_NOT_FOUND);
  }

  const lots = await StockLot.find({ product: product._id })
    .sort({ expiryMonth: 1 })
    .lean<LeanStockLotEntry[]>();

  const context = getExpiryContext();
  const entries = lots.map((lot) => ({
    expiryMonth: lot.expiryMonth,
    quantity: lot.quantity,
    status: getStockStatus(lot.expiryMonth, context),
  }));

  const total = entries.reduce((sum, lot) => sum + lot.quantity, 0);
  const expired = entries
    .filter((lot) => lot.status === "expired")
    .reduce((sum, lot) => sum + lot.quantity, 0);
  const soon = entries
    .filter((lot) => lot.status === "soon")
    .reduce((sum, lot) => sum + lot.quantity, 0);

  return {
    product: toProductDto(product),
    lots: entries,
    summary: {
      total,
      available: total - expired,
      expired,
      soon,
      nextExpiryMonth:
        entries.find((lot) => lot.status !== "expired")?.expiryMonth ?? null,
    },
  };
};

export { getStockByProduct, listStock };
