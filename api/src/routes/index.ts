import { Router } from "express";

import { authRouter } from "./authentication.js";
import { productsRouter } from "./products.js";
import { usersRouter } from "./users.js";

const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/users", usersRouter);
apiRouter.use("/products", productsRouter);

export { apiRouter };
