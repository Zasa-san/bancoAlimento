import { initialSeed } from "./0000-initial-seed.js";
import { productsSeed } from "./0001-products.js";
import { stockMovementsSeed } from "./0002-stock-movements.js";
import type { Migration } from "./types.js";

const migrations: Migration[] = [initialSeed, productsSeed, stockMovementsSeed];

export { migrations };
