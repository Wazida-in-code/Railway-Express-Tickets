import type { Request, Response } from "express";
import userService from "./user.service.ts";
import type { UserRole } from "./user.model.ts";

const getAllUsers = async (_req: Request, res: Response) => {
  // TODO(auth): Restrict to admin-only after auth/role guards are implemented.
  const users = await userService.loadAllUsers();
  res.send({ data: users });
};

const updateUserRole = async (req: Request, res: Response) => {
  // TODO(auth): Restrict to admin-only after auth/role guards are implemented.
  const id = String(req.params.id || "");
  const role = req.body?.role as UserRole;

  if (!id) {
    return res.status(400).send({ error: { message: "User id is required." } });
  }

  if (!userService.allowedRoles.includes(role)) {
    return res.status(400).send({
      error: { message: "Role must be passenger, operator, or admin." },
    });
  }

  const user = await userService.updateUserRole(id, role);
  if (!user) {
    return res.status(404).send({ error: { message: "User not found." } });
  }

  res.send({ data: user });
};

export default {
  getAllUsers,
  updateUserRole,
};
