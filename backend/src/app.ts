import cors from "cors";
import express from "express";

import { authRoutes } from "./routes/authRoutes.js";
import { chatRoutes } from "./routes/chatRoutes.js";
import { profileRoutes } from "./routes/profileRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFoundHandler } from "./middleware/notFoundHandler.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { dataStore } from "./repositories/dataStore.js";
import { env } from "./utils/env.js";

export const app = express();

app.use(
  cors({
    origin: env.corsOrigin
  })
);
app.use(express.json());
app.use(requestLogger);

app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "ai-tutoring-backend"
  });
});

app.get("/ready", async (_req, res) => {
  const isReady = await dataStore.isReady();
  res.status(isReady ? 200 : 503).json({
    status: isReady ? "ready" : "not-ready",
    service: "ai-tutoring-backend"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/profile", profileRoutes);

app.use(notFoundHandler);
app.use(errorHandler);
