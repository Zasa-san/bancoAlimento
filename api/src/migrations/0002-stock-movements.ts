import { envData } from "../config/index.js";
import { Product, StockLot, StockMovement, User } from "../models/index.js";
import type {
  StockMovementReason,
  StockMovementType,
} from "../models/index.js";
import type { Migration } from "./types.js";

interface SeedMovement {
  productName: string;
  type: StockMovementType;
  quantity: number;
  monthOffset: number;
  reason: StockMovementReason;
  notes?: string;
}

const SEED_MOVEMENTS: SeedMovement[] = [
  {
    productName: "Arroz",
    type: "in",
    quantity: 50,
    monthOffset: 1,
    reason: "donation",
    notes: "Donación de empresa local",
  },
  {
    productName: "Arroz",
    type: "in",
    quantity: 30,
    monthOffset: 6,
    reason: "donation",
  },
  {
    productName: "Arroz",
    type: "out",
    quantity: 10,
    monthOffset: 1,
    reason: "loss",
    notes: "Bolsas rotas en depósito",
  },
  {
    productName: "Lata de tomate",
    type: "in",
    quantity: 100,
    monthOffset: -1,
    reason: "donation",
    notes: "Lote vencido según envase",
  },
  {
    productName: "Lata de tomate",
    type: "in",
    quantity: 200,
    monthOffset: 12,
    reason: "donation",
  },
  {
    productName: "Lata de tomate",
    type: "out",
    quantity: 20,
    monthOffset: -1,
    reason: "expired",
  },
  {
    productName: "Aceite",
    type: "in",
    quantity: 40,
    monthOffset: 8,
    reason: "donation",
  },
  {
    productName: "Fideos",
    type: "in",
    quantity: 80,
    monthOffset: 3,
    reason: "donation",
  },
  {
    productName: "Fideos",
    type: "out",
    quantity: 15,
    monthOffset: 3,
    reason: "other",
    notes: "Muestra para control de calidad",
  },
];

const expiryForOffset = (
  monthOffset: number,
): { expiryDate: Date; expiryMonth: string } => {
  const now = new Date();
  const date = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + monthOffset, 15),
  );
  const expiryMonth = `${date.getUTCFullYear()}-${String(
    date.getUTCMonth() + 1,
  ).padStart(2, "0")}`;

  return { expiryDate: date, expiryMonth };
};

const up = async (): Promise<void> => {
  const coordinator = await User.findOne({
    email: envData.SEED_ADMIN_EMAIL.toLowerCase(),
  });

  if (!coordinator) {
    throw new Error("Seed coordinator not found; run 0000-initial-seed first");
  }

  const products = await Product.find({
    name: { $in: SEED_MOVEMENTS.map((movement) => movement.productName) },
  });
  const productsByName = new Map(
    products.map((product) => [product.name, product]),
  );

  const movements = SEED_MOVEMENTS.map((movement) => {
    const product = productsByName.get(movement.productName);

    if (!product) {
      throw new Error(`Seed product not found: ${movement.productName}`);
    }

    return {
      type: movement.type,
      product: product._id,
      quantity: movement.quantity,
      ...expiryForOffset(movement.monthOffset),
      reason: movement.reason,
      notes: movement.notes ?? null,
      createdByEmail: coordinator.email,
    };
  });

  await StockMovement.create(movements);

  const lots = new Map<
    string,
    {
      product: (typeof products)[number]["_id"];
      productName: string;
      expiryMonth: string;
      quantity: number;
    }
  >();

  for (const movement of SEED_MOVEMENTS) {
    const product = productsByName.get(movement.productName)!;
    const { expiryMonth } = expiryForOffset(movement.monthOffset);
    const key = `${product.id}-${expiryMonth}`;
    const lot = lots.get(key) ?? {
      product: product._id,
      productName: product.name,
      expiryMonth,
      quantity: 0,
    };

    lot.quantity +=
      movement.type === "in" ? movement.quantity : -movement.quantity;
    lots.set(key, lot);
  }

  await StockLot.create([...lots.values()].filter((lot) => lot.quantity > 0));
};

const stockMovementsSeed: Migration = {
  name: "0002-stock-movements",
  up,
};

export { stockMovementsSeed };
