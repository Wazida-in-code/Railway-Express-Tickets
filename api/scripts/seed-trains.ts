// One-off seed: inserts sample trains into railwayDB.trains for local UI testing.
// Usage (from api/): npx tsx scripts/seed-trains.ts
import "dotenv/config";
import { MongoClient } from "mongodb";

const ORIGINS = [
  "Dhaka", "Chattogram", "Khulna", "Rajshahi", "Sylhet", "Cox's Bazar",
  "Bogura", "Mymensingh", "Rangpur", "Barishal", "Cumilla", "Jashore",
  "Tangail", "Narayanganj", "Feni", "Noakhali",
];

const SUFFIXES = ["Express", "Intercity", "Mail", "Passenger", "Fast Train", "Shuttle"];

const FIRST_NAMES = ["Sundarban", "Padma", "Jamuna", "Meghna", "Kalnia", "Tista", "Karnaphuli", "Surma", "Brahmaputra", "Turag", "Balaka", "Chitra", "Silkcity", "Egarosindhur", "Banolata", "Parjatak", "Nishchinta", "Sonar Bangla", "Upaban", "Alfaraj"];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function main() {
  const uri =
    process.env.MONGODB_URI ||
    (process.env.DB_USER && process.env.DB_PASS
      ? `mongodb+srv://${encodeURIComponent(process.env.DB_USER)}:${encodeURIComponent(process.env.DB_PASS)}@cluster0.0jmuayl.mongodb.net/`
      : null);

  if (!uri) {
    throw new Error("Missing MongoDB configuration in api/.env");
  }

  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db("railwayDB");

  // Use an existing user as creator (same as real form submissions).
  const creator = await db.collection("user").findOne({});
  const createdByUserId = creator?._id?.toString() || "seed-script";

  const trains = [];
  for (let i = 0; i < 20; i++) {
    let origin = pick(ORIGINS);
    let destination = pick(ORIGINS);
    while (destination === origin) destination = pick(ORIGINS);

    const capacity = randomInt(80, 180);
    const confirmedCount = randomInt(0, capacity);
    const hour = randomInt(0, 23);
    const minute = pick([0, 15, 30, 45]);
    const day = randomInt(10, 28);
    const month = randomInt(1, 12);
    const pad = (n: number) => String(n).padStart(2, "0");

    trains.push({
      trainNumber: `R-${String(100 + i * 7 + randomInt(1, 6)).padStart(3, "0")}-${i + 1}`,
      name: `${pick(FIRST_NAMES)} ${pick(SUFFIXES)}`,
      origin,
      destination,
      departureTime: `2026-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}`,
      arrivalTime: `2026-${pad(month)}-${pad(day)}T${pad((hour + randomInt(2, 9)) % 24)}:${pad(minute)}`,
      timezone: "Asia/Dhaka",
      fare: { amount: randomInt(4, 22) * 50, currency: "BDT" },
      capacity,
      confirmedCount,
      active: Math.random() < 0.85,
      createdByUserId,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  const result = await db.collection("trains").insertMany(trains);
  console.log(`Inserted ${result.insertedCount} sample trains (creator: ${createdByUserId}).`);
  await client.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
