import { MongoClient } from "mongodb";
import "dotenv/config";

function getMongoUri(): string {
  if (process.env.MONGODB_URI) {
    return process.env.MONGODB_URI;
  }

  const user = process.env.DB_USER;
  const pass = process.env.DB_PASS;
  if (user && pass) {
    // Fallback for existing local setup; prefer MONGODB_URI in .env.
    return `mongodb+srv://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@cluster0.0jmuayl.mongodb.net/`;
  }

  throw new Error(
    "Missing MongoDB configuration. Set MONGODB_URI (or DB_USER and DB_PASS) in api/.env."
  );
}

export const client = new MongoClient(getMongoUri());

// Same database used by trains, payments, and Better Auth.
export const db = client.db("railwayDB");

export async function connectToMongoDB() {
  await client.connect();
  console.log("You successfully connected to MongoDB!");
  return client;
}

// Call this only when your application terminates
export async function disconnectFromMongoDB() {
  await client.close();
}