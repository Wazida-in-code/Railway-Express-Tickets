import { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export interface ITrain {
  _id: string;

  name: string;
  number: string;

  origin: string;
  destination: string;

  departureTime: string;
  arrivalTime: string;
  timezone: "Asia/Dhaka";

  fare: {
    amountMinor: number;
    currency: "BDT";
  };

  capacity: 100;
  confirmedCount: number;

  createdAt: string;
  updatedAt: string;
}


export const trainCollection = db.collection<ITrain>('trains')