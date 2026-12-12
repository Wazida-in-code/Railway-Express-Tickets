import { Router } from "express";
import trainController from "./train.controller.ts";
import { requireAuth, requireRole } from "../../middleware/auth.ts";

export const trainRouter = Router();

trainRouter.get("/", trainController.getAlltrains);
trainRouter.post(
  "/",
  requireAuth,
  requireRole("admin", "operator"),
  trainController.createTrain
);
