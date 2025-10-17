import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import authRoutes from "./modules/auth/routes";
import treeRoutes from "./modules/tree/routes";
import { errorHandler } from "./middleware/error";

const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:5173";

export function createApp() {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
  app.use(express.json());
  app.use(
    rateLimit({
      windowMs: 60 * 1000,
      limit: 100,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );
  app.get("/health", (_req, res) => res.status(200).json({ status: "ok" }));
  app.use("/api/auth", authRoutes);
  app.use("/api/tree", treeRoutes);
  app.use(errorHandler);
  return app;
}
