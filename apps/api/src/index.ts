import express from "express";
import cors from "cors";
import type { HealthResponse } from "@repo/shared";
import { profileRouter } from "./routes/profile.routes.js";

const app = express();
const port = Number(process.env.API_PORT ?? 4000);

app.use(cors());
app.use(express.json());

app.use("/profile", profileRouter);

app.get("/health", (_req, res) => {
  const body: HealthResponse = { status: "ok", timestamp: new Date().toISOString() };
  res.json(body);
});

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
