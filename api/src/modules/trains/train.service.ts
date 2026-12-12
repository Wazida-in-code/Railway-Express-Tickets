import { trainCollection, type ITrain } from "./train.model.ts";

export type CreateTrainInput = {
  trainNumber: string;
  name: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  timezone: string;
  fareAmount: number;
  capacity: number;
  confirmedCount: number;
  active: boolean;
  createdByUserId: string;
};

const loadAllTrains = async (): Promise<ITrain[]> => {
  const result = trainCollection.find().sort({ createdAt: -1 });
  return result.toArray();
};

const createTrain = async (input: CreateTrainInput): Promise<ITrain> => {
  const now = new Date();
  const doc: Omit<ITrain, "_id"> = {
    trainNumber: input.trainNumber,
    name: input.name,
    origin: input.origin,
    destination: input.destination,
    departureTime: input.departureTime,
    arrivalTime: input.arrivalTime,
    timezone: input.timezone,
    fare: {
      amount: input.fareAmount,
      currency: "BDT",
    },
    capacity: input.capacity,
    confirmedCount: input.confirmedCount,
    active: input.active,
    createdByUserId: input.createdByUserId,
    createdAt: now,
    updatedAt: now,
  };

  const result = await trainCollection.insertOne(doc);
  return { _id: result.insertedId, ...doc };
};

export default {
  loadAllTrains,
  createTrain,
};
