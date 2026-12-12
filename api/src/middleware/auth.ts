import type { NextFunction, Request, Response } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../config/auth.ts";

export type AuthUser = {
  id: string;
  email: string;
  name?: string | null;
  role?: string | null;
};

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthUser;
    }
  }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (!session?.user) {
    return res.status(401).send({ error: { message: "Authentication required." } });
  }

  req.authUser = session.user as AuthUser;
  return next();
}

export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const role = req.authUser?.role ?? "passenger";
    if (!roles.includes(role)) {
      return res.status(403).send({ error: { message: "You do not have access to this resource." } });
    }
    return next();
  };
}
