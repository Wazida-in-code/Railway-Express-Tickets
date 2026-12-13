import type { Request, Response } from "express";
import trainService from "./train.service.ts";

function toNumber(value: unknown, fallback = 0) {
  const num = typeof value === "number" ? value : Number(String(value ?? ""));
  return Number.isFinite(num) ? num : fallback;
}

const getAlltrains = async (req: Request, res: Response) => {
  const filters = {
    origin: typeof req.query.origin === "string" ? req.query.origin : "",
    destination:
      typeof req.query.destination === "string" ? req.query.destination : "",
    date: typeof req.query.date === "string" ? req.query.date : "",
  };
  const trains = await trainService.loadAllTrains(filters);
  res.send({ data: trains });
};

const createTrain = async (req: Request, res: Response) => {
  const trainNumber = String(req.body?.trainNumber || "").trim();
  const name = String(req.body?.name || "").trim();
  const origin = String(req.body?.origin || "").trim();
  const destination = String(req.body?.destination || "").trim();
  const departureTime = String(req.body?.departureTime || "").trim();
  const arrivalTime = String(req.body?.arrivalTime || "").trim();
  const timezone = String(req.body?.timezone || "Asia/Dhaka").trim() || "Asia/Dhaka";
  const fareAmount = toNumber(req.body?.fareAmount ?? req.body?.fare?.amount, NaN);
  const capacity = Math.floor(toNumber(req.body?.capacity, NaN));
  const confirmedCount = Math.max(0, Math.floor(toNumber(req.body?.confirmedCount, 0)));
  const active = typeof req.body?.active === "boolean" ? req.body.active : true;
  const createdByUserId = req.authUser?.id;

  if (!createdByUserId) {
    return res.status(401).send({ error: { message: "Authentication required." } });
  }

  const requiredMissing =
    !trainNumber ||
    !name ||
    !origin ||
    !destination ||
    !departureTime ||
    !arrivalTime;

  if (requiredMissing || !Number.isFinite(fareAmount) || !Number.isFinite(capacity)) {
    return res.status(400).send({
      error: {
        message:
          "Train number, name, origin, destination, departure time, arrival time, fare, and capacity are required.",
      },
    });
  }

  if (fareAmount < 0 || capacity < 0) {
    return res.status(400).send({
      error: { message: "Fare and capacity must be zero or greater." },
    });
  }

  if (confirmedCount > capacity) {
    return res.status(400).send({
      error: { message: "Confirmed count cannot be greater than capacity." },
    });
  }

  const train = await trainService.createTrain({
    trainNumber,
    name,
    origin,
    destination,
    departureTime,
    arrivalTime,
    timezone,
    fareAmount,
    capacity,
    confirmedCount,
    active,
    createdByUserId,
  });

  return res.status(201).send({ data: train });
};

export default {
  getAlltrains,
  createTrain,
};
