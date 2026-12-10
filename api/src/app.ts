import cors from "cors";
import express, { type Express, type Request, type Response } from "express";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./config/auth.ts";
import router from "./routes/index.ts";

const app: Express = express();

const webOrigin = process.env.WEB_ORIGIN || "http://localhost:3000";

app.use(
  cors({
    origin: webOrigin,
    credentials: true,
  })
);

// Better Auth handler (mount before express.json()).
app.all("/api/auth/{*any}", toNodeHandler(auth));

// Body parsing for API routes.
app.use(express.json());

app.use("/api/v1", router);

app.get("/", (req: Request, res: Response) => {
  res.send("Hello Passanger!");
});

export default app;