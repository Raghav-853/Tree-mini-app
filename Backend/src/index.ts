import mongoose from "mongoose";
import { createApp } from "./app";

const PORT = process.env.PORT ? Number(process.env.PORT) : 8080;
const MONGODB_URI = process.env.MONGODB_URI || "";

async function connectToMongo(uri: string): Promise<void> {
  if (!uri) {
    throw new Error("MONGODB_URI is not set");
  }
  await mongoose.connect(uri);
}

async function start(): Promise<void> {
  const app = createApp();
  try {
    await connectToMongo(MONGODB_URI);
    app.listen(PORT, () => {
      console.log(`API listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

void start();
