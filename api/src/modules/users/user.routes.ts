import { Router } from "express";
import userController from "./user.controller.ts";
import { requireAuth, requireRole } from "../../middleware/auth.ts";

export const userRouter = Router();

// Admin-only (server-side).
userRouter.get("/", requireAuth, requireRole("admin"), userController.getAllUsers);
userRouter.patch(
  "/:id/role",
  requireAuth,
  requireRole("admin"),
  userController.updateUserRole
);
