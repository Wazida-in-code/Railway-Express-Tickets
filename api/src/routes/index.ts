import { Router } from "express";
import { trainRouter } from "../modules/trains/train.routes.ts";
import { availabilityRouter } from "../modules/availability/availability.route.ts";
import { paymentRouter } from "../modules/payment/payment.routes.ts";
import { userRouter } from "../modules/users/user.routes.ts";

const router = Router();
router.use("/trains", trainRouter);
router.use("/payment", paymentRouter);
router.use("/availability", availabilityRouter);
router.use("/users", userRouter);

export default router;
