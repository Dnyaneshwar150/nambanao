import express, { type Express, type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";
import { env } from "@repo/env/server";
import type { HealthResponse } from "@repo/shared";
import { auth } from "./lib/auth.js";
import { businessRouter } from "./routes/business.routes.js";
import { catalogueRouter } from "./routes/catalogue.routes.js";
import { cityRouter } from "./routes/city.routes.js";
import { meRouter } from "./routes/me.routes.js";
import { ownerRouter } from "./routes/owner.routes.js";
import { profileRouter } from "./routes/profile.routes.js";
import { statsRouter } from "./routes/stats.routes.js";
import { webhookRouter } from "./routes/webhook.routes.js";
import { NotFoundError } from "./errors/not-found.error.js";
import { ERROR_CODES } from "./errors/error.codes.js";
import { errorHandler } from "./middleware/error.middleware.js";

// Builds the Express app without listening, so it stays importable without opening a port.
export function createApp(): Express {
  const app = express();

  app.use(cors({ origin: env.WEB_ORIGIN, credentials: true }));
  // Better Auth parses its own bodies, so it's mounted before express.json().
  app.all("/api/auth/*splat", toNodeHandler(auth));
  // Webhooks check a signature over their raw body, so they're mounted before express.json() too.
  app.use("/webhooks", webhookRouter);
  app.use(express.json());

  app.get("/health", (_req: Request, res: Response) => {
    const body: HealthResponse = { status: "ok", timestamp: new Date().toISOString() };
    res.json(body);
  });

  app.use("/profile", profileRouter);
  app.use("/catalogue", catalogueRouter);
  app.use("/cities", cityRouter);
  app.use("/businesses", businessRouter);
  app.use("/owners", ownerRouter);
  app.use("/me", meRouter);
  app.use("/stats", statsRouter);

  app.use((req: Request, _res: Response, next: NextFunction) => {
    next(new NotFoundError(`Route ${req.method} ${req.originalUrl} not found`, ERROR_CODES.NOT_FOUND));
  });

  app.use(errorHandler);

  return app;
}
