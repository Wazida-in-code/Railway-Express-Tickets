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

export type TrainFilters = {
  origin?: string;
  destination?: string;
  date?: string;
};

function normalize(value?: string) {
  return String(value ?? "").trim().toLowerCase();
}

function matchesStation(trainValue: string | undefined, filter: string) {
  if (!filter) return true;
  const value = normalize(trainValue);
  if (!value) return false;
  // The typed station may be shorter or longer than the stored name,
  // for example "Dhaka" against "Dhaka (Kamalapur)".
  return value.includes(filter) || filter.includes(value);
}

function matchesDepartureDate(departureTime: string | undefined, date: string) {
  if (!date) return true;
  return String(departureTime ?? "").slice(0, 10) === date;
}

const loadAllTrains = async (filters: TrainFilters = {}): Promise<ITrain[]> => {
  const origin = normalize(filters.origin);
  const destination = normalize(filters.destination);
  const date = normalize(filters.date);

  // Station matches win over the date: when an origin or destination is
  // given, the journey date is not applied, so a route search is not empty
  // just because no train departs on that exact day. The date still filters
  // when it is the only search value.
  const hasStationFilter = Boolean(origin || destination);
  const departureDate = hasStationFilter ? "" : date;

  const trains = await trainCollection.find().sort({ createdAt: -1 }).toArray();

  return trains.filter(
    (train) =>
      matchesStation(train.origin, origin) &&
      matchesStation(train.destination, destination) &&
      matchesDepartureDate(train.departureTime, departureDate),
  );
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
