import { db } from "../../config/db.ts";

export type UserRole = "passenger" | "operator" | "admin";

export interface IUser {
  _id?: unknown;
  id?: string;
  name: string;
  email: string;
  phone?: string;
  role?: UserRole;
  image?: string | null;
  emailVerified?: boolean;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

// Better Auth default collection name is "user" (same railwayDB).
export const userCollection = db.collection<IUser>("user");
