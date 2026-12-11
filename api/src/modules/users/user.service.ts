import { ObjectId } from "mongodb";
import { userCollection, type IUser, type UserRole } from "./user.model.ts";

export type SafeUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  image: string | null;
  emailVerified: boolean;
  createdAt: Date | string | null;
  updatedAt: Date | string | null;
};

const allowedRoles: UserRole[] = ["passenger", "operator", "admin"];

function normalizeUser(user: IUser): SafeUser {
  const id =
    typeof user.id === "string"
      ? user.id
      : user._id instanceof ObjectId
        ? user._id.toString()
        : String(user._id ?? "");

  const role = allowedRoles.includes(user.role as UserRole)
    ? (user.role as UserRole)
    : "passenger";

  return {
    id,
    name: user.name ?? "",
    email: user.email ?? "",
    phone: user.phone ?? null,
    role,
    image: user.image ?? null,
    emailVerified: Boolean(user.emailVerified),
    createdAt: user.createdAt ?? null,
    updatedAt: user.updatedAt ?? null,
  };
}

function buildIdFilter(id: string) {
  const filters: Record<string, unknown>[] = [{ id }];
  if (ObjectId.isValid(id)) {
    filters.push({ _id: new ObjectId(id) });
  }
  return { $or: filters };
}

const loadAllUsers = async (): Promise<SafeUser[]> => {
  const users = await userCollection.find().sort({ createdAt: -1 }).toArray();
  return users.map(normalizeUser);
};

const updateUserRole = async (
  id: string,
  role: UserRole
): Promise<SafeUser | null> => {
  if (!allowedRoles.includes(role)) {
    throw new Error("INVALID_ROLE");
  }

  const filter = buildIdFilter(id);
  const existing = await userCollection.findOne(filter);
  if (!existing) return null;

  await userCollection.updateOne(filter, {
    $set: { role, updatedAt: new Date() },
  });

  const updated = await userCollection.findOne(filter);
  return updated ? normalizeUser(updated) : null;
};

export default {
  loadAllUsers,
  updateUserRole,
  allowedRoles,
};
