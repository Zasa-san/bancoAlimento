import { initialSeed } from "./0000-initial-seed.js";
import { productsSeed } from "./0001-products.js";
import type { Migration } from "./types.js";

const migrations: Migration[] = [initialSeed, productsSeed];

export { migrations };
