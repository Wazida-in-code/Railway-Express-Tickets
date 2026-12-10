import app from "./app.ts";
import { connectToMongoDB } from "./config/db.ts";

const port = Number(process.env.PORT) || 5000;

async function start() {
  await connectToMongoDB();

  app.listen(port, () => {
    console.log(`API listening on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error("Failed to start API server:", error);
  process.exit(1);
});