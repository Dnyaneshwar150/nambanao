import { createApp } from "./app.js";
import { pool } from "./db/pool.js";

const port = Number(process.env.API_PORT ?? 8080);

const app = createApp();

const server = app.listen(port, () => {
  console.log(`[api] Nambanao API listening on http://localhost:${port}`);
});

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    console.log(`[api] Received ${signal}, shutting down...`);
    server.close(() => pool.end().finally(() => process.exit(0)));
  });
}
