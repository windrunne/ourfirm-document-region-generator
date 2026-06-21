import cors from "cors";
import express, { type Express } from "express";
import { config } from "./config.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { router } from "./routes/extract.routes.js";

export function createApp(): Express {
  const app = express();
  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use("/api", router);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
