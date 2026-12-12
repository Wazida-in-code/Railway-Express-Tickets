import type { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export interface ITrain {
  _id?: ObjectId;
  trainNumber: string;
  name: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  timezone: string;
  fare: {
    amount: number;
    currency: "BDT";
  };
  capacity: number;
  confirmedCount: number;
  active: boolean;
  createdByUserId: string;
  createdAt: Date;
  updatedAt: Date;
}

export const trainCollection = db.collection<ITrain>("trains");
