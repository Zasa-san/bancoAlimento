import { Router } from "express";

import { authRouter } from "./authentication.js";
import { movementsRouter } from "./movements.js";
import { productsRouter } from "./products.js";
import { stockRouter } from "./stock.js";
import { usersRouter } from "./users.js";

const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/users", usersRouter);
apiRouter.use("/products", productsRouter);
apiRouter.use("/stock", stockRouter);
apiRouter.use("/movements", movementsRouter);

export { apiRouter };
