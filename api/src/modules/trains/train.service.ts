import type { ITrain } from "./train.model.ts";


const loadAllTrains = async(): Promise<ITrain[]> => {
    return fakeTrain
}

export default {
    loadAllTrains
}


const fakeTrain:ITrain[] = [
  {
    "_id": "691f1c2a4f8e5b0012345678",
    "name": "Dhaka Express",
    "number": "EX-101",
    "origin": "Dhaka",
    "destination": "Chattogram",
    "departureTime": "08:30",
    "arrivalTime": "17:45",
    "timezone": "Asia/Dhaka",
    "fare": {
      "amountMinor": 85000,
      "currency": "BDT"
    },
    "capacity": 100,
    "confirmedCount": 37,
    "createdAt": "2026-11-28T09:00:00.000Z",
    "updatedAt": "2026-11-28T09:00:00.000Z"
  },
  {
    "_id": "691f1c2a4f8e5b0012345679",
    "name": "Padma Express",
    "number": "EX-202",
    "origin": "Dhaka",
    "destination": "Rajshahi",
    "departureTime": "22:45",
    "arrivalTime": "04:30",
    "timezone": "Asia/Dhaka",
    "fare": {
      "amountMinor": 55000,
      "currency": "BDT"
    },
    "capacity": 100,
    "confirmedCount": 62,
    "createdAt": "2026-11-28T10:00:00.000Z",
    "updatedAt": "2026-11-28T10:00:00.000Z"
  },
  {
    "_id": "691f1c2a4f8e5b0012345680",
    "name": "Sundarban Express",
    "number": "EX-303",
    "origin": "Dhaka",
    "destination": "Khulna",
    "departureTime": "08:15",
    "arrivalTime": "17:40",
    "timezone": "Asia/Dhaka",
    "fare": {
      "amountMinor": 65000,
      "currency": "BDT"
    },
    "capacity": 100,
    "confirmedCount": 24,
    "createdAt": "2026-11-28T11:00:00.000Z",
    "updatedAt": "2026-11-28T11:00:00.000Z"
  }
]