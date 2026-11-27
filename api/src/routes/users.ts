import { Router } from "express";

import {
  changeOwnPasswordController,
  createUserController,
  deleteUserController,
  getUserController,
  listUsersController,
  updateOwnProfileController,
  updateUserController,
} from "../controllers/index.js";
import { requireAuth, requireRole, validate } from "../middlewares/index.js";
import {
  changePasswordSchema,
  createUserSchema,
  updateOwnProfileSchema,
  updateUserSchema,
} from "../schemas/index.js";

const usersRouter = Router();

usersRouter.patch(
  "/me/password",
  requireAuth,
  validate({ body: changePasswordSchema }),
  changeOwnPasswordController,
);

usersRouter.patch(
  "/me",
  requireAuth,
  validate({ body: updateOwnProfileSchema }),
  updateOwnProfileController,
);

usersRouter.use(requireAuth, requireRole("coordinator"));

usersRouter.get("/", listUsersController);

usersRouter.post(
  "/",
  validate({ body: createUserSchema }),
  createUserController,
);

usersRouter.get("/:id", getUserController);

usersRouter.patch(
  "/:id",
  validate({ body: updateUserSchema }),
  updateUserController,
);

usersRouter.delete("/:id", deleteUserController);

export { usersRouter };
